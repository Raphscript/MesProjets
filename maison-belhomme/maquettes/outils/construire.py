"""
Assemble les maquettes : remplace les marqueurs des pages de src/ et écrit
  maquettes/*.html          pages qui lisent assets/ et fonts/
  maquettes/apercu/*.html   pages autonomes (polices, styles et scripts intégrés),
                            à ouvrir directement ou à envoyer
Lancer : python3 outils/construire.py   (depuis maquettes/)
"""
import base64, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, ".."))
SRC = os.path.join(RACINE, "src")

def lire(*p):
    return open(os.path.join(RACINE, *p), encoding="utf-8").read()

icones = lire("assets", "icones.svg")
illus = lire("assets", "illustrations.svg")
couronne = lire("assets", "couronne.svg").replace('class="couronne"', 'class="couronne" data-anime')

def assembler(html):
    html = re.sub(r"<!--#inclure ([\w.-]+)-->", lambda m: lire("src", "partials", m.group(1)), html)
    return html.replace("<!--ICONES-->", icones).replace("<!--ILLUSTRATIONS-->", illus).replace("<!--COURONNE-->", couronne)

def autonome(html):
    def police(m):
        fichier = m.group(1)
        data = base64.b64encode(open(os.path.join(RACINE, "fonts", fichier), "rb").read()).decode()
        return 'url("data:font/woff2;base64,%s")' % data
    def css(m):
        contenu = lire("assets", m.group(1))
        contenu = re.sub(r'url\("\.\./fonts/([\w.-]+)"\)', police, contenu)
        return "<style>\n%s\n</style>" % contenu
    html = re.sub(r'<link rel="preload"[^>]*>\n?', "", html)
    html = re.sub(r'<link rel="stylesheet" href="assets/([\w.-]+)">', css, html)
    html = re.sub(r'<script src="assets/([\w.-]+)" defer></script>', lambda m: "<script>\n%s\n</script>" % lire("assets", m.group(1)), html)
    html = re.sub(r'href="([abi][\w-]*)\.html', r'href="\1.html', html)
    return html

os.makedirs(os.path.join(RACINE, "apercu"), exist_ok=True)
for nom in sorted(os.listdir(SRC)):
    if not nom.endswith(".html"):
        continue
    page = assembler(open(os.path.join(SRC, nom), encoding="utf-8").read())
    open(os.path.join(RACINE, nom), "w", encoding="utf-8").write(page)
    seul = autonome(page)
    open(os.path.join(RACINE, "apercu", nom), "w", encoding="utf-8").write(seul)
    print("%-18s %4d Ko  (autonome : %4d Ko)" % (nom, len(page.encode()) // 1024, len(seul.encode()) // 1024))
