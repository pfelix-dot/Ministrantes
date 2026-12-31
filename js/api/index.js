// COUCHE D'ACCÈS AUX DONNÉES — le seul module que les écrans ont le droit d'importer.
//
// Aujourd'hui, elle appelle un backend simulé (./mock/server.js) qui tourne dans le navigateur.
// Le jour où l'hébergement sera choisi, il suffira de remplacer `transport` par un appel
// HTTP (fetch vers /api/<route>) : les écrans ne changent pas.

import { routes, ApiError } from './mock/server.js';
import { reset as resetMock } from './mock/db.js';

export { ApiError };
export const MODE_ESQUISSE = true;

const CLE_TOKEN = 'session:token';
const CLE_CACHE = 'cache:fiches';
const COOKIE_APPAREIL = 'appareil';

// ---------------------------------------------------------------- transport

async function transportMock(route, token, params) {
  await new Promise((r) => setTimeout(r, 60)); // petite latence pour simuler le réseau
  // Le faux serveur tourne dans le navigateur : on simule la coupure réseau pour tester le hors-ligne.
  if (!navigator.onLine) throw new ApiError(0, 'Pas de connexion internet.');
  const fn = routes[route];
  if (!fn) throw new ApiError(404, 'Route inconnue : ' + route);
  // Copie profonde : l'écran ne doit jamais manipuler directement la « base ».
  return structuredClone(fn(token, structuredClone(params ?? {})));
}

/* Exemple de transport réel, à activer plus tard :
async function transportHttp(route, token, params) {
  const r = await fetch('/api/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(params ?? {}),
    credentials: 'same-origin',
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, data.message ?? 'Erreur serveur');
  return data;
}
*/

const transport = transportMock;

// Deux niveaux :
//  - la SESSION D'ONGLET (sessionStorage) : effacée quand on ferme l'onglet ou l'application ;
//  - l'APPAREIL (cookie, 15 jours ; 12 h pour l'équipe) : en rouvrant l'application, on retrouve le compte
//    mais il faut retaper son mot de passe (appareil partagé parent / enfant). La 2FA n'est pas redemandée.
// En production, le cookie sera posé par le serveur en HttpOnly + Secure + SameSite=Strict (illisible en JS) ;
// dans l'esquisse, le faux serveur tourne dans la page, donc le cookie est posé ici.

function token() {
  return sessionStorage.getItem(CLE_TOKEN);
}

function appareil() {
  return document.cookie.split('; ').find((c) => c.startsWith(COOKIE_APPAREIL + '='))?.split('=')[1] ?? null;
}

function poserAppareil(jeton, expire) {
  const secu = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_APPAREIL}=${jeton}; Expires=${new Date(expire).toUTCString()}; Path=/; SameSite=Strict${secu}`;
}

function oublierAppareil() {
  document.cookie = `${COOKIE_APPAREIL}=; Max-Age=0; Path=/; SameSite=Strict`;
}

async function appel(route, params) {
  try {
    return await transport(route, token(), params);
  } catch (e) {
    if (e.status === 401 && !['auth.login', 'auth.totp', 'auth.appareil', 'auth.deverrouiller'].includes(route)) {
      viderSession();
      location.hash = '#/connexion';
    }
    throw e;
  }
}

// ---------------------------------------------------------------- cache hors ligne
// Uniquement pour les rôles servant et parent, et uniquement LEURS fiches.
// Vidé à la déconnexion.

function lireCache() {
  try { return JSON.parse(localStorage.getItem(CLE_CACHE)) ?? {}; } catch { return {}; }
}
function ecrireCache(id, data) {
  const c = lireCache();
  c[id] = { data, le: new Date().toISOString() };
  localStorage.setItem(CLE_CACHE, JSON.stringify(c));
}

function viderSession() {
  sessionStorage.removeItem(CLE_TOKEN);
  localStorage.removeItem(CLE_CACHE);
  sessionStorage.removeItem('session:user');
}

// ---------------------------------------------------------------- API publique

export const auth = {
  async connexion(identifiant, motDePasse) {
    const r = await appel('auth.login', { identifiant, motDePasse });
    sessionStorage.setItem(CLE_TOKEN, r.token);
    poserAppareil(r.appareil, r.expire);
    return { mfaRequis: r.mfaRequis, totpAConfigurer: r.totpAConfigurer, identifiant: r.identifiant };
  },
  verifierTotp: (code) => appel('auth.totp', { code }),
  /** Compte déjà connecté sur cet appareil (cookie valable) mais onglet fermé depuis : qui ? */
  async appareilConnu() {
    if (token() || !appareil()) return null;
    try { return await appel('auth.appareil', { appareil: appareil() }); } catch (e) {
      if (e.status === 401) oublierAppareil();
      return null;
    }
  },
  async deverrouiller(motDePasse) {
    const r = await appel('auth.deverrouiller', { appareil: appareil(), motDePasse });
    sessionStorage.setItem(CLE_TOKEN, r.token);
  },
  /** « Ce n'est pas moi » : oublie le compte enregistré sur cet appareil. */
  async changerDeCompte() {
    try { await appel('auth.deconnexion', { appareil: appareil() }); } finally { viderSession(); oublierAppareil(); }
  },
  async moi() {
    if (!token()) return null;
    try {
      const u = await appel('auth.moi');
      sessionStorage.setItem('session:user', JSON.stringify(u));
      return u;
    } catch (e) {
      // Hors ligne : on garde l'utilisateur connu pour afficher la fiche en cache.
      if (!navigator.onLine) return JSON.parse(sessionStorage.getItem('session:user') ?? 'null');
      return null;
    }
  },
  async deconnexion() {
    try { await appel('auth.deconnexion', { appareil: appareil() }); } finally { viderSession(); oublierAppareil(); }
  },
  aUneSession: () => !!token(),
  oubli: (identifiant) => appel('auth.oubli', { identifiant }),
  verifierLien: (jeton) => appel('auth.verifierLien', { jeton }),
  reinitialiser: (jeton, motDePasse) => appel('auth.reinitialiser', { jeton, motDePasse }),
};

export const compte = {
  moi: () => appel('compte.moi'),
  changerMotDePasse: (actuel, nouveau) => appel('compte.changerMotDePasse', { actuel, nouveau }),
  modifier: (donnees) => appel('compte.modifier', donnees),
  // Compte servant de 15 ans et plus : e-mail saisi par la personne (chaîne vide = suppression).
  email: (email) => appel('compte.email', { email }),
};

export const activation = {
  verifier: (jeton) => appel('activation.verifier', { jeton }),
  terminer: (jeton, motDePasse, code) => appel('activation.terminer', { jeton, motDePasse, code }),
};

export const invitations = {
  verifier: (code) => appel('invitations.verifier', { code }),
  async utiliser(donnees) {
    const r = await appel('invitations.utiliser', donnees);
    if (r.token) {
      sessionStorage.setItem(CLE_TOKEN, r.token);
      poserAppareil(r.appareil, r.expire);
    }
    return r;
  },
  creer: (servantId) => appel('invitations.creer', { servantId }),
};

export const servants = {
  lister: (filtres) => appel('servants.lister', filtres),
  async mesFiches() {
    try {
      const liste = await appel('servants.mesFiches');
      ecrireCache('__liste', liste);
      return liste;
    } catch (e) {
      const c = !navigator.onLine && lireCache().__liste;
      if (c) return c.data;
      throw e;
    }
  },
  async fiche(id, { role, servantId } = {}) {
    // Hors ligne : seulement les enfants du parent, ou SA propre fiche pour un servant
    // (un servant qui a les droits d'animateur ne garde jamais la fiche des autres).
    const garderHorsLigne = role === 'parent' || (role === 'servant' && id === servantId);
    try {
      const f = await appel('servants.fiche', { id });
      if (garderHorsLigne) ecrireCache(id, f);
      return f;
    } catch (e) {
      const c = garderHorsLigne && !navigator.onLine && lireCache()[id];
      if (c) return { ...c.data, horsLigne: c.le };
      throw e;
    }
  },
  creer: (donnees) => appel('servants.creer', donnees),
  arreter: (id, date) => appel('servants.arreter', { id, date }),
  reprendre: (id) => appel('servants.reprendre', { id }),
  changerLieu: (id, lieu) => appel('servants.changerLieu', { id, lieu }),
  attesterAge: (id, age) => appel('servants.attesterAge', { id, age }),
};

export const acquis = {
  valider: (servantId, competenceId) => appel('acquis.valider', { servantId, competenceId }),
  annuler: (servantId, competenceId) => appel('acquis.annuler', { servantId, competenceId }),
  remettreGrade: (servantId, gradeId) => appel('grades.remettre', { servantId, gradeId }),
  insignesARemettre: (lieu) => appel('grades.aRemettre', { lieu }),
  remettreListe: (servantIds) => appel('grades.remettreListe', { servantIds }),
};

export const comptesServant = {
  creer: (servantId) => appel('comptesServant.creer', { servantId }),
  demander: (servantId) => appel('comptesServant.demander', { servantId }),
  reinitialiser: (servantId) => appel('comptesServant.reinitialiser', { servantId }),
  motDePasseParParent: (servantId, motDePasse) => appel('comptesServant.motDePasseParParent', { servantId, motDePasse }),
};

export const consentement = {
  modifier: (servantId, donne) => appel('consentement.modifier', { servantId, donne }),
  choixMajorite: (servantId, parentsVoient) => appel('majorite.choisir', { servantId, parentsVoient }),
};

export const droitsAnimateur = {
  accordParent: (servantId, donne) => appel('droitsAnimateur.accordParent', { servantId, donne }),
  accordRecueilli: (servantId) => appel('droitsAnimateur.accordRecueilli', { servantId }),
};

export const demandes = {
  creer: (servantId, type) => appel('demandes.creer', { servantId, type }),
  lister: () => appel('demandes.lister'),
};

export const admin = {
  stats: () => appel('admin.stats'),
  comptes: () => appel('admin.comptes'),
  inviterAnimateur: (email, nom) => appel('admin.inviterAnimateur', { email, nom }),
  comptesServants: () => appel('admin.comptesServants'),
  droitsAnimateur: (userId, actif) => appel('admin.droitsAnimateur', { userId, actif }),
  voirTelephones: (userId, actif) => appel('admin.voirTelephones', { userId, actif }),
  attesterAges: (userId, actif) => appel('admin.attesterAges', { userId, actif }),
  debloquerMajeur: (servantId) => appel('admin.debloquerMajeur', { servantId }),
  basculerCompte: (userId) => appel('admin.basculerCompte', { userId }),
  journal: (action) => appel('admin.journal', { action }),
  conservation: () => appel('admin.conservation'),
  exporterFiche: (servantId, demandeId) => appel('admin.exporterFiche', { servantId, demandeId }),
  supprimerFiche: (servantId, demandeId, motif) => appel('admin.supprimerFiche', { servantId, demandeId, motif }),
};

/** Esquisse uniquement : remet la base fictive dans son état initial. */
export function reinitialiserDemo() {
  viderSession();
  oublierAppareil();
  resetMock();
}
