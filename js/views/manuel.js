// Manuel numérique : sommaire par thème, recherche, et lecture chapitre par chapitre.
// Contenu de référence (aucune donnée personnelle) : disponible aussi hors ligne.
import { THEMES, CHAPITRES, CHAPITRE_PAR_ID, rechercherManuel } from '../data/manuel.js';
import { html, brut, icone } from '../ui.js';

// ------------------------------------------------------------------ rendu du texte

const COULEURS = { vert: 'vert', rouge: 'rouge', violet: 'violet', rose: 'rose', blanc: 'blanc' };

function echapper(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Mise en forme d'une ligne : tout est échappé AVANT d'ajouter les balises connues. */
function enLigne(texte) {
  return echapper(texte)
    .replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, (_, id, t) => (CHAPITRE_PAR_ID[id] ? `<a href="#/manuel/${id}">${t}</a>` : t))
    .replace(/\{(vert|rouge|violet|rose|blanc)\}/g, (_, c) => `<span class="pastille-liturgique pastille-liturgique--${COULEURS[c]}" aria-hidden="true"></span>`)
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

const TYPES = [
  ['titre', /^## (.*)$/],
  ['liste', /^- (.*)$/],
  ['numero', /^\d+\. (.*)$/],
  ['priere', /^> (.*)$/],
  ['tableau', /^\|(.*)\|$/],
  ['retenir', /^! (.*)$/],
  ['source', /^~ (.*)$/],
  ['image', /^\[img:([a-z0-9-]+\.svg)\|(.*)\]$/],
];

/** Convertit le texte balisé d'un chapitre en HTML (voir l'en-tête de js/data/manuel.js). */
export function rendreTexte(texte) {
  const blocs = [];
  for (const ligne of texte.trim().split('\n')) {
    if (!ligne.trim()) { blocs.push({ type: 'vide' }); continue; }
    const [type, re] = TYPES.find(([, r]) => r.test(ligne)) || ['para', /^(.*)$/];
    const m = ligne.match(re);
    const contenu = type === 'image' ? { fichier: m[1], legende: m[2] } : m[1];
    const dernier = blocs[blocs.length - 1];
    if (dernier && dernier.type === type && ['liste', 'numero', 'priere', 'tableau'].includes(type)) dernier.lignes.push(contenu);
    else blocs.push({ type, lignes: [contenu] });
  }
  return blocs.map(({ type, lignes }) => {
    switch (type) {
      case 'titre': return `<h2>${enLigne(lignes[0])}</h2>`;
      case 'liste': return `<ul>${lignes.map((l) => `<li>${enLigne(l)}</li>`).join('')}</ul>`;
      case 'numero': return `<ol>${lignes.map((l) => `<li>${enLigne(l)}</li>`).join('')}</ol>`;
      case 'priere': return `<blockquote class="priere">${lignes.map(enLigne).join('<br>')}</blockquote>`;
      case 'retenir': return `<p class="a-retenir"><span>À retenir</span>${enLigne(lignes[0])}</p>`;
      case 'source': return `<p class="citation">${enLigne(lignes[0])}</p>`;
      case 'image': {
        const { fichier, legende } = lignes[0];
        return `<figure class="schema"><img src="img/manuel/${fichier}" alt="${echapper(legende)}" loading="lazy"><figcaption>${enLigne(legende)}</figcaption></figure>`;
      }
      case 'tableau': {
        const [entete, ...rangs] = lignes.map((l) => l.split('|').map((c) => c.trim()));
        return `<div class="tableau-defilant"><table class="tableau tableau--manuel"><thead><tr>${entete.map((c) => `<th>${enLigne(c)}</th>`).join('')}</tr></thead>`
          + `<tbody>${rangs.map((r) => `<tr>${r.map((c) => `<td>${enLigne(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      case 'para': return `<p>${enLigne(lignes[0])}</p>`;
      default: return '';
    }
  }).join('');
}

// ------------------------------------------------------------------ écrans

const themeDe = (c) => THEMES.find((t) => t.id === c.theme);

function carteChapitre(c) {
  return html`<li><a class="chapitre-lien" href="#/manuel/${c.id}"><span>${c.titre}</span>${icone('fleche')}</a></li>`;
}

/** Sommaire (#/manuel). Compatibilité : #/manuel?p=12 ouvre le premier chapitre de la page 12. */
export async function vue({ query }) {
  const ancienne = Number(query.get('p'));
  if (ancienne) {
    const c = CHAPITRES.find((x) => x.page === ancienne);
    if (c) { location.replace(`#/manuel/${c.id}`); return { titre: 'Manuel', html: '' }; }
  }
  const q = query.get('q') || '';
  const resultats = q ? rechercherManuel(q) : null;
  return {
    titre: 'Manuel',
    html: html`
      <h1>${icone('livre')} Le manuel des servants et servantes</h1>
      <p class="aide">Tout ce qu’il faut savoir pour servir la messe : les prières, le déroulement de la messe, les objets et les gestes.
        Les boutons « Réviser » des fiches mènent directement au bon chapitre.</p>
      <form class="recherche-manuel" role="search" data-recherche>
        <label class="sr-only" for="q-manuel">Rechercher dans le manuel</label>
        <input id="q-manuel" name="q" type="search" placeholder="Rechercher : calice, Gloria, génuflexion…" value="${q}" autocomplete="off">
        <button class="bouton" type="submit">Rechercher</button>
      </form>
      ${resultats
        ? html`<section class="carte">
            <h2>${resultats.length ? `${resultats.length} chapitre${resultats.length > 1 ? 's' : ''} pour « ${q} »` : `Aucun chapitre pour « ${q} »`}</h2>
            <ul class="chapitres">${resultats.map(carteChapitre)}</ul>
            <p><a href="#/manuel">← Revenir au sommaire</a></p>
          </section>`
        : html`<div class="themes-manuel">${THEMES.map((t) => html`
            <section class="carte theme-manuel">
              <h2><span class="theme-manuel__icone" aria-hidden="true">${t.icone}</span> ${t.nom}</h2>
              <ul class="chapitres">${CHAPITRES.filter((c) => c.theme === t.id).map(carteChapitre)}</ul>
            </section>`)}
          </div>`}`,
    monter(root) {
      root.querySelector('[data-recherche]').addEventListener('submit', (e) => {
        e.preventDefault();
        const v = new FormData(e.target).get('q').trim();
        location.hash = v ? `#/manuel?q=${encodeURIComponent(v)}` : '#/manuel';
      });
    },
  };
}

/** Lecture d'un chapitre (#/manuel/:id). */
export async function chapitre({ params }) {
  const c = CHAPITRE_PAR_ID[params.id];
  if (!c) {
    return { titre: 'Manuel', html: html`<h1>Chapitre introuvable</h1><p><a href="#/manuel">← Revenir au sommaire du manuel</a></p>` };
  }
  const i = CHAPITRES.indexOf(c);
  const prec = CHAPITRES[i - 1];
  const suiv = CHAPITRES[i + 1];
  const theme = themeDe(c);
  return {
    titre: c.titre,
    html: html`
      <nav class="fil-ariane" aria-label="Fil d’Ariane"><a href="#/manuel">Manuel</a> › <span>${theme.icone} ${theme.nom}</span></nav>
      <article class="carte chapitre">
        <h1>${c.titre}</h1>
        <div class="chapitre__texte">${brut(rendreTexte(c.texte))}</div>
        <p class="chapitre__source">Manuel papier, page ${c.page}.</p>
      </article>
      <nav class="chapitre__suite" aria-label="Chapitres voisins">
        ${prec ? html`<a class="bouton bouton--secondaire" href="#/manuel/${prec.id}">← ${prec.titre}</a>` : html`<span></span>`}
        ${suiv ? html`<a class="bouton bouton--secondaire" href="#/manuel/${suiv.id}">${suiv.titre} →</a>` : ''}
      </nav>`,
    monter() { window.scrollTo(0, 0); },
  };
}
