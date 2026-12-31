// Base de données SIMULÉE pour l'esquisse.
// ⚠️ Toutes les personnes ci-dessous sont FICTIVES. Ne jamais saisir de données réelles ici.
// La base est gardée dans le localStorage du navigateur ; « Réinitialiser la démo »
// (page de connexion) la recrée à l'identique.

import { REFERENTIEL } from '../../data/referentiel.js';

const CLE = 'esquisse:mockdb:v10'; // changer la version quand le format de la base fictive change
export const VERSION_NOTICE = 'notice-v0-esquisse';

// Date « du jour » fixe pour que la démo soit reproductible (captures d'écran).
export const AUJOURDHUI = '2026-12-19';

function jours(date, n) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// [prénom, nom, année de naissance, parcours, rang du grade atteint (0 = aucun grade, 1 = postulant·e, 2 = novice…), nb d'acquis vers le grade suivant, date d'arrêt, ville de service]
const SERVANTS = [
  ['Théo', 'Martinval', 2014, 'servants', 3, 5, null, 'lieusaint'],
  ['Lucie', 'Martinval', 2016, 'capelines', 2, 9, null, 'lieusaint'],
  ['Jules', 'Fontanel', 2012, 'servants', 5, 3, null, 'moissy-cramayel'],
  ['Inès', 'Corbière', 2013, 'capelines', 3, 12, null, 'moissy-cramayel'],
  ['Matthieu', 'Laroque', 2017, 'servants', 0, 1, null, 'lieusaint'],
  ['Clémence', 'Aubrac', 2015, 'capelines', 1, 6, null, 'moissy-cramayel'],
  ['Raphaël', 'Daumier', 2010, 'servants', 6, 4, null, 'lieusaint'],
  ['Bérénice', 'Sauvagnat', 2011, 'capelines', 5, 7, null, 'lieusaint'],
  ['Gaspard', 'Ollivron', 2013, 'servants', 4, 9, null, 'moissy-cramayel'],
  ['Agathe', 'Pelletan', 2014, 'capelines', 2, 3, null, 'lieusaint'],
  ['Côme', 'Vasseur', 2009, 'servants', 5, 6, '2025-09-01', 'moissy-cramayel'],
  ['Élise', 'Brunerie', 2012, 'capelines', 4, 2, '2026-06-30', 'lieusaint'],
  ['Anatole', 'Ravenel', 2016, 'servants', 2, 0, null, 'moissy-cramayel'],
  ['Hugo', 'Ternier', 2008, 'servants', 4, 5, null, 'lieusaint'], // 17-18 ans, aucun parent lié
  ['Maxence', 'Delorme', 2008, 'servants', 6, 2, null, 'moissy-cramayel'], // 18 ans attestés : choix à faire
  ['Solène', 'Garnier', 2008, 'capelines', 5, 4, null, 'lieusaint'], // 18 ans attestés, délai dépassé : bloquée
  ['Margaux', 'Lefranc', 2010, 'capelines', 4, 3, null, 'moissy-cramayel'], // 16 ans, mère liée, pas de compte : la mère doit le demander
];

// Téléphones FICTIFS : tranche 06 39 98 xx xx réservée par l'ARCEP aux œuvres de fiction.
const tel = (n) => '06399800' + String(n).padStart(2, '0');

function seed() {
  const users = [
    { id: 'u-adm1', role: 'admin', identifiant: 'admin.demo@paroisse.invalid', nomAffiche: 'Admin Démo (Hélène R.)', totp: true, actif: true },
    { id: 'u-adm2', role: 'admin', identifiant: 'admin2.demo@paroisse.invalid', nomAffiche: 'Admin Démo 2 (Père Anselme)', totp: true, actif: true },
    { id: 'u-ani1', role: 'animateur', identifiant: 'animateur.demo@paroisse.invalid', nomAffiche: 'Bastien L.', initiales: 'BL', totp: true, actif: true },
    { id: 'u-ani2', role: 'animateur', identifiant: 'animatrice.demo@paroisse.invalid', nomAffiche: 'Sœur Marthe', initiales: 'SM', totp: true, actif: true },
    { id: 'u-ani3', role: 'animateur', identifiant: 'ancien.animateur@paroisse.invalid', nomAffiche: 'Victor P.', initiales: 'VP', totp: false, actif: false },
    // Animatrice invitée, pas encore activée : lien d'activation de démo (#/activation?jeton=demo-activation).
    { id: 'u-ani4', role: 'animateur', identifiant: 'nouvelle.animatrice@paroisse.invalid', nomAffiche: 'Claire D.', initiales: 'CD', totp: false, actif: true,
      invitationEnvoyee: jours(AUJOURDHUI, -2), activation: { jeton: 'demo-activation', expire: jours(AUJOURDHUI, 5) } },
    // Parents : e-mail (identifiant), prénom, nom, téléphone (facultatif, en attente de l'accord du DPO).
    { id: 'u-par1', role: 'parent', identifiant: 'parent.martinval@exemple.invalid', prenom: 'Claire', nom: 'Martinval', telephone: tel(1), actif: true },
    { id: 'u-par7', role: 'parent', identifiant: 'pere.martinval@exemple.invalid', prenom: 'Olivier', nom: 'Martinval', telephone: tel(7), actif: true },
    { id: 'u-par2', role: 'parent', identifiant: 'parent.corbiere@exemple.invalid', prenom: 'Nadia', nom: 'Corbière', telephone: tel(2), actif: true },
    { id: 'u-par3', role: 'parent', identifiant: 'parent.fontanel@exemple.invalid', prenom: 'Luc', nom: 'Fontanel', telephone: null, actif: true },
    { id: 'u-par4', role: 'parent', identifiant: 'parent.daumier@exemple.invalid', prenom: 'Anne', nom: 'Daumier', telephone: tel(4), actif: true },
    { id: 'u-par5', role: 'parent', identifiant: 'parent.delorme@exemple.invalid', prenom: 'Sophie', nom: 'Delorme', telephone: tel(5), actif: true },
    { id: 'u-par6', role: 'parent', identifiant: 'parent.garnier@exemple.invalid', prenom: 'Marc', nom: 'Garnier', telephone: tel(6), actif: true },
    { id: 'u-par8', role: 'parent', identifiant: 'parent.lefranc@exemple.invalid', prenom: 'Isabelle', nom: 'Lefranc', telephone: tel(8), actif: true },
    { id: 'u-srv1', role: 'servant', identifiant: 'serv-0427', servantId: 's-03', nomAffiche: 'serv-0427', actif: true },
    { id: 'u-srv2', role: 'servant', identifiant: 'serv-0815', servantId: 's-04', nomAffiche: 'serv-0815', actif: true },
    // Compte servant de Raphaël (16 ans, Cérémoniaire) à qui l'admin a donné les DROITS D'ANIMATEUR,
    // avec l'accord de sa mère (voir accordDroitsAnimateur) : il voit sa fiche comme un servant
    // et peut faire progresser les AUTRES, jamais la sienne.
    { id: 'u-srv3', role: 'servant', identifiant: 'serv-0710', servantId: 's-07', nomAffiche: 'serv-0710', initiales: 'RD', droitsAnimateur: true, totp: true, actif: true },
    // Compte de Hugo (plus de 15 ans, sans parent lié) : créé directement par l'animateur,
    // il doit accepter lui-même la notice à sa première connexion.
    { id: 'u-srv4', role: 'servant', identifiant: 'serv-0903', servantId: 's-14', nomAffiche: 'serv-0903', actif: true },
    // Maxence (18 ans attestés le 5/12) : à sa connexion, notice + choix pour ses parents, avant le 4/1.
    { id: 'u-srv5', role: 'servant', identifiant: 'serv-0518', servantId: 's-15', nomAffiche: 'serv-0518', actif: true, notice: { date: '2024-03-01', version: VERSION_NOTICE, retireLe: null } },
    // Solène (18 ans attestés le 10/10) : pas de choix dans le mois → compte bloqué, parent sans accès.
    { id: 'u-srv6', role: 'servant', identifiant: 'serv-0624', servantId: 's-16', nomAffiche: 'serv-0624', actif: true },
  ];
  users.forEach((u) => {
    if (u.prenom) u.nomAffiche = `${u.prenom} ${u.nom}`;
    u.creeLe ??= '2024-09-01';
  });
  // Mot de passe commun de démo (en production : hash Argon2/bcrypt côté serveur, jamais en clair).
  users.forEach((u) => { u.motDePasse = u.activation ? null : 'esquisse-demo-2026'; });

  const servants = [];
  const acquis = [];
  const gradesObtenus = [];
  const validateurs = ['u-ani1', 'u-ani2'];
  let n = 0;
  SERVANTS.forEach(([prenom, nom, annee, parcoursId, rang, partiel, dateArret, lieu], i) => {
    const id = 's-' + String(i + 1).padStart(2, '0');
    servants.push({ id, prenom, nom, anneeNaissance: annee, parcours: parcoursId, lieu, dateArret, creeLe: jours(AUJOURDHUI, -900 + i * 40) });
    const parcours = REFERENTIEL.parcours.find((p) => p.id === parcoursId);
    let date = jours(AUJOURDHUI, -700 + i * 30);
    parcours.grades.forEach((g) => {
      const complet = g.rang <= rang;
      const items = complet ? g.competences : g.rang === rang + 1 ? g.competences.slice(0, partiel) : [];
      items.forEach((c, k) => {
        date = jours(date, 3 + (k % 4));
        if (dateArret && date > dateArret) date = dateArret;
        if (date > AUJOURDHUI) date = AUJOURDHUI;
        acquis.push({ id: 'a-' + ++n, servantId: id, competenceId: c.id, date, validateurId: validateurs[(i + k) % 2] });
      });
      if (complet) gradesObtenus.push({ servantId: id, gradeId: g.id, date, validateurId: validateurs[i % 2] });
    });
  });

  const liensParent = [
    { parentUserId: 'u-par1', servantId: 's-01', dateConsentement: '2025-10-02', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par1', servantId: 's-02', dateConsentement: '2025-10-02', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par2', servantId: 's-04', dateConsentement: '2025-11-15', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par3', servantId: 's-03', dateConsentement: '2024-09-20', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par4', servantId: 's-07', dateConsentement: '2024-06-12', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par7', servantId: 's-01', dateConsentement: '2025-10-05', versionNotice: VERSION_NOTICE, retireLe: null }, // 2e parent de Théo
    { parentUserId: 'u-par5', servantId: 's-15', dateConsentement: '2022-09-10', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par6', servantId: 's-16', dateConsentement: '2022-09-12', versionNotice: VERSION_NOTICE, retireLe: null },
    { parentUserId: 'u-par8', servantId: 's-17', dateConsentement: '2024-10-01', versionNotice: VERSION_NOTICE, retireLe: null }, // Margaux
  ];

  // Cas de démonstration (âge, droits d'animateur)
  const fiche = (id) => servants.find((x) => x.id === id);
  fiche('s-07').accordDroitsAnimateur = { date: '2026-09-01', par: 'u-par4', parNom: 'Anne Daumier', via: 'parent' };
  fiche('s-15').attestations = { 18: { date: '2026-12-05', par: 'u-ani1' } };
  fiche('s-16').attestations = { 18: { date: '2026-10-10', par: 'u-ani2' } };

  const invitations = [
    { code: 'K7QF-2M9D', servantId: 's-05', creeLe: jours(AUJOURDHUI, -3), expireLe: jours(AUJOURDHUI, 11), utiliseLe: null, creePar: 'u-ani1' },
    { code: 'DEMO-2026', servantId: 's-06', creeLe: jours(AUJOURDHUI, -1), expireLe: jours(AUJOURDHUI, 13), utiliseLe: null, creePar: 'u-ani2' },
  ];

  const demandes = [
    { id: 'd-1', type: 'export', servantId: 's-04', demandeurId: 'u-par2', date: jours(AUJOURDHUI, -6), statut: 'en_attente' },
  ];

  const journal = [];
  const j = (userId, action, cible, date) => journal.push({ id: 'j-' + (journal.length + 1), userId, action, cible, date });
  j('u-adm1', 'connexion', '—', jours(AUJOURDHUI, -2) + 'T18:04');
  j('u-ani1', 'connexion', '—', jours(AUJOURDHUI, -1) + 'T10:12');
  j('u-ani1', 'validation_acquis', 's-01 · S-ACO-05', jours(AUJOURDHUI, -1) + 'T10:15');
  j('u-ani2', 'creation_invitation', 's-06', jours(AUJOURDHUI, -1) + 'T11:40');
  j('u-par2', 'demande_export', 's-04', jours(AUJOURDHUI, -6) + 'T20:31');

  return { users, servants, acquis, gradesObtenus, liensParent, invitations, demandes, journal, sessions: [], appareils: [], liensMdp: [], echecs: {}, echecsCode: { n: 0, bloqueJusqua: null } };
}

let db = null;

export function getDb() {
  if (!db) {
    try { db = JSON.parse(localStorage.getItem(CLE)); } catch { db = null; }
    if (!db) { db = seed(); save(); }
  }
  return db;
}

export function save() {
  localStorage.setItem(CLE, JSON.stringify(db));
}

export function reset() {
  db = seed();
  save();
}

export { jours };
