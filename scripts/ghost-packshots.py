"""Vêtements seuls (« mannequin invisible ») à partir des photos du shooting.

Retouche photo, pas de 3D :
1. rembg, modèle u2net_cloth_seg : masque des vêtements du haut (sans peau ni tête).
2. Peau retirée (YCrCb), petits îlots supprimés.
3. Polo noir : le côté masqué par le bras est reconstruit par symétrie (sauf le logo).
4. Trous (mains) bouchés en prolongeant le tissu verticalement (rayures comprises).
5. Intérieur du col assombri pour l'effet « mannequin invisible ».
Sortie : public/ghost/<nom>.webp (fond transparent).
Usage : python3 scripts/ghost-packshots.py
"""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
from rembg import remove, new_session

ROOT = "/home/user/qplus/public"
SESSION = new_session("u2net_cloth_seg")
# nom -> axe vertical (x de la patte) et zone à reconstruire par symétrie
CFG = {
    "polo-noir": {"mirror_from": 690},
    "polo-vert": {"fade": (0.955, 0.975)},  # ourlet abîmé par le détourage : on le retire
    # les mains croisées cachent le bas : on garde le buste, fondu vers le noir
    # neck : contour de l'encolure (pointes du col, fond du V), relevé à la main sur la photo
    "chemise-rayee": {"fade": (0.42, 0.58), "neck": {
        "L": (420, 368), "R": (556, 343),
        "poly": [(416, 366), (556, 338), (552, 398), (522, 444), (487, 530), (468, 468), (440, 420)]}},
    "chemise-turquoise": {"fade": (0.48, 0.64), "neck": {
        "L": (538, 406), "R": (700, 344),
        "poly": [(536, 402), (702, 340), (694, 358), (612, 420), (582, 430), (600, 468), (572, 520), (560, 554), (556, 470), (540, 430)]}},
}

def largest(m):
    lab, n = ndi.label(m)
    if n == 0: return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sizes)))

def manual_neck(out, m, cloth, nk):
    """Encolure relevée à la main : intérieur sombre + dos du col visible."""
    base = np.median(out[cloth], axis=0)
    H, W = m.shape
    P = np.zeros((H, W), np.uint8)
    cv2.fillPoly(P, [np.array(nk["poly"], np.int32)], 1)
    P = P.astype(bool)
    dist = np.linalg.norm(out.astype(np.float32) - base[None, None, :], axis=2)
    inner = P & ~(cloth & (dist < 55))
    inner = ndi.binary_opening(inner, iterations=1)
    (lx, ly), (rx, ry) = nk["L"], nk["R"]
    cx, cy = (lx + rx) / 2, (ly + ry) / 2
    ang = np.degrees(np.arctan2(ry - ly, rx - lx))
    half = np.hypot(rx - lx, ry - ly) / 2
    back = np.zeros((H, W), np.uint8)
    # dos du col : demi-anneau au-dessus de la ligne des pointes
    cv2.ellipse(back, (int(cx), int(cy)), (int(half), int(half * 0.34)), ang, 180, 360, 1, -1)
    hole = np.zeros((H, W), np.uint8)
    cv2.ellipse(hole, (int(cx), int(cy + half * 0.06)), (int(half * 0.88), int(half * 0.22)), ang, 180, 360, 1, -1)
    back = back.astype(bool) & ~cloth
    hole = hole.astype(bool)
    yy = np.arange(H)[:, None] * np.ones((1, W))
    t = np.clip((yy - (cy - half * 0.34)) / (half * 1.6), 0, 1)[..., None]
    col_in = base * 0.14
    col_back = base * 0.72
    paint_in = (inner | (back & hole))
    out[back & ~hole] = np.clip(col_back * (1 - 0.25 * t[back & ~hole]), 0, 255).astype(np.uint8)
    out[paint_in] = np.clip(col_in * (0.7 + 0.6 * t[paint_in]), 0, 255).astype(np.uint8)
    return m | back | inner

def process(name, cfg):
    img = Image.open(f"{ROOT}/shoot/{name}.jpg").convert("RGB")
    rgb = np.array(img)
    seg = np.array(remove(img, session=SESSION))[:1280, :, 3] > 127
    ycc = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    skin = (ycc[..., 1] > 138) & (ycc[..., 1] < 175) & (ycc[..., 2] > 85) & (ycc[..., 2] < 125) & (ycc[..., 0] > 40)
    if name.startswith("chemise-turquoise") or name.startswith("chemise-rayee"):
        skin &= ~((rgb[..., 2].astype(int) - rgb[..., 0]) > 0)  # bleu / turquoise : jamais de la peau
    skin_all = skin.copy()
    skin = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
    lab, n = ndi.label(skin)
    if n:
        sizes = ndi.sum(skin, lab, range(1, n + 1))
        skin = np.isin(lab, 1 + np.nonzero(sizes > 2500)[0])
    skin = cv2.dilate(skin.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    m = seg & ~skin
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(bool)
    m = largest(m)
    ys, xs = np.nonzero(m)
    # axe : médiane des colonnes du tiers supérieur
    top = ys < ys.min() + (ys.max() - ys.min()) * 0.35
    axis = int(np.median(xs[top]))
    if "mirror_from" in cfg:
        c = cfg["mirror_from"]
        W = rgb.shape[1]
        for x in range(c, W):
            xm = 2 * axis - x
            if 0 <= xm < W:
                m[:, x] = m[:, xm]
                rgb[:, x] = rgb[:, xm]
            else:
                m[:, x] = False
    cloth = m.copy()
    # trous : fermeture + remplissage, puis prolongation verticale du tissu
    full = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((61, 61), np.uint8)).astype(bool)
    full = ndi.binary_fill_holes(full) & ndi.binary_fill_holes(cv2.dilate(m.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool))
    hole = full & ~m
    out = rgb.copy()
    src = cv2.erode(m.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    hole = full & ~src
    last = np.zeros((rgb.shape[1], 3), np.uint8); seen = np.zeros(rgb.shape[1], bool)
    for y in range(rgb.shape[0]):
        row_ok = src[y]
        last[row_ok] = rgb[y, row_ok]; seen |= row_ok
        h = hole[y] & seen
        out[y, h] = last[h]
    if hole.any():
        blur = cv2.GaussianBlur(out, (0, 0), 2.5)
        hb = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2)[..., None]
        out = (out * (1 - hb * 0.6) + blur * hb * 0.6).astype(np.uint8)
    m = full
    if "neck" in cfg:
        m = manual_neck(out, m, cloth, cfg["neck"])
    else:
        # intérieur du col (effet mannequin invisible) : ellipse sombre entre les pointes du col
        ys, xs = np.nonzero(m)
        y0 = ys.min()
        lx = xs[(xs < axis)]; rx_ = xs[(xs > axis)]
        tl = np.nonzero(m[:, :axis].any(axis=1))[0].min()
        tr = np.nonzero(m[:, axis:].any(axis=1))[0].min()
        # pointes du col : point le plus haut de chaque côté
        yl = tl; xl = int(np.nonzero(m[tl, :axis])[0].mean())
        yr = tr; xr = axis + int(np.nonzero(m[tr, axis:])[0].mean())
        cx = (xl + xr) // 2; rxe = max(20, (xr - xl) // 2)
        rye = int(rxe * 0.36); cy = min(yl, yr) + int(rye * 1.15)
        base = np.median(out[m], axis=0)
        E = np.zeros(m.shape, np.uint8)
        cv2.ellipse(E, (cx, cy), (rxe, rye), 0, 0, 360, 1, -1)
        I = np.zeros(m.shape, np.uint8)
        cv2.ellipse(I, (cx, cy + int(rye * 0.35)), (int(rxe * 0.86), int(rye * 0.7)), 0, 0, 360, 1, -1)
        E = E.astype(bool); I = I.astype(bool)
        under = (E | ndi.binary_fill_holes(m | E)) & ~m
        under &= (np.arange(m.shape[0])[:, None] < cy + rxe * 1.6)
        yy = (np.arange(m.shape[0])[:, None] - (cy - rye)) / max(1, 2 * rye)
        col_back = np.clip(base * 0.62 + 6, 0, 255)
        col_in = np.clip(base * 0.16, 0, 255)
        sh = np.clip(1 - 0.35 * yy, 0.55, 1)[..., None]
        fill = np.where(I[..., None], col_in[None, None, :] * np.ones_like(sh), col_back[None, None, :] * sh)
        # peau visible dans l'encolure (V du col) -> intérieur sombre
        box = np.zeros(m.shape, bool)
        box[max(0, cy - rye): int(cy + rxe * 1.4), cx - int(rxe * 0.9): cx + int(rxe * 0.9)] = True
        # tout ce qui n'est pas du tissu dans l'encolure (peau du cou, trous) devient l'intérieur
        neck_skin = box & ~cloth & (m | E)
        neck_skin |= box & m & skin_all & ~ndi.binary_erosion(cloth, iterations=2)
        neck_skin = ndi.binary_closing(neck_skin, iterations=3) & box
        under |= neck_skin
        fill = np.where((I | neck_skin)[..., None], col_in[None, None, :] * np.ones_like(sh), col_back[None, None, :] * sh)
        out[under] = fill[under].astype(np.uint8)
        m = m | under
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.1)
    if "fade" in cfg:
        ys_, _ = np.nonzero(m)
        g0, g1 = ys_.min(), ys_.max()
        f0 = g0 + (g1 - g0) * cfg["fade"][0]; f1 = g0 + (g1 - g0) * cfg["fade"][1]
        ramp = np.clip((f1 - np.arange(m.shape[0])) / (f1 - f0), 0, 1)
        a = a * (ramp * ramp * (3 - 2 * ramp))[:, None]
    rgba = np.dstack([out, (a * 255).astype(np.uint8)])
    ys, xs = np.nonzero(a > 0.02)
    pad = 24
    crop = rgba[max(0, ys.min() - pad): ys.max() + pad, max(0, xs.min() - pad): xs.max() + pad]
    Image.fromarray(crop).save(f"{ROOT}/ghost/{name}.webp", quality=90, method=6)
    Image.fromarray(crop).save(f"/tmp/ghost-{name}.png")
    print(name, "axe", axis, "taille", crop.shape[1], "x", crop.shape[0])

if __name__ == "__main__":
    import os
    os.makedirs(f"{ROOT}/ghost", exist_ok=True)
    for n, c in CFG.items():
        process(n, c)


# ---------------------------------------------------------------------------
# 2. Mise en scène « studio » (fond noir, ombre portée) et teintes du polo
# ---------------------------------------------------------------------------
W_OUT, H_OUT = 1024, 1280

def studio_bg():
    yy, xx = np.mgrid[0:H_OUT, 0:W_OUT].astype(np.float32)
    r = np.hypot((xx - W_OUT / 2) / W_OUT, (yy - H_OUT * 0.42) / H_OUT)
    v = np.clip(1 - r * 1.6, 0, 1) ** 1.6
    bg = np.stack([12 + 26 * v, 12 + 24 * v, 12 + 21 * v], -1)
    return bg

def stage(rgba, height=0.74, cy=0.47):
    """Pose le vêtement détouré au centre d'un fond de studio noir, avec une ombre douce."""
    im = Image.fromarray(rgba)
    s = (H_OUT * height) / im.height
    if im.width * s > W_OUT * 0.86:
        s = W_OUT * 0.86 / im.width
    im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    bg = studio_bg()
    x0 = (W_OUT - im.width) // 2
    y0 = int(H_OUT * cy - im.height / 2)
    a = np.zeros((H_OUT, W_OUT), np.float32)
    a[y0:y0 + im.height, x0:x0 + im.width] = np.array(im)[..., 3] / 255
    shadow = cv2.GaussianBlur(a, (0, 0), 28)
    shadow = np.roll(shadow, 18, axis=0)
    bg *= (1 - 0.55 * shadow)[..., None]
    fg = np.zeros((H_OUT, W_OUT, 3), np.float32)
    fg[y0:y0 + im.height, x0:x0 + im.width] = np.array(im)[..., :3]
    # léger contre-jour doré sur les bords
    edge = np.clip(a - cv2.GaussianBlur(a, (0, 0), 6), 0, 1)
    fg += edge[..., None] * np.array([201, 164, 92]) * 0.35
    out = bg * (1 - a[..., None]) + fg * a[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def polo_masks(rgba):
    """Zones teintables du polo : corps (R) et broderie (G). Les boutons ne changent pas."""
    rgb = rgba[..., :3]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    h, s_, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    logo = (h >= 12) & (h <= 34) & (s_ > 80) & (v > 110)
    logo = cv2.dilate(logo.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    buttons = (v > 140) & (s_ < 70)
    buttons = cv2.dilate(buttons.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    body = ~(logo | buttons)
    soft = lambda m: (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8) * 255).astype(np.uint8)
    return soft(body), soft(logo)

def recolor(rgba, body, logo, body_hex, logo_hex=None):
    """Même formule que le configurateur du site (lumière lumineuse « hard light »)."""
    rgb = rgba[..., :3].astype(np.float32) / 255
    L = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    def apply(mask, hex_, contrast):
        c = np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
        w = (mask.astype(np.float32) / 255) * (rgba[..., 3] > 8)
        mean = L[w > 0.5].mean()
        n = np.clip(0.5 + (L - mean) * contrast, 0, 1)[..., None]
        hl = np.where(n < 0.5, 2 * n * c, 1 - 2 * (1 - n) * (1 - c))
        return hl, w[..., None]
    out = rgb.copy()
    hl, w = apply(body, body_hex, 1.7)
    out = out * (1 - w) + hl * w
    if logo_hex:
        hl, w = apply(logo, logo_hex, 1.4)
        out = out * (1 - w) + hl * w
    return np.dstack([(np.clip(out, 0, 1) * 255).astype(np.uint8), rgba[..., 3]])

# Teintes de démonstration : simulations, PAS des coloris de la collection.
DEMO = {"marine": "#1f2a44", "bordeaux": "#5a1e2a", "ivoire": "#e9e2d0"}

def stage_all():
    for n in CFG:
        rgba = np.array(Image.open(f"{ROOT}/ghost/{n}.webp").convert("RGBA"))
        stage(rgba).save(f"{ROOT}/ghost/studio-{n}.webp", quality=88, method=6)
    vert = np.array(Image.open(f"{ROOT}/ghost/polo-vert.webp").convert("RGBA"))
    body, logo = polo_masks(vert)
    Image.fromarray(np.dstack([body, logo, np.zeros_like(body)])).save(f"{ROOT}/ghost/polo-vert-zones.png", optimize=True)
    for k, hex_ in DEMO.items():
        stage(recolor(vert, body, logo, hex_)).save(f"{ROOT}/ghost/studio-polo-{k}-simulation.webp", quality=88, method=6)
    print("studio + teintes ok")

if __name__ == "__main__":
    stage_all()
