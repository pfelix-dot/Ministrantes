// Parcours parent : code d'invitation papier → création du compte → autorisation parentale.

import { invitations } from '../api/index.js';
import { html, date, erreur, lireFormulaire, toast } from '../ui.js';

export async function vue({ user, query }) {
  const connecte = user?.role === 'parent';
  return {
    titre: 'Code d’invitation',
    html: html`
      <section class="carte carte--etroite">
        <h1>${connecte ? 'Ajouter un enfant' : 'Créer mon compte parent'}</h1>
        <ol class="etapes" id="etapes">
          <li class="actif">Code</li><li>${connecte ? 'Autorisation' : 'Compte & autorisation'}</li>
        </ol>

        <form id="f-code" class="formulaire">
          <p>Saisissez le code remis sur papier par l’animateur ou l’animatrice (valable 14 jours, utilisable une seule fois).</p>
          <label>Code d’invitation
            <input name="code" class="champ-code" required placeholder="XXXX-XXXX" autocapitalize="characters" value="${query.get('code') ?? ''}">
          </label>
          <button class="bouton bouton--large" type="submit">Continuer</button>
          <p class="aide">Démo : essayez <code>DEMO-2026</code>.</p>
        </form>

        <form id="f-compte" class="formulaire" hidden>
          <p class="encadre" id="enfant"></p>
          ${connecte
            ? ''
            : html`<label>Votre e-mail
                <input name="email" type="email" required autocomplete="email">
              </label>
              <label>Choisissez un mot de passe <small>(14 caractères minimum, une phrase facile à retenir convient très bien)</small>
                <input name="motDePasse" type="password" minlength="14" required autocomplete="new-password">
              </label>`}
          <fieldset class="consentement">
            <legend>Autorisation parentale</legend>
            <ul class="infos-rgpd">
              <li><strong>Ce qui est enregistré :</strong> nom, prénom, année de naissance, grade et étapes validées (date et animateur). Pas de photo, d’adresse ni de téléphone.</li>
              <li><strong>Qui le voit :</strong> vous, votre enfant et l’équipe d’animation de la paroisse. Rien n’est transmis à l’extérieur.</li>
              <li><strong>Combien de temps :</strong> jusqu’à un an après l’arrêt du service, puis suppression automatique.</li>
              <li><strong>Vos droits :</strong> copie, suppression ou retrait de l’autorisation à tout moment, depuis l’application.</li>
            </ul>
            <p><a href="#/connexion" data-action="notice">Lire la notice d’information complète</a> <small>(à rédiger avec le DPO)</small></p>
            <label class="case case--grande">
              <input type="checkbox" name="consentement" required>
              <span>J’autorise la paroisse à enregistrer ces informations pour suivre la progression de mon enfant.
                Je suis titulaire de l’autorité parentale.</span>
            </label>
          </fieldset>
          <button class="bouton bouton--large" type="submit">${connecte ? 'Valider l’autorisation' : 'Créer mon compte'}</button>
        </form>
      </section>`,
    monter(root) {
      const fCode = root.querySelector('#f-code');
      const fCompte = root.querySelector('#f-compte');
      let code;
      fCode.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          code = lireFormulaire(fCode).code;
          const r = await invitations.verifier(code);
          root.querySelector('#enfant').textContent = `Fiche concernée : ${r.prenom} ${r.initiale} — code valable jusqu’au ${date(r.expireLe)}.`;
          fCode.hidden = true;
          fCompte.hidden = false;
          root.querySelectorAll('#etapes li').forEach((li, i) => li.classList.toggle('actif', i === 1));
        } catch (err) { erreur(err); }
      });
      fCompte.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = lireFormulaire(fCompte);
        try {
          await invitations.utiliser({ code, email: d.email, motDePasse: d.motDePasse, consentement: d.consentement === 'on' });
          toast('Autorisation enregistrée. Merci !');
          location.hash = '#/parent';
        } catch (err) { erreur(err); }
      });
      root.querySelector('[data-action="notice"]').addEventListener('click', (e) => {
        e.preventDefault();
        toast('La notice d’information sera rédigée avec le DPO du diocèse.');
      });
    },
  };
}
