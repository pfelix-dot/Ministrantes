// Comptes : mot de passe oublié, lien de réinitialisation, activation d'un animateur,
// « Mon compte » (parent, servant) et la fenêtre bloquante du mot de passe provisoire.

import { auth, compte, activation, MODE_ESQUISSE } from '../api/index.js';
import { html, erreur, lireFormulaire, toast } from '../ui.js';

/** Esquisse : les e-mails ne partent pas, on montre le lien qui aurait été envoyé. */
function envoisDemo(envois) {
  if (!MODE_ESQUISSE || !envois?.length) return '';
  return html`<div class="papier">
    <p class="papier__titre">Esquisse : e-mail simulé</p>
    <ul>${envois.map((e) => html`<li>À ${e.a} : <a href="${e.lien}">ouvrir le lien reçu</a></li>`)}</ul>
  </div>`;
}

// ---------------------------------------------------------------- mot de passe oublié

export async function oubli() {
  return {
    titre: 'Mot de passe oublié',
    html: html`
      <section class="carte carte--etroite">
        <h1>Mot de passe oublié</h1>
        <form id="f-oubli" class="formulaire">
          <label>E-mail ou identifiant (servants, servantes : serv-0000, ou ton e-mail à partir de 15 ans)
            <input name="identifiant" required autocapitalize="none" autocomplete="username" placeholder="prenom@exemple.fr ou serv-0000">
          </label>
          <button class="bouton bouton--large" type="submit">Recevoir un lien</button>
        </form>
        <ul class="aide">
          <li><strong>Parents et équipe :</strong> le lien arrive sur votre e-mail.</li>
          <li><strong>Servants et servantes :</strong> le lien arrive sur ton e-mail si tu en as enregistré un (à partir de 15 ans ; obligatoire sans parent lié ou à 18 ans),
            sinon sur l’e-mail de tes parents. Sans e-mail, demande à ton animateur ou ton animatrice.</li>
        </ul>
        <div id="resultat"></div>
        <p><a href="#/connexion">← Retour à la connexion</a></p>
      </section>`,
    monter(root) {
      root.querySelector('#f-oubli').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await auth.oubli(lireFormulaire(e.target).identifiant);
          root.querySelector('#resultat').innerHTML = html`<p class="encadre">${r.message}</p>${envoisDemo(r.envois)}`.toString();
        } catch (err) { erreur(err); }
      });
    },
  };
}

// ---------------------------------------------------------------- lien reçu par e-mail

export async function reinitialiser({ query }) {
  const jeton = query.get('jeton') ?? '';
  let info;
  try { info = await auth.verifierLien(jeton); } catch (e) {
    return { titre: 'Lien expiré', html: html`<section class="carte carte--etroite"><h1>Lien expiré</h1><p>${e.message}</p><p><a href="#/oubli">Refaire une demande</a></p></section>` };
  }
  return {
    titre: 'Nouveau mot de passe',
    html: html`
      <section class="carte carte--etroite">
        <h1>Nouveau mot de passe</h1>
        <p>Compte : <strong>${info.identifiant}</strong>${info.prenom ? html` (${info.prenom})` : ''}</p>
        ${info.provisoire ? html`<p class="encadre">Vous choisissez un mot de passe <strong>provisoire</strong> pour ${info.prenom} :
          à sa prochaine connexion, ${info.prenom} devra le remplacer par un mot de passe à lui ou à elle.</p>` : ''}
        <form id="f-reinit" class="formulaire">
          <label>Nouveau mot de passe <small>(${info.min} caractères minimum)</small>
            <input name="motDePasse" type="password" minlength="${info.min}" required autocomplete="new-password">
          </label>
          <button class="bouton bouton--large" type="submit">Enregistrer</button>
        </form>
      </section>`,
    monter(root) {
      root.querySelector('#f-reinit').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await auth.reinitialiser(jeton, lireFormulaire(e.target).motDePasse);
          toast(info.provisoire ? `Mot de passe provisoire enregistré : transmettez-le à ${info.prenom}.` : 'Mot de passe changé. Vous pouvez vous connecter.');
          location.hash = '#/connexion';
        } catch (err) { erreur(err); }
      });
    },
  };
}

// ---------------------------------------------------------------- activation d'un compte animateur

export async function activer({ query }) {
  const jeton = query.get('jeton') ?? '';
  let info;
  try { info = await activation.verifier(jeton); } catch (e) {
    return { titre: 'Activation', html: html`<section class="carte carte--etroite"><h1>Lien d’activation</h1><p>${e.message}</p></section>` };
  }
  return {
    titre: 'Activer mon compte',
    html: html`
      <section class="carte carte--etroite">
        <h1>Activer mon compte</h1>
        <p>Bienvenue <strong>${info.nomAffiche}</strong> ! Votre identifiant : <strong>${info.identifiant}</strong>.</p>
        <ol class="etapes" id="etapes"><li class="actif">Mot de passe</li><li>Double authentification</li></ol>
        <form id="f-activation" class="formulaire">
          <div data-etape="1">
            <label>Choisissez un mot de passe <small>(12 caractères minimum)</small>
              <input name="motDePasse" type="password" minlength="12" required autocomplete="new-password">
            </label>
            <label>Retapez-le
              <input name="confirmation" type="password" minlength="12" required autocomplete="new-password">
            </label>
            <button class="bouton bouton--large" type="button" data-action="suivant">Continuer</button>
          </div>
          <div data-etape="2" hidden>
            <p>L’équipe accède aux fiches de tous les enfants : la double authentification est obligatoire.
              Installez une application d’authentification sur votre téléphone (Google Authenticator, Microsoft Authenticator, FreeOTP…),
              puis ajoutez un compte en <strong>scannant ce QR code</strong> ou en tapant la clé :</p>
            <div class="qr-factice" aria-hidden="true">QR code<br><small>(généré par le serveur en production)</small></div>
            <p class="cle-secrete"><code>${info.secret.replace(/(.{4})/g, '$1 ').trim()}</code></p>
            <label>Code à 6 chiffres affiché par l’application
              <input name="code" class="champ-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="000000">
            </label>
            ${MODE_ESQUISSE ? html`<p class="aide">Esquisse : n’importe quel code à 6 chiffres est accepté.</p>` : ''}
            <button class="bouton bouton--large" type="submit">Activer mon compte</button>
          </div>
        </form>
      </section>`,
    monter(root) {
      const f = root.querySelector('#f-activation');
      root.querySelector('[data-action="suivant"]').addEventListener('click', () => {
        const d = lireFormulaire(f);
        if (d.motDePasse.length < 12) return erreur({ message: 'Le mot de passe doit contenir au moins 12 caractères.' });
        if (d.motDePasse !== d.confirmation) return erreur({ message: 'Les deux mots de passe sont différents.' });
        f.querySelector('[data-etape="1"]').hidden = true;
        f.querySelector('[data-etape="2"]').hidden = false;
        f.code.required = true;
        root.querySelectorAll('#etapes li').forEach((li, i) => li.classList.toggle('actif', i === 1));
        f.code.focus();
      });
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        // Entrée pendant l'étape 1 : passer à l'étape 2 plutôt qu'envoyer sans code.
        if (f.querySelector('[data-etape="2"]').hidden) return root.querySelector('[data-action="suivant"]').click();
        const d = lireFormulaire(f);
        try {
          await activation.terminer(jeton, d.motDePasse, d.code);
          toast('Compte activé. Connectez-vous avec votre e-mail.');
          location.hash = '#/connexion';
        } catch (err) { erreur(err); }
      });
    },
  };
}

// ---------------------------------------------------------------- mon compte

export async function monCompte({ user }) {
  const c = await compte.moi();
  const parent = c.role === 'parent';
  return {
    titre: 'Mon compte',
    html: html`
      <h1>Mon compte</h1>
      ${parent ? html`<section class="carte carte--etroite">
        <h2>Mes informations</h2>
        <form id="f-profil" class="formulaire">
          <label>Prénom <input name="prenom" required value="${c.prenom ?? ''}" autocomplete="given-name"></label>
          <label>Nom <input name="nom" required value="${c.nom ?? ''}" autocomplete="family-name"></label>
          <label>Téléphone <small>(facultatif — pour vous prévenir en cas de besoin ; en attente de l’accord du DPO)</small>
            <input name="telephone" type="tel" value="${c.telephone ?? ''}" autocomplete="tel" placeholder="06 12 34 56 78">
          </label>
          <label>E-mail <small>(sert à vous connecter et à recevoir le lien en cas d’oubli du mot de passe)</small>
            <input name="email" type="email" required value="${c.identifiant}" autocomplete="email">
          </label>
          <label>Mot de passe actuel <small>(seulement pour changer d’e-mail)</small>
            <input name="motDePasse" type="password" autocomplete="current-password">
          </label>
          <p class="aide">Votre téléphone n’est visible que par l’équipe d’animation, jamais par les autres parents.</p>
          <button class="bouton" type="submit">Enregistrer</button>
        </form>
      </section>` : html`<section class="carte carte--etroite"><p>Identifiant : <strong>${c.identifiant}</strong></p></section>`}

      <section class="carte carte--etroite">
        <h2>Changer mon mot de passe</h2>
        <form id="f-mdp" class="formulaire">
          <label>Mot de passe actuel <input name="actuel" type="password" required autocomplete="current-password"></label>
          <label>Nouveau mot de passe <small>(${c.min} caractères minimum)</small>
            <input name="nouveau" type="password" minlength="${c.min}" required autocomplete="new-password">
          </label>
          <button class="bouton" type="submit">Changer</button>
          <p class="aide">Vos autres appareils seront déconnectés.</p>
        </form>
      </section>`,
    monter(root, { rendre }) {
      root.querySelector('#f-profil')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try { await compte.modifier(lireFormulaire(e.target)); toast('Informations enregistrées.'); rendre(); } catch (err) { erreur(err); }
      });
      root.querySelector('#f-mdp').addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = lireFormulaire(e.target);
        try { await compte.changerMotDePasse(d.actuel, d.nouveau); toast('Mot de passe changé.'); e.target.reset(); } catch (err) { erreur(err); }
      });
    },
  };
}

// ---------------------------------------------------------------- mot de passe provisoire : fenêtre bloquante

/**
 * Le compte a un mot de passe provisoire (création par l'animateur, ou réinitialisation) :
 * fenêtre qu'on ne peut pas fermer, la page derrière est inerte. Le serveur refuse de toute façon
 * les autres actions tant que ce n'est pas fait.
 */
export function exigerChangementMdp(user, apres) {
  if (document.querySelector('.dialogue--mdp')) return;
  const min = user.droitsAnimateur ? 12 : 14;
  const d = document.createElement('dialog');
  d.className = 'dialogue dialogue--mdp';
  d.innerHTML = html`<form id="f-provisoire" class="formulaire">
      <h2>Choisis ton mot de passe</h2>
      <p>Tu t’es connecté·e avec un mot de passe <strong>provisoire</strong>. Choisis maintenant un mot de passe à toi : ne le donne à personne.</p>
      <label>Mot de passe provisoire <input name="actuel" type="password" required autocomplete="current-password"></label>
      <label>Nouveau mot de passe <small>(${min} caractères minimum — une petite phrase facile à retenir convient très bien)</small>
        <input name="nouveau" type="password" minlength="${min}" required autocomplete="new-password">
      </label>
      <label>Retape-le <input name="confirmation" type="password" minlength="${min}" required autocomplete="new-password"></label>
      <div class="dialogue__actions">
        <button class="bouton bouton--discret" type="button" data-action="quitter">Se déconnecter</button>
        <button class="bouton" type="submit">Enregistrer</button>
      </div>
    </form>`.toString();
  document.body.append(d);
  d.addEventListener('cancel', (e) => e.preventDefault()); // Échap ne ferme pas la fenêtre
  d.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = lireFormulaire(e.target);
    if (v.nouveau !== v.confirmation) return erreur({ message: 'Les deux mots de passe sont différents.' });
    try {
      await compte.changerMotDePasse(v.actuel, v.nouveau);
      d.close();
      d.remove();
      toast('Mot de passe enregistré.');
      apres();
    } catch (err) { erreur(err); }
  });
  d.querySelector('[data-action="quitter"]').addEventListener('click', async () => {
    d.close();
    d.remove();
    await auth.deconnexion().catch(() => {});
    location.hash = '#/connexion';
    apres();
  });
  d.showModal();
}
