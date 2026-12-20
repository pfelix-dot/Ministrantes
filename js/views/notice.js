// Servant ou servante de 15 ans et plus : à la première connexion (ou après avoir retiré son accord),
// la personne lit la notice et donne elle-même son accord, sans passer par un parent.
// Le serveur refuse toutes les autres routes tant que ce n'est pas fait.

import { consentement, demandes } from '../api/index.js';
import { html, erreur, lireFormulaire, toast, confirmer } from '../ui.js';

export async function vue({ user }) {
  if (!user.noticeRequise) location.hash = '#/moi';
  return {
    titre: 'Ton accord',
    html: html`
      <section class="carte carte--etroite">
        <h1>Avant de commencer</h1>
        <p>Tu as 15 ans ou plus : c’est <strong>toi</strong> qui décides si la paroisse peut suivre ta progression dans l’application.</p>
        <form id="f-notice" class="formulaire">
          <fieldset class="consentement">
            <legend>Ce que tu dois savoir</legend>
            <ul class="infos-rgpd">
              <li><strong>Ce qui est enregistré :</strong> nom, prénom, année de naissance, ville de service, grade et étapes validées (date et animateur). Pas de photo, d’e-mail, d’adresse ni de téléphone.</li>
              <li><strong>Qui le voit :</strong> toi, tes parents s’ils sont liés à ta fiche, et l’équipe d’animation de la paroisse. Rien n’est transmis à l’extérieur.</li>
              <li><strong>Combien de temps :</strong> jusqu’à un an après l’arrêt de ton service, puis suppression automatique.</li>
              <li><strong>Tes droits :</strong> recevoir une copie, demander la suppression ou retirer ton accord à tout moment, depuis l’application.</li>
            </ul>
            <p><a href="#/notice" data-action="notice">Lire la notice d’information complète</a> <small>(à rédiger avec le DPO)</small></p>
            <label class="case case--grande">
              <input type="checkbox" name="accord" required>
              <span>J’ai 15 ans ou plus et j’accepte que la paroisse enregistre ces informations pour suivre ma progression.</span>
            </label>
          </fieldset>
          <button class="bouton bouton--large" type="submit">J’accepte</button>
        </form>
        <details class="gerer">
          <summary>Je ne suis pas d’accord</summary>
          <p class="aide">Tu peux demander la suppression de ta fiche. Un administrateur la traite en moins d’un mois. Tu peux aussi en parler à ton animateur ou ton animatrice.</p>
          <button class="bouton bouton--danger" data-action="suppression">Demander la suppression de ma fiche</button>
        </details>
      </section>`,
    monter(root) {
      root.querySelector('#f-notice').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (lireFormulaire(e.target).accord !== 'on') return;
        try {
          await consentement.modifier(user.servantId, true);
          toast('Merci, ton accord est enregistré.');
          location.hash = '#/moi';
        } catch (err) { erreur(err); }
      });
      root.querySelector('[data-action="notice"]').addEventListener('click', (e) => {
        e.preventDefault();
        toast('La notice d’information sera rédigée avec le DPO du diocèse.');
      });
      root.querySelector('[data-action="suppression"]').addEventListener('click', async () => {
        const ok = await confirmer({ titre: 'Supprimer ta fiche ?', message: 'Toute ta progression sera effacée définitivement.', ok: 'Demander la suppression', danger: true });
        if (!ok) return;
        try {
          await demandes.creer(user.servantId, 'suppression');
          toast('Demande envoyée.');
        } catch (err) { erreur(err); }
      });
    },
  };
}
