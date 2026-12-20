// Vérifie que le backend simulé applique bien : rôle + lien avec la fiche.
// Ces mêmes cas serviront de spécification pour les tests du vrai backend.
import { routes } from '../js/api/mock/server.js';
import { reset, AUJOURDHUI } from '../js/api/mock/db.js';

const lignes = [];
let echecs = 0;
const ok = (nom, cond) => { lignes.push(`${cond ? '✓' : '✗'} ${nom}`); if (!cond) echecs++; };
const statut = (fn) => { try { fn(); return 200; } catch (e) { return e.status ?? 500; } };
const MDP = 'esquisse-demo-2026';

function connecter(identifiant) {
  const { token, mfaRequis } = routes['auth.login'](null, { identifiant, motDePasse: MDP });
  if (mfaRequis) routes['auth.totp'](token, { code: '123456' });
  return token;
}

reset();

// --- Authentification
ok('mauvais mot de passe refusé', statut(() => routes['auth.login'](null, { identifiant: 'serv-0427', motDePasse: 'x' })) === 401);
for (let i = 0; i < 5; i++) statut(() => routes['auth.login'](null, { identifiant: 'parent.corbiere@exemple.invalid', motDePasse: 'faux' }));
ok('blocage temporaire après 5 échecs', statut(() => routes['auth.login'](null, { identifiant: 'parent.corbiere@exemple.invalid', motDePasse: MDP })) === 429);
const { token: tSansMfa, mfaRequis } = routes['auth.login'](null, { identifiant: 'animateur.demo@paroisse.invalid', motDePasse: MDP });
ok('animateur : 2FA demandée', mfaRequis === true);
ok('animateur sans 2FA : accès refusé', statut(() => routes['servants.lister'](tSansMfa, {})) === 401);

const tAdm = connecter('admin.demo@paroisse.invalid');
const tAni = connecter('animateur.demo@paroisse.invalid');
const tPar = connecter('parent.martinval@exemple.invalid'); // enfants : s-01, s-02
const tSrv = connecter('serv-0427'); // fiche s-03

// --- Voir une fiche
ok('servant : voit sa fiche', statut(() => routes['servants.fiche'](tSrv, { id: 's-03' })) === 200);
ok('capeline : voit sa fiche', statut(() => routes['servants.fiche'](connecter('serv-0815'), { id: 's-04' })) === 200);
ok('capeline : ne voit pas une autre fiche', statut(() => routes['servants.fiche'](connecter('serv-0815'), { id: 's-02' })) === 403);
ok('servant : ne voit pas une autre fiche', statut(() => routes['servants.fiche'](tSrv, { id: 's-01' })) === 403);
ok('parent : voit la fiche de son enfant', statut(() => routes['servants.fiche'](tPar, { id: 's-02' })) === 200);
ok('parent : ne voit pas un autre enfant', statut(() => routes['servants.fiche'](tPar, { id: 's-03' })) === 403);
ok('parent : ne peut pas lister toutes les fiches', statut(() => routes['servants.lister'](tPar, {})) === 403);
ok('animateur : voit toutes les fiches', statut(() => routes['servants.fiche'](tAni, { id: 's-07' })) === 200);
ok('parent : mesFiches = ses 2 enfants', routes['servants.mesFiches'](tPar).map((s) => s.id).sort().join() === 's-01,s-02');

// --- Créer / valider
ok('parent : ne peut pas créer de fiche', statut(() => routes['servants.creer'](tPar, { prenom: 'A', nom: 'B', anneeNaissance: 2015, parcours: 'servants', lieu: 'lieusaint' })) === 403);
ok('création refusée sans ville de service', statut(() => routes['servants.creer'](tAni, { prenom: 'A', nom: 'B', anneeNaissance: 2015, parcours: 'servants' })) === 400);
ok('servant : ne peut pas valider', statut(() => routes['acquis.valider'](tSrv, { servantId: 's-03', competenceId: 'S-CRM-04' })) === 403);
ok('parent : ne peut pas valider', statut(() => routes['acquis.valider'](tPar, { servantId: 's-01', competenceId: 'S-ACO-03' })) === 403);
const { id: nouveau } = routes['servants.creer'](tAni, { prenom: 'Fictif', nom: 'Test', anneeNaissance: 2016, parcours: 'servants', lieu: 'moissy-cramayel' });
ok('animateur : crée une fiche', !!nouveau);
ok('nouvelle fiche : sans grade, objectif Postulant', routes['servants.fiche'](tAni, { id: nouveau }).grade.id === null);
ok('nouvelle fiche : ville enregistrée', routes['servants.fiche'](tAni, { id: nouveau }).lieu.nom === 'Moissy-Cramayel');
ok('grade refusé si compétences incomplètes', statut(() => routes['grades.remettre'](tAni, { servantId: nouveau, gradeId: 'S-POS' })) === 409);
const valider = (i) => routes['servants.fiche'](tAni, { id: nouveau }).grades[i].competences.forEach((c) => routes['acquis.valider'](tAni, { servantId: nouveau, competenceId: c.id }));
valider(1);
ok('Novice refusé tant que Postulant n’est pas terminé', statut(() => routes['grades.remettre'](tAni, { servantId: nouveau, gradeId: 'S-NOV' })) === 409);
valider(0);
ok('grade remis quand tout est validé', statut(() => routes['grades.remettre'](tAni, { servantId: nouveau, gradeId: 'S-POS' })) === 200);
ok('nouveau grade = Postulant', routes['servants.fiche'](tAni, { id: nouveau }).grade.nom === 'Postulant');
const resumeNouveau = () => routes['servants.lister'](tAni, { recherche: 'Fictif', statut: 'tous' }).find((x) => x.id === nouveau);
ok('Novice terminé mais non remis : signalé « à remettre »', resumeNouveau().aRemettre.join() === 'Novice');
ok('Novice terminé mais non remis : l’objectif passe au grade suivant', resumeNouveau().prochain.nom === 'Céroféraire');

// --- Insignes à remettre (liste de préparation de la cérémonie)
const ligneInsigne = () => routes['grades.aRemettre'](tAni, {}).find((x) => x.id === nouveau);
ok('insignes : refusé au parent', statut(() => routes['grades.aRemettre'](tPar, {})) === 403);
ok('insignes : refusé au servant', statut(() => routes['grades.aRemettre'](tSrv, {})) === 403);
ok('insignes : Novice terminé apparaît', ligneInsigne()?.grade.nom === 'Novice');
valider(2); // toutes les étapes de Céroféraire, sans remise
ok('insignes : seul le plus haut grade est affiché', ligneInsigne()?.grade.nom === 'Céroféraire' && ligneInsigne().inclus.join() === 'Novice');
ok('insignes : filtre par ville', !routes['grades.aRemettre'](tAni, { lieu: 'lieusaint' }).some((x) => x.id === nouveau));
ok('insignes : le parent ne peut pas valider la remise', statut(() => routes['grades.remettreListe'](tPar, { servantIds: [nouveau] })) === 403);
ok('insignes : « tout a été remis » enregistre la remise', routes['grades.remettreListe'](tAni, { servantIds: [nouveau] }).remis === 1);
ok('insignes : grade le plus haut obtenu (et les inférieurs)', routes['servants.fiche'](tAni, { id: nouveau }).grade.nom === 'Céroféraire'
  && routes['servants.fiche'](tAni, { id: nouveau }).grades.filter((g) => g.obtenu).length === 3);
ok('insignes : la liste est vidée', !ligneInsigne());

// --- L'admin a aussi tous les droits d'un animateur
ok('admin : liste les fiches', routes['servants.lister'](tAdm, {}).length > 0);
const { id: ficheAdm } = routes['servants.creer'](tAdm, { prenom: 'Fictive', nom: 'Admin', anneeNaissance: 2015, parcours: 'capelines', lieu: 'lieusaint' });
ok('admin : crée une fiche', !!ficheAdm);
ok('admin : valide un acquis', statut(() => routes['acquis.valider'](tAdm, { servantId: ficheAdm, competenceId: 'C-POS-01' })) === 200);
ok('admin : génère un code d’invitation parent', !!routes['invitations.creer'](tAdm, { servantId: ficheAdm }).code);
ok('admin : voit les infos équipe (parents liés)', Array.isArray(routes['servants.fiche'](tAdm, { id: ficheAdm }).parents));

// --- Compte enfant et consentement
ok('compte enfant refusé sans autorisation parentale', statut(() => routes['comptesServant.creer'](tAni, { servantId: nouveau })) === 409);
const inv = routes['invitations.creer'](tAni, { servantId: nouveau });
ok('parent : ne peut pas générer de code', statut(() => routes['invitations.creer'](tPar, { servantId: 's-01' })) === 403);
ok('code refusé sans case cochée', statut(() => routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: false })) === 400);
ok('mot de passe < 14 caractères refusé', statut(() => routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'court', consentement: true })) === 400);
const { token: tNouveauParent } = routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: true });
ok('parent créé via code et lié à l’enfant', routes['servants.mesFiches'](tNouveauParent)[0]?.id === nouveau);
ok('code à usage unique', statut(() => routes['invitations.verifier'](null, { code: inv.code })) === 404);
ok('compte enfant possible après autorisation', statut(() => routes['comptesServant.creer'](tAni, { servantId: nouveau })) === 200);
ok('animateur : ne peut pas donner l’autorisation à la place du parent', statut(() => routes['consentement.modifier'](tAni, { servantId: nouveau, donne: true })) === 403);
ok('parent : retire son autorisation', statut(() => routes['consentement.modifier'](tNouveauParent, { servantId: nouveau, donne: false })) === 200);

// --- 15 ans et plus : accord personnel, sans parent
// On ne connaît que l'année de naissance : « 15 ans certains » = né au plus tard en (année − 16).
const AN = Number(AUJOURDHUI.slice(0, 4));
const { id: grand } = routes['servants.creer'](tAni, { prenom: 'Fictif', nom: 'Grand', anneeNaissance: AN - 17, parcours: 'servants', lieu: 'lieusaint' });
const { id: limite } = routes['servants.creer'](tAni, { prenom: 'Fictive', nom: 'Limite', anneeNaissance: AN - 15, parcours: 'capelines', lieu: 'lieusaint' });
ok('15 ans et plus : statut « accord personnel en attente »', routes['servants.fiche'](tAni, { id: grand }).consentement.statut === 'a_accepter');
ok('dans l’année des 15 ans : encore considéré·e comme moins de 15 ans', routes['servants.fiche'](tAni, { id: limite }).autonome === false);
ok('dans l’année des 15 ans : compte refusé sans parent', statut(() => routes['comptesServant.creer'](tAni, { servantId: limite })) === 409);
ok('parent : ne peut pas créer de compte servant', statut(() => routes['comptesServant.creer'](tPar, { servantId: grand })) === 403);
const compteGrand = routes['comptesServant.creer'](tAni, { servantId: grand });
ok('15 ans et plus : compte créé sans autorisation parentale', !!compteGrand.identifiant);
const tGrand = routes['auth.login'](null, { identifiant: compteGrand.identifiant, motDePasse: compteGrand.motDePasse }).token;
ok('15 ans et plus : notice demandée à la connexion', routes['auth.moi'](tGrand).noticeRequise === true);
ok('15 ans et plus sans accord : fiche refusée', statut(() => routes['servants.fiche'](tGrand, { id: grand })) === 403);
ok('15 ans et plus sans accord : mesFiches refusé', statut(() => routes['servants.mesFiches'](tGrand)) === 403);
ok('15 ans et plus : ne donne pas son accord pour une autre fiche', statut(() => routes['consentement.modifier'](tGrand, { servantId: 's-01', donne: true })) === 403);
ok('15 ans et plus : accepte la notice', statut(() => routes['consentement.modifier'](tGrand, { servantId: grand, donne: true })) === 200);
ok('accord accepté : statut « personnel » avec date et version', (() => { const c = routes['servants.fiche'](tAni, { id: grand }).consentement; return c.statut === 'personnel' && !!c.date && !!c.version; })());
ok('accord accepté : voit sa fiche', statut(() => routes['servants.fiche'](tGrand, { id: grand })) === 200);
ok('accord accepté : ne voit toujours pas une autre fiche', statut(() => routes['servants.fiche'](tGrand, { id: 's-01' })) === 403);
ok('accord accepté : ne peut toujours rien valider', statut(() => routes['acquis.valider'](tGrand, { servantId: grand, competenceId: 'S-POS-01' })) === 403);
ok('journal : accord personnel tracé', routes['admin.journal'](tAdm, { action: 'notice_acceptee' }).some((j) => j.cible.startsWith(grand)));
ok('15 ans et plus : demande une copie de SA fiche', statut(() => routes['demandes.creer'](tGrand, { servantId: grand, type: 'export' })) === 200);
ok('15 ans et plus : pas de demande sur une autre fiche', statut(() => routes['demandes.creer'](tGrand, { servantId: 's-01', type: 'export' })) === 403);
ok('15 ans et plus : voit ses propres demandes uniquement', routes['demandes.lister'](tGrand).every((d) => d.servantId === grand));
ok('moins de 15 ans : ne donne pas son accord lui-même', statut(() => routes['consentement.modifier'](tSrv, { servantId: 's-03', donne: true })) === 403);
ok('moins de 15 ans : ne fait pas de demande RGPD lui-même', statut(() => routes['demandes.creer'](tSrv, { servantId: 's-03', type: 'export' })) === 403);
ok('15 ans et plus : retire son accord', statut(() => routes['consentement.modifier'](tGrand, { servantId: grand, donne: false })) === 200);
ok('accord retiré : fiche de nouveau refusée', statut(() => routes['servants.fiche'](tGrand, { id: grand })) === 403);
ok('accord retiré : peut encore demander la suppression', statut(() => routes['demandes.creer'](tGrand, { servantId: grand, type: 'suppression' })) === 200);
ok('accord retiré : compté parmi les fiches sans accord', routes['servants.fiche'](tAni, { id: grand }).consentement.statut === 'retire');
// Hugo (s-14, serv-0903) : compte de démo de plus de 15 ans, sans parent lié
const tHugo = connecter('serv-0903');
ok('démo serv-0903 : notice demandée', routes['auth.moi'](tHugo).noticeRequise === true);
// Raphaël (s-07, 16 ans) : l'autorisation parentale déjà donnée reste valable
ok('15 ans et plus avec autorisation parentale : pas de notice imposée', routes['auth.moi'](connecter('serv-0710')).noticeRequise === false);

// --- Arrêt / reprise du service et ville
ok('parent : ne peut pas mettre en arrêt', statut(() => routes['servants.arreter'](tPar, { id: 's-01' })) === 403);
ok('animateur : met en arrêt', statut(() => routes['servants.arreter'](tAni, { id: nouveau })) === 200);
ok('arrêt : plus de validation possible côté interface (fiche non en service)', routes['servants.fiche'](tAni, { id: nouveau }).enService === false);
ok('arrêt : sorti de la liste « en service »', !routes['servants.lister'](tAni, {}).some((x) => x.id === nouveau));
ok('arrêt : présent dans la liste « arrêtés »', routes['servants.lister'](tAni, { statut: 'arret' }).some((x) => x.id === nouveau));
ok('double arrêt refusé', statut(() => routes['servants.arreter'](tAni, { id: nouveau })) === 409);
ok('servant : ne peut pas reprendre', statut(() => routes['servants.reprendre'](tSrv, { id: 's-03' })) === 403);
ok('admin : reprise du service', statut(() => routes['servants.reprendre'](tAdm, { id: nouveau })) === 200);
ok('reprise : suppression programmée annulée', routes['servants.fiche'](tAni, { id: nouveau }).suppressionLe === null);
ok('filtre par ville', routes['servants.lister'](tAni, { lieu: 'lieusaint' }).every((x) => x.lieu.id === 'lieusaint'));
ok('parent : ne peut pas changer la ville', statut(() => routes['servants.changerLieu'](tPar, { id: 's-01', lieu: 'moissy-cramayel' })) === 403);
ok('animateur : change la ville', statut(() => routes['servants.changerLieu'](tAni, { id: nouveau, lieu: 'lieusaint' })) === 200);

// --- Compte servant avec droits d'animateur (Raphaël, s-07, compte serv-0710)
ok('servant + droits : 2FA exigée', routes['auth.login'](null, { identifiant: 'serv-0710', motDePasse: MDP }).mfaRequis === true);
const tSA = connecter('serv-0710');
ok('servant + droits : voit sa propre fiche', statut(() => routes['servants.fiche'](tSA, { id: 's-07' })) === 200);
ok('servant + droits : sa fiche est en lecture (pas d’infos équipe)', routes['servants.fiche'](tSA, { id: 's-07' }).invitationsActives === undefined);
ok('servant + droits : liste les autres fiches', routes['servants.lister'](tSA, {}).length > 0);
ok('servant + droits : sa fiche absente de la liste équipe', !routes['servants.lister'](tSA, { statut: 'tous' }).some((x) => x.id === 's-07'));
ok('servant + droits : ouvre la fiche d’un autre', statut(() => routes['servants.fiche'](tSA, { id: 's-05' })) === 200);
ok('servant + droits : valide les étapes d’un autre', statut(() => routes['acquis.valider'](tSA, { servantId: 's-05', competenceId: 'S-POS-02' })) === 200);
ok('servant + droits : remet le grade d’un autre', statut(() => routes['grades.remettre'](tSA, { servantId: 's-05', gradeId: 'S-POS' })) === 200);
ok('servant + droits : crée une fiche', statut(() => routes['servants.creer'](tSA, { prenom: 'Fictif', nom: 'Deux', anneeNaissance: 2017, parcours: 'capelines', lieu: 'lieusaint' })) === 200);
ok('servant + droits : NE valide PAS ses propres étapes', statut(() => routes['acquis.valider'](tSA, { servantId: 's-07', competenceId: 'S-GCR-01' })) === 403);
ok('servant + droits : ne se remet pas un grade dont les étapes manquent', statut(() => routes['grades.remettre'](tSA, { servantId: 's-07', gradeId: 'S-GCR' })) === 409);
ok('servant + droits : ne modifie pas sa fiche (arrêt, ville, annulation)', [
  () => routes['servants.arreter'](tSA, { id: 's-07' }),
  () => routes['servants.changerLieu'](tSA, { id: 's-07', lieu: 'moissy-cramayel' }),
  () => routes['acquis.annuler'](tSA, { servantId: 's-07', competenceId: 'S-POS-01' }),
].every((f) => statut(f) === 403));
ok('servant + droits : pas d’accès admin', statut(() => routes['admin.journal'](tSA, {})) === 403);
// Raphaël termine Grand Cérémoniaire, étapes validées par un AUTRE animateur ; il peut ensuite se remettre l'insigne (cérémonie).
routes['servants.fiche'](tAni, { id: 's-07' }).grades.find((g) => g.nom === 'Grand Cérémoniaire').competences.forEach((c) => routes['acquis.valider'](tAni, { servantId: 's-07', competenceId: c.id }));
ok('servant + droits : sa fiche figure dans les insignes à remettre', routes['grades.aRemettre'](tSA, {}).some((x) => x.id === 's-07'));
ok('servant + droits : peut se remettre son insigne', routes['grades.remettreListe'](tSA, { servantIds: ['s-07'] }).remis === 1);
ok('autre animateur : valide les étapes de Raphaël', statut(() => routes['acquis.valider'](tAni, { servantId: 's-07', competenceId: 'S-GCR-01' })) === 200);
ok('servant sans droits : pas d’accès à la liste', statut(() => routes['servants.lister'](tSrv, {})) === 403);
ok('animateur : ne peut pas donner les droits', statut(() => routes['admin.droitsAnimateur'](tAni, { userId: 'u-srv1', actif: true })) === 403);
ok('admin : pas de droits pour une Petite Capeline (serv-0815)', statut(() => routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv2', actif: true })) === 409);
ok('liste des comptes : serv-0815 non éligible (à partir de Capeline d’honneur)', (() => { const c = routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv2'); return !c.eligible && c.gradeMin === 'Capeline d’honneur'; })());
// Inès valide toutes les étapes de Capeline de grâce puis de Capeline d'honneur, sans remise d'insigne : elle devient éligible.
['Capeline de grâce', 'Capeline d’honneur'].forEach((nom) => routes['servants.fiche'](tAni, { id: 's-04' }).grades.find((g) => g.nom === nom).competences.forEach((c) => { if (!c.acquis) routes['acquis.valider'](tAni, { servantId: 's-04', competenceId: c.id }); }));
ok('étapes de Capeline d’honneur validées (insigne pas encore remis) : serv-0815 éligible', routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv2').eligible);
ok('liste des comptes : serv-0427 (Thuriféraire) éligible', routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv1').eligible);
ok('admin : donne les droits à serv-0427 (Thuriféraire)', statut(() => routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: true })) === 200);
ok('droits donnés : ancienne session fermée (reconnexion)', statut(() => routes['auth.moi'](tSrv)) === 401);
const tSrv2 = connecter('serv-0427');
ok('serv-0427 avec droits : accède à la liste', statut(() => routes['servants.lister'](tSrv2, {})) === 200);
routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: false });
const tSrv3 = connecter('serv-0427');
ok('droits retirés : plus d’accès à la liste', statut(() => routes['servants.lister'](tSrv3, {})) === 403);

// --- Droits RGPD et admin
ok('parent : demande d’export sur son enfant', statut(() => routes['demandes.creer'](tPar, { servantId: 's-01', type: 'export' })) === 200);
ok('parent : ne voit que ses demandes', routes['demandes.lister'](tPar).every((d) => d.demandeur === 'Famille Martinval'));
ok('parent : pas de demande sur un autre enfant', statut(() => routes['demandes.creer'](tPar, { servantId: 's-03', type: 'export' })) === 403);
ok('animateur : ne peut pas exporter', statut(() => routes['admin.exporterFiche'](tAni, { servantId: 's-01' })) === 403);
ok('admin : exporte', statut(() => routes['admin.exporterFiche'](tAdm, { servantId: 's-01' })) === 200);
ok('animateur : pas d’accès au journal', statut(() => routes['admin.journal'](tAni, {})) === 403);
ok('animateur : ne gère pas les comptes', statut(() => routes['admin.inviterAnimateur'](tAni, { email: 'x@y.fr', nom: 'X' })) === 403);
ok('au moins 2 admins actifs', statut(() => routes['admin.basculerCompte'](tAdm, { userId: 'u-adm2' })) === 409);
ok('journal : validations tracées', routes['admin.journal'](tAdm, { action: 'validation_acquis' }).length > 1);
ok('admin : supprime une fiche', statut(() => routes['admin.supprimerFiche'](tAdm, { servantId: nouveau })) === 200);
ok('fiche supprimée : plus accessible', statut(() => routes['servants.fiche'](tAdm, { id: nouveau })) === 404);
ok('déconnexion invalide la session', (routes['auth.deconnexion'](tSrv3), statut(() => routes['auth.moi'](tSrv3))) === 401);

reset();
const out = document.getElementById('sortie');
out.textContent = lignes.join('\n') + `\n\n${lignes.length - echecs}/${lignes.length} réussis`;
out.dataset.resultat = echecs ? 'ECHEC' : 'OK';
