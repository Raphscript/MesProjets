"""
Génère les illustrations au trait de Maison Belhomme (SVG originaux).

Pourquoi un script : les motifs répétitifs (folioles du mimosa, racines du
vétiver, cernes du bois, couronne) sont plus réguliers et plus faciles à
retoucher quand ils sont calculés. Toutes les formes utilisent le même trait,
fixé en CSS (--trait) et rendu identique à toutes les tailles grâce à
vector-effect="non-scaling-stroke".

Sorties :
  assets/illustrations.svg  sprite de <symbol> (rose, jasmin, mimosa, the,
                            pivoine, bergamote, vetiver, bois)
  assets/couronne.svg       couronne seule, chaque trait séparé (animation)

Lancer : python3 outils/illustrations.py   (depuis le dossier maquettes/)
"""
import math, random, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets")
os.makedirs(OUT, exist_ok=True)

def f(v):
    return ("%.2f" % v).rstrip("0").rstrip(".")

def pt(p):
    return f(p[0]) + " " + f(p[1])

def P(d, extra=""):
    return '<path d="%s"%s vector-effect="non-scaling-stroke"/>' % (d, extra)

def C(cx, cy, r):
    return '<circle cx="%s" cy="%s" r="%s" vector-effect="non-scaling-stroke"/>' % (f(cx), f(cy), f(r))

def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)

def add(a, b, k=1.0):
    return (a[0] + b[0] * k, a[1] + b[1] * k)

def leaf(base, angle_deg, length, width, rib=True, bend=0.0):
    """Feuille lancéolée : deux courbes de la base à la pointe + nervure."""
    a = math.radians(angle_deg)
    d = (math.cos(a), math.sin(a))
    n = (-d[1], d[0])
    tip = add(add(base, d, length), n, bend * length)
    c1 = add(add(base, d, length * 0.25), n, width)
    c2 = add(add(base, d, length * 0.75), n, width * 0.8 + bend * length * 0.6)
    c3 = add(add(base, d, length * 0.75), n, -width * 0.8 + bend * length * 0.6)
    c4 = add(add(base, d, length * 0.25), n, -width)
    out = [P("M%s C%s %s %s C%s %s %s" % (pt(base), pt(c1), pt(c2), pt(tip), pt(c3), pt(c4), pt(base)))]
    if rib:
        mid = add(add(base, d, length * 0.5), n, bend * length * 0.35)
        out.append(P("M%s Q%s %s" % (pt(base), pt(mid), pt(add(base, (tip[0] - base[0], tip[1] - base[1]), 0.82)))))
    return out

def serrated_leaf(base, angle_deg, length, width, teeth=9):
    """Feuille dentée (thé) : contour échantillonné avec petites dents."""
    a = math.radians(angle_deg)
    pts_l, pts_r = [], []
    for i in range(teeth * 2 + 1):
        t = i / (teeth * 2)
        w = width * math.sin(math.pi * t) ** 0.9
        tooth = 0.9 if i % 2 else 0.0
        pts_l.append((t * length, -(w + tooth * (w > 1.5))))
        pts_r.append((t * length, (w + tooth * (w > 1.5))))
    def tr(p):
        q = rot(p, a)
        return (base[0] + q[0], base[1] + q[1])
    outline = [tr(p) for p in pts_l] + [tr(p) for p in reversed(pts_r[:-1])]
    d = "M" + " L".join(pt(p) for p in outline) + " Z"
    out = [P(d)]
    out.append(P("M%s L%s" % (pt(tr((0, 0))), pt(tr((length * 0.9, 0))))))
    for k in range(1, 5):
        t = k / 5.0
        w = width * math.sin(math.pi * t) * 0.75
        out.append(P("M%s L%s" % (pt(tr((t * length * 0.9, 0))), pt(tr((t * length * 0.9 + w * 0.8, -w))))))
        out.append(P("M%s L%s" % (pt(tr((t * length * 0.9, 0))), pt(tr((t * length * 0.9 + w * 0.8, w))))))
    return out

def flower5(cx, cy, r, rot_deg=0, tube=None):
    """Fleur étoilée à cinq pétales (jasmin, petites fleurs de couronne)."""
    out = []
    for k in range(5):
        a = math.radians(rot_deg + k * 72 - 90)
        d = (math.cos(a), math.sin(a))
        n = (-d[1], d[0])
        tip = (cx + d[0] * r, cy + d[1] * r)
        c1 = (cx + d[0] * r * 0.35 + n[0] * r * 0.34, cy + d[1] * r * 0.35 + n[1] * r * 0.34)
        c2 = (cx + d[0] * r * 0.85 + n[0] * r * 0.30, cy + d[1] * r * 0.85 + n[1] * r * 0.30)
        c3 = (cx + d[0] * r * 0.85 - n[0] * r * 0.30, cy + d[1] * r * 0.85 - n[1] * r * 0.30)
        c4 = (cx + d[0] * r * 0.35 - n[0] * r * 0.34, cy + d[1] * r * 0.35 - n[1] * r * 0.34)
        out.append(P("M%s %s C%s %s %s C%s %s %s" % (f(cx), f(cy), pt(c1), pt(c2), pt(tip), pt(c3), pt(c4), pt((cx, cy)))))
    out.append(C(cx, cy, max(0.8, r * 0.12)))
    if tube:
        out.append(P("M%s L%s" % (pt((cx, cy)), pt(tube))))
    return out

def symbol(sid, title, body, vb="0 0 120 120"):
    return '<symbol id="%s" viewBox="%s" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><title>%s</title>%s</symbol>' % (sid, vb, title, "".join(body))

# ---------------------------------------------------------------- Rose de mai
def rose():
    b = [
        P("M61 37 c-3 -1 -6 1 -5 4 c1 3 6 4 8 1 c3 -4 -1 -10 -7 -10 c-7 0 -11 7 -8 13 c3 6 13 7 18 1"),
        P("M47 37 c-2 -8 5 -15 14 -15 c9 0 15 7 13 14"),
        P("M47 37 c-7 2 -10 9 -7 15 c3 6 11 9 20 9"),
        P("M74 36 c7 3 9 10 6 16 c-3 6 -11 9 -20 9"),
        P("M43 47 c5 7 11 9 17 9 c7 0 13 -3 18 -9"),
        P("M51 24 c-7 -3 -13 2 -13 10"),
        P("M70 23 c7 -3 13 2 13 10"),
        P("M53 60 c-4 1 -9 4 -11 9"), P("M67 60 c4 1 9 4 11 9"), P("M60 61 l0 6"),
        P("M60 62 C59 78 61 96 59 116"),
        P("M59.6 82 l-3.5 -3"), P("M60.4 99 l3.5 -3"),
    ]
    b += leaf((60, 88), 198, 25, 7.5, bend=-0.08)
    b += leaf((59.5, 105), -18, 23, 7, bend=0.06)
    return symbol("ill-rose", "Rose de mai", b)

# ---------------------------------------------------------------- Jasmin
def jasmin():
    b = [P("M22 114 C34 92 44 70 54 50"), P("M44 70 C58 58 70 48 80 34"), P("M37 82 C31 64 29 50 31 34")]
    b += flower5(55, 42, 13, 8, tube=(54, 52))
    b += flower5(82, 27, 9, -14, tube=(80, 34))
    # boutons
    b += [P("M31 34 c-2 -5 -1 -11 2 -14 c3 3 3 9 -2 14"), P("M31 34 l0 4")]
    b += [P("M68 52 c3 -4 8 -6 12 -5 c-1 4 -6 7 -12 5")]
    b += leaf((33, 96), 205, 17, 5)
    b += leaf((34, 94), 330, 15, 4.5)
    b += leaf((46, 66), 160, 15, 4.5)
    b += leaf((60, 57), 290, 13, 4)
    return symbol("ill-jasmin", "Jasmin", b)

# ---------------------------------------------------------------- Mimosa
def mimosa():
    random.seed(3)
    b = [P("M14 114 C40 92 62 70 104 26")]
    # rameaux de pompons
    clusters = [((70, 58), (82, 44)), ((86, 44), (100, 36)), ((56, 72), (66, 56)), ((92, 34), (98, 18))]
    for (s, e) in clusters:
        b.append(P("M%s Q%s %s" % (pt(s), pt(((s[0] + e[0]) / 2 + 3, (s[1] + e[1]) / 2 - 2)), pt(e))))
        for t in (0.45, 1.0):
            x = s[0] + (e[0] - s[0]) * t
            y = s[1] + (e[1] - s[1]) * t
            r = 4.6 if t == 1.0 else 3.8
            b.append(C(x, y, r))
            for k in range(7):
                a = k * 2 * math.pi / 7 + random.random() * 0.4
                b.append(P("M%s l%s %s" % (pt((x + math.cos(a) * r * 0.35, y + math.sin(a) * r * 0.35)), f(math.cos(a) * 0.9), f(math.sin(a) * 0.9))))
    # feuille bipennée
    def frond(start, ang, length):
        a = math.radians(ang)
        d = (math.cos(a), math.sin(a))
        n = (-d[1], d[0])
        end = add(start, d, length)
        out = [P("M%s L%s" % (pt(start), pt(end)))]
        steps = int(length / 2.6)
        for i in range(1, steps):
            p = add(start, d, length * i / steps)
            l = 5.5 * math.sin(math.pi * i / steps) + 1.2
            out.append(P("M%s l%s %s" % (pt(p), f((n[0] + d[0] * 0.6) * l), f((n[1] + d[1] * 0.6) * l))))
            out.append(P("M%s l%s %s" % (pt(p), f((-n[0] + d[0] * 0.6) * l), f((-n[1] + d[1] * 0.6) * l))))
        return out
    b += frond((30, 101), 218, 24)
    b += frond((44, 89), 250, 22)
    b += frond((62, 70), 300, 16)
    return symbol("ill-mimosa", "Mimosa", b)

# ---------------------------------------------------------------- Thé
def the():
    b = [P("M58 116 C58 96 60 78 64 58 C66 46 66 36 64 24")]
    b += serrated_leaf((60, 84), 205, 40, 10, teeth=10)
    b += serrated_leaf((62, 66), -28, 36, 9, teeth=9)
    b += serrated_leaf((64, 44), 228, 22, 6, teeth=7)
    b += [P("M64 24 c-4 -5 -3 -12 1 -16 c4 4 4 11 -1 16"), P("M64.5 15 l0 6")]
    return symbol("ill-the", "Thé vert", b)

# ---------------------------------------------------------------- Pivoine
def pivoine():
    b = [
        P("M33 50 C33 66 46 73 60 73 C74 73 87 66 87 50"),
        P("M33 50 q2 -11 12 -10 q3 -11 15 -9 q9 -7 15 2 q9 -2 12 8"),
        P("M41 48 q5 -8 11 -5 q5 -8 11 -1 q6 -6 11 1"),
        P("M48 45 q4 -6 8 -3 q4 -5 8 0 q4 -3 6 2"),
        P("M47 71 c-3 -8 -2 -16 1 -22"), P("M73 71 c3 -8 2 -16 -1 -22"),
        P("M38 62 c4 -5 8 -8 13 -9"), P("M82 62 c-4 -5 -8 -8 -13 -9"),
        P("M52 73 c-2 4 -6 6 -10 6"), P("M68 73 c2 4 6 6 10 6"),
        P("M60 74 C60 88 59 102 60 116"),
    ]
    b += leaf((60, 92), 205, 24, 6.5)
    b += leaf((60, 92), 175, 18, 5)
    b += leaf((60, 100), -25, 23, 6.5)
    b += leaf((60, 100), 5, 16, 4.5)
    return symbol("ill-pivoine", "Pivoine", b)

# ---------------------------------------------------------------- Bergamote
def bergamote():
    random.seed(7)
    b = [P("M27 64 C27 48 38 38 52 38 C66 38 77 48 77 64 C77 79 66 88 52 88 C38 88 27 79 27 64 Z")]
    b.append(C(52, 85, 1.6))
    for _ in range(22):
        a = random.random() * 2 * math.pi
        r = math.sqrt(random.random()) * 19
        b.append(C(52 + math.cos(a) * r * 1.05, 63 + math.sin(a) * r * 0.95, 0.55))
    b += [P("M52 38 C52 32 54 27 58 24")]
    b += leaf((58, 24), -20, 30, 8)
    b += [P("M58 24 c-3 -1 -6 -3 -7 -6 c3 -1 6 1 7 6")]
    # tranche
    cx, cy, r = 92, 92, 15
    b.append(C(cx, cy, r))
    b.append(C(cx, cy, r - 2.6))
    for k in range(9):
        a = k * 2 * math.pi / 9
        b.append(P("M%s L%s" % (pt((cx + math.cos(a) * 1.6, cy + math.sin(a) * 1.6)), pt((cx + math.cos(a) * (r - 3.2), cy + math.sin(a) * (r - 3.2))))))
    return symbol("ill-bergamote", "Bergamote", b)

# ---------------------------------------------------------------- Vétiver
def vetiver():
    random.seed(11)
    b = []
    base = (60, 70)
    for k in range(9):
        s = (k - 4) / 4.0
        top = (60 + s * 34 + random.uniform(-3, 3), 8 + abs(s) * 18 + random.uniform(-3, 3))
        ctrl = (60 + s * 8, 34)
        b.append(P("M%s Q%s %s" % (pt((base[0] + s * 4, base[1])), pt(ctrl), pt(top))))
    b.append(P("M50 70 C54 72 66 72 70 70"))
    for k in range(13):
        x0 = 52 + k * 1.3
        pts = [(x0, 71)]
        x, y = x0, 71
        for j in range(5):
            y += random.uniform(6, 9)
            x += random.uniform(-6, 6) + (x0 - 60) * 0.12
            pts.append((x, y))
        d = "M" + pt(pts[0])
        for j in range(1, len(pts)):
            m = ((pts[j - 1][0] + pts[j][0]) / 2 + random.uniform(-2, 2), (pts[j - 1][1] + pts[j][1]) / 2)
            d += " Q%s %s" % (pt(m), pt(pts[j]))
        b.append(P(d))
        if k % 3 == 0:
            j = random.randint(1, 3)
            p = pts[j]
            b.append(P("M%s q%s %s %s %s" % (pt(p), f(random.uniform(-6, 6)), f(5), f(random.uniform(-9, 9)), f(10))))
    return symbol("ill-vetiver", "Vétiver", b)

# ---------------------------------------------------------------- Bois
def bois():
    random.seed(5)
    b = []
    cx, cy = 58, 62
    ph = [random.uniform(0, 6.28) for _ in range(4)]
    def ring(r, wob):
        d = ""
        for i in range(0, 73):
            a = i * 2 * math.pi / 72
            rr = r * (1 + wob * (0.05 * math.sin(3 * a + ph[0]) + 0.035 * math.sin(5 * a + ph[1]) + 0.02 * math.sin(9 * a + ph[2])))
            p = (cx + math.cos(a) * rr * 1.08, cy + math.sin(a) * rr)
            d += ("M" if i == 0 else " L") + pt(p)
        return d + " Z"
    for r in (3, 7, 11.5, 16, 20, 25, 29.5, 34):
        b.append(P(ring(r, 0.6 + r / 40)))
    b.append(P(ring(40, 1.2)))
    b.append(P(ring(43.5, 1.4)))
    b.append(P("M%s L%s L%s L%s" % (pt((cx + 2, cy - 2)), pt((cx + 12, cy - 9)), pt((cx + 20, cy - 12)), pt((cx + 31, cy - 21)))))
    return symbol("ill-bois", "Bois", b)

# ---------------------------------------------------------------- Couronne
def couronne():
    """Couronne de feuilles et de fleurs, deux rameaux qui se rejoignent en bas.
    PROVISOIRE : à remplacer par la couronne du logo vectoriel de Maeva."""
    cx, cy, R = 100, 100, 74
    parts = []
    def arcpath(a0, a1, r):
        p0 = (cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0)))
        p1 = (cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1)))
        large = 1 if abs(a1 - a0) > 180 else 0
        sweep = 1 if a1 > a0 else 0
        return "M%s A%s %s 0 %d %d %s" % (pt(p0), f(r), f(r), large, sweep, pt(p1))
    # rameaux : de 100° (bas gauche) à 262° ; de 80° à -82°
    parts.append(arcpath(104, 262, R))
    parts.append(arcpath(76, -82, R))
    leaves = []
    flowers = []
    for side in (1, -1):
        a = 106
        i = 0
        while a < 262:
            ang = a if side == 1 else 180 - a
            p = (cx + R * math.cos(math.radians(ang)), cy + R * math.sin(math.radians(ang)))
            tangent = ang + (90 if side == 1 else -90)
            # feuilles plus grandes en bas, plus fines vers le haut du rameau
            k = (a - 106) / 156.0
            size = 15.5 - 6 * k
            width = 4.4 - 1.4 * k
            # une paire de feuilles par nœud, l'une vers l'extérieur, l'autre vers l'intérieur
            for out in (1, -1):
                la = tangent + out * 34 * side
                leaves.append((i, leaf(p, la, size * (1 if out == 1 else 0.82), width, rib=(size > 13))))
            if i in (2, 7, 11):
                fa = math.radians(ang + (4 if side == 1 else -4))
                fp = (cx + (R + 10.5) * math.cos(fa), cy + (R + 10.5) * math.sin(fa))
                flowers.append((i, flower5(fp[0], fp[1], 6.2 - k * 1.5, a * 2 + side * 20)))
            if i in (4, 9, 13):
                fa = math.radians(ang)
                bp = (cx + (R - 9) * math.cos(fa), cy + (R - 9) * math.sin(fa))
                flowers.append((i, [C(bp[0], bp[1], 2.1), P("M%s L%s" % (pt(bp), pt(p)))]))
            a += 10
            i += 1
    nodes = i
    # nœud en bas
    tie = [P("M%s C%s %s %s" % (pt((90, 171)), pt((95, 178)), pt((105, 178)), pt((110, 171)))),
           P("M100 176 c-6 4 -10 9 -11 15"), P("M100 176 c6 4 10 9 11 15")]
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="couronne" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">']
    # --i : étape du dessin (0 à 1). Les deux rameaux poussent en même temps,
    # du bas vers le haut : c'est le mouvement signature de l'accueil.
    for d in parts:
        svg.append('<path d="%s" pathLength="1" style="--i:0" vector-effect="non-scaling-stroke"/>' % d)
    def tag(el, step):
        s = '%.3f' % step
        return el.replace("<path ", '<path pathLength="1" style="--i:%s" ' % s).replace("<circle ", '<circle pathLength="1" style="--i:%s" ' % s)
    for (n, group) in leaves + flowers:
        for el in group:
            svg.append(tag(el, 0.08 + 0.8 * n / nodes))
    for el in tie:
        svg.append(tag(el, 0.02))
    svg.append("</svg>")
    return "\n".join(svg), nodes

# ---------------------------------------------------------------- Vanille (famille gourmand)
def vanille():
    b = []
    for (x0, y0, x1, y1, bend) in ((40, 18, 64, 112, 14), (52, 14, 84, 106, 10)):
        # gousse : deux courbes presque parallèles, refermées aux extrémités
        mx, my = (x0 + x1) / 2 + bend, (y0 + y1) / 2
        b.append(P("M%s Q%s %s Q%s %s Z" % (pt((x0, y0)), pt((mx + 6, my)), pt((x1, y1)), pt((mx - 6, my - 1)), pt((x0, y0)))))
        b.append(P("M%s Q%s %s" % (pt((x0 + 1, y0 + 6)), pt((mx + 0.2, my)), pt((x1 - 1, y1 - 7)))))
    b += [P("M45 62 C54 58 64 58 72 60"), P("M46 66 C55 62 65 62 73 64"), P("M58 61 c-4 6 -10 9 -16 9"), P("M60 62 c3 7 8 10 14 11")]
    b += leaf((26, 94), -70, 26, 6.5, bend=0.05)
    b += flower5(90, 28, 8, 12)
    return symbol("ill-vanille", "Vanille", b)

# ---------------------------------------------------------------- Badiane (famille orientale)
def badiane():
    b = []
    def star(cx, cy, r, rot0):
        out = []
        for k in range(8):
            a = math.radians(rot0 + k * 45)
            d = (math.cos(a), math.sin(a)); n = (-d[1], d[0])
            tip = add((cx, cy), d, r)
            c1 = add(add((cx, cy), d, r * 0.3), n, r * 0.26)
            c2 = add(add((cx, cy), d, r * 0.9), n, r * 0.16)
            c3 = add(add((cx, cy), d, r * 0.9), n, -r * 0.16)
            c4 = add(add((cx, cy), d, r * 0.3), n, -r * 0.26)
            out.append(P("M%s C%s %s %s C%s %s %s" % (pt((cx, cy)), pt(c1), pt(c2), pt(tip), pt(c3), pt(c4), pt((cx, cy)))))
            s = add((cx, cy), d, r * 0.58)
            out.append(P("M%s L%s" % (pt(add(s, d, -r * 0.1)), pt(add(s, d, r * 0.1)))))
        out.append(C(cx, cy, r * 0.09))
        return out
    b += star(52, 58, 30, 10)
    b += star(94, 96, 15, 30)
    b += [P("M52 58 l0 0")]
    return symbol("ill-badiane", "Badiane", b)

symbols = [rose(), jasmin(), mimosa(), the(), pivoine(), bergamote(), vetiver(), bois(), vanille(), badiane()]
sprite = ('<svg xmlns="http://www.w3.org/2000/svg" style="display:none" fill="none" stroke="currentColor" '
          'stroke-linecap="round" stroke-linejoin="round">\n' + "\n".join(symbols) + "\n</svg>\n")
open(os.path.join(OUT, "illustrations.svg"), "w", encoding="utf-8").write(sprite)
cour, n = couronne()
open(os.path.join(OUT, "couronne.svg"), "w", encoding="utf-8").write(cour + "\n")
print("illustrations.svg : %d Ko, couronne.svg : %d Ko (%d groupes)" % (len(sprite) // 1024, len(cour) // 1024, n))
