# Génère les schémas SVG du manuel numérique (img/manuel/), redessinés d'après le manuel papier.
# Usage : python3 scripts/manuel/schemas.py img/manuel   (aucune dépendance)
import math, sys
OUT = sys.argv[1]
B = '#5a1520'; OR = '#c9a13b'; ROUGE = '#c0392b'; VERT = '#2f7d4f'; GRIS = '#6f6560'
FONT = "font-family='Segoe UI, Roboto, Helvetica, Arial, sans-serif'"
def svg(name, w, h, body, title):
    s = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' role='img' aria-labelledby='t' {FONT} font-size='14' fill='none' stroke-linejoin='round' stroke-linecap='round'>
<title id='t'>{title}</title>
<!-- Schéma redessiné pour le manuel numérique (d'après le manuel papier de la paroisse). -->
{body}
</svg>
"""
    open(f'{OUT}/{name}', 'w').write(s)
def txt(x, y, t, size=14, anchor='middle', color='#2b2320', weight='normal', italic=False):
    st = " font-style='italic'" if italic else ''
    return f"<text x='{x}' y='{y}' font-size='{size}' text-anchor='{anchor}' fill='{color}' stroke='none' font-weight='{weight}'{st}>{t}</text>"
def croix(x, y, s=8, c=ROUGE, w=3):
    return f"<path d='M{x-s} {y}H{x+s}M{x} {y-s}V{y+s}' stroke='{c}' stroke-width='{w}'/>"
def croix_brodee(x, y, s=10, c='#fff'):
    return (f"<path d='M{x-s*.35} {y-s}h{s*.7}v{s*.65}h{s*.65}v{s*.7}h-{s*.65}v{s*.65}h-{s*.7}v-{s*.65}h-{s*.65}v-{s*.7}h{s*.65}z' fill='{c}' stroke='none' opacity='.9'/>")

# ---------------------------------------------------------------- 1. linges
def plis(x, y, w, h, cols, rows):
    d = ''.join(f'M{x+w*i/cols} {y}V{y+h}' for i in range(1, cols)) + ''.join(f'M{x} {y+h*j/rows}H{x+w}' for j in range(1, rows))
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' fill='#fff' stroke='{B}' stroke-width='2'/><path d='{d}' stroke='{GRIS}' stroke-width='1.3' stroke-dasharray='5 4'/>"
b = ''
b += txt(105, 30, 'Corporal', 17, weight='bold', color=B) + plis(30, 45, 150, 150, 3, 3) + croix(105, 170) + txt(105, 220, 'carré, plié en 9', 13, color=GRIS) + txt(105, 238, 'croix au milieu d’un bord', 13, color=GRIS)
b += txt(305, 30, 'Purificatoire', 17, weight='bold', color=B) + plis(215, 75, 180, 105, 2, 3) + croix(305, 127.5) + txt(305, 220, 'rectangle', 13, color=GRIS) + txt(305, 238, 'croix au centre', 13, color=GRIS)
b += txt(505, 30, 'Manuterge', 17, weight='bold', color=B) + plis(415, 75, 180, 105, 2, 3) + croix(578, 162) + txt(505, 220, 'rectangle', 13, color=GRIS) + txt(505, 238, 'croix dans un angle', 13, color=GRIS)
svg('linges.svg', 620, 250, b, 'Reconnaître les linges d’autel : corporal, purificatoire, manuterge')

# ---------------------------------------------------------------- 2. calice
CAL = f"""<g id='calice' stroke='{B}' stroke-width='2'>
<path d='M-28 60Q-28 105-6 112H6Q28 105 28 60Z' fill='#f3e6c2'/>
<rect x='-4' y='112' width='8' height='30' fill='#f3e6c2'/><ellipse cx='0' cy='127' rx='10' ry='6' fill='{OR}'/>
<path d='M-4 142L-30 174H30L4 142Z' fill='#f3e6c2'/><rect x='-33' y='174' width='66' height='6' rx='2' fill='{OR}'/></g>"""
PUR = f"<g stroke='{B}' stroke-width='1.5' fill='#fff'><rect x='-33' y='55' width='8' height='75'/><rect x='25' y='55' width='8' height='75'/><rect x='-33' y='53' width='66' height='6'/></g>"
PAT = f"<ellipse cx='0' cy='50' rx='32' ry='4' fill='{OR}' stroke='{B}' stroke-width='1.5'/>"
PALE = f"<rect x='-34' y='40' width='68' height='6' fill='#fff' stroke='{B}' stroke-width='1.5'/>"
VOILE = f"<path d='M-36 40H36L54 180H-54Z' fill='{VERT}' stroke='{B}' stroke-width='2'/>{croix_brodee(0, 110, 16)}"
BOURSE = f"<path d='M-40 40H40L33 24H-33Z' fill='{VERT}' stroke='{B}' stroke-width='2'/><path d='M-40 40H40V46H-40Z' fill='#245f3c' stroke='{B}' stroke-width='1.5'/>{croix_brodee(0, 32, 6)}"
etapes = [('Le calice', 'vide et propre', ''),
          ('+ purificatoire', 'posé sur la coupe', PUR),
          ('+ patène', 'sur le purificatoire', PUR + PAT),
          ('+ pale', 'sur la patène', PUR + PAT + PALE),
          ('+ voile', 'couleur du jour', 'V'),
          ('+ bourse', 'avec le corporal', 'VB')]
b = f"<defs>{CAL}</defs>"
for i, (t1, t2, extra) in enumerate(etapes):
    x = 70 + i * 125
    b += f"<g transform='translate({x} 0)'>"
    if extra.startswith('V'):
        b += VOILE + (BOURSE if extra == 'VB' else '')
    else:
        b += "<use href='#calice'/>" + extra
    b += f"<circle cx='0' cy='212' r='12' fill='{B}' stroke='none'/>" + txt(0, 217, str(i + 1), 13, color='#fff', weight='bold')
    b += txt(0, 246, t1, 14, weight='bold', color=B) + txt(0, 264, t2, 12.5, color=GRIS) + '</g>'
    if i < 5:
        b += f"<path d='M{x+52} 110l10 0m-4-5l5 5-5 5' stroke='{GRIS}' stroke-width='1.5'/>"
svg('calice.svg', 760, 275, b, 'Préparer le calice en 6 étapes')

# ---------------------------------------------------------------- 3. autel
b = f"<rect x='30' y='40' width='600' height='300' rx='6' fill='#fffdf8' stroke='{B}' stroke-width='3'/>"
b += txt(330, 26, 'L’autel vu de dessus', 15, weight='bold', color=B)
for cx in (80, 130, 180, 480, 530, 580):
    b += f"<circle cx='{cx}' cy='72' r='15' fill='#fff' stroke='{OR}' stroke-width='3'/><circle cx='{cx}' cy='72' r='4' fill='{OR}' stroke='none'/>"
b += croix(330, 72, 18, '#2b2320', 4) + txt(330, 112, 'Croix et cierges', 13, color=GRIS)
b += f"<rect x='62' y='128' width='56' height='56' rx='3' fill='{VERT}' stroke='{B}' stroke-width='2'/>{croix_brodee(90, 156, 12)}" + txt(90, 202, 'Bourse', 13)
b += f"<g transform='rotate(-25 110 262)'><path d='M60 235h48v58H60zM108 235h48v58h-48z' fill='#fff' stroke='{B}' stroke-width='2'/><path d='M70 252h28M70 262h28M70 272h20M118 252h28M118 262h28M118 272h24' stroke='{GRIS}'/></g>" + txt(130, 318, 'Missel (ouvert aux oraisons)', 13)
b += plis(255, 150, 150, 150, 3, 3) + croix(330, 283, 6) + txt(330, 142, 'Corporal', 13, color=GRIS)
b += f"<circle cx='330' cy='218' r='22' fill='{VERT}' stroke='{B}' stroke-width='2'/>{croix_brodee(330, 218, 9)}" + txt(358, 222, 'Calice voilé', 12, anchor='start', color='#2b2320')
for cx in (285, 375):
    b += f"<circle cx='{cx}' cy='182' r='15' fill='#f3e6c2' stroke='{B}' stroke-width='2'/>{croix(cx, 182, 5, B, 2)}"
b += txt(470, 186, '← Ciboire(s)', 13, anchor='start')
b += f"<path d='M330 352v18m-7-7l7 7 7-7' stroke='{B}' stroke-width='2'/>" + txt(330, 392, 'Côté du prêtre (la croix du corporal est tournée vers lui)', 13, color=B)
svg('autel-offertoire.svg', 660, 405, b, 'Préparer l’autel à l’offertoire : disposition vue de dessus')

# ---------------------------------------------------------------- 4. crédence
b = f"<rect x='20' y='20' width='640' height='330' rx='6' fill='#fffdf8' stroke='{B}' stroke-width='3'/>"
co = f"stroke='{GRIS}' stroke-width='1.8' stroke-dasharray='6 4'"
# concélébration (gris, pointillés)
b += f"<ellipse cx='80' cy='75' rx='26' ry='20' fill='#fff' {co}/>" + txt(80, 45, 'Piscine*', 12.5, color=GRIS)
b += f"<rect x='50' y='108' width='60' height='14' fill='#fff' {co}/>" + txt(80, 140, 'Purificatoire*', 12.5, color=GRIS)
b += f"<rect x='150' y='50' width='110' height='48' fill='#fff' {co}/>" + txt(205, 72, 'Livrets de', 12.5, color=GRIS) + txt(205, 88, 'concélébrants*', 12.5, color=GRIS)
b += f"<circle cx='330' cy='150' r='22' fill='#fff' {co}/><circle cx='330' cy='150' r='12' fill='#fff' stroke='{GRIS}'/>" + txt(330, 115, 'Patène de', 12.5, color=GRIS) + txt(330, 130, 'concélébrant*', 12.5, color=GRIS) if False else ''
b += f"<circle cx='330' cy='150' r='22' fill='#fff' {co}/><circle cx='330' cy='150' r='12' fill='#fff' stroke='{GRIS}'/>" + txt(330, 113, 'Patène de', 12.5, color=GRIS) + txt(330, 127, 'concélébrant*', 12.5, color=GRIS)
# objets habituels
def ciboire(x, y):
    return f"<circle cx='{x}' cy='{y}' r='24' fill='#f3e6c2' stroke='{B}' stroke-width='2'/>{croix(x, y, 6, B, 2)}" + txt(x, y + 42, 'Ciboire', 13)
b += ciboire(210, 160) + ciboire(450, 160)
b += f"<path d='M420 50l6 20 20 6-20 6-6 20-6-20-20-6 20-6z' fill='{OR}' stroke='{B}' stroke-width='1.5'/>" + txt(470, 80, 'Clochette', 13, anchor='start')
b += f"<ellipse cx='575' cy='75' rx='38' ry='30' fill='#fff' stroke='{B}' stroke-width='2'/><ellipse cx='575' cy='75' rx='20' ry='15' fill='#fff' stroke='{B}' stroke-width='1.5'/>" + txt(575, 125, 'Bassin', 13)
b += f"<ellipse cx='632' cy='150' rx='14' ry='11' fill='#fff' stroke='{B}' stroke-width='2'/><path d='M618 150h-12' stroke='{B}' stroke-width='2'/>" + txt(625, 180, 'Aiguière', 13, anchor='end')
b += f"<rect x='530' y='195' width='90' height='16' fill='#fff' stroke='{B}' stroke-width='2'/>{croix(610, 203, 4, ROUGE, 2)}" + txt(575, 230, 'Manuterge', 13)
b += f"<path d='M50 235h55v75H50zM105 235h55v75h-55z' fill='#fff' stroke='{B}' stroke-width='2'/><path d='M60 260h35M60 275h35M115 260h35M115 275h35' stroke='{GRIS}'/>" + txt(105, 332, 'Missel', 13)
b += f"<rect x='255' y='220' width='110' height='110' fill='{VERT}' stroke='{B}' stroke-width='2'/>{croix_brodee(310, 275, 16)}" + txt(310, 212, 'Calice préparé', 13, weight='bold', color=B)
b += f"<ellipse cx='465' cy='280' rx='65' ry='28' fill='#fff' stroke='{B}' stroke-width='2'/><circle cx='440' cy='278' r='10' fill='#fff' stroke='{B}' stroke-width='2'/><circle cx='490' cy='278' r='12' fill='#f3d9de' stroke='{B}' stroke-width='2'/>" + txt(440, 300, 'eau', 11, color=GRIS) + txt(490, 302, 'vin', 11, color=GRIS) + txt(465, 330, 'Burettes', 13)
b += f"<ellipse cx='600' cy='285' rx='22' ry='32' fill='#fff' stroke='{B}' stroke-width='2'/>" + txt(600, 338, 'Plateaux', 13)
b += txt(340, 375, '* seulement s’il y a plusieurs prêtres (concélébration)', 12.5, color=GRIS, italic=True)
svg('credence.svg', 680, 385, b, 'Préparer la crédence : disposition des objets')

# ---------------------------------------------------------------- 5. chapelet
cx, cy, rx, ry = 270, 245, 175, 195
coul = ['#e0b84f', '#6a9fd4', '#c5c25a', '#5f7080', '#d9609a']
b = f"<ellipse cx='{cx}' cy='{cy}' rx='{rx}' ry='{ry}' stroke='{GRIS}' stroke-width='1.5'/>"
seq = []
for d in range(5):
    seq += [('p', d)] * 10
    if d < 4: seq.append(('g', d))
n = len(seq) + 1  # + médaille
perles = ''
for i, (k, d) in enumerate(seq, 1):
    a = math.pi / 2 + 2 * math.pi * i / n
    x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
    if k == 'p':
        perles += f"<circle cx='{x:.1f}' cy='{y:.1f}' r='7' fill='{coul[d]}' stroke='{B}' stroke-width='1.2'/>"
    else:
        perles += f"<circle cx='{x:.1f}' cy='{y:.1f}' r='11' fill='{OR}' stroke='{B}' stroke-width='1.5'/>"
for d in range(5):
    i = d * 11 + 5.5
    a = math.pi / 2 + 2 * math.pi * i / n
    x, y = cx + (rx - 42) * math.cos(a), cy + (ry - 38) * math.sin(a)
    perles += f"<circle cx='{x:.1f}' cy='{y:.1f}' r='15' fill='{coul[d]}' stroke='none' opacity='.35'/>" + txt(round(x, 1), round(y + 5, 1), f'{d+1}', 14, weight='bold', color=B)
b += perles
my = cy + ry
b += f"<path d='M{cx} {my}V{my+210}' stroke='{GRIS}' stroke-width='1.5'/>"
b += f"<path d='M{cx} {my-14}l13 9-5 15h-16l-5-15z' fill='#fff' stroke='{B}' stroke-width='2'/>"
b += f"<circle cx='{cx}' cy='{my+42}' r='11' fill='{OR}' stroke='{B}' stroke-width='1.5'/>"
for k in range(3):
    b += f"<circle cx='{cx}' cy='{my+75+k*24}' r='7' fill='#f3d9de' stroke='{B}' stroke-width='1.2'/>"
b += f"<circle cx='{cx}' cy='{my+160}' r='11' fill='{OR}' stroke='{B}' stroke-width='1.5'/>"
b += f"<path d='M{cx} {my+180}v62M{cx-20} {my+200}h40' stroke='{B}' stroke-width='7'/>"
lab = [(my + 18, 'Médaille : annoncer le 1er mystère'), (my + 46, 'Notre Père'), (my + 98, '3 Je vous salue Marie'), (my + 114, '(foi, espérance, charité),'), (my + 130, '(puis un Gloire au Père)'),
       (my + 164, 'Notre Père'), (my + 222, 'Croix : Je crois en Dieu')]
for y, t in lab:
    b += f"<path d='M{cx+22} {y-4}h30' stroke='{GRIS}'/>" if not t.startswith('(') and y != my + 18 else ''
    b += txt(cx + 58, y, t, 13, anchor='start')
b += txt(20, my + 285, 'On commence par la croix et on remonte. Chaque dizaine (1 à 5) :', 13, anchor='start', color=B, weight='bold')
b += txt(20, my + 305, 'annoncer le mystère, un Notre Père (gros grain), dix Je vous salue Marie', 13, anchor='start')
b += txt(20, my + 323, '(petits grains), puis un Gloire au Père.', 13, anchor='start')
svg('chapelet.svg', 560, my + 335, b, 'Comment réciter le chapelet')

# ---------------------------------------------------------------- 6. plan d'église
Z = {'narthex': '#e8b98e', 'nef': '#f4d27a', 'coll': '#b9d4f0', 'transept': '#c6ec9c', 'croisee': '#7fcf6a', 'choeur': '#f6ef7a', 'abside': '#f7d9a6', 'deamb': '#d4ccf2'}
def r(x, y, w, h, c):
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' fill='{c}' stroke='{B}' stroke-width='1.5'/>"
b = ''
b += f"<path d='M520 70H560A90 90 0 0 1 560 250H520Z' fill='{Z['deamb']}' stroke='{B}' stroke-width='1.5'/>"
b += r(410, 70, 110, 40, Z['deamb']) + r(410, 210, 110, 40, Z['deamb'])
b += r(90, 70, 240, 40, Z['coll']) + r(90, 210, 240, 40, Z['coll'])
b += r(330, 20, 80, 280, Z['transept'])
b += r(40, 110, 50, 100, Z['narthex']) + r(90, 110, 240, 100, Z['nef']) + r(330, 110, 80, 100, Z['croisee']) + r(410, 110, 110, 100, Z['choeur'])
b += f"<path d='M520 110A50 50 0 0 1 520 210Z' fill='{Z['abside']}' stroke='{B}' stroke-width='1.5'/>"
b += f"<rect x='455' y='145' width='26' height='30' fill='#fff' stroke='{B}' stroke-width='2'/>" + croix(468, 160, 5, B, 2)
b += f"<path d='M8 160h22m-8-8l8 8-8 8' stroke='{B}' stroke-width='3'/>"
for x, y, t in [(65, 164, 'Narthex'), (210, 165, 'Nef'), (210, 95, 'Collatéral'), (210, 235, 'Collatéral'), (370, 50, 'Transept'), (370, 280, 'Transept'), (370, 165, 'Croisée'),
                (445, 135, 'Chœur'), (468, 200, 'Autel'), (545, 165, 'Abside'), (465, 95, 'Déambulatoire')]:
    b += txt(x, y, t, 12 if t == 'Narthex' else 13, weight='bold' if t in ('Nef', 'Chœur', 'Autel') else 'normal')
b += txt(4, 146, 'Entrée', 12, anchor='start', color=GRIS)
b += txt(330, 325, 'On entre par le narthex, l’assemblée est dans la nef, le chœur entoure l’autel.', 13, color=GRIS)
svg('plan-eglise.svg', 670, 335, b, 'Plan d’une église en forme de croix')
print('ok')
