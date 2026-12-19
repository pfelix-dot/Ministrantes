// Manuel numérique des servants et servantes — retranscrit du « Manuel des servants de messe
// et servantes de l’assemblée » (document de la paroisse, 36 pages). Données de référence,
// aucune donnée personnelle : ce fichier peut être mis en cache hors ligne.
//
// Le texte suit le manuel papier (`page` = page d’origine) ; seules les coquilles ont été
// corrigées et les formulations rendues mixtes (servants et servantes). Les illustrations
// d'origine ne sont pas reprises (droits) : les schémas utiles sont REDESSINÉS en SVG (img/manuel/).
//
// Mise en forme du champ `texte` (rendu par js/views/manuel.js, tout est échappé) :
//   ## Sous-titre           - élément de liste        1. liste numérotée
//   > ligne de prière       ! encadré « À retenir »   ~ source / référence
//   | a | b |  tableau (1re ligne = en-têtes)          {vert} pastille de couleur liturgique
//   **gras**  *italique*  [[id-chapitre|texte du lien]]   [img:fichier.svg|légende] schéma
// `mots` : expressions qui relient une compétence du carnet à ce chapitre (bouton « Réviser »).

export const THEMES = [
  { id: 'prieres', nom: 'Prières', icone: '🕯️' },
  { id: 'messe', nom: 'La messe', icone: '⛪' },
  { id: 'eglise', nom: 'L’église et les objets', icone: '🏛️' },
  { id: 'service', nom: 'Servir à l’autel', icone: '🙌' },
  { id: 'annee', nom: 'L’année liturgique', icone: '📅' },
  { id: 'foi', nom: 'Grandir dans la foi', icone: '✝️' },
];

export const CHAPITRES = [
  // ------------------------------------------------------------------ Prières
  {
    id: 'prieres-de-base', theme: 'prieres', page: 3, titre: 'Notre Père, Je vous salue Marie, Je confesse à Dieu',
    mots: ['Notre Père', 'Je vous salue', 'Je confesse', 'Gloire au Père', 'Prier tous les jours', 'Prier matin et soir', 'Prier régulièrement', 'Ma prière tous les matins', 'ma prière tous les soirs'],
    texte: `
## Notre Père
> Notre Père, qui es aux cieux,
> que ton nom soit sanctifié,
> que ton règne vienne,
> que ta volonté soit faite sur la terre comme au ciel.
> Donne-nous aujourd’hui notre pain de ce jour.
> Pardonne-nous nos offenses,
> comme nous pardonnons aussi à ceux qui nous ont offensés.
> Et ne nous soumets pas à la tentation,
> mais délivre-nous du mal. Amen.

## Je vous salue Marie
> Je vous salue, Marie, pleine de grâce ;
> le Seigneur est avec vous.
> Vous êtes bénie entre toutes les femmes
> et Jésus, le fruit de vos entrailles, est béni.
> Sainte Marie, Mère de Dieu,
> priez pour nous pauvres pécheurs,
> maintenant et à l’heure de notre mort. Amen.

## Je confesse à Dieu
> Je confesse à Dieu tout-puissant,
> je reconnais devant mes frères,
> que j’ai péché en pensée, en parole, par action et par omission ;
> *(en se frappant la poitrine)* oui, j’ai vraiment péché.
> C’est pourquoi je supplie la Vierge Marie,
> les anges et tous les saints,
> et vous aussi, mes frères,
> de prier pour moi le Seigneur notre Dieu.

Voir aussi : [[pater-noster|le Notre Père en latin]].`,
  },
  {
    id: 'pater-noster', theme: 'prieres', page: 29, titre: 'Pater noster (Notre Père en latin)',
    mots: ['Pater noster'],
    texte: `
> Pater noster, qui es in caelis,
> sanctificetur nomen tuum.
> Adveniat regnum tuum.
> Fiat voluntas tua, sicut in caelo et in terra.
> Panem nostrum quotidianum da nobis hodie,
> et dimitte nobis debita nostra,
> sicut et nos dimittimus debitoribus nostris.
> Et ne nos inducas in tentationem,
> sed libera nos a malo. Amen.`,
  },
  {
    id: 'chants-de-la-messe', theme: 'prieres', page: 5, titre: 'Kyrie, Gloria, Sanctus, Agnus Dei',
    mots: ['Kyrie', 'Sanctus', 'Agneau de Dieu', 'Agnus Dei', 'Gloria', 'Gloire à Dieu'],
    texte: `
Ces prières reviennent à chaque messe. Les connaître par cœur permet de les chanter avec l’assemblée.

## Kyrie (en grec et en français)
> Kyrie eléison — *Seigneur, prends pitié.*
> Christe eléison — *Ô Christ, prends pitié.*
> Kyrie eléison — *Seigneur, prends pitié.*

## Gloire à Dieu
On ne le chante pas pendant l’Avent, le Carême et aux messes des défunts.
> Gloire à Dieu au plus haut des cieux,
> et paix sur la terre aux hommes qu’il aime.
> Nous te louons, nous te bénissons, nous t’adorons,
> nous te glorifions, nous te rendons grâce pour ton immense gloire,
> Seigneur Dieu, Roi du ciel, Dieu le Père tout-puissant.
> Seigneur, Fils unique, Jésus-Christ,
> Seigneur Dieu, Agneau de Dieu, le Fils du Père ;
> toi qui enlèves le péché du monde, prends pitié de nous ;
> toi qui enlèves le péché du monde, reçois notre prière ;
> toi qui es assis à la droite du Père, prends pitié de nous.
> Car toi seul es saint, toi seul es Seigneur,
> toi seul es le Très-Haut, Jésus-Christ, avec le Saint-Esprit,
> dans la gloire de Dieu le Père. Amen.

## Gloria (en latin)
> Gloria in excelsis Deo,
> et in terra pax hominibus bonae voluntatis.
> Laudamus te, benedicimus te, adoramus te, glorificamus te,
> gratias agimus tibi propter magnam gloriam tuam,
> Domine Deus, Rex caelestis, Deus Pater omnipotens.
> Domine Fili unigenite, Jesu Christe,
> Domine Deus, Agnus Dei, Filius Patris,
> qui tollis peccata mundi, miserere nobis ;
> qui tollis peccata mundi, suscipe deprecationem nostram.
> Qui sedes ad dexteram Patris, miserere nobis.
> Quoniam tu solus Sanctus, tu solus Dominus, tu solus Altissimus, Jesu Christe,
> cum Sancto Spiritu in gloria Dei Patris. Amen.

## Sanctus (en français)
> Saint, saint, saint le Seigneur, Dieu de l’univers !
> Le ciel et la terre sont remplis de ta gloire.
> Hosanna au plus haut des cieux !
> Béni soit celui qui vient au nom du Seigneur.
> Hosanna au plus haut des cieux !

## Sanctus (en latin)
> Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth !
> Pleni sunt caeli et terra gloria tua.
> Hosanna in excelsis !
> Benedictus qui venit in nomine Domini.
> Hosanna in excelsis !

## Agneau de Dieu
> Agneau de Dieu, qui enlèves le péché du monde, prends pitié de nous.
> Agneau de Dieu, qui enlèves le péché du monde, prends pitié de nous.
> Agneau de Dieu, qui enlèves le péché du monde, donne-nous la paix.

## Agnus Dei (en latin)
> Agnus Dei, qui tollis peccata mundi, miserere nobis.
> Agnus Dei, qui tollis peccata mundi, miserere nobis.
> Agnus Dei, qui tollis peccata mundi, dona nobis pacem.`,
  },
  {
    id: 'symbole-des-apotres', theme: 'prieres', page: 9, titre: 'Je crois en Dieu (Symbole des Apôtres)',
    mots: ['Symbole des', 'Je crois en Dieu'],
    texte: `
> Je crois en Dieu, le Père tout-puissant,
> Créateur du ciel et de la terre.
> Et en Jésus-Christ, son Fils unique, notre Seigneur,
> qui a été conçu du Saint-Esprit,
> est né de la Vierge Marie,
> a souffert sous Ponce Pilate,
> a été crucifié, est mort et a été enseveli,
> est descendu aux enfers,
> le troisième jour est ressuscité des morts,
> est monté aux cieux,
> est assis à la droite de Dieu le Père tout-puissant,
> d’où il viendra juger les vivants et les morts.
> Je crois en l’Esprit Saint,
> à la sainte Église catholique,
> à la communion des saints,
> à la rémission des péchés,
> à la résurrection de la chair,
> à la vie éternelle. Amen.

Voir aussi : [[credo|le Credo (Symbole de Nicée-Constantinople)]].`,
  },
  {
    id: 'credo', theme: 'prieres', page: 33, titre: 'Le Credo (en français et en latin)',
    mots: ['Credo'],
    texte: `
Le Credo est la profession de foi chantée ou dite le dimanche. Pendant la phrase « et s’est fait homme » (*et homo factus est*), on s’incline.

## En français
> Je crois en un seul Dieu, le Père tout-puissant,
> créateur du ciel et de la terre, de l’univers visible et invisible.
> Je crois en un seul Seigneur, Jésus-Christ, le Fils unique de Dieu,
> né du Père avant tous les siècles :
> il est Dieu, né de Dieu, lumière, née de la lumière, vrai Dieu, né du vrai Dieu,
> engendré, non pas créé, de même nature que le Père ; et par lui tout a été fait.
> Pour nous les hommes, et pour notre salut, il descendit du ciel ;
> par l’Esprit Saint, il a pris chair de la Vierge Marie, et s’est fait homme.
> Crucifié pour nous sous Ponce Pilate, il souffrit sa passion et fut mis au tombeau.
> Il ressuscita le troisième jour, conformément aux Écritures,
> et il monta au ciel ; il est assis à la droite du Père.
> Il reviendra dans la gloire, pour juger les vivants et les morts ; et son règne n’aura pas de fin.
> Je crois en l’Esprit Saint, qui est Seigneur et qui donne la vie ;
> il procède du Père et du Fils ;
> avec le Père et le Fils, il reçoit même adoration et même gloire ;
> il a parlé par les prophètes.
> Je crois en l’Église, une, sainte, catholique et apostolique.
> Je reconnais un seul baptême pour le pardon des péchés.
> J’attends la résurrection des morts, et la vie du monde à venir. Amen.

## En latin
> Credo in unum Deum, Patrem omnipoténtem, factórem cæli et terræ, visibílium ómnium et invisibílium.
> Et in unum Dóminum Iesum Christum, Fílium Dei unigénitum,
> et ex Patre natum ante ómnia sǽcula.
> Deum de Deo, lumen de lúmine, Deum verum de Deo vero,
> génitum, non factum, consubstantiálem Patri : per quem ómnia facta sunt.
> Qui propter nos hómines et propter nostram salútem descéndit de cælis.
> Et incarnátus est de Spíritu Sancto ex María Vírgine, et homo factus est.
> Crucifíxus étiam pro nobis sub Póntio Piláto ; passus et sepúltus est,
> et resurréxit tértia die, secúndum Scriptúras,
> et ascéndit in cælum, sedet ad déxteram Patris.
> Et íterum ventúrus est cum glória, iudicáre vivos et mórtuos, cuius regni non erit finis.
> Et in Spíritum Sanctum, Dóminum et vivificántem, qui ex Patre Filióque procédit.
> Qui cum Patre et Fílio simul adorátur et conglorificátur : qui locútus est per prophétas.
> Et unam, sanctam, cathólicam et apostólicam Ecclésiam.
> Confíteor unum baptísma in remissiónem peccatórum.
> Et exspécto resurrectiónem mortuórum, et vitam ventúri sǽculi. Amen.`,
  },
  {
    id: 'angelus', theme: 'prieres', page: 21, titre: 'L’Angélus',
    mots: ['Angélus', 'Ange Gabriel'],
    texte: `
L’Angélus est une prière de dévotion inspirée des paroles adressées à Marie par l’ange Gabriel lors de l’Annonciation. On la récite matin, midi et soir, au son de la « cloche de l’angélus » : trois séries de trois tintements, suivies d’une « pleine volée ».

> ℣. L’ange du Seigneur apporta l’annonce à Marie,
> ℟. **Et elle conçut du Saint-Esprit.**
> Je vous salue Marie…
> ℣. Voici la servante du Seigneur,
> ℟. **Qu’il me soit fait selon votre parole.**
> Je vous salue Marie…
> ℣. Et le Verbe s’est fait chair,
> ℟. **Et il a habité parmi nous.**
> Je vous salue Marie…
> ℣. Priez pour nous, sainte Mère de Dieu,
> ℟. **Afin que nous soyons rendus dignes des promesses de notre Seigneur Jésus-Christ.**

> Prions. Daignez, Seigneur, répandre votre grâce en nos âmes, afin qu’ayant connu par la voix de l’ange l’Incarnation de Jésus-Christ, votre Fils bien-aimé, nous parvenions, par sa Passion et par sa Croix, jusqu’à la gloire de sa Résurrection. Par Jésus, le Christ, notre Seigneur. Amen.`,
  },
  {
    id: 'souvenez-vous', theme: 'prieres', page: 23, titre: 'Le Souvenez-vous',
    mots: ['Souvenez-vous'],
    texte: `
Le Souvenez-vous est une prière adressée à la Vierge Marie. Le manuel l’attribue à saint Bernard de Clairvaux.

> Souvenez-vous, ô très miséricordieuse Vierge Marie,
> qu’on n’a jamais entendu dire qu’aucun de ceux
> qui ont eu recours à votre protection,
> imploré votre assistance et réclamé votre secours,
> ait été abandonné.
> Animé d’une pareille confiance, ô Vierge des vierges, ô ma Mère,
> j’accours vers vous, et gémissant sous le poids de mes péchés,
> je me prosterne à vos pieds.
> Ô Mère du Verbe incarné, ne méprisez pas mes prières,
> mais écoutez-les favorablement et daignez les exaucer. Amen.`,
  },
  {
    id: 'confession', theme: 'prieres', page: 20, titre: 'La confession et l’acte de contrition',
    mots: ['contrition', 'confesse avant', 'confesse régulièrement', 'Se confesser avant'],
    texte: `
La confession est un sacrement par lequel le Christ pardonne nos péchés, que nous avouons au prêtre. À la fin de la confession, lorsque le prêtre prononce les paroles de l’absolution, tous les péchés du pénitent sont pardonnés.

! L’Église demande aux chrétiens de se confesser au moins une fois dans l’année, de préférence avant Pâques. Mais il est mieux de le faire avant chaque grande fête.

## Acte de contrition
À la fin de la confession, le prêtre invite le pénitent à réciter son acte de contrition :
> Mon Dieu, j’ai un très grand regret de vous avoir offensé,
> parce que vous êtes infiniment bon, infiniment aimable,
> et que le péché vous déplaît.
> Je prends la ferme résolution, avec le secours de votre sainte grâce,
> de ne plus vous offenser et de faire pénitence.

## Explication du vocabulaire
- **être contrit**, c’est regretter son péché ;
- **offenser** quelqu’un, c’est le blesser, lui faire du mal ;
- **prendre une ferme résolution**, c’est prendre une décision à laquelle on va se tenir ;
- **la sainte grâce**, c’est la présence et l’aide de Dieu en nos cœurs ;
- **faire pénitence**, c’est réparer ses péchés ;
- **la miséricorde**, c’est la toute-puissance de Dieu qui pardonne par amour.

Pour s’y préparer : [[examen-de-conscience|mon examen de conscience]].`,
  },
  {
    id: 'examen-de-conscience', theme: 'prieres', page: 30, titre: 'Mon examen de conscience',
    mots: ['examen de conscience'],
    texte: `
Le soir, juste avant de dire ta prière, il est bon que tu te rappelles tout le bien que tu as fait et reçu pendant ta journée. Puis il est aussi important de réfléchir aux péchés que tu as pu commettre, afin de demander pardon (en récitant un [[confession|acte de contrition]] par exemple).

Voici quelques questions qui peuvent t’aider. Cet examen de conscience peut aussi t’aider à préparer tes confessions.
- Est-ce que je prie chaque jour ?
- Est-ce que j’aime le Seigneur Jésus et la Vierge Marie, avec toute mon âme ?
- Est-ce que je vais à la messe chaque dimanche ?
- Est-ce que je travaille bien en classe ?
- Est-ce que j’obéis à mes parents, ou est-ce que je ne fais que ce que j’ai envie ?
- Est-ce que je sais rendre des services sans forcément qu’on me le demande ?
- Est-ce que je ne pense qu’à moi ?
- Suis-je voleur ou voleuse ? menteur ou menteuse ? tricheur ou tricheuse ?
- Suis-je jaloux ou jalouse ?
- Est-ce que je me mets facilement en colère ?
- Est-ce que je mange trop de bonbons ou de sucreries ?
- Est-ce que je ne passe pas trop de temps devant la télévision ou les écrans ?
- Est-ce que je sais pardonner ?`,
  },
  {
    id: 'action-de-graces', theme: 'prieres', page: 20, titre: 'L’action de grâces après la communion',
    mots: ['action de grâces'],
    texte: `
Il est important de remercier le Seigneur Jésus d’être venu en ton cœur par la sainte Communion. Pendant le temps de silence après la communion, tu peux lui parler dans le secret de ton cœur, sans te laisser distraire par ce qui se passe autour de toi. Tu peux dire une prière au choix parmi les suivantes :

> Merci, Jésus, d’être si bon pour moi. Pour moi, tu es mort sur la croix. À la communion, tu viens dans mon cœur et tu te donnes à moi. Merci, Jésus, pour moi et pour tous les hommes, surtout pour ceux qui ne te remercient pas.

> Ô Jésus, mon Sauveur, tu t’es donné tout à moi. Je me donne tout à toi. Je t’offre mon corps, mon âme, tout ce que je suis, mes prières, mes œuvres et mes souffrances, et tout ce que je possède. Tout est à toi, dispose de moi selon ta sainte volonté.

> Ô mon Jésus, tu connais ma faiblesse et les besoins de mon âme. Accorde-moi la grâce de t’aimer davantage, donne-moi la crainte de t’offenser. Protège ta sainte Église. Bénis ceux que j’aime, ainsi que mes ennemis. Donne à tous paix et miséricorde.`,
  },
  {
    id: 'chapelet', theme: 'prieres', page: 28, titre: 'Le chapelet et les mystères du Rosaire',
    mots: ['chapelet', 'rosaire', 'dizaine'],
    texte: `
## Comment réciter le chapelet ?
Chaque chapelet est constitué de prières d’introduction suivies de 5 dizaines. Chaque dizaine est accompagnée de la méditation d’un passage de la vie du Christ (un « mystère »).

1. Sur la croix : le [[symbole-des-apotres|Je crois en Dieu]].
2. Sur le premier gros grain : un Notre Père.
3. Sur les trois petits grains : trois Je vous salue Marie, pour la foi, l’espérance et la charité.
4. Puis un Gloire au Père.
5. Pour chaque dizaine : annoncer le mystère, réciter un Notre Père, dix Je vous salue Marie, puis un Gloire au Père.

[img:chapelet.svg|Le chapelet : on part de la croix, puis on fait le tour des 5 dizaines]

En fonction du jour de la semaine, on médite les mystères joyeux, lumineux, douloureux ou glorieux. Quand on récite plusieurs chapelets dans une journée, on médite d’autres mystères que ceux du jour.

! Le **rosaire**, c’est dire les 4 chapelets en une journée, en méditant les 4 groupes de mystères. Le **dizainier** sert à dire une seule dizaine : un Notre Père sur la croix et dix Je vous salue Marie sur les 10 grains.

## Les mystères joyeux — lundi et samedi
« Contemplation de l’incarnation divine et de la vie cachée du Christ. »
| Mystère | Fruit du mystère |
| L’Annonciation | l’humilité |
| La Visitation | la charité envers son prochain |
| La Nativité | la pauvreté et le détachement des biens de ce monde |
| La Présentation de Jésus au Temple | l’obéissance ; la pureté du corps, du cœur et de l’esprit |
| Le Recouvrement de Jésus au Temple | la recherche de Dieu en toute chose |

## Les mystères lumineux — jeudi
« La vie publique de Jésus. »
| Mystère | Fruit du mystère |
| Le Baptême au Jourdain | l’état de grâce |
| Les Noces de Cana | la confiance en la volonté de Dieu |
| L’Annonce du Royaume de Dieu | la conversion intérieure |
| La Transfiguration | la contemplation |
| L’Institution de l’Eucharistie | la pratique des sacrements |

## Les mystères douloureux — mardi et vendredi
« Les souffrances de la Passion. »
| Mystère | Fruit du mystère |
| L’Agonie de Jésus au jardin des Oliviers | la contrition de nos péchés |
| La Flagellation | la mortification des sens |
| Le Couronnement d’épines | accepter les humiliations |
| Le Portement de la croix | la patience dans les épreuves |
| La Crucifixion | le pardon des offenses |

## Les mystères glorieux — mercredi et dimanche
« Le triomphe de la Résurrection. »
| Mystère | Fruit du mystère |
| La Résurrection | la foi |
| L’Ascension | l’espérance et un plus grand désir du Ciel |
| La Pentecôte | être docile à l’Esprit Saint |
| L’Assomption | la grâce de la bonne mort |
| Le Couronnement de Marie dans le Ciel | une plus grande dévotion à Marie |`,
  },

  // ------------------------------------------------------------------ La messe
  {
    id: 'grandes-parties-messe', theme: 'messe', page: 5, titre: 'Les 4 grandes parties de la messe',
    mots: ['grandes parties', 'Messe (I)'],
    texte: `
1. **Accueil** ou rites initiaux
2. **Liturgie de la Parole** (lectures et Évangile)
3. **Liturgie eucharistique**
4. **Rites de communion** et envoi

Le détail de chaque partie : [[deroulement-messe|le déroulement de la messe]].`,
  },
  {
    id: 'deroulement-messe', theme: 'messe', page: 13, titre: 'Le déroulement de la messe (détails)',
    mots: ['déroulement de la Messe (détails)', 'Messe (II)', 'dialogue de la Préface', 'Nous proclamons ta mort', 'Servir la messe seule', 'paix du Christ'],
    texte: `
## 1. Accueil
1. Procession d’entrée
2. Vénération de l’autel *(encensement possible)*
3. Salutation à l’assemblée
4. Démarche pénitentielle *(Je confesse à Dieu)*
5. Kyrie eleison *(Seigneur, prends pitié)*
6. Gloria *(Gloire à Dieu)* — sauf pendant l’Avent, le Carême et aux messes des défunts
7. Prière d’ouverture ou « Collecte »

## 2. Liturgie de la Parole
1. 1re lecture
2. Psaume
3. 2e lecture
4. Alléluia
5. Évangile *(encensement possible)*
6. Homélie
7. Credo *(Je crois en Dieu)*
8. Prière universelle

## 3. Liturgie de l’Eucharistie
1. Offertoire *(procession des offrandes, burettes, encensement possible)*
2. Lavabo *(le prêtre se lave les mains)*
3. Prière sur les offrandes ou « Super oblata »
4. Préface
5. Sanctus *(Saint, saint, saint le Seigneur)*
6. Prière eucharistique *(clochette à l’élévation, encensement possible)*
7. Petite élévation — Doxologie *(Par lui, avec lui et en lui…)*

## 4. Rites de communion
1. Notre Père
2. Agnus Dei *(Agneau de Dieu…)*
3. « Heureux les invités… Voici l’Agneau de Dieu… »
4. Communion du prêtre, puis des fidèles
5. Purification des vases sacrés
6. Prière après la communion ou « Post-communion »

## Envoi
1. Salutation et bénédiction finale
2. Envoi *(Allez dans la paix du Christ…)*
3. Procession de sortie`,
  },
  {
    id: 'reponses-messe', theme: 'messe', page: 5, titre: 'Les réponses de la messe',
    mots: ['réponses de la Messe', 'réponse aux lectures', 'je ne suis pas digne'],
    texte: `
## À la fin des lectures
| Qui | Dit |
| Le lecteur | *Parole du Seigneur.* |
| L’assemblée | **Nous rendons grâce à Dieu.** |

## Avant l’Évangile
| Qui | Dit |
| Le prêtre | *Le Seigneur soit avec vous.* |
| L’assemblée | **Et avec votre esprit.** |
| Le prêtre | *Évangile de Jésus-Christ selon saint N.* |
| L’assemblée | **Gloire à toi, Seigneur.** |

## À la fin de l’Évangile
| Qui | Dit |
| Le prêtre | *Acclamons la Parole de Dieu.* |
| L’assemblée | **Louange à toi, Seigneur Jésus.** |

## Avant la communion
Le prêtre présente l’hostie à l’assemblée en disant : « Voici l’Agneau de Dieu, qui enlève le péché du monde. » Les fidèles répondent :
> Seigneur, je ne suis pas digne de te recevoir ;
> mais dis seulement une parole et je serai guéri.

C’est une phrase de l’Évangile, prononcée par un centurion romain qui demande à Jésus de guérir son serviteur.

! Pourquoi dit-on « le **répons** » et pas « la réponse » ? Le répons est le mot de la liturgie pour une parole que l’assemblée dit ou chante **en réponse** au prêtre ou au lecteur. C’est pour cela que le carnet parle du répons « Seigneur, je ne suis pas digne… » : c’est bien la réponse des fidèles, appelée par son nom liturgique.

Les autres prières chantées : [[chants-de-la-messe|Kyrie, Gloria, Sanctus, Agnus Dei]].`,
  },
  {
    id: 'signification-messe', theme: 'messe', page: 11, titre: 'La signification de la sainte messe',
    mots: ['signification de la Messe', 'Consécration'],
    texte: `
La messe, c’est Jésus qui, par les mains du prêtre, s’offre en sacrifice d’amour à Dieu son Père, pour nous sauver en nous donnant sa vie.

C’est pour vivre ce grand mystère que les chrétiens se rassemblent à la messe, pour fêter la mort et la Résurrection du Christ. Ils se réunissent notamment tous les dimanches, car le dimanche est la fête de la Résurrection du Christ.

! Le moment le plus important de la messe est la **Consécration**.

Lors de son dernier repas avec ses apôtres (la Cène), le Christ a institué l’Eucharistie. À la messe, le prêtre poursuit l’action du Christ en agissant « en la personne du Christ » (*in persona Christi*). Il fait les mêmes gestes et redit les mêmes paroles.

Il prend le pain et dit : « Prenez, et mangez-en tous : ceci est mon Corps livré pour vous. » Puis il prend le vin et dit : « Prenez, et buvez-en tous, car ceci est la coupe de mon Sang, le Sang de l’Alliance nouvelle et éternelle, qui sera versé pour vous et pour la multitude en rémission des péchés. Vous ferez cela en mémoire de moi. »

Dès que ces paroles sont dites, ce n’est plus du pain et du vin mais le Corps et le Sang de Jésus ; c’est la personne de Jésus qui est rendue présente sur l’autel. **Lorsque je communie au Corps du Christ, Jésus vient donc réellement habiter en moi.**`,
  },
  {
    id: 'offertoire', theme: 'messe', page: 15, titre: 'La signification de l’Offertoire',
    mots: ['Offertoire', 'offrandes'],
    texte: `
L’Offertoire consiste en l’offrande du pain et du vin, matière du sacrifice eucharistique, à laquelle nous associons l’offrande de nos vies et de nos prières.

1. **Le pain** représente le travail des hommes et le sacrifice. C’est l’aliment de base d’un repas. Le grain de blé qui meurt en terre pour donner du fruit symbolise le sacrifice que Jésus va faire de sa vie.
2. **Le vin**, boisson des repas de fête, est le signe de la joie et de l’abondance des dons que Dieu fait aux hommes. Le vin est aussi le symbole du sang et de la vie. Il symbolise donc bien le sang que Jésus a versé pour nous sur la Croix en réparation de nos péchés.
3. **La goutte d’eau** versée dans le vin pendant la préparation du calice rappelle le sacrifice du Christ qui, de son côté ouvert, laissa couler du sang et de l’eau (Jn 19, 34). Elle symbolise aussi la participation de chaque fidèle au sacrifice du Christ, et rappelle enfin que le Christ est homme et Dieu.
4. **L’encens** est un sacrifice offert à Dieu. Il est le symbole de la vie qui se consume et s’offre en sacrifice d’agréable odeur. Sa fumée monte vers Dieu comme notre prière. Voir [[encens|le symbole de l’encens]].
5. **Le lavabo** : le prêtre se lave les mains en signe de purification de ses péchés.

! Tandis que le prêtre offre le pain et le vin, je m’associe à cette offrande et j’offre à Dieu toute ma vie, mes joies et mes peines.`,
  },
  {
    id: 'priere-eucharistique', theme: 'messe', page: 32, titre: 'La prière eucharistique',
    mots: ['Prière Eucharistique'],
    texte: `
Plusieurs prières eucharistiques sont en usage. Le dimanche, on utilise habituellement la première, appelée aussi **Canon romain**. Elle commence juste après le Sanctus.

Dans l’Église, la tradition est de nommer un texte par ses premiers mots latins. Voici sa structure :
- ***Te igitur*** : le prêtre présente les offrandes pour toute l’Église et demande au Père, par Jésus-Christ, de bénir les dons offerts.
- ***Memento* des vivants** : le prêtre intercède pour l’assemblée et pour ceux qui s’associent à elle.
- ***Communicantes*** : le prêtre demande la communion avec toute l’Église du ciel et de la terre. Cette prière contient le nom des Apôtres et de douze saints qui représentent l’universalité et l’unité de l’Église. Elle change à certaines fêtes : Noël, Épiphanie, Pâques, Ascension et Pentecôte.
- ***Hanc igitur*** : le prêtre présente les offrandes aux intentions de l’assemblée.
- ***Quam oblationem*** : le prêtre demande la sanctification des offrandes, en vue de la Consécration. L’Esprit Saint vient sanctifier les offrandes.
- ***Qui pridie*** : c’est la partie essentielle de la messe, le centre même de l’Eucharistie : le récit de l’Institution et la Consécration. À la fin a lieu l’élévation, durant laquelle le prêtre montre aux fidèles Jésus réellement présent dans son Corps, son Sang, son Âme et sa Divinité.
- ***Mysterium fidei*** : la réponse des fidèles à l’acclamation du prêtre « Il est grand, le mystère de la foi ».
- ***Unde et memores*** ; ***Supra quæ*** ; ***Supplices*** : dans ces trois prières, le prêtre fait le mémorial du mystère pascal et offre le Corps et le Sang du Christ.
- ***Memento* des défunts** : le prêtre intercède pour les défunts.
- ***Nobis quoque*** : le prêtre intercède pour l’assemblée.
- ***Per ipsum*** : l’acclamation finale (doxologie) qui conclut la prière eucharistique. On entre ensuite dans la communion par le Notre Père.`,
  },
  {
    id: 'gestes-du-pretre', theme: 'messe', page: 19, titre: 'Les gestes de prière du prêtre',
    mots: ['gestes de prière du prêtre', 'gestes de la prière', 'rectifier les gestes'],
    texte: `
On ne peut décrire ici tous les gestes du prêtre, mais en voici quelques-uns pour mieux comprendre la messe.
- **L’inclination** : pour vénérer l’autel, le prêtre s’incline et l’embrasse, au début et à la fin de la messe.
- **Le lavabo** : le prêtre se lave les mains avant d’offrir le sacrifice de la messe, demandant à Dieu de le purifier de toute faute.
- **Les bras ouverts** : pour les oraisons, la préface, une grande partie de la prière eucharistique et le Notre Père, le prêtre ouvre les bras, car il est, par son ordination, comme le Christ sur la croix. C’est pourquoi lui seul ouvre les bras ; les fidèles gardent alors les mains jointes.
- **L’imposition des mains** : le prêtre impose les mains sur les offrandes, en invoquant l’Esprit Saint.
- **L’élévation** : le prêtre élève l’hostie consacrée, puis le calice du Précieux Sang. Les fidèles adorent Jésus rendu présent.
- **La génuflexion** : après chaque élévation, le prêtre fait une génuflexion ; les fidèles, à genoux, inclinent la tête. Pendant la Consécration, les fidèles sont à genoux. Après la Consécration, le prêtre garde le pouce et l’index joints lorsqu’il étend les bras, par respect pour le Corps du Christ qu’il vient de tenir dans ses mains.
- **La bénédiction** : le prêtre, le bras droit étendu, trace un signe de croix sur les fidèles pour les bénir.`,
  },
  {
    id: 'communion', theme: 'messe', page: 7, titre: 'La sainte Communion',
    mots: ['Communion', 'communier'],
    texte: `
Lorsque je reçois le Corps du Christ, je m’unis à Jésus qui vient habiter en moi, nourrissant et fortifiant ma vie de chrétien par sa présence et par sa grâce. Il est plus respectueux de communier directement dans la bouche.

## Les conditions pour bien communier
- être baptisé et avoir fait sa première communion ;
- être à jeun depuis une heure, c’est-à-dire ne pas avoir mangé depuis une heure ;
- être en état de grâce, c’est-à-dire ne pas avoir fait de péché grave depuis sa dernière [[confession|confession]].

Après la communion : [[action-de-graces|l’action de grâces]].`,
  },
  {
    id: 'benediction-eau-benite', theme: 'messe', page: 7, titre: 'La bénédiction et l’eau bénite',
    mots: ['Bénédiction', 'eau bénite'],
    texte: `
## La signification de la bénédiction
Si je n’ai pas encore fait ma première communion, le prêtre me bénit : je me présente les mains croisées sur la poitrine.

Le prêtre bénit également l’assemblée à la fin de la messe : je mets alors un genou en terre.

Il peut bénir aussi l’eau des bénitiers, les maisons, les lieux de travail, les objets de piété (médailles, chapelets), etc.

## La signification de l’eau bénite
L’eau bénite me rappelle mon baptême et me purifie des fautes légères. J’en prends dans le bénitier pour faire mon signe de croix quand j’entre dans une église. Je n’en prends pas quand je sors de l’église, puisque je suis déjà purifié.

Le prêtre bénit parfois l’eau le dimanche, au début de la grand-messe, au moment de l’aspersion. L’eau bénite sert aussi pour les baptêmes et pour différentes bénédictions.`,
  },
  {
    id: 'vepres', theme: 'messe', page: 31, titre: 'Les vêpres et le salut du Saint-Sacrement',
    mots: ['vêpres', 'des vêpres'],
    texte: `
L’Église tout entière célèbre chaque jour la **Liturgie des Heures**. Dans une journée, sept offices rythment la vie des chrétiens et nous rappellent que nous devons sans cesse nous plonger en Dieu, en toutes choses, en tout temps. L’Église y chante les psaumes et lit l’Écriture sainte.
- **Office des lectures** : on médite différents textes de l’Écriture sainte ou des Pères de l’Église.
- **Laudes** : au lever du soleil (en latin, *laus* signifie « la louange »). On y chante les louanges du Seigneur.
- **Tierce** : à la troisième heure.
- **Sexte** : à la sixième heure.
- **None** : à la neuvième heure.
- **Vêpres** : le soir (*vespera* signifie « la soirée, le coucher du soleil »). On y rend grâce au Seigneur pour la journée.
- **Complies** : on se confie à Dieu avant la nuit.

Le dimanche, ces offices sont particulièrement solennels. Les fidèles sont invités notamment aux deuxièmes vêpres du dimanche. Tu devras donc apprendre à servir cet office : la meilleure manière de commencer est de venir le prier avec les autres servants et servantes.

## Déroulement des vêpres
1. Procession d’entrée
2. Hymne à la Trinité
3. Trois psaumes ou cantiques avec leurs antiennes (refrains)
4. Lecture brève suivie d’un répons bref
5. Magnificat avec son antienne
6. Prières d’intercession
7. *Pater noster*
8. Oraison finale
9. Procession de sortie

## Le salut du Saint-Sacrement
Les deuxièmes vêpres du dimanche sont souvent suivies ou précédées du salut du Saint-Sacrement : une cérémonie où nous chantons et adorons le Seigneur présent dans l’hostie consacrée, exposée à l’adoration des fidèles.
1. Exposition du Saint-Sacrement (si elle n’a pas été faite avant les vêpres)
2. Hymne à la Vierge suivie d’une prière
3. *Tantum ergo* suivi d’une prière
4. Bénédiction du Saint-Sacrement
5. Louanges divines
6. Déposition du Saint-Sacrement`,
  },
  {
    id: 'missel-romain', theme: 'messe', page: 32, titre: 'Le Missel romain et l’histoire de la messe',
    mots: ['Missel Romain', 'PGMR', 'histoire de la Messe'],
    texte: `
## Lire la Présentation générale du Missel romain
Ce texte (la PGMR) se trouve dans l’introduction de chaque Missel romain. On le trouve aussi sur Internet, notamment sur le site ceremoniaire.net. Tu peux également demander à un prêtre de te prêter un missel.

## Éléments d’histoire de la messe
Comment la liturgie de la messe s’est-elle établie ? De quand date cette prière ? Jésus a-t-il fait une élévation ? Ces questions légitimes peuvent surgir dans ton esprit ou dans celui de plus jeunes. Il faut essayer d’y répondre, en cherchant par toi-même dans différents livres ou dictionnaires. Tu trouveras ces livres à la sacristie.`,
  },

  // ------------------------------------------------------------------ L'église et les objets
  {
    id: 'lieux-eglise', theme: 'eglise', page: 8, titre: 'Les lieux de l’église',
    mots: ['espace sacré', 'Sacristie', 'Sanctuaire', 'Se tenir et se déplacer au chœur', 'Faire silence'],
    texte: `
Une église est souvent construite en forme de croix. On y entre par le **porche** et le **narthex** ; viennent ensuite la **nef** avec ses **collatéraux**, le **transept** (les « bras » de la croix), puis le **chœur**, entouré parfois d’un **déambulatoire**, et l’**abside**.
[img:plan-eglise.svg|Plan d’une église en forme de croix]

- **Le chœur** (du latin *chorus*, ensemble de chanteurs) : partie de l’église où se tiennent les prêtres, les servants et les chantres.
- **L’autel** : « table de l’Eucharistie », c’est l’endroit le plus important, car c’est là que le prêtre célèbre le sacrifice de la messe. Il est au milieu du chœur. Voir [[autel|l’autel]].
- **La croix** : elle est au centre du chœur, au-dessus de l’autel. Elle attire nos regards et notre prière, encadrée par des cierges qui l’illuminent.
- **L’ambon** : « table de la Parole », où l’on proclame la Parole de Dieu (lectures, psaume et Évangile) et d’où peut être donnée l’homélie.
- **Le pupitre** : lieu du chœur à partir duquel sont animés les chants.
- **La crédence** : petite table où sont placés les objets nécessaires au culte. Voir [[credence|la crédence]].
- **Le trône du célébrant** : siège sur lequel s’assoit le prêtre.
- **Le tabernacle** (du latin *tabernaculum*, tente) : à l’origine, coffre portatif dans lequel les Hébreux transportaient les Tables de la Loi. Dans les églises, c’est dans le tabernacle que se trouve le Corps du Christ. Quand nous passons devant, nous manifestons notre adoration par une génuflexion bien faite.
- **La nef** (du latin *navis*, navire) : partie de l’église où se tient l’assemblée des fidèles.
- **La sacristie** : lieu très important où nous devons faire silence, car nous nous y préparons à la sainte messe. Par notre attitude, nous aidons le prêtre et ceux qui font les derniers préparatifs à entrer dans la prière.`,
  },
  {
    id: 'autel', theme: 'eglise', page: 6, titre: 'L’autel',
    mots: ['autel'],
    texte: `
Dans le chœur de l’église, dans le sanctuaire, se trouve l’autel. Il a la forme d’une table large et visible. Au cours des siècles, les hommes ont orné les autels avec art. C’est l’endroit le plus important, parce que c’est là que le prêtre offre le saint sacrifice de la messe.
- Sans autel, on ne peut pas dire la messe.
- Sans autel, on ne peut pas avoir une église.
- Il symbolise le Christ, puisqu’il est le point central de l’église. On s’incline profondément devant lui lorsque le Saint-Sacrement n’est pas présent.
- Il est le lieu où s’accomplit le sacrifice parfait du Christ, qui se donne aux hommes par amour et par obéissance à son Père.
- Il symbolise aussi le tombeau des martyrs, qui ont versé les premiers leur sang en l’honneur du Christ. C’est pourquoi on scelle les reliques d’un saint dans une pierre insérée dans l’autel : **la pierre d’autel**.

Le plateau de l’autel s’appelle la *mensa* (table) ; la pierre d’autel, le *sigillum*.

! Ayons du respect pour l’autel : il est sacré. Saluons-le avec dignité, et ne nous en servons pas comme d’une simple table où poser n’importe quelle affaire.`,
  },
  {
    id: 'credence', theme: 'eglise', page: 3, titre: 'La crédence',
    mots: ['crédence', 'table des offrandes'],
    texte: `
La crédence est une petite table disposée à droite du prêtre quand il est à l’autel. Avant la messe, on y dispose les objets dont le prêtre aura besoin pour offrir le sacrifice eucharistique.

Ce qu’on y met et dans quel ordre : [[preparer-credence|préparer la crédence]].`,
  },
  {
    id: 'vases-sacres', theme: 'eglise', page: 11, titre: 'Les vases sacrés',
    mots: ['vases sacrés', 'objets liturgiques (vases', 'burettes'],
    texte: `
- **La patène** (du latin *patina*, petit plat) : petit plat rond qui sert à recevoir le Corps du Christ (la grande hostie).
- **Le calice** (du latin *calix*, coupe) : vase sacré qui sert à recevoir le Sang du Christ.
- **Le ciboire** (du latin *ciborium*, coupe) : vase sacré fermé par un couvercle, où l’on conserve les petites hosties consacrées.
- **Les burettes** (de l’ancien français *buire*) : petits flacons qui contiennent le vin et l’eau.
- **L’aiguière** : récipient destiné à contenir de l’eau et à la verser. On l’utilise habituellement pour le lavabo, ou le Jeudi saint pour le lavement des pieds.

Voir aussi : [[linges-sacres|les linges sacrés]] et [[preparer-calice|préparer le calice]].`,
  },
  {
    id: 'linges-sacres', theme: 'eglise', page: 12, titre: 'Les 7 linges sacrés',
    mots: ['linges sacrés', 'linges d’autel'],
    texte: `
- **Le corporal** (du latin *corpus*, corps) : linge carré étendu sur l’autel pour y déposer le pain et le vin consacrés. Placé sous le calice et la patène, il sert à recueillir les parcelles d’hostie.
- **La pale** (du latin *palla*, couverture) : linge carré, fait de tissu et de carton, posé sur le calice pour le protéger des poussières.
- **Le purificatoire** (du latin *purificare*, purifier) : linge rectangulaire avec lequel le prêtre essuie le calice pour le purifier.
- **Le manuterge** (du latin *manus*, main, et *tergere*, essuyer) : linge rectangulaire avec lequel le prêtre s’essuie les mains après le lavabo.
- **La bourse** : étui carré et orné qui contient le corporal replié.
- **Le pavillon de ciboire** : petit voile que le prêtre met sur le ciboire d’hosties consacrées avant de le placer dans le tabernacle, après la communion.
- **Le voile de calice** : pièce de tissu, à la couleur du temps liturgique, qui recouvre le calice, la patène et la pale. Il symbolise la Tente où se trouvait l’Arche d’Alliance, lors de l’Exode des Hébreux dans le désert.

## Comment reconnaître les linges d’autel ?
Regarde où se trouve la petite croix brodée :
[img:linges.svg|Corporal : croix au milieu d’un bord · Purificatoire : croix au centre · Manuterge : croix dans un angle]`,
  },
  {
    id: 'vetements-servant', theme: 'eglise', page: 3, titre: 'Les vêtements du servant et de la servante',
    mots: ['vêtements du servant', 'cape blanche', 'S’habiller', 'Ranger son aube', 'cordon en chainette', 'Mettre et ranger ma cape'],
    texte: `
- **L’aube** (du latin *albus*, blanc) : longue robe blanche (couleur de la joie et de la résurrection) que les prêtres et les servants portent pendant la messe. L’aube rappelle notre condition de baptisé : nous avons « revêtu le Christ ». Sa blancheur signifie la pureté du cœur que je dois avoir pour m’approcher des mystères de l’autel. La cape blanche des capelines a la même signification.
- **La croix** : c’est la croix de Jésus, venu pour servir et non pour être servi, et qui nous appelle à être ses disciples. Elle rappelle que notre mission est un service rendu à l’Église et au Christ, mort pour nous. Elle est aussi le témoignage de mon espérance dans le Christ mort et ressuscité pour me sauver.
- **Le cordon** : il rappelle les liens du Christ. Il signifie mon obéissance aux prêtres pendant la liturgie.`,
  },
  {
    id: 'vetements-pretre', theme: 'eglise', page: 4, titre: 'Les vêtements du prêtre',
    mots: ['vêtements du prêtre', 'ornements du prêtre', 'ministère du prêtre'],
    texte: `
## À la messe
Le prêtre revêt, dans cet ordre : **l’amict**, **l’aube**, **le cordon**, **l’étole** et **la chasuble**. La chasuble et l’étole changent de couleur selon le temps liturgique (voir [[annee-liturgique|les couleurs liturgiques]]).

## En dehors de la messe
Le prêtre est ordinairement revêtu d’une longue tunique noire appelée **soutane**. La couleur noire signifie qu’il renonce à faire sa volonté propre pour ne faire que celle du Seigneur ; elle signifie aussi l’humilité qu’il doit avoir. La longueur de ce vêtement signifie la chasteté que doivent avoir les prêtres.

Le plus beau moment, pour le prêtre, c’est lorsqu’il célèbre la messe : il recouvre alors son habit noir des belles couleurs des ornements de la liturgie.

Pour les préparer : [[preparer-vetements-pretre|préparer les vêtements du prêtre]].`,
  },
  {
    id: 'vetements-eveque', theme: 'eglise', page: 35, titre: 'Les insignes de l’évêque',
    mots: ['évêque', 'Grand Clerc', 'pontificale'],
    texte: `
Deux servants d’autel assistent l’évêque : ils l’aident à porter ses insignes durant la messe.
- **La crosse** (de l’ancien français, « bâton recourbé ») : symbole pastoral de l’évêque. Sa forme recourbée vient de la houlette du berger. C’est le bâton de celui qui dirige et qui corrige.
- **La mitre** : chapeau à pointes porté par les évêques. Elle symbolise la connaissance que l’évêque a en tant que pasteur. Ses deux fanons symbolisent l’Ancien et le Nouveau Testament, sur lesquels l’évêque peut enseigner avec autorité.
- **La croix pectorale** : croix que portent les évêques sur la soutane et, en France, sur la chasuble. Sur l’habit de chœur, elle est portée avec un cordon vert.
- **La calotte** : coiffe ronde qui recouvrait autrefois la tonsure. Elle se porte toujours en liturgie, ou au-dehors lorsque l’évêque est en soutane.
- **Le pallium** : bande de laine blanche portée par les archevêques métropolitains, posée sur les épaules à la façon d’un collier. Il représente le joug, ou plutôt la brebis que le bon pasteur porte sur ses épaules.
- **L’anneau pastoral** : porté à l’annulaire droit, il est remis à l’évêque lors de son ordination, signifiant qu’il est l’époux de son peuple et de l’Église. Il ne doit jamais le quitter.

Pour préparer une messe avec l’évêque : [[ceremonial-eveques|le cérémonial des évêques]].`,
  },
  {
    id: 'livres-liturgiques', theme: 'eglise', page: 24, titre: 'Le missel et le lectionnaire',
    mots: ['livres liturgiques', 'missel', 'lectionnaire'],
    texte: `
## Le missel
Il contient toutes les prières nécessaires à la messe, en plusieurs parties :
1. **Renseignements divers** : dont la Présentation générale du Missel romain (PGMR), qui donne les règles de la célébration et les normes de l’année liturgique et du calendrier.
2. **Propre du temps** : les dimanches de l’année liturgique (Avent, temps de Noël, Carême, temps pascal, temps ordinaire), suivis des solennités du Seigneur.
3. **Liturgie de la messe** : l’Ordinaire de la messe (les prières et rites qu’on retrouve à chaque messe), les préfaces et les prières eucharistiques.
4. **Sanctoral et circonstances diverses** : le propre des saints (de janvier à décembre), les propres nationaux, le commun des saints (pour ceux qui n’ont pas de textes propres), les messes rituelles (sacrements, consécrations), les messes pour diverses intentions, les messes votives (en l’honneur de la Trinité, du Sacré-Cœur…) et les messes des défunts.

## Préparer le missel
- Chercher dans l’**ordo** liturgique du diocèse ce que l’on célèbre ce jour-là.
- Mettre un signet à la prière d’ouverture du jour (dimanche, solennité, saint) et, si besoin, au commun des saints (prière sur les offrandes et prière après la communion).
- Éventuellement, mettre un signet au Gloria, au Credo et à la prière universelle.
- Mettre un signet à la préface, à la prière eucharistique et aux rites de communion.

## Le lectionnaire
Il contient toutes les lectures de la liturgie de la Parole. Il en existe trois : le lectionnaire **des dimanches**, **de semaine** et **des saints**.
- Choisir celui qui correspond à la célébration.
- Mettre un signet au jour correspondant, en regardant s’il n’y a pas aussi des renvois à marquer.

! **Dimanches** : il y a 3 années, A, B et C. Prendre les textes de l’année en cours (indiquée sur la couverture de l’ordo du diocèse) ; l’année liturgique commence au 1er dimanche de l’Avent. **Semaine** : en temps ordinaire, la 1re lecture change selon les années paires ou impaires.`,
  },
  {
    id: 'encens', theme: 'eglise', page: 22, titre: 'Le symbole de l’encens',
    mots: ['encens', 'encensoir', 'naviculaire', 'thuriféraire'],
    texte: `
- **L’encens est le signe de notre prière qui monte vers Dieu.**
~ « Que ma prière devant toi s’élève comme un encens, et mes mains comme l’offrande du soir. » (Ps 140, 2)
~ « Un autre ange vint alors se placer devant l’autel, muni d’une pelle en or. On lui donna beaucoup de parfums pour qu’il les offrît, avec les prières de tous les saints, sur l’autel d’or placé devant le trône. Et de la main de l’ange, la fumée des parfums s’éleva devant Dieu, avec les prières des saints. » (Ap 8, 3-4)
- **L’encens est aussi une marque de respect et d’adoration envers Dieu** : l’Église offre l’encens pour signifier concrètement son adoration et sa prière.
~ « Entrant alors dans le logis, les mages virent l’enfant avec Marie sa mère, et tombant à genoux, ils se prosternèrent devant lui ; puis, ouvrant leurs cassettes, ils lui offrirent en présent de l’or, de l’encens et de la myrrhe. » (Mt 2, 11)
- **L’encens symbolise notre adoration ; il est donc réservé à Dieu.** Si l’on encense des personnes ou des choses, c’est parce qu’il y a en elles une certaine présence de Dieu :

- les prêtres : ils représentent le Christ ;
- les fidèles : Dieu est présent en eux par leur baptême ;
- l’autel : c’est le lieu du sacrifice ; il représente aussi le Christ ;
- la croix : elle a porté le Fils de Dieu ;
- le pain et le vin : ils vont devenir le Corps et le Sang du Christ.`,
  },
  {
    id: 'cierge-pascal', theme: 'eglise', page: 9, titre: 'Le cierge pascal et la lumière',
    mots: ['cierge pascal', 'lumière', 'cierges d’Eucharistie'],
    texte: `
Le cierge pascal est le cierge de Pâques. Il symbolise le Christ, victorieux des ténèbres et de la mort : le Christ ressuscité ! Une croix est tracée sur lui, et il est orné de clous d’encens placés à l’endroit des 5 plaies de la Passion du Christ : au front, aux deux mains, aux pieds et au cœur.

Ce cierge est allumé solennellement au début de la veillée pascale. Il est placé avec honneur dans le chœur de l’église durant les cinquante jours du temps pascal, de Pâques à la Pentecôte.

Le cierge pascal est toujours allumé pour la célébration des baptêmes, rappelant que le baptisé reçoit la vie nouvelle d’enfant de Dieu du Christ ressuscité.

! Tous les autres cierges allumés à la messe témoignent aussi de la lumière du Christ ressuscité. Ils sont placés sur l’autel, où sont présents le Corps et le Sang du Christ, ou portés par les servants pour accompagner la croix de procession, la lecture de l’Évangile et la communion.`,
  },

  // ------------------------------------------------------------------ Servir à l'autel
  {
    id: 'positions', theme: 'service', page: 4, titre: 'Les positions et les gestes pendant la messe',
    mots: ['positions', 'mains jointes', 'Joindre', 'Savoir me tenir', 'me tenir correctement', 'génuflexion', 'S’incliner', 'Croiser ma cape', 'piété à la Messe', 'Ma tenue à la Messe', 'exemplarité'],
    texte: `
- Ne jamais se déplacer avec précipitation ; ne jamais courir.
- **Debout** : les mains jointes si je ne porte rien. Si je porte quelque chose d’une main, je mets l’autre main sur le cœur. La position debout est le signe de la résurrection.
- **Assis** : les mains posées sur les genoux. C’est la position de l’écoute.
- **À genoux** : bien droit, sans s’asseoir sur les talons, et les mains jointes. C’est la position de la prière et du respect.

## La génuflexion
Quand nous passons devant le tabernacle où se trouve le Corps du Christ, nous manifestons notre adoration par une **génuflexion bien faite**, dans une véritable attitude d’adoration. Devant l’autel, lorsque le Saint-Sacrement n’est pas présent, on s’incline profondément.

À la bénédiction finale, je mets un genou en terre. Voir aussi [[gestes-du-pretre|les gestes du prêtre]].`,
  },
  {
    id: 'procession', theme: 'service', page: 4, titre: 'Marcher en procession',
    mots: ['procession', 'cruciféraire', 'céroféraire', 'acolyte de cierge'],
    texte: `
Pour marcher en procession, il faut :
1. Regarder le chœur vers lequel je marche.
2. Marcher à la même vitesse que les autres, et notamment que la personne qui marche à côté de moi.
3. Tenir mes mains jointes en signe de prière.

## Ordre de procession
1. Thuriféraire et naviculaire
2. Cruciféraire et acolytes
3. Autres servants et servantes
4. Cérémoniaire
5. Diacres
6. Prêtres
7. Évêques et porte-insignes`,
  },
  {
    id: 'chanter', theme: 'service', page: 4, titre: 'Chanter avec l’assemblée',
    mots: ['chante', 'carnets de chant'],
    texte: `
Ton attitude de service et d’exemple doit aussi s’exprimer dans le chant : veille, avant la messe, à avoir une feuille de chant à ta place, et sois attentif à bien chanter, de tout ton cœur.

~ « Chanter, c’est prier deux fois. » (saint Augustin)`,
  },
  {
    id: 'preparer-credence', theme: 'service', page: 17, titre: 'Préparer la crédence',
    mots: ['préparation de la crédence', 'ranger la crédence', 'Je prépare la table des offrandes', 'Je prépare les burettes', 'Présenter les burettes', 'Servir le lavabo', 'Sonner la clochette', 'Servir les purifications'],
    texte: `
Ce qu’on dispose sur la [[credence|crédence]] avant la messe :
[img:credence.svg|Disposition de la crédence (les objets en pointillés ne servent que s’il y a plusieurs prêtres)]
1. **Le calice**, la patène et le purificatoire, recouverts de la pale, du voile de calice et de la bourse qui contient le corporal. Le calice contiendra le Sang du Christ, la patène le Corps du Christ. La pale les protège des poussières et des insectes ; le voile les cache à nos yeux avant l’Offertoire ; la bourse protège le corporal, petite nappe sur laquelle reposeront le Corps et le Sang de Jésus. Voir [[preparer-calice|préparer le calice]].
2. **Les ciboires** contenant les hosties à consacrer.
3. **Les burettes** d’eau et de vin.
4. **Le porte-missel et le missel d’autel**, sur lequel le prêtre lira les prières.
5. **Le lavabo** (bassin et aiguière) et **le manuterge**, pour laver les mains du prêtre après l’offertoire.
6. **La clochette**, pour attirer l’attention des fidèles et leur signaler quand ils doivent se prosterner devant le Seigneur.
7. S’il y a plusieurs prêtres : une **piscine** et un purificatoire pour purifier leurs mains après la communion, ainsi que des **livrets de concélébrants** et des patènes de concélébrants.
8. **Les plateaux de communion**, pour empêcher que Jésus-Hostie ne tombe par terre. Voir [[plateau-communion|le plateau de communion]].

! Le dimanche, le pain, le vin et les burettes sont portés en procession par les servantes de l’assemblée (capelines).`,
  },
  {
    id: 'preparer-calice', theme: 'service', page: 18, titre: 'Préparer le calice',
    mots: ['préparer le calice'],
    texte: `
Le calice se prépare en superposant, dans cet ordre :
[img:calice.svg|Les 6 étapes de la préparation du calice]
1. **Le calice**, vide et propre.
2. **Le purificatoire**, plié en long, posé sur la coupe et qui retombe des deux côtés.
3. **La patène**, posée sur le purificatoire.
4. **La pale**, posée sur la patène.
5. **Le voile de calice**, de la couleur du jour, qui recouvre le tout.
6. **La bourse**, qui contient le corporal plié, posée à plat sur le voile.

Pour reconnaître chaque linge : [[linges-sacres|les linges sacrés]].`,
  },
  {
    id: 'preparer-autel', theme: 'service', page: 27, titre: 'Préparer l’autel à l’offertoire',
    mots: ['Préparer l’autel', 'Débarrasser l’autel', 'présenter le missel', 'pages du missel', 'Tenir et présenter le missel'],
    texte: `
Aux messes du dimanche, l’autel reste vide jusqu’au Credo : seuls la croix et les cierges y sont présents.

On prépare l’autel au moment du Credo, après la phrase « et s’est fait homme », pendant laquelle on s’incline (*et homo factus est*).

Il faut placer sur l’autel :
1. **À gauche**, le missel, ouvert à la page des oraisons du dimanche.
2. **Au centre**, le corporal étendu, la croix du côté où le prêtre se tiendra. Puis le calice, posé sur le corporal, sans retirer le voile de calice.
3. S’il y a une bourse, la mettre à gauche du calice, derrière le missel.
4. Le ou les ciboires, autour du calice, sur le corporal.

[img:autel-offertoire.svg|L’autel prêt pour l’offertoire, vu de dessus]`,
  },
  {
    id: 'plateau-communion', theme: 'service', page: 17, titre: 'Le plateau de communion',
    mots: ['nappes de Communion', 'plateau'],
    texte: `
Le plateau sert à recueillir les petites parcelles d’hostie qui tombent quand le prêtre distribue la communion, ou même les hosties qui tombent. À la fin de la communion, en revenant à l’autel, le prêtre peut ainsi recueillir ces parcelles et les consommer.

! Il est donc très important de garder ce plateau **toujours droit, à l’horizontale** : sinon, toutes les parcelles de Jésus-Hostie qu’il contient tombent par terre.`,
  },
  {
    id: 'preparer-vetements-pretre', theme: 'service', page: 27, titre: 'Préparer les vêtements du prêtre',
    mots: ['vêtements sacerdotaux', 'Préparer les vêtements'],
    texte: `
On dispose les vêtements à la sacristie dans l’ordre inverse de celui où le prêtre les mettra, pour qu’il trouve en premier ce qu’il revêt en premier :
1. la chasuble ;
2. puis l’étole (de la couleur liturgique du jour) ;
3. éventuellement le cordon ;
4. l’aube ;
5. puis l’amict, posé sur le dessus.

Le sens de ces vêtements : [[vetements-pretre|les vêtements du prêtre]]. La couleur du jour : [[annee-liturgique|l’année liturgique]].`,
  },
  {
    id: 'ceremoniaire', theme: 'service', page: 27, titre: 'Être cérémoniaire à une messe du dimanche',
    mots: ['cérémoniaire', 'Distribuer les fonctions', 'Je dirige', 'J’organise', 'réparer un oubli'],
    texte: `
Le cérémoniaire est plus que celui qui dirige une cérémonie : il sert l’âme, la vie même de la liturgie. Il doit donc bien connaître la « technique », l’ordre des cérémonies, pour conduire les autres servants et les fidèles dans le mystère de la liturgie de la messe.

Il est comme un peintre qui peint si bien qu’on oublie sa technique pour regarder son tableau. Le cérémoniaire tient le pinceau de la liturgie : il doit aider tout le monde à ne voir que le visage resplendissant qui s’en dégage, celui de la Sainte Trinité.

! Le but premier est d’**aider les prêtres et les fidèles à prier**.

Pour devenir cérémoniaire, tu devras savoir conduire la cérémonie d’une liturgie dominicale. Rassure-toi : sur l’aspect « technique », tu progresseras toujours. N’attends pas de tout connaître pour te lancer !`,
  },
  {
    id: 'ceremonial-eveques', theme: 'service', page: 34, titre: 'Le cérémonial des évêques',
    mots: ['cérémonial', 'cérémonies diocésaines'],
    texte: `
Le **Cérémonial des évêques** est un livre qui contient le détail de la liturgie. C’est un outil précieux pour mieux comprendre les mystères que nous célébrons, notamment pour préparer une messe présidée par l’évêque. Il est disponible à la sacristie et sur le site ceremoniaire.net.

Voir aussi : [[vetements-eveque|les insignes de l’évêque]].`,
  },

  // ------------------------------------------------------------------ L'année liturgique
  {
    id: 'annee-liturgique', theme: 'annee', page: 10, titre: 'Les temps de l’année et leurs couleurs',
    mots: ['année liturgique', 'couleurs liturgiques', 'temps de l’année', 'couleur'],
    texte: `
L’année liturgique commence le 1er dimanche de l’Avent et se termine à la solennité du Christ-Roi. Elle est faite de deux cycles superposés : le **temporal** et le [[sanctoral|sanctoral]]. Le temporal déroule sur l’année les mystères (grandes étapes) de la vie du Christ, autour des deux fêtes chrétiennes les plus importantes : Noël et Pâques.

## Les temps de l’année
- **Avent** {violet} : du 1er dimanche de l’Avent à la veille de Noël. Temps de préparation à Noël, de 4 semaines, d’où le violet.
- **Temps de Noël** {blanc} : de Noël au Baptême du Seigneur. Temps pour profiter de la joie de Noël, d’où le blanc.
- **Carême** {violet} : du mercredi des Cendres à la veille des Rameaux. Temps de pénitence et de préparation à Pâques, de 40 jours, d’où le violet.
- **Semaine sainte** {rouge} : du dimanche des Rameaux (rouge) à la veille de Pâques, avec le [[semaine-sainte|Triduum pascal]] du Jeudi saint à la vigile pascale.
- **Temps pascal** {blanc} : de Pâques à la Pentecôte (rouge). Il dure 50 jours pour profiter de la joie de la Résurrection, d’où le blanc.
- **Temps ordinaire** {vert} : entre le Baptême du Seigneur et le Carême, puis entre la Pentecôte et l’Avent.

## Les couleurs liturgiques
| Couleur | Quand ? | Signification |
| {vert} Vert | Temps ordinaire | l’espérance |
| {rouge} Rouge | Esprit Saint, apôtres, martyrs | le sang et l’amour |
| {violet} Violet | Avent, Carême, défunts | la pénitence et le deuil |
| {rose} Rose | 3e dimanche de l’Avent (*Gaudete*), 4e dimanche de Carême (*Laetare*) | l’aurore et la joie, mélange de violet et de blanc |
| {blanc} Blanc ou doré | Solennités (Noël, Pâques, Assomption, Toussaint…) | la fête et la pureté |`,
  },
  {
    id: 'sanctoral', theme: 'annee', page: 16, titre: 'Le sanctoral : les fêtes des saints',
    mots: ['sanctoral', 'fêtes d’obligation'],
    texte: `
Le cycle **sanctoral** comprend les dates auxquelles on fête les saints et la Vierge Marie. Les fêtes de saints sont réparties en 4 « classes » : les **solennités (S)**, les **fêtes (F)**, les **mémoires obligatoires (M)** et les **mémoires facultatives (m)**.

! Sauf exceptions, le temporal l’emporte toujours sur le sanctoral. Exemple : si le 19 mars est un dimanche, on célèbre le dimanche et non saint Joseph.

## Dates à connaître
| Date | Fête | Classe |
| 1er janvier | Sainte Marie, Mère de Dieu | S |
| 2 février | Présentation du Seigneur au Temple | F |
| 11 février | Notre-Dame de Lourdes | m |
| 19 mars | Saint Joseph | S |
| 25 mars | Annonciation | S |
| 24 juin | Nativité de saint Jean-Baptiste | S |
| 29 juin | Saints Pierre et Paul | S |
| 6 août | Transfiguration du Seigneur | F |
| 15 août | Assomption de la Vierge Marie | S |
| 8 septembre | Nativité de la Vierge Marie | F |
| 1er octobre | Sainte Thérèse de Lisieux | M |
| 1er novembre | Toussaint | S |
| 2 novembre | Commémoration des fidèles défunts | — |
| 8 décembre | Immaculée Conception | S |

## Les 4 fêtes d’obligation en France
Noël, Ascension, Assomption et Toussaint. Leur sens : [[grandes-fetes|les grandes fêtes]].`,
  },
  {
    id: 'grandes-fetes', theme: 'annee', page: 19, titre: 'Le sens des grandes fêtes',
    mots: ['grandes fêtes', 'Toussaint', 'Noël', 'Assomption'],
    texte: `
Une **fête d’obligation** est une fête où les chrétiens doivent aller à la messe, même si elle ne tombe pas un dimanche. Il y en a quatre en France : **Noël** (25 décembre), **l’Ascension** (le jeudi, 40 jours après Pâques), **l’Assomption** (15 août) et **la Toussaint** (1er novembre).

## Noël
La fête de la naissance de Jésus, le Fils de Dieu.

## Pâques
La fête de la Résurrection de Jésus-Christ, le Fils de Dieu, mort pour nous sauver du péché. Elle tombe toujours un dimanche. Voir [[semaine-sainte|la Semaine sainte]].

## L’Ascension
La fête de la montée du Christ au Ciel, où il siège à la droite de son Père.

## La Pentecôte
La descente du Saint-Esprit sur les apôtres et la Vierge Marie, sous forme de langues de feu. C’est un dimanche, 50 jours après Pâques.

## L’Assomption
Le jour où l’on fête la montée au Ciel de la Vierge Marie, corps et âme, ce qui est un fait unique dans l’histoire.

## La Toussaint
(Contraction de « tous les saints ») Le jour où l’on fête tous les saints, connus ou inconnus, c’est-à-dire toutes les personnes qui sont au Ciel auprès de Dieu.`,
  },
  {
    id: 'semaine-sainte', theme: 'annee', page: 26, titre: 'La Semaine sainte et le Triduum pascal',
    mots: ['Triduum', 'Jours Saints'],
    texte: `
La Semaine sainte est « la grande semaine », non parce qu’elle a plus de jours que les autres ou que les jours y sont plus longs, mais « à cause de la grandeur et de la sainteté des mystères que l’on y célèbre », disait saint Jean Chrysostome.

Chaque jour de la Semaine sainte est donc appelé saint : lundi saint, mardi saint, mercredi saint, jours qui conduisent au **Triduum pascal** et au dimanche de Pâques, la solennité des solennités, la plus grande fête du christianisme.

Le Triduum est rythmé par 3 grandes liturgies, qui suivent les derniers jours de la vie terrestre de Jésus :

## Jeudi saint
Le Triduum commence par la messe du soir du Jeudi saint, en mémoire de la Cène, au cours de laquelle Jésus institua l’Eucharistie (la messe). On lit le récit de la Pâque juive avec l’agneau pascal (Ex 12, 1-14), le texte de saint Paul sur le repas du Seigneur (1 Co 11, 23-26) et l’Évangile du lavement des pieds (Jn 13, 1-15). Après l’homélie, le célébrant lave les pieds de quelques fidèles. Après la célébration, le Saint-Sacrement est transporté solennellement au **reposoir**, où l’on peut se recueillir en méditant l’agonie de Jésus à Gethsémani et son appel à « veiller et prier ».

## Vendredi saint
On célèbre la Passion et la mort de Jésus sur la croix, notamment lors du chemin de croix à quinze heures.

## Samedi saint
Jour de silence et d’attente, où l’on se souvient de la descente du Christ aux enfers. On ne célèbre ni l’Eucharistie ni de liturgie de la Parole ce jour-là. La célébration de la Résurrection commence le samedi soir à la **veillée pascale** (on dit aussi la vigile pascale).

## Dimanche de Pâques
« Pâques » signifie « passage ». Par ce passage de la mort à la vie, le Christ a sauvé l’homme du péché et l’a appelé à la vie éternelle. La Résurrection du Christ accomplit les promesses faites par Dieu à son peuple : c’est pourquoi Pâques est le sommet du calendrier liturgique chrétien.`,
  },

  // ------------------------------------------------------------------ Grandir dans la foi
  {
    id: 'saint-tarcisius', theme: 'foi', page: 2, titre: 'Saint Tarcisius, patron des servants d’autel',
    mots: ['Tarcisius'],
    texte: `
« Saint Tarcisius vécut au troisième siècle ; jeune homme, il fréquentait les catacombes de Saint-Calixte à Rome et il était très fidèle à ses engagements chrétiens. Il aimait beaucoup l’Eucharistie ; il était probablement acolyte, c’est-à-dire servant d’autel.

Dans ces années-là, l’empereur Valérien persécutait durement les chrétiens, qui étaient contraints de se réunir clandestinement pour écouter la Parole de Dieu, prier et célébrer la messe. Un jour, alors que le prêtre demandait qui était disposé à apporter l’Eucharistie aux autres frères et sœurs qui l’attendaient, le jeune Tarcisius se porta volontaire. Ce garçon semblait trop jeune pour un service aussi exigeant. “Ma jeunesse sera le meilleur abri pour l’Eucharistie”, dit alors Tarcisius au prêtre. Celui-ci, convaincu, lui confia le précieux Pain en lui disant : “Tarcisius, rappelle-toi qu’un trésor céleste est remis entre tes faibles mains. Évite les chemins fréquentés et n’oublie pas que les choses saintes ne doivent pas être jetées aux chiens ni les perles aux cochons. Protégeras-tu avec fidélité et assurance les Saints Mystères ?” “Je mourrai, répondit Tarcisius avec fermeté, plutôt que de les céder.”

En route, il rencontra des amis qui lui demandèrent de se joindre à eux. À sa réponse négative — ils étaient païens — ils devinrent soupçonneux et insistants, et se rendirent compte qu’il serrait quelque chose sur sa poitrine qu’il semblait défendre. Ils tentèrent de le lui arracher, mais en vain ; la lutte se fit de plus en plus acharnée, surtout lorsqu’ils apprirent que Tarcisius était chrétien : ils le frappèrent durement, mais il ne céda pas.

Mourant, il fut apporté au prêtre par un officier prétorien du nom de Quadratus, devenu lui aussi, clandestinement, chrétien. Il y arriva sans vie, mais il serrait encore contre sa poitrine un petit morceau de lin contenant l’Eucharistie. Il fut enterré immédiatement dans les catacombes de Saint-Calixte. Le pape Damase fit apposer une inscription sur sa tombe, selon laquelle le jeune homme mourut en 257. Le Martyrologe romain fixe la date au 15 août, et rapporte une belle tradition orale : sur le corps de saint Tarcisius, on ne retrouva pas le Très Saint Sacrement, ni dans ses mains, ni dans ses vêtements. On raconta que le pain consacré, défendu par sa vie par le petit martyr, était devenu chair de sa chair, formant ainsi avec son propre corps une unique hostie immaculée offerte à Dieu. »

~ Benoît XVI, audience générale du 4 août 2010`,
  },
  {
    id: 'bapteme', theme: 'foi', page: 12, titre: 'Les rites du baptême',
    mots: ['baptême'],
    texte: `
Lors du baptême, le prêtre verse par trois fois de l’eau sur la tête du catéchumène (celui qui demande le baptême) en disant : « Je te baptise, au nom du Père et du Fils et du Saint-Esprit. »

## Par le baptême, nous devenons :
1. Enfants de Dieu, héritiers de la vie divine.
2. Délivrés de tout péché.
3. Membres de l’Église, Corps du Christ.
4. Riches des trois vertus théologales (qui viennent de Dieu) : la foi, l’espérance et la charité.
5. Remplis de l’Esprit Saint et de ses sept dons : sagesse, intelligence, conseil, force, science, piété, crainte de Dieu.

## Les signes
- Avant d’être baptisé, le catéchumène reçoit une **onction d’huile** sur le front, qui signifie la force qu’il reçoit du Christ par le baptême.
- Après le baptême, le baptisé (ou son parrain et sa marraine) reçoit **le vêtement blanc**, qui signifie qu’il a revêtu le Christ,
- et **la lumière** prise au [[cierge-pascal|cierge pascal]], parce que le baptisé est devenu lumière dans le Christ et est appelé à toujours marcher comme un enfant de lumière.`,
  },
  {
    id: 'sens-eglise', theme: 'foi', page: 21, titre: 'Le sens de l’Église',
    mots: ['sens de l’Église'],
    texte: `
L’Église est le rassemblement de ceux qui sont convoqués par le Seigneur (en grec, *ekklesia* veut dire rassemblement, assemblée). La tâche de l’Église est que le Royaume de Dieu, commencé avec Jésus, puisse germer dans tous les peuples et se développer.

L’Église est une institution et un mystère : elle est le **Corps mystique du Christ**, l’épouse aimée du Christ et le Temple de l’Esprit Saint. Elle a été confiée par Jésus à l’apôtre Pierre, dont le pape est le successeur.`,
  },
  {
    id: 'communion-des-saints', theme: 'foi', page: 26, titre: 'La communion des saints',
    mots: ['communion des Saints'],
    texte: `
Tous ceux et toutes celles qui ont mis leur espérance dans le Christ et qui lui appartiennent par le baptême, vivants ou décédés, font partie de la « communion des saints ». Parce que nous ne sommes qu’un seul corps dans le Christ, nous vivons dans une communion qui englobe le ciel et la terre.

C’est en raison de la communion des saints que nous pouvons prier les uns pour les autres, y compris pour les morts, et que nous croyons que les morts continuent d’intercéder pour nous.

! La mort ne rompt donc pas le lien d’amour entre les hommes.`,
  },
  {
    id: 'lectio-divina', theme: 'foi', page: 23, titre: 'Lire et méditer l’Évangile',
    mots: ['Évangile du dimanche', 'évangile en entier'],
    texte: `
Cet exercice s’appelle la *lectio divina*, la « lecture divine ». Il s’agit de lire à l’avance l’Évangile du dimanche, pendant un temps de prière que tu te fixes. Par cette lecture, tu te disposes à mieux comprendre ce que le Seigneur t’enseignera pendant la messe, par sa Parole.

## Une petite méthode pour commencer
1. Prier le Saint-Esprit d’ouvrir ton cœur et ton intelligence à la Parole de Dieu.
2. Lire le texte de l’Évangile, calmement. Ne pas hésiter à le relire plusieurs fois.
3. Prendre un petit temps de méditation pour découvrir ce qui te marque, ce que tu trouves beau, peut-être ce qui t’intrigue ou que tu ne comprends pas.
4. Offrir dans la prière ce que tu as découvert, et demander à Dieu de t’aider à demeurer en son amour.

## Pour aller plus loin : préparer les lectures du dimanche
C’est le même exercice, en plus approfondi : tu ajoutes à l’Évangile les autres lectures et le psaume. Il te faut donc un peu plus de temps. La méthode est la même, avec une étape de plus à la fin :

5. Chercher comment, dans ta vie quotidienne, cette méditation de la Parole de Dieu peut transformer tes actes et tes paroles, tes pensées et tes prières, pour les tourner davantage vers le Christ, notre Sauveur.`,
  },
  {
    id: 'directeur-spirituel', theme: 'foi', page: 34, titre: 'Avoir un accompagnateur spirituel',
    mots: ['vie spirituelle', 'directeur spirituel'],
    texte: `
Afin de faire grandir ta foi, ton espérance et ta charité, il est bon de recourir aux conseils d’un prêtre. On appelle cette relation privilégiée une **direction spirituelle** ou un **accompagnement spirituel**. Ces expressions désignent une seule chose : être aidé par quelqu’un de plus expérimenté que soi dans son cheminement vers Jésus.`,
  },
];

export const CHAPITRE_PAR_ID = Object.fromEntries(CHAPITRES.map((c) => [c.id, c]));

const normaliser = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '\'');

/** Chapitre du manuel le plus pertinent pour un libellé de compétence (ou null). */
export function chapitreManuel(libelle) {
  const l = normaliser(libelle);
  let meilleur = null;
  let longueur = 0;
  // L'expression la plus longue gagne (« Préparer l’autel » plutôt que « autel »).
  for (const c of CHAPITRES) {
    for (const m of c.mots) {
      if (m.length > longueur && l.includes(normaliser(m))) { meilleur = c; longueur = m.length; }
    }
  }
  return meilleur;
}

/** Recherche plein texte (titres en priorité), insensible aux accents. */
export function rechercherManuel(requete) {
  const mots = normaliser(requete).split(/\s+/).filter((m) => m.length > 1);
  if (!mots.length) return [];
  return CHAPITRES
    .map((c) => {
      const titre = normaliser(c.titre);
      const corps = normaliser(c.texte);
      if (!mots.every((m) => titre.includes(m) || corps.includes(m))) return null;
      return { c, score: mots.filter((m) => titre.includes(m)).length };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.c);
}
