# Étape 1 : extrait les compétences des deux carnets PDF (catégorie déduite des symboles bougie / lunettes / main).
# Usage : python3 extraire.py "Livret-Servants.pdf" "Livret Capelines_2026.pdf" competences.json   (pip install pypdfium2)
import sys, json, re, pypdfium2 as pdfium
def parse(path, pages, sym, grades):
    pdf = pdfium.PdfDocument(path); items=[]; cur=None
    for p in pages:
        t = pdf[p-1].get_textpage().get_text_range()
        for line in t.split("\r\n"):
            s=line.strip()
            if s in grades: cur=s; continue
            if s and s[0] in sym:
                items.append([cur, sym[s[0]], s[1:].strip()])
            elif items and s and not s.isdigit() and "date - initiales" not in s and "J’ai reçu" not in s and items[-1][0]==cur:
                items[-1][2]=(items[-1][2]+" "+s).strip()
    return [i for i in items if "J’ai reçu" not in i[2] and i[2]]
S=parse(sys.argv[1], range(4,11), {"":"priere","":"connaissance","":"service"},
  ["Novice","Céroféraire","Acolyte","Thuriféraire","Cérémoniaire","Grand Cérémoniaire","Les Grands Clercs"])
C=parse(sys.argv[2], range(6,16), {"":"priere","":"connaissance","":"service"},
  ["Novice","Petite Capeline","Capeline de grâce","Capeline d’honneur","Grande Capeline"])
json.dump({"servants":S,"capelines":C}, open(sys.argv[3],"w"), ensure_ascii=False, indent=0)
for k,v in (("S",S),("C",C)):
  for i in v: print(k, i)
