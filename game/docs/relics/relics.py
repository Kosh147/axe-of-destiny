"""Cut museum pieces out of their backdrop and draw them with pen and wash: python3 relics.py <photos> <output> [names]

Needs numpy, pillow and opencv. The photos are <Cleveland id>.jpg, all CC0 (see README.md)."""
import sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

SIZE, K = 400, 2
# name: (Cleveland id, turn in degrees, crop (left, top, right, bottom) in fractions)
R = {
    'axe': (95901, 35, None), 'seax': (108744, 35, None), 'helm': (680766, 0, None), 'mail': (95865, 0, None),
    'eagle': (99389, 0, None), 'disc': (165167, 0, None), 'bow': (165318, 30, None), 'buckle': (161779, 0, None),
    'cup': (127716, 0, None), 'hand': (112316, 0, None), 'purse': (113439, 0, None), 'book': (112319, 0, None),
    'horn': (154258, 0, None), 'ram': (139702, 0, None), 'lion': (146722, 0, None), 'bowl': (171075, 0, None),
    'dragon': (148289, 0, None), 'master': (136839, 0, None), 'face': (133163, 0, None), 'horse': (144625, 0, None),
    'ringmoney': (144316, 0, None), 'coin': (144339, 0, (.5, 0, 1, 1)), 'armring': (112276, 0, None), 'casket': (160939, 0, None),
}


# How smooth a shadow is (0: none to take away).
SOFT = {'helm': 0, 'bowl': 0, 'horn': 3, 'ram': 0, 'ringmoney': 0, 'eagle': 14, 'coin': 14, 'lion': 9, 'horse': 9, 'armring': 9, 'purse': 9, 'buckle': 9, 'dragon': 8}


def cutout(im, soft):
    """A mask of the piece: what differs from a smooth backdrop, tidied by GrabCut."""
    h, w = im.shape[:2]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = x / w - .5, y / h - .5
    A = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y, x ** 3, y ** 3, x * x * y, x * y * y], -1).reshape(-1, 10)
    L = lab.reshape(-1, 3)
    edge = (np.maximum(abs(x), abs(y)) > .44).ravel()
    use = edge.copy()
    for _ in range(5):
        c, *_r = np.linalg.lstsq(A[use], L[use], rcond=None)
        d = np.linalg.norm((L - A @ c) * (.7, 1.3, 1.3), axis=1)
        use = (d < 9) & (edge | (d < 7))
    d = cv2.GaussianBlur(d.reshape(h, w), (0, 0), 1.5)
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    m[d > 14] = cv2.GC_PR_FGD
    m[cv2.erode((d > 30).astype(np.uint8), np.ones((5, 5))) > 0] = cv2.GC_FGD
    m[d < 5] = cv2.GC_BGD
    b = max(2, w // 100)
    m[:b] = m[-b:] = cv2.GC_BGD
    m[:, :b] = m[:, -b:] = cv2.GC_BGD
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    f = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8)
    f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((5, 5)))
    # Shadows: smooth, of the backdrop's colour, and reached from outside.
    back = (A @ c).reshape(h, w, 3)
    hue = np.linalg.norm(cv2.GaussianBlur(lab - back, (0, 0), 1)[..., 1:], axis=2)
    light = lab[..., 0]
    mean = cv2.blur(light, (5, 5))
    rough = np.sqrt(np.maximum(cv2.blur(light ** 2, (5, 5)) - mean ** 2, 0))
    shade = ((hue < 7) & (rough < soft)) | (f == 0)
    n, lab2, st, _c = cv2.connectedComponentsWithStats(shade.astype(np.uint8))
    out = np.isin(lab2, [i for i in range(1, n) if (f[lab2 == i] == 0).sum() > 30])
    f[out] = 0
    f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5, 5) if soft > 12 else (3, 3)))
    f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((3, 3)))
    n, lab2, st, _c = cv2.connectedComponentsWithStats(f)
    if n > 1:
        big = st[1:, 4].max()
        f = np.isin(lab2, [i for i in range(1, n) if st[i, 4] > big * .03]).astype(np.uint8)
    # Small holes are only shine.
    n, lab2, st, _c = cv2.connectedComponentsWithStats(1 - f)
    for i in range(1, n):
        if st[i, 4] < h * w * .0015: f[lab2 == i] = 1
    return f


def draw(im, f, seed):
    n = SIZE * K
    ys, xs = np.where(f)
    im, f = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1], f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = n * .93 / max(im.shape[:2])
    im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    f = cv2.GaussianBlur(cv2.resize(f.astype(np.float32), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 2)
    h, w = f.shape
    H, W = h + 40, w + 40
    col, a = np.full((H, W, 3), 128, np.float32), np.zeros((H, W), np.float32)
    col[20:20 + h, 20:20 + w], a[20:20 + h, 20:20 + w] = im, np.clip((f - .35) / .3, 0, 1)
    solid = a > .5
    g = cv2.cvtColor(col.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    lo, hi = np.percentile(g[solid], (2, 98))
    t = np.clip((g - lo) / (hi - lo + .05), 0, 1)
    t = cv2.createCLAHE(2.2, (6, 6)).apply((t * 255).astype(np.uint8)).astype(np.float32) / 255
    t = .2 + .8 * t
    # Flat washes of its own colours, warmed and a little richer.
    flat = cv2.bilateralFilter(col.astype(np.uint8), 0, 28, 9)
    hsv = cv2.cvtColor(flat, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.5 + 12, 0, 215)
    hsv[..., 2] = np.clip(np.round((90 + t * 175) / 26) * 26, 0, 250)
    wash = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    paper = np.array([178, 214, 236], np.float32)
    out = wash * .74 + paper * .26
    # Hatching that bends with the light, crossed where it is dark.
    s = cv2.GaussianBlur(t, (0, 0), 5)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    wob = cv2.GaussianBlur(np.random.default_rng(seed).random((H, W)).astype(np.float32), (0, 0), 24)
    wob = (wob - .5) * 260
    h1 = .5 + .5 * np.sin((xx * .6 + yy + s * 22 + wob) * 2 * np.pi / 8)
    h2 = .5 + .5 * np.sin((xx - yy * .6 + s * 22 - wob) * 2 * np.pi / 8)
    dark = 1 - t
    ink = np.clip((dark * 1.25 - .42 - h1 * .55) * 5, 0, 1) * .62
    ink = np.maximum(ink, np.clip((dark * 1.25 - .68 - h2 * .5) * 5, 0, 1) * .7)
    # Pen lines: the edges inside, and a firm outline.
    dog = cv2.GaussianBlur(t, (0, 0), 1.4) - cv2.GaussianBlur(t, (0, 0), 3.4)
    ink = np.maximum(ink, np.clip(-dog * 13 - .25, 0, 1) * .9)
    rim = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    inner = cv2.erode(a, np.ones((3, 3)))
    line = np.clip(rim - inner, 0, 1)
    ink = np.maximum(ink * a, line)
    INK = np.array([14, 24, 38], np.float32)
    out = out * (1 - ink[..., None]) + INK * ink[..., None]
    al = np.maximum(a, rim)
    sq = np.zeros((n, n, 4), np.float32)
    H2, W2 = min(H, n), min(W, n)
    sq[(n - H2) // 2:(n - H2) // 2 + H2, (n - W2) // 2:(n - W2) // 2 + W2] = np.dstack([out, al * 255])[(H - H2) // 2:(H - H2) // 2 + H2, (W - W2) // 2:(W - W2) // 2 + W2]
    sq[..., :3] *= sq[..., 3:] / 255
    sm = cv2.resize(sq, (SIZE, SIZE), interpolation=cv2.INTER_AREA)
    sm[..., :3] /= np.maximum(sm[..., 3:] / 255, 1e-3)
    return Image.fromarray(np.clip(sm, 0, 255).astype(np.uint8)[..., [2, 1, 0, 3]], 'RGBA')


if __name__ == '__main__':
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    for n, (i, turn, crop) in R.items():
        if len(sys.argv) > 3 and n not in sys.argv[3:]: continue
        im = cv2.imread(str(src / f'{i}.jpg'))
        h, w = im.shape[:2]
        if crop: im = im[int(crop[1] * h):int(crop[3] * h), int(crop[0] * w):int(crop[2] * w)].copy()
        k = min(1, 360 / max(im.shape[:2]))
        small = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        f = cv2.resize(cutout(small, SOFT.get(n, 5)).astype(np.float32), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC)
        f = cv2.GaussianBlur(f, (0, 0), 2)
        if turn:
            d = int(np.hypot(w, h)) + 4
            M = cv2.getRotationMatrix2D((w / 2, h / 2), -turn, 1)
            M[:, 2] += (d - w) / 2, (d - h) / 2
            im, f = cv2.warpAffine(im, M, (d, d), borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(f, M, (d, d))
        draw(im, (f > .5).astype(np.uint8), i).save(dst / f'{n}.webp', quality=82, method=6)
