"""Prepare the paintings of the opening film and the title screen: python3 grade.py <folder of scans> <output folder> [names]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

# name: (scan, width of the result, crop as left, top, right, bottom in fractions, brightness, saturation)
S = {
    'aurora': ('40', 1920, (0, 0, 1, 1), 1.12, 0.95),
    'pyre': ('39', 1500, (0.01, 0.01, 0.99, 0.99), 1.0, 0.9),
    'storm': ('43', 1920, (0.01, 0.01, 0.99, 0.99), 0.95, 0.85),
    'thor': ('45', 1700, (0.02, 0.01, 0.98, 0.99), 1.08, 0.9),
    'hunt': ('42', 2560, (0.005, 0.005, 0.995, 0.995), 1.15, 0.95),
    'helm': ('0', 1920, (0.01, 0.01, 0.99, 0.99), 0.82, 0.72),
    'valkyrie': ('50', 1700, (0.01, 0.01, 0.99, 0.99), 0.84, 0.85),
    'cape': ('10', 1920, (0.01, 0.01, 0.99, 0.99), 1.05, 0.9),
    # The Slavic tale
    'gamayun': ('gamayun', 1262, (0.02, 0.02, 0.98, 0.98), 0.86, 0.9),
    'igor': ('igor', 1920, (0.01, 0.01, 0.99, 0.99), 0.82, 0.85),
    'wave': ('wave', 1920, (0.01, 0.01, 0.99, 0.99), 0.86, 0.88),
    'zmey': ('zmey', 1500, (0.01, 0.01, 0.99, 0.985), 1.12, 0.95),
    'greywolf': ('greywolf', 1300, (0.02, 0.02, 0.98, 0.98), 1.12, 0.92),
    'bogatyrs': ('bogatyrs', 2200, (0.01, 0.01, 0.99, 0.985), 0.78, 0.85),
    'sirin': ('sirin', 1920, (0.015, 0.03, 0.985, 0.97), 0.95, 0.9),
    'carpet': ('carpet', 1920, (0.01, 0.01, 0.99, 0.99), 0.84, 0.88),
    # The Tale of Arna
    'sierra': ('sierra', 1920, (0.005, 0.005, 0.995, 0.995), 0.95, 0.92),
    'desolation': ('desolation', 1920, (0.01, 0.01, 0.99, 0.99), 0.92, 0.85),
    'rockies': ('rockies', 1920, (0.005, 0.005, 0.995, 0.995), 0.95, 0.9),
    'vesuvius': ('vesuvius', 1680, (0.01, 0.01, 0.99, 0.99), 0.95, 0.95),
    'pandemonium': ('pandemonium', 1920, (0.02, 0.02, 0.98, 0.98), 1.12, 0.92),
    'departure': ('departure', 1920, (0.01, 0.01, 0.99, 0.99), 0.84, 0.85),
    'bard': ('bard', 1400, (0.01, 0.01, 0.99, 0.99), 1.0, 0.92),
    'goblet': ('goblet', 1400, (0.02, 0.02, 0.98, 0.98), 0.95, 0.9),
    # The Matter of Britain
    'highlands': ('highlands', 1920, (0.005, 0.01, 0.995, 0.99), 0.88, 0.88),
    'avalon': ('avalon', 1920, (0.005, 0.01, 0.995, 0.99), 1.08, 0.92),
    'tantallon': ('tantallon', 1600, (0.01, 0.01, 0.99, 0.99), 0.88, 0.88),
    'stonehenge': ('stonehenge', 1800, (0.035, 0.05, 0.965, 0.95), 0.82, 1.0),
    'riders': ('riders', 2200, (0.01, 0.015, 0.99, 0.985), 0.9, 0.9),
    'lastbard': ('lastbard', 1920, (0.005, 0.005, 0.995, 0.995), 0.98, 0.9),
    'excalibur': ('excalibur', 1800, (0.01, 0.01, 0.99, 0.99), 0.92, 1.0),
    'monarch': ('monarch', 1500, (0.02, 0.02, 0.98, 0.98), 0.92, 0.9),
}
# The naked figures of the Wild Hunt are lost in cloud and shadow, so that the title screen suits everyone.
# Points of a stroke and its radius, in fractions of the finished picture; then how much light is left,
# or None to cover the figure with the clouds around it.
VEIL = {'hunt': [
    ([(0.768, 0.548), (0.787, 0.575), (0.80, 0.61), (0.835, 0.665), (0.876, 0.70)], 0.026, None),
    ([(0.752, 0.515), (0.79, 0.545)], 0.016, 0.25),
    ([(0.84, 0.645), (0.875, 0.665)], 0.022, None),
    ([(0.480, 0.405), (0.502, 0.415)], 0.019, 0.22),
    ([(0.652, 0.425), (0.670, 0.455)], 0.022, 0.22),
    ([(0.812, 0.55), (0.830, 0.50), (0.855, 0.50), (0.848, 0.55)], 0.026, 0.2),
]}


def spread(x, r):
    """A soft blur, by shrinking and enlarging again."""
    h, w, n = x.shape
    small = (max(2, round(w / r)), max(2, round(h / r)))
    return np.stack([np.asarray(Image.fromarray(x[..., i]).resize(small, Image.BOX).resize((w, h), Image.BILINEAR)) for i in range(n)], -1)


def veil(a, strokes):
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for pts, r, light in strokes:
        d = np.full((h, w), 1e9, np.float32)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            ax, ay, bx, by = x0 * w, y0 * h, x1 * w, y1 * h
            t = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
            d = np.minimum(d, np.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
        k = np.clip(1.6 - d / (r * w) * 1.1, 0, 1)
        m = (k * k * (3 - 2 * k))[..., None].astype(np.float32)
        if light is not None:
            a = a * (1 - m * (1 - light))
            continue
        out = (d > r * w * 1.45)[..., None].astype(np.float32)
        num, den = 0, 1e-6
        for size, weight in ((0.012, 1), (0.025, 0.1), (0.05, 0.01), (0.1, 0.001)):
            num, den = num + weight * spread(a * out, w * size), den + weight * spread(out, w * size)
        grain = np.random.default_rng(7).normal(0, 0.09, (h // 3 + 1, w // 3 + 1)).astype(np.float32)
        grain = np.asarray(Image.fromarray(grain).resize((w, h), Image.BICUBIC))[..., None]
        around = spread(np.clip(num / den, 0, 1), w * 0.008)
        a = a * (1 - m) + around * (1 + grain) * m
    return a


SHADOW, LIGHT = np.array([0.93, 0.98, 1.10]), np.array([1.05, 1.0, 0.90])  # cool shadows, warm lights

for name, (scan, width, (l, t, r, b), bright, sat) in S.items():
    if len(sys.argv) > 3 and name not in sys.argv[3:]:
        continue
    im = Image.open(Path(sys.argv[1]) / f'{scan}.jpg').convert('RGB')
    im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    if name in ('pyre', 'zmey'):  # a small scan, enlarged
        im = im.filter(ImageFilter.UnsharpMask(1.6, 60, 2))
    a = np.asarray(im).astype(np.float32) / 255
    grey = (a @ np.array([0.3, 0.59, 0.11], np.float32))[..., None]
    a = (grey + (a - grey) * sat) * bright
    tone = np.clip(grey, 0, 1)
    a = a * (SHADOW * (1 - tone) + LIGHT * tone)
    if name in VEIL:
        a = veil(a.astype(np.float32), VEIL[name])
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(Path(sys.argv[2]) / f'{name}.webp', quality=80, method=6)
