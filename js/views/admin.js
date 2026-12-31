import { admin, demandes as apiDemandes } from '../api/index.js';
import { REFERENTIEL, CATEGORIES } from '../data/referentiel.js';
import { LIEUX } from '../data/lieux.js';
import { html, date, insigne, erreur, lireFormulaire, toast, telechargerJson, confirmer } from '../ui.js';

const LIBELLES_JOURNAL = {
  connexion: 'Connexion', echec_connexion: 'Échec de connexion', deconnexion: 'Déconnexion',
  validation_acquis: 'Validation d’une compétence', annulation_acquis: 'Annulation d’une validation', remise_grade: 'Remise de grade',
  creation_fiche: 'Création de fiche', modification_fiche: 'Modification de fiche', arret_service: 'Arrêt du service', reprise_service: 'Reprise du service', creation_invitation: 'Code d’invitation parent',
  creation_compte_parent: 'Création compte parent', creation_compte_servant: 'Création compte enfant',
  consentement_donne: 'Autorisation parentale donnée', consentement_retire: 'Autorisation parentale retirée',
  notice_acceptee: 'Accord personnel donné (15 ans et plus)', notice_retiree: 'Accord personnel retiré (15 ans et plus)',
  demande_export: 'Demande de copie', demande_suppression: 'Demande de suppression', export: 'Export de fiche',
  suppression: 'Suppression de fiche', purge_conservation: 'Suppression (fin de conservation)',
  invitation_animateur: 'Invitation animateur', activation_compte: 'Activation de compte (animateur)', totp_configure: 'Double authentification configurée',
  demande_reinitialisation: 'Mot de passe oublié (demande)', reinitialisation_mdp: 'Réinitialisation du mot de passe', changement_mdp: 'Changement de mot de passe',
  modification_compte: 'Modification de compte parent', echec_code_invitation: 'Code d’invitation incorrect',
  avis_parent_compte: 'Avis du parent recueilli (ancien circuit)', demande_compte_servant: 'Demande de compte par le parent',
  attestation_age: 'Attestation d’âge', attestation_ages_permise: 'Servant-animateur : peut attester les âges', attestation_ages_retiree: 'Servant-animateur : ne peut plus attester les âges',
  email_enregistre: 'E-mail enregistré (compte servant)', email_supprime: 'E-mail supprimé (compte servant)', choix_majorite: 'Choix à 18 ans (notice, accès des parents)', deblocage_majeur: 'Déblocage d’un compte majeur',
  accord_droits_animateur: 'Accord du parent : droits d’animateur', retrait_accord_droits_animateur: 'Retrait de l’accord : droits d’animateur',
  telephones_visibles: 'Téléphones des parents visibles', telephones_masques: 'Téléphones des parents masqués', droits_animateur_donnes: 'Droits d’animateur donnés', droits_animateur_retires: 'Droits d’animateur retirés', desactivation_compte: 'Désactivation de compte', reactivation_compte: 'Réactivation de compte',
};

// ---------------------------------------------------------------- tableau de bord

export async function tableauDeBord() {
  const s = await admin.stats();
  const tuile = (n, libelle, href, alerte) => html`<a class="tuile ${alerte && n ? 'tuile--alerte' : ''}" href="${href}"><strong>${n}</strong><span>${libelle}</span></a>`;
  return {
    titre: 'Administration',
    html: html`
      <h1>Administration</h1>
      <div class="tuiles">
        ${tuile(s.servants, 'servants et servantes en activité', '#/animateur')}
        ${tuile(s.sansConsentement, 'fiches sans autorisation parentale', '#/animateur', true)}
        ${tuile(s.demandes, 'demandes RGPD à traiter', '#/admin/demandes', true)}
        ${tuile(s.aPurger, 'fiches à supprimer (arrêt depuis plus d’un an)', '#/admin/conservation', true)}
        ${tuile(s.arretes, 'fiches arrêtées (conservées 1 an)', '#/admin/conservation')}
        ${tuile(s.equipe, 'comptes équipe actifs', '#/admin/comptes')}
      </div>
      <section class="carte">
        <h2>Rappels</h2>
        <ul>
          <li>Au moins 2 administrateurs actifs, double authentification obligatoire pour l’équipe.</li>
          <li>Demandes d’accès ou de suppression : réponse sous 1 mois.</li>
          <li>Fiches supprimées automatiquement 1 an après l’arrêt du service.</li>
          <li>Journal des actions sensibles conservé entre 6 mois et 1 an.</li>
        </ul>
      </section>`,
  };
}

// ---------------------------------------------------------------- comptes équipe

export async function comptes() {
  const [liste, comptesServants] = await Promise.all([admin.comptes(), admin.comptesServants()]);
  return {
    titre: 'Équipe',
    html: html`
      <h1>Comptes de l’équipe</h1>
      <div class="tableau-conteneur">
        <table class="tableau">
          <thead><tr><th>Nom</th><th>Identifiant</th><th>Rôle</th><th>Double auth.</th><th>Statut</th><th></th></tr></thead>
          <tbody>${liste.map((u) => html`<tr class="${u.actif ? '' : 'ligne--arretee'}">
            <td>${u.nomAffiche}</td><td>${u.identifiant}</td>
            <td>${u.role === 'admin' ? 'Admin' : 'Animateur·rice'}</td>
            <td>${u.totp ? html`<span class="pastille pastille--ok">Activée</span>` : html`<span class="pastille pastille--attente">À configurer</span>`}</td>
            <td>${!u.actif ? 'Désactivé' : u.invitationEnvoyee ? html`Invité le ${date(u.invitationEnvoyee)}${u.lienActivation ? html`<br><small><a href="${u.lienActivation}">(esquisse) lien d’activation</a></small>` : ''}` : 'Actif'}</td>
            <td><button class="bouton bouton--petit bouton--secondaire" data-basculer="${u.id}">${u.actif ? 'Désactiver' : 'Réactiver'}</button></td>
          </tr>`)}</tbody>
        </table>
      </div>

      <section class="carte">
        <h2>Servants et servantes avec droits d’animateur</h2>
        <p class="aide">Un servant à partir du grade de <strong>Thuriféraire</strong>, ou une servante à partir du grade de <strong>Capeline d’honneur</strong>, peut recevoir les droits d’animateur sur son compte servant (il suffit que toutes les étapes du grade soient validées, sans attendre la remise de l’insigne).
          Il ou elle garde sa fiche en lecture (« Ma progression ») et peut faire progresser <strong>les autres</strong>,
          jamais valider ses propres étapes (il ou elle peut seulement se remettre son insigne lors de la cérémonie). La double authentification devient obligatoire et la personne doit se reconnecter.
          <strong>Avant 18 ans, l’accord du parent est nécessaire</strong> : le parent le donne depuis la fiche de son enfant (ou l’équipe le note s’il n’a pas de compte).
          Les téléphones des parents ne lui sont visibles que si vous le permettez (enfants confiés à un servant-animateur sans animateur adulte).
          De même, il ou elle ne peut attester un âge (année des 15 ou des 18 ans) que si vous le permettez.
          Pour créer un compte servant, utilisez « Créer un identifiant enfant » sur sa fiche.</p>
        <div class="tableau-conteneur">
          <table class="tableau">
            <thead><tr><th>Identifiant</th><th>Servant·e</th><th>Grade</th><th>Accord du parent</th><th>Droits d’animateur</th><th></th><th>Téléphones des parents</th><th>Attester les âges</th></tr></thead>
            <tbody>${comptesServants.length ? comptesServants.map((c) => html`<tr>
              <td><code>${c.identifiant}</code></td><td><a href="#/fiche/${c.servantId}">${c.servant}</a></td><td>${c.grade}</td>
              <td>${c.accordParent === 'inutile' ? html`<small>Majeur·e</small>` : c.accordParent === 'donne' ? html`<span class="pastille pastille--ok">Donné</span>` : html`<span class="pastille pastille--attente">À recueillir</span>`}</td>
              <td>${c.droitsAnimateur ? html`<span class="pastille pastille--ok">Oui</span>` : html`<span class="pastille pastille--arret">Non</span>`}</td>
              <td>${c.droitsAnimateur || (c.eligible && c.accordParent !== 'manquant')
                ? html`<button class="bouton bouton--petit ${c.droitsAnimateur ? 'bouton--secondaire' : ''}" data-droits="${c.id}" data-actif="${c.droitsAnimateur ? '' : '1'}">
                ${c.droitsAnimateur ? 'Retirer les droits' : 'Donner les droits'}</button>`
                : c.eligible
                  ? html`<span class="aide">Accord du parent à recueillir (fiche de l’enfant)</span>`
                  : html`<span class="aide">Étapes de ${c.gradeMin ?? '—'} à valider d’abord</span>`}</td>
              <td>${c.droitsAnimateur
                ? html`<button class="bouton bouton--petit bouton--secondaire" data-telephones="${c.id}" data-actif="${c.voirTelephones ? '' : '1'}">${c.voirTelephones ? 'Masquer' : 'Rendre visibles'}</button>`
                : html`<small>—</small>`}</td>
              <td>${c.droitsAnimateur
                ? html`<button class="bouton bouton--petit bouton--secondaire" data-ages="${c.id}" data-actif="${c.attesterAges ? '' : '1'}">${c.attesterAges ? 'Retirer' : 'Permettre'}</button>`
                : html`<small>—</small>`}</td>
            </tr>`) : html`<tr><td colspan="8">Aucun compte servant.</td></tr>`}</tbody>
          </table>
        </div>
      </section>

      <section class="carte carte--etroite">
        <h2>Inviter un animateur ou une animatrice (adulte)</h2>
        <form id="f-inviter" class="formulaire">
          <label>Nom affiché <input name="nom" required placeholder="ex. Claire D."></label>
          <label>E-mail <input name="email" type="email" required></label>
          <p class="aide">Un lien d’activation (valable 7 jours) est envoyé par e-mail : la personne y choisit son mot de passe (12 caractères min.) et configure la double authentification.</p>
          <button class="bouton" type="submit">Envoyer l’invitation</button>
        </form>
      </section>`,
    monter(root, { rendre }) {
      root.querySelector('#f-inviter').addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = lireFormulaire(e.target);
        try { await admin.inviterAnimateur(d.email, d.nom); toast('Invitation envoyée (simulation : le lien est affiché dans le tableau).'); rendre(); } catch (err) { erreur(err); }
      });
      root.querySelectorAll('[data-telephones]').forEach((b) => b.addEventListener('click', async () => {
        const actif = !!b.dataset.actif;
        const ok = await confirmer(actif
          ? { titre: 'Rendre visibles les téléphones des parents ?', message: 'Ce compte servant pourra voir le nom et le téléphone des parents sur les fiches des autres enfants, pour les prévenir en cas de besoin.', ok: 'Rendre visibles' }
          : { titre: 'Masquer les téléphones des parents ?', ok: 'Masquer' });
        if (!ok) return;
        try { await admin.voirTelephones(b.dataset.telephones, actif); rendre(); } catch (err) { erreur(err); }
      }));
      root.querySelectorAll('[data-ages]').forEach((b) => b.addEventListener('click', async () => {
        const actif = !!b.dataset.actif;
        const ok = await confirmer(actif
          ? { titre: 'Permettre d’attester les âges ?', message: 'Ce compte servant pourra confirmer qu’un jeune a eu ses 15 ou ses 18 ans pendant l’année ambiguë (après avoir vérifié avec lui et son parent). Chaque attestation est tracée au journal.', ok: 'Permettre' }
          : { titre: 'Retirer cette permission ?', ok: 'Retirer' });
        if (!ok) return;
        try { await admin.attesterAges(b.dataset.ages, actif); rendre(); } catch (err) { erreur(err); }
      }));
      root.querySelectorAll('[data-basculer]').forEach((b) => b.addEventListener('click', async () => {
        try { await admin.basculerCompte(b.dataset.basculer); rendre(); } catch (err) { erreur(err); }
      }));
      root.querySelectorAll('[data-droits]').forEach((b) => b.addEventListener('click', async () => {
        const actif = !!b.dataset.actif;
        const ok = await confirmer(actif
          ? { titre: 'Donner les droits d’animateur ?', message: 'Ce compte pourra valider les étapes et remettre les grades des autres servants et servantes (jamais valider ses propres étapes). La double authentification sera exigée.', ok: 'Donner les droits' }
          : { titre: 'Retirer les droits d’animateur ?', message: 'Le compte redevient un simple compte servant.', ok: 'Retirer', danger: true });
        if (!ok) return;
        try { await admin.droitsAnimateur(b.dataset.droits, actif); toast(actif ? 'Droits donnés.' : 'Droits retirés.'); rendre(); } catch (err) { erreur(err); }
      }));
    },
  };
}

// ---------------------------------------------------------------- référentiels

export async function referentiels({ query }) {
  const pid = query.get('parcours') ?? REFERENTIEL.parcours[0].id;
  const p = REFERENTIEL.parcours.find((x) => x.id === pid) ?? REFERENTIEL.parcours[0];
  const roles = [...new Set(REFERENTIEL.parcours.flatMap((x) => x.grades.flatMap((g) => g.competences.filter((c) => c.role).map((c) => `${c.role}`))))];
  const distinctions = REFERENTIEL.distinctions.filter((d) => d.parcours === p.id);
  return {
    titre: 'Référentiels',
    html: html`
      <h1>Référentiels</h1>
      <p class="aide">Issus des carnets de progression de la paroisse. Dans l’esquisse, ils sont en lecture seule ; l’admin pourra ensuite ajouter, renommer ou réordonner grades et compétences.</p>
      <div class="onglets">${REFERENTIEL.parcours.map((x) => html`<a href="#/admin/referentiels?parcours=${x.id}" class="${x.id === p.id ? 'actif' : ''}">${x.nom}</a>`)}</div>
      <section class="carte">
        <h2>Grades — ${p.nom}</h2>
        <p>Insigne : ${p.insigne}. Le premier grade est ${p.grades[0].nom}.</p>
        ${[...p.grades, ...distinctions].map((g, i) => html`<details class="ref-grade" ${i === 0 ? 'open' : ''}>
          <summary>${g.couleur ? insigne(g, p) : ''} <strong>${g.rang ? g.rang + '. ' : ''}${g.nom}</strong> <small>${g.insigne} · ${g.competences.length} compétences</small></summary>
          <table class="tableau tableau--compact">
            <thead><tr><th>Code</th><th>Compétence</th><th>Catégorie</th><th>Rôle liturgique</th></tr></thead>
            <tbody>${g.competences.map((c) => html`<tr><td><code>${c.id}</code></td><td>${c.libelle}</td><td>${CATEGORIES[c.categorie].icone} ${CATEGORIES[c.categorie].nom}</td><td>${c.role ?? ''}</td></tr>`)}</tbody>
          </table>
        </details>`)}
      </section>
      <section class="carte">
        <h2>Villes de service</h2>
        <p>${LIEUX.map((l) => html`<span class="puce-role puce-lieu">${l.nom}</span> `)}</p>
      </section>
      <section class="carte">
        <h2>Rôles liturgiques</h2>
        <p>Débloqués automatiquement quand la compétence « Faire fonction de… » correspondante est validée.</p>
        <p>${roles.map((r) => html`<span class="puce-role">${r}</span> `)}</p>
      </section>`,
  };
}

// ---------------------------------------------------------------- demandes RGPD

export async function demandes() {
  const liste = await apiDemandes.lister();
  return {
    titre: 'Demandes RGPD',
    html: html`
      <h1>Demandes d’accès et de suppression</h1>
      <div class="tableau-conteneur">
        <table class="tableau">
          <thead><tr><th>Reçue le</th><th>Type</th><th>Fiche</th><th>Demandeur</th><th>Échéance</th><th></th></tr></thead>
          <tbody>${liste.length ? liste.map((d) => html`<tr>
            <td>${date(d.date)}</td>
            <td>${d.type === 'export' ? 'Copie des données' : 'Suppression'}</td>
            <td>${d.servant}</td><td>${d.demandeur}</td>
            <td>${d.statut === 'en_attente' ? date(d.echeance) : html`<small>Traitée le ${date(d.traiteLe)}</small>`}</td>
            <td>${d.statut === 'en_attente'
              ? d.type === 'export'
                ? html`<button class="bouton bouton--petit" data-export="${d.servantId}" data-demande="${d.id}">Exporter (JSON)</button>`
                : html`<button class="bouton bouton--petit bouton--danger" data-supprimer="${d.servantId}" data-demande="${d.id}">Supprimer la fiche</button>`
              : ''}</td>
          </tr>`) : html`<tr><td colspan="6">Aucune demande.</td></tr>`}</tbody>
        </table>
      </div>
      <p class="aide">L’export est à transmettre au demandeur (parent, ou l’intéressé·e à partir de 15 ans) par un canal sûr. Il ne doit jamais être déposé dans le dépôt Git.</p>`,
    monter(root, { rendre }) {
      root.querySelectorAll('[data-export]').forEach((b) => b.addEventListener('click', async () => {
        try {
          const data = await admin.exporterFiche(b.dataset.export, b.dataset.demande);
          telechargerJson(`export-fiche-${b.dataset.export}.json`, data);
          rendre();
        } catch (err) { erreur(err); }
      }));
      root.querySelectorAll('[data-supprimer]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmer({ titre: 'Supprimer définitivement la fiche ?', message: 'Ses étapes validées, les liens avec les parents et le compte enfant seront aussi supprimés.', ok: 'Supprimer', danger: true }))) return;
        try { await admin.supprimerFiche(b.dataset.supprimer, b.dataset.demande); toast('Fiche supprimée.'); rendre(); } catch (err) { erreur(err); }
      }));
    },
  };
}

// ---------------------------------------------------------------- conservation

export async function conservation() {
  const liste = await admin.conservation();
  return {
    titre: 'Conservation',
    html: html`
      <h1>Durée de conservation</h1>
      <p>Les fiches sont supprimées un an après l’arrêt du service. En production, cette purge sera automatique (tâche planifiée côté serveur) ; cet écran permet de la contrôler.</p>
      <div class="tableau-conteneur">
        <table class="tableau">
          <thead><tr><th>Fiche</th><th>Arrêt le</th><th>Suppression prévue le</th><th></th></tr></thead>
          <tbody>${liste.length ? liste.map((s) => html`<tr>
            <td><a href="#/fiche/${s.id}">${s.prenom} ${s.nom}</a></td><td>${date(s.dateArret)}</td>
            <td>${s.echue ? html`<span class="pastille pastille--alerte">Date dépassée (${date(s.suppressionLe)})</span>` : date(s.suppressionLe)}</td>
            <td>${s.echue ? html`<button class="bouton bouton--petit bouton--danger" data-purger="${s.id}">Supprimer maintenant</button>` : ''}</td>
          </tr>`) : html`<tr><td colspan="4">Aucune fiche arrêtée.</td></tr>`}</tbody>
        </table>
      </div>`,
    monter(root, { rendre }) {
      root.querySelectorAll('[data-purger]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmer({ titre: 'Supprimer définitivement cette fiche ?', message: 'L’arrêt du service date de plus d’un an : la fiche doit être supprimée.', ok: 'Supprimer', danger: true }))) return;
        try { await admin.supprimerFiche(b.dataset.purger, null, 'conservation'); toast('Fiche supprimée.'); rendre(); } catch (err) { erreur(err); }
      }));
    },
  };
}

// ---------------------------------------------------------------- journal

export async function journal({ query }) {
  const action = query.get('action') ?? '';
  const lignes = await admin.journal(action);
  return {
    titre: 'Journal',
    html: html`
      <h1>Journal des actions sensibles</h1>
      <form class="filtres" id="f-journal">
        <select name="action">
          <option value="">Toutes les actions</option>
          ${Object.entries(LIBELLES_JOURNAL).map(([k, v]) => html`<option value="${k}" ${k === action ? 'selected' : ''}>${v}</option>`)}
        </select>
      </form>
      <div class="tableau-conteneur">
        <table class="tableau tableau--compact">
          <thead><tr><th>Date</th><th>Auteur</th><th>Action</th><th>Cible</th></tr></thead>
          <tbody>${lignes.map((j) => html`<tr><td>${date(j.date)}</td><td>${j.auteur}</td><td>${LIBELLES_JOURNAL[j.action] ?? j.action}</td><td><code>${j.cible}</code></td></tr>`)}</tbody>
        </table>
      </div>
      <p class="aide">Conservé 6 mois à 1 an, puis purgé automatiquement. Les cibles sont des identifiants techniques (pas de nom en clair).</p>`,
    monter(root) {
      root.querySelector('#f-journal').addEventListener('change', (e) => {
        location.hash = '#/admin/journal' + (e.target.value ? '?action=' + e.target.value : '');
      });
    },
  };
}
