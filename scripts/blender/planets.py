"""Surface maps of the planets (equirectangular), computed with numpy: no downloaded pictures.
Run: blender -b --factory-startup -P scripts/blender/planets.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from kit import TEX

W, H = 1024, 512
lon, lat = np.meshgrid((np.arange(W) + 0.5) / W * 2 * np.pi - np.pi, np.pi / 2 - (np.arange(H) + 0.5) / H * np.pi)
P = np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1)


def noise3(p, seed):
    """Value noise on the sphere, so the map has no seam."""
    i = np.floor(p).astype(np.int64)
    f = p - i
    f = f * f * (3 - 2 * f)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                n = (i[..., 0] + dx) * 374761393 + (i[..., 1] + dy) * 668265263 + (i[..., 2] + dz) * 1274126177 + seed * 1911520717
                n = (n ^ (n >> 13)) * 1274126177 & 0x7FFFFFFF
                n = (n ^ (n >> 16)) & 0xFFFF
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                out = out + w * n / 65535
    return out


def fbm(scale, seed, oct=6, p=None):
    p = P if p is None else p
    a, s, t = 0.5, 0, 0
    for k in range(oct):
        s = s + a * noise3(p * scale * 2 ** k + 100, seed + k)
        t += a
        a *= 0.5
    return s / t


def col(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])


def ramp(x, stops):
    xs = [s[0] for s in stops]
    cs = np.array([col(s[1]) for s in stops])
    return np.stack([np.interp(x, xs, cs[:, k]) for k in range(3)], -1)


def craters(img, n, seed, rmax=0.14):
    g = np.random.default_rng(seed)
    for _ in range(n):
        c = g.normal(size=3)
        c /= np.linalg.norm(c)
        r = 0.012 + rmax * g.random() ** 5
        # only the rows the crater reaches
        mid = np.arcsin(c[2])
        a = max(0, int((np.pi / 2 - mid - 1.6 * r) / np.pi * H))
        b = min(H, int((np.pi / 2 - mid + 1.6 * r) / np.pi * H) + 2)
        d = np.arccos(np.clip(P[a:b] @ c, -1, 1)) / r
        img[a:b] += (-0.10 * np.exp(-(d / 0.7) ** 4) + 0.14 * np.exp(-((d - 1) / 0.14) ** 2))[..., None] * 0.8
    return img


def save(name, img):
    im = bpy.data.images.new(name, W, H)
    a = np.ones((H, W, 4), np.float32)
    a[..., :3] = np.clip(img, 0, 1)
    im.pixels.foreach_set(a[::-1].ravel())
    im.file_format = 'WEBP'
    im.filepath_raw = os.path.join(TEX, name + '.webp')
    im.save(quality=82)


# rough outlines of the continents, (longitude, latitude)
LAND = [
    [(-17, 15), (-16, 21), (-10, 30), (-6, 35), (10, 37), (11, 33), (20, 31), (32, 31), (35, 25), (43, 12), (51, 12), (47, 4), (40, -4), (40, -15), (35, -22), (31, -29), (26, -34), (18, -34), (12, -17), (13, -6), (9, 1), (9, 4), (4, 6), (-8, 4), (-13, 9)],
    [(-9, 37), (-9, 43), (-1, 44), (-4, 48), (3, 51), (8, 54), (8, 57), (12, 55), (20, 55), (24, 59), (30, 60), (22, 63), (25, 66), (17, 61), (17, 57), (12, 56), (6, 58), (5, 62), (14, 68), (25, 71), (40, 67), (44, 68), (60, 69), (70, 73), (80, 73), (104, 77), (115, 74), (140, 73), (160, 70), (180, 69), (178, 63), (163, 60), (162, 56), (157, 51), (156, 58), (143, 59), (135, 55), (141, 52), (138, 46), (130, 42), (129, 35), (126, 35), (125, 39), (118, 39), (122, 37), (122, 30), (116, 23), (108, 21), (109, 12), (105, 9), (101, 13), (104, 2), (100, 6), (98, 15), (94, 17), (90, 22), (86, 20), (80, 15), (80, 10), (77, 8), (73, 17), (72, 21), (67, 25), (57, 26), (50, 30), (48, 30), (52, 24), (56, 25), (59, 22), (55, 17), (44, 13), (39, 21), (35, 28), (35, 33), (36, 36), (27, 37), (27, 41), (35, 42), (41, 41), (38, 46), (31, 46), (28, 42), (24, 40), (23, 37), (19, 42), (13, 45), (18, 40), (16, 38), (12, 42), (9, 44), (3, 43), (-1, 37), (-6, 36)],
    [(-168, 66), (-156, 71), (-130, 70), (-115, 68), (-95, 68), (-82, 68), (-86, 64), (-94, 59), (-82, 55), (-79, 52), (-78, 58), (-77, 62), (-66, 59), (-56, 52), (-66, 50), (-65, 45), (-70, 43), (-75, 38), (-81, 31), (-80, 25), (-84, 30), (-90, 29), (-97, 27), (-97, 22), (-91, 18), (-87, 21), (-88, 16), (-83, 14), (-83, 9), (-77, 8), (-85, 10), (-94, 16), (-105, 20), (-110, 24), (-114, 31), (-110, 23), (-117, 33), (-124, 40), (-124, 48), (-133, 56), (-150, 60), (-163, 55), (-158, 59), (-166, 62)],
    [(-77, 8), (-72, 12), (-62, 10), (-51, 4), (-44, -2), (-35, -6), (-39, -15), (-41, -22), (-48, -27), (-57, -36), (-65, -42), (-68, -50), (-69, -55), (-74, -50), (-73, -38), (-70, -20), (-76, -14), (-81, -5), (-80, 1)],
    [(114, -22), (122, -18), (130, -12), (136, -12), (140, -17), (142, -11), (146, -19), (153, -27), (150, -37), (141, -38), (131, -32), (116, -35)],
    [(-55, 60), (-43, 60), (-22, 70), (-18, 80), (-35, 83), (-60, 82), (-70, 77), (-54, 70)],
    [(44, -25), (47, -25), (50, -15), (49, -12), (44, -17)],
    [(-5, 50), (1, 51), (0, 54), (-3, 58), (-6, 57), (-3, 54)],
    [(130, 31), (136, 34), (140, 35), (142, 40), (145, 44), (141, 45), (140, 38), (132, 35)],
    [(95, 5), (104, -2), (106, -6), (101, -2)], [(109, 1), (117, 7), (118, 1), (115, -4), (110, -2)],
    [(131, -1), (141, -3), (150, -10), (138, -8)], [(172, -35), (178, -38), (173, -42), (167, -46), (173, -41)],
]


WX, WY = np.degrees(lon) + 5 * (fbm(9, 3) - 0.5), np.degrees(lat) + 5 * (fbm(9, 7) - 0.5)


def inside(poly):
    x, y = WX, WY
    r = np.zeros_like(x, bool)
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if y1 == y2:
            continue
        r ^= ((y1 > y) != (y2 > y)) & (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1)
    return r


land = np.zeros((H, W), bool)
for p in LAND:
    land |= inside(p)
la = np.abs(np.degrees(lat))
wet = fbm(5, 21) + 0.25 * np.exp(-((la - 0) / 13) ** 2) - 0.32 * np.exp(-((la - 24) / 10) ** 2) + 0.1 * np.exp(-((la - 50) / 14) ** 2)
earth = ramp(fbm(3, 5), [(0.3, '#0B2F5E'), (0.7, '#17528F')])
earth[land] = ramp(wet, [(0.22, '#C9A66B'), (0.42, '#A9935A'), (0.52, '#5C7F3A'), (0.75, '#2C5A2B')])[land]
ice = np.degrees(lat) < -70 + 5 * (fbm(6, 9) - 0.5)
ice |= land & (np.degrees(lat) > 72) | ((np.degrees(lat) > 60) & (lon > np.radians(-60)) & (lon < np.radians(-18)) & land) | (np.degrees(lat) > 82)
earth[ice] = col('#EEF4FA')
swirl = P + 0.35 * np.stack([fbm(3, 31), fbm(3, 32), fbm(3, 33)], -1)
cl = np.clip((fbm(3.2, 41, 7, swirl * [1, 1, 1.9]) - 0.53) * 5.5, 0, 0.82)[..., None]
save('earth', earth * (1 - cl) + cl * 0.97)

m = ramp(fbm(2.2, 51, 7), [(0.34, '#6F6C6A'), (0.5, '#A29F9B'), (0.7, '#CFCBC5')])
save('moon', craters(m, 700, 1))
m = ramp(fbm(3, 61, 7), [(0.3, '#6E6259'), (0.55, '#9C8D80'), (0.75, '#C4B5A5')])
save('mercury', craters(m, 900, 2, 0.1))
save('venus', ramp(fbm(2, 71, 6, swirl * [1, 1, 2.6]), [(0.3, '#B98343'), (0.5, '#E0B873'), (0.7, '#F6E3B4')]))
m = ramp(fbm(2.4, 81, 7), [(0.32, '#6B2F1C'), (0.48, '#B5532B'), (0.68, '#E19A63')])
cap = np.abs(np.degrees(lat)) > 79 + 8 * (fbm(7, 83) - 0.5)
m[cap] = col('#F4ECE6')
save('mars', craters(m, 160, 3, 0.07))


def bands(stops, warp, seed, freq):
    s = np.sin(lat) + warp * (fbm(4, seed, 6, P * [1, 1, 3.5]) - 0.5)
    v = 0.5 + 0.5 * np.sin(s * freq + 2.2 * np.sin(s * freq * 0.43 + 1))
    return ramp(0.8 * v + 0.2 * fbm(8, seed + 9, 5, P * [1, 1, 5]), stops)


m = bands([(0.1, '#9A5F3C'), (0.35, '#C99768'), (0.6, '#E8D3B0'), (0.9, '#F5EBDA')], 0.10, 91, 17)
d = np.hypot((np.degrees(lon) - 20) / 13, (np.degrees(lat) + 22) / 7)
k = np.clip(1.25 - d, 0, 1)[..., None]
save('jupiter', m * (1 - k) + k * col('#B4502F'))
save('saturn', bands([(0.1, '#B99763'), (0.5, '#DFC48E'), (0.9, '#F2E3BD')], 0.03, 101, 15))
save('uranus', bands([(0.1, '#93CFD6'), (0.9, '#BCE8EA')], 0.02, 111, 6))
save('neptune', bands([(0.1, '#23479E'), (0.5, '#3565C8'), (0.9, '#7FA6EC')], 0.08, 121, 8))
g = fbm(16, 131, 5) * 0.6 + fbm(4, 141, 5) * 0.4
save('sun', ramp(g, [(0.3, '#E4660C'), (0.48, '#F9A01E'), (0.62, '#FFD35A'), (0.75, '#FFF1B8')]))
print('PLANETS DONE')
