// Fiche d'un servant ou d'une servante — partagée par tous les rôles.
//
// Deux présentations :
//  - FAMILLE (enfant connecté, parent) : simple et encourageante. L'enfant est tutoyé,
//    le parent lit des phrases à la 3ᵉ personne. On montre d'abord ce qu'il reste à apprendre.
//  - ÉQUIPE (animateur, admin) : liste complète avec les boutons « Valider ».
// Les boutons affichés dépendent du rôle, mais chaque action est revérifiée par le serveur.

import { servants, acquis, invitations, comptesServant, compte, consentement, demandes, droitsAnimateur, admin, MODE_ESQUISSE } from '../api/index.js';
import { LIEUX } from '../data/lieux.js';
import { CATEGORIES } from '../data/referentiel.js';
import { chapitreManuel } from '../data/manuel.js';
import { html, date, insigne, progression, CONSENTEMENT, accordValable, erreur, toast, confirmer, icone, pluriel } from '../ui.js';

const ordreCategories = Object.keys(CATEGORIES);
const COURT = { priere: 'Prière', connaissance: 'Connaissance', service: 'Service' };
const minuscule = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Formulations selon la personne qui lit la fiche. */
function voix(f, user) {
  const tu = user.role === 'servant' && f.id === user.servantId; // on ne tutoie que sur SA propre fiche
  const p = f.prenom;
  return {
    tu,
    titre: tu ? `Bonjour ${p} !` : `${p} ${f.nom}`,
    statut: (grade, prochain) => grade.id
      ? (tu ? html`Tu es <strong>${grade.nom}</strong>` : html`${p} est <strong>${grade.nom}</strong>`)
      : (tu ? html`Tu prépares ton premier grade : <strong>${prochain}</strong>` : html`${p} prépare son premier grade : <strong>${prochain}</strong>`),
    objectif: tu ? 'Ton prochain objectif' : 'Prochain objectif',
    reste: (n, g) => (tu ? `Encore ${pluriel(n, 'étape', 'étapes')} et tu deviens ${g} !` : `Encore ${pluriel(n, 'étape', 'étapes')} pour devenir ${g}.`),
    complet: (g) => (tu ? `Bravo, tout est validé ! Tu vas bientôt recevoir ton insigne (${minuscule(g.insigne)}).` : `Tout est validé : ${p} va bientôt recevoir son insigne (${minuscule(g.insigne)}).`),
    pret: (g) => (tu
      ? html`<strong>Bravo, tout est validé pour ${g.nom} !</strong> L’équipe te remettra bientôt ton insigne (${minuscule(g.insigne)}). En attendant, tu peux déjà avancer vers le grade suivant.`
      : html`<strong>Tout est validé pour ${g.nom} !</strong> ${p} recevra bientôt son insigne (${minuscule(g.insigne)}). En attendant, ${p} peut déjà avancer vers le grade suivant.`),
    roles: tu ? 'À la messe, tu peux être' : `À la messe, ${p} peut être`,
    aTravailler: tu ? 'Ce que tu dois encore apprendre' : 'Ce qu’il reste à apprendre',
    reussites: tu ? 'Tes dernières réussites' : 'Dernières réussites',
    chemin: tu ? 'Ton chemin' : 'Son chemin',
  };
}

// ---------------------------------------------------------------- éléments communs

function lienManuel(libelle) {
  const c = chapitreManuel(libelle);
  return c ? html`<a class="lien-manuel" href="#/manuel/${c.id}" title="Manuel : ${c.titre}">${icone('livre')} Réviser</a>` : '';
}

const estComplet = (g) => g.competences.every((c) => c.acquis);
/** Grade en cours d'apprentissage : le premier non remis dont il reste des étapes.
 *  Un grade terminé mais pas encore remis ne bloque pas : on passe déjà au suivant. */
const gradeEnCours = (f) => f.grades.find((g) => !g.obtenu && !estComplet(g));
/** Grades terminés dont l'insigne n'a pas encore été remis par l'équipe. */
const gradesARemettre = (f) => f.grades.filter((g) => !g.obtenu && estComplet(g));

/** Liste d'étapes rangée par catégorie (prière, connaissance, service), avec le lien vers le manuel. */
function listeParCategorie(competences) {
  return ordreCategories.map((cat) => {
    const liste = competences.filter((c) => c.categorie === cat);
    if (!liste.length) return '';
    return html`<div class="groupe">
      <h4 class="groupe__titre"><span aria-hidden="true">${CATEGORIES[cat].icone}</span> ${CATEGORIES[cat].nom}</h4>
      <ul class="a-faire">${liste.map((c) => html`<li class="${c.acquis ? 'a-faire--fait' : ''}">
        <span class="a-faire__puce" aria-hidden="true">${c.acquis ? '✓' : ''}</span>
        <span class="a-faire__texte">${c.libelle}${c.role ? html` <span class="puce-role">${c.role}</span>` : ''}${c.acquis ? html`<small class="a-faire__date">validé le ${date(c.acquis.date)}</small>` : ''}</span>
        ${lienManuel(c.libelle)}
      </li>`)}</ul>
    </div>`;
  });
}

function resumeCategories(competences) {
  return html`<div class="categories-resume">${ordreCategories.map((cat) => {
    const liste = competences.filter((c) => c.categorie === cat);
    if (!liste.length) return '';
    const faits = liste.filter((c) => c.acquis).length;
    return html`<div class="cat-tuile ${faits === liste.length ? 'cat-tuile--fini' : ''}">
      <span class="cat-tuile__icone" aria-hidden="true">${CATEGORIES[cat].icone}</span>
      <span class="cat-tuile__nom">${COURT[cat]}</span>
      <span class="cat-tuile__compte">${faits === liste.length ? '✓ fini' : `${faits} / ${liste.length}`}</span>
    </div>`;
  })}</div>`;
}

/** Frise horizontale des grades : fait / objectif actuel / à venir. */
function chemin(f, v) {
  const prochain = gradeEnCours(f);
  const etapes = f.grades.map((g) => ({ nom: g.nom, couleur: g.couleur, fait: !!g.obtenu, pret: !g.obtenu && estComplet(g), actuel: g === prochain, date: g.obtenu?.date }));
  return html`<section class="carte carte--chemin">
    <h2>${v.chemin}</h2>
    <ol class="chemin">${etapes.map((e) => html`<li class="chemin__etape ${e.fait || e.pret ? 'chemin__etape--fait' : ''} ${e.actuel ? 'chemin__etape--actuel' : ''}">
      <span class="insigne insigne--${e.couleur}"></span>
      <span class="chemin__nom">${e.nom}</span>
      ${e.actuel ? html`<span class="chemin__badge">objectif</span>` : ''}
      ${e.pret ? html`<span class="chemin__badge chemin__badge--pret">✓ validé</span>` : ''}
      ${e.fait ? html`<span class="chemin__date">${date(e.date)}</span>` : ''}
    </li>`)}</ol>
  </section>`;
}

function entete(f, user, v) {
  // Le parent peut donner son autorisation, sauf si son enfant de 15 ans et plus a déjà fait son propre choix.
  const parentSansAccord = user.role === 'parent' && !f.majeur && !accordValable(f.consentement.statut) && f.consentement.par !== 'personnel';
  return html`<section class="carte heros">
    <span class="insigne insigne--grand insigne--${f.grade.couleur}"></span>
    <div class="heros__texte">
      <h1>${v.titre}</h1>
      <p class="heros__statut">${v.statut(f.grade, f.grades.find((g) => !g.obtenu)?.nom ?? '')}</p>
      <p class="heros__parcours">${f.parcours.nom}${f.grade.insigne ? ` · ${f.grade.insigne}` : ''} · ${v.tu ? 'tu sers' : 'sert'} à <strong>${f.lieu.nom}</strong></p>
      ${f.roles.length ? html`<p class="roles"><span>${v.roles} :</span> ${f.roles.map((r) => html`<span class="puce-role">${r}</span>`)}</p>` : ''}
    </div>
    <div class="heros__etat">
      ${f.enService ? html`<span class="pastille pastille--ok">En service</span>` : html`<span class="pastille pastille--arret">Arrêté·e depuis le ${date(f.dateArret)}</span>`}
      ${!v.tu ? CONSENTEMENT[f.consentement.statut] : ''}
    </div>
    ${parentSansAccord ? html`<div class="heros__alerte">
        <p><strong>Votre autorisation est nécessaire</strong> pour que la paroisse puisse suivre la progression de ${f.prenom}.</p>
        <button class="bouton" data-action="consentement" data-donne="1">Donner mon autorisation</button>
      </div>` : ''}
    ${f.dateArret ? html`<p class="encadre encadre--alerte heros__alerte">Service arrêté le ${date(f.dateArret)}. Sans reprise, la fiche sera supprimée automatiquement le ${date(f.suppressionLe)}.</p>` : ''}
  </section>`;
}

// ---------------------------------------------------------------- présentation FAMILLE

function objectifFamille(f, v) {
  const prets = gradesARemettre(f);
  const g = gradeEnCours(f);
  const annonce = prets.length ? html`<p class="encadre encadre--ok">${v.pret(prets[prets.length - 1])}</p>` : '';
  if (!g && prets.length) return html`<section class="carte objectif">${annonce}</section>`;
  if (!g) return html`<section class="carte objectif objectif--fini"><h2>${icone('etoile')} Parcours terminé !</h2><p>Tous les grades ont été obtenus. Merci pour ce beau service.</p></section>`;
  const faits = g.competences.filter((c) => c.acquis);
  const reste = g.competences.filter((c) => !c.acquis);
  return html`<section class="carte objectif">
    ${annonce}
    <p class="objectif__surtitre">${v.objectif}</p>
    <h2 class="objectif__titre">${insigne(g, f.parcours)} ${g.nom} <small>${g.insigne}</small></h2>
    <div class="jauge">${progression(faits.length, g.competences.length, 'Progression vers ' + g.nom)}</div>
    <p class="objectif__message">${reste.length ? v.reste(reste.length, g.nom) : v.complet(g)}</p>
    ${resumeCategories(g.competences)}

    ${reste.length ? html`<h3 class="sous-titre">${v.aTravailler}</h3>${listeParCategorie(reste)}` : ''}

    ${faits.length ? html`<details class="deja-valide">
      <summary>✓ Déjà validé pour ce grade (${faits.length})</summary>
      ${listeParCategorie(faits)}
    </details>` : ''}
  </section>`;
}

function reussites(f, v) {
  const toutes = [...f.grades, ...f.distinctions].flatMap((g) => g.competences.filter((c) => c.acquis).map((c) => ({ ...c, grade: g.nom })));
  const obtenus = f.grades.filter((g) => g.obtenu).map((g) => ({ libelle: `${g.nom} obtenu !`, date: g.obtenu.date, grade: true }));
  const liste = [...toutes.map((c) => ({ libelle: c.libelle, date: c.acquis.date })), ...obtenus].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  if (!liste.length) return '';
  return html`<section class="carte">
    <h2>${icone('etoile')} ${v.reussites}</h2>
    <ul class="reussites">${liste.map((r) => html`<li class="${r.grade ? 'reussites__grade' : ''}"><span>${r.libelle}</span><small>${date(r.date)}</small></li>`)}</ul>
  </section>`;
}

function aideFamille(f, v) {
  return html`<section class="carte carte--douce">
    <h2>Comment ça marche ?</h2>
    <ol class="aide-etapes">
      <li>${v.tu ? 'Tu apprends' : `${f.prenom} apprend`} les étapes : prière, connaissance de la messe et service.</li>
      <li>L’animateur ou l’animatrice les valide au fur et à mesure.</li>
      <li>Quand tout est validé, ${v.tu ? 'tu reçois' : `${f.prenom} reçoit`} ${f.parcours.insigne === 'ruban' ? 'un nouveau ruban' : 'un nouveau cordon'} !</li>
    </ol>
  </section>`;
}

/** Bloc « données » : pour le parent, ou pour le servant de 15 ans et plus sur sa propre fiche (tutoiement). */
function donnees(f, v) {
  const s = f.consentement.statut;
  // Le servant de 15 ans et plus gère son accord ; le parent ne gère que le sien (moins de 15 ans ou pas encore de choix personnel).
  const choixPerso = s === 'personnel' || f.consentement.par === 'personnel';
  const peutRetirer = v.tu ? s === 'personnel' : s === 'donne';
  return html`<section class="carte">
    <h2>${icone('bouclier')} ${v.tu ? 'Tes données' : 'Données et autorisation'}</h2>
    <p>${CONSENTEMENT[s]}</p>
    ${f.consentement.date ? html`<p class="aide">${accordValable(s) ? 'Donné' : 'Retiré'} le ${date(f.consentement.date)}.</p>` : ''}
    ${v.tu && f.majeur ? choixParents(f) : ''}
    ${v.tu && accordValable(s) ? blocEmail(f) : ''}
    ${!v.tu && choixPerso ? html`<p class="aide">À partir de 15 ans, ${f.prenom} donne ou retire son accord personnellement.</p>` : ''}
    <p class="aide">${v.tu
      ? 'Seuls toi, tes parents s’ils sont liés à ta fiche, et l’équipe d’animation voyez cette fiche. Rien n’est transmis à l’extérieur de la paroisse.'
      : `Seuls vous, ${f.prenom} et l’équipe d’animation voyez cette fiche. Rien n’est transmis à l’extérieur de la paroisse.`}</p>
    <details class="gerer">
      <summary>${v.tu ? 'Gérer mes données' : 'Gérer les données'}</summary>
      <div class="actions">
        <button class="bouton bouton--secondaire" data-demande="export">Recevoir une copie des données</button>
        ${peutRetirer ? html`<button class="bouton bouton--discret" data-action="consentement" data-donne="">${v.tu ? 'Retirer mon accord' : 'Retirer mon autorisation'}</button>` : ''}
        <button class="bouton bouton--danger" data-demande="suppression">Demander la suppression de la fiche</button>
      </div>
      <p class="aide">Un administrateur traite les demandes en moins d’un mois.</p>
    </details>
  </section>`;
}

/** E-mail du compte (15 ans et plus, sur sa propre fiche) : saisi et modifié uniquement par la personne. */
function blocEmail(f) {
  return html`<details class="gerer" ${!f.email && f.emailObligatoire ? 'open' : ''}>
    <summary>Mon e-mail : ${f.email ?? 'aucun'}</summary>
    <p class="aide">${f.emailObligatoire
      ? 'Obligatoire pour toi (pas de parent lié à ta fiche, ou 18 ans) : il sert uniquement à récupérer ton compte si tu oublies ton mot de passe.'
      : 'Facultatif : il sert uniquement à te connecter et à récupérer ton mot de passe. Aucun autre message ne t’est envoyé.'}</p>
    <form class="formulaire" id="f-email">
      <label>Adresse e-mail <input name="email" type="email" autocomplete="email" value="${f.email ?? ''}" required></label>
      <button class="bouton bouton--petit bouton--secondaire" type="submit">Enregistrer</button>
    </form>
    ${f.email && !f.emailObligatoire ? html`<button class="bouton bouton--discret" data-action="email-supprimer">Supprimer mon e-mail</button>` : ''}
  </details>`;
}

/** Parent : compte de son enfant (demande, mot de passe) et accord pour les droits d'animateur. */
function compteEnfant(f) {
  if (f.majeur) return '';
  const a = f.accordDroitsAnimateur;
  return html`<section class="carte">
    <h2>${icone('personne')} Compte de ${f.prenom}</h2>
    ${f.compteServant
      ? html`<p>${f.prenom} se connecte avec l’identifiant <strong>${f.compteServant}</strong>.</p>
        <details class="gerer">
          <summary>${f.prenom} a oublié son mot de passe</summary>
          <form id="f-mdp-enfant" class="formulaire">
            <label>Nouveau mot de passe provisoire <small>(14 caractères minimum)</small>
              <input name="motDePasse" type="password" minlength="14" required autocomplete="new-password">
            </label>
            <p class="aide">À sa prochaine connexion, ${f.prenom} devra le remplacer par un mot de passe à lui ou à elle.</p>
            <button class="bouton bouton--petit" type="submit">Enregistrer</button>
          </form>
        </details>`
      : f.demandeCompte
        ? html`<p class="aide">Demande envoyée le ${date(f.demandeCompte.date)} : l’animateur ou l’animatrice créera l’identifiant de ${f.prenom} et vous le remettra.</p>`
        : accordValable(f.consentement.statut)
          ? html`<p class="aide">Par défaut, vous suivez ${f.prenom} depuis votre compte. ${f.prenom} peut aussi avoir son propre accès (identifiant sans nom).
              ${f.autonome ? `Entre 15 et 17 ans, le compte n’est créé que si vous le demandez ; ${f.prenom} acceptera ensuite la notice et pourra ajouter son e-mail.` : ''}</p>
            <button class="bouton bouton--secondaire" data-action="demander-compte">Demander un compte pour ${f.prenom}</button>`
          : ''}
    ${f.compteServant && f.eligibleAnimateur ? html`<h3 class="sous-titre">Droits d’animateur</h3>
      <p class="aide">${f.prenom} a atteint le grade qui permet d’aider l’équipe : valider les étapes des autres servants et servantes (jamais les siennes).
        Cela lui donne accès aux fiches des autres enfants ; ${f.prenom} est tenu·e à la confidentialité.</p>
      ${a
        ? html`<p><span class="pastille pastille--ok">Accord donné le ${date(a.date)}</span></p>
          ${a.via === 'parent' ? html`<button class="bouton bouton--discret" data-action="accord-droits">Retirer mon accord</button>` : ''}`
        : html`<button class="bouton bouton--secondaire" data-action="accord-droits" data-donne="1">J’autorise ${f.prenom} à recevoir les droits d’animateur</button>`}` : ''}
  </section>`;
}

/** 18 ans et plus, sur sa propre fiche : choix de l'accès des parents. */
function choixParents(f) {
  const c = f.majorite?.choix;
  if (!c) return '';
  return html`<p class="aide">Tes parents ${c.parentsVoient ? 'peuvent voir' : 'ne voient plus'} ta fiche.
    <button class="bouton bouton--lien" data-action="choix-parents" data-voient="${c.parentsVoient ? '' : '1'}">${c.parentsVoient ? 'Ne plus leur montrer' : 'Leur montrer à nouveau'}</button></p>`;
}

function rendreFamille(f, user) {
  const v = voix(f, user);
  return html`
    ${user.role === 'parent' ? html`<p class="fil"><a href="#/parent">← Mes enfants</a></p>` : ''}
    ${f.horsLigne ? html`<p class="encadre">Hors ligne : données enregistrées le ${date(f.horsLigne)}.</p>` : ''}
    ${entete(f, user, v)}
    ${chemin(f, v)}
    <div class="grille-fiche">
      <div>
        ${objectifFamille(f, v)}
        ${historique(f, { equipe: false, titre: 'Détail de tous les grades', replie: true })}
      </div>
      <aside>
        ${reussites(f, v)}
        ${user.role === 'parent' ? compteEnfant(f) : ''}
        ${user.role === 'parent' || (v.tu && f.autonome) ? donnees(f, v) : ''}
        ${aideFamille(f, v)}
      </aside>
    </div>`;
}

// ---------------------------------------------------------------- présentation ÉQUIPE

function ligneEquipe(c, { equipe }) {
  return html`<li class="competence ${c.acquis ? 'competence--acquise' : ''}">
    <span class="competence__etat" aria-label="${c.acquis ? 'Validé' : 'À valider'}">${c.acquis ? '✓' : ''}</span>
    <span class="competence__libelle">${c.libelle}${c.role ? html` <span class="puce-role">${c.role}</span>` : ''}</span>
    <span class="competence__validation">
      ${lienManuel(c.libelle)}
      ${c.acquis ? html`<small>le ${date(c.acquis.date)} par ${c.acquis.validateur}</small>` : ''}
      ${equipe && !c.acquis ? html`<button class="bouton bouton--petit" data-valider="${c.id}">Valider</button>` : ''}
      ${equipe && c.acquis ? html`<button class="bouton bouton--lien" data-annuler="${c.id}" title="Corriger une erreur de saisie">Annuler</button>` : ''}
    </span>
  </li>`;
}

function blocEquipe(competences, opts) {
  return ordreCategories.map((cat) => {
    const liste = competences.filter((c) => c.categorie === cat);
    if (!liste.length) return '';
    const faits = liste.filter((c) => c.acquis).length;
    return html`<div class="categorie">
      <h4 class="categorie__titre"><span aria-hidden="true">${CATEGORIES[cat].icone}</span> ${CATEGORIES[cat].nom} <small>${faits}/${liste.length}</small></h4>
      <ul class="competences">${liste.map((c) => ligneEquipe(c, opts))}</ul>
    </div>`;
  });
}

function objectifEquipe(f, opts) {
  // Le PLUS HAUT grade terminé mais pas encore remis : sa remise enregistre aussi les grades inférieurs.
  const prets = gradesARemettre(f);
  const aRemettre = prets[prets.length - 1];
  const inclus = prets.slice(0, -1).map((g) => g.nom);
  const remise = aRemettre ? html`<p class="encadre encadre--ok">Toutes les étapes de ${aRemettre.nom} sont validées${inclus.length ? ` (ainsi que ${inclus.join(', ')})` : ''}.
      ${opts.equipe ? html`<button class="bouton" data-remettre="${aRemettre.id}">${icone('cadeau')} Remettre le grade de ${aRemettre.nom}</button>` : ''}
      <a href="#/animateur/insignes">Voir tous les insignes à remettre</a></p>` : '';
  const g = gradeEnCours(f);
  if (!g) return html`<section class="carte"><h2>${aRemettre ? 'Toutes les étapes sont validées' : 'Parcours terminé'}</h2>${remise}</section>`;
  const faits = g.competences.filter((c) => c.acquis).length;
  return html`<section class="carte">
    ${remise}
    <div class="carte__entete"><h2>À valider pour : ${insigne(g, f.parcours)} ${g.nom}</h2><small>${g.insigne}</small></div>
    ${progression(faits, g.competences.length, 'Progression vers ' + g.nom)}
    ${blocEquipe(g.competences, opts)}
  </section>`;
}

function historique(f, { equipe, titre = 'Tous les grades', replie = false }) {
  const contenu = html`
    <ol class="frise">${f.grades.map((g) => html`<li class="frise__etape ${g.obtenu ? 'frise__etape--fait' : ''}">
      ${insigne(g, f.parcours)}
      <details>
        <summary><strong>${g.nom}</strong>
          <small>${g.obtenu ? `Obtenu le ${date(g.obtenu.date)}` : `${g.competences.filter((c) => c.acquis).length} / ${g.competences.length} étapes`}</small>
        </summary>
        ${equipe ? blocEquipe(g.competences, { equipe: equipe && !g.obtenu }) : listeParCategorie(g.competences)}
      </details>
    </li>`)}</ol>
    ${f.distinctions.map((d) => html`<details class="distinction" ${d.obtenu ? 'open' : ''}>
      <summary><h3>Distinction diocésaine : ${d.nom}</h3>
        <small>${d.obtenu ? `Reçue le ${date(d.obtenu.date)}` : 'Pour les servants expérimentés : croix portée par les grands-clercs du diocèse.'}</small></summary>
      ${equipe ? blocEquipe(d.competences, { equipe }) : listeParCategorie(d.competences)}
      ${equipe && !d.obtenu && d.competences.every((c) => c.acquis) ? html`<button class="bouton" data-remettre="${d.id}">Remettre la croix de ${d.nom}</button>` : ''}
    </details>`)}`;
  return replie
    ? html`<details class="carte carte--repliable"><summary><h2>${titre}</h2></summary>${contenu}</details>`
    : html`<section class="carte"><h2>${titre}</h2>${contenu}</section>`;
}

/** 15-17 ans : avec un parent lié, compte seulement sur demande du parent ; sans parent lié, direct. */
const attendDemandeParent = (f) => f.autonome && !f.majeur && f.parentLie && !f.demandeCompte && !f.compteServant;

/** Alertes et actions liées à l'âge, au compte et aux droits (équipe). */
function blocAgeEtCompte(f, user) {
  const adulte = user.role === 'animateur' || user.role === 'admin';
  const m = f.majorite;
  const attendDemande = attendDemandeParent(f);
  const out = [];
  // Année ambiguë : l'animateur atteste l'âge après avoir vu le jeune et son parent.
  for (const age of [15, 18]) {
    if (f.ageIncertain[age]) out.push(html`<p class="encadre">Né·e en ${f.anneeNaissance} : ${f.prenom} a peut-être déjà ${age} ans (seule l’année est connue).
      ${f.peutAttester
        ? html`<button class="bouton bouton--petit bouton--secondaire" data-attester="${age}">${age} ans révolus vérifiés</button>`
        : html`<small>Un animateur ou une animatrice adulte peut l’attester.</small>`}</p>`);
  }
  // Passage à 18 ans
  if (m && !m.compte) out.push(html`<p class="encadre encadre--attention"><strong>${f.prenom} est majeur·e</strong> et n’a pas de compte : créez-le-lui.
    Il ou elle aura un mois pour accepter la notice et choisir si ses parents voient encore sa fiche.</p>`);
  if (m?.bloque) out.push(html`<p class="encadre encadre--alerte"><strong>Compte bloqué</strong> depuis le ${date(m.echeance)} : ${f.prenom} n’a pas fait son choix dans le mois suivant ses 18 ans.
    Ses parents n’ont plus accès à la fiche. Déblocage par un administrateur.
    ${user.role === 'admin' ? html`<button class="bouton bouton--petit" data-action="debloquer">Débloquer (nouveau délai d’un mois)</button>` : ''}</p>`);
  else if (m?.echeance) out.push(html`<p class="encadre encadre--attention"><strong>18 ans : notice et choix à faire</strong> avant le ${date(m.echeance)}
    (${pluriel(Math.max(0, Math.round((new Date(m.echeance) - new Date(f.aujourdhui)) / 864e5)), 'jour', 'jours')}). Prévenez ${f.prenom} : sans réponse, son compte sera bloqué et ses parents n’auront plus accès à sa fiche.</p>`);
  else if (m?.choix) out.push(html`<p class="aide">Majeur·e : notice acceptée le ${date(m.choix.date)} ; parents ${m.choix.parentsVoient ? 'gardent l’accès' : 'sans accès'} à la fiche.</p>`);
  // Compte servant
  if (f.demandeCompte && !f.compteServant) out.push(html`<p class="encadre encadre--attention">${f.demandeCompte.parNom} demande un compte pour ${f.prenom} (le ${date(f.demandeCompte.date)}).</p>`);
  if (!f.compteServant) {
    if (!f.autonome && f.consentement.statut !== 'donne') out.push(html`<p class="encadre">Moins de 15 ans : remettez un code d’invitation au parent pour recueillir son autorisation.</p>`);
    else if (attendDemande) out.push(html`<p class="encadre">15 à 17 ans avec un parent lié : son autorisation prévaut. Le compte sera créé
      quand le parent l’aura demandé depuis son espace (« Demander un compte »).</p>`);
    else if (f.autonome && !f.majeur && !f.parentLie) out.push(html`<p class="encadre">15 à 17 ans sans parent lié : créez directement son identifiant.
      ${f.prenom} acceptera la notice et enregistrera son e-mail (obligatoire) à sa première connexion.</p>`);
  } else if (f.autonome && !accordValable(f.consentement.statut) && !m) {
    out.push(html`<p class="encadre">${f.prenom} donnera son accord à sa prochaine connexion.</p>`);
  }
  // Droits d'animateur d'un mineur : accord du parent
  if (f.compteServant && !f.majeur && f.eligibleAnimateur) {
    const a = f.accordDroitsAnimateur;
    out.push(a
      ? html`<p class="aide">Droits d’animateur : accord du parent ${a.via === 'parent' ? `donné par ${a.parNom}` : `recueilli par ${a.parNom}`} le ${date(a.date)}.</p>`
      : html`<p class="encadre">Droits d’animateur possibles (grade atteint) : l’accord du parent est nécessaire.
        ${f.parentVisible ? 'Le parent le donne depuis la fiche de son enfant.' : ''}
        ${!f.parentVisible && adulte ? html`<button class="bouton bouton--petit bouton--secondaire" data-action="accord-recueilli">Accord du parent recueilli</button>` : ''}</p>`);
  }
  return out;
}

function panneauEquipe(f, user) {
  const attendDemande = attendDemandeParent(f);
  const adulte = user.role === 'animateur' || user.role === 'admin';
  const age15 = f.attestations[15] ? ' · 15 ans attestés' : '';
  const age18 = f.attestations[18] ? ' · 18 ans attestés' : '';
  const ligneParent = (p) => html`<li>${p.nom}${p.telephone ? html` · <a href="tel:${p.telephone}">${p.telephone.replace(/(\d{2})(?=\d)/g, '$1 ')}</a>` : ''}${p.masque ? html` <small>(n’a plus accès)</small>` : ''}</li>`;
  return html`<section class="carte">
    <h2>Actions</h2>
    <dl class="infos">
      <dt>Né·e en</dt><dd>${f.anneeNaissance} (${f.age - 1} ou ${f.age} ans)${age15}${age18}</dd>
      ${adulte ? html`<dt>Parents liés (${f.parents.length})</dt><dd>${f.parents.length ? html`<ul class="contacts">${f.parents.map(ligneParent)}</ul>` : 'Aucun'}</dd>` : ''}
      ${!adulte && f.parents ? html`<dt>Contacts des parents</dt><dd>${f.parents.length ? html`<ul class="contacts">${f.parents.filter((p) => !p.masque).map(ligneParent)}</ul>` : 'Aucun'}</dd>` : ''}
      <dt>Compte servant</dt><dd>${f.compteServant ?? 'Aucun'}</dd>
      ${f.compteServant && f.autonome ? html`<dt>E-mail</dt><dd>${f.aUnEmail ? 'Enregistré par la personne' : f.emailObligatoire ? 'Pas encore (obligatoire)' : 'Aucun (facultatif)'}</dd>` : ''}
      <dt>Codes actifs</dt><dd>${f.invitationsActives.length ? f.invitationsActives.map((i) => `${i.code} (→ ${date(i.expireLe)})`).join(', ') : 'Aucun'}</dd>
    </dl>
    <form class="ligne-formulaire" id="f-lieu">
      <label>Ville de service
        <select name="lieu">${LIEUX.map((l) => html`<option value="${l.id}" ${l.id === f.lieu.id ? 'selected' : ''}>${l.nom}</option>`)}</select>
      </label>
      <button class="bouton bouton--petit bouton--secondaire" type="submit">Enregistrer</button>
    </form>
    ${blocAgeEtCompte(f, user)}
    <div class="actions">
      ${!f.majeur ? html`<button class="bouton bouton--secondaire" data-action="invitation">Générer un code d’invitation parent</button>` : ''}
      ${!f.compteServant ? html`<button class="bouton bouton--secondaire" data-action="compte" ${(!f.autonome && f.consentement.statut !== 'donne') || attendDemande ? 'disabled' : ''}
          title="${!f.autonome && f.consentement.statut !== 'donne' ? 'Moins de 15 ans : nécessite l’autorisation parentale' : attendDemande ? '15-17 ans : le parent doit demander le compte' : ''}">Créer son identifiant</button>` : ''}
      ${f.compteServant ? html`<button class="bouton bouton--secondaire" data-action="reinit-mdp">Mot de passe oublié</button>` : ''}
      ${f.enService
        ? html`<button class="bouton bouton--discret" data-action="arret">Mettre en arrêt (ne sert plus)</button>`
        : html`<button class="bouton" data-action="reprise">Reprise du service</button>`}
    </div>
    <div id="papier"></div>
  </section>`;
}

function rendreEquipe(f, user) {
  const v = voix(f, user);
  const opts = { equipe: !f.dateArret };
  return html`
    <p class="fil"><a href="#/animateur">← Liste des servants et servantes</a></p>
    ${entete(f, user, v)}
    ${chemin(f, v)}
    <div class="grille-fiche">
      <div>
        ${objectifEquipe(f, opts)}
        ${historique(f, opts)}
      </div>
      <aside>${panneauEquipe(f, user)}</aside>
    </div>`;
}

// ---------------------------------------------------------------- actions

function monterFiche(f) {
  return (root, { rendre, user }) => {
    // Sur petit écran, la frise des grades défile jusqu'à l'objectif en cours.
    const actuel = root.querySelector('.chemin__etape--actuel');
    if (actuel) actuel.parentElement.scrollLeft = actuel.offsetLeft - actuel.parentElement.clientWidth / 2 + actuel.clientWidth / 2;
    const action = (fn, msg) => async (e) => {
      e.preventDefault();
      try {
        if ((await fn(e)) === false) return; // annulé par l'utilisateur
        if (msg) toast(msg);
        await rendre();
      } catch (err) { erreur(err); }
    };
    root.querySelectorAll('[data-valider]').forEach((b) => b.addEventListener('click', action(() => acquis.valider(f.id, b.dataset.valider), 'Étape validée.')));
    root.querySelectorAll('[data-annuler]').forEach((b) => b.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: 'Annuler cette validation ?', message: 'À utiliser pour corriger une erreur de saisie.', ok: 'Oui, annuler' }))) return false;
      await acquis.annuler(f.id, b.dataset.annuler);
    }, 'Validation annulée.')));
    root.querySelectorAll('[data-remettre]').forEach((b) => b.addEventListener('click', action(() => acquis.remettreGrade(f.id, b.dataset.remettre), 'Grade remis. Félicitations !')));

    root.querySelector('[data-action="invitation"]')?.addEventListener('click', async () => {
      try {
        const r = await invitations.creer(f.id);
        root.querySelector('#papier').innerHTML = html`
          <div class="papier">
            <p class="papier__titre">Invitation – suivi des servants et servantes d’autel</p>
            <p>Pour suivre la progression de <strong>${r.prenom} ${r.nom}</strong> :</p>
            <ol><li>Ouvrez l’application de la paroisse</li><li>Touchez « J’ai un code d’invitation »</li><li>Saisissez ce code :</li></ol>
            <p class="papier__code">${r.code}</p>
            <p><small>Valable jusqu’au ${date(r.expireLe)} · une seule utilisation</small></p>
            <button class="bouton bouton--petit" data-action="imprimer">Imprimer</button>
          </div>`.toString();
        root.querySelector('[data-action="imprimer"]').addEventListener('click', () => window.print());
      } catch (err) { erreur(err); }
    });
    root.querySelector('[data-action="compte"]')?.addEventListener('click', async () => {
      try {
        const r = await comptesServant.creer(f.id);
        root.querySelector('#papier').innerHTML = html`<div class="papier">
          <p class="papier__titre">Compte de ${f.prenom}</p>
          <p>Identifiant : <strong>${r.identifiant}</strong><br>Mot de passe provisoire : <code>${r.motDePasse}</code></p>
          <p><small>À remettre en main propre. À la première connexion, ${f.prenom} choisit son propre mot de passe.
            En cas d’oubli : ses parents le changent depuis leur espace, ou l’animateur le réinitialise.</small></p></div>`.toString();
      } catch (err) { erreur(err); }
    });
    root.querySelector('[data-action="reinit-mdp"]')?.addEventListener('click', async () => {
      if (!(await confirmer({ titre: `Mot de passe oublié par ${f.prenom} ?`, message: 'Un lien sera envoyé à son e-mail ou à celui de ses parents. Sans e-mail, un nouveau mot de passe provisoire s’affichera ici, à lui remettre en main propre.', ok: 'Réinitialiser' }))) return;
      try {
        const r = await comptesServant.reinitialiser(f.id);
        root.querySelector('#papier').innerHTML = (r.mode === 'papier'
          ? html`<div class="papier"><p class="papier__titre">Nouveau mot de passe de ${f.prenom}</p>
              <p>Identifiant : <strong>${r.identifiant}</strong><br>Mot de passe provisoire : <code>${r.motDePasse}</code></p>
              <p><small>À remettre en main propre ; à changer à la prochaine connexion.</small></p></div>`
          : html`<div class="papier"><p class="papier__titre">Lien envoyé par e-mail</p>
              <ul>${r.envois.map((e) => html`<li>À ${e.a}${MODE_ESQUISSE ? html` — <a href="${e.lien}">(esquisse) ouvrir le lien</a>` : ''}</li>`)}</ul></div>`).toString();
      } catch (err) { erreur(err); }
    });
    root.querySelectorAll('[data-attester]').forEach((b) => b.addEventListener('click', action(async () => {
      const age = Number(b.dataset.attester);
      if (!(await confirmer({ titre: `${f.prenom} a ${age} ans révolus ?`, message: `Confirmez avoir vérifié avec ${f.prenom} et son parent que son anniversaire des ${age} ans est passé. Cette attestation est enregistrée à votre nom dans le journal.`, ok: `Oui, ${age} ans révolus` }))) return false;
      await servants.attesterAge(f.id, age);
    }, 'Âge attesté.')));
    root.querySelector('[data-action="debloquer"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: `Débloquer le compte de ${f.prenom} ?`, message: `${f.prenom} aura un nouveau mois pour accepter la notice et faire son choix pour ses parents.`, ok: 'Débloquer' }))) return false;
      await admin.debloquerMajeur(f.id);
    }, 'Compte débloqué.'));
    root.querySelector('[data-action="accord-recueilli"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: 'Accord du parent recueilli ?', message: `Confirmez que le parent de ${f.prenom} accepte qu’il ou elle reçoive les droits d’animateur (accès aux fiches des autres enfants). Enregistré à votre nom dans le journal.`, ok: 'Oui, le parent est d’accord' }))) return false;
      await droitsAnimateur.accordRecueilli(f.id);
    }, 'Accord enregistré.'));
    // ---- parent
    root.querySelector('[data-action="demander-compte"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: `Un compte pour ${f.prenom} ?`, message: `${f.prenom} pourra se connecter seul·e avec un identifiant sans nom (serv-XXXX), sans e-mail. L’animateur ou l’animatrice le créera et vous le remettra.`, ok: 'Demander' }))) return false;
      await comptesServant.demander(f.id);
    }, 'Demande envoyée à l’équipe.'));
    root.querySelector('#f-mdp-enfant')?.addEventListener('submit', action(async (e) => {
      await comptesServant.motDePasseParParent(f.id, new FormData(e.target).get('motDePasse'));
    }, `Mot de passe provisoire enregistré : transmettez-le à ${f.prenom}.`));
    root.querySelector('[data-action="accord-droits"]')?.addEventListener('click', action(async (e) => {
      const donne = !!e.currentTarget.dataset.donne;
      const ok = donne
        ? await confirmer({ titre: 'Donner votre accord ?', message: `${f.prenom} pourra, si l’administrateur le décide, valider les étapes des autres servants et servantes et voir leurs fiches. La double authentification lui sera demandée.`, ok: 'J’autorise' })
        : await confirmer({ titre: 'Retirer votre accord ?', message: `${f.prenom} perdra immédiatement ses droits d’animateur.`, ok: 'Retirer', danger: true });
      if (!ok) return false;
      await droitsAnimateur.accordParent(f.id, donne);
    }, 'Choix enregistré.'));
    // ---- majeur·e : accès des parents
    root.querySelector('[data-action="choix-parents"]')?.addEventListener('click', action(async (e) => {
      const voient = !!e.currentTarget.dataset.voient;
      if (!(await confirmer({ titre: voient ? 'Montrer ta fiche à tes parents ?' : 'Ne plus montrer ta fiche à tes parents ?', ok: 'Confirmer' }))) return false;
      await consentement.choixMajorite(f.id, voient);
    }, 'Choix enregistré.'));
    root.querySelector('[data-action="arret"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: `${f.prenom} ne sert plus ?`, message: 'Plus aucune étape ne pourra être validée. Sans reprise du service, la fiche sera supprimée automatiquement dans un an.', ok: 'Mettre en arrêt', danger: true }))) return false;
      await servants.arreter(f.id);
    }, 'Arrêt enregistré.'));
    root.querySelector('[data-action="reprise"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: `${f.prenom} reprend son service ?`, message: 'La fiche redevient active et la suppression programmée est annulée. Toute la progression est conservée.', ok: 'Confirmer la reprise' }))) return false;
      await servants.reprendre(f.id);
    }, 'Reprise du service enregistrée.'));
    root.querySelector('#f-lieu')?.addEventListener('submit', action(async (e) => {
      await servants.changerLieu(f.id, new FormData(e.target).get('lieu'));
    }, 'Ville enregistrée.'));

    const moi = !!user && user.role === 'servant' && user.servantId === f.id;
    root.querySelectorAll('[data-action="consentement"]').forEach((b) => b.addEventListener('click', action(async () => {
      const donne = !!b.dataset.donne;
      const ok = moi
        ? await confirmer({ titre: 'Retirer ton accord ?', message: 'Le suivi de ta progression sera suspendu. Tu ne verras plus ta fiche tant que tu n’auras pas redonné ton accord.', ok: 'Retirer', danger: true })
        : donne
          ? await confirmer({ titre: 'Donner votre autorisation ?', message: `Vous autorisez la paroisse à enregistrer la progression de ${f.prenom} (nom, prénom, année de naissance, grade et étapes validées). Vous pourrez la retirer à tout moment.`, ok: 'J’autorise' })
          : await confirmer({ titre: 'Retirer votre autorisation ?', message: `Le suivi de ${f.prenom} sera suspendu.`, ok: 'Retirer', danger: true });
      if (!ok) return false;
      await consentement.modifier(f.id, donne);
    }, 'Choix enregistré.')));
    root.querySelector('#f-email')?.addEventListener('submit', action((e) => compte.email(new FormData(e.target).get('email')), 'E-mail enregistré.'));
    root.querySelector('[data-action="email-supprimer"]')?.addEventListener('click', action(async () => {
      if (!(await confirmer({ titre: 'Supprimer ton e-mail ?', message: 'En cas d’oubli du mot de passe, il faudra passer par tes parents ou ton animateur.', ok: 'Supprimer', danger: true }))) return false;
      await compte.email('');
    }, 'E-mail supprimé.'));
    root.querySelectorAll('[data-demande]').forEach((b) => b.addEventListener('click', action(async () => {
      const t = b.dataset.demande;
      const ok = t === 'suppression'
        ? await confirmer({ titre: 'Supprimer la fiche ?', message: `Toute la progression ${moi ? 'de ta fiche' : `de ${f.prenom}`} sera effacée définitivement.`, ok: 'Demander la suppression', danger: true })
        : await confirmer({ titre: 'Recevoir une copie ?', message: `Un administrateur ${moi ? 'te transmettra' : 'vous transmettra'} toutes les données enregistrées sur cette fiche.`, ok: 'Envoyer la demande' });
      if (!ok) return false;
      await demandes.creer(f.id, t);
    }, 'Demande envoyée. Vous serez recontacté·e.')));
  };
}

export async function vue({ params, user }) {
  const f = await servants.fiche(params.id, { role: user.role, servantId: user.servantId });
  // Présentation « équipe » pour les autres fiches ; sa propre fiche reste en présentation servant.
  const equipe = (user.role === 'animateur' || user.role === 'admin' || user.droitsAnimateur) && f.id !== user.servantId;
  return { titre: `${f.prenom} ${f.nom}`, html: equipe ? rendreEquipe(f, user) : rendreFamille(f, user), monter: monterFiche(f) };
}

export async function vueMoi({ user }) {
  return vue({ params: { id: user.servantId }, user });
}
