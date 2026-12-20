import { auth, MODE_ESQUISSE, reinitialiserDemo } from '../api/index.js';
import { html, erreur, lireFormulaire, toast } from '../ui.js';

const DEMO = [
  ['admin.demo@paroisse.invalid', 'Admin', 'double authentification'],
  ['animateur.demo@paroisse.invalid', 'Animateur', 'double authentification'],
  ['parent.martinval@exemple.invalid', 'Parent', '2 enfants : Théo et Lucie'],
  ['serv-0427', 'Servant (compte enfant)', 'Jules, Thuriféraire'],
  ['serv-0815', 'Capeline (compte enfant)', 'Inès, Petite Capeline'],
  ['serv-0710', 'Servant + droits d’animateur', 'Raphaël : sa fiche + les autres'],
  ['serv-0903', 'Servant de plus de 15 ans', 'Hugo, sans parent : accepte lui-même la notice'],
];

export async function vue({ user }) {
  if (user) location.hash = '#/';
  return {
    titre: 'Connexion',
    html: html`
      <section class="carte carte--etroite accueil">
        <img class="accueil__logo" src="icons/icon.svg" alt="" width="64" height="64">
        <h1>Bienvenue</h1>
        <p class="intro">Le carnet de progression des servants et servantes d’autel de la paroisse.</p>
        <form id="f-connexion" class="formulaire" autocomplete="on">
          <label>E-mail (parents) ou identifiant (servants, servantes)
            <input name="identifiant" required autocomplete="username" autocapitalize="none" placeholder="prenom@exemple.fr ou serv-0000">
          </label>
          <label>Mot de passe
            <input name="motDePasse" type="password" required autocomplete="current-password">
          </label>
          <button class="bouton bouton--large" type="submit">Se connecter</button>
        </form>

        <form id="f-totp" class="formulaire" hidden>
          <h2>Vérification</h2>
          <p>Saisissez le code à 6 chiffres affiché par votre application d’authentification.</p>
          <label>Code
            <input name="code" class="champ-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000">
          </label>
          ${MODE_ESQUISSE ? html`<p class="aide">Esquisse : n’importe quel code à 6 chiffres est accepté.</p>` : ''}
          <button class="bouton bouton--large" type="submit">Valider</button>
        </form>

        <div class="premiere-fois">
          <p><strong>Première fois ?</strong> Vous avez reçu un code sur papier :</p>
          <a class="bouton bouton--secondaire bouton--large" href="#/invitation">J’ai un code d’invitation</a>
        </div>
        <details class="aide-oubli">
          <summary>Mot de passe oublié ?</summary>
          <p><strong>Parents :</strong> un lien de réinitialisation vous sera envoyé par e-mail.<br>
             <strong>Servants et servantes :</strong> demandez à votre animateur ou animatrice.</p>
        </details>
      </section>

      ${MODE_ESQUISSE
        ? html`<section class="carte carte--etroite carte--demo">
            <h2>Comptes de démonstration</h2>
            <p class="aide">Mot de passe pour tous : <code>esquisse-demo-2026</code></p>
            <ul class="liste-demo">
              ${DEMO.map(([id, role, info]) => html`<li><button class="bouton bouton--secondaire" data-demo="${id}">${role}</button><small>${info}</small></li>`)}
            </ul>
            <button class="bouton bouton--discret" data-action="reset">Réinitialiser les données de démo</button>
          </section>`
        : ''}`,
    monter(root) {
      const fConnexion = root.querySelector('#f-connexion');
      const fTotp = root.querySelector('#f-totp');
      async function seConnecter(identifiant, motDePasse) {
        try {
          const r = await auth.connexion(identifiant, motDePasse);
          if (r.mfaRequis) {
            fConnexion.hidden = true;
            fTotp.hidden = false;
            fTotp.querySelector('input').focus();
          } else location.hash = '#/';
        } catch (e) { erreur(e); }
      }
      fConnexion.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = lireFormulaire(fConnexion);
        seConnecter(d.identifiant, d.motDePasse);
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
