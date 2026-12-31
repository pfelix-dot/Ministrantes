// BACKEND SIMULÉ — tourne dans le navigateur pour l'esquisse uniquement.
//
// Il joue le rôle du futur serveur : chaque « route » ci-dessous vérifie
//   1. que la session est valide (et la double authentification faite si besoin),
//   2. le RÔLE de l'utilisateur,
//   3. le LIEN avec la fiche (servant = sa fiche ; parent = ses enfants).
// Ces vérifications devront être réécrites à l'identique dans le vrai backend :
// l'interface ne fait que masquer des boutons, elle ne protège rien.

import { REFERENTIEL } from '../../data/referentiel.js';
import { LIEUX, nomLieu } from '../../data/lieux.js';
import { getDb, save, AUJOURDHUI, VERSION_NOTICE, jours } from './db.js';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Durée de vie de la connexion sur un appareil (cookie). L'équipe reste à 12 h (recommandation CNIL) ;
// parents et servants : 15 jours, pour qu'un enfant ne perde pas l'habitude de son mot de passe.
const DUREE_SESSION_H = { admin: 12, animateur: 12, parent: 24 * 15, servant: 24 * 15 };
const MAX_ECHECS = 5;
const BLOCAGE_MIN = 15;
const ROLES_2FA = ['admin', 'animateur'];
// À partir de 15 ans, le servant ou la servante consent seul·e (RGPD art. 8, loi Informatique et Libertés art. 45).
const AGE_AUTONOMIE = 15;
const AGE_MAJORITE = 18;
// Après ses 18 ans, la personne a un mois pour accepter la notice et choisir si ses parents voient encore sa fiche.
const DELAI_CHOIX_MAJEUR_J = 30;
const MAX_ECHECS_CODE = 5; // codes d'invitation parent faux avant blocage temporaire
const VALIDITE_LIEN_H = 1; // lien de réinitialisation du mot de passe
const VALIDITE_ACTIVATION_J = 7; // lien d'activation d'un compte animateur
const TELEPHONE = /^(?:\+33|0)[1-9]\d{8}$/;

// ---------------------------------------------------------------- utilitaires

const maintenant = () => new Date().toISOString().slice(0, 16);
const aleatoire = (n, alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') =>
  Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => alphabet[x % alphabet.length]).join('');

function journaliser(db, userId, action, cible = '—') {
  db.journal.push({ id: 'j-' + (db.journal.length + 1) + '-' + aleatoire(3), userId, action, cible, date: maintenant() });
}

/**
 * Session valide → utilisateur.
 *  - mfa : exiger la double authentification si le compte y est soumis ;
 *  - mdp : refuser tant que le mot de passe provisoire n'a pas été remplacé ;
 *  - notice : refuser tant qu'un servant de 15 ans et plus n'a pas accepté la notice, ou n'a pas
 *    enregistré son e-mail quand il est obligatoire (seules quelques routes restent ouvertes :
 *    qui suis-je, accepter / retirer, e-mail, demandes RGPD).
 * Un compte servant bloqué (majeur·e sans choix après un mois) est refusé partout.
 */
function session(db, token, { mfa = true, notice = true, mdp = true } = {}) {
  const s = db.sessions.find((x) => x.token === token);
  if (!s || new Date(s.expire) < new Date()) throw new ApiError(401, 'Session expirée, veuillez vous reconnecter.');
  if (mfa && !s.mfaOk) throw new ApiError(401, 'Double authentification requise.');
  const user = db.users.find((u) => u.id === s.userId && u.actif);
  if (!user) throw new ApiError(401, 'Compte désactivé.');
  if (user.role === 'servant' && bloqueMajeur(db, servantDe(db, user))) throw new ApiError(403, MSG_BLOQUE);
  if (mdp && user.motDePasseProvisoire) throw new ApiError(403, 'Choisissez d’abord votre nouveau mot de passe.');
  if (notice && noticeRequise(db, user)) throw new ApiError(403, 'Lisez et acceptez la notice d’information pour continuer.');
  if (notice && emailRequis(db, user)) throw new ApiError(403, 'Enregistrez ton adresse e-mail pour continuer.');
  return user;
}

const MSG_BLOQUE = 'Compte bloqué : le choix demandé après les 18 ans n’a pas été fait dans le mois. Demandez le déblocage à un administrateur.';

// ---------------------------------------------------------------- âge
// On ne connaît que l'année de naissance. Un âge est compté seulement quand il est CERTAIN
// (1er janvier de l'année de naissance + âge + 1), ou quand l'animateur l'a attesté
// pendant l'année ambiguë, après avoir vu le jeune et son parent (pas de pièce d'identité).

const annee = () => Number(AUJOURDHUI.slice(0, 4));

/** Date à partir de laquelle l'âge est atteint (certain ou attesté), ou null. */
function dateAge(s, age) {
  const certain = `${s.anneeNaissance + age + 1}-01-01`;
  const atteste = s.attestations?.[age]?.date;
  return [certain, atteste].filter((d) => d && d <= AUJOURDHUI).sort()[0] ?? null;
}

const majeur = (s) => !!dateAge(s, AGE_MAJORITE);

/** 15 ans et plus (certain ou attesté) : accord personnel possible, sans parent. */
function autonome(s) {
  return majeur(s) || !!dateAge(s, AGE_AUTONOMIE);
}

/** Année ambiguë : l'âge est peut-être atteint (anniversaire inconnu), mais ni certain ni attesté. */
const ageIncertain = (s, age) => annee() - s.anneeNaissance === age && !dateAge(s, age);

const compteDe = (db, servantId) => db.users.find((u) => u.role === 'servant' && u.servantId === servantId);
const servantDe = (db, user) => db.servants.find((x) => x.id === user.servantId);

/**
 * Passage à 18 ans : la personne (avec un compte) a un mois pour accepter la notice et choisir
 * si ses parents voient encore sa fiche. Le mois commence à la majorité, ou plus tard si le compte
 * a été créé après, ou au déblocage par l'admin. Passé ce délai : compte bloqué, parents sans accès.
 */
function etatMajorite(db, s) {
  const depuis = dateAge(s, AGE_MAJORITE);
  if (!depuis) return null;
  const compte = compteDe(db, s.id);
  if (!compte) return { depuis, compte: false };
  if (compte.majorite) return { depuis, compte: true, choix: compte.majorite };
  const echeance = jours([depuis, compte.creeLe ?? depuis, s.deblocageLe ?? depuis].sort().pop(), DELAI_CHOIX_MAJEUR_J);
  return { depuis, compte: true, echeance, bloque: echeance < AUJOURDHUI };
}

const bloqueMajeur = (db, s) => !!s && !!etatMajorite(db, s)?.bloque;

/** Ferme toutes les sessions d'un compte (tous ses appareils). */
function fermerSessions(db, userId, sauf = null) {
  db.sessions = db.sessions.filter((x) => x.userId !== userId || x.token === sauf);
  const garder = db.sessions.find((x) => x.token === sauf)?.appareil;
  db.appareils = db.appareils.filter((x) => x.userId !== userId || x.jeton === garder);
}

/** Compte servant de 15 ans et plus sans accord valable (ni le sien, ni celui d'un parent). */
function noticeRequise(db, user) {
  if (user.role !== 'servant') return false;
  const s = db.servants.find((x) => x.id === user.servantId);
  return !!s && autonome(s) && !ACCORD_VALABLE.includes(consentement(db, s.id).statut);
}

function exigerRole(user, ...roles) {
  if (!roles.includes(user.role)) throw new ApiError(403, 'Action non autorisée pour votre rôle.');
}

/** Droits d'animateur : animateur, admin, ou compte servant à qui l'admin a donné ces droits. */
function aDroitsEquipe(user) {
  return user.role === 'admin' || user.role === 'animateur' || (user.role === 'servant' && !!user.droitsAnimateur);
}

function exigerEquipe(user) {
  if (!aDroitsEquipe(user)) throw new ApiError(403, 'Action réservée à l’équipe d’animation.');
}

function lienParent(db, user, servantId) {
  return db.liensParent.find((l) => l.parentUserId === user.id && l.servantId === servantId);
}

/** Lien parent qui donne encore accès à la fiche : pas masqué par le choix du jeune majeur. */
const lienVisible = (l) => !!l && !l.masqueLe;

/** Parents dont le lien est visible (pour les contacts et les e-mails de réinitialisation). */
const parentsVisibles = (db, servantId) =>
  db.liensParent.filter((l) => l.servantId === servantId && lienVisible(l)).map((l) => db.users.find((u) => u.id === l.parentUserId && u.actif)).filter(Boolean);

/**
 * Règle centrale « qui peut voir / modifier quelle fiche ».
 *  - voir : équipe (toutes), parent (ses enfants), servant (la sienne) ;
 *  - modifier ({ modifier: true }) : équipe uniquement, et JAMAIS sa propre fiche
 *    (un servant qui a les droits d'animateur ne peut ni valider ses étapes ni se remettre un grade).
 */
function exigerAccesFiche(db, user, servantId, { modifier = false } = {}) {
  const parent = user.role === 'parent' && lienVisible(lienParent(db, user, servantId));
  const ok =
    aDroitsEquipe(user) ||
    parent ||
    (user.role === 'servant' && user.servantId === servantId);
  if (!ok) throw new ApiError(403, 'Vous n’avez pas accès à cette fiche.');
  if (parent && bloqueMajeur(db, db.servants.find((x) => x.id === servantId)))
    throw new ApiError(403, 'Fiche bloquée : votre enfant majeur·e n’a pas fait son choix dans le mois. Demandez le déblocage à un administrateur.');
  if (modifier) {
    exigerEquipe(user);
    if (user.servantId && user.servantId === servantId)
      throw new ApiError(403, 'Vous ne pouvez pas modifier votre propre fiche : un autre membre de l’équipe s’en occupe.');
  }
  const s = db.servants.find((x) => x.id === servantId);
  if (!s) throw new ApiError(404, 'Fiche introuvable.');
  return s;
}

function verifierMotDePasse(mdp, avec2fa) {
  const min = avec2fa ? 12 : 14;
  if (!mdp || mdp.length < min) throw new ApiError(400, `Le mot de passe doit contenir au moins ${min} caractères.`);
}

const avec2fa = (user) => ROLES_2FA.includes(user.role) || !!user.droitsAnimateur;

/** Téléphone du parent : facultatif (en attente de l'accord du DPO), format français. */
function normaliserTelephone(t) {
  const n = (t ?? '').replace(/[\s.-]/g, '');
  if (!n) return null;
  if (!TELEPHONE.test(n)) throw new ApiError(400, 'Numéro de téléphone invalide (ex. 06 12 34 56 78).');
  return n;
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Adresse déjà utilisée : identifiant d'un compte (parent, équipe) ou e-mail d'un compte servant. */
const emailPris = (db, email, sauf = null) =>
  db.users.some((x) => x !== sauf && (x.identifiant.toLowerCase() === email.toLowerCase() || x.email?.toLowerCase() === email.toLowerCase()));

/** Compte par identifiant (serv-XXXX, e-mail du parent ou de l'équipe) ou par e-mail d'un compte servant. */
const trouverCompte = (db, id) => db.users.find((u) => (u.identifiant.toLowerCase() === id || u.email?.toLowerCase() === id) && u.actif);

/**
 * E-mail du compte servant (15 ans et plus uniquement, saisi par la personne elle-même, jamais par l'équipe) :
 * OBLIGATOIRE si aucun parent n'est lié à la fiche, ou à 18 ans (le parent ne reçoit plus les demandes d'un majeur) ;
 * facultatif sinon. Sert uniquement à se connecter et à récupérer son mot de passe.
 */
function emailObligatoire(db, s) {
  return autonome(s) && (majeur(s) || !db.liensParent.some((l) => l.servantId === s.id));
}

/** Notice acceptée, mais e-mail obligatoire pas encore saisi : tout le reste est refusé. */
function emailRequis(db, user) {
  if (user.role !== 'servant' || user.email) return false;
  const s = servantDe(db, user);
  return !!s && emailObligatoire(db, s) && !noticeRequise(db, user);
}

/** Secret TOTP (base32) : en production, généré et gardé chiffré côté serveur. */
const secretTotp = () => aleatoire(32, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567');

/** Masque une adresse pour l'afficher : m•••@exemple.fr */
const masquerEmail = (e) => e.replace(/^(.).*(@.*)$/, '$1•••$2');

/** Lien de réinitialisation envoyé par e-mail (simulé : l'esquisse renvoie le lien pour pouvoir le suivre). */
function envoyerLien(db, cible, destinataires, provisoire) {
  const jeton = aleatoire(32);
  db.liensMdp.push({ jeton, userId: cible.id, expire: new Date(Date.now() + VALIDITE_LIEN_H * 3600e3).toISOString(), provisoire, utilise: false });
  return destinataires.map((a) => ({ a: masquerEmail(a), lien: '#/reinitialiser?jeton=' + jeton }));
}

/**
 * Identifiant + mot de passe → utilisateur. Blocage de 15 min après 5 échecs sur un même identifiant
 * (en production : aussi un plafond par adresse IP). Chaque échec est journalisé.
 */
function verifierIdentifiants(db, id, motDePasse) {
  const e = db.echecs[id];
  if (e && e.bloqueJusqua && new Date(e.bloqueJusqua) > new Date())
    throw new ApiError(429, `Trop de tentatives. Réessayez dans ${BLOCAGE_MIN} minutes.`);
  const user = trouverCompte(db, id);
  if (user && !user.motDePasse) throw new ApiError(403, 'Compte pas encore activé : utilisez le lien reçu par e-mail.');
  if (!user || user.motDePasse !== motDePasse) {
    const n = (e?.n ?? 0) + 1;
    db.echecs[id] = { n, bloqueJusqua: n >= MAX_ECHECS ? new Date(Date.now() + BLOCAGE_MIN * 60e3).toISOString() : null };
    journaliser(db, user?.id ?? null, 'echec_connexion', id);
    save();
    throw new ApiError(401, 'Identifiant ou mot de passe incorrect.');
  }
  delete db.echecs[id];
  if (user.role === 'servant' && bloqueMajeur(db, servantDe(db, user))) throw new ApiError(403, MSG_BLOQUE);
  return user;
}

/** Appareil connu : jeton valable, 2FA déjà faite à la connexion, compte actif. */
function appareilValide(db, jeton) {
  const a = db.appareils.find((x) => x.jeton === jeton);
  if (!a || new Date(a.expire) < new Date() || !a.mfaOk || !db.users.some((u) => u.id === a.userId && u.actif))
    throw new ApiError(401, 'Connexion expirée, reconnectez-vous.');
  return a;
}

function lienMdpValide(db, jeton) {
  const l = db.liensMdp.find((x) => x.jeton === jeton);
  if (!l || l.utilise || new Date(l.expire) < new Date()) throw new ApiError(404, 'Lien inconnu, déjà utilisé ou expiré. Refaites une demande.');
  return l;
}

function activationValide(db, jeton) {
  const u = db.users.find((x) => x.activation?.jeton === jeton && x.actif);
  if (!jeton || !u || u.activation.expire < AUJOURDHUI) throw new ApiError(404, 'Lien d’activation inconnu ou expiré : demandez une nouvelle invitation à un administrateur.');
  return u;
}

/**
 * Code d'invitation parent. Contre les essais au hasard : après 5 codes faux, blocage de 15 min.
 * Dans l'esquisse, le compteur est commun au navigateur ; en production, il est tenu par adresse IP
 * (et un plafond global par jour), car on ne sait pas encore qui essaie.
 */
function verifierCode(db, code) {
  const b = db.echecsCode;
  if (b.bloqueJusqua && new Date(b.bloqueJusqua) > new Date())
    throw new ApiError(429, `Trop de codes incorrects. Réessayez dans ${BLOCAGE_MIN} minutes.`);
  const c = (code ?? '').trim().toUpperCase();
  const inv = db.invitations.find((i) => i.code === c);
  if (!inv || inv.utiliseLe || inv.expireLe < AUJOURDHUI) {
    b.n = (b.n ?? 0) + 1;
    b.bloqueJusqua = b.n >= MAX_ECHECS_CODE ? new Date(Date.now() + BLOCAGE_MIN * 60e3).toISOString() : null;
    if (b.bloqueJusqua) b.n = 0;
    journaliser(db, null, 'echec_code_invitation', c.slice(0, 2) + '••');
    save();
    throw new ApiError(404, 'Code inconnu, déjà utilisé ou expiré.');
  }
  db.echecsCode = { n: 0, bloqueJusqua: null };
  return inv;
}

const parcoursDe = (s) => REFERENTIEL.parcours.find((p) => p.id === s.parcours);
const nomUser = (db, id) => db.users.find((u) => u.id === id)?.nomAffiche ?? '—';
const initialesUser = (db, id) => {
  const u = db.users.find((x) => x.id === id);
  return u?.initiales ?? (u?.nomAffiche ?? '?').split(/\s+/).map((m) => m[0]).join('').slice(0, 2).toUpperCase();
};

/**
 * Accord pour le suivi d'une fiche :
 *  - 15 ans et plus : le choix de la personne elle-même (notice acceptée ou retirée) prime ;
 *    à défaut, une autorisation parentale déjà donnée reste valable ;
 *  - moins de 15 ans : autorisation parentale.
 *  - 18 ans et plus : seulement le choix fait par la personne APRÈS ses 18 ans (l'autorisation parentale ne vaut plus).
 * Statuts : donne (parent) | personnel (l'intéressé·e) | retire | en_attente (parent) | a_accepter (15 ans et plus).
 */
const ACCORD_VALABLE = ['donne', 'personnel'];

function consentement(db, servantId) {
  const s = db.servants.find((x) => x.id === servantId);
  const auto = !!s && autonome(s);
  const maj = !!s && majeur(s);
  const compte = compteDe(db, servantId);
  const perso = maj ? (compte?.majorite ? compte.notice : null) : auto ? compte?.notice : null;
  if (perso) return perso.retireLe
    ? { statut: 'retire', date: perso.retireLe, par: 'personnel' }
    : { statut: 'personnel', date: perso.date, version: perso.version };
  if (maj) return { statut: 'a_accepter', majeur: true };
  const liens = db.liensParent.filter((l) => l.servantId === servantId);
  const actif = liens.find((l) => l.dateConsentement && !l.retireLe);
  if (actif) return { statut: 'donne', date: actif.dateConsentement, version: actif.versionNotice };
  if (liens.some((l) => l.retireLe)) return { statut: 'retire', date: liens.find((l) => l.retireLe).retireLe, par: 'parent' };
  return { statut: auto ? 'a_accepter' : 'en_attente' };
}

/** Grades terminés (toutes les étapes validées) mais pas encore remis, dans l'ordre. */
function gradesPrets(db, s) {
  const faits = new Set(db.acquis.filter((a) => a.servantId === s.id).map((a) => a.competenceId));
  const obtenus = new Set(db.gradesObtenus.filter((o) => o.servantId === s.id).map((o) => o.gradeId));
  return parcoursDe(s).grades.filter((g) => !obtenus.has(g.id) && g.competences.every((c) => faits.has(c.id)));
}

/** Remet le grade g et, en même temps, les grades inférieurs terminés mais pas encore remis
 *  (une seule remise d'insigne : le plus haut). Refuse si une étape manque, ici ou avant. */
function remettreJusqua(db, u, s, g) {
  const faits = new Set(db.acquis.filter((a) => a.servantId === s.id).map((a) => a.competenceId));
  const obtenu = (x) => db.gradesObtenus.some((o) => o.servantId === s.id && o.gradeId === x.id);
  if (!g.competences.every((c) => faits.has(c.id))) throw new ApiError(409, 'Toutes les compétences du grade doivent être validées.');
  const avant = g.rang ? parcoursDe(s).grades.filter((x) => x.rang < g.rang && !obtenu(x)) : [];
  if (avant.some((x) => !x.competences.every((c) => faits.has(c.id))))
    throw new ApiError(409, 'Les grades précédents doivent être terminés d’abord.');
  if (obtenu(g)) return;
  for (const x of [...avant, g]) db.gradesObtenus.push({ servantId: s.id, gradeId: x.id, date: AUJOURDHUI, validateurId: u.id });
  journaliser(db, u.id, 'remise_grade', `${s.id} · ${g.nom}${avant.length ? ` (avec ${avant.map((x) => x.nom).join(', ')})` : ''}`);
}

// Grade à partir duquel un compte servant peut recevoir les droits d'animateur.
// Il suffit que toutes les étapes du grade soient validées : la cérémonie de remise de l'insigne peut attendre.
const GRADE_MIN_ANIMATEUR = { servants: 'S-THU', capelines: 'C-HON' };
function gradeMinAnimateur(s) {
  return parcoursDe(s).grades.find((g) => g.id === GRADE_MIN_ANIMATEUR[s.parcours]);
}
function peutEtreAnimateur(db, s) {
  const min = gradeMinAnimateur(s);
  const obtenus = new Set(db.gradesObtenus.filter((g) => g.servantId === s.id).map((g) => g.gradeId));
  const faits = new Set(db.acquis.filter((a) => a.servantId === s.id).map((a) => a.competenceId));
  return parcoursDe(s).grades.some((g) => g.rang >= min.rang && (obtenus.has(g.id) || g.competences.every((c) => faits.has(c.id))));
}

/**
 * Attester un âge (année ambiguë des 15 ou 18 ans) : équipe adulte, ou compte servant avec droits d'animateur
 * seulement si l'admin le lui a permis (comme pour les téléphones des parents).
 */
const peutAttester = (user) => user.role === 'animateur' || user.role === 'admin' || (user.role === 'servant' && !!user.droitsAnimateur && !!user.attesterAges);

/** Droits d'animateur d'un mineur : l'accord du parent est nécessaire (sauf à 18 ans et plus). */
const accordDroitsOk = (s) => majeur(s) || !!s.accordDroitsAnimateur;

/** Retrait de l'accord du parent : les droits d'animateur tombent, la personne est déconnectée. */
function retirerAccordDroits(db, s) {
  s.accordDroitsAnimateur = null;
  const c = compteDe(db, s.id);
  if (c?.droitsAnimateur) {
    Object.assign(c, { droitsAnimateur: false, voirTelephones: false, attesterAges: false });
    fermerSessions(db, c.id);
  }
}

function resume(db, s) {
  const p = parcoursDe(s);
  const obtenus = db.gradesObtenus.filter((g) => g.servantId === s.id).map((g) => g.gradeId);
  const actuel = [...p.grades].reverse().find((g) => obtenus.includes(g.id));
  const sesAcquis = db.acquis.filter((a) => a.servantId === s.id);
  const faits = new Set(sesAcquis.map((a) => a.competenceId));
  // Un grade terminé mais pas encore remis ne bloque pas : l'objectif passe au grade suivant.
  const complet = (g) => g.competences.every((c) => faits.has(c.id));
  const aRemettre = p.grades.filter((g) => !obtenus.includes(g.id) && complet(g));
  const suivant = p.grades.find((g) => !obtenus.includes(g.id) && !complet(g)) ?? aRemettre[0];
  const dernier = [...sesAcquis].sort((x, y) => y.date.localeCompare(x.date))[0];
  const libelle = (id) => REFERENTIEL.parcours.flatMap((x) => x.grades).concat(REFERENTIEL.distinctions).flatMap((g) => g.competences).find((c) => c.id === id)?.libelle;
  return {
    derniereReussite: dernier ? { libelle: libelle(dernier.competenceId), date: dernier.date } : null,
    id: s.id,
    prenom: s.prenom,
    nom: s.nom,
    anneeNaissance: s.anneeNaissance,
    parcours: { id: p.id, nom: p.nom, insigne: p.insigne },
    grade: actuel ? { id: actuel.id, nom: actuel.nom, couleur: actuel.couleur, insigne: actuel.insigne } : { id: null, nom: 'Sans grade', couleur: 'aucun' },
    prochain: suivant
      ? { nom: suivant.nom, couleur: suivant.couleur, insigne: suivant.insigne, faits: suivant.competences.filter((c) => faits.has(c.id)).length, total: suivant.competences.length }
      : null,
    aRemettre: aRemettre.map((g) => g.nom),
    dateArret: s.dateArret,
    lieu: { id: s.lieu, nom: nomLieu(s.lieu) },
    enService: !s.dateArret,
    consentement: consentement(db, s.id).statut,
    majeur: majeur(s),
  };
}

function fiche(db, s, user) {
  const p = parcoursDe(s);
  const acquis = new Map(db.acquis.filter((a) => a.servantId === s.id).map((a) => [a.competenceId, a]));
  const obtenus = new Map(db.gradesObtenus.filter((g) => g.servantId === s.id).map((g) => [g.gradeId, g]));
  const avecAcquis = (c) => {
    const a = acquis.get(c.id);
    return { ...c, acquis: a ? { date: a.date, validateur: initialesUser(db, a.validateurId) } : null };
  };
  const grades = p.grades.map((g) => ({
    ...g,
    obtenu: obtenus.has(g.id) ? { date: obtenus.get(g.id).date, validateur: initialesUser(db, obtenus.get(g.id).validateurId) } : null,
    competences: g.competences.map(avecAcquis),
  }));
  const distinctions = REFERENTIEL.distinctions
    .filter((d) => d.parcours === p.id)
    .map((d) => ({ ...d, obtenu: obtenus.has(d.id) ? { date: obtenus.get(d.id).date } : null, competences: d.competences.map(avecAcquis) }));
  const roles = [...new Set(p.grades.flatMap((g) => g.competences).filter((c) => c.role && acquis.has(c.id)).map((c) => c.role))];
  const age = Number(AUJOURDHUI.slice(0, 4)) - s.anneeNaissance;
  const compte = compteDe(db, s.id);
  const equipe = aDroitsEquipe(user) && s.id !== user.servantId;
  const adulte = user.role === 'animateur' || user.role === 'admin'; // équipe adulte (pas un compte servant)
  // Contacts des parents : équipe adulte, ou compte servant avec droits d'animateur si l'admin le lui a permis.
  const contacts = adulte || (equipe && !!user.voirTelephones);
  const liens = db.liensParent.filter((l) => l.servantId === s.id);
  const moi = user.role === 'servant' && user.servantId === s.id;
  const famille = moi || user.role === 'parent';
  return {
    ...resume(db, s),
    age,
    autonome: autonome(s), // 15 ans et plus (certain ou attesté) : accord personnel, sans parent
    majeur: majeur(s),
    parcours: { id: p.id, nom: p.nom, insigne: p.insigne },
    grades,
    distinctions,
    roles,
    consentement: consentement(db, s.id),
    compteServant: compte ? compte.identifiant : null,
    emailObligatoire: emailObligatoire(db, s),
    // L'e-mail n'est montré qu'à la personne elle-même ; l'équipe sait seulement s'il est enregistré.
    email: moi ? compte?.email ?? null : undefined,
    aUnEmail: equipe ? !!compte?.email : undefined,
    parentLie: equipe ? liens.length > 0 : undefined,
    peutAttester: equipe ? peutAttester(user) : undefined,
    suppressionLe: s.dateArret ? jours(s.dateArret, 365) : null,
    eligibleAnimateur: peutEtreAnimateur(db, s),
    droitsAnimateur: !!compte?.droitsAnimateur,
    accordDroitsAnimateur: equipe || famille ? s.accordDroitsAnimateur ?? null : undefined,
    demandeCompte: equipe || user.role === 'parent' ? s.demandeCompte ?? null : undefined,
    majorite: equipe || moi ? etatMajorite(db, s) : undefined,
    aujourdhui: AUJOURDHUI,
    // Infos réservées à l'équipe (animateurs / admins)
    invitationsActives: equipe
      ? db.invitations.filter((i) => i.servantId === s.id && !i.utiliseLe && i.expireLe >= AUJOURDHUI).map((i) => ({ code: i.code, expireLe: i.expireLe }))
      : undefined,
    ageIncertain: equipe ? { 15: ageIncertain(s, 15), 18: ageIncertain(s, 18) } : undefined,
    attestations: equipe ? s.attestations ?? {} : undefined,
    parentVisible: equipe ? liens.some(lienVisible) : undefined,
    parents: contacts
      ? liens.map((l) => {
          const pu = db.users.find((u) => u.id === l.parentUserId);
          return { nom: pu?.nomAffiche ?? '—', telephone: pu?.telephone ?? null, masque: !!l.masqueLe, autorisation: !!l.dateConsentement && !l.retireLe };
        })
      : undefined,
  };
}

// ---------------------------------------------------------------- routes

export const routes = {
  // ---- authentification
  // Deux jetons : l'APPAREIL (cookie, 15 jours ou 12 h pour l'équipe) et la SESSION D'ONGLET
  // (sessionStorage, effacée à la fermeture). Rouvrir l'application ne reconnecte pas tout seul :
  // il faut retaper son mot de passe (appareil partagé parent / enfant), sans refaire la 2FA.
  'auth.login'(_t, { identifiant, motDePasse }) {
    const db = getDb();
    const id = (identifiant ?? '').trim().toLowerCase();
    const user = verifierIdentifiants(db, id, motDePasse);
    const expire = new Date(Date.now() + (user.droitsAnimateur ? 12 : DUREE_SESSION_H[user.role]) * 3600e3).toISOString();
    const mfaRequis = avec2fa(user); // droits d'animateur ⇒ 2FA
    const appareil = aleatoire(32);
    db.appareils.push({ jeton: appareil, userId: user.id, expire, mfaOk: !mfaRequis });
    const token = aleatoire(32);
    db.sessions.push({ token, userId: user.id, expire, mfaOk: !mfaRequis, appareil });
    if (!mfaRequis) journaliser(db, user.id, 'connexion');
    // 2FA pas encore configurée (ex. droits d'animateur tout juste donnés) : on enrôle l'application d'authentification.
    const totpAConfigurer = mfaRequis && !user.totp ? (user.totpSecret ??= secretTotp()) : null;
    save();
    return { token, appareil, expire, mfaRequis, totpAConfigurer, identifiant: user.identifiant };
  },

  'auth.totp'(token, { code }) {
    const db = getDb();
    const user = session(db, token, { mfa: false, mdp: false, notice: false });
    // Esquisse : tout code à 6 chiffres est accepté. En production : vérification TOTP (RFC 6238) avec user.totpSecret.
    if (!/^\d{6}$/.test(code ?? '')) throw new ApiError(400, 'Le code doit comporter 6 chiffres.');
    const s = db.sessions.find((x) => x.token === token);
    s.mfaOk = true;
    const a = db.appareils.find((x) => x.jeton === s.appareil);
    if (a) a.mfaOk = true;
    if (!user.totp) {
      user.totp = true;
      journaliser(db, user.id, 'totp_configure');
    }
    journaliser(db, user.id, 'connexion');
    save();
    return { ok: true };
  },

  /** Appareil déjà connecté (cookie encore valable) : qui ? Pour l'écran « Bon retour ». */
  'auth.appareil'(_t, { appareil }) {
    const db = getDb();
    const a = appareilValide(db, appareil);
    const u = db.users.find((x) => x.id === a.userId);
    return { identifiant: u.identifiant, nomAffiche: u.nomAffiche, role: u.role };
  },

  /** Rouvrir l'application sur un appareil connu : mot de passe redemandé, pas la 2FA. */
  'auth.deverrouiller'(_t, { appareil, motDePasse }) {
    const db = getDb();
    const a = appareilValide(db, appareil);
    const u = db.users.find((x) => x.id === a.userId);
    verifierIdentifiants(db, u.identifiant.toLowerCase(), motDePasse);
    const token = aleatoire(32);
    db.sessions.push({ token, userId: u.id, expire: a.expire, mfaOk: true, appareil: a.jeton });
    journaliser(db, u.id, 'connexion', 'appareil connu');
    save();
    return { token };
  },

  'auth.moi'(token) {
    const db = getDb();
    const u = session(db, token, { notice: false, mdp: false });
    const s = u.role === 'servant' ? servantDe(db, u) : null;
    return {
      id: u.id, role: u.role, nomAffiche: u.nomAffiche, identifiant: u.identifiant, servantId: u.servantId ?? null,
      droitsAnimateur: !!u.droitsAnimateur, voirTelephones: !!u.voirTelephones,
      noticeRequise: noticeRequise(db, u),
      emailRequis: emailRequis(db, u),
      emailObligatoire: !!s && emailObligatoire(db, s),
      peutAttesterAges: peutAttester(u),
      changementMdpRequis: !!u.motDePasseProvisoire,
      // Notice des 18 ans : avec le choix sur l'accès des parents.
      majorite: s && majeur(s) ? { ...etatMajorite(db, s), parents: db.liensParent.filter((l) => l.servantId === s.id).length } : null,
    };
  },

  'auth.deconnexion'(token, { appareil } = {}) {
    const db = getDb();
    const s = db.sessions.find((x) => x.token === token);
    const jeton = appareil ?? s?.appareil;
    const a = db.appareils.find((x) => x.jeton === jeton);
    const userId = s?.userId ?? a?.userId;
    if (userId) {
      journaliser(db, userId, 'deconnexion');
      db.sessions = db.sessions.filter((x) => x !== s && x.appareil !== jeton);
      db.appareils = db.appareils.filter((x) => x.jeton !== jeton);
      save();
    }
    return { ok: true };
  },

  // ---- mot de passe oublié
  // Parent, animateur, admin : lien envoyé à son e-mail.
  // Servant : lien envoyé à SON e-mail s'il en a un (15 ans et plus, si le DPO l'accepte), sinon à l'e-mail
  // de ses parents (le nouveau mot de passe est alors provisoire : l'enfant le change à la connexion suivante),
  // sinon : l'animateur réinitialise.
  // La réponse est la même que le compte existe ou non (on ne révèle pas qui a un compte).
  'auth.oubli'(_t, { identifiant }) {
    const db = getDb();
    const id = (identifiant ?? '').trim().toLowerCase();
    const u = [trouverCompte(db, id)].find((x) => x?.motDePasse);
    let envois = [];
    if (u && u.role !== 'servant') envois = envoyerLien(db, u, [u.identifiant], false);
    else if (u?.email) envois = envoyerLien(db, u, [u.email], false);
    else if (u) {
      const parents = parentsVisibles(db, u.servantId);
      if (parents.length && !majeur(servantDe(db, u))) envois = envoyerLien(db, u, parents.map((p) => p.identifiant), true);
    }
    if (u) journaliser(db, u.id, 'demande_reinitialisation', envois.length ? 'lien envoyé' : 'à faire par l’animateur');
    save();
    return {
      message: 'Si ce compte existe, un lien a été envoyé par e-mail (à votre adresse, ou à celle de vos parents pour un compte servant). Sans e-mail enregistré : demandez à votre animateur ou animatrice.',
      envois, // ESQUISSE UNIQUEMENT : en production, rien n'est renvoyé (l'e-mail part du serveur).
    };
  },

  'auth.verifierLien'(_t, { jeton }) {
    const db = getDb();
    const l = lienMdpValide(db, jeton);
    const u = db.users.find((x) => x.id === l.userId);
    const s = u.role === 'servant' ? servantDe(db, u) : null;
    return { identifiant: u.identifiant, provisoire: l.provisoire, prenom: s?.prenom ?? null, min: avec2fa(u) ? 12 : 14 };
  },

  'auth.reinitialiser'(_t, { jeton, motDePasse }) {
    const db = getDb();
    const l = lienMdpValide(db, jeton);
    const u = db.users.find((x) => x.id === l.userId);
    verifierMotDePasse(motDePasse, avec2fa(u));
    u.motDePasse = motDePasse;
    u.motDePasseProvisoire = l.provisoire || undefined;
    l.utilise = true;
    delete db.echecs[u.identifiant.toLowerCase()];
    fermerSessions(db, u.id);
    journaliser(db, u.id, 'reinitialisation_mdp', l.provisoire ? 'par un parent (provisoire)' : 'par lien e-mail');
    save();
    return { ok: true, provisoire: l.provisoire };
  },

  // ---- mon compte
  'compte.moi'(token) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    return { identifiant: u.identifiant, role: u.role, prenom: u.prenom ?? null, nom: u.nom ?? null, telephone: u.telephone ?? null, min: avec2fa(u) ? 12 : 14 };
  },

  /** Changer son mot de passe (aussi pour remplacer un mot de passe provisoire : fenêtre bloquante). */
  'compte.changerMotDePasse'(token, { actuel, nouveau }) {
    const db = getDb();
    const u = session(db, token, { notice: false, mdp: false });
    if (u.motDePasse !== actuel) throw new ApiError(400, 'Mot de passe actuel incorrect.');
    verifierMotDePasse(nouveau, avec2fa(u));
    if (nouveau === actuel) throw new ApiError(400, 'Choisissez un mot de passe différent de l’actuel.');
    const provisoire = !!u.motDePasseProvisoire;
    u.motDePasse = nouveau;
    delete u.motDePasseProvisoire;
    fermerSessions(db, u.id, token); // les autres appareils sont déconnectés
    journaliser(db, u.id, 'changement_mdp', provisoire ? 'remplace le mot de passe provisoire' : '—');
    save();
    return { ok: true };
  },

  /** Parent : nom, prénom, téléphone (facultatif, en attente du DPO), e-mail (mot de passe redemandé). */
  'compte.modifier'(token, { prenom, nom, telephone, email, motDePasse }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'parent');
    prenom = (prenom ?? '').trim();
    nom = (nom ?? '').trim();
    if (!prenom || !nom) throw new ApiError(400, 'Prénom et nom sont obligatoires.');
    const tel = normaliserTelephone(telephone);
    email = (email ?? '').trim();
    if (email && email.toLowerCase() !== u.identifiant.toLowerCase()) {
      if (!EMAIL.test(email)) throw new ApiError(400, 'Adresse e-mail invalide.');
      if (u.motDePasse !== motDePasse) throw new ApiError(400, 'Pour changer d’e-mail, saisissez votre mot de passe.');
      if (emailPris(db, email, u)) throw new ApiError(409, 'Un compte existe déjà avec cet e-mail.');
      journaliser(db, u.id, 'modification_compte', 'e-mail');
      u.identifiant = email;
    }
    Object.assign(u, { prenom, nom, telephone: tel, nomAffiche: `${prenom} ${nom}` });
    journaliser(db, u.id, 'modification_compte', 'profil');
    save();
    return { ok: true };
  },

  // ---- activation d'un compte animateur (lien reçu par e-mail)
  'activation.verifier'(_t, { jeton }) {
    const db = getDb();
    const u = activationValide(db, jeton);
    u.totpSecret ??= secretTotp();
    save();
    return { identifiant: u.identifiant, nomAffiche: u.nomAffiche, secret: u.totpSecret, otpauth: `otpauth://totp/Servants%20d%E2%80%99autel:${encodeURIComponent(u.identifiant)}?secret=${u.totpSecret}&issuer=Servants%20d%E2%80%99autel` };
  },

  'activation.terminer'(_t, { jeton, motDePasse, code }) {
    const db = getDb();
    const u = activationValide(db, jeton);
    verifierMotDePasse(motDePasse, true);
    // Esquisse : tout code à 6 chiffres. En production : le code doit correspondre au secret affiché (QR code).
    if (!/^\d{6}$/.test(code ?? '')) throw new ApiError(400, 'Le code de l’application doit comporter 6 chiffres.');
    u.motDePasse = motDePasse;
    u.totp = true;
    u.activeLe = AUJOURDHUI;
    delete u.activation;
    delete u.invitationEnvoyee;
    journaliser(db, u.id, 'activation_compte');
    save();
    return { ok: true };
  },

  // ---- invitations parent
  'invitations.verifier'(_t, { code }) {
    const db = getDb();
    const inv = verifierCode(db, code);
    const s = db.servants.find((x) => x.id === inv.servantId);
    // 15 ans et plus avec son propre accord : le parent est rattaché pour CONSULTER la fiche, pas pour autoriser.
    const consultation = autonome(s) && consentement(db, s.id).statut === 'personnel';
    save();
    // On ne révèle que le prénom et l'initiale du nom.
    return { prenom: s.prenom, initiale: s.nom[0] + '.', expireLe: inv.expireLe, mode: consultation ? 'consultation' : 'autorisation' };
  },

  'invitations.utiliser'(token, { code, email, motDePasse, consentement: accord, prenom, nom, telephone }) {
    const db = getDb();
    const inv = verifierCode(db, code);
    const s = db.servants.find((x) => x.id === inv.servantId);
    if (majeur(s)) throw new ApiError(409, 'Ce servant ou cette servante est majeur·e : un parent ne peut plus être rattaché par code.');
    if (!accord) throw new ApiError(400, 'L’autorisation parentale est nécessaire pour activer le suivi.');
    let parent;
    if (token) {
      parent = session(db, token);
      exigerRole(parent, 'parent');
    } else {
      prenom = (prenom ?? '').trim();
      nom = (nom ?? '').trim();
      if (!prenom || !nom) throw new ApiError(400, 'Votre prénom et votre nom sont obligatoires.');
      const tel = normaliserTelephone(telephone);
      if (!EMAIL.test(email ?? '')) throw new ApiError(400, 'Adresse e-mail invalide.');
      if (emailPris(db, email))
        throw new ApiError(409, 'Un compte existe déjà avec cet e-mail : connectez-vous puis saisissez le code.');
      verifierMotDePasse(motDePasse, false);
      parent = { id: 'u-' + aleatoire(6), role: 'parent', identifiant: email, prenom, nom, telephone: tel, nomAffiche: `${prenom} ${nom}`, motDePasse, actif: true, creeLe: AUJOURDHUI };
      db.users.push(parent);
      journaliser(db, parent.id, 'creation_compte_parent');
    }
    if (!lienParent(db, parent, inv.servantId))
      db.liensParent.push({ parentUserId: parent.id, servantId: inv.servantId, dateConsentement: AUJOURDHUI, versionNotice: VERSION_NOTICE, retireLe: null });
    inv.utiliseLe = AUJOURDHUI;
    journaliser(db, parent.id, 'consentement_donne', inv.servantId + ' · ' + VERSION_NOTICE);
    save();
    if (token) return { ok: true };
    // Connexion directe après création du compte
    const expire = new Date(Date.now() + DUREE_SESSION_H.parent * 3600e3).toISOString();
    const appareil = aleatoire(32);
    db.appareils.push({ jeton: appareil, userId: parent.id, expire, mfaOk: true });
    const t = aleatoire(32);
    db.sessions.push({ token: t, userId: parent.id, expire, mfaOk: true, appareil });
    save();
    return { token: t, appareil, expire };
  },

  'invitations.creer'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
    if (majeur(s)) throw new ApiError(409, 'Majeur·e : c’est la personne elle-même qui choisit si ses parents voient sa fiche.');
    const code = aleatoire(4) + '-' + aleatoire(4);
    const inv = { code, servantId, creeLe: AUJOURDHUI, expireLe: jours(AUJOURDHUI, 14), utiliseLe: null, creePar: u.id };
    db.invitations.push(inv);
    journaliser(db, u.id, 'creation_invitation', servantId);
    save();
    return { code, expireLe: inv.expireLe, prenom: s.prenom, nom: s.nom };
  },

  // ---- fiches
  // statut : 'service' (par défaut) | 'arret' | 'tous'
  'servants.lister'(token, { recherche = '', parcours = '', lieu = '', statut = 'service' } = {}) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const r = recherche.trim().toLowerCase();
    return db.servants
      .filter((s) => statut === 'tous' || (statut === 'arret' ? !!s.dateArret : !s.dateArret))
      .filter((s) => !parcours || s.parcours === parcours)
      .filter((s) => !lieu || s.lieu === lieu)
      .filter((s) => s.id !== u.servantId) // sa propre fiche reste dans « Ma progression »
      .filter((s) => !r || (s.prenom + ' ' + s.nom).toLowerCase().includes(r))
      .sort((a, b) => a.nom.localeCompare(b.nom) || a.prenom.localeCompare(b.prenom))
      .map((s) => resume(db, s));
  },

  'servants.mesFiches'(token) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'parent', 'servant');
    // Parent : pas les fiches que l'enfant majeur a choisi de ne plus partager ; fiche bloquée = prénom seulement.
    const ids = u.role === 'servant' ? [u.servantId] : db.liensParent.filter((l) => l.parentUserId === u.id && lienVisible(l)).map((l) => l.servantId);
    return db.servants.filter((s) => ids.includes(s.id)).map((s) => (bloqueMajeur(db, s) ? { id: s.id, prenom: s.prenom, bloque: true } : resume(db, s)));
  },

  'servants.fiche'(token, { id }) {
    const db = getDb();
    const u = session(db, token);
    const s = exigerAccesFiche(db, u, id);
    return fiche(db, s, u);
  },

  'servants.creer'(token, { prenom, nom, anneeNaissance, parcours, lieu }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    prenom = (prenom ?? '').trim();
    nom = (nom ?? '').trim();
    const annee = Number(anneeNaissance);
    const an = Number(AUJOURDHUI.slice(0, 4));
    if (!prenom || !nom) throw new ApiError(400, 'Prénom et nom sont obligatoires.');
    if (!(annee >= an - 30 && annee <= an - 5)) throw new ApiError(400, 'Année de naissance invraisemblable.');
    if (!REFERENTIEL.parcours.some((p) => p.id === parcours)) throw new ApiError(400, 'Parcours inconnu.');
    if (!LIEUX.some((l) => l.id === lieu)) throw new ApiError(400, 'Choisissez la ville où il ou elle sert.');
    const id = 's-' + aleatoire(5).toLowerCase();
    db.servants.push({ id, prenom, nom, anneeNaissance: annee, parcours, lieu, dateArret: null, creeLe: AUJOURDHUI });
    journaliser(db, u.id, 'creation_fiche', id);
    save();
    return { id };
  },

  'servants.arreter'(token, { id, date }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, id, { modifier: true });
    if (s.dateArret) throw new ApiError(409, 'Le service est déjà arrêté.');
    s.dateArret = date || AUJOURDHUI;
    journaliser(db, u.id, 'arret_service', `${id} · au ${s.dateArret}`);
    save();
    return { ok: true, suppressionPrevueLe: jours(s.dateArret, 365) };
  },

  /** Reprise du service : annule l'arrêt (et donc la suppression programmée à un an). */
  'servants.reprendre'(token, { id }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, id, { modifier: true });
    if (!s.dateArret) throw new ApiError(409, 'Ce servant ou cette servante est déjà en service.');
    s.dateArret = null;
    journaliser(db, u.id, 'reprise_service', id);
    save();
    return { ok: true };
  },

  'servants.changerLieu'(token, { id, lieu }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, id, { modifier: true });
    if (!LIEUX.some((l) => l.id === lieu)) throw new ApiError(400, 'Ville inconnue.');
    s.lieu = lieu;
    journaliser(db, u.id, 'modification_fiche', `${id} · ville : ${lieu}`);
    save();
    return { ok: true };
  },

  // ---- validations
  'acquis.valider'(token, { servantId, competenceId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    exigerAccesFiche(db, u, servantId, { modifier: true });
    if (!db.acquis.some((a) => a.servantId === servantId && a.competenceId === competenceId)) {
      db.acquis.push({ id: 'a-' + aleatoire(8), servantId, competenceId, date: AUJOURDHUI, validateurId: u.id });
      journaliser(db, u.id, 'validation_acquis', `${servantId} · ${competenceId}`);
      save();
    }
    return { ok: true };
  },

  'acquis.annuler'(token, { servantId, competenceId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    exigerAccesFiche(db, u, servantId, { modifier: true });
    db.acquis = db.acquis.filter((a) => !(a.servantId === servantId && a.competenceId === competenceId));
    journaliser(db, u.id, 'annulation_acquis', `${servantId} · ${competenceId}`);
    save();
    return { ok: true };
  },

  'grades.remettre'(token, { servantId, gradeId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    // Remettre un insigne est permis aussi sur SA propre fiche (servant avec droits d'animateur) :
    // toutes les étapes ont été validées par un autre membre de l'équipe, et la remise se fait en cérémonie.
    const s = exigerAccesFiche(db, u, servantId);
    const p = parcoursDe(s);
    const g = p.grades.find((x) => x.id === gradeId) ?? REFERENTIEL.distinctions.find((d) => d.id === gradeId && d.parcours === p.id);
    if (!g) throw new ApiError(400, 'Grade inconnu pour ce parcours.');
    remettreJusqua(db, u, s, g);
    save();
    return { ok: true };
  },

  // ---- insignes à remettre : pour chaque enfant, le PLUS HAUT grade terminé mais pas encore remis
  'grades.aRemettre'(token, { lieu } = {}) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    return db.servants
      .filter((s) => !s.dateArret && (!lieu || s.lieu === lieu))
      .map((s) => {
        const prets = gradesPrets(db, s);
        if (!prets.length) return null;
        const g = prets[prets.length - 1];
        return {
          id: s.id, prenom: s.prenom, nom: s.nom, lieu: { id: s.lieu, nom: nomLieu(s.lieu) },
          parcours: { id: parcoursDe(s).id, nom: parcoursDe(s).nom, insigne: parcoursDe(s).insigne },
          grade: { id: g.id, nom: g.nom, insigne: g.insigne, couleur: g.couleur },
          inclus: prets.slice(0, -1).map((x) => x.nom),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.lieu.nom.localeCompare(b.lieu.nom) || a.nom.localeCompare(b.nom));
  },

  // « Tout est remis » : enregistre la remise du plus haut grade (et des grades inférieurs) pour chaque enfant listé.
  'grades.remettreListe'(token, { servantIds = [] } = {}) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    let remis = 0;
    for (const id of servantIds) {
      const s = exigerAccesFiche(db, u, id); // sa propre fiche comprise (voir grades.remettre)
      const prets = gradesPrets(db, s);
      if (!prets.length) continue;
      remettreJusqua(db, u, s, prets[prets.length - 1]);
      remis++;
    }
    save();
    return { remis };
  },

  // Qui peut avoir un compte (identifiant serv-XXXX, mot de passe provisoire à changer à la 1re connexion) :
  //  - moins de 15 ans : après l'autorisation parentale ;
  //  - 15 à 17 ans : si un parent est lié à la fiche, son autorisation prévaut : le compte n'est créé que
  //    s'il l'a DEMANDÉ depuis son espace (trace écrite, opposable) ; sans parent lié, l'animateur le crée
  //    directement. La personne accepte ensuite elle-même la notice (et saisit son e-mail s'il est obligatoire) ;
  //  - 18 ans et plus : directement ; la personne accepte la notice et choisit si ses parents voient sa fiche.
  'comptesServant.creer'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
    if (compteDe(db, servantId)) throw new ApiError(409, 'Ce servant ou cette servante a déjà un compte.');
    if (!autonome(s) && consentement(db, servantId).statut !== 'donne')
      throw new ApiError(409, 'Moins de 15 ans : le compte ne peut être activé qu’après l’autorisation parentale.');
    if (autonome(s) && !majeur(s) && db.liensParent.some((l) => l.servantId === servantId) && !s.demandeCompte)
      throw new ApiError(409, `Entre 15 et 17 ans avec un parent lié : le compte est créé seulement si le parent le demande depuis son espace.`);
    let identifiant;
    do identifiant = 'serv-' + aleatoire(4, '0123456789');
    while (db.users.some((x) => x.identifiant === identifiant));
    const motDePasse = aleatoire(14, 'abcdefghijkmnpqrstuvwxyz23456789');
    db.users.push({ id: 'u-' + aleatoire(6), role: 'servant', identifiant, servantId, nomAffiche: identifiant, motDePasse, motDePasseProvisoire: true, actif: true, creeLe: AUJOURDHUI });
    delete s.demandeCompte;
    journaliser(db, u.id, 'creation_compte_servant', servantId);
    save();
    return { identifiant, motDePasse };
  },

  /** Parent : demande un compte pour son enfant (moins de 18 ans). L'animateur le voit sur la fiche et le crée. */
  'comptesServant.demander'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'parent');
    const s = exigerAccesFiche(db, u, servantId);
    if (majeur(s)) throw new ApiError(409, 'Majeur·e : le compte est créé directement par l’animateur.');
    if (compteDe(db, servantId)) throw new ApiError(409, `${s.prenom} a déjà un compte.`);
    const l = lienParent(db, u, servantId);
    if (!l.dateConsentement || l.retireLe) throw new ApiError(409, 'Donnez d’abord votre autorisation pour le suivi.');
    s.demandeCompte = { date: AUJOURDHUI, par: u.id, parNom: u.nomAffiche };
    journaliser(db, u.id, 'demande_compte_servant', servantId);
    save();
    return { ok: true };
  },

  /**
   * Mot de passe oublié par l'enfant, réinitialisé par l'animateur :
   * lien envoyé à l'e-mail du servant s'il en a un, sinon à celui des parents ; sans e-mail, nouveau mot de passe provisoire sur papier.
   */
  'comptesServant.reinitialiser'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
    const c = compteDe(db, servantId);
    if (!c) throw new ApiError(404, 'Pas de compte pour cette fiche.');
    const parents = majeur(s) ? [] : parentsVisibles(db, servantId);
    let r;
    if (c.email) r = { mode: 'email', envois: envoyerLien(db, c, [c.email], false) };
    else if (parents.length) r = { mode: 'email', envois: envoyerLien(db, c, parents.map((p) => p.identifiant), true) };
    else {
      const motDePasse = aleatoire(14, 'abcdefghijkmnpqrstuvwxyz23456789');
      Object.assign(c, { motDePasse, motDePasseProvisoire: true });
      fermerSessions(db, c.id);
      delete db.echecs[c.identifiant];
      r = { mode: 'papier', identifiant: c.identifiant, motDePasse };
    }
    journaliser(db, u.id, 'reinitialisation_mdp', `${servantId} · ${r.mode === 'papier' ? 'provisoire sur papier' : 'lien e-mail'}`);
    save();
    return r;
  },

  /** Parent : choisit un nouveau mot de passe pour son enfant (moins de 18 ans). Provisoire : l'enfant le change à la connexion. */
  'comptesServant.motDePasseParParent'(token, { servantId, motDePasse }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'parent');
    const s = exigerAccesFiche(db, u, servantId);
    if (majeur(s)) throw new ApiError(403, 'Majeur·e : seule la personne gère son mot de passe.');
    const c = compteDe(db, servantId);
    if (!c) throw new ApiError(404, `${s.prenom} n’a pas de compte.`);
    verifierMotDePasse(motDePasse, avec2fa(c));
    Object.assign(c, { motDePasse, motDePasseProvisoire: true });
    fermerSessions(db, c.id);
    delete db.echecs[c.identifiant];
    journaliser(db, u.id, 'reinitialisation_mdp', `${servantId} · par le parent (provisoire)`);
    save();
    return { ok: true, identifiant: c.identifiant };
  },

  // ---- âge : attestation par l'animateur pendant l'année ambiguë (15 ou 18 ans)
  'servants.attesterAge'(token, { id, age }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, id, { modifier: true });
    if (!peutAttester(u)) throw new ApiError(403, 'Seule l’équipe adulte atteste un âge, sauf autorisation de l’administrateur.');
    age = Number(age);
    if (![AGE_AUTONOMIE, AGE_MAJORITE].includes(age)) throw new ApiError(400, 'Âge à attester : 15 ou 18 ans.');
    if (!ageIncertain(s, age)) throw new ApiError(409, `Inutile : l’âge de ${age} ans est déjà certain, ou pas possible cette année.`);
    s.attestations = { ...s.attestations, [age]: { date: AUJOURDHUI, par: u.id } };
    journaliser(db, u.id, 'attestation_age', `${id} · ${age} ans révolus`);
    save();
    return { ok: true };
  },

  // ---- consentement : parent (moins de 15 ans) ou la personne elle-même (15 ans et plus)
  'consentement.modifier'(token, { servantId, donne }) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    exigerRole(u, 'parent', 'servant');
    const s = exigerAccesFiche(db, u, servantId);
    if (u.role === 'servant') {
      // Uniquement sur SA fiche (même avec des droits d'animateur) et seulement à partir de 15 ans.
      if (u.servantId !== servantId) throw new ApiError(403, 'Vous ne pouvez donner votre accord que pour votre propre fiche.');
      if (!autonome(s)) throw new ApiError(403, 'Avant 15 ans, c’est un parent qui donne ou retire l’autorisation.');
      if (donne && majeur(s) && !u.majorite) throw new ApiError(409, 'Majeur·e : accepte la notice et fais ton choix pour tes parents.');
      u.notice = donne
        ? { date: AUJOURDHUI, version: VERSION_NOTICE, retireLe: null }
        : { date: u.notice?.date ?? null, version: u.notice?.version ?? null, retireLe: AUJOURDHUI };
      journaliser(db, u.id, donne ? 'notice_acceptee' : 'notice_retiree', servantId + (donne ? ' · ' + VERSION_NOTICE : ''));
    } else {
      if (majeur(s)) throw new ApiError(409, `${s.prenom} est majeur·e : il ou elle donne ou retire son accord personnellement.`);
      if (autonome(s) && compteDe(db, servantId)?.notice)
        throw new ApiError(409, `À partir de 15 ans, ${s.prenom} donne ou retire son accord elle-même ou lui-même.`);
      const l = lienParent(db, u, servantId);
      if (donne) Object.assign(l, { dateConsentement: AUJOURDHUI, versionNotice: VERSION_NOTICE, retireLe: null });
      else l.retireLe = AUJOURDHUI;
      journaliser(db, u.id, donne ? 'consentement_donne' : 'consentement_retire', servantId);
    }
    save();
    return { ok: true };
  },

  /**
   * 18 ans et plus : la personne accepte la notice et choisit si ses parents peuvent encore voir sa fiche.
   * Elle peut changer ce choix plus tard depuis sa fiche.
   */
  'majorite.choisir'(token, { servantId, parentsVoient }) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    exigerRole(u, 'servant');
    if (u.servantId !== servantId) throw new ApiError(403, 'Uniquement pour ta propre fiche.');
    const s = servantDe(db, u);
    if (!majeur(s)) throw new ApiError(409, 'Ce choix se fait à partir de 18 ans.');
    u.majorite = { date: AUJOURDHUI, version: VERSION_NOTICE, parentsVoient: !!parentsVoient };
    u.notice = { date: AUJOURDHUI, version: VERSION_NOTICE, retireLe: null };
    db.liensParent.filter((l) => l.servantId === servantId).forEach((l) => { l.masqueLe = parentsVoient ? null : AUJOURDHUI; });
    journaliser(db, u.id, 'choix_majorite', `${servantId} · parents ${parentsVoient ? 'gardent l’accès' : 'sans accès'}`);
    save();
    return { ok: true };
  },

  // ---- droits d'animateur pour un mineur : accord du parent, dans la fiche de l'enfant
  'droitsAnimateur.accordParent'(token, { servantId, donne }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'parent');
    const s = exigerAccesFiche(db, u, servantId);
    if (majeur(s)) throw new ApiError(409, 'Majeur·e : l’accord du parent n’est pas nécessaire.');
    if (donne) s.accordDroitsAnimateur = { date: AUJOURDHUI, par: u.id, parNom: u.nomAffiche, via: 'parent' };
    else retirerAccordDroits(db, s);
    journaliser(db, u.id, donne ? 'accord_droits_animateur' : 'retrait_accord_droits_animateur', servantId);
    save();
    return { ok: true };
  },

  /** Aucun parent n'a de compte (ex. 15-17 ans, voie A) : l'équipe adulte note l'accord recueilli auprès du parent. */
  'droitsAnimateur.accordRecueilli'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'animateur', 'admin');
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
    if (majeur(s)) throw new ApiError(409, 'Majeur·e : l’accord du parent n’est pas nécessaire.');
    if (db.liensParent.some((l) => l.servantId === servantId && lienVisible(l)))
      throw new ApiError(409, 'Un parent a un compte : c’est lui qui donne son accord depuis la fiche de son enfant.');
    s.accordDroitsAnimateur = { date: AUJOURDHUI, par: u.id, parNom: u.nomAffiche, via: 'equipe' };
    journaliser(db, u.id, 'accord_droits_animateur', `${servantId} · recueilli par l’équipe`);
    save();
    return { ok: true };
  },

  /**
   * E-mail du compte servant : uniquement la personne elle-même, à partir de 15 ans, après avoir accepté la notice.
   * email vide = suppression (refusée quand il est obligatoire).
   */
  'compte.email'(token, { email }) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    exigerRole(u, 'servant');
    const s = servantDe(db, u);
    if (!autonome(s)) throw new ApiError(403, 'Avant 15 ans, pas d’e-mail : ce sont tes parents qui s’occupent du compte.');
    if (noticeRequise(db, u)) throw new ApiError(403, 'Accepte d’abord la notice d’information.');
    email = (email ?? '').trim();
    if (!email) {
      if (emailObligatoire(db, s)) throw new ApiError(409, 'L’e-mail est obligatoire pour toi (pas de parent lié, ou 18 ans et plus) : tu peux le remplacer, pas le supprimer.');
      delete u.email;
      journaliser(db, u.id, 'email_supprime', s.id);
    } else {
      if (!EMAIL.test(email)) throw new ApiError(400, 'Adresse e-mail invalide.');
      if (emailPris(db, email, u)) throw new ApiError(409, 'Cette adresse est déjà utilisée par un autre compte.');
      // En production : lien de vérification envoyé à l'adresse avant de l'enregistrer.
      u.email = email;
      journaliser(db, u.id, 'email_enregistre', s.id); // jamais l'adresse dans le journal
    }
    save();
    return { ok: true };
  },

  // ---- droits RGPD
  // Parent pour ses enfants, ou servant de 15 ans et plus pour SA fiche (même après avoir retiré son accord).
  'demandes.creer'(token, { servantId, type }) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    exigerRole(u, 'parent', 'servant');
    const s = exigerAccesFiche(db, u, servantId);
    if (u.role === 'servant' && (u.servantId !== servantId || !autonome(s)))
      throw new ApiError(403, 'Avant 15 ans, c’est un parent qui fait cette demande.');
    if (!['export', 'suppression'].includes(type)) throw new ApiError(400, 'Type de demande inconnu.');
    if (db.demandes.some((d) => d.servantId === servantId && d.type === type && d.statut === 'en_attente'))
      throw new ApiError(409, 'Une demande identique est déjà en cours.');
    db.demandes.push({ id: 'd-' + aleatoire(6), type, servantId, demandeurId: u.id, date: AUJOURDHUI, statut: 'en_attente' });
    journaliser(db, u.id, 'demande_' + type, servantId);
    save();
    return { ok: true, delai: jours(AUJOURDHUI, 30) };
  },

  'demandes.lister'(token) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    exigerRole(u, 'admin', 'parent', 'servant');
    return db.demandes
      .filter((d) => u.role === 'admin' || d.demandeurId === u.id)
      .map((d) => {
        const s = db.servants.find((x) => x.id === d.servantId);
        return { ...d, servant: s ? `${s.prenom} ${s.nom}` : '(fiche supprimée)', demandeur: nomUser(db, d.demandeurId), echeance: jours(d.date, 30) };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  'admin.exporterFiche'(token, { servantId, demandeId }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const s = exigerAccesFiche(db, u, servantId);
    const f = fiche(db, s, u);
    const exportData = {
      genereLe: maintenant(),
      responsableTraitement: 'Paroisse (à compléter)',
      servant: { prenom: s.prenom, nom: s.nom, anneeNaissance: s.anneeNaissance, parcours: f.parcours.nom, villeDeService: nomLieu(s.lieu), dateArret: s.dateArret },
      gradeActuel: f.grade.nom,
      grades: f.grades.filter((g) => g.obtenu).map((g) => ({ grade: g.nom, date: g.obtenu.date })),
      acquis: f.grades.flatMap((g) => g.competences.filter((c) => c.acquis).map((c) => ({ grade: g.nom, competence: c.libelle, date: c.acquis.date, validateur: c.acquis.validateur }))),
      consentement: f.consentement,
      compte: (() => { const c = compteDe(db, s.id); return c ? { identifiant: c.identifiant, email: c.email ?? null } : null; })(),
    };
    const d = db.demandes.find((x) => x.id === demandeId);
    if (d) Object.assign(d, { statut: 'traitee', traiteLe: AUJOURDHUI, traitePar: u.id });
    journaliser(db, u.id, 'export', servantId);
    save();
    return exportData;
  },

  'admin.supprimerFiche'(token, { servantId, demandeId, motif = 'demande' }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    exigerAccesFiche(db, u, servantId);
    db.servants = db.servants.filter((s) => s.id !== servantId);
    db.acquis = db.acquis.filter((a) => a.servantId !== servantId);
    db.gradesObtenus = db.gradesObtenus.filter((g) => g.servantId !== servantId);
    db.liensParent = db.liensParent.filter((l) => l.servantId !== servantId);
    db.invitations = db.invitations.filter((i) => i.servantId !== servantId);
    db.users = db.users.filter((x) => !(x.role === 'servant' && x.servantId === servantId));
    db.demandes.filter((d) => d.servantId === servantId).forEach((d) => {
      if (d.id === demandeId || d.statut === 'en_attente') Object.assign(d, { statut: 'traitee', traiteLe: AUJOURDHUI, traitePar: u.id });
    });
    journaliser(db, u.id, motif === 'conservation' ? 'purge_conservation' : 'suppression', servantId);
    save();
    return { ok: true };
  },

  'admin.conservation'(token) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    return db.servants
      .filter((s) => s.dateArret)
      .map((s) => ({ id: s.id, prenom: s.prenom, nom: s.nom, dateArret: s.dateArret, suppressionLe: jours(s.dateArret, 365), echue: jours(s.dateArret, 365) <= AUJOURDHUI }))
      .sort((a, b) => a.suppressionLe.localeCompare(b.suppressionLe));
  },

  // ---- comptes de l'équipe
  'admin.comptes'(token) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    return db.users
      .filter((x) => x.role === 'animateur' || x.role === 'admin')
      .map(({ id, role, identifiant, nomAffiche, totp, actif, invitationEnvoyee, activation }) => ({
        id, role, identifiant, nomAffiche, totp, actif, invitationEnvoyee,
        // ESQUISSE UNIQUEMENT : le lien d'activation part par e-mail ; on l'affiche ici pour pouvoir le tester.
        lienActivation: activation ? '#/activation?jeton=' + activation.jeton : null,
      }));
  },

  /** Invite un animateur : lien d'activation par e-mail (7 jours) → mot de passe (12 car. min.) + 2FA. */
  'admin.inviterAnimateur'(token, { email, nom }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    if (!EMAIL.test(email ?? '')) throw new ApiError(400, 'Adresse e-mail invalide.');
    if (!(nom ?? '').trim()) throw new ApiError(400, 'Le nom est obligatoire.');
    if (emailPris(db, email)) throw new ApiError(409, 'Ce compte existe déjà.');
    const id = 'u-' + aleatoire(6);
    const activation = { jeton: aleatoire(32), expire: jours(AUJOURDHUI, VALIDITE_ACTIVATION_J) };
    db.users.push({ id, role: 'animateur', identifiant: email, nomAffiche: nom.trim(), totp: false, actif: true, invitationEnvoyee: AUJOURDHUI, motDePasse: null, activation, creeLe: AUJOURDHUI });
    journaliser(db, u.id, 'invitation_animateur', email);
    save();
    return { ok: true, lienActivation: '#/activation?jeton=' + activation.jeton }; // lien : esquisse uniquement
  },

  /** Comptes servant / servante (identifiants non nominatifs) et leurs éventuels droits d'animateur. */
  'admin.comptesServants'(token) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    return db.users
      .filter((x) => x.role === 'servant')
      .map((x) => {
        const f = db.servants.find((y) => y.id === x.servantId);
        const min = f ? gradeMinAnimateur(f) : null;
        return { id: x.id, identifiant: x.identifiant, actif: x.actif, droitsAnimateur: !!x.droitsAnimateur, voirTelephones: !!x.voirTelephones, attesterAges: !!x.attesterAges,
          servant: f ? `${f.prenom} ${f.nom}` : '—', servantId: f?.id ?? null, grade: f ? resume(db, f).grade.nom : '—',
          eligible: !!f && !f.dateArret && peutEtreAnimateur(db, f), gradeMin: min?.nom ?? null,
          accordParent: f ? (majeur(f) ? 'inutile' : f.accordDroitsAnimateur ? 'donne' : 'manquant') : null };
      });
  },

  /** Donne ou retire les droits d'animateur à un compte servant. La personne doit se reconnecter (2FA). */
  'admin.droitsAnimateur'(token, { userId, actif }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const cible = db.users.find((x) => x.id === userId && x.role === 'servant');
    if (!cible) throw new ApiError(404, 'Compte servant introuvable.');
    const f = db.servants.find((y) => y.id === cible.servantId);
    if (actif && (!f || f.dateArret)) throw new ApiError(409, 'Impossible : ce servant ou cette servante n’est plus en service.');
    if (actif && !peutEtreAnimateur(db, f)) throw new ApiError(409, `Impossible : il faut avoir validé toutes les étapes du grade ${gradeMinAnimateur(f).nom} (ou d’un grade supérieur).`);
    if (actif && !accordDroitsOk(f)) throw new ApiError(409, 'Mineur·e : l’accord du parent est nécessaire (donné depuis la fiche de l’enfant).');
    cible.droitsAnimateur = !!actif;
    if (!actif) Object.assign(cible, { voirTelephones: false, attesterAges: false });
    fermerSessions(db, cible.id); // nouvelle connexion obligatoire
    journaliser(db, u.id, actif ? 'droits_animateur_donnes' : 'droits_animateur_retires', cible.identifiant);
    save();
    return { ok: true };
  },

  /** Permet (ou non) à un compte servant avec droits d'animateur de voir les téléphones des parents. */
  'admin.voirTelephones'(token, { userId, actif }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const cible = db.users.find((x) => x.id === userId && x.role === 'servant');
    if (!cible) throw new ApiError(404, 'Compte servant introuvable.');
    if (actif && !cible.droitsAnimateur) throw new ApiError(409, 'Il faut d’abord donner les droits d’animateur.');
    cible.voirTelephones = !!actif;
    journaliser(db, u.id, actif ? 'telephones_visibles' : 'telephones_masques', cible.identifiant);
    save();
    return { ok: true };
  },

  /** Permet (ou non) à un compte servant avec droits d'animateur d'attester un âge (année des 15 ou 18 ans). */
  'admin.attesterAges'(token, { userId, actif }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const cible = db.users.find((x) => x.id === userId && x.role === 'servant');
    if (!cible) throw new ApiError(404, 'Compte servant introuvable.');
    if (actif && !cible.droitsAnimateur) throw new ApiError(409, 'Il faut d’abord donner les droits d’animateur.');
    cible.attesterAges = !!actif;
    journaliser(db, u.id, actif ? 'attestation_ages_permise' : 'attestation_ages_retiree', cible.identifiant);
    save();
    return { ok: true };
  },

  /** Majeur·e bloqué·e (pas de choix dans le mois) : l'admin débloque, un nouveau délai d'un mois commence. */
  'admin.debloquerMajeur'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const s = exigerAccesFiche(db, u, servantId);
    if (!bloqueMajeur(db, s)) throw new ApiError(409, 'Ce compte n’est pas bloqué.');
    s.deblocageLe = AUJOURDHUI;
    journaliser(db, u.id, 'deblocage_majeur', servantId);
    save();
    return { ok: true, echeance: etatMajorite(db, s).echeance };
  },

  'admin.basculerCompte'(token, { userId }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    const cible = db.users.find((x) => x.id === userId && (x.role === 'animateur' || x.role === 'admin'));
    if (!cible) throw new ApiError(404, 'Compte introuvable.');
    if (cible.role === 'admin' && cible.actif && db.users.filter((x) => x.role === 'admin' && x.actif).length <= 2)
      throw new ApiError(409, 'Il faut garder au moins 2 administrateurs actifs.');
    cible.actif = !cible.actif;
    if (!cible.actif) fermerSessions(db, cible.id);
    journaliser(db, u.id, cible.actif ? 'reactivation_compte' : 'desactivation_compte', cible.identifiant);
    save();
    return { ok: true };
  },

  'admin.journal'(token, { action = '' } = {}) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    return db.journal
      .filter((j) => !action || j.action === action)
      .map((j) => ({ ...j, auteur: j.userId ? nomUser(db, j.userId) : '(inconnu)' }))
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  'admin.stats'(token) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    return {
      servants: db.servants.filter((s) => !s.dateArret).length,
      arretes: db.servants.filter((s) => s.dateArret).length,
      sansConsentement: db.servants.filter((s) => !ACCORD_VALABLE.includes(consentement(db, s.id).statut)).length,
      demandes: db.demandes.filter((d) => d.statut === 'en_attente').length,
      aPurger: db.servants.filter((s) => s.dateArret && jours(s.dateArret, 365) <= AUJOURDHUI).length,
      equipe: db.users.filter((x) => (x.role === 'animateur' || x.role === 'admin') && x.actif).length,
    };
  },
};
