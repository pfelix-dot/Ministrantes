// Servant ou servante de 15 ans et plus : à la première connexion (ou après avoir retiré son accord),
// la personne lit la notice et donne elle-même son accord, sans passer par un parent.
// Elle enregistre aussi son e-mail : obligatoire sans parent lié ou à 18 ans, facultatif sinon.
// Le serveur refuse toutes les autres routes tant que ce n'est pas fait.

import { consentement, compte, demandes } from '../api/index.js';
import { html, date, erreur, lireFormulaire, toast, confirmer } from '../ui.js';

// 18 ans et plus : même notice, plus le choix « mes parents voient encore ma fiche » (s'ils sont liés),
// à faire dans le mois ; sinon le compte est bloqué et les parents perdent l'accès.
function champEmail(user) {
  return html`<label>Ton adresse e-mail ${user.emailObligatoire ? '' : html`<small>(facultatif)</small>`}
      <input name="email" type="email" autocomplete="email" ${user.emailObligatoire ? 'required' : ''}>
    </label>
    <p class="aide">${user.emailObligatoire
      ? 'Obligatoire pour toi (aucun parent n’est lié à ta fiche, ou tu as 18 ans) : c’est le seul moyen de récupérer ton compte si tu oublies ton mot de passe.'
      : 'Facultatif : sans e-mail, en cas d’oubli du mot de passe, ce sont tes parents ou ton animateur qui le changent.'}</p>`;
}

/** Notice déjà acceptée, mais e-mail obligatoire pas encore saisi : seulement l'e-mail. */
function ecranEmail(user) {
  return {
    titre: 'Ton e-mail',
    html: html`
      <section class="carte carte--etroite">
        <h1>Ton adresse e-mail</h1>
        <p>Aucun parent n’est lié à ta fiche, ou tu as 18 ans : il te faut une adresse e-mail pour pouvoir récupérer ton compte toi-même.</p>
        <form id="f-email" class="formulaire">
          ${champEmail(user)}
          <p class="aide">Elle sert uniquement à te connecter et à récupérer ton mot de passe. Aucun autre message. L’équipe d’animation ne la voit pas.</p>
          <button class="bouton bouton--large" type="submit">Enregistrer</button>
        </form>
      </section>`,
    monter(root) {
      root.querySelector('#f-email').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await compte.email(lireFormulaire(e.target).email);
          toast('E-mail enregistré.');
          location.hash = '#/moi';
        } catch (err) { erreur(err); }
      });
    },
  };
}

export async function vue({ user }) {
  if (!user.noticeRequise && !user.emailRequis) location.hash = '#/moi';
  if (!user.noticeRequise) return ecranEmail(user);
  const maj = user.majorite;
  return {
    titre: 'Ton accord',
    html: html`
      <section class="carte carte--etroite">
        <h1>Avant de commencer</h1>
        ${maj
          ? html`<p>Tu as 18 ans : tu es majeur·e. C’est <strong>toi seul·e</strong> qui décides si la paroisse peut suivre ta progression, et si tes parents peuvent encore voir ta fiche.</p>
            ${maj.echeance ? html`<p class="encadre encadre--attention">À faire avant le <strong>${date(maj.echeance)}</strong> : sans réponse, ton compte sera bloqué et tes parents ne verront plus ta fiche, jusqu’au déblocage par un administrateur.</p>` : ''}`
          : html`<p>Tu as 15 ans ou plus : c’est <strong>toi</strong> qui décides si la paroisse peut suivre ta progression dans l’application.</p>`}
        <form id="f-notice" class="formulaire">
          <fieldset class="consentement">
            <legend>Ce que tu dois savoir</legend>
            <ul class="infos-rgpd">
              <li><strong>Ce qui est enregistré :</strong> nom, prénom, année de naissance, ville de service, grade et étapes validées (date et animateur). Pas de photo, d’adresse ni de téléphone.</li>
              <li><strong>Ton e-mail</strong> (${user.emailObligatoire ? 'obligatoire pour toi' : 'facultatif'}) : c’est toi qui le saisis. Il sert uniquement à te connecter et à récupérer ton mot de passe. Aucun autre message ne t’est envoyé, l’équipe d’animation ne le voit pas, et tu peux le modifier à tout moment.</li>
              <li><strong>Qui le voit :</strong> toi, tes parents s’ils sont liés à ta fiche, et l’équipe d’animation de la paroisse. Rien n’est transmis à l’extérieur.</li>
              <li><strong>Combien de temps :</strong> jusqu’à un an après l’arrêt de ton service, puis suppression automatique.</li>
              <li><strong>Tes droits :</strong> recevoir une copie, demander la suppression ou retirer ton accord à tout moment, depuis l’application.</li>
            </ul>
            <p><a href="#/notice" data-action="notice">Lire la notice d’information complète</a> <small>(à rédiger avec le DPO)</small></p>
            <label class="case case--grande">
              <input type="checkbox" name="accord" required>
              <span>J’ai ${maj ? '18' : '15'} ans ou plus et j’accepte que la paroisse enregistre ces informations pour suivre ma progression.</span>
            </label>
          </fieldset>
          ${maj?.parents ? html`<fieldset class="consentement">
            <legend>Tes parents</legend>
            <p>${maj.parents > 1 ? 'Tes parents ont' : 'Un de tes parents a'} un compte lié à ta fiche. Peuvent-ils encore la voir ?</p>
            <label class="case"><input type="radio" name="parents" value="oui" required> <span>Oui, mes parents peuvent continuer à voir ma fiche</span></label>
            <label class="case"><input type="radio" name="parents" value="non" required> <span>Non, ma fiche n’est plus visible par mes parents</span></label>
            <p class="aide">Tu pourras changer d’avis plus tard depuis ta fiche.</p>
          </fieldset>` : ''}
          ${champEmail(user)}
          <button class="bouton bouton--large" type="submit">J’accepte</button>
        </form>
        <details class="gerer">
          <summary>Je ne suis pas d’accord</summary>
          <p class="aide">Tu peux demander la suppression de ta fiche. Un administrateur la traite en moins d’un mois. Tu peux aussi en parler à ton animateur ou ton animatrice.</p>
          <button class="bouton bouton--danger" data-action="suppression">Demander la suppression de ma fiche</button>
        </details>
      </section>`,
    monter(root, { rendre }) {
      root.querySelector('#f-notice').addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = lireFormulaire(e.target);
        if (d.accord !== 'on') return;
        try {
          if (maj) await consentement.choixMajorite(user.servantId, d.parents === 'oui');
          else await consentement.modifier(user.servantId, true);
        } catch (err) { return erreur(err); }
        // L'e-mail n'est enregistré qu'une fois la notice acceptée.
        try {
          if (d.email?.trim()) await compte.email(d.email);
          toast('Merci, ton accord est enregistré.');
          location.hash = '#/moi';
        } catch (err) {
          erreur(err);
          await rendre(); // accord enregistré, e-mail refusé : l'écran de l'e-mail s'affiche
        }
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
