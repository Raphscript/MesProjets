"""
Recadre les photos de la fiche Google de la boutique (captures d'écran envoyées
par Raph le 22/12/2026) pour la maquette : on enlève l'interface Google Maps.
À remplacer par les fichiers originaux de Maeva, en haute définition.
Lancer : python3 outils/photos.py DOSSIER_DES_CAPTURES   (depuis maquettes/)
"""
import os, sys
from PIL import Image

SOURCE = sys.argv[1]
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "photos")
CAPTURES = [  # dans l'ordre d'envoi
    "image-14cc22f59a6fb97d1c32af51b83f2da54d0e30948f11b97a1b3116f8686efb30.webp",  # 1 façade
    "image-39c03e25ada0068b4da4f39d33198a8de925e3956dce00864044e04fad1f75d0.webp",  # 2 vitrine + présentoir
    "image-01fb9a3164d0a96dc89339e910e59c3e3e309f9acb5f19d2bfaea76077d02cd6.webp",  # 3 huiles essentielles
    "image-55de56f92b561f55dbd1d8d4634cd7be8f80202c7a9ac588cbae5e24e70e3f41.webp",  # 4 bougie Artemisia
    "image-bbcbbd34fbde64e9f0bae26c173db9a39471b723ea991a30570f829604cf58dd.webp",  # 5 savons
    "image-dcf28c5ada944577365dac3f034d8999e19895bfc403a31c7be90ff719fb1b88.webp",  # 6 coffrets
    "image-ef606546b96175915a4f8f67befb3a573e5c8e3f969cd5d46f541f9b52d6cd76.webp",  # 7 mur des diffuseurs
    "image-3469a5548d62694fb6ab19fcb46530fbbbeeaf98907ebb17938e1fa0596125dc.webp",  # 8 Musc d'antan
    "image-eb015a4402c85bae8c5f723e7d6e549d84d371654ef44bb13d86ce8fa2b3ff79.webp",  # 9 présentoir
    "image-5c5ab2bdb9f07531128d27790247f8fee0435fe5e83192a3dfa4b090c64d3736.webp",  # 10 vitrine aux roses
]
RECADRAGES = {  # nom : (capture, gauche, haut, droite, bas, largeur maxi)
    "une-vitrine":      (10, 190, 0, 1220, 1455, 1100),
    "facade":           (1, 0, 225, 1205, 1436, 1100),
    "savons-artisanal": (5, 985, 0, 2000, 588, 1000),
    "coffrets":         (6, 0, 190, 1205, 1395, 1100),
    "presentoir":       (9, 55, 0, 2000, 985, 1600),
    # cartes produit (4/5)
    "c-groseille":      (2, 1345, 300, 1945, 1050, 640),
    "c-musc":           (8, 470, 120, 1250, 1095, 640),
    "c-artemisia":      (4, 300, 140, 1100, 1140, 640),
    "c-figuier":        (8, 1100, 300, 1580, 900, 640),
    "c-edp":            (2, 1190, 1000, 1550, 1450, 640),
    "c-coffret":        (6, 250, 280, 970, 1180, 640),
    "c-savon":          (5, 1150, 605, 1650, 1230, 640),
    "c-huiles":         (3, 250, 420, 1050, 1420, 640),
    # rayons (4/5)
    "r-parfums":        (10, 220, 500, 980, 1450, 700),
    "r-ambiance":       (7, 360, 280, 1080, 1180, 700),
    "r-savons":         (5, 60, 0, 900, 1050, 700),
    "r-huiles":         (3, 150, 0, 1200, 1312, 700),
    # fiche Groseille Freesia
    "f-cloche":         (2, 1300, 230, 1972, 1070, 1000),
    "f-etui":           (8, 180, 260, 420, 900, 640),
    "f-coffret":        (6, 255, 400, 505, 1200, 640),
}
os.makedirs(SORTIE, exist_ok=True)
for nom, (n, g, h, d, b, lmax) in RECADRAGES.items():
    im = Image.open(os.path.join(SOURCE, CAPTURES[n - 1])).convert("RGB").crop((g, h, d, b))
    if im.width > lmax:
        im = im.resize((lmax, round(im.height * lmax / im.width)), Image.LANCZOS)
    im.save(os.path.join(SORTIE, nom + ".jpg"), quality=80, optimize=True, progressive=True)
    print("%-18s %4d × %4d" % (nom, im.width, im.height))
