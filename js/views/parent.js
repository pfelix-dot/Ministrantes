import { servants, demandes } from '../api/index.js';
import { html, date, progression, icone, pluriel, accordValable } from '../ui.js';

const STATUT = { en_attente: 'En cours', traitee: 'Traitée' };

function carteEnfant(e) {
  // Enfant majeur·e qui n'a pas fait son choix dans le mois : fiche bloquée, seul le prénom reste visible.
  if (e.bloque) return html`<section class="carte enfant">
    <h2>${e.prenom}</h2>
    <p class="encadre encadre--alerte"><strong>Fiche bloquée.</strong> ${e.prenom} a 18 ans et n’a pas encore accepté la notice
      ni choisi si vous pouvez voir sa fiche. Parlez-lui-en, puis demandez le déblocage à un administrateur de la paroisse.</p>
  </section>`;
  const accord = accordValable(e.consentement);
  return html`<a class="carte carte--lien enfant" href="#/fiche/${e.id}">
    <div class="enfant__haut">
      <span class="insigne insigne--moyen insigne--${e.grade.couleur}"></span>
      <div>
        <h2>${e.prenom}</h2>
        <p class="enfant__grade">${e.grade.id ? e.grade.nom : 'Premier grade en préparation'}</p>
        <p class="aide">${e.parcours.nom} · ${e.lieu.nom}${e.enService ? '' : ' · ne sert plus'}</p>
      </div>
      ${icone('fleche', 'enfant__fleche')}
    </div>
    ${!accord && e.majeur
      ? html`<p class="encadre encadre--attention">${e.prenom} a 18 ans : c’est à lui ou à elle d’accepter la notice et de choisir si vous voyez encore sa fiche.</p>`
      : !accord
      ? html`<p class="encadre encadre--attention"><strong>Action requise :</strong> votre autorisation est nécessaire pour suivre ${e.prenom}.</p>`
      : e.prochain
        ? html`<div class="enfant__objectif">
            <p>Prochain objectif : <strong>${e.prochain.nom}</strong></p>
            ${progression(e.prochain.faits, e.prochain.total)}
            <p class="aide">${e.prochain.total - e.prochain.faits > 0 ? `Encore ${pluriel(e.prochain.total - e.prochain.faits, 'étape', 'étapes')}` : 'Tout est validé, le grade arrive bientôt !'}</p>
          </div>`
        : html`<p>Parcours terminé ✓</p>`}
    ${accord && e.derniereReussite ? html`<p class="enfant__reussite">${icone('etoile')} <span>Dernière réussite : ${e.derniereReussite.libelle} <small>(${date(e.derniereReussite.date)})</small></span></p>` : ''}
  </a>`;
}

export async function vue() {
  const [enfants, mesDemandes] = await Promise.all([servants.mesFiches(), demandes.lister().catch(() => [])]);
  return {
    titre: 'Mes enfants',
    html: html`
      <h1>Bonjour !</h1>
      <p class="intro">Suivez ici la progression de ${enfants.length > 1 ? 'vos enfants' : 'votre enfant'} au service de l’autel.</p>
      ${enfants.length
        ? html`<div class="cartes">${enfants.map(carteEnfant)}</div>`
        : html`<section class="carte carte--douce"><p>Aucun enfant n’est encore lié à votre compte.</p></section>`}

      <a class="carte carte--lien carte--ajout" href="#/invitation">
        ${icone('plus')}
        <span><strong>Ajouter un enfant</strong><br><small>Avec le code papier remis par l’animateur ou l’animatrice</small></span>
      </a>

      ${mesDemandes.length
        ? html`<section class="carte">
            <h2>Mes demandes</h2>
            <ul class="reussites">${mesDemandes.map((d) => html`<li>
              <span>${d.type === 'export' ? 'Copie des données' : 'Suppression de la fiche'} — ${d.servant}</span>
              <small>${date(d.date)} · ${STATUT[d.statut]}</small>
            </li>`)}</ul>
          </section>`
        : ''}`,
  };
}
