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

const DUREE_SESSION_H = { admin: 12, animateur: 12, parent: 24 * 30, servant: 24 * 30 };
const MAX_ECHECS = 5;
const BLOCAGE_MIN = 15;
const ROLES_2FA = ['admin', 'animateur'];
// À partir de 15 ans, le servant ou la servante consent seul·e (RGPD art. 8, loi Informatique et Libertés art. 45).
const AGE_AUTONOMIE = 15;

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
 *  - notice : refuser tant qu'un servant de 15 ans et plus n'a pas accepté la notice
 *    (seules quelques routes restent ouvertes : qui suis-je, accepter / retirer, demandes RGPD).
 */
function session(db, token, { mfa = true, notice = true } = {}) {
  const s = db.sessions.find((x) => x.token === token);
  if (!s || new Date(s.expire) < new Date()) throw new ApiError(401, 'Session expirée, veuillez vous reconnecter.');
  if (mfa && !s.mfaOk) throw new ApiError(401, 'Double authentification requise.');
  const user = db.users.find((u) => u.id === s.userId && u.actif);
  if (!user) throw new ApiError(401, 'Compte désactivé.');
  if (notice && noticeRequise(db, user)) throw new ApiError(403, 'Lisez et acceptez la notice d’information pour continuer.');
  return user;
}

/**
 * 15 ans et plus avec CERTITUDE : on ne connaît que l'année de naissance, donc on compte
 * l'âge le plus bas possible (anniversaire pas encore passé). Dans l'année des 15 ans,
 * l'autorisation parentale reste nécessaire.
 */
function autonome(s) {
  return Number(AUJOURDHUI.slice(0, 4)) - s.anneeNaissance - 1 >= AGE_AUTONOMIE;
}

const compteDe = (db, servantId) => db.users.find((u) => u.role === 'servant' && u.servantId === servantId);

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

/**
 * Règle centrale « qui peut voir / modifier quelle fiche ».
 *  - voir : équipe (toutes), parent (ses enfants), servant (la sienne) ;
 *  - modifier ({ modifier: true }) : équipe uniquement, et JAMAIS sa propre fiche
 *    (un servant qui a les droits d'animateur ne peut ni valider ses étapes ni se remettre un grade).
 */
function exigerAccesFiche(db, user, servantId, { modifier = false } = {}) {
  const ok =
    aDroitsEquipe(user) ||
    (user.role === 'parent' && lienParent(db, user, servantId)) ||
    (user.role === 'servant' && user.servantId === servantId);
  if (!ok) throw new ApiError(403, 'Vous n’avez pas accès à cette fiche.');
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
 * Statuts : donne (parent) | personnel (l'intéressé·e) | retire | en_attente (parent) | a_accepter (15 ans et plus).
 */
const ACCORD_VALABLE = ['donne', 'personnel'];

function consentement(db, servantId) {
  const s = db.servants.find((x) => x.id === servantId);
  const auto = !!s && autonome(s);
  const perso = auto ? compteDe(db, servantId)?.notice : null;
  if (perso) return perso.retireLe
    ? { statut: 'retire', date: perso.retireLe, par: 'personnel' }
    : { statut: 'personnel', date: perso.date, version: perso.version };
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
  return {
    ...resume(db, s),
    age,
    autonome: autonome(s), // 15 ans et plus (certain) : accord personnel, sans parent
    parcours: { id: p.id, nom: p.nom, insigne: p.insigne },
    grades,
    distinctions,
    roles,
    consentement: consentement(db, s.id),
    compteServant: compte ? compte.identifiant : null,
    suppressionLe: s.dateArret ? jours(s.dateArret, 365) : null,
    // Infos réservées à l'équipe (animateurs / admins)
    invitationsActives: equipe
      ? db.invitations.filter((i) => i.servantId === s.id && !i.utiliseLe && i.expireLe >= AUJOURDHUI).map((i) => ({ code: i.code, expireLe: i.expireLe }))
      : undefined,
    parents: equipe ? db.liensParent.filter((l) => l.servantId === s.id).map((l) => nomUser(db, l.parentUserId)) : undefined,
  };
}

// ---------------------------------------------------------------- routes

export const routes = {
  // ---- authentification
  'auth.login'(_t, { identifiant, motDePasse }) {
    const db = getDb();
    const id = (identifiant ?? '').trim().toLowerCase();
    const e = db.echecs[id];
    if (e && e.bloqueJusqua && new Date(e.bloqueJusqua) > new Date())
      throw new ApiError(429, `Trop de tentatives. Réessayez dans ${BLOCAGE_MIN} minutes.`);
    const user = db.users.find((u) => u.identifiant.toLowerCase() === id && u.actif);
    if (!user || user.motDePasse !== motDePasse) {
      const n = (e?.n ?? 0) + 1;
      db.echecs[id] = { n, bloqueJusqua: n >= MAX_ECHECS ? new Date(Date.now() + BLOCAGE_MIN * 60e3).toISOString() : null };
      journaliser(db, user?.id ?? null, 'echec_connexion', id);
      save();
      throw new ApiError(401, 'Identifiant ou mot de passe incorrect.');
    }
    delete db.echecs[id];
    const token = aleatoire(32);
    const expire = new Date(Date.now() + (user.droitsAnimateur ? 12 : DUREE_SESSION_H[user.role]) * 3600e3).toISOString();
    const mfaRequis = ROLES_2FA.includes(user.role) || !!user.droitsAnimateur; // droits d'animateur ⇒ 2FA
    db.sessions.push({ token, userId: user.id, expire, mfaOk: !mfaRequis });
    if (!mfaRequis) journaliser(db, user.id, 'connexion');
    save();
    return { token, mfaRequis };
  },

  'auth.totp'(token, { code }) {
    const db = getDb();
    const user = session(db, token, { mfa: false });
    // Esquisse : tout code à 6 chiffres est accepté. En production : vérification TOTP (RFC 6238).
    if (!/^\d{6}$/.test(code ?? '')) throw new ApiError(400, 'Le code doit comporter 6 chiffres.');
    db.sessions.find((s) => s.token === token).mfaOk = true;
    journaliser(db, user.id, 'connexion');
    save();
    return { ok: true };
  },

  'auth.moi'(token) {
    const db = getDb();
    const u = session(db, token, { notice: false });
    return { id: u.id, role: u.role, nomAffiche: u.nomAffiche, identifiant: u.identifiant, servantId: u.servantId ?? null, droitsAnimateur: !!u.droitsAnimateur, noticeRequise: noticeRequise(db, u) };
  },

  'auth.deconnexion'(token) {
    const db = getDb();
    const s = db.sessions.find((x) => x.token === token);
    if (s) {
      journaliser(db, s.userId, 'deconnexion');
      db.sessions = db.sessions.filter((x) => x !== s);
      save();
    }
    return { ok: true };
  },

  // ---- invitations parent
  'invitations.verifier'(_t, { code }) {
    const db = getDb();
    const inv = db.invitations.find((i) => i.code === (code ?? '').trim().toUpperCase());
    if (!inv || inv.utiliseLe || inv.expireLe < AUJOURDHUI) throw new ApiError(404, 'Code inconnu, déjà utilisé ou expiré.');
    const s = db.servants.find((x) => x.id === inv.servantId);
    // On ne révèle que le prénom et l'initiale du nom.
    return { prenom: s.prenom, initiale: s.nom[0] + '.', expireLe: inv.expireLe };
  },

  'invitations.utiliser'(token, { code, email, motDePasse, consentement }) {
    const db = getDb();
    const inv = db.invitations.find((i) => i.code === (code ?? '').trim().toUpperCase());
    if (!inv || inv.utiliseLe || inv.expireLe < AUJOURDHUI) throw new ApiError(404, 'Code inconnu, déjà utilisé ou expiré.');
    if (!consentement) throw new ApiError(400, 'L’autorisation parentale est nécessaire pour activer le suivi.');
    let parent;
    if (token) {
      parent = session(db, token);
      exigerRole(parent, 'parent');
    } else {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? '')) throw new ApiError(400, 'Adresse e-mail invalide.');
      if (db.users.some((u) => u.identifiant.toLowerCase() === email.toLowerCase()))
        throw new ApiError(409, 'Un compte existe déjà avec cet e-mail : connectez-vous puis saisissez le code.');
      verifierMotDePasse(motDePasse, false);
      parent = { id: 'u-' + aleatoire(6), role: 'parent', identifiant: email, nomAffiche: email, motDePasse, actif: true };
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
    const t = aleatoire(32);
    db.sessions.push({ token: t, userId: parent.id, expire: new Date(Date.now() + DUREE_SESSION_H.parent * 3600e3).toISOString(), mfaOk: true });
    save();
    return { token: t };
  },

  'invitations.creer'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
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
    const ids = u.role === 'servant' ? [u.servantId] : db.liensParent.filter((l) => l.parentUserId === u.id).map((l) => l.servantId);
    return db.servants.filter((s) => ids.includes(s.id)).map((s) => resume(db, s));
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

  // ---- compte servant (optionnel, identifiant non nominatif)
  'comptesServant.creer'(token, { servantId }) {
    const db = getDb();
    const u = session(db, token);
    exigerEquipe(u);
    const s = exigerAccesFiche(db, u, servantId, { modifier: true });
    // Moins de 15 ans : autorisation parentale d'abord. 15 ans et plus : la personne acceptera elle-même la notice à sa première connexion.
    if (!autonome(s) && consentement(db, servantId).statut !== 'donne')
      throw new ApiError(409, 'Moins de 15 ans : le compte ne peut être activé qu’après l’autorisation parentale.');
    if (compteDe(db, servantId)) throw new ApiError(409, 'Ce servant ou cette servante a déjà un compte.');
    let identifiant;
    do identifiant = 'serv-' + aleatoire(4, '0123456789');
    while (db.users.some((x) => x.identifiant === identifiant));
    const motDePasse = aleatoire(14, 'abcdefghijkmnpqrstuvwxyz23456789');
    db.users.push({ id: 'u-' + aleatoire(6), role: 'servant', identifiant, servantId, nomAffiche: identifiant, motDePasse, actif: true });
    journaliser(db, u.id, 'creation_compte_servant', servantId);
    save();
    return { identifiant, motDePasse };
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
      u.notice = donne
        ? { date: AUJOURDHUI, version: VERSION_NOTICE, retireLe: null }
        : { date: u.notice?.date ?? null, version: u.notice?.version ?? null, retireLe: AUJOURDHUI };
      journaliser(db, u.id, donne ? 'notice_acceptee' : 'notice_retiree', servantId + (donne ? ' · ' + VERSION_NOTICE : ''));
    } else {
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
      .map(({ id, role, identifiant, nomAffiche, totp, actif, invitationEnvoyee }) => ({ id, role, identifiant, nomAffiche, totp, actif, invitationEnvoyee }));
  },

  'admin.inviterAnimateur'(token, { email, nom }) {
    const db = getDb();
    const u = session(db, token);
    exigerRole(u, 'admin');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? '')) throw new ApiError(400, 'Adresse e-mail invalide.');
    if (!(nom ?? '').trim()) throw new ApiError(400, 'Le nom est obligatoire.');
    if (db.users.some((x) => x.identifiant.toLowerCase() === email.toLowerCase())) throw new ApiError(409, 'Ce compte existe déjà.');
    const id = 'u-' + aleatoire(6);
    db.users.push({ id, role: 'animateur', identifiant: email, nomAffiche: nom.trim(), totp: false, actif: true, invitationEnvoyee: AUJOURDHUI, motDePasse: null });
    journaliser(db, u.id, 'invitation_animateur', email);
    save();
    return { ok: true };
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
        return { id: x.id, identifiant: x.identifiant, actif: x.actif, droitsAnimateur: !!x.droitsAnimateur, servant: f ? `${f.prenom} ${f.nom}` : '—', grade: f ? resume(db, f).grade.nom : '—',
          eligible: !!f && !f.dateArret && peutEtreAnimateur(db, f), gradeMin: min?.nom ?? null };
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
    cible.droitsAnimateur = !!actif;
    db.sessions = db.sessions.filter((x) => x.userId !== cible.id); // nouvelle connexion obligatoire
    journaliser(db, u.id, actif ? 'droits_animateur_donnes' : 'droits_animateur_retires', cible.identifiant);
    save();
    return { ok: true };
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
    if (!cible.actif) db.sessions = db.sessions.filter((s) => s.userId !== cible.id);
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
