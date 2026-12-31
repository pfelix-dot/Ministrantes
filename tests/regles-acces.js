// Vérifie que le backend simulé applique bien : rôle + lien avec la fiche.
// Ces mêmes cas serviront de spécification pour les tests du vrai backend.
import { routes } from '../js/api/mock/server.js';
import { reset, AUJOURDHUI, getDb } from '../js/api/mock/db.js';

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
ok('code refusé sans case cochée', statut(() => routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: false, prenom: 'Nouveau', nom: 'Parent' })) === 400);
ok('mot de passe < 14 caractères refusé', statut(() => routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'court', consentement: true, prenom: 'Nouveau', nom: 'Parent' })) === 400);
const { token: tNouveauParent } = routes['invitations.utiliser'](null, { code: inv.code, email: 'nouveau@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: true, prenom: 'Nouveau', nom: 'Parent' });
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
ok('15-17 ans sans parent lié : compte créé directement par l’animateur', !!compteGrand.identifiant);
const tGrand = routes['auth.login'](null, { identifiant: compteGrand.identifiant, motDePasse: compteGrand.motDePasse }).token;
ok('mot de passe provisoire : changement demandé à la connexion', routes['auth.moi'](tGrand).changementMdpRequis === true);
ok('mot de passe provisoire : tout le reste refusé', statut(() => routes['consentement.modifier'](tGrand, { servantId: grand, donne: true })) === 403);
ok('mot de passe provisoire : nouveau trop court refusé', statut(() => routes['compte.changerMotDePasse'](tGrand, { actuel: compteGrand.motDePasse, nouveau: 'court' })) === 400);
ok('mot de passe provisoire : mauvais mot de passe actuel refusé', statut(() => routes['compte.changerMotDePasse'](tGrand, { actuel: 'faux', nouveau: 'un-mot-de-passe-a-moi' })) === 400);
ok('mot de passe provisoire : remplacé', statut(() => routes['compte.changerMotDePasse'](tGrand, { actuel: compteGrand.motDePasse, nouveau: 'un-mot-de-passe-a-moi' })) === 200);
ok('mot de passe provisoire : plus demandé ensuite', routes['auth.moi'](tGrand).changementMdpRequis === false);
ok('15 ans et plus : notice demandée à la connexion', routes['auth.moi'](tGrand).noticeRequise === true);
ok('15 ans et plus sans accord : fiche refusée', statut(() => routes['servants.fiche'](tGrand, { id: grand })) === 403);
ok('15 ans et plus sans accord : mesFiches refusé', statut(() => routes['servants.mesFiches'](tGrand)) === 403);
ok('15 ans et plus : ne donne pas son accord pour une autre fiche', statut(() => routes['consentement.modifier'](tGrand, { servantId: 's-01', donne: true })) === 403);
ok('e-mail refusé avant d’avoir accepté la notice', statut(() => routes['compte.email'](tGrand, { email: 'grand@exemple.invalid' })) === 403);
ok('15 ans et plus : accepte la notice', statut(() => routes['consentement.modifier'](tGrand, { servantId: grand, donne: true })) === 200);
// --- E-mail du compte servant : obligatoire sans parent lié (ou à 18 ans), facultatif sinon
ok('sans parent lié : e-mail obligatoire, demandé juste après la notice', (() => { const m = routes['auth.moi'](tGrand); return m.emailObligatoire && m.emailRequis; })());
ok('sans e-mail obligatoire : fiche refusée', statut(() => routes['servants.fiche'](tGrand, { id: grand })) === 403);
ok('e-mail invalide refusé', statut(() => routes['compte.email'](tGrand, { email: 'pas-un-email' })) === 400);
ok('e-mail déjà utilisé par un parent refusé', statut(() => routes['compte.email'](tGrand, { email: 'parent.martinval@exemple.invalid' })) === 409);
ok('15 ans et plus : enregistre son e-mail', statut(() => routes['compte.email'](tGrand, { email: 'grand@exemple.invalid' })) === 200);
ok('e-mail visible par la personne elle-même', routes['servants.fiche'](tGrand, { id: grand }).email === 'grand@exemple.invalid');
ok('e-mail jamais montré à l’équipe (seulement « enregistré »)', (() => { const f = routes['servants.fiche'](tAni, { id: grand }); return f.email === undefined && f.aUnEmail === true; })());
ok('e-mail obligatoire : suppression refusée', statut(() => routes['compte.email'](tGrand, { email: '' })) === 409);
ok('connexion possible avec l’e-mail', !!routes['auth.login'](null, { identifiant: 'grand@exemple.invalid', motDePasse: 'un-mot-de-passe-a-moi' }).token);
ok('mot de passe oublié : lien envoyé à son propre e-mail', routes['auth.oubli'](null, { identifiant: 'grand@exemple.invalid' }).envois[0]?.a === 'g•••@exemple.invalid');
ok('e-mail pris par un servant : refusé pour un nouvel animateur', statut(() => routes['admin.inviterAnimateur'](tAdm, { email: 'grand@exemple.invalid', nom: 'X' })) === 409);
ok('journal : e-mail tracé sans l’adresse', routes['admin.journal'](tAdm, { action: 'email_enregistre' }).some((j) => j.cible === grand));
ok('export : l’e-mail fait partie des données', routes['admin.exporterFiche'](tAdm, { servantId: grand }).compte.email === 'grand@exemple.invalid');
ok('moins de 15 ans : pas d’e-mail', statut(() => routes['compte.email'](tSrv, { email: 'jules@exemple.invalid' })) === 403);
ok('parent : pas de route e-mail servant', statut(() => routes['compte.email'](tPar, { email: 'x@exemple.invalid' })) === 403);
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
ok('mineur : droits refusés sans l’accord du parent', statut(() => routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: true })) === 409);
const tFontanel = connecter('parent.fontanel@exemple.invalid');
ok('animateur : ne note pas l’accord si un parent a un compte', statut(() => routes['droitsAnimateur.accordRecueilli'](tAni, { servantId: 's-03' })) === 409);
ok('parent : ne donne pas l’accord pour un autre enfant', statut(() => routes['droitsAnimateur.accordParent'](tPar, { servantId: 's-03', donne: true })) === 403);
ok('servant : ne se donne pas l’accord lui-même', statut(() => routes['droitsAnimateur.accordParent'](tSrv, { servantId: 's-03', donne: true })) === 403);
ok('parent : donne son accord pour les droits d’animateur', statut(() => routes['droitsAnimateur.accordParent'](tFontanel, { servantId: 's-03', donne: true })) === 200);
ok('admin : donne les droits à serv-0427 (Thuriféraire)', statut(() => routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: true })) === 200);
ok('droits donnés : ancienne session fermée (reconnexion)', statut(() => routes['auth.moi'](tSrv)) === 401);
const loginSA = routes['auth.login'](null, { identifiant: 'serv-0427', motDePasse: MDP });
ok('droits donnés : 2FA à configurer à la connexion suivante', loginSA.mfaRequis && !!loginSA.totpAConfigurer);
routes['auth.totp'](loginSA.token, { code: '123456' });
ok('2FA configurée : plus d’enrôlement ensuite', !routes['auth.login'](null, { identifiant: 'serv-0427', motDePasse: MDP }).totpAConfigurer);
const tSrv2 = loginSA.token;
ok('servant-animateur : pas de téléphones des parents par défaut', routes['servants.fiche'](tSrv2, { id: 's-01' }).parents === undefined);
ok('animateur : ne rend pas les téléphones visibles', statut(() => routes['admin.voirTelephones'](tAni, { userId: 'u-srv1', actif: true })) === 403);
ok('admin : rend les téléphones visibles', statut(() => routes['admin.voirTelephones'](tAdm, { userId: 'u-srv1', actif: true })) === 200);
ok('servant-animateur autorisé : voit les téléphones des parents', routes['servants.fiche'](connecter('serv-0427'), { id: 's-01' }).parents.some((p) => p.telephone === '0639980001'));
ok('servant-animateur : pas de téléphones de ses propres parents (sa fiche)', routes['servants.fiche'](connecter('serv-0427'), { id: 's-03' }).parents === undefined);
ok('retrait de l’accord du parent : droits retirés', (routes['droitsAnimateur.accordParent'](tFontanel, { servantId: 's-03', donne: false }),
  routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv1').droitsAnimateur === false));
routes['droitsAnimateur.accordParent'](tFontanel, { servantId: 's-03', donne: true });
routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: true });
ok('téléphones : masqués de nouveau après le retrait des droits', !routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv1').voirTelephones);
ok('serv-0427 avec droits : accède à la liste', statut(() => routes['servants.lister'](connecter('serv-0427'), {})) === 200);
routes['admin.droitsAnimateur'](tAdm, { userId: 'u-srv1', actif: false });
const tSrv3 = connecter('serv-0427');
ok('droits retirés : plus d’accès à la liste', statut(() => routes['servants.lister'](tSrv3, {})) === 403);

// --- Activation d'un compte animateur (lien reçu par e-mail)
ok('animateur invité : connexion refusée avant activation', statut(() => routes['auth.login'](null, { identifiant: 'nouvelle.animatrice@paroisse.invalid', motDePasse: MDP })) === 403);
ok('activation : lien inconnu refusé', statut(() => routes['activation.verifier'](null, { jeton: 'faux' })) === 404);
ok('activation : secret TOTP fourni (QR code)', !!routes['activation.verifier'](null, { jeton: 'demo-activation' }).secret);
ok('activation : mot de passe < 12 caractères refusé', statut(() => routes['activation.terminer'](null, { jeton: 'demo-activation', motDePasse: 'court', code: '123456' })) === 400);
ok('activation : code TOTP obligatoire', statut(() => routes['activation.terminer'](null, { jeton: 'demo-activation', motDePasse: 'mot-de-passe-claire', code: '' })) === 400);
ok('activation : terminée', statut(() => routes['activation.terminer'](null, { jeton: 'demo-activation', motDePasse: 'mot-de-passe-claire', code: '123456' })) === 200);
ok('activation : lien à usage unique', statut(() => routes['activation.verifier'](null, { jeton: 'demo-activation' })) === 404);
const loginClaire = routes['auth.login'](null, { identifiant: 'nouvelle.animatrice@paroisse.invalid', motDePasse: 'mot-de-passe-claire' });
ok('animatrice activée : connexion avec 2FA déjà configurée', loginClaire.mfaRequis && !loginClaire.totpAConfigurer);
ok('admin : l’invitation renvoie un lien d’activation (esquisse)', !!routes['admin.inviterAnimateur'](tAdm, { email: 'autre.animateur@paroisse.invalid', nom: 'Autre A.' }).lienActivation);

// --- Appareil connu : rouvrir l'application redemande le mot de passe, pas la 2FA
const lPar = routes['auth.login'](null, { identifiant: 'parent.daumier@exemple.invalid', motDePasse: MDP });
ok('appareil : connu après connexion', routes['auth.appareil'](null, { appareil: lPar.appareil }).identifiant === 'parent.daumier@exemple.invalid');
ok('appareil : mauvais mot de passe refusé', statut(() => routes['auth.deverrouiller'](null, { appareil: lPar.appareil, motDePasse: 'faux' })) === 401);
const tRetour = routes['auth.deverrouiller'](null, { appareil: lPar.appareil, motDePasse: MDP }).token;
ok('appareil : mot de passe retapé → nouvelle session', statut(() => routes['servants.mesFiches'](tRetour)) === 200);
const lAni = routes['auth.login'](null, { identifiant: 'animatrice.demo@paroisse.invalid', motDePasse: MDP });
ok('appareil : impossible de rouvrir avant la 2FA', statut(() => routes['auth.deverrouiller'](null, { appareil: lAni.appareil, motDePasse: MDP })) === 401);
routes['auth.totp'](lAni.token, { code: '123456' });
const tAniRetour = routes['auth.deverrouiller'](null, { appareil: lAni.appareil, motDePasse: MDP }).token;
ok('appareil : animateur rouvre sans refaire la 2FA', statut(() => routes['servants.lister'](tAniRetour, {})) === 200);
routes['auth.deconnexion'](tRetour, { appareil: lPar.appareil });
ok('déconnexion : appareil oublié', statut(() => routes['auth.appareil'](null, { appareil: lPar.appareil })) === 401);

// --- Parent : prénom, nom, téléphone ; enfant avec 2 parents
const { id: petit } = routes['servants.creer'](tAni, { prenom: 'Fictif', nom: 'Petit', anneeNaissance: AN - 9, parcours: 'servants', lieu: 'lieusaint' });
const codeP1 = routes['invitations.creer'](tAni, { servantId: petit }).code;
const codeP2 = routes['invitations.creer'](tAni, { servantId: petit }).code;
const base = { email: 'mere.petit@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: true };
ok('parent : prénom et nom obligatoires', statut(() => routes['invitations.utiliser'](null, { ...base, code: codeP1, prenom: '', nom: '' })) === 400);
ok('parent : téléphone invalide refusé', statut(() => routes['invitations.utiliser'](null, { ...base, code: codeP1, prenom: 'Mère', nom: 'Petit', telephone: '12' })) === 400);
const tMere = routes['invitations.utiliser'](null, { ...base, code: codeP1, prenom: 'Mère', nom: 'Petit', telephone: '06 39 98 00 11' }).token;
const tPere = routes['invitations.utiliser'](null, { ...base, email: 'pere.petit@exemple.invalid', code: codeP2, prenom: 'Père', nom: 'Petit' }).token;
ok('deux parents liés à la même fiche', routes['servants.fiche'](tAni, { id: petit }).parents.length === 2);
ok('animateur : voit le téléphone du parent', routes['servants.fiche'](tAni, { id: petit }).parents.some((p) => p.nom === 'Mère Petit' && p.telephone === '0639980011'));
ok('téléphone facultatif', routes['servants.fiche'](tAni, { id: petit }).parents.some((p) => p.nom === 'Père Petit' && p.telephone === null));
ok('parent : ne voit pas les téléphones (pas d’infos équipe)', routes['servants.fiche'](tMere, { id: petit }).parents === undefined);
ok('servant-animateur sans permission : pas de contacts', routes['servants.fiche'](connecter('serv-0710'), { id: petit }).parents === undefined);
ok('parent : modifie son téléphone', statut(() => routes['compte.modifier'](tMere, { prenom: 'Mère', nom: 'Petit', telephone: '0639980012', email: 'mere.petit@exemple.invalid' })) === 200);
ok('parent : changement d’e-mail sans mot de passe refusé', statut(() => routes['compte.modifier'](tMere, { prenom: 'Mère', nom: 'Petit', email: 'mere2.petit@exemple.invalid' })) === 400);
ok('parent : change d’e-mail avec son mot de passe', statut(() => routes['compte.modifier'](tMere, { prenom: 'Mère', nom: 'Petit', email: 'mere2.petit@exemple.invalid', motDePasse: 'motdepasse-assez-long' })) === 200);
ok('parent : se connecte avec le nouvel e-mail', statut(() => routes['auth.login'](null, { identifiant: 'mere2.petit@exemple.invalid', motDePasse: 'motdepasse-assez-long' })) === 200);
ok('servant : pas de modification de profil parent', statut(() => routes['compte.modifier'](tSrv3, { prenom: 'X', nom: 'Y' })) === 403);

// --- Le parent demande un compte pour son enfant ; mot de passe de l'enfant
ok('parent : ne demande pas de compte pour un autre enfant', statut(() => routes['comptesServant.demander'](tMere, { servantId: 's-01' })) === 403);
ok('parent : demande un compte pour son enfant', statut(() => routes['comptesServant.demander'](tMere, { servantId: petit })) === 200);
ok('demande de compte visible sur la fiche (équipe)', routes['servants.fiche'](tAni, { id: petit }).demandeCompte?.parNom === 'Mère Petit');
const comptePetit = routes['comptesServant.creer'](tAni, { servantId: petit });
ok('compte créé : la demande disparaît', routes['servants.fiche'](tAni, { id: petit }).demandeCompte === null);
ok('parent : mot de passe trop court pour l’enfant refusé', statut(() => routes['comptesServant.motDePasseParParent'](tMere, { servantId: petit, motDePasse: 'court' })) === 400);
ok('parent : ne change pas le mot de passe d’un autre enfant', statut(() => routes['comptesServant.motDePasseParParent'](tMere, { servantId: 's-03', motDePasse: 'nouveau-mot-de-passe' })) === 403);
ok('parent : change le mot de passe de son enfant', statut(() => routes['comptesServant.motDePasseParParent'](tPere, { servantId: petit, motDePasse: 'nouveau-mot-de-passe' })) === 200);
const tPetit = routes['auth.login'](null, { identifiant: comptePetit.identifiant, motDePasse: 'nouveau-mot-de-passe' }).token;
ok('mot de passe choisi par le parent : provisoire pour l’enfant', routes['auth.moi'](tPetit).changementMdpRequis === true);

// --- Mot de passe oublié
const oubliParent = routes['auth.oubli'](null, { identifiant: 'pere.petit@exemple.invalid' });
ok('oubli (parent) : lien envoyé à son e-mail', oubliParent.envois.length === 1 && oubliParent.envois[0].a === 'p•••@exemple.invalid');
const jetonParent = oubliParent.envois[0].lien.split('jeton=')[1];
ok('oubli (parent) : mot de passe non provisoire', routes['auth.verifierLien'](null, { jeton: jetonParent }).provisoire === false);
routes['auth.reinitialiser'](null, { jeton: jetonParent, motDePasse: 'encore-un-mot-de-passe' });
ok('oubli (parent) : nouveau mot de passe actif', statut(() => routes['auth.login'](null, { identifiant: 'pere.petit@exemple.invalid', motDePasse: 'encore-un-mot-de-passe' })) === 200);
ok('oubli : lien à usage unique', statut(() => routes['auth.reinitialiser'](null, { jeton: jetonParent, motDePasse: 'encore-un-mot-de-passe' })) === 404);
ok('oubli (parent) : anciennes sessions fermées', statut(() => routes['auth.moi'](tPere)) === 401);
const oubliEnfant = routes['auth.oubli'](null, { identifiant: comptePetit.identifiant });
ok('oubli (servant sans e-mail) : lien envoyé aux e-mails des 2 parents', oubliEnfant.envois.length === 2);
ok('oubli (servant) : mot de passe choisi par le parent = provisoire', routes['auth.verifierLien'](null, { jeton: oubliEnfant.envois[0].lien.split('jeton=')[1] }).provisoire === true);
const oubliInconnu = routes['auth.oubli'](null, { identifiant: 'personne@exemple.invalid' });
ok('oubli : même message pour un compte inconnu', oubliInconnu.message === oubliParent.message && oubliInconnu.envois.length === 0);
ok('oubli (servant sans parent ni e-mail) : rien n’est envoyé (animateur)', routes['auth.oubli'](null, { identifiant: 'serv-0903' }).envois.length === 0);
ok('animateur : réinitialise (parents liés → e-mail)', routes['comptesServant.reinitialiser'](tAni, { servantId: petit }).mode === 'email');
ok('animateur : réinitialise (sans e-mail → papier, provisoire)', routes['comptesServant.reinitialiser'](tAni, { servantId: 's-14' }).mode === 'papier');
ok('parent : ne réinitialise pas par la route équipe', statut(() => routes['comptesServant.reinitialiser'](tMere, { servantId: petit })) === 403);

// --- 15-17 ans avec un parent lié : son autorisation prévaut, le compte n'est créé que s'il le demande
const { id: ado } = routes['servants.creer'](tAni, { prenom: 'Fictive', nom: 'Ado', anneeNaissance: AN - 16, parcours: 'capelines', lieu: 'lieusaint' });
const { token: tParAdo } = routes['invitations.utiliser'](null, { code: routes['invitations.creer'](tAni, { servantId: ado }).code, email: 'parent.ado@exemple.invalid', motDePasse: 'motdepasse-assez-long', consentement: true, prenom: 'Parent', nom: 'Ado' });
ok('15-17 ans avec parent lié : compte refusé sans demande du parent', statut(() => routes['comptesServant.creer'](tAni, { servantId: ado })) === 409);
ok('un autre parent ne demande pas le compte', statut(() => routes['comptesServant.demander'](tPar, { servantId: ado })) === 403);
ok('l’animateur ne demande pas à la place du parent', statut(() => routes['comptesServant.demander'](tAni, { servantId: ado })) === 403);
ok('parent : demande un compte pour son enfant de 16 ans', statut(() => routes['comptesServant.demander'](tParAdo, { servantId: ado })) === 200);
ok('demande visible par l’équipe (date et parent)', routes['servants.fiche'](tAni, { id: ado }).demandeCompte?.parNom === 'Parent Ado');
ok('journal : demande du parent tracée', routes['admin.journal'](tAdm, { action: 'demande_compte_servant' }).some((j) => j.cible === ado));
const compteAdo = routes['comptesServant.creer'](tAni, { servantId: ado });
ok('15-17 ans avec parent lié : compte créé après la demande du parent', !!compteAdo.identifiant);
const tAdo = routes['auth.login'](null, { identifiant: compteAdo.identifiant, motDePasse: compteAdo.motDePasse }).token;
routes['compte.changerMotDePasse'](tAdo, { actuel: compteAdo.motDePasse, nouveau: 'mot-de-passe-ado-1' });
ok('15-17 ans avec parent lié : autorisation parentale valable, pas de notice imposée', routes['auth.moi'](tAdo).noticeRequise === false);
ok('15-17 ans avec parent lié : e-mail facultatif', (() => { const m = routes['auth.moi'](tAdo); return !m.emailObligatoire && !m.emailRequis; })());
ok('e-mail facultatif : enregistré puis supprimé', statut(() => routes['compte.email'](tAdo, { email: 'ado@exemple.invalid' })) === 200 && statut(() => routes['compte.email'](tAdo, { email: '' })) === 200);
ok('Margaux (démo, 16 ans, mère liée) : compte refusé tant que la mère ne l’a pas demandé', statut(() => routes['comptesServant.creer'](tAni, { servantId: 's-17' })) === 409);

// --- Âge : attestation par l'animateur pendant l'année ambiguë
ok('année des 15 ans : âge incertain signalé à l’équipe', routes['servants.fiche'](tAni, { id: limite }).ageIncertain[15] === true);
ok('parent : n’atteste pas l’âge', statut(() => routes['servants.attesterAge'](tPar, { id: 's-01', age: 15 })) === 403);
ok('servant-animateur : n’atteste pas son propre âge', statut(() => routes['servants.attesterAge'](connecter('serv-0710'), { id: 's-07', age: 18 })) === 403);
// Servant-animateur : attester un âge seulement si l'admin le permet (comme les téléphones)
ok('servant-animateur sans permission : n’atteste pas l’âge des autres', statut(() => routes['servants.attesterAge'](connecter('serv-0710'), { id: 's-08', age: 15 })) === 403);
ok('servant-animateur sans permission : pas de bouton (peutAttester faux)', routes['servants.fiche'](connecter('serv-0710'), { id: 's-08' }).peutAttester === false);
ok('animateur : ne donne pas cette permission', statut(() => routes['admin.attesterAges'](tAni, { userId: 'u-srv3', actif: true })) === 403);
ok('admin : pas de permission sans droits d’animateur', statut(() => routes['admin.attesterAges'](tAdm, { userId: 'u-srv2', actif: true })) === 409);
ok('admin : permet à serv-0710 d’attester les âges', statut(() => routes['admin.attesterAges'](tAdm, { userId: 'u-srv3', actif: true })) === 200);
ok('servant-animateur autorisé : atteste les 15 ans de Bérénice', statut(() => routes['servants.attesterAge'](connecter('serv-0710'), { id: 's-08', age: 15 })) === 200);
ok('journal : permission tracée', routes['admin.journal'](tAdm, { action: 'attestation_ages_permise' }).some((j) => j.cible === 'serv-0710'));
routes['admin.attesterAges'](tAdm, { userId: 'u-srv3', actif: false });
ok('permission retirée : n’atteste plus', statut(() => routes['servants.attesterAge'](connecter('serv-0710'), { id: 'x', age: 15 })) !== 200 && !routes['admin.comptesServants'](tAdm).find((x) => x.id === 'u-srv3').attesterAges);
ok('animateur : atteste « 15 ans révolus »', statut(() => routes['servants.attesterAge'](tAni, { id: limite, age: 15 })) === 200);
ok('15 ans attestés : accord personnel possible', routes['servants.fiche'](tAni, { id: limite }).autonome === true);
ok('attestation : inutile une 2e fois', statut(() => routes['servants.attesterAge'](tAni, { id: limite, age: 15 })) === 409);
ok('attestation : 18 ans impossible pour une personne de 15 ans', statut(() => routes['servants.attesterAge'](tAni, { id: limite, age: 18 })) === 409);
ok('journal : attestation tracée', routes['admin.journal'](tAdm, { action: 'attestation_age' }).some((j) => j.cible.startsWith(limite)));

// --- 18 ans : notice + choix pour les parents, un mois, puis blocage
const tMax = connecter('serv-0518');
const moiMax = routes['auth.moi'](tMax);
ok('18 ans : notice demandée, même avec l’accord donné à 15 ans', moiMax.noticeRequise === true);
ok('18 ans : échéance d’un mois après l’attestation', moiMax.majorite.echeance === '2027-01-04' && moiMax.majorite.parents === 1);
const tDelorme = connecter('parent.delorme@exemple.invalid');
ok('18 ans : le parent ne donne plus l’autorisation', statut(() => routes['consentement.modifier'](tDelorme, { servantId: 's-15', donne: true })) === 409);
ok('18 ans : plus de code d’invitation parent', statut(() => routes['invitations.creer'](tAni, { servantId: 's-15' })) === 409);
ok('18 ans : le parent ne change pas son mot de passe', statut(() => routes['comptesServant.motDePasseParParent'](tDelorme, { servantId: 's-15', motDePasse: 'nouveau-mot-de-passe' })) === 403);
ok('18 ans : choix seulement sur sa propre fiche', statut(() => routes['majorite.choisir'](tMax, { servantId: 's-01', parentsVoient: true })) === 403);
ok('18 ans : moins de 18 ans → pas ce choix', statut(() => routes['majorite.choisir'](tAdo, { servantId: ado, parentsVoient: true })) === 409);
ok('18 ans avec parent lié : e-mail obligatoire', routes['auth.moi'](tMax).emailObligatoire === true);
ok('18 ans : accepte et masque sa fiche à ses parents', statut(() => routes['majorite.choisir'](tMax, { servantId: 's-15', parentsVoient: false })) === 200);
ok('18 ans : après la notice, e-mail demandé avant tout le reste', routes['auth.moi'](tMax).emailRequis === true && statut(() => routes['servants.fiche'](tMax, { id: 's-15' })) === 403);
ok('18 ans : enregistre son e-mail, accès à sa fiche', (routes['compte.email'](tMax, { email: 'maxence@exemple.invalid' }), statut(() => routes['servants.fiche'](tMax, { id: 's-15' }))) === 200);
ok('18 ans : statut « accord personnel »', routes['servants.fiche'](tAni, { id: 's-15' }).consentement.statut === 'personnel');
ok('parents masqués : fiche refusée au parent', statut(() => routes['servants.fiche'](tDelorme, { id: 's-15' })) === 403);
ok('parents masqués : absente de « Mes enfants »', routes['servants.mesFiches'](tDelorme).length === 0);
ok('change d’avis : ses parents voient de nouveau sa fiche', (routes['majorite.choisir'](tMax, { servantId: 's-15', parentsVoient: true }), statut(() => routes['servants.fiche'](tDelorme, { id: 's-15' }))) === 200);
ok('délai dépassé : connexion du servant bloquée', statut(() => routes['auth.login'](null, { identifiant: 'serv-0624', motDePasse: MDP })) === 403);
const tGarnier = connecter('parent.garnier@exemple.invalid');
ok('délai dépassé : fiche refusée au parent', statut(() => routes['servants.fiche'](tGarnier, { id: 's-16' })) === 403);
ok('délai dépassé : le parent ne voit que le prénom', (() => { const f = routes['servants.mesFiches'](tGarnier)[0]; return f.bloque && !f.grade; })());
ok('délai dépassé : l’équipe voit l’alerte', routes['servants.fiche'](tAni, { id: 's-16' }).majorite.bloque === true);
ok('animateur : ne débloque pas', statut(() => routes['admin.debloquerMajeur'](tAni, { servantId: 's-16' })) === 403);
ok('admin : débloque (nouveau délai d’un mois)', routes['admin.debloquerMajeur'](tAdm, { servantId: 's-16' }).echeance > AUJOURDHUI);
ok('débloqué : connexion possible, notice demandée', routes['auth.moi'](connecter('serv-0624')).noticeRequise === true);
ok('débloqué : le parent retrouve l’accès', statut(() => routes['servants.fiche'](tGarnier, { id: 's-16' })) === 200);
routes['servants.attesterAge'](tAni, { id: 's-14', age: 18 });
ok('18 ans attestés : majeur·e, choix à faire dans le mois', routes['servants.fiche'](tAni, { id: 's-14' }).majorite.echeance > AUJOURDHUI);
ok('18 ans et plus sans compte : compte créé directement', (() => {
  const { id } = routes['servants.creer'](tAni, { prenom: 'Fictif', nom: 'Majeur', anneeNaissance: AN - 20, parcours: 'servants', lieu: 'lieusaint' });
  return !!routes['comptesServant.creer'](tAni, { servantId: id }).identifiant && routes['servants.fiche'](tAni, { id }).majorite.compte === true;
})());

// --- Codes d'invitation : blocage après 5 codes faux
for (let i = 0; i < 5; i++) statut(() => routes['invitations.verifier'](null, { code: 'FAUX-000' + i }));
ok('code d’invitation : bloqué après 5 codes faux', statut(() => routes['invitations.verifier'](null, { code: 'DEMO-2026' })) === 429);
ok('journal : codes faux tracés', routes['admin.journal'](tAdm, { action: 'echec_code_invitation' }).length >= 5);
getDb().echecsCode = { n: 0, bloqueJusqua: null }; // fin du blocage (au lieu d'attendre 15 min)
ok('code d’invitation : utilisable après le blocage', statut(() => routes['invitations.verifier'](null, { code: 'DEMO-2026' })) === 200);

// --- Droits RGPD et admin
ok('parent : demande d’export sur son enfant', statut(() => routes['demandes.creer'](tPar, { servantId: 's-01', type: 'export' })) === 200);
ok('parent : ne voit que ses demandes', routes['demandes.lister'](tPar).every((d) => d.demandeur === 'Claire Martinval'));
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
