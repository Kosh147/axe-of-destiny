"""Turn paintings into pen drawings of the same series: python3 engrave.py <folder of scans> <output folder> [names]

The tones of a painting become hatching, its edges pen lines; the paper, washes and ragged margin are those of style.py."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

W, H, K = 1120, 560, 2  # drawn at twice the size, then reduced
MADDER, WOAD, OCHRE, MOSS, SMOKE = (176, 58, 36), (74, 112, 138), (214, 158, 62), (112, 128, 70), (120, 104, 92)
# name: (scan, crop left, top, width in fractions, washes (colour, x, y, rx, ry, strength))
S = {
    'bogatyrs': ('bogatyrs', .0, .0, .86, [(WOAD, .5, .0, .9, .4, .5), (MADDER, .5, .45, .5, .4, .4), (MOSS, .5, 1, .9, .4, .5)]),
    'field': ('igor', .0, .3, .72, [(SMOKE, .3, .1, .7, .5, .45), (OCHRE, .8, .1, .4, .3, .5), (MADDER, .4, .8, .6, .4, .4)]),
    'eagles': ('igor', .4, .0, .6, [(WOAD, .3, .1, .8, .5, .5), (OCHRE, .7, .3, .25, .25, .6), (MADDER, .8, .75, .35, .35, .45), (MOSS, .3, .95, .7, .4, .4)]),
    'gamayun': ('gamayun', .0, .1, 1, [(OCHRE, .5, .3, .8, .6, .65), (WOAD, .45, .75, .35, .5, .5), (MADDER, .85, .8, .4, .5, .4)]),
    'zmey': ('zmey', .04, .3, .96, [(MADDER, .6, .15, .6, .35, .4), (OCHRE, .75, .75, .5, .5, .5), (WOAD, .1, .7, .4, .5, .4)]),
    'wave': ('wave', .0, .3, .9, [(OCHRE, .55, .1, .6, .4, .65), (MADDER, .1, .15, .5, .4, .4), (WOAD, .5, .85, .9, .5, .6)]),
    'princesses': ('princesses', .02, .08, .96, [(OCHRE, .3, .4, .4, .6, .5), (MADDER, .45, .05, .7, .35, .5), (SMOKE, .8, .7, .5, .6, .45)]),
    'carpet': ('carpet', .1, .0, .84, [(OCHRE, .6, .1, .7, .5, .55), (MADDER, .5, .5, .35, .25, .45), (WOAD, .4, .95, .9, .4, .5)]),
    'departure': ('departure', .0, .22, 1, [(OCHRE, .7, .2, .6, .4, .5), (MOSS, .4, .8, .9, .5, .5), (WOAD, .4, .0, .6, .3, .4)]),
    'abbey': ('abbey', .1, .3, .75, [(SMOKE, .4, .1, .8, .5, .5), (OCHRE, .85, .45, .4, .35, .55), (WOAD, .3, .9, .8, .4, .4)]),
    'desolation': ('desolation', .0, .06, 1, [(WOAD, .5, .8, .8, .5, .5), (OCHRE, .5, .1, .7, .4, .45), (MOSS, .1, .8, .4, .5, .4)]),
    'bard': ('bard', .0, .12, 1, [(WOAD, .4, .05, .8, .5, .5), (MOSS, .8, .8, .5, .6, .5), (MADDER, .68, .35, .12, .16, .6)]),
    'pandemonium': ('pandemonium', .06, .24, .94, [(MADDER, .5, .8, .9, .45, .65), (OCHRE, .5, .35, .6, .3, .5), (SMOKE, .4, .0, .9, .3, .4)]),
    'vesuvius': ('vesuvius', .0, .12, 1, [(MADDER, .5, .3, .5, .6, .65), (OCHRE, .5, .3, .2, .4, .7), (SMOKE, .5, .95, .9, .3, .4)]),
    'riders': ('riders', .02, .16, .96, [(OCHRE, .5, .4, .6, .5, .5), (WOAD, .4, .05, .8, .3, .5), (MADDER, .42, .55, .2, .3, .5)]),
    'avalon': ('avalon', .12, .02, .76, [(OCHRE, .5, .2, .4, .4, .55), (MADDER, .55, .65, .3, .3, .5), (MOSS, .5, .95, .9, .3, .5)]),
    'tantallon': ('tantallon', .0, .2, 1, [(WOAD, .5, .85, .9, .4, .55), (MADDER, .4, .3, .4, .4, .45), (OCHRE, .75, .1, .5, .4, .45)]),
    'excalibur': ('excalibur', .0, .2, 1, [(WOAD, .5, .7, .9, .5, .5), (OCHRE, .2, .3, .4, .5, .5), (MADDER, .65, .45, .2, .25, .45)]),
    'stonehenge': ('stonehenge', .06, .3, .88, [(WOAD, .5, .1, .9, .5, .55), (OCHRE, .5, .75, .8, .4, .5), (MOSS, .5, 1, .9, .3, .4)]),
    'lastbard': ('lastbard', .1, .28, .88, [(OCHRE, .2, .2, .5, .5, .55), (MOSS, .5, .6, .6, .4, .45), (SMOKE, .9, .7, .5, .7, .45)]),
    # Dens (0.50)
    'den': ('courbet', .0, .4, 1, [(OCHRE, .7, .5, .5, .5, .5), (MOSS, .05, .6, .25, .4, .5)]),
    'spring': ('momper', .25, .12, .75, [(WOAD, .55, .5, .35, .6, .5), (OCHRE, .3, .3, .5, .5, .5), (MOSS, .2, .9, .6, .3, .45)]),
    'captive': ('wolf', .0, .12, 1, [(OCHRE, .4, .35, .5, .5, .55), (WOAD, .4, .05, .4, .3, .5), (SMOKE, .85, .7, .4, .6, .5)]),
    # Ladies (0.48)
    'accolade': ('accolade', .0, .228, 1, [(MADDER, .62, .75, .3, .5, .6), (OCHRE, .3, .3, .35, .6, .5), (MOSS, .8, .2, .5, .6, .45)]),
    'standard': ('standard', .0, .135, 1, [(OCHRE, .6, .85, .45, .45, .7), (WOAD, .3, .05, .9, .5, .45), (SMOKE, .05, .7, .4, .5, .35)]),
    'godspeed': ('godspeed', .0, .235, 1, [(MADDER, .82, .75, .3, .5, .6), (OCHRE, .35, .5, .35, .6, .55), (SMOKE, .6, .0, .7, .4, .4)]),
    'shadow': ('shadow', .0, .19, 1, [(WOAD, .3, .0, .6, .6, .55), (OCHRE, .75, .5, .5, .7, .5), (MADDER, .34, .5, .18, .5, .5)]),
    'maying': ('maying', .0, .34, 1, [(MOSS, .4, .2, .9, .6, .5), (MADDER, .8, .75, .25, .4, .45), (OCHRE, .58, .45, .2, .6, .5)]),
    'crystal': ('crystal', .0, .045, 1, [(MADDER, .58, .75, .3, .6, .65), (WOAD, .1, .4, .3, .7, .5), (OCHRE, .6, .1, .6, .4, .45)]),
    'harper': ('endsong', .06, .2, .9, [(MADDER, .3, .55, .3, .6, .55), (OCHRE, .62, .5, .3, .6, .5), (MOSS, .8, .1, .6, .5, .45)]),
    'loom': ('loom', .0, .03, 1, [(MADDER, .25, .75, .35, .6, .6), (WOAD, .6, .3, .4, .4, .5), (OCHRE, .85, .7, .3, .4, .55)]),
    'boat': ('shalott', .04, .2, .92, [(WOAD, .5, .95, .9, .4, .55), (MOSS, .5, .1, .9, .4, .5), (MADDER, .38, .78, .3, .16, .6)]),
    'snowmaid': ('snow', .1, .335, .72, [(WOAD, .5, .1, .9, .6, .6), (OCHRE, .42, .5, .15, .5, .5), (SMOKE, .8, .9, .5, .3, .3)]),
    'pool': ('alyona', .06, .385, .9, [(MOSS, .4, .3, .9, .6, .55), (WOAD, .5, .95, .8, .3, .5), (MADDER, .5, .45, .15, .25, .45)]),
    'swan': ('swan', .0, .09, 1, [(WOAD, .5, .5, .9, .8, .5), (MADDER, .05, .1, .4, .35, .55), (OCHRE, .48, .25, .2, .4, .55)]),
}


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(seed, scale, blur=0, w=W, h=H):
    r = np.random.default_rng(seed).random((max(2, h // scale), max(2, w // scale)))
    im = Image.fromarray((r * 255).astype('uint8')).resize((w, h), Image.BICUBIC)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)) if blur else im) / 255.


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255.


def engrave(im, seed):
    w, h = W * K, H * K
    g = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float) / 255
    # Even out the light, so that dark paintings keep their figures.
    mean = blur(g, 90)
    dev = np.sqrt(np.maximum(blur((g - mean) ** 2, 90), 1e-4)) + .05
    tone = np.clip(.52 + (g - mean) / dev * .2 + (mean - .5) * .25, 0, 1)
    dark = 1 - blur(tone, 1.6)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    wob = (noise(seed + 3, 60, 14, w, h) - .5) * 26
    ink = np.zeros((h, w))
    for angle, period, start in ((14, 9, .3), (-38, 9.5, .55), (68, 10, .74)):
        a = np.radians(angle)
        wave = .5 + .5 * np.cos((x * np.sin(a) + y * np.cos(a) + wob) * 2 * np.pi / period)
        width = np.clip((dark - start) / (1 - start), 0, 1) ** .8 * .72
        ink = np.maximum(ink, smooth(1 - width - .12, 1 - width + .12, wave) * smooth(0, .06, width))
    # The outlines: where it is darker than its surroundings.
    line = blur(tone, 5) - blur(tone, 1.8)
    ink = np.maximum(ink, smooth(.022, .06, line))
    return np.asarray(Image.fromarray((ink * 255).astype('uint8')).resize((W, H), Image.LANCZOS)) / 255.


yy, xx = np.mgrid[0:H, 0:W]
X, Y = xx / W, yy / H
src, out = Path(sys.argv[1]), Path(sys.argv[2])
for name, (scan, l, t, w, wash) in S.items():
    if len(sys.argv) > 3 and name not in sys.argv[3:]:
        continue
    im = Image.open(src / f'{scan}.jpg').convert('L')
    cw = w * im.width
    ch = cw * H / W
    top = min(t * im.height, im.height - ch)
    seed = sum(map(ord, name))
    ink = engrave(im.crop((round(l * im.width), round(top), round(l * im.width + cw), round(top + ch))), seed)
    ink = np.clip(ink * np.clip((.36 / ink.mean()) ** .5, .7, 1.15), 0, 1) * (.9 + .1 * noise(5, 2))
    paper = np.array([240, 225, 190.]) * (1 - .07 * noise(seed, 60, 8)[..., None] - .05 * noise(7, 2)[..., None])
    n, col = noise(seed + 1, 70, 10), paper / 255
    for c, x, y, rx, ry, s in wash:
        d = np.hypot((X - x) / rx, (Y - y) / ry) + (n - .5) * .34
        a = (1 - smooth(.35, 1.05, d)) * s * (.86 + .14 * noise(9, 3))
        col = col * (1 - a[..., None] * (1 - np.array(c) / 255.))
    e = np.minimum(np.minimum(X, 1 - X) * W, np.minimum(Y, 1 - Y) * H)
    rag = smooth(6, 22, e + (noise(seed + 2, 14, 2) - .5) * 22)[..., None]
    col = col * rag + paper / 255 * (1 - rag)
    k = ink[..., None] * rag * .93
    pic = (col * (1 - k) + np.array([44, 28, 17]) / 255 * k) * (1 - .16 * (1 - smooth(0, 90, e)))[..., None]
    Image.fromarray((np.clip(pic, 0, 1) * 255).astype('uint8')).save(out / f'{name}.webp', quality=80, method=6)
