import math, random, re, runpy, subprocess, sys, tempfile
from io import BytesIO
from pathlib import Path
import numpy as np

sys.dont_write_bytecode = True
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).parent
OUT = Path(sys.argv[1])
INK = "#17120f"
sys.argv = ["draw.py", tempfile.mkdtemp()]
art = runpy.run_path(str(HERE / "draw.py"))
P, L, F, E, star, G, clip = (art[k] for k in ("P", "L", "F", "E", "star", "G", "clip"))
S = 1000
SIZE = 1120


def rect(c):
    return f'<rect x="-100" y="-100" width="1200" height="1200" fill="{c}"/>'


def dots(c, fn, step=22, big=11):
    d, row, y = "", 0, 0
    while y < S + 20:
        x = step / 2 if row % 2 else 0
        while x < S + 20:
            r = big * max(0, min(1, fn(x, y)))
            if r > 1.2:
                d += f"M{x-r:.1f} {y:.1f}a{r:.1f} {r:.1f} 0 1 0 {2*r:.1f} 0a{r:.1f} {r:.1f} 0 1 0 {-2*r:.1f} 0"
            x += step
        y += step * .866
        row += 1
    return F(d, c)


def focus(x, y, n, near, seed, c=INK, width=.03, spread=170):
    rng, d = random.Random(seed), ""
    for i in range(n):
        a = 2 * math.pi * (i + rng.uniform(-.35, .35)) / n
        r, w = near + rng.uniform(0, spread), width * rng.uniform(.25, 1.25)
        d += f"M{x+r*math.cos(a):.0f} {y+r*math.sin(a):.0f}L{x+1300*math.cos(a-w):.0f} {y+1300*math.sin(a-w):.0f}L{x+1300*math.cos(a+w):.0f} {y+1300*math.sin(a+w):.0f}Z"
    return F(d, c)


def wedges(x, y, n, c, turn=0):
    d = ""
    for i in range(n):
        a = turn + 2 * math.pi * i / n
        b = a + math.pi / n
        d += f"M{x} {y}L{x+1400*math.cos(a):.0f} {y+1400*math.sin(a):.0f}L{x+1400*math.cos(b):.0f} {y+1400*math.sin(b):.0f}Z"
    return F(d, c)


def hatch(x, y, w, h, gap, seed, c=INK, slope=.75, sw=3.4):
    rng, d = random.Random(seed), ""
    for i in range(int(w / gap)):
        a = x + i * gap + rng.uniform(-3, 3)
        k = h * rng.uniform(.55, 1)
        d += f"M{a:.0f} {y+rng.uniform(-8,8):.0f}L{a-k*slope:.0f} {y+k:.0f}"
    return L(d, sw, c)


def swoosh(pts, w, c):
    top, low = [], []
    for i in range(41):
        t = i / 40
        q = [sum(math.comb(3, k) * (1 - t) ** (3 - k) * t ** k * pts[k][j] for k in range(4)) for j in (0, 1)]
        v = [sum(3 * math.comb(2, k) * (1 - t) ** (2 - k) * t ** k * (pts[k + 1][j] - pts[k][j]) for k in range(3)) for j in (0, 1)]
        m = math.hypot(*v) or 1
        s = w * math.sin(math.pi * min(1, t * .9 + .06)) ** .7 / 2
        top.append((q[0] - v[1] / m * s, q[1] + v[0] / m * s))
        low.append((q[0] + v[1] / m * s, q[1] - v[0] / m * s))
    return F("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in top + low[::-1]) + "Z", c)


def torn(y0, y1, slope, seed, x0=-60, x1=1060):
    rng = random.Random(seed)
    def edge(y):
        out, x = [], x0
        while x < x1:
            out.append((x, y + slope * (x - 500) + rng.uniform(-13, 13)))
            x += rng.uniform(12, 34)
        return out + [(x1, y + slope * (x1 - 500))]
    return "M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in edge(y0) + edge(y1)[::-1]) + "Z"


def drip(x, y, w, h, c):
    return F(f"M{x-w} {y}L{x+w} {y}L{x+w*.55} {y+h}A{w*.6} {w*.7} 0 1 1 {x-w*.55} {y+h}Z", c)


def rap():
    r = random.Random(4)
    brick = "".join(f"M-20 {y}L1020 {y+r.uniform(-6,6):.0f}" for y in range(60, 1000, 78))
    brick += "".join(f"M{x+(65 if i%2 else 0)} {60+78*i}l{r.uniform(-4,4):.0f} 78" for i in range(12) for x in range(0, 1000, 130))
    s = rect("#c4142d") + L(brick, 5, "#8d0b22") + dots("#7a0a1d", lambda x, y: (y - 520) / 520)
    s += F(star(520, 500, 15, 660, 330, .12, .2), INK) + F(star(505, 488, 15, 640, 316, .12, .2), "#ff7a1c")
    s += dots("#e0420f", lambda x, y: (math.hypot(x - 505, y - 488) - 210) / 190 if math.hypot(x - 505, y - 488) < 330 else 0, 18, 9)
    s += F(star(500, 490, 12, 300, 170, .3, .18), "#ffd24a") + focus(505, 490, 54, 420, 9)
    s += L("M60 190C120 60 210 90 190 180C170 260 90 250 120 170C150 90 270 70 300 150", 20, "#ffe08a")
    s += L("M70 830L250 770M250 770L200 740M250 770L222 826", 20, "#ffe08a")
    s += L("M760 120L800 210L850 130L890 215L945 120M752 240L950 236", 20, "#35d6d0")
    s += L("M770 850C830 800 850 900 900 850C940 810 950 880 985 850", 20, "#35d6d0")
    for x, y, h, c in ((190, 180, 120, "#ffe08a"), (300, 150, 70, "#ffe08a"), (852, 238, 130, "#35d6d0"), (930, 236, 60, "#35d6d0")):
        s += drip(x, y, 8, h, c)
    return s + F("".join(E(r.uniform(20, 980), r.uniform(20, 980), k := r.uniform(2, 9)) for _ in range(70)), "#ffe08a")


def singing():
    def ring(q, w, c):
        pts = []
        for i in range(145):
            a = 2 * math.pi * i / 144
            z = q + (w * (1 if i % 2 else -1) if (i // 12) % 2 else 0)
            pts.append(f"{500+z*math.cos(a):.0f} {470+z*math.sin(a):.0f}")
        return "M" + "L".join(pts) + "Z", c
    s = rect("#0b4bff") + dots("#0a2a9c", lambda x, y: (math.hypot(x - 500, y - 470) - 250) / 420)
    for i, q in enumerate((250, 390, 540, 700)):
        d, c = ring(q, 13, ("#28d7ff", "#f4efdc")[i % 2])
        s += f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{34-i*2}" transform="translate(6 7)"/>' + f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{24-i*2}"/>'
    r = random.Random(8)
    for x in range(-10, 1010, 44):
        h = 60 + 150 * abs(math.sin(x / 95)) * r.uniform(.6, 1.1)
        s += P(f"M{x} 1010L{x} {960-h:.0f}L{x+30} {952-h:.0f}L{x+30} 1010Z", "#ff3d5a" if h > 165 else "#ffd23c", 6)
    s += "".join(L(f"M-20 {70+i*24}C260 {10+i*24} 640 {150+i*22} 1020 {40+i*24}", 4, INK) for i in range(5))
    return s + focus(500, 470, 34, 560, 3, "#06145c", .025)


def dance():
    s = rect("#ffc81f") + dots("#ff8a00", lambda x, y: (y - 280) / 560)
    for i in range(-9, 10):
        for j in range(5):
            a, b = (j / 5) ** 1.8, ((j + 1) / 5) ** 1.8
            if (i + j) % 2:
                q = [(500 + (i + e) * (52 + 170 * t), 730 + 290 * t) for e, t in ((0, a), (1, a), (1, b), (0, b))]
                s += F("M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in q) + "Z", "#e23b12")
    strokes = [
        (((-80, 760), (180, 300), (560, 180), (1080, 330)), 120, "#ff6a00"),
        (((-60, 640), (260, 140), (640, 60), (1060, 160)), 74, "#fff3d0"),
        (((-60, 900), (240, 560), (700, 480), (1080, 620)), 86, "#e5203a"),
        (((-80, 420), (200, 80), (420, -10), (900, -60)), 60, "#ff6a00"),
        (((60, 960), (320, 720), (760, 660), (1080, 800)), 40, "#fff3d0"),
    ]
    for pts, w, c in strokes:
        s += swoosh([(x + 9, y + 12) for x, y in pts], w + 8, INK) + swoosh(pts, w, c)
        s += swoosh([(x + 20, y + w * .38) for x, y in pts], 7, INK)
    r = random.Random(5)
    for _ in range(26):
        x, y, k = r.uniform(0, 900), r.uniform(60, 860), r.uniform(80, 260)
        s += swoosh([(x, y), (x + k * .3, y - k * .16), (x + k * .7, y - k * .26), (x + k, y - k * .24)], r.uniform(4, 11), INK)
    return s


def pageant():
    s = rect("#1535a8") + wedges(500, 560, 13, "#0c1f70", .1) + dots("#081448", lambda x, y: (math.hypot(x - 500, y - 520) - 260) / 420)
    for a, b, c in ((-2.02, -1.9, "#ffc42b"), (-1.62, -1.44, "#ffe489"), (-1.18, -1.07, "#ffc42b"), (-2.5, -2.42, "#ffe489"), (-.72, -.62, "#ffe489"), (-2.86, -2.8, "#ffc42b"), (-.32, -.25, "#ffc42b")):
        for o, k in ((12, INK), (0, c)):
            s += F(f"M{500+o} {620+o}L{500+1400*math.cos(a)+o:.0f} {620+1400*math.sin(a)+o:.0f}L{500+1400*math.cos(b)+o:.0f} {620+1400*math.sin(b)+o:.0f}Z", k)
    for m in (1, -1):
        g = P("M-60 -60L230 -60C250 160 190 330 120 480C80 580 60 780 90 1060L-60 1060Z", "#b3122f", 12)
        g += "".join(L(f"M{x} -60C{x+16} 200 {x-40} 420 {x*.42:.0f} 560C{x*.3:.0f} 700 {x*.3:.0f} 900 {x*.34:.0f} 1050", 7) for x in (40, 95, 150, 195))
        g += P("M-20 470L128 440L118 492L-20 524Z", "#ffc42b", 8)
        s += g if m == 1 else G("translate(1000 0) scale(-1 1)", g)
    s += P("M-40 850L1040 830L1040 1040L-40 1040Z", "#ffc42b", 12) + dots("#dd8a10", lambda x, y: (y - 850) / 170 if y > 868 else 0, 20, 10)
    r = random.Random(3)
    for _ in range(34):
        x, y, k = r.uniform(220, 790), r.uniform(20, 780), r.uniform(8, 18)
        s += G(f"rotate({r.uniform(0,90):.0f} {x:.0f} {y:.0f})", P(f"M{x-k:.0f} {y:.0f}L{x:.0f} {y-k*.6:.0f}L{x+k:.0f} {y:.0f}L{x:.0f} {y+k*.6:.0f}Z", r.choice(("#fff3d0", "#ffc42b", "#ff4b63")), 4, (2, 2)))
    return s


def fashion():
    s = rect("#ee1b86") + dots("#a3085a", lambda x, y: (y - x * .3 - 260) / 620)
    a, b, c = torn(40, 250, -.2, 2), torn(690, 930, .14, 6), torn(300, 610, -.12, 11)
    for d, k, n in ((a, "#f4ead4", "fa"), (c, "#ff8fc0", "fc"), (b, "#17b3ab", "fb")):
        s += G("translate(12 14)", F(d, INK)) + F(d, k)
        if n == "fc":
            s += clip(n, d, hatch(-40, 200, 1400, 480, 30, 7, "#f2509e", .8, 11))
    return s + L("M40 700L980 830", 7, "#f4ead4").replace("/>", ' stroke-dasharray="34 24"/>')


def gameshow():
    s = rect("#0aa5e8") + dots("#0560b5", lambda x, y: (440 - x) / 460) + F("M560 -40L1040 -40L1040 1040L400 1040Z", INK) + F("M576 -40L1040 -40L1040 1040L416 1040Z", "#ffcf14")
    s += dots("#ff8a00", lambda x, y: (x - 640) / 420 if x > 600 else 0) + focus(500, 500, 40, 400, 21, "#fff3d0", .035)
    s += P("M-40 880L1040 850L1040 1040L-40 1040Z", "#ef2b3d", 12) + dots("#9d0f2a", lambda x, y: (y - 890) / 150 if y > 890 else 0, 18, 9)
    for i in range(12):
        s += P(E(30 + i * 86, 930 - i * 2.4, 23), "#fff3d0" if i % 2 else "#ffcf14", 8, (3, 3))
    return s


def squid():
    s = rect("#08917c") + dots("#04564e", lambda x, y: (x + y - 760) / 900)
    for d, w in ((E(170, 210, 120), 44), ("M820 70L960 320L680 320Z", 44), ("M60 640L250 632L258 820L54 826Z", 36), (E(850, 730, 84), 34), ("M520 830L610 980L430 980Z", 30)):
        s += f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w}" transform="translate(9 11)"/><path d="{d}" fill="none" stroke="#fff3d0" stroke-width="{w-16}"/>'
    return s + focus(500, 500, 30, 520, 17, "#03332f", .03)


def latent():
    s = rect("#6a1fc9") + dots("#34107a", lambda x, y: (math.hypot(x - 500, y - 480) - 300) / 380)
    for turn in range(4):
        up, dn = [], []
        for i in range(90):
            t = i / 89
            a, q = turn * math.pi / 2 + t * 5.2, 40 + 860 * t ** 1.25
            w = .13 + .1 * t
            up.append((500 + q * math.cos(a), 480 + q * math.sin(a)))
            dn.append((500 + q * math.cos(a + w * 2.4), 480 + q * math.sin(a + w * 2.4)))
        d = "M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in up + dn[::-1]) + "Z"
        s += P(d, ("#ff7a1c", "#d98bff")[turn % 2], 9, (0, 0))
    s += F("M500 1040L130 -40L330 -40Z", "#ffe65c", .95) + F("M500 1040L700 -40L860 -40Z", "#ffe65c", .95) + L("M500 1040L130 -40M500 1040L330 -40M500 1040L700 -40M500 1040L860 -40", 9)
    for x, y, k, t in ((120, 330, 66, .2), (880, 420, 80, .5), (90, 760, 90, .1), (900, 830, 62, .4), (560, 90, 48, .3)):
        s += P(star(x, y, 5, k, k * .46, t), "#ff3f7f" if k > 70 else "#fff3d0", 10, (0, 0))
    return s


SCENES = {"rap-battle-cypher": rap, "singing": singing, "dance": dance, "mr-ms-yuvaan": pageant, "fashion-show": fashion, "game-show": gameshow, "squid-game": squid, "yuvaans-got-latent": latent}


def raster(body, w, h, scale, seed, wobble=9):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs><filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="3" seed="{seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="{wobble}" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#rough)" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>'
    png = subprocess.run(["rsvg-convert", "-z", str(scale)], input=svg.encode(), capture_output=True, check=True).stdout
    return Image.open(BytesIO(png)).convert("RGBA")


def specks(size, seed, cut):
    rng = np.random.default_rng(seed)
    big = Image.fromarray(rng.integers(0, 255, (size[1] // 3, size[0] // 3), dtype=np.uint8)).resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.1))
    patch = Image.fromarray(rng.integers(0, 255, (9, 9), dtype=np.uint8)).resize(size, Image.BICUBIC)
    v = np.asarray(big, float) + (np.asarray(patch, float) - 127) * .22
    return Image.fromarray(((v > cut) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5))


def shifted(mask, x, y):
    out = Image.new("L", mask.size)
    out.paste(mask, (x, y))
    return out


def scene(name, body, seed):
    im = raster(body(), S, S, 1.06, seed).convert("RGB")
    im = im.crop((30, 30, 1030, 1030))
    r, g, b = im.split()
    im = Image.merge("RGB", (ImageChops.offset(r, -4, -2), g, ImageChops.offset(b, 3, 3)))
    im.paste((255, 243, 214), mask=specks(im.size, seed, 236))
    im.crop((10, 10, 990, 990)).save(OUT / "scenes" / f"{name}.webp", quality=66, method=6)


def figure(name, body, seed):
    base = raster(G("translate(150 300)", body), 1300, 1300, SIZE / 1300, seed, 4)
    alpha = base.getchannel("A")
    solid = alpha.copy()
    filled = solid.point(lambda v: 255 * (v > 100))
    line = filled.filter(ImageFilter.GaussianBlur(7)).point(lambda v: max(0, min(255, (v - 22) * 9)))
    hatchs = Image.new("L", base.size)
    pen, rng = ImageDraw.Draw(hatchs), random.Random(seed)
    for x in range(0, SIZE * 2, 15):
        j = rng.uniform(-4, 4)
        pen.line((x + j, 0, x - SIZE * .7 + j * 2, SIZE), fill=255, width=3)
    lit = ImageChops.offset(filled.filter(ImageFilter.GaussianBlur(26)), -46, -40)
    edge = lit.point(lambda v: 255 * (v < 120))
    edge.paste(0, (0, SIZE - 90, SIZE, SIZE))
    hatchs = ImageChops.multiply(ImageChops.multiply(hatchs, edge), alpha)
    out = Image.new("RGBA", base.size)
    for (x, y), c in (((16, 20), (23, 18, 15, 255)), ((-9, -5), (0, 190, 235, 255)), ((9, 5), (240, 20, 120, 255))):
        out.paste(c, mask=shifted(line, x, y))
    out.paste((23, 18, 15, 255), mask=line)
    out.alpha_composite(base)
    out.paste((23, 18, 15, 255), mask=hatchs)
    fleck = ImageChops.multiply(specks(base.size, seed + 40, 238), alpha)
    out.paste((255, 246, 224, 255), mask=fleck)
    out.save(OUT / "cast" / f"{name}.webp", quality=78, method=6)


for folder in ("scenes", "cast"):
    (OUT / folder).mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(HERE))
from heroes import HEROES

for n, (name, body) in enumerate(SCENES.items()):
    scene(name, body, n + 3)
for n, (name, body) in enumerate(HEROES.items()):
    figure(name, body(), n + 3)
grain = Image.new("RGBA", (420, 420), (23, 18, 15, 0))
grain.putalpha(specks((420, 420), 77, 212).point(lambda v: v // 2))
grain.save(OUT / "grain.webp", quality=50, method=6)
