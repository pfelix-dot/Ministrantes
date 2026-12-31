// Petits utilitaires d'affichage, sans dépendance.

const ECHAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const echapper = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ECHAP[c]);

class Brut {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
/** Marque une chaîne HTML comme sûre (à n'utiliser que sur du HTML produit par `html`). */
export const brut = (s) => new Brut(s);

/** Gabarit HTML : toutes les valeurs interpolées sont échappées, sauf `brut()` et les tableaux de `html`. */
export function html(parts, ...vals) {
  let out = parts[0];
  vals.forEach((v, i) => {
    if (v instanceof Brut) out += v.s;
    else if (Array.isArray(v)) out += v.map((x) => (x instanceof Brut ? x.s : echapper(x))).join('');
    else if (v === false || v === null || v === undefined) out += '';
    else out += echapper(v);
    out += parts[i + 1];
  });
  return new Brut(out);
}

export function date(iso) {
  if (!iso) return '—';
  const [a, m, j] = iso.slice(0, 10).split('-');
  return `${j}/${m}/${a}` + (iso.length > 10 ? ' ' + iso.slice(11, 16) : '');
}

export const ROLES = {
  servant: 'Servant / servante',
  parent: 'Parent',
  animateur: 'Animateur / animatrice',
  admin: 'Administrateur / administratrice',
};

export function insigne(grade, parcours) {
  return html`<span class="insigne insigne--${grade.couleur}" title="${parcours?.insigne ?? ''} ${grade.couleur}"></span>`;
}

export function badgeGrade(grade, parcours) {
  return html`<span class="badge-grade">${insigne(grade, parcours)}${grade.nom}</span>`;
}

export function progression(faits, total, libelle = '') {
  const pct = total ? Math.round((faits / total) * 100) : 0;
  return html`<div class="progression" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${faits}" aria-label="${libelle}">
    <div class="progression__barre"><div class="progression__rempli" data-pct="${pct}"></div></div>
    <span class="progression__texte">${faits} / ${total}</span>
  </div>`;
}

/** Applique les largeurs des barres (pas de style inline à cause de la CSP). */
export function appliquerProgressions(root) {
  root.querySelectorAll('[data-pct]').forEach((el) => el.style.setProperty('--pct', el.dataset.pct + '%'));
}

/**
 * Tableaux lisibles sur téléphone : chaque cellule reçoit le titre de sa colonne (`data-label`),
 * affiché devant la valeur quand le tableau passe en cartes empilées (voir `.tableau` dans app.css).
 */
export function etiqueterTableaux(root) {
  root.querySelectorAll('table.tableau').forEach((t) => {
    const titres = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((tr) => {
      [...tr.children].forEach((td, i) => { if (titres[i] && !td.hasAttribute('colspan')) td.dataset.label = titres[i]; });
    });
  });
}

export const CONSENTEMENT = {
  donne: html`<span class="pastille pastille--ok">Autorisation parentale donnée</span>`,
  en_attente: html`<span class="pastille pastille--attente">Autorisation parentale en attente</span>`,
  retire: html`<span class="pastille pastille--alerte">Autorisation retirée</span>`,
  // 15 ans et plus : la personne donne son accord elle-même
  personnel: html`<span class="pastille pastille--ok">Accord personnel (15 ans et plus)</span>`,
  a_accepter: html`<span class="pastille pastille--attente">Accord personnel en attente (15 ans et plus)</span>`,
};

/** Accord valable pour le suivi (parent, ou la personne elle-même à partir de 15 ans). */
export const accordValable = (statut) => statut === 'donne' || statut === 'personnel';

export function toast(message, type = 'info') {
  const t = document.createElement('div');
  t.className = 'toast toast--' + type;
  t.setAttribute('role', 'status');
  t.textContent = message;
  document.body.append(t);
  setTimeout(() => t.classList.add('toast--sortie'), 2800);
  setTimeout(() => t.remove(), 3300);
}

export function erreur(e) {
  toast(e?.message ?? 'Une erreur est survenue.', 'erreur');
}

/** Lit un <form> en objet simple. */
export const lireFormulaire = (form) => Object.fromEntries(new FormData(form).entries());

export function telechargerJson(nomFichier, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nomFichier });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- icônes (SVG en ligne, compatibles CSP)

const TRAITS = {
  enfants: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  livre: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
  etoile: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  liste: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  sortie: '<path d="M15 4h3.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H15"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  bouclier: '<path d="M12 3l7 3v5.5c0 4.4-3 8.1-7 9.5-4-1.4-7-5.1-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  fleche: '<path d="M9 5l7 7-7 7"/>',
  personne: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  cadeau: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7C10 3 6.5 4 7.5 6.5 8 7 12 7 12 7zM12 7c2-4 5.5-3 4.5-.5-.5.5-4.5.5-4.5.5z"/>',
  maison: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h4.5v-5h3v5H18V9.5"/>',
  equipe: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M2.5 19.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5M14 14.3c3.3-.6 6.5 1.7 6.5 5.2"/>',
  grille: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
export const icone = (nom, classe = '') =>
  brut(`<svg class="icone ${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAITS[nom] ?? ''}</svg>`);

// ---------------------------------------------------------------- boîte de confirmation

/** Remplace window.confirm par une boîte lisible sur mobile. Renvoie une promesse de booléen. */
export function confirmer({ titre, message = '', ok = 'Confirmer', annuler = 'Annuler', danger = false }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dialogue';
    d.innerHTML = html`<form method="dialog">
        <h2>${titre}</h2>
        ${message ? html`<p>${message}</p>` : ''}
        <div class="dialogue__actions">
          <button class="bouton bouton--secondaire" value="non">${annuler}</button>
          <button class="bouton ${danger ? 'bouton--plein-danger' : ''}" value="oui">${ok}</button>
        </div>
      </form>`.toString();
    document.body.append(d);
    d.addEventListener('close', () => { resolve(d.returnValue === 'oui'); d.remove(); });
    d.showModal();
    d.querySelector('[value="oui"]').focus();
  });
}

export const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
