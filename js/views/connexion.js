import { auth, MODE_ESQUISSE, reinitialiserDemo } from '../api/index.js';
import { html, erreur, lireFormulaire, toast } from '../ui.js';

const DEMO = [
  ['admin.demo@paroisse.invalid', 'Admin', 'double authentification'],
  ['animateur.demo@paroisse.invalid', 'Animateur', 'double authentification'],
  ['parent.martinval@exemple.invalid', 'Parent', '2 enfants : Théo et Lucie (Théo a 2 parents)'],
  ['serv-0427', 'Servant (compte enfant)', 'Jules, Thuriféraire'],
  ['serv-0815', 'Capeline (compte enfant)', 'Inès, Petite Capeline'],
  ['serv-0710', 'Servant + droits d’animateur', 'Raphaël : sa fiche + les autres'],
  ['serv-0903', 'Servant de plus de 15 ans', 'Hugo, sans parent : notice + e-mail obligatoire'],
  ['serv-0518', 'Servant de 18 ans', 'Maxence : notice et choix pour ses parents'],
  ['serv-0624', 'Servante de 18 ans bloquée', 'Solène : pas de choix dans le mois'],
  ['parent.lefranc@exemple.invalid', 'Parent d’une jeune de 16 ans', 'Isabelle : demande un compte pour Margaux'],
  ['parent.garnier@exemple.invalid', 'Parent d’une majeure bloquée', 'Marc : la fiche de Solène est bloquée'],
];

/** Étape « double authentification ». Première fois : on enregistre d'abord l'application (secret / QR code). */
function formulaireTotp() {
  return html`<form id="f-totp" class="formulaire" hidden>
    <h2>Vérification</h2>
    <div id="enrolement" hidden>
      <p><strong>Première connexion avec la double authentification.</strong> Dans votre application d’authentification
        (Google Authenticator, Microsoft Authenticator, FreeOTP…), ajoutez un compte en scannant le QR code, ou en tapant cette clé :</p>
      <div class="qr-factice" aria-hidden="true">QR code<br><small>(généré par le serveur en production)</small></div>
      <p class="cle-secrete"><code id="secret"></code></p>
    </div>
    <p>Saisissez le code à 6 chiffres affiché par votre application d’authentification.</p>
    <label>Code
      <input name="code" class="champ-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000">
    </label>
    ${MODE_ESQUISSE ? html`<p class="aide">Esquisse : n’importe quel code à 6 chiffres est accepté.</p>` : ''}
    <button class="bouton bouton--large" type="submit">Valider</button>
  </form>`;
}

export async function vue({ user }) {
  if (user) location.hash = '#/';
  // Onglet fermé puis rouvert sur un appareil déjà connecté : on retrouve le compte, mais le mot de passe est redemandé.
  const connu = await auth.appareilConnu();
  return {
    titre: 'Connexion',
    html: html`
      <section class="carte carte--etroite accueil">
        <img class="accueil__logo" src="icons/icon.svg" alt="" width="64" height="64">
        <h1>${connu ? 'Bon retour !' : 'Bienvenue'}</h1>
        ${connu
          ? html`<form id="f-retour" class="formulaire">
              <p>Compte enregistré sur cet appareil : <strong>${connu.nomAffiche}</strong>${connu.nomAffiche !== connu.identifiant ? html` <small>(${connu.identifiant})</small>` : ''}.</p>
              <p class="aide">Pour continuer, retapez votre mot de passe : sur un appareil partagé, chacun garde ainsi son propre compte.</p>
              <label>Mot de passe
                <input name="motDePasse" type="password" required autocomplete="current-password">
              </label>
              <button class="bouton bouton--large" type="submit">Continuer</button>
              <button class="bouton bouton--secondaire bouton--large" type="button" data-action="autre-compte">Ce n’est pas moi : utiliser un autre compte</button>
            </form>`
          : html`<p class="intro">Le carnet de progression des servants et servantes d’autel de la paroisse.</p>
            <form id="f-connexion" class="formulaire" autocomplete="on">
              <label>E-mail ou identifiant (servants, servantes : serv-0000, ou ton e-mail à partir de 15 ans)
                <input name="identifiant" required autocomplete="username" autocapitalize="none" placeholder="prenom@exemple.fr ou serv-0000">
              </label>
              <label>Mot de passe
                <input name="motDePasse" type="password" required autocomplete="current-password">
              </label>
              <button class="bouton bouton--large" type="submit">Se connecter</button>
            </form>`}

        ${formulaireTotp()}

        <p class="aide-oubli"><a href="#/oubli">Mot de passe oublié ?</a></p>
        ${connu ? '' : html`<div class="premiere-fois">
          <p><strong>Première fois ?</strong> Vous avez reçu un code sur papier :</p>
          <a class="bouton bouton--secondaire bouton--large" href="#/invitation">J’ai un code d’invitation</a>
        </div>`}
      </section>

      ${MODE_ESQUISSE && !connu
        ? html`<section class="carte carte--etroite carte--demo">
            <h2>Comptes de démonstration</h2>
            <p class="aide">Mot de passe pour tous : <code>esquisse-demo-2026</code></p>
            <ul class="liste-demo">
              ${DEMO.map(([id, role, info]) => html`<li><button class="bouton bouton--secondaire" data-demo="${id}">${role}</button><small>${info}</small></li>`)}
              <li><a class="bouton bouton--secondaire" href="#/activation?jeton=demo-activation">Animatrice invitée</a><small>Claire : lien d’activation reçu par e-mail</small></li>
            </ul>
            <button class="bouton bouton--discret" data-action="reset">Réinitialiser les données de démo</button>
          </section>`
        : ''}`,
    monter(root, { rendre }) {
      const fConnexion = root.querySelector('#f-connexion');
      const fRetour = root.querySelector('#f-retour');
      const fTotp = root.querySelector('#f-totp');
      function etapeTotp(r) {
        (fConnexion ?? fRetour).hidden = true;
        fTotp.hidden = false;
        if (r.totpAConfigurer) {
          root.querySelector('#enrolement').hidden = false;
          root.querySelector('#secret').textContent = r.totpAConfigurer.replace(/(.{4})/g, '$1 ').trim();
        }
        fTotp.querySelector('input').focus();
      }
      async function seConnecter(identifiant, motDePasse) {
        try {
          const r = await auth.connexion(identifiant, motDePasse);
          if (r.mfaRequis) etapeTotp(r);
          else location.hash = '#/';
        } catch (e) { erreur(e); }
      }
      fConnexion?.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = lireFormulaire(fConnexion);
        seConnecter(d.identifiant, d.motDePasse);
      });
      fRetour?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await auth.deverrouiller(lireFormulaire(fRetour).motDePasse);
          location.hash = '#/';
        } catch (err) { erreur(err); }
      });
      root.querySelector('[data-action="autre-compte"]')?.addEventListener('click', async () => {
        await auth.changerDeCompte();
        rendre();
      });
      fTotp.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await auth.verifierTotp(lireFormulaire(fTotp).code);
          location.hash = '#/';
        } catch (err) { erreur(err); }
      });
      root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
        fConnexion.identifiant.value = b.dataset.demo;
        fConnexion.motDePasse.value = 'esquisse-demo-2026';
        seConnecter(b.dataset.demo, 'esquisse-demo-2026');
      }));
      root.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
        reinitialiserDemo();
        toast('Données de démonstration réinitialisées.');
      });
    },
  };
}
