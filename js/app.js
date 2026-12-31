// Point d'entrée : routeur (#/chemin), gabarit commun et contrôle d'accès AFFICHAGE.
// Rappel : le vrai contrôle d'accès est fait par le serveur (voir js/api/mock/server.js).

import { auth, MODE_ESQUISSE, reinitialiserDemo } from './api/index.js';
import { html, ROLES, appliquerProgressions, etiqueterTableaux, erreur, icone } from './ui.js';

import * as connexion from './views/connexion.js';
import * as invitation from './views/invitation.js';
import * as fiche from './views/fiche.js';
import * as parent from './views/parent.js';
import * as animateur from './views/animateur.js';
import * as admin from './views/admin.js';
import * as manuel from './views/manuel.js';
import * as notice from './views/notice.js';
import * as compte from './views/compte.js';

const EQUIPE = ['animateur', 'admin'];
const FAMILLE = ['servant', 'parent'];
const TOUS = ['servant', 'parent', 'animateur', 'admin'];

// chemin → [vue, rôles autorisés (null = public), en ligne uniquement ?]
const ROUTES = [
  ['/connexion', connexion.vue, null],
  ['/invitation', invitation.vue, null],
  ['/oubli', compte.oubli, null],
  ['/reinitialiser', compte.reinitialiser, null],
  ['/activation', compte.activer, null],
  ['/compte', compte.monCompte, FAMILLE],
  ['/manuel', manuel.vue, TOUS],
  ['/manuel/:id', manuel.chapitre, TOUS],
  ['/moi', fiche.vueMoi, ['servant']],
  ['/notice', notice.vue, ['servant']],
  ['/parent', parent.vue, ['parent']],
  ['/fiche/:id', fiche.vue, TOUS],
  ['/animateur', animateur.liste, EQUIPE, true],
  ['/animateur/nouveau', animateur.nouveau, EQUIPE, true],
  ['/animateur/insignes', animateur.insignes, EQUIPE, true],
  ['/admin', admin.tableauDeBord, ['admin'], true],
  ['/admin/comptes', admin.comptes, ['admin'], true],
  ['/admin/referentiels', admin.referentiels, ['admin'], true],
  ['/admin/demandes', admin.demandes, ['admin'], true],
  ['/admin/conservation', admin.conservation, ['admin'], true],
  ['/admin/journal', admin.journal, ['admin'], true],
];

const ACCUEIL = { servant: '#/moi', parent: '#/parent', animateur: '#/animateur', admin: '#/admin' };

// [lien, libellé, icône]
const NAV = {
  servant: [['#/moi', 'Ma progression', 'etoile'], ['#/manuel', 'Manuel', 'livre'], ['#/compte', 'Mon compte', 'personne']],
  parent: [['#/parent', 'Mes enfants', 'enfants'], ['#/invitation', 'Ajouter', 'plus'], ['#/manuel', 'Manuel', 'livre'], ['#/compte', 'Mon compte', 'personne']],
  animateur: [['#/animateur', 'Servants & servantes', 'liste'], ['#/animateur/nouveau', 'Nouvelle fiche', 'plus'], ['#/animateur/insignes', 'Insignes à remettre', 'cadeau'], ['#/manuel', 'Manuel', 'livre']],
  admin: [
    ['#/admin', 'Tableau de bord', 'maison'],
    ['#/animateur', 'Fiches', 'liste'],
    ['#/animateur/insignes', 'Insignes', 'cadeau'],
    ['#/admin/comptes', 'Équipe', 'equipe'],
    ['#/admin/referentiels', 'Référentiels', 'grille'],
    ['#/admin/demandes', 'Demandes RGPD', 'bouclier'],
    ['#/admin/journal', 'Journal', 'horloge'],
  ],
};

// Un compte servant avec droits d'animateur a aussi accès aux écrans animateur.
const autorise = (user, roles) => roles.includes(user.role) || (user.droitsAnimateur && roles.includes('animateur'));
const NAV_SERVANT_ANIMATEUR = [['#/moi', 'Ma progression', 'etoile'], ['#/animateur', 'Les autres', 'liste'], ['#/animateur/nouveau', 'Nouvelle fiche', 'plus'], ['#/animateur/insignes', 'Insignes', 'cadeau'], ['#/manuel', 'Manuel', 'livre'], ['#/compte', 'Mon compte', 'personne']];

function trouverRoute(chemin) {
  for (const [motif, vue, roles, enLigne] of ROUTES) {
    const noms = [];
    const re = new RegExp('^' + motif.replace(/:(\w+)/g, (_, n) => (noms.push(n), '([^/]+)')) + '$');
    const m = chemin.match(re);
    if (m) return { vue, roles, enLigne, params: Object.fromEntries(noms.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

// Navigation, adaptée à la largeur d'écran (bascule en CSS, voir « navigation » dans app.css) :
// - grand écran : barre d'onglets sous l'en-tête ;
// - téléphone, familles (parent, servant·e) : barre fixe en bas de l'écran (2 ou 3 onglets) ;
// - téléphone, équipe (animateur, admin, servant·e avec droits d'animateur) : bouton « Menu » qui affiche la page
//   en cours ; un appui montre tous les onglets d'un coup, en grille sur 2 colonnes (jamais de défilement sur le côté).
const barreEnBas = (user) => FAMILLE.includes(user.role) && !user.droitsAnimateur;

function navigation(liens, actif, user) {
  const lien = ([href, txt, ic]) => html`<a href="${href}" class="${href === actif ? 'actif' : ''}" ${href === actif ? html`aria-current="page"` : ''}>${ic ? icone(ic) : ''}<span>${txt}</span></a>`;
  if (barreEnBas(user)) return html`<nav class="nav nav--bas" aria-label="Navigation principale">${liens.map(lien)}</nav>`;
  const courant = liens.find(([href]) => href === actif);
  return html`<nav class="nav nav--menu" aria-label="Navigation principale">${liens.map(lien)}</nav>
    <details class="menu-mobile">
      <summary><span class="menu-mobile__burger" aria-hidden="true"></span><span class="menu-mobile__titre">Menu</span>${courant ? html`<span class="menu-mobile__page">${courant[1]}</span>` : ''}</summary>
      <nav aria-label="Navigation principale">${liens.map(lien)}</nav>
    </details>`;
}

function gabarit(user, contenu, chemin) {
  const liens = !user || user.noticeRequise || user.emailRequis || user.changementMdpRequis ? [] : user.droitsAnimateur ? NAV_SERVANT_ANIMATEUR : NAV[user.role];
  // Onglet actif : le lien le plus précis qui contient la page (#/manuel/… → « Manuel »).
  const page = '#' + chemin.split('?')[0];
  const actif = liens.map(([href]) => href).filter((h) => page === h || page.startsWith(h + '/')).sort((a, b) => b.length - a.length)[0];
  return html`
    ${MODE_ESQUISSE ? html`<div class="bandeau-esquisse">Esquisse — données fictives uniquement</div>` : ''}
    <header class="entete">
      <a class="entete__titre" href="${user ? ACCUEIL[user.role] : '#/connexion'}">
        <img src="icons/icon.svg" alt="" width="32" height="32"><span>Servants d’autel<small>Suivi de progression</small></span>
      </a>
      ${user
        ? html`<div class="entete__user">
            <span class="entete__nom">${user.nomAffiche}<small>${ROLES[user.role]}${user.droitsAnimateur ? ' · droits d’animateur' : ''}</small></span>
            <button class="bouton bouton--discret bouton--icone" data-action="deconnexion" title="Se déconnecter">${icone('sortie')}<span>Déconnexion</span></button>
          </div>`
        : ''}
    </header>
    ${liens.length ? navigation(liens, actif, user) : ''}
    <main id="contenu" class="contenu ${liens.length && barreEnBas(user) ? 'contenu--bas' : ''}" tabindex="-1">${contenu}</main>
    <div id="hors-ligne" class="hors-ligne" hidden>Hors ligne — affichage des dernières données enregistrées sur cet appareil.</div>`;
}

let user = null;

async function rendre() {
  const racine = document.getElementById('app');
  const chemin = location.hash.slice(1) || '/';
  user = await auth.moi();

  // 15 ans et plus sans accord : seul l'écran de la notice est accessible (le serveur refuse le reste).
  // (Le mot de passe provisoire passe avant : la fenêtre bloquante s'affiche par-dessus.)
  if ((user?.noticeRequise || user?.emailRequis) && !user.changementMdpRequis && chemin !== '/notice') return void (location.hash = '#/notice');
  if (chemin === '/' ) return void (location.hash = user ? ACCUEIL[user.role] : '#/connexion');

  const route = trouverRoute(chemin.split('?')[0]);
  let contenu;
  let monter;
  if (!route) {
    contenu = html`<section class="carte"><h1>Page introuvable</h1><p><a href="#/">Revenir à l’accueil</a></p></section>`;
  } else if (route.roles && !user) {
    return void (location.hash = '#/connexion');
  } else if (route.roles && !autorise(user, route.roles)) {
    contenu = html`<section class="carte"><h1>Accès refusé</h1><p>Cette page n’est pas accessible avec votre rôle.</p></section>`;
  } else if (user?.changementMdpRequis && route.roles) {
    contenu = html`<section class="carte"><h1>Nouveau mot de passe</h1><p>Choisis ton mot de passe pour continuer.</p></section>`;
  } else if (route.enLigne && !navigator.onLine) {
    contenu = html`<section class="carte"><h1>Connexion requise</h1><p>Les écrans animateur et admin ne fonctionnent qu’en ligne : aucune donnée des servants n’est conservée sur l’appareil.</p></section>`;
  } else {
    try {
      const r = await route.vue({ params: route.params, user, query: new URLSearchParams(chemin.split('?')[1]) });
      contenu = r.html;
      monter = r.monter;
      document.title = (r.titre ? r.titre + ' · ' : '') + 'Servants d’autel';
    } catch (e) {
      if (e.status === 401) return;
      contenu = html`<section class="carte"><h1>${e.status === 403 ? 'Accès refusé' : 'Erreur'}</h1><p>${e.message}</p></section>`;
    }
  }
  racine.innerHTML = gabarit(user, contenu, chemin).toString();
  appliquerProgressions(racine);
  etiqueterTableaux(racine);
  document.getElementById('hors-ligne').hidden = navigator.onLine;
  if (monter) monter(document.getElementById('contenu'), { rendre, user });
  // Mot de passe provisoire : fenêtre bloquante tant qu'il n'est pas remplacé.
  if (user?.changementMdpRequis) compte.exigerChangementMdp(user, rendre);
}

document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-action="deconnexion"]')) {
    await auth.deconnexion().catch(erreur);
    location.hash = '#/connexion';
  }
});

window.addEventListener('hashchange', () => rendre().then(() => window.scrollTo(0, 0)));
window.addEventListener('online', rendre);
window.addEventListener('offline', rendre);

// Esquisse : ?demo=<rôle> connecte automatiquement un compte fictif (utilisé pour les captures d'écran).
async function demarrer() {
  const q = new URLSearchParams(location.search);
  if (MODE_ESQUISSE && q.has('reset')) reinitialiserDemo();
  if (MODE_ESQUISSE && q.get('demo')) {
    const COMPTES = { admin: 'admin.demo@paroisse.invalid', animateur: 'animateur.demo@paroisse.invalid', parent: 'parent.martinval@exemple.invalid', servant: 'serv-0427', capeline: 'serv-0815', 'servant-animateur': 'serv-0710', 'servant-15': 'serv-0903', 'servant-18': 'serv-0518', 'parent-16': 'parent.lefranc@exemple.invalid' };
    const r = await auth.connexion(COMPTES[q.get('demo')], 'esquisse-demo-2026');
    if (r.mfaRequis) await auth.verifierTotp('000000');
  }
  await rendre();
}

demarrer();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
