"""Sanity-check the baked Arad OSM data: prints stats and draws a top-down preview PNG."""
import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "src" / "data" / "arad-osm.json").read_text(encoding="utf-8"))
x0, z0, x1, z1 = d["meta"]["bounds"]
S = 3.4  # px per unit (1 unit = 10 m)
PAD = 30
W, H = int((x1 - x0) * S) + PAD * 2, int((z1 - z0) * S) + PAD * 2


def px(x, z):
    return ((x - x0) * S + PAD, (z - z0) * S + PAD)


def pts(flat):
    return [px(flat[i], flat[i + 1]) for i in range(0, len(flat), 2)]


im = Image.new("RGB", (W, H), (6, 6, 8))
dr = ImageDraw.Draw(im)
for poly in d["w"]:
    dr.polygon(pts(poly[0]), fill=(20, 44, 70))
    for hole in poly[1:]:
        dr.polygon(pts(hole), fill=(6, 6, 8))
for cls, bridge, line in d["r"]:
    col = [(190, 140, 50), (130, 100, 50), (85, 75, 55), (55, 52, 48)][cls]
    dr.line(pts(line), fill=(255, 255, 255) if bridge else col, width=2 if cls == 0 else 1)
heights = []
perim = 0.0
for b in d["b"]:
    h = b[0]
    heights.append(h)
    ring = b[1]
    for i in range(0, len(ring), 2):
        j = (i + 2) % len(ring)
        perim += math.hypot(ring[j] - ring[i], ring[j + 1] - ring[i + 1])
    g = min(255, int(70 + h * 45))
    dr.polygon(pts(ring), fill=(g, g, g + 6))
    for hole in b[2:]:
        dr.polygon(pts(hole), fill=(6, 6, 8))
for line in d["f"]:
    dr.line(pts(line), fill=(255, 190, 40), width=2)
lm = d["landmarks"]
for key, col in (("palat", (255, 60, 60)), ("fort", (60, 255, 120))):
    cx, cy = px(lm[key]["x"], lm[key]["z"])
    dr.ellipse((cx - 6, cy - 6, cx + 6, cy + 6), outline=col, width=2)
if lm.get("revolutiei"):
    dr.line([px(x, z) for x, z in lm["revolutiei"]], fill=(255, 80, 200), width=1)

out = ROOT / "scripts" / "_frames" / "osm-preview.png"
out.parent.mkdir(exist_ok=True)
im.save(out, optimize=True)

heights.sort()
fx = [v for line in d["f"] for v in line[0::2]]
fz = [v for line in d["f"] for v in line[1::2]]
fc = lm["fort"]
ang = sorted({int((math.degrees(math.atan2(z - fc["z"], x - fc["x"])) % 360) // 30) for x, z in zip(fx, fz)})
wr = d["w"][0][0] if d["w"] else []
print(f"image {W}x{H} -> {out.name}")
print(f"bounds x[{x0},{x1}] z[{z0},{z1}] units (1u=10m)")
print(f"buildings {len(d['b'])}: height units min {heights[0]} median {heights[len(heights)//2]} p95 {heights[int(len(heights)*.95)]} max {heights[-1]}; with courtyards {sum(1 for b in d['b'] if len(b) > 2)}; roof perimeter {perim:.0f}u")
print("roads by class", [sum(1 for r in d["r"] if r[0] == c) for c in range(4)], "bridges", sum(1 for r in d["r"] if r[1]))
print(f"water polys {len(d['w'])}: outer verts {len(wr)//2}, holes {len(d['w'][0])-1 if d['w'] else 0}, x[{min(wr[0::2]):.0f},{max(wr[0::2]):.0f}] z[{min(wr[1::2]):.0f},{max(wr[1::2]):.0f}]")
print(f"fort lines {len(d['f'])}: {len(fx)} pts, x[{min(fx):.0f},{max(fx):.0f}] z[{min(fz):.0f},{max(fz):.0f}], 30deg sectors covered {len(ang)}/12")
print("palat", lm["palat"], "| revolutiei", lm.get("revolutiei"))
