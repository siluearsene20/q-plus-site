"""Polo Q+ à partir du visuel de présentation fourni par la marque (polo beige, devant et dos).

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
COLORS = {"beige": None, "noir": "#161616", "vert": "#173222"}  # beige = visuel d'origine
SIMULATIONS = {"marine": "#1f2a44", "bordeaux": "#5a1e2a", "ivoire": "#ece6d6"}

def zones(rgba):
    hsv = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    logo = (h >= 12) & (h <= 34) & (s > 130) & (v > 110) & (rgba[..., 3] > 0)
    logo = cv2.dilate(logo.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    soft = lambda m: (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8) * 255).astype(np.uint8)
    return soft(~logo), soft(logo)

def recolor(rgba, body, hex_, contrast=1.5):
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
    for side in ("devant", "dos"):
        src = np.array(Image.open(f"/home/user/qplus/assets/mockup/src-{side}.png").convert("RGBA"))
        body, logo = zones(src)
        if side == "devant":
            Image.fromarray(np.dstack([body, logo, np.zeros_like(body)])).save(f"{ROOT}/polo-zones.png", optimize=True)
        for k, hex_ in {**COLORS, **SIMULATIONS}.items():
            out[(k, side)] = src if hex_ is None else recolor(src, body, hex_)
    return out

def main(dest=None):
    v = variants()
    for (k, side), rgba in v.items():
        sim = "-simulation" if k in SIMULATIONS else ""
        _, a, fg = place(rgba, 1024, 1280, fill=0.78, cy=0.49)
        dark(1024, 1280, a, fg).save(f"{ROOT}/studio-polo-{k}-{side}{sim}.webp", quality=88, method=6)
        if side == "devant" or k in COLORS:
            Image.fromarray(rgba).save(f"{ROOT}/polo-{k}-{side}{sim}.webp", quality=92, method=6)
    if dest:
        for sub in ("A-fond-blanc", "B-transparent", "C-campagne-noir"):
            os.makedirs(f"{dest}/{sub}", exist_ok=True)
        for (k, side), rgba in v.items():
            if k not in COLORS: continue
            g, a, fg = place(rgba, 1600, 2000)
            name = f"q-plus-polo-{k}-{side}"
            g.save(f"{dest}/B-transparent/{name}.png", optimize=True)
            white(1600, 2000, a, fg).save(f"{dest}/A-fond-blanc/{name}.jpg", quality=94)
            dark(1600, 2000, a, fg).save(f"{dest}/C-campagne-noir/{name}.jpg", quality=94)
    print("ok")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
