"""Build brand + gear assets for PunctualVideo v3 from the original legacy files.

- Splits legacy/logo-galben.png into two pixel-aligned layers (white serif V + yellow
  aperture) so the aperture can be animated independently while the composite stays
  identical to the original logo.
- Generates PNG favicons / apple-touch-icon from the real aperture mark.
- Re-exports gear cut-outs with a tight alpha trim at higher resolution.
"""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LEGACY = ROOT / "legacy"
PUBLIC = ROOT / "public"
BRAND = PUBLIC / "brand"
GEAR = PUBLIC / "gear"
BRAND.mkdir(parents=True, exist_ok=True)
GEAR.mkdir(parents=True, exist_ok=True)


def alpha_bbox(im: Image.Image, threshold: int = 24):
    alpha = im.getchannel("A").point(lambda a: 255 if a > threshold else 0)
    return alpha.getbbox()


def build_logo() -> None:
    src = Image.open(LEGACY / "logo-galben.png").convert("RGBA")
    box = alpha_bbox(src, 40)
    assert box
    pad = 6
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(src.width, box[2] + pad), min(src.height, box[3] + pad))
    crop = src.crop(box)

    w, h = crop.size
    px = crop.load()

    # 1) Locate the aperture disc from strongly-yellow pixels (left half only, ignores stray specks)
    yellow = [
        (x, y)
        for y in range(h)
        for x in range(int(w * 0.62))
        if px[x, y][3] > 200 and px[x, y][0] > 180 and px[x, y][2] < 90 and y > h * 0.2
    ]
    min_x = min(p[0] for p in yellow)
    max_x = max(p[0] for p in yellow)
    min_y = min(p[1] for p in yellow)
    max_y = max(p[1] for p in yellow)
    cx_px = (min_x + max_x) / 2
    cy_px = (min_y + max_y) / 2
    radius = max(max_x - min_x, max_y - min_y) / 2 + 2.5
    # remove the tiny stray speck on top of the V serif in the source file
    for y in range(int(h * 0.12)):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and not (r > 200 and g > 200 and b > 200):
                px[x, y] = (0, 0, 0, 0)

    # 2) Geometric split: everything inside the disc -> aperture layer, rest -> V layer.
    v_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ap_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vpx = v_layer.load()
    apx = ap_layer.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            if (x - cx_px) ** 2 + (y - cy_px) ** 2 <= radius ** 2:
                apx[x, y] = (r, g, b, a)
            else:
                vpx[x, y] = (r, g, b, a)
    print(f"DISC center=({cx_px:.1f},{cy_px:.1f}) r={radius:.1f}")

    scale = 3  # upscale for crisp rendering on retina screens
    size = (w * scale, h * scale)
    for name, layer in (("logo-v.png", v_layer), ("logo-aperture.png", ap_layer)):
        layer.resize(size, Image.Resampling.LANCZOS).save(BRAND / name, optimize=True)

    ap_box = alpha_bbox(ap_layer, 40)
    assert ap_box
    cx = (ap_box[0] + ap_box[2]) / 2 / w * 100
    cy = (ap_box[1] + ap_box[3]) / 2 / h * 100
    print(f"LOGO crop {w}x{h} (ratio {w / h:.4f}) -> {size}")
    print(f"APERTURE center: {cx:.2f}% {cy:.2f}%  bbox={ap_box}")

    # Aperture-only square mark for favicons
    ap_only = ap_layer.crop(ap_box)
    side = max(ap_only.size)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.alpha_composite(ap_only, ((side - ap_only.width) // 2, (side - ap_only.height) // 2))
    sq.resize((512, 512), Image.Resampling.LANCZOS).save(BRAND / "aperture-mark.png", optimize=True)

    for size_px, name in ((32, "favicon-32.png"), (180, "apple-touch-icon.png")):
        bg = Image.new("RGBA", (size_px, size_px), (0, 0, 0, 255))
        inner = int(size_px * 0.74)
        mark = sq.resize((inner, inner), Image.Resampling.LANCZOS)
        bg.alpha_composite(mark, ((size_px - inner) // 2, (size_px - inner) // 2))
        bg.save(PUBLIC / name, optimize=True)
    print("FAVICONS written")


GEAR_MAP = [
    ("dji-mavic3.png", "dji-mavic-3.webp"),
    ("sony-fx6.png", "sony-ronin-rig.webp"),
    ("gopro.png", "gopro-hero-10.webp"),
]


def build_gear() -> None:
    for src_name, dst_name in GEAR_MAP:
        im = Image.open(LEGACY / src_name).convert("RGBA")
        box = alpha_bbox(im, 30)
        assert box
        im = im.crop(box)
        im.save(GEAR / dst_name, "WEBP", quality=90, method=6)
        print(f"GEAR {dst_name}: {im.size} {(GEAR / dst_name).stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    build_logo()
    build_gear()
