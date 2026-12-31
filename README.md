# Servants d’autel – suivi de progression (esquisse)

PWA qui numérise les carnets de progression des servants et servantes d’autel de la paroisse
(diocèse de Meaux) : grades, compétences validées, rôles liturgiques.

> **Phase actuelle : esquisse.** L’hébergement n’est pas choisi (décision du DPO attendue).
> L’application tourne entièrement dans le navigateur, avec un **backend simulé** et des
> **données 100 % fictives**. Ne jamais y saisir de vraies données, ne pas la déployer publiquement.

Le contexte complet (RGPD, rôles, modèle de données) est dans [`CLAUDE.md`](CLAUDE.md).
Pour tester l’application rôle par rôle : [`TESTER.md`](TESTER.md).

## Tester en ligne (GitHub Pages)

L’esquisse est un site statique : elle peut être publiée telle quelle avec GitHub Pages
(*Settings → Pages → Deploy from a branch*, dossier racine `/`). Elle sera alors testable à l’adresse
`https://<organisation>.github.io/<dépôt>/`, sans rien installer. Les données restent fictives et stockées
dans le navigateur de chaque testeur.

> ⚠️ Sur un compte ou une organisation **gratuits**, GitHub Pages ne fonctionne qu’avec un dépôt **public**
> (un dépôt privé exige une offre payante). Tant que le site ne contient que des données fictives, un dépôt
> public ne pose pas de problème RGPD. Il ne faut jamais y mettre de secret ni de vraie donnée.

## Lancer l’esquisse en local

Aucune installation : pas de Node, pas de build, pas de dépendance.

```bash
python3 -m http.server 8765      # depuis la racine du dépôt
# puis ouvrir http://localhost:8765
```

Sur la page de connexion, le bloc **Comptes de démonstration** connecte en un clic
(mot de passe commun : `esquisse-demo-2026` ; en 2FA, n’importe quel code à 6 chiffres).
Le bouton « Réinitialiser les données de démo » remet la base fictive à zéro.

| Compte | Identifiant | Pour voir |
| --- | --- | --- |
| Admin | `admin.demo@paroisse.invalid` | tableau de bord, équipe, référentiels, demandes RGPD, journal |
| Animateur | `animateur.demo@paroisse.invalid` | liste, création de fiche, validation, code d’invitation |
| Parent | `parent.martinval@exemple.invalid` | 2 enfants (un servant, une servante), droits RGPD |
| Servant | `serv-0427` | sa propre fiche (Jules, parcours Servants d’autel) |
| Capeline | `serv-0815` | sa propre fiche (Inès, parcours Capelines) |
| Servant avec droits d’animateur | `serv-0710` | Raphaël : sa fiche (« Ma progression ») + les écrans animateur pour **les autres** |
| Servant de plus de 15 ans | `serv-0903` | Hugo, sans parent : accepte lui-même la notice |
| Servant de 18 ans | `serv-0518` | Maxence : notice et choix « mes parents voient ma fiche » (avant le 04/01/2027) |
| Servante de 18 ans bloquée | `serv-0624` | Solène : délai d’un mois dépassé, connexion refusée ; son parent `parent.garnier@exemple.invalid` voit « fiche bloquée » |
| Animatrice invitée | lien `#/activation?jeton=demo-activation` | activation : mot de passe + double authentification |
| Code d’invitation | `DEMO-2026` | parcours « création du compte parent (prénom, nom, téléphone) + autorisation » |

Tests des règles d’accès (rôle + lien avec la fiche) : ouvrir
<http://localhost:8765/tests/regles-acces.html> (263 cas). ⚠️ Cette page remet aussi à zéro les données de démo.

## Structure

```
index.html              coquille de la PWA (CSP stricte, aucun script inline)
manifest.webmanifest    manifeste PWA
sw.js                   service worker : met en cache l’APPLICATION, jamais les données
css/app.css             feuille de style unique
icons/                  icônes
img/manuel/             schémas du manuel numérique (SVG redessinés : linges, calice, autel, crédence, chapelet, plan)
js/
  app.js                routeur (#/…), gabarit, menus par rôle
  ui.js                 utilitaires d’affichage (gabarit HTML échappé, dates, badges…)
  api/
    index.js            ★ COUCHE D’ACCÈS AUX DONNÉES — seul module importé par les écrans
    mock/server.js      backend simulé : sessions, 2FA, contrôles rôle + lien, journal
    mock/db.js          base fictive (localStorage)
  data/
    referentiel.js      grades et compétences, extraits des deux carnets de progression
    manuel.js           manuel numérique (53 chapitres retranscrits du manuel papier) + lien compétence → chapitre
  views/                écrans : connexion, invitation, fiche, parent, animateur, admin, manuel
tests/                  tests des règles d’accès (dans le navigateur)
scripts/referentiel/    régénère js/data/referentiel.js à partir des carnets PDF
scripts/manuel/         régénère les schémas SVG de img/manuel/
```

### Brancher le vrai backend plus tard

Les écrans n’appellent que `js/api/index.js`. Pour passer en production :

1. réimplémenter les routes de `js/api/mock/server.js` côté serveur (mêmes noms, mêmes règles) ;
2. dans `js/api/index.js`, remplacer `transportMock` par `transportHttp` (déjà esquissé en commentaire) ;
3. passer `MODE_ESQUISSE` à `false` (retire le bandeau, les comptes de démo et `?demo=`) ;
4. supprimer `js/api/mock/`.

Chaque route vérifie **côté serveur** : session valide (+ 2FA pour l’équipe), **rôle**, et **lien
avec la fiche** (servant = sa fiche, parent = ses enfants). `tests/regles-acces.js` sert de spécification.

## Référentiel

Extrait automatiquement des carnets (les symboles bougie / lunettes / main donnent la catégorie) :

- **Servants d’autel** (garçons, cordon) : **Postulant** (aube sans croix) → Novice (blanc)
  → Céroféraire (vert) → Acolyte (violet) → Thuriféraire (rouge) → Cérémoniaire (or)
  → Grand Cérémoniaire (rouge et or) ; distinction diocésaine **Grand Clerc**.
- **Capelines – Servantes de l’assemblée** (filles, ruban) : **Postulante** (cape sans ruban)
  → Novice (blanc) → Petite Capeline (vert) → Capeline de grâce (bleu) → Capeline d’honneur (rouge)
  → Grande Capeline (or).
- **Postulant / Postulante** : niveau d’entrée ajouté par l’équipe (absent des carnets papier), commun aux
  deux parcours : « Avoir servi lors d’une messe » et « Avoir déjà assisté à au moins une réunion ».
- 3 catégories : vie de prière, connaissance de la liturgie, service de la liturgie — 193 compétences au total. Ajouts de l’équipe : les 2 critères Postulant·e, et en Novice le geste qui manquait à chaque carnet (« Joindre mes mains » côté servants, « S’incliner, faire une génuflexion » côté capelines).
- Un grade est remis quand toutes ses compétences sont validées et que le grade précédent a été remis.
  Un enfant qui vient de commencer n’a pas encore de grade : il prépare Postulant / Postulante.
- **Ville de service** (`js/data/lieux.js`) : Lieusaint ou Moissy-Cramayel dans l’esquisse. C’est le lieu où
  l’enfant sert, pas son domicile.
- **Droits d’animateur pour un compte servant** : l’admin peut les donner (écran Équipe) à un servant ou une
  servante expérimenté·e. Son compte reste un compte servant : il ou elle voit sa propre fiche en lecture
  (« Ma progression ») et accède aussi aux écrans animateur pour **les autres** fiches. Le serveur refuse toute
  modification de sa propre fiche (valider, annuler, arrêter…). Seule exception : il ou elle peut se remettre son
  insigne, car les étapes ont été validées par un autre membre de l’équipe et la remise se fait en cérémonie. Double authentification obligatoire,
  session de 12 h ; sa fiche n’est jamais gardée hors ligne avec celles des autres.
- **En service / arrêt** : l’animateur ou l’admin peut mettre une fiche en arrêt (l’enfant ne sert plus) puis
  en reprise. Sans reprise, la fiche est supprimée un an après l’arrêt.

## Choix de conception

- **Parcours selon le sexe** : un garçon suit le parcours *Servants d’autel*, une fille le parcours
  *Capelines*. Le champ `parcours` (`servants` | `capelines`) est donc la seule information liée au sexe ;
  il n’y a pas de champ sexe ou genre séparé.
- **Données à caractère religieux et hébergement** : étudiés avec le DPO du diocèse.
- Pour les étapes personnelles du carnet Capelines (« Mon effort concret », « Mon sacrifice », « Mon intention
  de prière »), on enregistre seulement que l’étape est validée, **jamais son contenu**.

## Sécurité (à appliquer chez l’hébergeur)

En-têtes HTTP : `Strict-Transport-Security`, `Content-Security-Policy` (même politique que la balise
`<meta>` de `index.html`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
`Permissions-Policy` restrictive. Aucun analytics ni traceur. Jamais de secret, de donnée réelle ou d’export dans le dépôt.

## Licence

À choisir par la paroisse (MIT ou AGPL) ; le code est sa propriété.
