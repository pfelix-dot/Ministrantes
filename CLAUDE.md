# Contexte projet – PWA de suivi des servants d'autel

> Résumé des décisions prises (déc. 2026). Donne le contexte à l'assistant de l'IDE.

## 0. État du code (esquisse, déc. 2026)

- PWA en HTML/CSS/JS natif (modules ES), **sans build ni dépendance** — choisie pour être reprise facilement. Lancer : `python3 -m http.server 8765`.
- Les écrans (`js/views/`) n'importent **que** `js/api/index.js`. Le backend est simulé dans `js/api/mock/` (à remplacer par le vrai serveur, mêmes routes, mêmes règles).
- Référentiel (`js/data/referentiel.js`) extrait des carnets « Servants d'autel » (garçons) et « Capelines » (filles ; parcours nommé « Capelines – Servantes de l'assemblée »), plus un premier grade **Postulant / Postulante** commun (pas d'état « débutant » : sans grade, l'enfant prépare Postulant) (« Avoir servi lors d'une messe », « Avoir déjà assisté à au moins une réunion »). Il est généré : modifier le générateur plutôt que le fichier à la main.
- Manuel numérique (`js/data/manuel.js`) : texte du « Manuel des servants de messe et servantes de l'assemblée » retranscrit en chapitres ; illustrations d'origine non reprises (droits), schémas redessinés en SVG dans `img/manuel/` (générés par `scripts/manuel/schemas.py`) ; chaque compétence renvoie à son chapitre via `mots`. Mis en cache hors ligne (aucune donnée personnelle).
- Critères ajoutés par l'équipe (absents des carnets) : Postulant·e (2) ; en Novice, les deux parcours ont « Joindre mes mains » et « S’incliner, faire une génuflexion » (dénominations des carnets, chacun n'en avait qu'un), dans `scripts/referentiel/generer.py`.
- Libellés des critères : relecture éditoriale (orthographe, « & » → « et », minuscules, phrases complètes) via `CORRECTIONS` dans `scripts/referentiel/generer.py` ; les identifiants ne changent pas.
- Progression : un grade dont toutes les étapes sont validées ne bloque plus l'enfant ; l'objectif passe au grade suivant (étapes déjà validables). La remise du grade (insigne) reste faite par l'équipe : écran **Insignes à remettre** (`#/animateur/insignes`, routes `grades.aRemettre` / `grades.remettreListe`) qui n'affiche que le plus haut grade terminé de chaque enfant ; « Tout a été remis » enregistre les remises (grades inférieurs compris) et vide la liste.
- Tests des règles d'accès : `tests/regles-acces.html` (navigateur, 263 cas). Tout ajout de route = ajouter des cas.
- Affichage adapté à la largeur d'écran (CSS uniquement) : au-delà de 820 px, barre d'onglets ; jusqu'à 820 px, barre fixe en bas pour les familles (parent, servant·e), et pour l'équipe un bouton « ☰ Menu » qui affiche la page en cours et, ouvert, tous les onglets en grille sur 2 colonnes, sans défilement (`navigation()` dans `js/app.js`). Jusqu'à 640 px, les tableaux `.tableau` deviennent des cartes « titre de colonne : valeur » (`etiqueterTableaux()` dans `js/ui.js` recopie les `<th>`) : pas de défilement horizontal.
- Connexion (`js/views/connexion.js`, `js/views/compte.js`) : jeton d'**appareil** (cookie, 15 j ; 12 h équipe) + **session d'onglet** (sessionStorage). Rouvrir l'application redemande le mot de passe (« Bon retour », appareil partagé parent / enfant), pas la 2FA. Activation animateur par lien (`#/activation`), enrôlement TOTP (QR code simulé), mot de passe provisoire imposé par une fenêtre bloquante, « Mot de passe oublié » (e-mails simulés : l'esquisse affiche le lien), blocage après 5 codes d'invitation faux.
- CSP stricte : pas de script ni de style inline (utiliser des classes ; largeurs dynamiques via `style.setProperty`).

## 1. Le projet

- PWA pour numériser les feuilles de progression des servants et servantes d'autel d'une paroisse (diocèse de Meaux) et centraliser le suivi.
- Suivi : grades, connaissances / acquis, rôles liturgiques (thuriféraire, acolyte, etc.).
- Les servants peuvent être **des garçons ou des filles** (servants et servantes d'autel).
- Développé par un servant bénévole, sous l'autorité du responsable de traitement (paroisse ou diocèse, **pas** le développeur).
- Contraintes : **solutions gratuites**, outil **repris facilement** si le développeur part.

## 2. Phase actuelle : esquisse du site

- L'hébergement n'est **pas encore choisi** : la décision du DPO du diocèse est attendue.
- Objectif immédiat : une **esquisse (maquette fonctionnelle) de la PWA** pour montrer les écrans et le parcours de chaque rôle.
- Règles pendant cette phase :
  - **Uniquement des données fictives** (prénoms inventés, aucune donnée réelle de servant).
  - Aucun déploiement public avec de vraies données.
  - Isoler l'accès aux données derrière une couche dédiée (`js/api/`), pour pouvoir brancher plus tard le backend choisi sans réécrire les écrans.
  - Ne pas dépendre d'un hébergeur ou d'un service d'authentification précis.

## 3. Cadre RGPD (non négociable)

- **Donnée sensible** : être servant révèle une appartenance religieuse (RGPD art. 9). Base légale : art. 9.2.d (organisme religieux, membres, aucune diffusion externe).
- **Mineurs** : autorisation parentale obligatoire avant 15 ans (RGPD art. 8, loi Informatique et Libertés art. 45). Consentement tracé en base (date + version de la notice).
- **15 ans et plus** : accord personnel, sans parent. L'animateur crée l'identifiant directement ; la personne accepte la notice à sa première connexion (tracé : date + version) et peut le retirer, demander une copie ou la suppression. Seule l'année de naissance est connue : on ne compte « 15 ans » que lorsque c'est certain (né·e au plus tard en année − 16) ; dans l'année des 15 ans, l'autorisation parentale reste requise. Une autorisation parentale déjà donnée reste valable ; dès que la personne a fait son propre choix, il prime. Pendant l'année ambiguë (15 ou 18 ans), l'animateur peut **attester** l'âge (bouton avec confirmation, tracé), après avoir vu le jeune et son parent.
- **15 à 17 ans — compte servant** : si un parent est lié à la fiche, son autorisation prévaut : le compte n'est créé que si le parent l'a **demandé depuis son espace** (trace écrite, qu'on peut prouver ; vérifié côté serveur). Un compte créé avant 15 ans reste valable. Sans parent lié, l'animateur crée l'identifiant directement. Dans les deux cas, la personne accepte ensuite elle-même la notice.
- **E-mail du compte servant (15 ans et plus)** — seule exception à l'interdiction d'e-mail d'enfant, **à faire valider par le DPO** : saisi uniquement par la personne, après la notice, jamais par l'équipe. **Obligatoire** sans parent lié ou à 18 ans (le parent ne reçoit plus les demandes d'un majeur), **facultatif** sinon. Sert à se connecter et à récupérer son mot de passe, rien d'autre. Jamais montré à l'équipe (elle voit seulement « enregistré »), jamais écrit au journal, inclus dans l'export.
- **18 ans et plus** : compte créé directement (ou compte existant conservé). À la connexion, la personne accepte la notice et choisit si ses parents voient encore sa fiche (modifiable ensuite). L'autorisation parentale ne vaut plus. Sans réponse **un mois** après la majorité (ou après la création du compte, ou après un déblocage) : compte bloqué et parents sans accès à la fiche, jusqu'au déblocage par un admin. L'équipe voit l'alerte (et l'échéance) sur la fiche.
- **Minimisation** : nom, prénom, année de naissance, grade, acquis (date + validateur). **Interdit** : photo, e-mail (sauf compte servant de 15 ans et plus, voir ci-dessus), téléphone ou adresse d'enfant. Parent : e-mail (connexion, lien de mot de passe oublié), prénom, nom, téléphone facultatif (en attente du DPO, section 9).
- **Garçons et filles** : les textes de l'interface sont écrits pour les deux (« servant / servante », « inscrit·e » ou formulations neutres). Le parcours dépend du sexe (garçon → `servants`, fille → `capelines`) : le champ `parcours` est la seule information liée au sexe. Ne pas ajouter de champ « sexe » ou « genre » séparé.
- **Données à caractère religieux** : étudiées avec le DPO (comme l'hébergement).
- **Conservation** : suppression automatique 1 an après l'arrêt du servant ou de la servante.
- **Droits** : export de la fiche (droit d'accès, sous 1 mois) et suppression.
- **Journalisation** : actions sensibles (connexion, validation, modification, export, suppression) avec auteur et date, conservées 6 mois à 1 an.
- **Pas d'analytics ni de traceurs** dans la PWA.
- Documents à produire avec le DPO : registre, AIPD (probablement requise : données sensibles + mineurs), notice d'information, formulaire d'autorisation parentale, engagements de confidentialité.

## 4. Rôles et droits (vérifiés CÔTÉ SERVEUR, jamais seulement dans l'UI)

| Action | Enfant (servant ou servante) | Parent | Animateur | Admin |
| --- | --- | --- | --- | --- |
| Voir une fiche | La sienne | Celles de ses enfants | Toutes | Toutes |
| Créer une fiche | — | — | Oui | Oui |
| Valider un acquis / grade | — | — | Oui | Oui |
| Donner / retirer l'autorisation | 15 ans et plus : la sienne | Oui (moins de 15 ans) | — | — |
| Demander export / suppression | 15 ans et plus : sa fiche | Oui | — | Exécute |
| Gérer les comptes animateurs | — | — | — | Oui |
| Consulter le journal | — | — | — | Oui |

Création des comptes :

1. **Admin** : premier créé par script au déploiement ; au moins 2 admins ; double authentification (TOTP) obligatoire.
2. **Animateur** : invité par e-mail par un admin ; TOTP obligatoire.
3. **Parent** : l'animateur crée la fiche de l'enfant et remet au parent un code d'invitation papier (usage unique, 14 jours). Le parent crée son compte (e-mail + mot de passe) et coche l'autorisation parentale. Un parent peut être lié à plusieurs enfants.
4. **Enfant** : pas de compte par défaut avant 15 ans (consultation via le parent). Si besoin : identifiant non nominatif (ex. `serv-0427`) créé par l'animateur, activé après accord parental (moins de 15 ans ; entre 15 et 17 ans avec un parent lié : à la demande du parent) puis acceptation de la notice par la personne elle-même (15 ans et plus) ; pas d'e-mail avant 15 ans ; réinitialisation du mot de passe par l'animateur, le parent, ou par lien à l'e-mail du jeune.

5. **Droits d'animateur pour un compte servant** : l'admin peut donner à un compte servant (identifiant `serv-XXXX`) les droits d'animateur (`users.droits_animateur`), **dès que toutes les étapes de Thuriféraire (servants) ou de Capeline d'honneur (capelines) sont validées**, sans attendre la remise de l'insigne — vérifié côté serveur. La personne garde sa fiche en lecture seule et peut agir comme un animateur sur **les autres** fiches, jamais sur la sienne (vérifié côté serveur) — seule exception : se remettre son insigne quand toutes ses étapes ont été validées par un autre membre de l'équipe, car la remise se fait en cérémonie. TOTP obligatoire et session de 12 h dès que les droits sont actifs ; retrait des droits = déconnexion forcée.

6. **Accord du parent pour les droits d'animateur d'un mineur** : le parent le donne (ou le retire) depuis la fiche de son enfant ; s'il n'a pas de compte, l'équipe adulte note « accord du parent recueilli ». Vérifié côté serveur avant que l'admin puisse donner les droits ; retrait de l'accord = retrait des droits.
7. **Téléphones des parents** : visibles par les animateurs et admins ; par un compte servant avec droits d'animateur seulement si l'admin le permet (bouton dans « Équipe »), jamais sur sa propre fiche.
8. **Attester un âge** (année des 15 ou des 18 ans) : animateurs et admins ; un compte servant avec droits d'animateur seulement si l'admin le permet (bouton « Attester les âges » dans « Équipe », `users.attester_ages`), jamais pour soi-même. Retrait des droits d'animateur = retrait de cette permission.

Mots de passe (recommandation CNIL 2022) : 12 caractères min. avec 2FA, 14 sinon ; blocage temporaire après échecs (identifiant ; codes d'invitation) ; connexion gardée **15 jours** sur l'appareil pour parent et enfant (12 h animateur/admin), mot de passe redemandé à chaque réouverture. Mot de passe provisoire (compte servant créé ou réinitialisé) à changer à la première connexion. Oubli : parent / équipe → lien par e-mail ; servant → lien à son e-mail s'il en a un (15 ans et plus ; connexion aussi possible avec cet e-mail), sinon à l'e-mail des parents (moins de 18 ans), sinon l'animateur réinitialise ; le parent peut aussi changer le mot de passe de son enfant depuis son espace (provisoire).

## 5. Modèle de données (indicatif)

- `servants` : id, nom, prenom, annee_naissance, parcours (`servants` = garçon | `capelines` = fille), lieu_id (ville de service), date_arret (null = en service) (garçons et filles, sans champ sexe) — le grade courant est déduit de `grades_obtenus`
- `users` : id, identifiant ou e-mail, hash du mot de passe, mot_de_passe_provisoire, role (`servant` | `parent` | `animateur` | `admin`), prenom / nom / telephone (parent uniquement ; téléphone facultatif), servant_id (si rôle servant), droits_animateur, voir_telephones et attester_ages (booléens, compte servant uniquement), email (compte servant de 15 ans et plus, saisi par la personne), notice (date, version, retire_le : accord personnel à partir de 15 ans), majorite (date, version, parents_voient), totp_secret, activation (jeton, expire), cree_le
- `liens_parent` : parent_user_id, servant_id, date_consentement, version_notice, retire_le, masque_le (choix du jeune majeur) — plusieurs parents par enfant
- `servants` (compléments) : attestations (15 / 18 ans : date, par), demande_compte (date, parent), accord_droits_animateur (date, par, via parent | équipe), deblocage_le
- `appareils` (jeton cookie, user_id, expire, mfa_ok), `sessions` (jeton d'onglet, appareil), `liens_mdp` (jeton, user_id, expire, provisoire)
- `acquis` : id, servant_id, competence_id, date, validateur_id
- `grades_obtenus` : servant_id, grade_id, date, validateur_id
- `invitations` : code, servant_id, expire_le, utilise_le, cree_par
- `demandes` : id, type (export | suppression), servant_id, demandeur_id (parent ou servant de 15 ans et plus), date, statut
- `parcours` / `grades` / `competences` / `lieux` : référentiels gérés par l'admin (lieux = villes de service : Lieusaint, Moissy-Cramayel)
- `journal` : id, user_id, action, cible, date

## 6. Écrans à esquisser

- **Connexion** (identifiant ou e-mail + mot de passe ; code 2FA pour animateur/admin).
- **Parent** : saisie du code d'invitation, autorisation parentale, liste de ses enfants, fiche de chaque enfant.
- **Enfant** : sa fiche (grade actuel, acquis validés, prochaines étapes).
- **Animateur** : liste des servants et servantes, création d'une fiche, génération d'un code d'invitation parent, validation d'un acquis ou d'un grade.
- **Admin** : gestion des comptes animateurs, référentiels (grades, compétences, rôles liturgiques), journal, export et suppression d'une fiche.

## 7. PWA et hors ligne

- Le service worker met en cache l'application (pages, styles, icônes), **pas les données des autres enfants**.
- Seule la fiche de l'enfant connecté (ou des enfants du parent) peut être gardée hors ligne.
- Écrans animateur et admin : en ligne uniquement.
- La déconnexion efface le cache de données et le jeton de session.

## 8. Code et sécurité

- Dépôt Git privé dans une organisation créée avec l'e-mail de la paroisse. Jamais de données réelles, d'export ni de secret dans le dépôt (`.env` dans `.gitignore`, analyse de secrets activée, branche principale protégée, Dependabot).
- Sécurité HTTP : HTTPS, HSTS, Content-Security-Policy, X-Content-Type-Options, Referrer-Policy.
- Code sous licence libre (MIT ou AGPL), propriété de la paroisse.
- README : installation, lancement, structure du projet.

## 9. Reste à définir

- [ ] Hébergement (décision du DPO attendue).
- [x] Liste des grades et compétences (extraite des deux carnets) — rôles liturgiques à compléter.
- [ ] Données à caractère religieux : avec le DPO.
- [ ] **E-mail des 15 ans et plus** (mis en place dans l'esquisse, **à faire valider par le DPO avant toute donnée réelle**) : obligatoire sans parent lié ou à 18 ans, facultatif sinon (section 3). Comme le parent, la personne saisit elle-même son e-mail après avoir accepté la notice, jamais l'animateur. Usage limité à la connexion et à la réinitialisation du mot de passe (y compris le remplacement du mot de passe provisoire, par lien envoyé à cet e-mail), sans aucune communication. Sans e-mail : changement par le parent lié depuis son espace, sinon par l'animateur. Garde-fous proposés : vraiment facultatif (l'identifiant `serv-XXXX` reste utilisable), e-mail vérifié par lien, supprimable à tout moment. Point d'attention : souvent nominatif, il relie directement l'identité du jeune à son appartenance religieuse. Si accord : mettre à jour le registre, l'AIPD et la notice (version 15 ans et plus).
- [ ] Âge de 15 ans : seule l'année de naissance est connue, donc l'autorisation parentale reste exigée pendant l'année des 15 ans. À confirmer avec le DPO. Solution retenue par l'équipe : **attestation de l'animateur** (vérifiée avec le jeune et son parent, sans pièce d'identité), par un bouton avec confirmation, tracée au journal ; elle ne sert que pendant l'année ambiguë (15 ans, et 18 ans). Un servant-animateur ne peut attester que si l'admin le lui permet.
- [ ] **Autorisation avec deux parents liés** (père et mère, chacun son compte) : si l'un donne l'autorisation et l'autre la retire, le suivi continue-t-il (une autorisation suffit, comme aujourd'hui) ou est-il suspendu (proposition : le retrait d'un seul parent suspend le suivi, par prudence) ? Même question pour l'accord demandé à un parent pour un compte servant entre 15 et 17 ans.
- [ ] **Nom, prénom et téléphone des parents** (demandés dans le mail au DPO ; téléphone non obligatoire tant qu'il n'a pas validé) : pour pouvoir prévenir la famille. Visibles par les animateurs et admins, et par les comptes servant avec droits d'animateur **seulement si l'admin le leur permet** (enfants parfois confiés à un servant-animateur sans animateur adulte). Le téléphone de l'enfant reste interdit (et inutile même à 18 ans et plus : on prévient la famille). Si accord : mettre à jour le registre, l'AIPD et la notice.
- [ ] Circuit de validation des grades (qui valide quoi, double validation ?).
- [ ] Arrêt / reprise du service : aujourd'hui animateur **et** admin peuvent le faire (tracé au journal) — à confirmer.
- [ ] AIPD : requise ou non, et qui la rédige.
- [ ] Texte de la notice d'information et du formulaire d'autorisation parentale.
- [ ] Licence (MIT ou AGPL).

## 10. Consignes pour l'assistant de code

- Respecter strictement la minimisation (section 3) : ne jamais ajouter de champ personnel sans validation, y compris un champ sexe ou genre séparé (le `parcours` en tient lieu).
- Interface inclusive : garçons et filles (servant / servante).
- Toute route d'API vérifie le rôle **et** le lien avec la fiche (enfant = sa fiche ; parent = ses enfants ; compte servant avec droits d'animateur = toutes les fiches en lecture, mais jamais de modification de la sienne, sauf la remise de son insigne).
- Données de test uniquement fictives.
- Ne jamais committer de secret ni d'export de base.
- Pas de dépendance à un hébergeur précis tant que le DPO n'a pas tranché.
