// Référentiel des grades et compétences — GÉNÉRÉ à partir des livrets de progression
// « Carnet de progression Servants d’autel » et « Carnet de progression Capelines – Servantes de Jésus »
// (paroisse de Lieusaint, Moissy-Réau). Données de référence, aucune donnée personnelle.
// En production, ce référentiel sera géré par l’admin (écran Référentiels) et stocké côté serveur.

export const CATEGORIES = {
  priere: { nom: 'Vie de prière', icone: '🕯️' },
  connaissance: { nom: 'Connaissance de la liturgie', icone: '📖' },
  service: { nom: 'Service de la liturgie', icone: '🙌' },
};

export const REFERENTIEL = {
  "parcours": [
    {
      "id": "servants",
      "nom": "Servants d’autel",
      "insigne": "cordon",
      "grades": [
        {
          "id": "S-POS",
          "rang": 1,
          "nom": "Postulant",
          "insigne": "Aube sans croix",
          "couleur": "aube",
          "competences": [
            {
              "id": "S-POS-01",
              "categorie": "service",
              "libelle": "Avoir servi lors d’une messe"
            },
            {
              "id": "S-POS-02",
              "categorie": "service",
              "libelle": "Avoir déjà assisté à au moins une réunion"
            }
          ]
        },
        {
          "id": "S-NOV",
          "rang": 2,
          "nom": "Novice",
          "insigne": "Croix à cordon blanc",
          "couleur": "blanc",
          "competences": [
            {
              "id": "S-NOV-01",
              "categorie": "priere",
              "libelle": "Le Notre Père, le Je vous salue Marie et le Gloire au Père"
            },
            {
              "id": "S-NOV-02",
              "categorie": "priere",
              "libelle": "Le sens des mains jointes et des positions (assis, debout, à genoux)"
            },
            {
              "id": "S-NOV-03",
              "categorie": "connaissance",
              "libelle": "Le sens des vêtements du servant : aube, cordon, croix"
            },
            {
              "id": "S-NOV-04",
              "categorie": "connaissance",
              "libelle": "Le déroulement de la messe (les grandes parties)"
            },
            {
              "id": "S-NOV-05",
              "categorie": "connaissance",
              "libelle": "L’organisation de l’espace sacré d’une église"
            },
            {
              "id": "S-NOV-06",
              "categorie": "service",
              "libelle": "S’habiller correctement (aube, cordon, souliers)"
            },
            {
              "id": "S-NOV-07",
              "categorie": "service",
              "libelle": "Ranger son aube"
            },
            {
              "id": "S-NOV-08",
              "categorie": "service",
              "libelle": "Se tenir et se déplacer au chœur"
            },
            {
              "id": "S-NOV-09",
              "categorie": "service",
              "libelle": "S’incliner, faire une génuflexion"
            },
            {
              "id": "S-NOV-10",
              "categorie": "service",
              "libelle": "Accomplir la fonction de naviculaire",
              "role": "Naviculaire"
            },
            {
              "id": "S-NOV-11",
              "categorie": "service",
              "libelle": "Marcher en procession"
            },
            {
              "id": "S-NOV-12",
              "categorie": "service",
              "libelle": "Joindre mes mains"
            }
          ]
        },
        {
          "id": "S-CER",
          "rang": 3,
          "nom": "Céroféraire",
          "insigne": "Croix à cordon vert",
          "couleur": "vert",
          "competences": [
            {
              "id": "S-CER-01",
              "categorie": "priere",
              "libelle": "Je confesse à Dieu"
            },
            {
              "id": "S-CER-02",
              "categorie": "priere",
              "libelle": "Faire silence 5 minutes avant la messe pour préparer son cœur"
            },
            {
              "id": "S-CER-03",
              "categorie": "priere",
              "libelle": "Prier régulièrement (signe de croix au réveil)"
            },
            {
              "id": "S-CER-04",
              "categorie": "connaissance",
              "libelle": "Les objets liturgiques (vases sacrés, burettes, aiguière et bassin)"
            },
            {
              "id": "S-CER-05",
              "categorie": "connaissance",
              "libelle": "Les principaux temps de l’année liturgique et leur couleur"
            },
            {
              "id": "S-CER-06",
              "categorie": "service",
              "libelle": "Présenter les burettes, seul et à deux"
            },
            {
              "id": "S-CER-07",
              "categorie": "service",
              "libelle": "Servir le lavabo",
              "role": "Lavabo"
            },
            {
              "id": "S-CER-08",
              "categorie": "service",
              "libelle": "Faire fonction de céroféraire",
              "role": "Céroféraire"
            },
            {
              "id": "S-CER-09",
              "categorie": "service",
              "libelle": "Débarrasser l’autel, guidé par un aîné"
            },
            {
              "id": "S-CER-10",
              "categorie": "service",
              "libelle": "Tenir et présenter le missel correctement"
            },
            {
              "id": "S-CER-11",
              "categorie": "service",
              "libelle": "Savoir ranger son cordon en chaînette"
            }
          ]
        },
        {
          "id": "S-ACO",
          "rang": 4,
          "nom": "Acolyte",
          "insigne": "Croix à cordon violet",
          "couleur": "violet",
          "competences": [
            {
              "id": "S-ACO-01",
              "categorie": "priere",
              "libelle": "L’acte de contrition"
            },
            {
              "id": "S-ACO-02",
              "categorie": "priere",
              "libelle": "Prier tous les jours au moins par un Notre Père et un Je vous salue Marie"
            },
            {
              "id": "S-ACO-03",
              "categorie": "connaissance",
              "libelle": "Les objets liturgiques : les linges d’autel"
            },
            {
              "id": "S-ACO-04",
              "categorie": "connaissance",
              "libelle": "Le symbole de la lumière et du cierge pascal"
            },
            {
              "id": "S-ACO-05",
              "categorie": "connaissance",
              "libelle": "Le sens de l’Offertoire"
            },
            {
              "id": "S-ACO-06",
              "categorie": "connaissance",
              "libelle": "Connaître l’ordre des processions"
            },
            {
              "id": "S-ACO-07",
              "categorie": "service",
              "libelle": "Sonner la clochette"
            },
            {
              "id": "S-ACO-08",
              "categorie": "service",
              "libelle": "Faire fonction d’acolyte de cierge",
              "role": "Acolyte"
            },
            {
              "id": "S-ACO-09",
              "categorie": "service",
              "libelle": "Savoir présenter le missel à la bonne page"
            },
            {
              "id": "S-ACO-10",
              "categorie": "service",
              "libelle": "Faire fonction de cruciféraire",
              "role": "Cruciféraire"
            },
            {
              "id": "S-ACO-11",
              "categorie": "service",
              "libelle": "Servir les purifications"
            },
            {
              "id": "S-ACO-12",
              "categorie": "service",
              "libelle": "Aider à ranger la crédence après la messe"
            },
            {
              "id": "S-ACO-13",
              "categorie": "service",
              "libelle": "Servir la messe seul"
            }
          ]
        },
        {
          "id": "S-THU",
          "rang": 5,
          "nom": "Thuriféraire",
          "insigne": "Croix à cordon rouge",
          "couleur": "rouge",
          "competences": [
            {
              "id": "S-THU-01",
              "categorie": "priere",
              "libelle": "Je crois en Dieu (Symbole des Apôtres)"
            },
            {
              "id": "S-THU-02",
              "categorie": "priere",
              "libelle": "Se confesser avant les grandes fêtes"
            },
            {
              "id": "S-THU-03",
              "categorie": "priere",
              "libelle": "Prier matin et soir"
            },
            {
              "id": "S-THU-04",
              "categorie": "connaissance",
              "libelle": "Le déroulement de la messe (détails)"
            },
            {
              "id": "S-THU-05",
              "categorie": "connaissance",
              "libelle": "La préparation de la crédence"
            },
            {
              "id": "S-THU-06",
              "categorie": "connaissance",
              "libelle": "L’année liturgique (détails)"
            },
            {
              "id": "S-THU-07",
              "categorie": "connaissance",
              "libelle": "Le symbolisme de l’encens"
            },
            {
              "id": "S-THU-08",
              "categorie": "connaissance",
              "libelle": "Les conditions pour communier"
            },
            {
              "id": "S-THU-09",
              "categorie": "service",
              "libelle": "Préparer et nettoyer l’encensoir"
            },
            {
              "id": "S-THU-10",
              "categorie": "service",
              "libelle": "Faire fonction de thuriféraire à la messe, avec ou sans diacre",
              "role": "Thuriféraire"
            },
            {
              "id": "S-THU-11",
              "categorie": "service",
              "libelle": "Être attentif aux jeunes servants"
            },
            {
              "id": "S-THU-12",
              "categorie": "service",
              "libelle": "Savoir servir la messe dans une autre église et avec différents prêtres"
            },
            {
              "id": "S-THU-13",
              "categorie": "service",
              "libelle": "Veiller au rangement après la messe"
            }
          ]
        },
        {
          "id": "S-CRM",
          "rang": 6,
          "nom": "Cérémoniaire",
          "insigne": "Croix à cordon or",
          "couleur": "or",
          "competences": [
            {
              "id": "S-CRM-01",
              "categorie": "priere",
              "libelle": "Le Pater noster (Notre Père en latin)"
            },
            {
              "id": "S-CRM-02",
              "categorie": "priere",
              "libelle": "Préparer l’Évangile du dimanche"
            },
            {
              "id": "S-CRM-03",
              "categorie": "priere",
              "libelle": "Faire prier les servants avant la messe"
            },
            {
              "id": "S-CRM-04",
              "categorie": "connaissance",
              "libelle": "Les différents livres liturgiques"
            },
            {
              "id": "S-CRM-05",
              "categorie": "connaissance",
              "libelle": "Les vêtements du prêtre et du diacre"
            },
            {
              "id": "S-CRM-06",
              "categorie": "connaissance",
              "libelle": "Le Triduum pascal"
            },
            {
              "id": "S-CRM-07",
              "categorie": "service",
              "libelle": "Préparer le lectionnaire et le missel"
            },
            {
              "id": "S-CRM-08",
              "categorie": "service",
              "libelle": "Savoir tourner les pages du missel à l’autel"
            },
            {
              "id": "S-CRM-09",
              "categorie": "service",
              "libelle": "Préparer l’autel pour l’Offertoire et la postcommunion"
            },
            {
              "id": "S-CRM-10",
              "categorie": "service",
              "libelle": "Faire fonction de cérémoniaire",
              "role": "Cérémoniaire"
            },
            {
              "id": "S-CRM-11",
              "categorie": "service",
              "libelle": "Distribuer les fonctions avant la messe"
            },
            {
              "id": "S-CRM-12",
              "categorie": "service",
              "libelle": "Participer à la formation des plus jeunes"
            },
            {
              "id": "S-CRM-13",
              "categorie": "service",
              "libelle": "Être grand clerc du diocèse"
            }
          ]
        },
        {
          "id": "S-GCR",
          "rang": 7,
          "nom": "Grand Cérémoniaire",
          "insigne": "Croix à cordon rouge et or",
          "couleur": "rouge-or",
          "competences": [
            {
              "id": "S-GCR-01",
              "categorie": "priere",
              "libelle": "Voir régulièrement un prêtre pour faire le point avec lui sur sa vie spirituelle"
            },
            {
              "id": "S-GCR-02",
              "categorie": "connaissance",
              "libelle": "Savoir utiliser les rubriques du Missel romain et la PGMR (Présentation générale du Missel romain)"
            },
            {
              "id": "S-GCR-03",
              "categorie": "service",
              "libelle": "Avoir servi tous les offices du Triduum"
            },
            {
              "id": "S-GCR-04",
              "categorie": "service",
              "libelle": "Faire fonction de cérémoniaire l’un des jours saints"
            },
            {
              "id": "S-GCR-05",
              "categorie": "service",
              "libelle": "Préparer et diriger une messe pontificale (avec l’évêque)"
            },
            {
              "id": "S-GCR-06",
              "categorie": "service",
              "libelle": "Servir occasionnellement un baptême, un mariage, des vêpres ou des obsèques"
            },
            {
              "id": "S-GCR-07",
              "categorie": "service",
              "libelle": "Participer activement à la formation des servants"
            },
            {
              "id": "S-GCR-08",
              "categorie": "service",
              "libelle": "Servir régulièrement les cérémonies diocésaines avec les grands clercs"
            }
          ]
        }
      ]
    },
    {
      "id": "capelines",
      "nom": "Capelines – Servantes de l’assemblée",
      "insigne": "ruban",
      "grades": [
        {
          "id": "C-POS",
          "rang": 1,
          "nom": "Postulante",
          "insigne": "Cape sans ruban",
          "couleur": "aube",
          "competences": [
            {
              "id": "C-POS-01",
              "categorie": "service",
              "libelle": "Avoir servi lors d’une messe"
            },
            {
              "id": "C-POS-02",
              "categorie": "service",
              "libelle": "Avoir déjà assisté à au moins une réunion"
            }
          ]
        },
        {
          "id": "C-NOV",
          "rang": 2,
          "nom": "Novice",
          "insigne": "Ruban blanc",
          "couleur": "blanc",
          "competences": [
            {
              "id": "C-NOV-01",
              "categorie": "priere",
              "libelle": "Le Notre Père et le Je confesse à Dieu (en français)"
            },
            {
              "id": "C-NOV-02",
              "categorie": "priere",
              "libelle": "Le Kyrie (en français)"
            },
            {
              "id": "C-NOV-03",
              "categorie": "priere",
              "libelle": "Le Je vous salue Marie"
            },
            {
              "id": "C-NOV-04",
              "categorie": "priere",
              "libelle": "Le répons « Seigneur, je ne suis pas digne de te recevoir… »"
            },
            {
              "id": "C-NOV-05",
              "categorie": "priere",
              "libelle": "Les réponses aux lectures et à l’Évangile"
            },
            {
              "id": "C-NOV-06",
              "categorie": "priere",
              "libelle": "Je fais ma prière tous les soirs"
            },
            {
              "id": "C-NOV-07",
              "categorie": "priere",
              "libelle": "Mon effort concret (signé par les parents)"
            },
            {
              "id": "C-NOV-08",
              "categorie": "priere",
              "libelle": "Mon attitude : la piété à la messe"
            },
            {
              "id": "C-NOV-09",
              "categorie": "connaissance",
              "libelle": "Le déroulement de la messe (I) : les grandes parties"
            },
            {
              "id": "C-NOV-10",
              "categorie": "connaissance",
              "libelle": "La signification de la communion"
            },
            {
              "id": "C-NOV-11",
              "categorie": "connaissance",
              "libelle": "La signification de la bénédiction"
            },
            {
              "id": "C-NOV-12",
              "categorie": "connaissance",
              "libelle": "Les gestes de la prière"
            },
            {
              "id": "C-NOV-13",
              "categorie": "connaissance",
              "libelle": "La signification de l’eau bénite"
            },
            {
              "id": "C-NOV-14",
              "categorie": "connaissance",
              "libelle": "Les fêtes de Noël et de Pâques"
            },
            {
              "id": "C-NOV-15",
              "categorie": "connaissance",
              "libelle": "La signification de ma cape blanche"
            },
            {
              "id": "C-NOV-16",
              "categorie": "connaissance",
              "libelle": "Les vases sacrés (description et usage)"
            },
            {
              "id": "C-NOV-17",
              "categorie": "service",
              "libelle": "Mettre et ranger ma cape"
            },
            {
              "id": "C-NOV-18",
              "categorie": "service",
              "libelle": "Marcher en procession (entrée et sortie)"
            },
            {
              "id": "C-NOV-19",
              "categorie": "service",
              "libelle": "Joindre mes mains"
            },
            {
              "id": "C-NOV-20",
              "categorie": "service",
              "libelle": "Croiser ma cape quand je suis assise"
            },
            {
              "id": "C-NOV-21",
              "categorie": "service",
              "libelle": "Savoir me tenir correctement"
            },
            {
              "id": "C-NOV-22",
              "categorie": "service",
              "libelle": "Distribuer, avec le sourire, les carnets de chant et la feuille paroissiale"
            },
            {
              "id": "C-NOV-23",
              "categorie": "service",
              "libelle": "Faire un beau mouvement de communion"
            },
            {
              "id": "C-NOV-24",
              "categorie": "service",
              "libelle": "Ponctualité : j’arrive cinq minutes avant l’heure de la messe"
            },
            {
              "id": "C-NOV-25",
              "categorie": "service",
              "libelle": "S’incliner, faire une génuflexion"
            }
          ]
        },
        {
          "id": "C-PET",
          "rang": 3,
          "nom": "Petite Capeline",
          "insigne": "Ruban vert",
          "couleur": "vert",
          "competences": [
            {
              "id": "C-PET-01",
              "categorie": "priere",
              "libelle": "Le Kyrie (en grec)"
            },
            {
              "id": "C-PET-02",
              "categorie": "priere",
              "libelle": "Le Symbole des Apôtres"
            },
            {
              "id": "C-PET-03",
              "categorie": "priere",
              "libelle": "Le Sanctus (en français)"
            },
            {
              "id": "C-PET-04",
              "categorie": "priere",
              "libelle": "L’Agneau de Dieu (en français)"
            },
            {
              "id": "C-PET-05",
              "categorie": "priere",
              "libelle": "Le dialogue de la Préface"
            },
            {
              "id": "C-PET-06",
              "categorie": "priere",
              "libelle": "L’acclamation « Nous proclamons ta mort »"
            },
            {
              "id": "C-PET-07",
              "categorie": "priere",
              "libelle": "Ma prière tous les matins"
            },
            {
              "id": "C-PET-08",
              "categorie": "priere",
              "libelle": "Le chant « Voici que l’ange Gabriel »"
            },
            {
              "id": "C-PET-09",
              "categorie": "priere",
              "libelle": "Mon 1er effort concret (signé par les parents)"
            },
            {
              "id": "C-PET-10",
              "categorie": "priere",
              "libelle": "Mon 2e effort concret (signé par les parents)"
            },
            {
              "id": "C-PET-11",
              "categorie": "priere",
              "libelle": "Mon attitude : l’exemplarité à la messe envers les autres capelines et les paroissiens"
            },
            {
              "id": "C-PET-12",
              "categorie": "connaissance",
              "libelle": "La signification de la lumière et du cierge pascal"
            },
            {
              "id": "C-PET-13",
              "categorie": "connaissance",
              "libelle": "La signification de la messe"
            },
            {
              "id": "C-PET-14",
              "categorie": "connaissance",
              "libelle": "La signification de la Consécration"
            },
            {
              "id": "C-PET-15",
              "categorie": "connaissance",
              "libelle": "Les gestes de prière du prêtre"
            },
            {
              "id": "C-PET-16",
              "categorie": "connaissance",
              "libelle": "Les 7 couleurs liturgiques"
            },
            {
              "id": "C-PET-17",
              "categorie": "connaissance",
              "libelle": "Le sens de la Toussaint et de l’Assomption"
            },
            {
              "id": "C-PET-18",
              "categorie": "connaissance",
              "libelle": "Les linges sacrés (description et usage)"
            },
            {
              "id": "C-PET-19",
              "categorie": "connaissance",
              "libelle": "La table des offrandes ou crédence (description)"
            },
            {
              "id": "C-PET-20",
              "categorie": "service",
              "libelle": "J’aide les autres à s’habiller"
            },
            {
              "id": "C-PET-21",
              "categorie": "service",
              "libelle": "Je sais porter les cierges d’Eucharistie (pétoches)",
              "role": "Porteuse de cierges"
            },
            {
              "id": "C-PET-22",
              "categorie": "service",
              "libelle": "Ma tenue du dimanche (habillement)"
            },
            {
              "id": "C-PET-23",
              "categorie": "service",
              "libelle": "Je transmets la paix du Christ"
            },
            {
              "id": "C-PET-24",
              "categorie": "service",
              "libelle": "J’apporte les offrandes",
              "role": "Offrandes"
            },
            {
              "id": "C-PET-25",
              "categorie": "service",
              "libelle": "Ponctualité : j’arrive cinq minutes avant la messe"
            }
          ]
        },
        {
          "id": "C-GRA",
          "rang": 4,
          "nom": "Capeline de grâce",
          "insigne": "Ruban bleu",
          "couleur": "bleu",
          "competences": [
            {
              "id": "C-GRA-01",
              "categorie": "priere",
              "libelle": "Le Sanctus (en latin)"
            },
            {
              "id": "C-GRA-02",
              "categorie": "priere",
              "libelle": "Le Gloria (en français)"
            },
            {
              "id": "C-GRA-03",
              "categorie": "priere",
              "libelle": "Je fais mon examen de conscience le soir"
            },
            {
              "id": "C-GRA-04",
              "categorie": "priere",
              "libelle": "L’acte de contrition"
            },
            {
              "id": "C-GRA-05",
              "categorie": "priere",
              "libelle": "Je connais toutes les réponses de la messe"
            },
            {
              "id": "C-GRA-06",
              "categorie": "priere",
              "libelle": "Je récite une dizaine de chapelet chaque jour"
            },
            {
              "id": "C-GRA-07",
              "categorie": "priere",
              "libelle": "Ma tenue à la messe"
            },
            {
              "id": "C-GRA-08",
              "categorie": "priere",
              "libelle": "Je me confesse avant les grandes fêtes"
            },
            {
              "id": "C-GRA-09",
              "categorie": "priere",
              "libelle": "Mon 1er effort concret (signé par les parents)"
            },
            {
              "id": "C-GRA-10",
              "categorie": "priere",
              "libelle": "Mon 2e effort concret (signé par les parents)"
            },
            {
              "id": "C-GRA-11",
              "categorie": "priere",
              "libelle": "Mon attitude : l’attention aux autres"
            },
            {
              "id": "C-GRA-12",
              "categorie": "connaissance",
              "libelle": "Le déroulement de la messe (II) : les détails"
            },
            {
              "id": "C-GRA-13",
              "categorie": "connaissance",
              "libelle": "Le sens de l’Offertoire et des offrandes"
            },
            {
              "id": "C-GRA-14",
              "categorie": "connaissance",
              "libelle": "La signification de l’encens"
            },
            {
              "id": "C-GRA-15",
              "categorie": "connaissance",
              "libelle": "Le ministère du prêtre et du diacre"
            },
            {
              "id": "C-GRA-16",
              "categorie": "connaissance",
              "libelle": "Le déroulement de l’année liturgique"
            },
            {
              "id": "C-GRA-17",
              "categorie": "connaissance",
              "libelle": "Les ornements du prêtre à la messe"
            },
            {
              "id": "C-GRA-18",
              "categorie": "service",
              "libelle": "J’organise la transmission de la paix du Christ"
            },
            {
              "id": "C-GRA-19",
              "categorie": "service",
              "libelle": "Je sais faire rectifier les gestes de prière"
            },
            {
              "id": "C-GRA-20",
              "categorie": "service",
              "libelle": "J’attribue les capes"
            },
            {
              "id": "C-GRA-21",
              "categorie": "service",
              "libelle": "Je place les servantes par taille"
            },
            {
              "id": "C-GRA-22",
              "categorie": "service",
              "libelle": "J’organise la procession des offrandes"
            },
            {
              "id": "C-GRA-23",
              "categorie": "service",
              "libelle": "Je prépare la table des offrandes"
            },
            {
              "id": "C-GRA-24",
              "categorie": "service",
              "libelle": "Je prépare les burettes"
            },
            {
              "id": "C-GRA-25",
              "categorie": "service",
              "libelle": "J’organise la communion des servantes"
            },
            {
              "id": "C-GRA-26",
              "categorie": "service",
              "libelle": "J’aide à ranger le sanctuaire (à mon tour)"
            },
            {
              "id": "C-GRA-27",
              "categorie": "service",
              "libelle": "Ponctualité : j’arrive au moins un quart d’heure avant la messe"
            },
            {
              "id": "C-GRA-28",
              "categorie": "service",
              "libelle": "Je fais prier l’assemblée avant la messe"
            }
          ]
        },
        {
          "id": "C-HON",
          "rang": 5,
          "nom": "Capeline d’honneur",
          "insigne": "Ruban rouge",
          "couleur": "rouge",
          "competences": [
            {
              "id": "C-HON-01",
              "categorie": "priere",
              "libelle": "Je chante à la messe"
            },
            {
              "id": "C-HON-02",
              "categorie": "priere",
              "libelle": "Je connais et prie le « Souvenez-vous »"
            },
            {
              "id": "C-HON-03",
              "categorie": "priere",
              "libelle": "Je fais mon action de grâces après la communion"
            },
            {
              "id": "C-HON-04",
              "categorie": "priere",
              "libelle": "Je connais et prie l’Angélus (en français)"
            },
            {
              "id": "C-HON-05",
              "categorie": "priere",
              "libelle": "Je me confesse régulièrement"
            },
            {
              "id": "C-HON-06",
              "categorie": "priere",
              "libelle": "Je dis le bénédicité avant le repas"
            },
            {
              "id": "C-HON-07",
              "categorie": "priere",
              "libelle": "Mon 1er effort concret (signé par les parents)"
            },
            {
              "id": "C-HON-08",
              "categorie": "priere",
              "libelle": "Mon 2e effort concret (signé par les parents)"
            },
            {
              "id": "C-HON-09",
              "categorie": "priere",
              "libelle": "Mon intention de prière ou mon sacrifice"
            },
            {
              "id": "C-HON-10",
              "categorie": "priere",
              "libelle": "Mon attitude : savoir conseiller ou reprendre avec charité"
            },
            {
              "id": "C-HON-11",
              "categorie": "connaissance",
              "libelle": "Énumération et sens de toutes les grandes fêtes"
            },
            {
              "id": "C-HON-12",
              "categorie": "connaissance",
              "libelle": "Le sens de l’Église"
            },
            {
              "id": "C-HON-13",
              "categorie": "connaissance",
              "libelle": "Le sens de la communion des saints"
            },
            {
              "id": "C-HON-14",
              "categorie": "connaissance",
              "libelle": "Je connais l’organisation de la sacristie"
            },
            {
              "id": "C-HON-15",
              "categorie": "service",
              "libelle": "Je participe aux répétitions comme aînée (faire réviser un mouvement, par exemple)"
            },
            {
              "id": "C-HON-16",
              "categorie": "service",
              "libelle": "Je veille à la propreté des capes (signaler celles à laver ou à réparer)"
            },
            {
              "id": "C-HON-17",
              "categorie": "service",
              "libelle": "Je dirige la procession des cierges d’Eucharistie"
            },
            {
              "id": "C-HON-18",
              "categorie": "service",
              "libelle": "Je dirige les processions et les mouvements (procession des offrandes, baiser de paix, quête, communion…)"
            },
            {
              "id": "C-HON-19",
              "categorie": "service",
              "libelle": "J’attribue les rôles de chacune avec justice"
            },
            {
              "id": "C-HON-20",
              "categorie": "service",
              "libelle": "Je prépare les vêtements sacerdotaux"
            },
            {
              "id": "C-HON-21",
              "categorie": "service",
              "libelle": "Je prépare les nappes de communion"
            },
            {
              "id": "C-HON-22",
              "categorie": "service",
              "libelle": "J’organise le rangement du sanctuaire"
            },
            {
              "id": "C-HON-23",
              "categorie": "service",
              "libelle": "Je connais les règles d’entretien des vases sacrés (objets en cuivre et en verre)"
            },
            {
              "id": "C-HON-24",
              "categorie": "service",
              "libelle": "Ponctualité : j’arrive une demi-heure avant la messe pour tout préparer"
            }
          ]
        },
        {
          "id": "C-GRD",
          "rang": 6,
          "nom": "Grande Capeline",
          "insigne": "Ruban or",
          "couleur": "or",
          "competences": [
            {
              "id": "C-GRD-01",
              "categorie": "priere",
              "libelle": "Je prie pour un prêtre ou une religieuse"
            },
            {
              "id": "C-GRD-02",
              "categorie": "priere",
              "libelle": "Je connais les 10 commandements"
            },
            {
              "id": "C-GRD-03",
              "categorie": "connaissance",
              "libelle": "Les objets du culte en dehors de la messe"
            },
            {
              "id": "C-GRD-04",
              "categorie": "connaissance",
              "libelle": "Je sais transmettre mon savoir de façon claire, patiente et ordonnée"
            },
            {
              "id": "C-GRD-05",
              "categorie": "connaissance",
              "libelle": "J’ai lu un évangile en entier (celui de saint Marc, par exemple)"
            },
            {
              "id": "C-GRD-06",
              "categorie": "connaissance",
              "libelle": "J’ai lu et médité le contenu de la prière eucharistique"
            },
            {
              "id": "C-GRD-07",
              "categorie": "priere",
              "libelle": "Mon effort concret (signé par les parents)"
            },
            {
              "id": "C-GRD-08",
              "categorie": "priere",
              "libelle": "Mon sacrifice"
            },
            {
              "id": "C-GRD-09",
              "categorie": "priere",
              "libelle": "Mon attitude : savoir gouverner avec douceur et obéir à l’autorité"
            },
            {
              "id": "C-GRD-10",
              "categorie": "service",
              "libelle": "Je chante le psaume à la messe"
            },
            {
              "id": "C-GRD-11",
              "categorie": "service",
              "libelle": "Je fais partie de l’encadrement lors des répétitions (j’aide à leur bon déroulement)"
            },
            {
              "id": "C-GRD-12",
              "categorie": "service",
              "libelle": "Je participe à l’entretien du matériel liturgique (propreté des vases sacrés, cierges, aubes)"
            },
            {
              "id": "C-GRD-13",
              "categorie": "service",
              "libelle": "Je sais réparer un oubli (de mouvement ou de matériel) au cours de la messe"
            },
            {
              "id": "C-GRD-14",
              "categorie": "service",
              "libelle": "Je supervise les différents services avant et après la messe"
            },
            {
              "id": "C-GRD-15",
              "categorie": "service",
              "libelle": "Ponctualité : j’arrive une demi-heure en avance pour connaître le déroulement de la messe du jour, prévoir et transmettre les changements"
            },
            {
              "id": "C-GRD-16",
              "categorie": "service",
              "libelle": "J’organise le rangement du sanctuaire"
            },
            {
              "id": "C-GRD-17",
              "categorie": "service",
              "libelle": "Je connais les règles d’entretien des vases sacrés (objets en argent et en or)"
            }
          ]
        }
      ]
    }
  ],
  "distinctions": [
    {
      "id": "S-GCL",
      "parcours": "servants",
      "nom": "Grand Clerc du diocèse",
      "insigne": "Croix des grands-clercs",
      "competences": [
        {
          "id": "S-GCL-01",
          "categorie": "priere",
          "libelle": "Avoir reçu le sacrement de confirmation"
        },
        {
          "id": "S-GCL-02",
          "categorie": "service",
          "libelle": "Être acolyte"
        }
      ]
    }
  ]
};
