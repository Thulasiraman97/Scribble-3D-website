# python tools/trim.py   Trims the cut-out flowers to their edges.
from PIL import Image
for n in ('bougainvillea', 'blossom', 'blue', 'maple'):
    p = f'public/inside/{n}.webp'; im = Image.open(p).convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
    s = int(max(b[2] - b[0], b[3] - b[1]) * 1.06); cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
    im.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)).resize((512, 512), Image.LANCZOS).save(p, quality=90); print(n, b)
