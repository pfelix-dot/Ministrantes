# Étape 2 : génère js/data/referentiel.js (grades, insignes, niveau Postulant·e, critères ajoutés, rôles liturgiques).
# Usage : python3 generer.py competences.json ../../js/data/referentiel.js
import json, re, sys
d = json.load(open(sys.argv[1]))
# Relecture éditoriale (déc. 2026) : les carnets papier ont des coquilles et des formulations
# incomplètes. Le sens est gardé ; seuls l'orthographe, la typographie et la clarté changent.
CORRECTIONS = {
    "Le Notre Père & le Confíteor (en français)": "Le Notre Père et le Je confesse à Dieu (en français)",
    "Le répons : « Seigneur, je ne suis pas digne »": "Le répons « Seigneur, je ne suis pas digne de te recevoir… »",
    "La réponse aux lectures & à l’Évangile": "Les réponses aux lectures et à l’Évangile",
    "Le sens des mains jointes et des positions assis, debout, à genoux": "Le sens des mains jointes et des positions (assis, debout, à genoux)",
    "Le déroulement de la Messe (I) (les grandes parties)": "Le déroulement de la messe (I) : les grandes parties",
    "Le déroulement de la Messe (II) (détails)": "Le déroulement de la messe (II) : les détails",
    "Les objets liturgiques : Les linges d’autel": "Les objets liturgiques : les linges d’autel",
    "Acte de contrition": "L’acte de contrition",
    "Je crois en Dieu (Symbole des apôtres)": "Je crois en Dieu (Symbole des Apôtres)",
    "Le Pater noster": "Le Pater noster (Notre Père en latin)",
    "Présenter les burettes seul & à deux": "Présenter les burettes, seul et à deux",
    "Savoir ranger son cordon en chainette": "Savoir ranger son cordon en chaînette",
    "Servir la messe seule": "Servir la messe seul",
    "Etre Acolyte": "Être acolyte",
    "Etre Grand Clerc du diocèse": "Être grand clerc du diocèse",
    "Servir régulièrement les cérémonies diocésaines avec les grand-clercs": "Servir régulièrement les cérémonies diocésaines avec les grands clercs",
    "Savoir utiliser les rubriques du Missel Romain et la PGMR": "Savoir utiliser les rubriques du Missel romain et la PGMR (Présentation générale du Missel romain)",
    "Faire fonction de cérémoniaire l’un des Jours Saints": "Faire fonction de cérémoniaire l’un des jours saints",
    "Avoir servi tous les Offices du Triduum": "Avoir servi tous les offices du Triduum",
    "La table des offrandes (description) (la crédence)": "La table des offrandes ou crédence (description)",
    "Le chant : « Voici que l’Ange Gabriel »": "Le chant « Voici que l’ange Gabriel »",
    "L’acclamation : « Nous proclamons ta mort »": "L’acclamation « Nous proclamons ta mort »",
    "Ponctualité : j’arrive 5 minutes avant la Messe": "Ponctualité : j’arrive cinq minutes avant la messe",
    "Ponctualité : j’arrive au moins ¼ d’heure avant la Messe": "Ponctualité : j’arrive au moins un quart d’heure avant la messe",
    "Ponctualité : j’arrive ½ heure avant la Messe pour tout préparer": "Ponctualité : j’arrive une demi-heure avant la messe pour tout préparer",
    "Ponctualité : j’arrive une ½ heure en avance pour prendre connaissance du déroulement de la Messe du jour et prévoir/transmettre les modifications en conséquence.":
        "Ponctualité : j’arrive une demi-heure en avance pour connaître le déroulement de la messe du jour, prévoir et transmettre les changements",
    "Je connais et prie l’Angélus (français)": "Je connais et prie l’Angélus (en français)",
    "Mon intention de prière ou mon sacrifice :": "Mon intention de prière ou mon sacrifice",
    "Mon sacrifice :": "Mon sacrifice",
    "J’ai lu un évangile en entier (Saint-Marc, par exemple)": "J’ai lu un évangile en entier (celui de saint Marc, par exemple)",
    "J’ai lu et médité le contenu de la Prière Eucharistique": "J’ai lu et médité le contenu de la prière eucharistique",
    "Je fais partie de l’encadrement lors des répétitions (j’aide à son bon déroulement)": "Je fais partie de l’encadrement lors des répétitions (j’aide à leur bon déroulement)",
}
# Catégorie mal placée dans le carnet (lunettes au lieu de bougie) : un effort se range avec la prière.
CATEGORIES_CORRIGEES = {("capelines", "Mon effort concret (signé par les parents)"): "priere"}

def clean(t):
    t = re.sub(r"(\d) (er|e) ", r"\1\2 ", t).replace("postcomunion","postcommunion").replace("Les conditions communier","Les conditions pour communier")
    t = t.replace(" ».", " »").strip()
    t = CORRECTIONS.get(t, t)
    t = t.replace(" : (signé", " (signé").replace(" & ", " et ")
    # Minuscules usuelles en milieu de phrase (le carnet en met partout).
    for mot in ("Messe", "Communion", "Sacristie", "Sanctuaire", "Bénédiction", "Saints"):
        t = re.sub(r"(?<=\S )" + mot + r"\b", mot.lower(), t)
    return t
P = {
 "servants": dict(nom="Servants d’autel", insigne="cordon", grades=[
   ("POS","Postulant","Aube sans croix","aube"),("NOV","Novice","Croix à cordon blanc","blanc"),("CER","Céroféraire","Croix à cordon vert","vert"),
   ("ACO","Acolyte","Croix à cordon violet","violet"),("THU","Thuriféraire","Croix à cordon rouge","rouge"),
   ("CRM","Cérémoniaire","Croix à cordon or","or"),("GCR","Grand Cérémoniaire","Croix à cordon rouge et or","rouge-or")],
   src={"Novice":"NOV","Céroféraire":"CER","Acolyte":"ACO","Thuriféraire":"THU","Cérémoniaire":"CRM","Grand Cérémoniaire":"GCR","Les Grands Clercs":"GCL"}),
 "capelines": dict(nom="Capelines – Servantes de l’assemblée", insigne="ruban", grades=[
   ("POS","Postulante","Cape sans ruban","aube"),("NOV","Novice","Ruban blanc","blanc"),("PET","Petite Capeline","Ruban vert","vert"),
   ("GRA","Capeline de grâce","Ruban bleu","bleu"),("HON","Capeline d’honneur","Ruban rouge","rouge"),
   ("GRD","Grande Capeline","Ruban or","or")],
   src={"Novice":"NOV","Petite Capeline":"PET","Capeline de grâce":"GRA","Capeline d’honneur":"HON","Grande Capeline":"GRD"}),
}
ROLES = [("naviculaire","Naviculaire"),("céroféraire","Céroféraire"),("acolyte de cierge","Acolyte"),
 ("cruciféraire","Cruciféraire"),("thuriféraire","Thuriféraire"),("fonction de cérémoniaire","Cérémoniaire"),
 ("cierges d’Eucharistie (pétoches)","Porteuse de cierges"),("J’apporte les offrandes","Offrandes"),("Servir le lavabo","Lavabo")]
out = {"parcours":[], "distinctions":[]}
for key, p in P.items():
    pref = "S" if key=="servants" else "C"
    # Niveau d'entrée ajouté par l'équipe (absent des carnets papier).
    comps = {"POS": [("service", "Avoir servi lors d’une messe"), ("service", "Avoir déjà assisté à au moins une réunion")]}
    for g, cat, txt in d[key]:
        code = p["src"][g]; t = clean(txt)
        comps.setdefault(code, []).append((CATEGORIES_CORRIGEES.get((key, t), cat), t))
    # Novice commun aux deux parcours (déc. 2026) : chaque carnet n'avait qu'un des deux gestes
    # (servants p. 4 : « S’incliner, faire une génuflexion » ; capelines p. 7 : « Joindre mes mains »).
    # On ajoute celui qui manque, avec la dénomination du carnet, en fin de liste (identifiants stables).
    for geste in ("S’incliner, faire une génuflexion", "Joindre mes mains"):
        if not any(t == geste for _, t in comps["NOV"]):
            comps["NOV"].append(("service", geste))
    grades = []
    for rang,(code,nom,insigne,couleur) in enumerate(p["grades"],1):
        items=[]
        for i,(cat,txt) in enumerate(comps[code],1):
            role = next((r for k,r in ROLES if k in txt), None)
            if txt.startswith("Faire fonction de cérémoniaire l’un"): role=None
            it={"id":f"{pref}-{code}-{i:02d}","categorie":cat,"libelle":txt}
            if role: it["role"]=role
            items.append(it)
        grades.append({"id":f"{pref}-{code}","rang":rang,"nom":nom,"insigne":insigne,"couleur":couleur,"competences":items})
    out["parcours"].append({"id":key,"nom":p["nom"],"insigne":p["insigne"],"grades":grades})
    if "GCL" in comps:
        out["distinctions"].append({"id":"S-GCL","parcours":key,"nom":"Grand Clerc du diocèse","insigne":"Croix des grands-clercs",
          "competences":[{"id":f"S-GCL-{i:02d}","categorie":c,"libelle":t} for i,(c,t) in enumerate(comps["GCL"],1)]})
js = ("// Référentiel des grades et compétences — GÉNÉRÉ à partir des livrets de progression\n"
      "// « Carnet de progression Servants d’autel » et « Carnet de progression Capelines – Servantes de Jésus »\n"
      "// (paroisse de Lieusaint, Moissy-Réau). Données de référence, aucune donnée personnelle.\n"
      "// En production, ce référentiel sera géré par l’admin (écran Référentiels) et stocké côté serveur.\n\n"
      "export const CATEGORIES = {\n  priere: { nom: 'Vie de prière', icone: '🕯️' },\n  connaissance: { nom: 'Connaissance de la liturgie', icone: '📖' },\n  service: { nom: 'Service de la liturgie', icone: '🙌' },\n};\n\n"
      "export const REFERENTIEL = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n")
open(sys.argv[2],"w").write(js)
print(sum(len(g["competences"]) for p in out["parcours"] for g in p["grades"]), "compétences")
