# Composite « studio sur fond noir » : sujet détouré, fond dégradé, contre-jour doré, fondu bas.
import sys
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw
W, H = 1024, 1280
def bg():
    base = Image.new("RGB", (W, H), (10, 10, 10))
    glow = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(glow)
    d.ellipse((W*0.12, H*0.08, W*0.88, H*0.78), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(170))
    warm = Image.new("RGB", (W, H), (44, 37, 28))
    return Image.composite(warm, base, glow)
for n in sys.argv[1:]:
    cut = Image.open(f"{n}-isnet-general-use.png").convert("RGBA")
    a = cut.split()[3]
    a = a.filter(ImageFilter.GaussianBlur(0.8))
    subj = cut.convert("RGB")
    subj = ImageEnhance.Contrast(subj).enhance(1.06)
    subj = ImageEnhance.Color(subj).enhance(0.95)
    # éclairage studio : légère vignette sur le sujet (bords plus sombres)
    shade = Image.new("L", (W, H), 0); ImageDraw.Draw(shade).ellipse((-W*0.1, -H*0.05, W*1.1, H*1.0), fill=255)
    shade = shade.filter(ImageFilter.GaussianBlur(160))
    subj = Image.composite(subj, ImageEnhance.Brightness(subj).enhance(0.72), shade)
    out = bg()
    # contre-jour doré : halo du contour
    rim = a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(14))
    gold = Image.new("RGB", (W, H), (201, 164, 92))
    out = Image.composite(gold, out, rim.point(lambda v: int(v * 0.22)))
    out = Image.composite(subj, out, a)
    # fondu vers le noir en bas (le cadrage s'arrête sous la ceinture)
    fade = Image.linear_gradient("L").resize((W, H))
    fade = fade.point(lambda v: 0 if v < 160 else min(255, int((v - 160) / 80 * 255)))
    out = Image.composite(Image.new("RGB", (W, H), (10, 10, 10)), out, fade)
    out.save(f"/home/user/qplus/public/shoot/studio-{n}.webp", quality=86)
    out.save(f"studio-{n}.jpg", quality=85)
    print(n)
