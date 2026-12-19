# Ritaglia il bianco attorno alla figura, lascia un margine, salva JPEG leggero.
#   python scripts/prepara-figura-scheda.py <in.png> <out.jpg> [larghezza/altezza del riquadro, es. 37/40]
import sys
from PIL import Image, ImageChops
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
bg = Image.new("RGB", im.size, (255, 255, 255))
diff = ImageChops.difference(im, bg).convert("L").point(lambda v: 255 if v > 18 else 0)
x0, y0, x1, y1 = diff.getbbox()
w, h = x1 - x0, y1 - y0
# stesso rapporto del riquadro in pagina (55 x 36 mm), figura centrata
R = eval(sys.argv[3]) if len(sys.argv) > 3 else 55 / 35
pad = 0.03
W, H = w * (1 + 2 * pad), h * (1 + 2 * pad)
if W / H < R: W = H * R
else: H = W / R
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
box = [int(cx - W / 2), int(cy - H / 2), int(cx + W / 2), int(cy + H / 2)]
out = Image.new("RGB", (box[2] - box[0], box[3] - box[1]), (255, 255, 255))
out.paste(im.crop((max(box[0], 0), max(box[1], 0), min(box[2], im.width), min(box[3], im.height))), (max(-box[0], 0), max(-box[1], 0)))
out.thumbnail((1000, 1000), Image.LANCZOS)
out.save(dst, quality=86, optimize=True)
print(dst, out.size)
