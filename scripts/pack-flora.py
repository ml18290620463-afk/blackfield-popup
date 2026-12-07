"""Build the minitool flora payload: one alpha atlas webp + simplified contour data as a classic script."""
from pathlib import Path
import json, sys
from PIL import Image
import numpy as np

r = Path(__file__).resolve().parents[1]
out = r / 'assets' / 'packed'
out.mkdir(parents=True, exist_ok=True)

CELL_W, CELL_H, PAD, COLS = 256, 341, 8, 8
INNER_W, INNER_H = CELL_W - 2 * PAD, CELL_H - 2 * PAD
SPECIES = 24
TOL = 2.4          # Douglas-Peucker tolerance in source pixels
MIN_AREA = 40.0    # source px^2: smaller contours are invisible at card scale

manifest = json.loads((r / 'assets' / 'flora' / 'manifest.json').read_text())

def dp(points, tol):
    """Iterative Douglas-Peucker on an open polyline."""
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1:
            continue
        ax, ay = points[a]; bx, by = points[b]
        dx, dy = bx - ax, by - ay
        n = (dx * dx + dy * dy) ** 0.5 or 1.0
        best, best_i = -1.0, -1
        for i in range(a + 1, b):
            px, py = points[i]
            d = abs((px - ax) * dy - (py - ay) * dx) / n
            if d > best:
                best, best_i = d, i
        if best > tol:
            keep[best_i] = True
            stack.append((a, best_i)); stack.append((best_i, b))
    return [p for p, k in zip(points, keep) if k]

def simplify_closed(ring, tol):
    """Split a closed ring at its two farthest points, simplify both arcs, rejoin."""
    if len(ring) < 8:
        return ring
    arr = np.array(ring, dtype=float)
    far = int(np.argmax(((arr - arr[0]) ** 2).sum(axis=1)))
    if far == 0 or far == len(ring) - 1:
        far = len(ring) // 2
    a = dp(ring[:far + 1], tol)
    b = dp(ring[far:] + [ring[0]], tol)
    return a[:-1] + b[:-1]

def area(ring):
    s = 0.0
    for i in range(len(ring)):
        x0, y0 = ring[i]; x1, y1 = ring[(i + 1) % len(ring)]
        s += x0 * y1 - x1 * y0
    return abs(s) / 2

atlas = Image.new('RGBA', (CELL_W * COLS, CELL_H * ((SPECIES * 2) // COLS)), (0, 0, 0, 0))
species = []
total_before = total_after = 0
for rec in manifest:
    sid = rec['id']
    rects = []
    for side, name in enumerate(('black', 'color')):
        idx = (sid - 1) * 2 + side
        im = Image.open(r / 'assets' / 'flora' / f'{name}_{sid:02d}.webp').convert('RGBA')
        im.thumbnail((INNER_W, INNER_H), Image.Resampling.LANCZOS)
        cx, cy = (idx % COLS) * CELL_W, (idx // COLS) * CELL_H
        x, y = cx + PAD + (INNER_W - im.width) // 2, cy + PAD + (INNER_H - im.height) // 2
        atlas.paste(im, (x, y))
        rects.append([x, y, im.width, im.height])
    contours = []
    for ring in rec['contours']:
        total_before += len(ring)
        if area(ring) < MIN_AREA:
            continue
        s = simplify_closed(ring, TOL)
        if len(s) < 3:
            continue
        contours.append([[round(p[0], 1), round(p[1], 1)] for p in s])
        total_after += len(s)
    species.append({'id': sid, 'w': rec['width'], 'h': rec['height'], 'r': rects, 'c': contours})

atlas.save(out / 'flora-atlas.webp', 'WEBP', quality=80, alpha_quality=100, method=4)
data = {'v': 1, 'aw': atlas.width, 'ah': atlas.height, 's': species}
js = 'window.__BF_ASSETS=window.__BF_ASSETS||{};window.__BF_ASSETS.flora=' + json.dumps(data, separators=(',', ':')) + ';\n'
(out / 'flora-data.js').write_text(js)

# The hero's unlit artwork: re-encode the supplied base colour as webp (no visible loss at card scale).
hero = Image.open(out / 'hero-basecolor.jpg').convert('RGB')
hero.save(out / 'hero-basecolor.webp', 'WEBP', quality=84, method=4)
print('atlas', atlas.size, (out / 'flora-atlas.webp').stat().st_size, 'bytes')
print('contour points', total_before, '->', total_after)
print('flora-data.js', (out / 'flora-data.js').stat().st_size, 'bytes')
print('hero-basecolor.webp', (out / 'hero-basecolor.webp').stat().st_size, 'bytes')