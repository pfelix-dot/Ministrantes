import { servants, acquis } from '../api/index.js';
import { REFERENTIEL } from '../data/referentiel.js';
import { LIEUX } from '../data/lieux.js';
import { html, date, badgeGrade, insigne, progression, CONSENTEMENT, accordValable, erreur, lireFormulaire, toast, confirmer, icone, pluriel } from '../ui.js';

export async function liste({ query, user }) {
  const filtres = { recherche: query.get('q') ?? '', parcours: query.get('parcours') ?? '', lieu: query.get('lieu') ?? '', statut: query.get('statut') ?? 'service' };
  const sel = (a, b) => (a === b ? 'selected' : '');
  const tous = await servants.lister(filtres);
  return {
    titre: 'Servants et servantes',
    html: html`
      <div class="titre-actions">
        <h1>Servants et servantes <small>(${tous.length})</small></h1>
        <a class="bouton" href="#/animateur/nouveau">+ Nouvelle fiche</a>
      </div>
      ${user.servantId ? html`<p class="encadre">Tu as les droits d’animateur. <strong>Ta propre fiche n’apparaît pas ici</strong> :
        tu la retrouves dans <a href="#/moi">Ma progression</a>, et c’est un autre animateur qui valide tes étapes.</p>` : ''}
      <form id="f-filtres" class="filtres">
        <input name="q" type="search" placeholder="Rechercher un prénom ou un nom" value="${filtres.recherche}">
        <select name="parcours">
          <option value="">Tous les parcours</option>
          ${REFERENTIEL.parcours.map((p) => html`<option value="${p.id}" ${filtres.parcours === p.id ? 'selected' : ''}>${p.nom}</option>`)}
        </select>
        <select name="lieu">
          <option value="">Toutes les villes</option>
          ${LIEUX.map((l) => html`<option value="${l.id}" ${sel(filtres.lieu, l.id)}>${l.nom}</option>`)}
        </select>
        <select name="statut" aria-label="Statut">
          <option value="service" ${sel(filtres.statut, 'service')}>En service</option>
          <option value="arret" ${sel(filtres.statut, 'arret')}>Arrêtés</option>
          <option value="tous" ${sel(filtres.statut, 'tous')}>Tous</option>
        </select>
      </form>
      <div class="tableau-conteneur">
        <table class="tableau tableau--liste">
          <thead><tr><th>Nom</th><th>Ville</th><th>Grade</th><th>Vers le grade suivant</th><th>Statut</th></tr></thead>
          <tbody>
            ${tous.map((s) => html`<tr class="${s.dateArret ? 'ligne--arretee' : ''}">
              <td><a href="#/fiche/${s.id}"><strong>${s.nom}</strong> ${s.prenom}</a><br><small>${s.parcours.nom}</small></td>
              <td>${s.lieu.nom}</td>
              <td>${badgeGrade(s.grade, s.parcours)}</td>
              <td>${s.aRemettre?.length ? html`<div><span class="pastille pastille--ok">🎁 ${s.aRemettre[s.aRemettre.length - 1]} à remettre</span></div>` : ''}${s.prochain ? html`<small>${s.prochain.nom}</small>${progression(s.prochain.faits, s.prochain.total)}` : 'Terminé'}</td>
              <td class="cellule-statut">${s.enService ? html`<span class="pastille pastille--ok">En service</span>` : html`<span class="pastille pastille--arret">Arrêt · ${date(s.dateArret)}</span>`}
                ${!accordValable(s.consentement) ? CONSENTEMENT[s.consentement] : ''}</td>
            </tr>`)}
          </tbody>
        </table>
      </div>`,
    monter(root) {
      const f = root.querySelector('#f-filtres');
      const appliquer = () => {
        const p = new URLSearchParams();
        const d = lireFormulaire(f);
        Object.entries(d).forEach(([k, v]) => v && !(k === 'statut' && v === 'service') && p.set(k, v));
        location.hash = '#/animateur' + (p.toString() ? '?' + p : '');
      };
      f.addEventListener('change', appliquer);
      f.addEventListener('submit', (e) => { e.preventDefault(); appliquer(); });
    },
  };
}

// Le parcours dépend du sexe de l'enfant : c'est la seule information liée au sexe (pas de champ sexe séparé).
const PUBLIC = { servants: 'garçons', capelines: 'filles' };

export async function nouveau() {
  const an = 2026;
  return {
    titre: 'Nouvelle fiche',
    html: html`
      <section class="carte carte--etroite">
        <h1>Nouvelle fiche</h1>
        <form id="f-nouveau" class="formulaire">
          <label>Prénom <input name="prenom" required autocomplete="off"></label>
          <label>Nom <input name="nom" required autocomplete="off"></label>
          <label>Année de naissance
            <input name="anneeNaissance" type="number" required min="${an - 30}" max="${an - 5}" placeholder="${an - 10}">
          </label>
          <label>Ville où il ou elle sert
            <select name="lieu" required>
              <option value="">— Choisir —</option>
              ${LIEUX.map((l) => html`<option value="${l.id}">${l.nom}</option>`)}
            </select>
          </label>
          <fieldset>
            <legend>Parcours de progression</legend>
            ${REFERENTIEL.parcours.map((p) => html`<label class="case">
              <input type="radio" name="parcours" value="${p.id}" required>
              <span><strong>${p.nom}</strong> <small>(${PUBLIC[p.id]})</small><br><small>${p.grades.map((g) => g.nom).join(' → ')}</small></span>
            </label>`)}
          </fieldset>
          <p class="aide">Données collectées volontairement limitées : pas de photo, d’e-mail, de téléphone ni d’adresse (la ville est celle du lieu de service, pas du domicile).
            Après création, remettez un code d’invitation au parent pour recueillir l’autorisation parentale.</p>
          <button class="bouton" type="submit">Créer la fiche</button>
        </form>
      </section>`,
    monter(root) {
      root.querySelector('#f-nouveau').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const { id } = await servants.creer(lireFormulaire(e.target));
          toast('Fiche créée.');
          location.hash = '#/fiche/' + id;
        } catch (err) { erreur(err); }
      });
    },
  };
}

// ---------------------------------------------------------------- insignes à remettre
// Liste de préparation de la remise des insignes (cordons, rubans) : pour chaque enfant, seul le
// PLUS HAUT grade terminé apparaît (s'il a fini Novice puis Céroféraire, on remet Céroféraire).
// Après la cérémonie, « Tout a été remis » enregistre les remises et vide la liste.

export async function insignes({ query, user }) {
  const lieu = query.get('lieu') ?? '';
  const liste = await acquis.insignesARemettre(lieu || undefined);
  const parInsigne = {};
  liste.forEach((e) => { const k = `${e.parcours.nom} — ${e.grade.nom} (${e.grade.insigne})`; parInsigne[k] = (parInsigne[k] ?? 0) + 1; });
  return {
    titre: 'Insignes à remettre',
    html: html`
      <div class="titre-actions">
        <h1>${icone('cadeau')} Insignes à remettre <small>(${liste.length})</small></h1>
        ${liste.length ? html`<button class="bouton" data-tout-remis>✓ Tout a été remis</button>` : ''}
      </div>
      <p class="aide">Les enfants qui ont validé toutes les étapes d’un grade. Pour chacun, seul le grade le plus haut est indiqué :
        c’est l’insigne à lui remettre. Après la remise, cliquez sur « Tout a été remis » : les grades sont enregistrés et la liste est vidée.</p>
      <form id="f-lieu-insignes" class="filtres">
        <select name="lieu" aria-label="Ville">
          <option value="">Toutes les villes</option>
          ${LIEUX.map((l) => html`<option value="${l.id}" ${lieu === l.id ? 'selected' : ''}>${l.nom}</option>`)}
        </select>
      </form>
      ${liste.length ? html`
        <section class="carte carte--douce">
          <h2>À préparer</h2>
          <ul class="recap-insignes">${Object.entries(parInsigne).map(([k, n]) => html`<li><strong>${n} ×</strong> ${k}</li>`)}</ul>
        </section>
        <div class="tableau-conteneur">
          <table class="tableau">
            <thead><tr><th>Nom</th><th>Ville</th><th>Insigne à remettre</th><th></th></tr></thead>
            <tbody>${liste.map((e) => html`<tr>
              <td><a href="#/fiche/${e.id}"><strong>${e.nom}</strong> ${e.prenom}</a><br><small>${e.parcours.nom}</small></td>
              <td>${e.lieu.nom}</td>
              <td>${insigne(e.grade, e.parcours)} <strong>${e.grade.nom}</strong> <small>· ${e.grade.insigne}</small>
                ${e.inclus.length ? html`<br><small class="aide">Valide aussi : ${e.inclus.join(', ')}</small>` : ''}</td>
              <td><button class="bouton bouton--petit bouton--secondaire" data-remis="${e.id}">Remis</button></td>
            </tr>`)}</tbody>
          </table>
        </div>`
      : html`<section class="carte"><p>Aucun insigne à remettre pour le moment.</p></section>`}`,
    monter(root) {
      const f = root.querySelector('#f-lieu-insignes');
      f.addEventListener('change', () => { const v = lireFormulaire(f).lieu; location.hash = '#/animateur/insignes' + (v ? `?lieu=${v}` : ''); });
      const recharger = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
      root.querySelectorAll('[data-remis]').forEach((b) => b.addEventListener('click', async () => {
        try { await acquis.remettreListe([b.dataset.remis]); toast('Remise enregistrée.'); recharger(); } catch (e) { erreur(e); }
      }));
      root.querySelector('[data-tout-remis]')?.addEventListener('click', async () => {
        const ok = await confirmer({
          titre: 'Tout a été remis ?',
          message: `${pluriel(liste.length, 'grade sera enregistré', 'grades seront enregistrés')} comme remis aujourd’hui, puis la liste sera vidée.`,
          ok: 'Oui, tout a été remis',
        });
        if (!ok) return;
        try { const r = await acquis.remettreListe(liste.map((e) => e.id)); toast(`${pluriel(r.remis, 'remise enregistrée', 'remises enregistrées')}.`); recharger(); } catch (e) { erreur(e); }
      });
    },
  };
}
