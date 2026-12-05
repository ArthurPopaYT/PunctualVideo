"""Numerically tune the 9-blade iris: find rotation angles for 'closed' (tiny peephole) and
'open' (throat fully clear). Blade = crescent between two quadratic Béziers, pivot at radius R."""
import math

N = 9
THROAT = 1.30


def blade_poly(L, a, b, steps=40):
    pts = []
    for i in range(steps + 1):  # leading edge (0,0)->(-L,0), control (-L/2, 2a)
        t = i / steps
        x = (1 - t) ** 2 * 0 + 2 * (1 - t) * t * (-L / 2) + t * t * (-L)
        y = 2 * (1 - t) * t * (2 * a)
        pts.append((x, y))
    for i in range(1, steps):  # trailing edge (-L,0)->(0,0), control (-L/2, 2b)
        t = i / steps
        x = (1 - t) ** 2 * (-L) + 2 * (1 - t) * t * (-L / 2)
        y = 2 * (1 - t) * t * (2 * b)
        pts.append((x, y))
    return pts


def transform(pts, phi, R, theta):
    out = []
    ct, st = math.cos(theta), math.sin(theta)
    cp, sp = math.cos(phi), math.sin(phi)
    for x, y in pts:
        x1, y1 = x * ct - y * st + R, x * st + y * ct
        out.append((x1 * cp - y1 * sp, x1 * sp + y1 * cp))
    return out


def inside(poly, px, py):
    c = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi + 1e-12) + xi:
            c = not c
        j = i
    return c


def analyse(L, a, b, R, theta):
    base = blade_poly(L, a, b)
    blades = [transform(base, k * 2 * math.pi / N, R, theta) for k in range(N)]
    # empty radius: smallest radius at which any sample is covered
    empty = THROAT
    covered = 0
    total = 0
    for ri in range(1, 66):
        r = ri / 65 * THROAT
        for ai in range(72):
            ang = ai / 72 * 2 * math.pi
            px, py = r * math.cos(ang), r * math.sin(ang)
            hit = any(inside(bl, px, py) for bl in blades)
            total += 1
            if hit:
                covered += 1
                empty = min(empty, r)
    return empty, covered / total


if __name__ == "__main__":
    best = None
    for L in (1.9, 2.1, 2.3):
        for a in (0.42, 0.5, 0.58):
            for b in (0.12, 0.2):
                R = 1.48
                closed = None
                for deg in range(-30, 31, 2):
                    e, cov = analyse(L, a, b, R, math.radians(deg))
                    if 0.08 <= e <= 0.2 and cov > 0.93:
                        closed = (deg, e, cov)
                        break
                if not closed:
                    continue
                openang = None
                for deg in range(closed[0], closed[0] + 140, 4):
                    e, cov = analyse(L, a, b, R, math.radians(deg))
                    if cov < 0.003:
                        openang = (deg, e, cov)
                        break
                print(f"L={L} a={a} b={b} closed={closed} open={openang}")
                if openang and (best is None or openang[0] - closed[0] < best[-1]):
                    best = (L, a, b, closed, openang, openang[0] - closed[0])
    print("BEST", best)
