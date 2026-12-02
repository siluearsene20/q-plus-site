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
    "polo-noir": {"mirror_from": 690, "neck": {
        "L": (374, 400), "R": (554, 420),
        "poly": [(370, 396), (440, 390), (520, 398), (560, 418), (548, 448), (522, 482), (506, 516), (490, 500), (450, 464), (410, 432), (384, 416)]}},
    "polo-vert": {"neck": {
        "L": (424, 412), "R": (620, 406),
        "poly": [(420, 408), (500, 392), (580, 388), (624, 402), (602, 440), (562, 470), (543, 484), (520, 470), (470, 446), (438, 426)]},
        "fade": (0.955, 0.975)},  # ourlet abîmé par le détourage : on le retire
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

def fabric_texture(out, cloth, H, W, size=96):
    """Échantillon de la vraie maille du vêtement (zone unie du torse), répété en miroir."""
    L = out.astype(np.float32).mean(axis=2)
    er = ndi.binary_erosion(cloth, iterations=size // 2)
    ys, xs = np.nonzero(er)
    best, bp = 1e9, None
    rng = np.random.default_rng(1)
    for k in rng.choice(len(ys), size=min(400, len(ys)), replace=False):
        y, x = ys[k], xs[k]
        p = L[y - size // 2:y + size // 2, x - size // 2:x + size // 2]
        if p.shape != (size, size): continue
        score = p.std() + abs(p.mean() - np.median(L[cloth])) * 0.5
        if score < best: best, bp = score, (y, x)
    y, x = bp
    patch = out[y - size // 2:y + size // 2, x - size // 2:x + size // 2].astype(np.float32)
    patch = patch / np.maximum(patch.reshape(-1, 3).mean(0), 1)
    tile = np.concatenate([patch, patch[:, ::-1]], 1)
    tile = np.concatenate([tile, tile[::-1]], 0)
    reps = (H // tile.shape[0] + 1, W // tile.shape[1] + 1, 1)
    return np.tile(tile, reps)[:H, :W]

def shade_neck(out, cloth, R, base):
    """Encolure façon photo « mannequin invisible » : le dos du col replié fait le tour
    (même matière, éclairé, liseré de pliure), puis l'intérieur du pied de col et la
    profondeur, dégradés (jamais un aplat noir)."""
    H, W = R.shape
    tex = fabric_texture(out, cloth, H, W)
    f = np.zeros((H, W), np.float32)
    zone = np.zeros((H, W), np.float32)  # 1 = dos du col, 0 = intérieur
    cols = np.nonzero(R.any(axis=0))[0]
    span = max(8, np.ptp(np.nonzero(R)[0]))
    bt = max(8, int(span * 0.3))
    tops = np.array([np.nonzero(R[:, x])[0].min() for x in cols], np.float32)
    fit = np.polyval(np.polyfit(cols, tops, 2), cols)  # arête du col : courbe lisse, pas le contour découpé
    for x, t0 in zip(cols, fit):
        yy = np.nonzero(R[:, x])[0]
        d = np.maximum(yy - t0, 0)
        band = np.where(d < 3, 1.08, 1.0 - 0.14 * d / bt)          # dos du col, arête éclairée
        fold = 0.32                                                  # ombre sous la pliure
        stand = 0.3 + 0.36 * np.exp(-(d - bt - 3) / (span * 0.3))   # pied de col puis profondeur
        f[yy, x] = np.where(d < bt, band, np.where(d < bt + 3, fold, stand))
        zone[yy, x] = (d < bt).astype(np.float32)
    f = cv2.GaussianBlur(f, (0, 0), 0.9)
    # ombre portée par le col avant, seulement sur l'intérieur
    edge = cv2.GaussianBlur((cloth & ~R).astype(np.float32), (0, 0), 7)
    f *= 1 - 0.4 * edge * (1 - zone)
    lift = 1.0 if base.mean() > 60 else 1.7  # tissu noir : la maille reste lisible
    col = base[None, None, :] * tex * (f[..., None] * lift)
    out[R] = np.clip(col[R], 0, 255).astype(np.uint8)

def manual_neck(out, m, cloth, nk, skin=None):
    """Encolure relevée à la main : intérieur sombre + dos du col visible."""
    base = np.median(out[cloth], axis=0)
    H, W = m.shape
    P = np.zeros((H, W), np.uint8)
    cv2.fillPoly(P, [np.array(nk["poly"], np.int32)], 1)
    P = P.astype(bool)
    dist = np.linalg.norm(out.astype(np.float32) - base[None, None, :], axis=2)
    (lx0, ly0), (rx0, ry0) = nk["L"], nk["R"]
    half0 = np.hypot(rx0 - lx0, ry0 - ly0) / 2
    arc = [(lx0 + (rx0 - lx0) * t, ly0 + (ry0 - ly0) * t - half0 * 0.2 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 13)]
    pts = np.array(nk["poly"] + [(int(x), int(y)) for x, y in arc], np.int32)
    hull = np.zeros((H, W), np.uint8)
    cv2.fillPoly(hull, [cv2.convexHull(pts)], 1)
    P = P | (hull.astype(bool) & ~cloth)
    inner = P & ~(cloth & (dist < 55))
    if skin is not None:
        near = cv2.dilate(hull, np.ones((31, 31), np.uint8)).astype(bool)
        inner |= skin & near & ~(cloth & (dist < 40))
    inner = ndi.binary_opening(inner, iterations=1)
    (lx, ly), (rx, ry) = nk["L"], nk["R"]
    cx, cy = (lx + rx) / 2, (ly + ry) / 2
    ang = np.degrees(np.arctan2(ry - ly, rx - lx))
    half = np.hypot(rx - lx, ry - ly) / 2
    back = np.zeros((H, W), np.uint8)
    # dos du col : demi-anneau au-dessus de la ligne des pointes
    cv2.ellipse(back, (int(cx), int(cy)), (int(half), int(half * 0.2)), ang, 180, 360, 1, -1)
    hole = np.zeros((H, W), np.uint8)
    cv2.ellipse(hole, (int(cx), int(cy + half * 0.06)), (int(half * 0.88), int(half * 0.22)), ang, 180, 360, 1, -1)
    back = back.astype(bool) & ~cloth
    hole = hole.astype(bool)
    yy = np.arange(H)[:, None] * np.ones((1, W))
    t = np.clip((yy - (cy - half * 0.2)) / (half * 1.6), 0, 1)[..., None]
    col_in = base * 0.14
    col_back = base * 0.72
    paint_in = (inner | (back & hole))
    R = (back | inner) & ~(cloth & ~P & ~back)
    R |= hull.astype(bool) & ~cloth
    near_h = cv2.dilate(hull, np.ones((15, 15), np.uint8)).astype(bool)
    R |= ndi.binary_fill_holes(m | R) & ~m & near_h
    shade_neck(out, cloth, R, base)
    # tout ce qui dépasse au-dessus du contour de l'encolure (cou, ombre) est retiré
    hb = hull.astype(bool) | back
    cols = np.nonzero(hb.any(axis=0))[0]
    top = np.full(W, H)
    for x in cols:
        top[x] = np.nonzero(hb[:, x])[0].min()
    Y = np.arange(H)[:, None]
    above = (Y < top[None, :]) & ~cloth
    m2 = (m | R) & ~above
    # fines fentes transparentes le long du col : bouchées par diffusion des pixels voisins
    gap = cv2.morphologyEx(m2.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)).astype(bool) & ~m2 & cv2.dilate(hull, np.ones((41, 41), np.uint8)).astype(bool)
    if gap.any():
        out[:] = cv2.inpaint(out, gap.astype(np.uint8), 5, cv2.INPAINT_TELEA)
    return m2 | gap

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
        m = manual_neck(out, m, cloth, cfg["neck"], skin_all)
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
        rye = int(rxe * 0.24); cy = min(yl, yr) + int(rye * 1.7)
        base = np.median(out[m], axis=0)
        E = np.zeros(m.shape, np.uint8)
        cv2.ellipse(E, (cx, cy), (rxe, rye), 0, 0, 360, 1, -1)
        I = np.zeros(m.shape, np.uint8)
        cv2.ellipse(I, (cx, cy + int(rye * 0.35)), (int(rxe * 0.86), int(rye * 0.7)), 0, 0, 360, 1, -1)
        E = E.astype(bool); I = I.astype(bool)
        # la fermeture morphologique a « bouché » l'encolure en dôme : on retire tout ce qui
        # n'est pas du tissu au-dessus du dos du col
        Y = np.arange(m.shape[0])[:, None]; X = np.arange(m.shape[1])[None, :]
        dome = m & ~cloth & (Y < cy - rye) & (np.abs(X - cx) < rxe * 1.3)
        m = m & ~dome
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
        shade_neck(out, cloth, under, base)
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


# ---------------------------------------------------------------------------
# 3. Livrables : A fond blanc 4:5, B PNG transparent, C campagne fond noir
#    2000 px de haut. Les photos sources font 1280 px : agrandissement Lanczos,
#    pas de détail ajouté.
# ---------------------------------------------------------------------------
def deliverables(dest):
    import os
    Wd, Hd = 1600, 2000
    for sub in ("A-fond-blanc", "B-transparent", "C-campagne-noir"):
        os.makedirs(f"{dest}/{sub}", exist_ok=True)
    for n in CFG:
        g = Image.open(f"{ROOT}/ghost/{n}.webp").convert("RGBA")
        s = min(Hd * 0.8 / g.height, Wd * 0.8 / g.width)
        g = g.resize((int(g.width * s), int(g.height * s)), Image.LANCZOS)
        x0, y0 = (Wd - g.width) // 2, (Hd - g.height) // 2
        # B : transparent, détouré au plus près
        g.save(f"{dest}/B-transparent/q-plus-{n}.png", optimize=True)
        a = np.zeros((Hd, Wd), np.float32)
        a[y0:y0 + g.height, x0:x0 + g.width] = np.array(g)[..., 3] / 255
        fg = np.zeros((Hd, Wd, 3), np.float32)
        fg[y0:y0 + g.height, x0:x0 + g.width] = np.array(g)[..., :3]
        # A : blanc pur, ombre de contact discrète
        sh = cv2.GaussianBlur(a, (0, 0), 40); sh = np.roll(sh, 30, axis=0)
        bg = np.full((Hd, Wd, 3), 255, np.float32) * (1 - 0.18 * sh)[..., None]
        outA = bg * (1 - a[..., None]) + fg * a[..., None]
        Image.fromarray(np.clip(outA, 0, 255).astype(np.uint8)).save(f"{dest}/A-fond-blanc/q-plus-{n}.jpg", quality=94)
        # C : noir/graphite, lumière de contour dorée
        yy, xx = np.mgrid[0:Hd, 0:Wd].astype(np.float32)
        r = np.hypot((xx - Wd / 2) / Wd, (yy - Hd * 0.45) / Hd)
        v = np.clip(1 - r * 1.6, 0, 1) ** 1.6
        bg = np.stack([12 + 30 * v, 12 + 27 * v, 12 + 23 * v], -1)
        bg *= (1 - 0.5 * sh)[..., None]
        edge = np.clip(a - cv2.GaussianBlur(a, (0, 0), 9), 0, 1)
        fgc = fg + edge[..., None] * np.array([201, 164, 92]) * 0.45
        outC = bg * (1 - a[..., None]) + fgc * a[..., None]
        Image.fromarray(np.clip(outC, 0, 255).astype(np.uint8)).save(f"{dest}/C-campagne-noir/q-plus-{n}.jpg", quality=94)
    print("livrables :", dest)

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        deliverables(sys.argv[1])
