"""Pièces Q+ à partir des visuels de présentation fournis par la marque :
polo beige (devant et dos), chemise col mao rayée, t-shirt noir.

1. Le visuel fourni est détouré (rembg isnet-general-use) : assets/mockup/src-devant.png, src-dos.png.
2. Teintes : même formule que l'atelier couleur du site (lumière dure sur la luminance),
   la broderie Q+ est protégée.
3. Sorties : public/mockup/ (site) et, avec un dossier en argument, les livrables
   A fond blanc / B PNG transparent / C fond noir en 1600 x 2000.
Usage : python3 scripts/mockup-polo.py [dossier_livrables]
"""
import os, sys
import numpy as np, cv2
from PIL import Image

ROOT = "/home/user/qplus/public/mockup"
SRC = "/home/user/qplus/assets/mockup"
# None = visuel d'origine. COLORS = coloris de la collection ; SIMULATIONS = teintes hors collection.
PRODUCTS = {
    "polo": {"sides": ("devant", "dos"),
             "colors": {"beige": None, "noir": "#161616", "vert": "#173222"},
             "simulations": {"marine": "#1f2a44", "bordeaux": "#5a1e2a", "ivoire": "#ece6d6"}},
    "chemise": {"sides": ("devant",), "colors": {"rayee": None}, "simulations": {}},
    "tshirt": {"sides": ("devant",), "colors": {"noir": None}, "simulations": {}},
}

def zones(rgba, product):
    """R : tissu teintable ; G : broderie Q+. L'étiquette tissée de la chemise ne change pas."""
    hsv = cv2.cvtColor(np.ascontiguousarray(rgba[..., :3]), cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    logo = (h >= 12) & (h <= 34) & (s > 130) & (v > 110) & (rgba[..., 3] > 0)
    logo = cv2.dilate(logo.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    keep = np.zeros(logo.shape, bool)
    if product == "chemise":
        # étiquette noire dans le col et boutons crème : protégés
        dark = (v < 70) & (rgba[..., 3] > 0)
        keep |= cv2.dilate(dark.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        Hh = rgba.shape[0]
        top = np.zeros(logo.shape, bool); top[: int(Hh * 0.12)] = True
        logo &= top  # sur la chemise, le Q+ est sur l'étiquette
        keep |= cv2.dilate((logo).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool) & top
        btn = (h >= 15) & (h <= 35) & (s > 25) & (s < 90) & (v > 170)
        keep |= cv2.dilate(btn.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    if product == "tshirt":
        Hh, Ww = logo.shape
        # étiquette tissée dans l'encolure : rectangle autour du fil or du haut
        # (liseré + Q+), prolongé jusqu'à la taille « L » ; le reste de
        # l'encolure se teinte avec le tissu.
        win = np.zeros(logo.shape, bool); win[: int(Hh * 0.1), int(Ww * 0.4): int(Ww * 0.6)] = True
        ys, xs = np.nonzero(logo & win)
        lab = np.zeros(logo.shape, bool)
        lab[max(0, ys.min() - 3): ys.max() + int(Hh * 0.024), xs.min() - 3: xs.max() + 4] = True
        keep |= lab & ~logo
    soft = lambda m: (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8) * 255).astype(np.uint8)
    return soft(~logo & ~keep), soft(logo & ~(keep & ~logo))

def contrast_for(rgba, body):
    """Même règle que l'atelier du site : on ramène l'écart de luminance à ~0,11."""
    L = (rgba[..., :3].astype(np.float32) / 255) @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    w = (body > 127) & (rgba[..., 3] > 8)
    return float(np.clip(0.11 / max(L[w].std(), 1e-3), 1, 4))

def recolor(rgba, body, hex_, contrast=None):
    if contrast is None:
        contrast = contrast_for(rgba, body)
    rgb = rgba[..., :3].astype(np.float32) / 255
    L = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    c = np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    w = (body.astype(np.float32) / 255) * (rgba[..., 3] > 8)
    mean = L[w > 0.5].mean()
    n = np.clip(0.5 + (L - mean) * contrast, 0, 1)[..., None]
    hl = np.where(n < 0.5, 2 * n * c, 1 - 2 * (1 - n) * (1 - c))
    out = rgb * (1 - w[..., None]) + hl * w[..., None]
    return np.dstack([(np.clip(out, 0, 1) * 255).astype(np.uint8), rgba[..., 3]])

def place(rgba, W, H, fill=0.8, cy=0.5):
    g = Image.fromarray(rgba)
    s = min(H * fill / g.height, W * fill / g.width)
    g = g.resize((int(g.width * s), int(g.height * s)), Image.LANCZOS)
    x0, y0 = (W - g.width) // 2, int(H * cy - g.height / 2)
    a = np.zeros((H, W), np.float32); fg = np.zeros((H, W, 3), np.float32)
    a[y0:y0 + g.height, x0:x0 + g.width] = np.array(g)[..., 3] / 255
    fg[y0:y0 + g.height, x0:x0 + g.width] = np.array(g)[..., :3]
    return g, a, fg

def dark(W, H, a, fg):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.hypot((xx - W / 2) / W, (yy - H * 0.45) / H)
    v = np.clip(1 - r * 1.6, 0, 1) ** 1.6
    bg = np.stack([12 + 30 * v, 12 + 27 * v, 12 + 23 * v], -1)
    sh = np.roll(cv2.GaussianBlur(a, (0, 0), W / 40), int(H / 60), axis=0)
    bg *= (1 - 0.5 * sh)[..., None]
    edge = np.clip(a - cv2.GaussianBlur(a, (0, 0), W / 180), 0, 1)
    fg = fg + edge[..., None] * np.array([201, 164, 92]) * 0.4
    return Image.fromarray(np.clip(bg * (1 - a[..., None]) + fg * a[..., None], 0, 255).astype(np.uint8))

def white(W, H, a, fg):
    sh = np.roll(cv2.GaussianBlur(a, (0, 0), W / 40), int(H / 60), axis=0)
    bg = np.full((H, W, 3), 255, np.float32) * (1 - 0.16 * sh)[..., None]
    return Image.fromarray(np.clip(bg * (1 - a[..., None]) + fg * a[..., None], 0, 255).astype(np.uint8))

def variants():
    out = {}
    for prod, cfg in PRODUCTS.items():
        for side in cfg["sides"]:
            src = np.array(Image.open(f"{SRC}/src-{prod if prod != 'polo' else side}.png").convert("RGBA"))
            body, logo = zones(src, prod)
            Image.fromarray(np.dstack([body, logo, np.zeros_like(body)])).save(f"{ROOT}/{prod}-{side}-zones.png", optimize=True)
            for k, hex_ in {**cfg["colors"], **cfg["simulations"]}.items():
                sim = k in cfg["simulations"]
                out[(prod, k, side)] = (src if hex_ is None else recolor(src, body, hex_), sim)
    return out

def main(dest=None):
    v = variants()
    for (prod, k, side), (rgba, sim) in v.items():
        tag = "-simulation" if sim else ""
        _, a, fg = place(rgba, 1024, 1280, fill=0.78, cy=0.49)
        dark(1024, 1280, a, fg).save(f"{ROOT}/studio-{prod}-{k}-{side}{tag}.webp", quality=88, method=6)
        if not sim:
            Image.fromarray(rgba).save(f"{ROOT}/{prod}-{k}-{side}.webp", quality=92, method=6)
    if dest:
        for sub in ("A-fond-blanc", "B-transparent", "C-campagne-noir"):
            os.makedirs(f"{dest}/{sub}", exist_ok=True)
        for (prod, k, side), (rgba, sim) in v.items():
            if sim: continue
            g, a, fg = place(rgba, 1600, 2000)
            name = f"q-plus-{prod}-{k}-{side}"
            g.save(f"{dest}/B-transparent/{name}.png", optimize=True)
            white(1600, 2000, a, fg).save(f"{dest}/A-fond-blanc/{name}.jpg", quality=94)
            dark(1600, 2000, a, fg).save(f"{dest}/C-campagne-noir/{name}.jpg", quality=94)
    print("ok")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
