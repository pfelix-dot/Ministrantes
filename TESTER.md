# Guide de test de l’esquisse

Ce guide explique comment lancer l’application et tester chaque rôle : animateur, parent, servant,
capeline et admin. Toutes les données sont **fictives** et restent dans votre navigateur. N’y saisissez
jamais le nom d’un vrai servant ou d’une vraie servante.

---

## 1. Lancer l’application

**En ligne** : une fois le site publié avec GitHub Pages, ouvrez simplement son adresse
(`https://<organisation>.github.io/<dépôt>/`) et passez à la section 2. Sinon, lancez-le sur votre ordinateur :

Il faut Python 3 (déjà présent sous Linux, macOS et WSL ; sous Windows : <https://www.python.org>).

**Linux, macOS ou WSL :**

```bash
cd Ministrantes                 # dossier du dépôt
python3 -m http.server 8765
```

**Windows (PowerShell), si Python est installé :**

```powershell
cd C:\chemin\vers\Ministrantes
py -m http.server 8765
```

Ouvrez ensuite **<http://localhost:8765>** dans Chrome, Edge ou Firefox.
Pour arrêter le serveur, faites `Ctrl + C` dans le terminal.

> Ouvrir `index.html` en double-cliquant dessus **ne marche pas** (`file://`) : passez toujours par le serveur.

### Repartir de zéro

Vos actions (validations, fiches créées…) sont gardées dans le navigateur. Pour retrouver les données
de départ, utilisez l’une de ces méthodes :
- le bouton **« Réinitialiser les données de démo »** en bas de la page de connexion ;
- ou l’adresse <http://localhost:8765/?reset=1>.

---

## 2. Comptes de test

Sur la page de connexion, le bloc **« Comptes de démonstration »** connecte en un clic.
Vous pouvez aussi saisir les identifiants à la main.

- **Mot de passe commun :** `esquisse-demo-2026`
- **Code de double authentification** (admin et animateur) : **n’importe quels 6 chiffres**, par exemple `123456`.

| Rôle | Identifiant | Ce qu’on voit |
| --- | --- | --- |
| Admin | `admin.demo@paroisse.invalid` | Tableau de bord, équipe, référentiels, demandes RGPD, conservation, journal, toutes les fiches |
| Admin n° 2 | `admin2.demo@paroisse.invalid` | Idem (il faut toujours 2 admins actifs) |
| Animateur | `animateur.demo@paroisse.invalid` | Liste des servants et servantes, création de fiche, validations, codes d’invitation |
| Animatrice | `animatrice.demo@paroisse.invalid` | Idem |
| Parent (servant + capeline) | `parent.martinval@exemple.invalid` | Théo (servant) et Lucie (capeline) |
| Parent (capeline) | `parent.corbiere@exemple.invalid` | Inès (capeline), avec une demande de copie en cours |
| Parent (servant) | `parent.fontanel@exemple.invalid` | Jules (servant) |
| **Servant** (compte enfant) | `serv-0427` | Fiche de Jules – parcours Servants d’autel |
| **Capeline** (compte enfant) | `serv-0815` | Fiche d’Inès – parcours Capelines – Servantes de l’assemblée |
| **Servant + droits d’animateur** | `serv-0710` | Raphaël (16 ans, Cérémoniaire) : sa fiche + les écrans animateur pour les autres |
| Parent (Raphaël) | `parent.daumier@exemple.invalid` | Raphaël (accord donné pour ses droits d’animateur) |
| 2ᵉ parent de Théo | `pere.martinval@exemple.invalid` | Théo : un enfant lié à deux comptes parent |
| **Servant de plus de 15 ans** | `serv-0903` | Hugo, sans parent : accepte lui-même la notice **et saisit son e-mail (obligatoire)** ; sur sa fiche (animateur), bouton « 18 ans révolus vérifiés » |
| **Servant de 18 ans** | `serv-0518` | Maxence : notice + choix pour ses parents + **e-mail obligatoire** (`parent.delorme@exemple.invalid`) |
| **Parent d’une jeune de 16 ans** | `parent.lefranc@exemple.invalid` | Isabelle : « Demander un compte pour Margaux » (sans cette demande, l’animateur ne peut pas créer l’identifiant) |
| **Servante de 18 ans bloquée** | `serv-0624` | Solène : connexion refusée ; parent `parent.garnier@exemple.invalid` → « fiche bloquée » ; l’admin débloque depuis la fiche |
| Animatrice invitée | `#/activation?jeton=demo-activation` | Claire : choix du mot de passe + double authentification, puis connexion |
| Code d’invitation parent | `DEMO-2026` | Création d’un compte parent pour Clémence (capeline) |
| Code d’invitation parent | `K7QF-2M9D` | Création d’un compte parent pour Matthieu (servant) |

### Raccourcis (sans passer par la page de connexion)

| Adresse | Effet |
| --- | --- |
| <http://localhost:8765/?demo=admin> | Connecté en admin |
| <http://localhost:8765/?demo=animateur> | Connecté en animateur |
| <http://localhost:8765/?demo=parent> | Connecté en parent (famille Martinval) |
| <http://localhost:8765/?demo=servant> | Connecté en servant (Jules) |
| <http://localhost:8765/?demo=capeline> | Connecté en capeline (Inès) |
| <http://localhost:8765/?demo=servant-animateur> | Connecté en servant avec droits d’animateur (Raphaël) |
| <http://localhost:8765/?demo=servant-15> | Hugo (17-18 ans, sans parent) : notice + e-mail obligatoire |
| <http://localhost:8765/?demo=servant-18> | Maxence (18 ans attestés) : notice, choix pour ses parents, e-mail obligatoire |
| <http://localhost:8765/?demo=parent-16> | Isabelle Lefranc, mère de Margaux (16 ans) : demande de compte |
| Ajouter `&reset=1` | Réinitialise d’abord les données, par ex. `/?reset=1&demo=animateur` |

---

## 3. Les fiches fictives

| Id | Prénom Nom | Parcours | Ville | Grade actuel | Autorisation parentale | Remarque |
| --- | --- | --- | --- | --- | --- | --- |
| s-01 | Théo Martinval | Servants | Lieusaint | Céroféraire | donnée | enfant du parent Martinval |
| s-02 | Lucie Martinval | Capelines | Lieusaint | Novice | donnée | enfant du parent Martinval |
| s-03 | Jules Fontanel | Servants | Moissy-Cramayel | Thuriféraire | donnée | compte enfant `serv-0427` |
| s-04 | Inès Corbière | Capelines | Moissy-Cramayel | Petite Capeline | donnée | compte enfant `serv-0815` |
| s-05 | Matthieu Laroque | Servants | Lieusaint | Sans grade | en attente | prépare Postulant (1 critère sur 2) |
| s-06 | Clémence Aubrac | Capelines | Moissy-Cramayel | Postulante | en attente | code `DEMO-2026` |
| s-07 | Raphaël Daumier | Servants | Lieusaint | Cérémoniaire | donnée | 16 ans, `serv-0710` avec droits d’animateur (accord de sa mère) |
| s-08 | Bérénice Sauvagnat | Capelines | Lieusaint | Capeline d’honneur | — | **année des 15 ans**, sans parent : bouton « 15 ans révolus vérifiés » |
| s-09 | Gaspard Ollivron | Servants | Moissy-Cramayel | Acolyte | en attente | |
| s-10 | Agathe Pelletan | Capelines | Lieusaint | Novice | en attente | |
| s-11 | Côme Vasseur | Servants | Moissy-Cramayel | Thuriféraire | en attente | **arrêté** en 2025, date de suppression dépassée |
| s-12 | Élise Brunerie | Capelines | Lieusaint | Capeline de grâce | en attente | **arrêtée** en juin 2026 |
| s-13 | Anatole Ravenel | Servants | Moissy-Cramayel | Novice | en attente | |
| s-14 | Hugo Ternier | Servants | Lieusaint | Acolyte | — | année des 18 ans, **sans parent** : `serv-0903`, e-mail obligatoire |
| s-15 | Maxence Delorme | Servants | Moissy-Cramayel | Cérémoniaire | (ne vaut plus) | **18 ans attestés** : `serv-0518`, notice + choix pour ses parents + e-mail |
| s-16 | Solène Garnier | Capelines | Lieusaint | Capeline d’honneur | (ne vaut plus) | 18 ans, pas de choix dans le mois : **compte bloqué** |
| s-17 | Margaux Lefranc | Capelines | Moissy-Cramayel | Capeline de grâce | donnée | **16 ans, mère liée, pas de compte** : la mère doit le demander |

Les **niveaux** de chaque parcours :

- **Servants d’autel** (garçons, cordon) : Postulant → Novice → Céroféraire → Acolyte
  → Thuriféraire → Cérémoniaire → Grand Cérémoniaire (+ distinction Grand Clerc)
- **Capelines – Servantes de l’assemblée** (filles, ruban) : Postulante → Novice
  → Petite Capeline → Capeline de grâce → Capeline d’honneur → Grande Capeline

Pour Postulant / Postulante, il faut « Avoir servi lors d’une messe » et « Avoir déjà assisté à au moins une réunion ».
Un enfant qui vient de commencer n’a pas encore de grade : sa fiche indique « prépare son premier grade : Postulant ».

---

## 4. Scénarios de test

Pour chaque scénario, cochez la case si le **résultat attendu** est bien obtenu.
Conseil : commencez chaque scénario par `?reset=1` pour partir de données connues.

### A. Connexion et sécurité

- [ ] **Mauvais mot de passe** : saisir `serv-0427` avec un mot de passe faux → message « Identifiant ou mot de passe incorrect ».
- [ ] **Blocage** : se tromper 5 fois de suite avec le même identifiant → « Trop de tentatives ».
      Le blocage dure 15 minutes ; pour le lever tout de suite, utilisez `?reset=1`.
- [ ] **Double authentification** : se connecter en animateur → un 2ᵉ écran demande un code à 6 chiffres.
      Un code de moins de 6 chiffres est refusé.
- [ ] **Pas de 2FA pour les familles** : se connecter en parent ou en servant → arrivée directe sur la fiche.
- [ ] **Déconnexion** : bouton « Se déconnecter » → retour à la connexion. Le bouton « Précédent » du
      navigateur ne réaffiche pas les données.
- [ ] **Appareil partagé** : connecté en parent, fermer l’onglet puis rouvrir l’application → « Bon retour ! »
      avec le compte, mais le mot de passe est redemandé. « Ce n’est pas moi » → connexion d’un autre compte.
      En animateur, la 2FA n’est pas redemandée pendant 12 h.
- [ ] **Mot de passe provisoire** : en animateur, « Créer son identifiant » sur la fiche de Théo, puis se connecter
      avec cet identifiant → une fenêtre impose de choisir un nouveau mot de passe (Échap ne la ferme pas).
- [ ] **Mot de passe oublié** : lien sous le formulaire → saisir `parent.martinval@exemple.invalid` → l’e-mail
      simulé s’affiche avec le lien → nouveau mot de passe. Avec `serv-0427` : le lien part à l’e-mail du parent
      et le nouveau mot de passe est provisoire. Avec `serv-0903` (sans parent) : rien n’est envoyé, l’animateur
      réinitialise depuis la fiche (« Mot de passe oublié » → mot de passe provisoire sur papier).
- [ ] **Codes d’invitation faux** : 5 codes faux de suite → « Trop de codes incorrects » pendant 15 minutes.
- [ ] **Activation d’un animateur** : `#/activation?jeton=demo-activation` → mot de passe (12 caractères min.)
      → clé de double authentification → compte actif, connexion avec `nouvelle.animatrice@paroisse.invalid`.

### B. Animateur / animatrice (`?demo=animateur`)

- [ ] **Liste** : 11 fiches « En service ». Colonnes Ville et Statut. Tester la recherche (« mart »),
      les filtres Parcours, **Ville** (Lieusaint / Moissy-Cramayel) et **Statut** (En service / Arrêtés / Tous).
- [ ] **Valider une compétence** : ouvrir **Matthieu Laroque** → « Avoir déjà assisté à au moins une réunion »
      → **Valider**. La coche verte apparaît, avec la date et les initiales de l’animateur.
- [ ] **Remettre un grade** : sur la même fiche, le bouton **« 🎁 Remettre le grade de Postulant »** apparaît.
      Après un clic, le grade affiché devient Postulant et la prochaine étape devient Novice.
- [ ] **Annuler une validation** : lien « Annuler » à côté d’une compétence validée → boîte de confirmation → la coche disparaît.
- [ ] **Créer une fiche servant** : menu « Nouvelle fiche » → prénom et nom inventés, année 2016,
      ville **Lieusaint**, parcours **Servants d’autel (garçons)** → la fiche s’ouvre sur « … prépare son premier
      grade : Postulant » et « sert à Lieusaint ».
- [ ] **Ville obligatoire** : sans choisir de ville, le formulaire refuse la création.
- [ ] **Créer une fiche capeline** : même chose avec **Moissy-Cramayel** et **Capelines (filles)** → premier
      grade à préparer : « Postulante ».
- [ ] **Pas de champ superflu** : le formulaire ne demande ni photo, ni e-mail, ni téléphone, ni adresse.
- [ ] **Code d’invitation** : sur une fiche, « Générer un code d’invitation parent » → un papier à
      imprimer s’affiche avec le code, valable 14 jours. Notez ce code pour le scénario C.
- [ ] **Compte enfant refusé sans autorisation** : sur Matthieu, le bouton « Créer un identifiant enfant » est grisé.
- [ ] **Compte enfant accordé** : sur **Théo Martinval** (autorisation donnée) → « Créer un identifiant enfant »
      → affiche un identifiant `serv-XXXX` et un mot de passe provisoire. Testez ensuite la connexion avec.
- [ ] **Changer de ville** : panneau Actions → « Ville de service » → choisir l’autre ville → Enregistrer
      → l’en-tête affiche la nouvelle ville.
- [ ] **Mettre en arrêt** : « Mettre en arrêt (ne sert plus) » → confirmation → pastille grise « Arrêté·e depuis le … »,
      bandeau indiquant la date de suppression automatique ; les boutons « Valider » disparaissent. La fiche
      n’apparaît plus dans la liste « En service » mais dans « Arrêtés ».
- [ ] **Reprise du service** : sur une fiche arrêtée (ex. **Élise Brunerie**, filtre Statut = Arrêtés)
      → « Reprise du service » → confirmation → pastille verte « En service », validations de nouveau possibles,
      progression intacte. Les deux actions apparaissent dans le journal admin.
- [ ] **Pas d’accès admin** : taper `#/admin` dans l’adresse → « Accès refusé ».

### C. Parent

**C1. Créer un compte parent avec un code papier** (déconnecté) :

- [ ] Page de connexion → « J’ai reçu un code d’invitation (parent) » → code `DEMO-2026`
      → « Fiche concernée : Clémence A. ». Seule l’initiale du nom est affichée.
- [ ] Saisir un prénom, un nom, un téléphone facultatif (fictif : `06 39 98 00 xx`), un e-mail inventé
      (ex. `test@exemple.invalid`) et un mot de passe **de moins de 14 caractères** → refusé.
- [ ] Mot de passe de 14 caractères ou plus, **sans cocher** l’autorisation → le formulaire bloque.
- [ ] Cocher l’autorisation → compte créé, arrivée sur « Mes enfants » avec Clémence et
      « Autorisation parentale donnée ».
- [ ] Se déconnecter puis réutiliser `DEMO-2026` → « Code inconnu, déjà utilisé ou expiré » (usage unique).

**C2. Ajouter un 2ᵉ enfant** (`?demo=parent`) :

- [ ] Menu « Ajouter un enfant » → saisir le code généré au scénario B, ou `K7QF-2M9D` après `?reset=1`
      → cocher l’autorisation → l’enfant s’ajoute à la liste.

**C3. Consulter et exercer ses droits** (`?demo=parent`) :

- [ ] « Mes enfants » affiche Théo (servant, cordon) et Lucie (capeline, ruban), avec leur progression.
- [ ] Ouvrir **Lucie** : **« Son chemin » est tout en haut** (grades obtenus en vert avec leur date, objectif entouré d’or),
      puis la phrase « Lucie est Novice · sert à Lieusaint », « Prochain objectif » avec une grosse jauge, 3 tuiles
      Prière / Connaissance / Service, puis la liste « Ce qu’il reste à apprendre » avec les boutons « Réviser ».
      Les étapes déjà faites sont repliées sous « ✓ Déjà validé ». **Aucun bouton « Valider »**.
- [ ] Le bloc « Dernières réussites » liste les dernières étapes validées.
- [ ] Bloc « Données et autorisation » → « Gérer mes données » (replié par défaut) → « Retirer mon autorisation »
      → boîte de confirmation → la pastille devient rouge et un encadré « Votre autorisation est nécessaire »
      apparaît en haut, avec le bouton « Donner mon autorisation » pour la rétablir.
- [ ] « Recevoir une copie des données » → boîte de confirmation → message « Demande envoyée ». La demande apparaît dans
      « Mes demandes » (page Mes enfants), puis chez l’admin (scénario E).
- [ ] « Demander la suppression de la fiche » → idem (bouton rouge dans la boîte de confirmation).
- [ ] **Cloisonnement** : taper `#/fiche/s-03` (Jules, qui n’est pas son enfant) → « Vous n’avez pas accès à cette fiche ».

### D. Servant (`?demo=servant`) et capeline (`?demo=capeline`)

- [ ] **Servant** : la fiche s’ouvre sur « Bonjour Jules ! Tu es Thuriféraire », avec un cordon rouge et
      « À la messe, tu peux être : … ». Les textes tutoient l’enfant (« Ton prochain objectif », « Ce que tu dois encore apprendre »).
- [ ] **Capeline** : « Bonjour Inès ! Tu es Petite Capeline », ruban vert, et le parcours des capelines dans « Ton chemin ».
- [ ] Aucun bouton de validation, d’export ou de suppression.
- [ ] **Cloisonnement** : taper `#/fiche/s-01` → « Vous n’avez pas accès à cette fiche ».
- [ ] **Manuel** : cliquer sur un bouton « Réviser » → le bon chapitre du manuel numérique s’ouvre
      (ex. « Savoir faire une bonne génuflexion » → *Les positions et les gestes pendant la messe*).
- [ ] **Manuel numérique** : ouvrir l’onglet Manuel → 6 thèmes et 53 chapitres ; rechercher « calice » ou « Gloria » ;
      dans un chapitre, les boutons ← / → passent au chapitre voisin. Le manuel reste lisible hors ligne.
- [ ] **Grade terminé, pas encore remis** : valider toutes les étapes de Lucie sans remettre le grade → sa fiche (parent) affiche « Tout est validé pour Petite Capeline » et l’objectif passe à Capeline de grâce ; la liste animateur affiche « 🎁 Petite Capeline à remettre ».
- [ ] **Insignes à remettre** (animateur, admin, servant avec droits) : menu « Insignes à remettre ». Valider toutes les étapes de deux grades pour un enfant → seul le plus haut apparaît (« Valide aussi : … »). « Tout a été remis » → confirmation, remises enregistrées, liste vide ; le grade affiché sur la fiche est le plus haut. Un servant avec droits (Raphaël) voit aussi sa propre fiche dans cette liste et peut se remettre son insigne, mais jamais valider ses étapes.
- [ ] **Liens « Réviser »** : présents aussi dans « Déjà validé » et « Détail de tous les grades », rangés par prière / connaissance / service.
- [ ] **Critères Novice** : la fiche d’un ou d’une Postulant·e (ex. Clémence, Matthieu) liste dans Novice
      « Joindre mes mains » et « S’incliner, faire une génuflexion » (servants comme capelines).
- [ ] Taper `#/animateur` → « Accès refusé ».

### D2. Servant avec droits d’animateur (`?demo=servant-animateur`)

- [ ] Connexion avec `serv-0710` → la double authentification est demandée (obligatoire dès qu’on a les droits).
- [ ] L’en-tête indique « Servant / servante · droits d’animateur ». Le menu propose **Ma progression**,
      **Les autres**, **Nouvelle fiche** et **Manuel** (barre du bas sur mobile).
- [ ] **Ma progression** : la fiche de Raphaël s’affiche comme pour un servant (« Bonjour Raphaël ! »),
      **sans aucun bouton « Valider »** ni panneau d’actions.
- [ ] **Les autres** : la liste de l’équipe, avec un encadré « ta propre fiche n’apparaît pas ici ».
      Raphaël Daumier n’y figure pas, même avec Statut = Tous.
- [ ] Ouvrir **Matthieu** → valider « Avoir déjà assisté à au moins une réunion » → remettre le grade de Postulant : ça marche.
- [ ] Créer une nouvelle fiche : ça marche.
- [ ] Taper `#/admin` → « Accès refusé ».
- [ ] Se reconnecter en animateur classique → la fiche de Raphaël apparaît et peut être validée.

### E. Admin (`?demo=admin`)

- [ ] **Tableau de bord** : compteurs (fiches actives, sans autorisation, demandes, fiches à supprimer…).
      Chaque tuile mène à l’écran correspondant.
- [ ] **Équipe** : inviter un animateur (nom et e-mail inventés) → il apparaît avec « 2FA à configurer ».
      « Désactiver » puis « Réactiver » un animateur.
- [ ] **Droits d’animateur pour un servant** : section « Servants et servantes avec droits d’animateur »
      → `serv-0710` (Raphaël) a « Oui ». Sur `serv-0427` (Jules, Thuriféraire) → « Donner les droits » → confirmation → « Oui ».
      `serv-0815` (Inès, Petite Capeline) n’a pas de bouton : « Étapes de Capeline d’honneur à valider d’abord » (servants : à partir de Thuriféraire). Il suffit que les étapes du grade soient validées, l’insigne peut être remis plus tard.
      Se connecter avec `serv-0427` : la 2FA est demandée et le menu « Les autres » apparaît.
      Revenir en admin → « Retirer les droits » → Jules redevient un simple servant.
- [ ] **Minimum 2 admins** : essayer de désactiver un admin → refusé (« au moins 2 administrateurs actifs »).
- [ ] **Référentiels** : onglets *Servants d’autel* et *Capelines – Servantes de l’assemblée* →
      tous les grades, de Postulant·e au dernier, avec leurs compétences et rôles liturgiques.
- [ ] **Demandes RGPD** : la demande de copie d’Inès → « Exporter (JSON) » → un fichier est téléchargé
      et la demande passe en « traitée ». **Supprimez ce fichier ensuite** et ne le mettez jamais dans le dépôt.
- [ ] **Suppression sur demande** : faire une demande de suppression côté parent (C3), puis la traiter ici
      → la fiche disparaît de la liste.
- [ ] **Conservation** : Côme Vasseur (arrêté) est marqué « Date dépassée » → « Supprimer maintenant » → la fiche disparaît.
      Élise (arrêt plus récent) affiche seulement sa date prévue.
- [ ] **Journal** : chaque action faite pendant le test y figure (connexion, validation, export, suppression…).
      Le filtre par type d’action fonctionne. Les enfants sont désignés par un identifiant (`s-04`), jamais par leur nom.
- [ ] Les écrans de l’animateur sont accessibles via le menu « Fiches ».

### F. Mode hors ligne (PWA)

Ouvrez les outils de développement (`F12`), onglet **Réseau**, puis choisissez **Hors connexion**.

- [ ] **Parent ou servant** : la liste « Mes enfants » et les fiches **déjà ouvertes en ligne** restent consultables, avec le bandeau « Hors ligne »
      et la mention « Affichage hors ligne (données du …) ».
- [ ] **Animateur ou admin** : message « Connexion requise ». Aucune donnée n’est gardée sur l’appareil.
- [ ] De retour en ligne, se déconnecter : onglet **Application** → Stockage local → la clé
      `cache:fiches` a disparu.
- [ ] **Installation** : dans Chrome ou Edge, l’icône « Installer l’application » apparaît dans la barre d’adresse.

### F2. 15 ans et plus : e-mail, compte demandé par le parent, âges

À faire de préférence **en format téléphone** (`F12` → mode appareil, voir G) et en partant de `&reset=1`.

- [ ] **E-mail obligatoire (sans parent)** — `/?reset=1&demo=servant-15` (Hugo) : l’écran « Avant de commencer » parle de l’e-mail
      (« obligatoire pour toi ») ; « J’accepte » est refusé tant que l’e-mail est vide. Après validation : sa fiche, bloc
      « Mon e-mail : … » (modifiable, pas de bouton « Supprimer » car obligatoire).
- [ ] Se déconnecter, puis se reconnecter **avec l’e-mail** d’Hugo au lieu de `serv-0903`. « Mot de passe oublié ? » avec cet e-mail :
      le lien part vers son adresse (affichée masquée).
- [ ] **E-mail à 18 ans (avec parent)** — `/?demo=servant-18` (Maxence) : notice + choix pour ses parents + e-mail obligatoire.
- [ ] **E-mail facultatif** — un 15-17 ans avec un parent lié voit « (facultatif) » et peut supprimer son e-mail depuis sa fiche.
- [ ] Côté animateur, sur la fiche d’Hugo : ligne « E-mail : Enregistré par la personne » (jamais l’adresse).
- [ ] **Compte 15-17 ans demandé par le parent** — `/?reset=1&demo=animateur`, fiche de **Margaux Lefranc** : message
      « son autorisation prévaut… » et bouton « Créer son identifiant » **grisé**.
- [ ] `/?demo=parent-16` (Isabelle) → fiche de Margaux → « Demander un compte pour Margaux » → « Demande envoyée ».
- [ ] Revenir en animateur (`/?demo=animateur`, **sans** `reset`) : « Isabelle Lefranc demande un compte… » et le bouton est actif.
- [ ] **Sans parent lié** — fiche de **Bérénice** (année des 15 ans) : « 15 ans révolus vérifiés », puis « Créer son identifiant » directement.
- [ ] **Attester les âges (servant-animateur)** — `/?demo=servant-animateur` (Raphaël) → fiche de Bérénice : pas de bouton,
      « Un animateur ou une animatrice adulte peut l’attester ».
- [ ] `/?demo=admin` → Équipe → tableau des comptes servants : colonne **« Attester les âges »** → « Permettre » pour `serv-0710`.
      Revenir en Raphaël : le bouton « 15 ans révolus vérifiés » apparaît. Retirer les droits d’animateur retire aussi cette permission.

### G. Affichage mobile

- [ ] `F12` → icône téléphone (mode appareil) → choisir un iPhone ou un Pixel.
- [ ] Parent et enfant : le menu devient une **barre d’onglets en bas de l’écran** (Mes enfants / Ajouter / Manuel / Mon compte,
      ou Ma progression / Manuel / Mon compte). Le bouton de déconnexion devient une simple icône en haut à droite.
- [ ] Rien ne déborde à droite ; la frise « chemin » défile d’elle-même jusqu’à l’objectif en cours.
- [ ] Animateur et admin : le menu reste en haut et défile horizontalement.
- [ ] Admin → Comptes : sur téléphone, le tableau des comptes servants s’affiche **en cartes** (une par compte),
      avec les boutons « Téléphones des parents » et « Attester les âges ».
- [ ] Sur un vrai téléphone du même réseau Wi-Fi : lancer `python3 -m http.server 8765 --bind 0.0.0.0`,
      puis ouvrir `http://<adresse-IP-du-PC>:8765`. Le mode hors ligne et l’installation ne marchent pas
      ainsi : ils exigent HTTPS (ou `localhost`).

---

## 5. Test automatique des règles d’accès

Ouvrez **<http://localhost:8765/tests/regles-acces.html>**.

La page vérifie automatiquement 263 règles : qui peut voir quelle fiche, qui peut valider, l’autorisation
parentale, les codes à usage unique, les comptes (activation, mot de passe provisoire, oubli, appareil connu),
l’âge (15 et 18 ans, attestation, blocage), les droits RGPD, le minimum de 2 admins, etc.
Le résultat attendu est **« 263/263 réussis »**. Une ligne ✗ signale une règle cassée.

> ⚠️ Cette page remet les données de démonstration à zéro.

Après toute modification du fichier `js/api/mock/server.js`, relancez cette page.
Si vous ajoutez une règle, ajoutez aussi un cas de test dans `tests/regles-acces.js`.

---

## 6. Signaler un problème

Notez :
1. le rôle utilisé (ex. « parent Martinval ») ;
2. l’adresse affichée (ex. `#/fiche/s-02`) ;
3. ce que vous avez fait, ce que vous attendiez et ce qui s’est passé ;
4. si possible, une capture d’écran, en vérifiant qu’elle ne contient **que des données fictives**.
