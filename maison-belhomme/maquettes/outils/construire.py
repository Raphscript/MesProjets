"""
Assemble les maquettes : remplace les marqueurs des pages de src/ et écrit
  maquettes/*.html          pages qui lisent assets/ et fonts/
  maquettes/apercu/*.html   pages autonomes (polices, styles et scripts intégrés)
Lancer : python3 outils/construire.py   (depuis maquettes/)
"""
import base64, html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, ".."))
SRC = os.path.join(RACINE, "src")

def lire(*p):
    return open(os.path.join(RACINE, *p), encoding="utf-8").read()

icones = lire("assets", "icones.svg")
illus = lire("assets", "illustrations.svg")
couronne = lire("assets", "couronne.svg")
TETE_COURONNE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="couronne"'

# Produits de la maquette : noms relevés sur les photos de la fiche Google.
# Prix : lus sur les cadres de la boutique quand ils sont lisibles (prix_vu=True),
# sinon provisoires. Tout est à confirmer par Maeva.
PRODUITS = [
    dict(id="groseille-freesia", nom="Groseille Freesia", type="Parfum d’ambiance", rayon="ambiance offrir", prix=39, ml="100 ml", img="c-groseille", etiquette="Existe en 500 ml", prix_vu=True),
    dict(id="musc-antan", nom="Musc d’antan", type="Parfum d’ambiance", rayon="ambiance", prix=39, ml="100 ml", img="c-musc", prix_vu=True),
    dict(id="artemisia", nom="Artemisia", type="Bougie sous cloche", rayon="bougie offrir", prix=32, ml="", img="c-artemisia"),
    dict(id="bergamote-lavande", nom="Bergamote Lavande", type="Eau de parfum", rayon="parfum", prix=49, ml="50 ml", img="c-edp", prix_vu=True, des=True),
    dict(id="coffret-ambiance", nom="Coffret parfum d’ambiance", type="Coffret à anse", rayon="ambiance offrir", prix=39, ml="100 ml", img="c-coffret"),
    dict(id="savon-corde", nom="Savon sur corde", type="Savon artisanal", rayon="savon", prix=5.5, ml="", img="c-savon", etiquette="Fabrication locale", prix_vu=True),
    dict(id="huiles", nom="Huiles essentielles", type="Nombreuses essences", rayon="huile", prix=6.9, ml="", img="c-huiles", des=True),
    dict(id="figuier", nom="Figuier", type="Parfum d’ambiance", rayon="ambiance", prix=39, ml="100 ml", img="c-figuier", prix_vu=True),
]
PAR_ID = {p["id"]: p for p in PRODUITS}
LISTES = {"tous": [p["id"] for p in PRODUITS], "proches": ["musc-antan", "figuier", "artemisia", "coffret-ambiance"]}

def prix_txt(n):
    return ("%.2f" % n).replace(".", ",") if n % 1 else "%d" % n

def carte(p):
    e = html.escape
    etiquette = '<span class="etiquette">%s</span>' % e(p["etiquette"]) if p.get("etiquette") else ""
    prix = ("dès " if p.get("des") else "") + prix_txt(p["prix"]) + " €"
    todo = "" if p.get("prix_vu") else ' <span class="todo">prix provisoire</span>'
    ml = "<small>%s</small>" % p["ml"] if p["ml"] else ""
    return f"""<li class="carte" data-familles="{p['rayon']}">
  <a class="carte__lien" href="parfum.html" aria-label="{e(p['nom'])}, {prix}, voir le produit"></a>
  <div class="visuel">{etiquette}
    <img src="assets/photos/{p['img']}.jpg" alt="" width="640" height="800" loading="lazy" decoding="async">
  </div>
  <div class="carte__info">
    <h3 class="carte__nom">{e(p['nom'])}</h3>
    <p class="carte__notes">{e(p['type'])}</p>
    <div class="carte__bas">
      <p class="carte__prix">{prix}{ml}{todo}</p>
      <button class="ajout ajout--texte" type="button" data-ajout data-id="{p['id']}" data-nom="{e(p['nom'])}" data-prix="{p['prix']}" data-ml="{p['ml'] or e(p['type'])}" data-img="{p['img']}" aria-label="Ajouter {e(p['nom'])} au panier"><svg class="ico" aria-hidden="true"><use href="#i-sac"/></svg><span class="ajout__txt" aria-hidden="true">Ajouter</span></button>
    </div>
  </div>
</li>"""

def assembler(page):
    page = re.sub(r"<!--#inclure ([\w.-]+)-->", lambda m: lire("src", "partials", m.group(1)), page)
    page = re.sub(r"<!--#cartes (\w+)-->", lambda m: "\n".join(carte(PAR_ID[i]) for i in LISTES[m.group(1)]), page)
    page = page.replace("<!--ICONES-->", icones).replace("<!--ILLUSTRATIONS-->", illus)
    page = page.replace("<!--COURONNE-->", couronne.replace(TETE_COURONNE, TETE_COURONNE + " data-anime"))
    page = page.replace("<!--COURONNE-FIXE-->", couronne)
    page = re.sub(r"<!--COURONNE-SCENE (\S+) (\S+) (\S+)-->",
                  lambda m: couronne.replace(TETE_COURONNE, '<svg x="%s" y="%s" width="%s" height="%s" viewBox="0 0 200 200" class="couronne" data-anime' % (m.group(1), m.group(2), m.group(3), m.group(3))), page)
    return page

def autonome(page):
    def police(m):
        data = base64.b64encode(open(os.path.join(RACINE, "fonts", m.group(1)), "rb").read()).decode()
        return 'url("data:font/woff2;base64,%s")' % data
    def css(m):
        contenu = re.sub(r'url\("\.\./fonts/([\w.-]+)"\)', police, lire("assets", m.group(1)))
        return "<style>\n%s\n</style>" % contenu
    page = re.sub(r'<link rel="preload"[^>]*>\n?', "", page)
    page = re.sub(r'<link rel="stylesheet" href="assets/([\w.-]+)">', css, page)
    page = re.sub(r'<script src="assets/([\w.-]+)" defer></script>', lambda m: "<script>\n%s\n</script>" % lire("assets", m.group(1)), page)
    page = page.replace('src="assets/photos/', 'src="../assets/photos/')  # photos : trop lourdes pour être intégrées
    return page

os.makedirs(os.path.join(RACINE, "apercu"), exist_ok=True)
for nom in sorted(os.listdir(SRC)):
    if not nom.endswith(".html"):
        continue
    page = assembler(open(os.path.join(SRC, nom), encoding="utf-8").read())
    open(os.path.join(RACINE, nom), "w", encoding="utf-8").write(page)
    seul = autonome(page)
    open(os.path.join(RACINE, "apercu", nom), "w", encoding="utf-8").write(seul)
    print("%-18s %4d Ko  (autonome : %4d Ko)" % (nom, len(page.encode()) // 1024, len(seul.encode()) // 1024))
