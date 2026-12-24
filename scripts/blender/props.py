"""Lab props for the simulations: rendered pictures (public/props/*.webp) and 3D models (public/props/3d/*.glb).
Run: blender -b --factory-startup -P scripts/blender/props.py -- [names...] [--3d]
Each prop draws inside a frame w x h; the same frame is what the scene code passes as the rectangle on the canvas."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *

STEEL = lambda: mat('#C8CDD5', 0.28, 1, dark='#A9AFB9', scale=3, stretch=(1, 1, 14), bump=0.02)
DARK = lambda: mat('#2B2E35', 0.45, 0.3)
CHROME = lambda: mat('#E6EAF0', 0.1, 1)
RUBBER = lambda: mat('#1B1C20', 0.75)
GLASS = lambda: mat('#F2FAFF', 0.02, glass=1, ior=1.3)
PINE = lambda: mat('#DDB47C', 0.55, dark='#B98A50', scale=2.2, stretch=(1, 2, 14), bump=0.1, contrast=(0.3, 0.6))
P = {}


def prop(w, h, px, **k):
    def deco(fn):
        P[fn.__name__] = (fn, w, h, px, k)
        return fn
    return deco


# ---------- mechanics ----------
@prop(2.4, 1.2, 420)
def brick():
    box(0, 0, 0, 2.38, 1.2, 1.18, mat('#B4532C', 0.9, dark='#7E3218', scale=5, bump=0.6, contrast=(0.25, 0.62)), 0.05)


def crate(m, frame, x=0, z=0, w=1.2, h=1.0, d=1.0):
    n = 4
    for i in range(n):
        box(x, 0, z - h / 2 + (i + 0.5) * h / n, w * 0.97, d * 0.94, h / n - 0.025, m, 0.012)
    for s in (-1, 1):
        box(x + s * (w / 2 - 0.07), 0, z, 0.14, d, h, frame, 0.015)
        box(x, 0, z + s * (h / 2 - 0.07), w - 0.28, d, 0.14, frame, 0.015)
    for sx in (-1, 1):
        for sz in (-1, 1):
            ball(x + sx * (w / 2 - 0.07), -d / 2, z + sz * (h / 2 - 0.07), 0.022, CHROME(), seg=16)


@prop(1.2, 1.0, 300)
def crate_wood():
    crate(PINE(), mat('#A06C3A', 0.6, dark='#7D5028', scale=2.2, stretch=(4, 2, 5), bump=0.1, contrast=(0.3, 0.6)))


@prop(1.2, 1.0, 300)
def crate_blue():
    blue = mat('#3E6FB8', 0.35, 0.2, coat=0.5, dark='#345F9F', scale=9)
    box(0, 0, 0, 1.18, 1, 0.98, blue, 0.06)
    for x in (-0.44, 0.44):
        box(x, -0.5, 0, 0.09, 0.05, 0.9, mat('#5C8AD0', 0.35, 0.2, coat=0.5), 0.02)
    for x in (-0.44, 0.44):
        for z in (-0.38, 0.38):
            ball(x, -0.53, z, 0.03, CHROME(), seg=20)


@prop(1.0, 1.5, 420)
def cabinet():
    w = PINE()
    box(0, 0, 0, 0.99, 0.6, 1.49, mat('#8A5C36', 0.5, dark='#6A4424', scale=2.2, stretch=(12, 2, 1), bump=0.08, contrast=(0.3, 0.6)), 0.03)
    for z in (-0.47, 0, 0.47):
        box(0, -0.3, z, 0.86, 0.06, 0.42, w, 0.02)
        ball(0, -0.36, z, 0.035, CHROME(), seg=24)


def cube(m):
    box(0, 0, 0, 0.99, 0.99, 0.99, m, 0.05)


@prop(1, 1, 220)
def cube_cork():
    cube(mat('#CDA271', 0.95, dark='#8C5F35', scale=16, bump=0.5, contrast=(0.35, 0.55)))


@prop(1, 1, 220)
def cube_pine():
    cube(PINE())


@prop(1, 1, 220)
def cube_ice():
    cube(mat('#D6F0FC', 0.12, glass=0.75, ior=1.31, dark='#8FCBE8', scale=3, bump=0.25))


@prop(1, 1, 220)
def cube_aluminium():
    cube(mat('#DDE1E8', 0.32, 1, dark='#BFC5CE', scale=4, stretch=(1, 1, 18)))


@prop(1, 1, 220)
def cube_iron():
    cube(mat('#6E737C', 0.42, 1, dark='#4B4F57', scale=6, bump=0.12))


@prop(2.1, 0.4, 440)
def cart():
    y = mat('#F2A01E', 0.35, coat=0.6)
    box(0, 0, 0.03, 2.06, 0.9, 0.24, y, 0.05)
    box(0, 0, 0.17, 2.1, 0.95, 0.06, DARK(), 0.02)
    box(0, -0.46, 0.02, 1.5, 0.03, 0.05, mat('#FFF3D6', 0.4), 0.01)
    for x in (-0.65, 0.65):
        box(x, -0.2, -0.14, 0.2, 0.3, 0.12, STEEL(), 0.02)


@prop(1, 1, 180)
def wheel():
    torus(0, 0, 0, 0.385, 0.11, RUBBER())
    cyl(0, 0, 0, 0.34, 0.1, STEEL(), 'y', 0.01)
    for i in range(5):
        a = i / 5 * math.tau
        cyl(math.cos(a) * 0.2, -0.06, math.sin(a) * 0.2, 0.055, 0.04, DARK(), 'y')
    cyl(0, -0.07, 0, 0.09, 0.08, CHROME(), 'y', 0.02)


@prop(2, 2, 480)
def bike_wheel():
    torus(0, 0, 0, 0.93, 0.065, RUBBER())
    torus(0, 0, 0, 0.84, 0.035, CHROME())
    c = CHROME()
    for i in range(28):
        a = i / 28 * math.tau
        b = a + (0.5 if i % 2 else -0.5)
        rod((0.09 * math.cos(b), 0.05 * (1 if i % 4 < 2 else -1), 0.09 * math.sin(b)), (0.83 * math.cos(a), 0, 0.83 * math.sin(a)), 0.007, c, 8)
    cyl(0, 0, 0, 0.11, 0.18, STEEL(), 'y', 0.02)


def snooker(c, d):
    ball(0, 0, 0, 0.99, mat(c, 0.12, coat=1, dark=d, scale=1.5))


@prop(2, 2, 160)
def ball_green():
    snooker('#27A565', '#1C8450')


@prop(2, 2, 160)
def ball_red():
    snooker('#E0444A', '#B92F36')


@prop(2, 2, 160)
def ball_amber():
    snooker('#F2A01E', '#CF8412')


@prop(2, 2, 360)
def ball_metal():
    ball(0, 0, 0, 0.99, mat('#AEB4BE', 0.22, 1))


@prop(2.0, 2.1, 520)
def lift_cab():
    wall = mat('#8E96A3', 0.4, 0.7, dark='#7C8491', scale=3, stretch=(12, 1, 1))
    box(0, 0.8, 0, 1.96, 0.06, 2.06, wall, 0.01)
    for x in (-0.97, 0.97):
        box(x, 0, 0, 0.07, 1.6, 2.1, STEEL(), 0.02)
    box(0, 0, 1.01, 2, 1.6, 0.09, STEEL(), 0.02)
    box(0, 0, -1.0, 2, 1.6, 0.1, DARK(), 0.02)
    box(0, 0.1, 0.95, 1.1, 0.6, 0.05, mat('#FFF6E0', 0.4, emit=3.5), 0.02)
    rod((-0.88, 0.7, -0.15), (0.88, 0.7, -0.15), 0.03, CHROME())
    box(0.78, 0.74, 0.25, 0.16, 0.05, 0.42, DARK(), 0.02)
    for k in range(4):
        cyl(0.78, 0.7, 0.4 - k * 0.1, 0.03, 0.03, mat('#FFD56A' if k == 1 else '#DDE3EC', 0.3, emit=1.5 if k == 1 else 0), 'y')


def person_at(up):
    skin = mat('#E2A983', 0.5, sss=0.15)
    shirt = mat('#4B7BE0', 0.75)
    jeans = mat('#2F3E5F', 0.85)
    shoe = mat('#E9ECF1', 0.5)
    ball(0, 0, 1.14, 0.155, skin, (0.92, 0.98, 1.1))
    blob([ball(0, 0.03, 1.21, 0.16, skin, (1, 1, 0.9)), ball(-0.07, -0.08, 1.29, 0.07, skin), ball(0.05, -0.08, 1.3, 0.075, skin)], mat('#3A2517', 0.7), 0.012, 4)
    for s in (-1, 1):
        ball(s * 0.055, -0.143, 1.15, 0.017, mat('#1A1410', 0.2), seg=16)
        ball(s * 0.15, 0.01, 1.13, 0.034, skin, (0.6, 1, 1.2), 24)
    tube([(-0.04, -0.148, 1.065), (-0.015, -0.153, 1.056), (0.015, -0.153, 1.056), (0.04, -0.148, 1.065)], 0.006, mat('#8E3B32', 0.6))
    rod((0, 0, 0.9), (0, 0, 1.04), 0.055, skin)
    blob([ball(0, 0, 0.83, 0.17, shirt, (1.05, 0.62, 0.62)), ball(0, 0, 0.7, 0.16, shirt, (1, 0.62, 1)), ball(0, 0, 0.55, 0.15, shirt, (1, 0.64, 0.7))]
         + [ball(s * 0.17, 0, 0.86, 0.075, shirt) for s in (-1, 1)], shirt, 0.014, 30)
    for s in (-1, 1):
        el = (s * 0.31, -0.03, 0.80) if up else (s * 0.24, -0.02, 0.66)
        hd = (s * 0.36, -0.08, 1.02) if up else (s * 0.245, -0.08, 0.47)
        sh = (s * 0.18, 0, 0.86)
        mid = tuple((a + b) / 2 for a, b in zip(sh, el))
        rod(sh, el, 0.055, shirt)
        rod(sh, mid, 0.064, shirt)
        ball(*el, 0.052, skin, seg=24)
        rod(el, hd, 0.04, skin)
        ball(*hd, 0.055, skin, (0.8, 0.7, 1.1), 24)
        kn = (s * 0.095, -0.02, 0.28)
        ft = (s * 0.1, 0, 0.07)
        rod((s * 0.075, 0, 0.5), kn, 0.075, jeans)
        ball(*kn, 0.068, jeans, seg=24)
        rod(kn, ft, 0.06, jeans)
        ball(s * 0.105, -0.045, 0.035, 0.07, shoe, (0.85, 1.6, 0.6), 32)
    ball(0, 0, 0.49, 0.145, jeans, (1, 0.7, 0.6))


def lower(dz):
    for o in bpy.context.scene.objects:
        o.location.z += dz


@prop(0.84, 1.36, 460)
def person():
    person_at(False)
    lower(-0.68)


@prop(0.84, 1.36, 460)
def person_float():
    person_at(True)
    lower(-0.68)


@prop(0.8, 0.14, 240)
def scale():
    box(0, 0, 0.03, 0.78, 0.6, 0.07, mat('#E8ECF2', 0.15, coat=1), 0.03)
    for x in (-0.3, 0.3):
        cyl(x, -0.1, -0.035, 0.05, 0.05, RUBBER())
    box(0, -0.3, 0.03, 0.2, 0.02, 0.04, mat('#59E0A0', 0.4, emit=1.2), 0.005)


@prop(4.2, 4.06, 760)
def crane():
    y = mat('#F2A71E', 0.4, coat=0.4)
    X, x2, top, bot = -1.6, -1.38, 1.9, -2.03
    for x in (X, x2):
        for d in (-0.11, 0.11):
            rod((x, d, bot), (x, d, top), 0.022, y, 12)
    z = bot
    k = 0
    while z < top - 0.05:
        a, b = (X, x2) if k % 2 else (x2, X)
        z2 = min(top, z + 0.24)
        rod((a, -0.11, z), (b, -0.11, z2), 0.013, y, 8)
        rod((a, 0.11, z), (b, 0.11, z2), 0.013, y, 8)
        rod((X, -0.11, z2), (x2, -0.11, z2), 0.013, y, 8)
        z = z2
        k += 1
    for zz, d in ((1.90, -0.1), (1.90, 0.1), (2.01, 0)):
        rod((-2.08, d, zz), (2.08, d, zz), 0.02, y, 12)
    for i in range(34):
        a = -2.08 + i * 0.1223
        rod((a, -0.1, 1.90 if i % 2 else 2.01), (a + 0.1223, -0.1, 2.01 if i % 2 else 1.90), 0.01, y, 8)
    box(-1.86, 0, 1.66, 0.46, 0.4, 0.4, mat('#8A8F99', 0.9, dark='#6A6F78', scale=8, bump=0.3), 0.03)
    box(-1.49, -0.16, 1.62, 0.3, 0.3, 0.34, y, 0.04)
    box(-1.47, -0.32, 1.66, 0.2, 0.02, 0.18, mat('#A9D8F5', 0.05, coat=1), 0.01)
    box(1.3, 0, 1.86, 0.24, 0.2, 0.07, DARK(), 0.02)


@prop(0.3, 1.6, 420)
def wall():
    m = mat('#A3553A', 0.9, dark='#7D3D28', scale=7, bump=0.4)
    box(0, 0.02, 0, 0.27, 0.5, 1.59, mat('#B8B2A8', 0.95), 0.005)
    for r in range(13):
        z = -0.74 + r * 0.1233
        if r % 2:
            box(0, 0, z, 0.29, 0.52, 0.105, m, 0.012)
        else:
            box(-0.075, 0, z, 0.135, 0.52, 0.105, m, 0.012)
            box(0.075, 0, z, 0.135, 0.52, 0.105, m, 0.012)


@prop(0.44, 0.9, 260)
def boat():
    # seen from above: the bow points up
    w = PINE()
    n = 18
    rim = [(0.19 * math.sin(math.pi * min(1, 0.12 + 0.88 * (i / n)) ** 0.72) ** 0.8 if i else 0.11, -0.42 + 0.84 * i / n) for i in range(n + 1)]
    out = [(-x, z) for x, z in rim] + [(x, z) for x, z in reversed(rim)]
    prism(out, 0.05, mat('#8A5630', 0.5, dark='#5F3819', scale=3, stretch=(14, 1, 1), contrast=(0.3, 0.6)), y=0.05)
    tube([(x, -0.06, z) for x, z in out], 0.022, mat('#E8ECF2', 0.3, coat=1), True)
    for z in (-0.22, 0.02):
        box(0, -0.05, z, 0.32, 0.03, 0.08, w, 0.008)
    # rower
    ball(0, -0.18, -0.2, 0.09, mat('#E5573F', 0.7), (1.25, 0.7, 0.8), 32)
    ball(0, -0.28, -0.2, 0.055, mat('#3A2517', 0.7), seg=32)
    for s in (-1, 1):
        rod((s * 0.05, -0.16, -0.13), (s * 0.215, -0.1, 0.0), 0.012, w, 10)


@prop(1, 1, 240)
def tree_top():
    random.seed(4)
    g = [mat(c, 0.85, dark=d, scale=9, bump=0.6) for c, d in (('#3E8B46', '#235C2C'), ('#4E9F50', '#2C6B34'), ('#2F7539', '#1C4B24'))]
    for i in range(34):
        a, r = random.random() * math.tau, 0.33 * random.random() ** 0.5
        ball(r * math.cos(a), -0.3 * (1 - r * 2.2) + random.random() * 0.1, r * math.sin(a), 0.1 + 0.05 * random.random(), g[i % 3], seg=24)


# ---------- heat and chemistry ----------
@prop(2.6, 2.6, 560)
def calorimeter():
    # cut open: the walls and the bottom are solid, the middle stays empty for the water
    al = STEEL()
    foam = mat('#E9E2D2', 0.95, dark='#CFC5AF', scale=18, bump=0.4)
    for s in (-1, 1):
        box(s * 1.26, 0, 0, 0.07, 1.6, 2.58, al, 0.02)
        box(s * 1.19, 0.02, 0, 0.08, 1.5, 2.5, foam, 0.005)
        box(s * 1.135, 0, 0.0, 0.04, 1.6, 2.5, al, 0.01)
    box(0, 0, -1.26, 2.58, 1.6, 0.07, al, 0.02)
    box(0, 0.02, -1.19, 2.4, 1.5, 0.08, foam, 0.005)
    box(0, 0, -1.135, 2.3, 1.6, 0.04, al, 0.01)
    box(0, 0.75, 0, 2.3, 0.05, 2.4, mat('#5A616D', 0.5, 0.6), 0)


@prop(0.72, 0.56, 200)
def slug():
    box(0, 0, 0, 0.7, 0.6, 0.54, mat('#8D929C', 0.35, 1, dark='#6E737D', scale=4, stretch=(1, 1, 10)), 0.05)
    torus(0, 0, 0.27, 0.05, 0.014, CHROME())


def can(m):
    lathe([(0, -0.49), (0.4, -0.49), (0.44, -0.46), (0.44, 0.4), (0.4, 0.46), (0.36, 0.48), (0, 0.48)], m)
    torus(0, 0, 0.42, 0.42, 0.018, m, 'z')
    torus(0, 0, -0.44, 0.43, 0.018, m, 'z')


@prop(0.9, 1.0, 240)
def can_dark():
    can(mat('#17181B', 0.85))


@prop(0.9, 1.0, 240)
def can_shiny():
    can(mat('#F1F4F8', 0.12, 1))


@prop(1.16, 1.24, 420)
def beaker():
    g = GLASS()
    shell([(0, -0.6), (0.46, -0.6), (0.52, -0.55), (0.525, 0.5), (0.565, 0.6)], 0.025, g)
    w = mat('#FFFFFF', 0.5, emit=0.5)
    for i in range(1, 5):
        box(0.31, -0.42, -0.6 + 1.2 * i / 5, 0.16 if i % 2 == 0 else 0.1, 0.01, 0.012, w, 0)


@prop(2.2, 2.5, 520)
def funnel():
    # paper cone in a glass funnel; the tip of the stem is at the bottom
    lathe([(0.0, -0.33), (0.97, 1.1), (0.99, 1.1), (0.02, -0.35)], mat('#F1EBDD', 0.95, dark='#DDD4C0', scale=12, bump=0.2))
    shell([(0.05, -1.24), (0.05, -0.45), (1.08, 1.18)], 0.02, GLASS())


@prop(2.3, 0.62, 420)
def dish():
    lathe([(0, -0.27), (0.4, -0.27), (0.8, -0.1), (1.08, 0.24), (1.12, 0.26), (1.06, 0.26), (0.78, -0.05), (0.4, -0.21), (0, -0.21)], mat('#F6F4EF', 0.12, coat=1))


@prop(1.0, 0.7, 260)
def burner():
    lathe([(0, -0.34), (0.42, -0.34), (0.47, -0.25), (0.4, 0.02), (0.16, 0.16), (0.14, 0.2)], mat('#BFE3FF', 0.04, glass=0.7, ior=1.25))
    lathe([(0, -0.31), (0.4, -0.31), (0.44, -0.25), (0.41, -0.1), (0, -0.1)], mat('#7B4DE0', 0.1, glass=0.4))
    cyl(0, 0, 0.21, 0.17, 0.1, STEEL(), bevel=0.01)
    cyl(0, 0, 0.29, 0.05, 0.1, mat('#F3EBDB', 0.95))


@prop(1.9, 2.5, 520)
def wurtz():
    # round flask of radius .8 centred at (-.1, -.4); the side arm leaves at the top right
    g = GLASS()
    pr = [(0.8 * math.sin(a), -0.8 * math.cos(a)) for a in [i / 40 * (math.pi - 0.16) for i in range(41)]] + [(0.12, 1.62)]
    shell([(max(0, r), h) for r, h in pr], 0.022, g, x=-0.1, z=-0.4)
    tube([(-0.02, 0, 1.2), (0.92, 0, 1.2)], 0.05, g)
    cyl(-0.1, 0, 1.2, 0.13, 0.1, mat('#B98A5A', 0.9, dark='#8E6238', scale=20))
    rod((-0.1, 0, 0.2), (-0.1, 0, 1.24), 0.022, mat('#F4F7FB', 0.1))
    ball(-0.1, 0, 0.2, 0.04, mat('#E5484D', 0.2), seg=24)


@prop(3.9, 0.8, 640)
def condenser():
    g = GLASS()
    shell([(0.07, -1.9), (0.24, -1.8), (0.26, -1.7), (0.26, 1.7), (0.24, 1.8), (0.07, 1.9)], 0.02, g, axis='x')
    lathe([(0.05, -1.92), (0.05, 1.92), (0.035, 1.92), (0.035, -1.92)], g, axis='x')
    for x, z in ((-1.5, 1), (1.5, -1)):
        rod((x, 0, z * 0.24), (x, 0, z * 0.39), 0.05, g)


@prop(1.34, 1.42, 360)
def horseshoe():
    red = mat('#DC3B40', 0.3, coat=0.8)
    blue = mat('#2F66E0', 0.3, coat=0.8)
    for s, m in ((-1, red), (1, blue)):
        pts = [(s * 0.5 * math.cos(a), 0.04 + 0.5 * math.sin(a)) for a in [i / 24 * math.pi / 2 for i in range(25)]]
        o = [(s * (0.67 * math.cos(a)), 0.04 + 0.67 * math.sin(a)) for a in [i / 24 * math.pi / 2 for i in range(25)]]
        i_ = [(s * (0.33 * math.cos(a)), 0.04 + 0.33 * math.sin(a)) for a in [i / 24 * math.pi / 2 for i in range(25)]]
        prism([(s * 0.67, -0.56)] + o + i_[::-1] + [(s * 0.33, -0.56)], 0.34, m, bevel=0.025)
        box(s * 0.5, 0, -0.63, 0.34, 0.34, 0.15, STEEL(), 0.02)


# ---------- electricity ----------
@prop(2.2, 0.52, 480)
def bar_magnet():
    box(-0.55, 0, 0, 1.1, 0.4, 0.5, mat('#2F66E0', 0.3, coat=0.8), 0.03)
    box(0.55, 0, 0, 1.1, 0.4, 0.5, mat('#DC3B40', 0.3, coat=0.8), 0.03)


@prop(0.7, 1.8, 360)
def pole_red():
    box(0, 0, 0, 0.69, 0.6, 1.78, mat('#DC3B40', 0.3, coat=0.8), 0.07)


@prop(0.7, 1.8, 360)
def pole_blue():
    box(0, 0, 0, 0.69, 0.6, 1.78, mat('#2F66E0', 0.3, coat=0.8), 0.07)


@prop(1, 1, 200)
def compass():
    cyl(0, 0.03, 0, 0.42, 0.04, mat('#F3F0E6', 0.6), 'y')
    torus(0, 0, 0, 0.44, 0.05, mat('#D8A848', 0.2, 1))
    ink = mat('#2B2E35', 0.6)
    for i in range(24):
        a = i / 24 * math.tau
        r = 0.31 if i % 6 == 0 else 0.345
        rod((r * math.cos(a), 0.005, r * math.sin(a)), (0.385 * math.cos(a), 0.005, 0.385 * math.sin(a)), 0.009 if i % 6 == 0 else 0.005, ink, 8)


@prop(3.6, 0.46, 560)
def ebonite():
    lathe([(0, -1.78), (0.14, -1.77), (0.21, -1.7), (0.22, -1.6), (0.22, 1.6), (0.21, 1.7), (0.14, 1.77), (0, 1.78)], mat('#1E1F24', 0.12, coat=1), axis='x')


@prop(1.4, 0.8, 320)
def wool():
    random.seed(2)
    m = mat('#D9C49A', 1.0, dark='#B09461', scale=22, bump=1.0, stretch=(1, 1, 3))
    blob([ball(random.uniform(-0.45, 0.45), random.uniform(-0.1, 0.1), random.uniform(-0.17, 0.17), random.uniform(0.13, 0.2), m, seg=20) for _ in range(34)], m, 0.016, 3)


@prop(0.6, 0.9, 240)
def bulb():
    g = mat('#FFF9EC', 0.02, glass=1, ior=1.12)
    pr = [(0.27 * math.sin(a), 0.13 - 0.27 * math.cos(math.pi - a)) for a in [i / 30 * 2.4 for i in range(31)]]
    top = [(r, 0.3 - h) for r, h in pr]
    lathe([(0.0001 + 0.27 * math.sin(a), 0.14 + 0.27 * math.cos(a)) for a in [i / 30 * 2.45 for i in range(31)]] + [(0.11, -0.16)], g)
    br = mat('#C9A24A', 0.25, 1)
    for i in range(5):
        torus(0, 0, -0.18 - i * 0.04, 0.115, 0.022, br, 'z')
    cyl(0, 0, -0.27, 0.115, 0.22, br)
    cyl(0, 0, -0.4, 0.06, 0.05, DARK())
    c = mat('#8C8F98', 0.3, 1)
    rod((-0.03, 0, -0.14), (-0.09, 0, 0.13), 0.007, c, 8)
    rod((0.03, 0, -0.14), (0.09, 0, 0.13), 0.007, c, 8)
    tube([(-0.09 + 0.18 * i / 40, 0.015 * math.cos(i), 0.13 + 0.018 * math.sin(i)) for i in range(41)], 0.006, mat('#E0A040', 0.4, 0.5))


@prop(1.3, 0.6, 320)
def coil():
    cyl(0, 0, 0, 0.1, 1.28, mat('#7E848E', 0.35, 1), 'x', 0.01)
    cu = mat('#D17A3C', 0.22, 1)
    tube([(-0.46 + 0.92 * i / 700, 0.23 * math.cos(i / 700 * math.tau * 14), 0.23 * math.sin(i / 700 * math.tau * 14)) for i in range(701)], 0.03, cu)


@prop(0.9, 0.4, 240)
def fuse():
    cer = mat('#F4F0E6', 0.2, coat=1)
    g = mat('#F2FAFF', 0.03, glass=1, ior=1.1)
    lathe([(0.15, -0.3), (0.15, 0.3), (0.13, 0.3), (0.13, -0.3)], g, axis='x')
    for s in (-1, 1):
        cyl(s * 0.36, 0, 0, 0.18, 0.16, STEEL(), 'x', 0.02)


@prop(1, 1, 260)
def kettle():
    s = mat('#DDE2EA', 0.15, 1)
    lathe([(0, -0.36), (0.31, -0.36), (0.33, -0.3), (0.25, 0.24), (0.2, 0.3), (0, 0.31)], s, x=-0.04)
    cyl(-0.04, 0, -0.41, 0.35, 0.08, RUBBER(), bevel=0.02)
    ball(-0.04, 0, 0.34, 0.045, RUBBER(), seg=24)
    tube([(0.17, 0, 0.25), (0.34, 0, 0.27), (0.41, 0, 0.18), (0.38, 0, -0.1), (0.27, 0, -0.2)], 0.04, RUBBER())
    prism([(-0.24, 0.05), (-0.45, 0.24), (-0.38, 0.26), (-0.22, 0.2)], 0.14, s, bevel=0.03)


@prop(1, 1, 260)
def iron():
    prism([(-0.46, -0.27), (0.38, -0.27), (0.38, -0.2), (-0.4, -0.2)], 0.42, STEEL(), bevel=0.02)
    prism([(-0.42, -0.19), (0.37, -0.19), (0.36, 0.04), (0.1, 0.07), (-0.2, 0.0)], 0.36, mat('#3E7BE8', 0.25, coat=1), bevel=0.06)
    tube([(-0.17, 0, 0.0), (-0.13, 0, 0.2), (0.0, 0, 0.25), (0.3, 0, 0.24), (0.36, 0, 0.14), (0.32, 0, 0.0)], 0.05, mat('#EEF1F6', 0.3, coat=1))
    cyl(0.12, -0.19, -0.07, 0.07, 0.04, mat('#FFFFFF', 0.3), 'y', 0.01)


@prop(1, 1, 260)
def heater():
    w = mat('#EEF0F4', 0.3, coat=0.7)
    for i in range(7):
        box(-0.36 + i * 0.12, 0, 0.02, 0.095, 0.24, 0.72, w, 0.045)
    box(0.0, 0, 0.3, 0.8, 0.1, 0.05, w, 0.02)
    for x in (-0.3, 0.3):
        cyl(x, -0.05, -0.41, 0.05, 0.08, RUBBER(), 'y')
    cyl(0.36, -0.13, 0.26, 0.05, 0.05, mat('#E5573F', 0.3), 'y', 0.01)


@prop(1, 1, 260)
def microwave():
    box(0, 0.1, 0, 0.96, 0.5, 0.58, mat('#D5DAE2', 0.3, 0.6), 0.03)
    box(-0.12, -0.16, 0, 0.66, 0.03, 0.5, mat('#17191E', 0.05, coat=1), 0.02)
    box(-0.13, -0.18, 0, 0.46, 0.01, 0.32, mat('#FFB547', 0.3, emit=0.45), 0.01)
    rod((0.2, -0.22, -0.2), (0.2, -0.22, 0.2), 0.018, CHROME())
    box(0.35, -0.16, 0.18, 0.18, 0.02, 0.08, mat('#46E0A0', 0.3, emit=1.0), 0.01)
    for i in range(9):
        cyl(0.3 + (i % 3) * 0.05, -0.16, 0.06 - (i // 3) * 0.07, 0.016, 0.03, mat('#5A616D', 0.5), 'y')


@prop(1, 1, 260)
def vacuum():
    r = mat('#D93F45', 0.22, coat=1)
    ball(0.17, 0, -0.18, 0.25, r, (1.05, 0.8, 0.85))
    cyl(0.2, -0.17, -0.31, 0.12, 0.06, RUBBER(), 'y', 0.02)
    cyl(0.2, -0.2, -0.31, 0.06, 0.04, STEEL(), 'y')
    tube([(-0.02, 0, -0.1), (-0.12, 0, 0.12), (-0.08, 0, 0.32), (0.08, 0, 0.4), (0.14, 0, 0.3)][:3] + [(-0.14, 0, 0.42)], 0.035, DARK())
    rod((-0.15, 0, 0.43), (-0.33, 0, -0.32), 0.028, CHROME())
    box(-0.34, 0, -0.38, 0.27, 0.3, 0.09, DARK(), 0.03)


@prop(1, 1, 260)
def hairdryer():
    p = mat('#B45BE0', 0.25, coat=1)
    lathe([(0, -0.27), (0.17, -0.25), (0.215, -0.1), (0.19, 0.1), (0.13, 0.28), (0.12, 0.28), (0.12, 0.1), (0, 0.1)], p, x=0.05, z=0.17, axis='x')
    cyl(0.4, 0, 0.17, 0.14, 0.14, DARK(), 'x', 0.01, )
    rod((-0.02, 0, 0.05), (-0.12, 0, -0.4), 0.075, p)
    ball(-0.12, 0, -0.4, 0.075, p, seg=32)
    box(-0.05, -0.08, -0.12, 0.05, 0.03, 0.13, DARK(), 0.01)


# ---------- heat engine ----------
@prop(1.76, 0.66, 420)
def piston():
    al = mat('#D3D8E0', 0.25, 1)
    lathe([(0, -0.3), (0.8, -0.32), (0.86, -0.3), (0.86, 0.3), (0.82, 0.32), (0, 0.32)], al)
    for z in (0.21, 0.11, 0.01):
        torus(0, 0, z, 0.862, 0.014, DARK(), 'z')
    cyl(0, -0.86, -0.15, 0.1, 0.06, STEEL(), 'y', 0.01)


@prop(1.6, 1.6, 420)
def crank_disc():
    m = mat('#7D838E', 0.35, 1, dark='#636873', scale=5)
    prism([(0.74 * math.sin(a), 0.74 * math.cos(a) * (0.96 if math.cos(a) > 0 else 1)) for a in [i / 64 * math.tau for i in range(64)]], 0.24, m, bevel=0.04)
    prism([(0.52 * math.sin(a), -0.08 + 0.5 * math.cos(a)) for a in [math.pi / 2 + i / 24 * math.pi for i in range(25)]], 0.1, mat('#565B66', 0.4, 1), y=-0.14, bevel=0.03)
    cyl(0, -0.16, 0, 0.17, 0.16, CHROME(), 'y', 0.02)
    cyl(0, -0.16, 0.6, 0.12, 0.2, CHROME(), 'y', 0.02)


@prop(0.44, 2.6, 480)
def con_rod():
    # the big end is at the bottom, the small end at the top; 2.2 between the centres
    m = mat('#B9BFC9', 0.28, 1)
    prism([(-0.12, -0.95), (0.12, -0.95), (0.075, 0.98), (-0.075, 0.98)], 0.14, m, bevel=0.02)
    prism([(-0.05, -0.8), (0.05, -0.8), (0.03, 0.85), (-0.03, 0.85)], 0.02, mat('#8A909B', 0.4, 1), y=-0.075)
    for z, r in ((-1.1, 0.19), (1.1, 0.13)):
        torus(0, 0, z, r - 0.03, 0.05, m)
        cyl(0, 0, z, r - 0.05, 0.12, DARK(), 'y')


@prop(0.5, 1.0, 220)
def valve():
    s = mat('#C9CED7', 0.2, 1)
    lathe([(0, -0.48), (0.21, -0.48), (0.22, -0.44), (0.06, -0.33), (0.03, -0.2), (0.03, 0.48), (0, 0.48)], s)
    tube([(0.075 * math.cos(i * 0.5), 0.075 * math.sin(i * 0.5), 0.05 + i * 0.0045) for i in range(80)], 0.013, mat('#F0A020', 0.3, 0.8))


@prop(0.3, 1.0, 220)
def spark_plug():
    lathe([(0, 0.48), (0.04, 0.48), (0.045, 0.4), (0.07, 0.38), (0.08, 0.05), (0, 0.05)], mat('#F7F5F0', 0.12, coat=1))
    cyl(0, 0, 0.0, 0.14, 0.14, STEEL(), verts=6)
    cyl(0, 0, -0.2, 0.09, 0.28, mat('#A9AFB9', 0.4, 1, bump=0.8, scale=2, stretch=(0.1, 0.1, 12)))
    tube([(0.07, 0, -0.33), (0.07, 0, -0.45), (0, 0, -0.45)], 0.018, STEEL())
    rod((0, 0, -0.34), (0, 0, -0.4), 0.02, CHROME())


# ---------- biology ----------
@prop(1, 1, 180)
def rbc():
    lathe([(0, 0.05), (0.14, 0.06), (0.28, 0.13), (0.4, 0.13), (0.47, 0.06), (0.48, 0), (0.47, -0.06), (0.4, -0.13), (0.28, -0.13), (0.14, -0.06), (0, -0.05)], mat('#D0262E', 0.35, coat=0.4, sss=0.2, dark='#AE1820', scale=4))
    bpy.context.scene.objects[0].rotation_euler = (math.radians(66), 0, 0)
    bpy.context.scene.objects[0].modifiers.new('s', 'SUBSURF').render_levels = 2


@prop(1, 1, 240)
def wbc():
    random.seed(7)
    m = mat('#E9E4FA', 0.5, sss=0.3, dark='#C9BEEB', scale=7, bump=0.3)
    parts = [ball(0, 0, 0, 0.4, m)]
    for i in range(46):
        a, z = random.random() * math.tau, random.uniform(-1, 1)
        q = math.sqrt(1 - z * z)
        parts.append(ball(0.385 * q * math.cos(a), 0.385 * q * math.sin(a), 0.385 * z, 0.055, m, seg=16))
    blob(parts, m, 0.012, 6)
    for x, z in ((-0.13, 0.06), (0.03, -0.09), (0.15, 0.08)):
        ball(x, -0.33, z, 0.12, mat('#7A4FC4', 0.4, sss=0.2), (1, 0.6, 1))


@prop(1.4, 0.6, 200)
def bacterium():
    m = mat('#86CF4A', 0.35, coat=0.5, sss=0.2, dark='#5FA62C', scale=8, bump=0.2)
    blob([ball(-0.42, 0, 0, 0.25, m), ball(0.42, 0, 0, 0.25, m), rod((-0.42, 0, 0), (0.42, 0, 0), 0.25, m)], m, 0.015, 3)
    random.seed(1)
    for i in range(40):
        x, a = random.uniform(-0.55, 0.55), random.random() * math.tau
        rod((x, 0.2 * math.cos(a), 0.2 * math.sin(a)), (x * 1.04, 0.285 * math.cos(a), 0.285 * math.sin(a)), 0.006, m, 6)


def face(m, d, ear, tuft):
    parts = [ball(0, 0, -0.08, 0.27, m, (1.05, 0.9, 0.95)), ball(-0.11, -0.12, -0.18, 0.12, m), ball(0.11, -0.12, -0.18, 0.12, m)]
    blob(parts, m, 0.012, 4)
    ear()
    for s in (-1, 1):
        ball(s * 0.115, -0.225, -0.02, 0.037, mat('#14100D', 0.05, coat=1), (1, 0.6, 1.15), 32)
        ball(s * 0.105, -0.25, 0.0, 0.01, mat('#FFFFFF', 0.2, emit=1), seg=12)
        for k in (-1, 0, 1):
            rod((s * 0.09, -0.24, -0.17 + k * 0.02), (s * 0.34, -0.2, -0.16 + k * 0.05), 0.003, mat('#F3EBDD', 0.6), 6)
    ball(0, -0.26, -0.12, 0.033, mat('#D9808A', 0.4), (1.2, 0.8, 0.8), 24)


@prop(1, 1, 200)
def hare():
    m = mat('#C9AF84', 0.95, dark='#A58A5E', scale=20, bump=0.6)

    def ear():
        for s in (-1, 1):
            ball(s * 0.13, 0.02, 0.29, 0.085, m, (0.8, 0.5, 2.3), 32, (0, s * 0.2, 0))
            ball(s * 0.13, -0.025, 0.29, 0.05, mat('#E7A9A0', 0.8), (0.8, 0.4, 2.8), 32, (0, s * 0.2, 0))
    face(m, None, ear, False)


@prop(1, 1, 200)
def lynx():
    m = mat('#D98B45', 0.95, dark='#A9602A', scale=14, bump=0.6, contrast=(0.38, 0.5))

    def ear():
        for s in (-1, 1):
            cyl(s * 0.2, 0, 0.2, 0.11, 0.22, m, r2=0.012, rot=(0, s * 0.35, 0), verts=24)
            rod((s * 0.235, 0, 0.29), (s * 0.27, 0, 0.42), 0.012, mat('#1C1714', 0.9), 8)
            ball(s * 0.25, -0.02, -0.2, 0.1, mat('#F1E3CC', 1, bump=0.8, scale=20), (0.6, 0.6, 1.3), 24, (0, -s * 0.5, 0))
        ball(0, -0.19, -0.19, 0.11, mat('#F6ECDC', 1), (1.3, 0.6, 0.75), 32)
    face(m, None, ear, True)


@prop(1.2, 0.7, 320)
def fish():
    o = mat('#F2872A', 0.3, coat=0.8, dark='#C9551A', scale=5, stretch=(1, 1, 2), bump=0.1)
    fin = mat('#FFC46B', 0.4, coat=0.3, sss=0.3, dark='#F08A2E', scale=6, stretch=(1, 1, 8))
    blob([ball(0.12, 0, 0, 0.23, o, (1.55, 0.6, 1)), ball(-0.18, 0, 0, 0.13, o, (1.8, 0.5, 0.8)), ball(0.33, 0, -0.01, 0.13, o, (1.2, 0.8, 1))], o, 0.012, 8)
    prism([(-0.36, 0.0), (-0.58, 0.27), (-0.5, 0.0), (-0.58, -0.27)], 0.03, fin, bevel=0.012)
    prism([(-0.12, 0.16), (-0.1, 0.3), (0.12, 0.33), (0.27, 0.2)], 0.025, fin, bevel=0.01)
    prism([(-0.06, -0.17), (-0.1, -0.29), (0.04, -0.27), (0.1, -0.19)], 0.025, fin, bevel=0.01)
    prism([(0.1, -0.02), (-0.06, -0.14), (0.02, -0.16), (0.14, -0.08)], 0.02, fin, y=-0.16, bevel=0.008)
    ball(0.37, -0.105, 0.045, 0.045, mat('#FFFFFF', 0.1, coat=1), seg=32)
    ball(0.38, -0.14, 0.047, 0.025, mat('#0E0E10', 0.05, coat=1), seg=24)


@prop(1, 0.6, 180)
def eye():
    ball(0, 0, 0, 0.28, mat('#FBFBFD', 0.1, coat=1))
    ball(0.12, -0.19, 0, 0.15, mat('#3E7BD6', 0.1, coat=1, dark='#27518F', scale=12), (0.8, 0.8, 1), 48)
    ball(0.155, -0.27, 0, 0.075, mat('#08090B', 0.05, coat=1), (0.7, 0.8, 1), 32)
    sk = mat('#E2A983', 0.6)
    for s in (-1, 1):
        o = lathe([(0.3 * math.cos(a), 0.3 * math.sin(a)) for a in [0.42 + i / 16 * (math.pi / 2 - 0.42) for i in range(17)]], sk)
        o.scale = (1.5, 1, s)


# ---------- space: the maps come from planets.py ----------
def planet(name, turn, tilt=0.0, r=0.985):
    o = ball(0, 0, 0, r, image_mat(os.path.join(TEX, name + '.webp'), 0.85 if name != 'earth' else 0.55), seg=128)
    o.rotation_euler = (math.radians(12), tilt, turn)
    return o


for _n, _t in (('mercury', 0.3), ('venus', 1.0), ('mars', 2.0), ('jupiter', -1.9), ('uranus', 0), ('neptune', 0), ('moon', 0.6)):
    def _f(n=_n, t=_t):
        planet(n, t)
    _f.__name__ = _n
    prop(2, 2, 320, space=True)(_f)


@prop(2, 2, 420, space=True)
def earth():
    planet('earth', math.radians(-90 - 30), math.radians(23.4) * 0)


@prop(4.6, 2, 460, space=True)
def saturn():
    planet('saturn', 0)
    r = mat('#E3CD9C', 0.8, dark='#A98F60', scale=1)
    for a, b, c in ((1.25, 1.5, '#A8956E'), (1.53, 1.93, '#E9D6A8'), (2.0, 2.24, '#C7B284')):
        o = lathe([(a, 0.004), (b, 0.004), (b, -0.004), (a, -0.004)], mat(c, 0.8, emit=0.12), steps=160)
        o.rotation_euler = (math.radians(17), 0, 0)


@prop(2, 2, 420, space=True)
def sun():
    ball(0, 0, 0, 0.985, image_mat(os.path.join(TEX, 'sun.webp'), 1, emit=0.95), seg=128)


def tyre(x, z, r):
    torus(x, -0.33, z, r * 0.72, r * 0.28, RUBBER())
    cyl(x, -0.36, z, r * 0.6, 0.06, CHROME(), 'y', 0.01)


@prop(2.4, 1, 520)
def car():
    body = mat('#D9363E', 0.18, coat=1)
    glass = mat('#1C2836', 0.05, coat=1)
    prism([(-1.12, -0.26), (-1.14, -0.02), (-1.02, 0.08), (-0.62, 0.12), (0.5, 0.12), (0.98, 0.05), (1.13, -0.06), (1.13, -0.26)], 0.72, body, bevel=0.05)
    prism([(-0.72, 0.1), (-0.46, 0.42), (0.12, 0.42), (0.52, 0.1)], 0.62, body, bevel=0.05)
    prism([(-0.58, 0.13), (-0.4, 0.36), (-0.18, 0.36), (-0.18, 0.13)], 0.66, glass, bevel=0.01)
    prism([(-0.12, 0.13), (-0.12, 0.36), (0.1, 0.36), (0.36, 0.13)], 0.66, glass, bevel=0.01)
    for x in (-0.68, 0.7):
        cyl(x, -0.34, -0.25, 0.245, 0.06, mat('#141519', 0.8), 'y')
        tyre(x, -0.27, 0.21)
    box(1.09, -0.26, -0.02, 0.1, 0.16, 0.08, mat('#FFF3C4', 0.2, emit=2), 0.02)
    box(-1.1, -0.26, 0.0, 0.08, 0.16, 0.08, mat('#FF5B4A', 0.3, emit=0.8), 0.02)
    box(0.0, -0.37, -0.02, 0.14, 0.02, 0.025, CHROME(), 0.005)


@prop(3.2, 1.3, 640)
def bus():
    body = mat('#F2B51E', 0.25, coat=0.8)
    glass = mat('#1C2836', 0.05, coat=1)
    box(0, 0, 0.08, 3.1, 0.7, 0.98, body, 0.09)
    box(0, -0.352, -0.14, 3.06, 0.012, 0.07, mat('#FFFFFF', 0.4), 0.004)
    for i in range(6):
        box(-1.2 + i * 0.42, -0.35, 0.24, 0.36, 0.03, 0.36, glass, 0.03)
    box(1.3, -0.35, 0.1, 0.3, 0.03, 0.7, glass, 0.03)
    for x in (-0.95, 0.88):
        cyl(x, -0.33, -0.4, 0.26, 0.08, mat('#141519', 0.8), 'y')
        tyre(x, -0.42, 0.21)
    box(1.53, -0.25, -0.24, 0.06, 0.16, 0.1, mat('#FFF3C4', 0.2, emit=2), 0.02)


@prop(1, 1.1, 260)
def weight():
    m = mat('#59616E', 0.35, 0.85, dark='#454C58', scale=5)
    lathe([(0, -0.52), (0.4, -0.52), (0.44, -0.47), (0.36, 0.2), (0.3, 0.25), (0, 0.25)], m)
    torus(0, 0, 0.32, 0.13, 0.045, CHROME())


@prop(0.5, 2.6, 520)
def thermometer():
    """Empty: the column of alcohol is drawn by the scene."""
    g = mat('#EAF4FF', 0.02, glass=1)
    cyl(0, 0, 0.12, 0.13, 2.2, g, bevel=0.1)
    ball(0, 0, -1.05, 0.2, mat('#E5383B', 0.1, coat=1))


THREE_D = ['brick', 'crate_wood', 'crate_blue', 'cube_cork', 'cube_pine', 'cube_aluminium', 'cube_iron', 'cart', 'wheel', 'lift_cab', 'person', 'person_float', 'scale', 'piston', 'crank_disc', 'con_rod', 'valve', 'spark_plug', 'bulb', 'pole_red', 'pole_blue', 'wall']

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
d3 = '--3d' in args
names = [a for a in args if not a.startswith('--')] or (THREE_D if d3 else list(P))
for n in names:
    fn, w, h, px, k = P[n]
    clear()
    fn()
    try:
        export(n) if d3 else render(n, w, h, px, **k)
        print('OK', n, flush=True)
    except Exception as e:
        print('FAIL', n, e, flush=True)
print('ALL DONE', flush=True)
