"""Optimize legacy PunctualVideo media assets into WebP and generate OG cover."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
LEGACY = ROOT / "legacy"
PUBLIC = ROOT / "public"
PHOTOS_OUT = PUBLIC / "photos"
GEAR_OUT = PUBLIC / "gear"

PHOTOS_OUT.mkdir(parents=True, exist_ok=True)
GEAR_OUT.mkdir(parents=True, exist_ok=True)

GEAR_MAP = [
    ("sony-fx6.png", "sony-ronin-rig.webp"),
    ("dji-mavic3.png", "dji-mavic-3.webp"),
    ("gopro.png", "gopro-hero-10.webp"),
]

PHOTO_MAP = [
    ("photo-01.webp", "WhatsApp Image 2025-12-17 at 15.34.04 (1).jpeg", "Roma la Apus — Forumul Roman & Colosseum", "landscape"),
    ("photo-02.webp", "WhatsApp Image 2025-12-17 at 15.34.04.jpeg", "Arcul lui Constantin — Fotografie de Arhitectură", "landscape"),
    ("photo-03.webp", "WhatsApp Image 2025-12-17 at 15.34.04 (2).jpeg", "Detalii Botanice în Lumină Naturală", "landscape"),
    ("photo-04.webp", "WhatsApp Image 2025-12-17 at 15.17.15 (3).jpeg", "Insula Bled & Alpii Julieni — Cadru de Toamnă", "landscape"),
    ("photo-05.webp", "WhatsApp Image 2025-12-17 at 15.17.15 (4).jpeg", "Lebede pe Lac — Compoziție Minimalistă", "landscape"),
    ("photo-06.webp", "WhatsApp Image 2025-12-17 at 15.17.14 (2).jpeg", "Concert Live — Show de Lumini și Lasere", "concerts"),
    ("photo-07.webp", "WhatsApp Image 2025-12-17 at 15.17.15 (2).jpeg", "Spectacol Laser — Energie Live", "concerts"),
    ("photo-08.webp", "WhatsApp Image 2025-07-01 at 17.20.50.jpeg", "Atmosferă de Scenă în Lumină Albastră", "concerts"),
    ("photo-09.webp", "WhatsApp Image 2025-03-17 at 22.22.42 (2).jpeg", "Coregrafie de Scenă — Ansamblu", "events"),
    ("photo-10.webp", "WhatsApp Image 2025-03-17 at 22.22.42 (3).jpeg", "Dans Contemporan — Mișcare Înghețată", "events"),
    ("photo-11.webp", "WhatsApp Image 2025-03-17 at 22.22.42.jpeg", "Spectacol Coregrafic de Grup", "events"),
    ("photo-12.webp", "WhatsApp Image 2025-12-17 at 15.17.14 (1).jpeg", "Dans de Societate — Eleganță pe Scenă", "events"),
    ("photo-13.webp", "WhatsApp Image 2025-12-17 at 15.29.01.jpeg", "Interpretare Vocală și Pian Live", "portraits"),
    ("photo-14.webp", "WhatsApp Image 2025-12-17 at 15.34.05.jpeg", "Portret de Scenă — Solist Vocal", "portraits"),
    ("photo-15.webp", "WhatsApp Image 2025-03-16 at 22.22.02 (1).jpeg", "Recital Live — Expresie Vocală", "portraits"),
    ("photo-16.webp", "WhatsApp Image 2025-03-17 at 22.22.42 (1).jpeg", "Solistă pe Scenă — Lumină Dramatică", "portraits"),
    ("photo-17.webp", "WhatsApp Image 2025-07-01 at 17.18.41.jpeg", "Artistă Live — Portret Vertical", "portraits"),
    ("photo-18.webp", "WhatsApp Image 2025-03-16 at 19.01.48.jpeg", "Portret Editorial de Eveniment", "portraits"),
    ("photo-19.webp", "WhatsApp Image 2025-12-17 at 15.17.14.jpeg", "Recital de Pian în Sala de Spectacol", "portraits"),
    ("photo-20.webp", "WhatsApp Image 2025-07-01 at 17.18.40.jpeg", "Formație Live — Cadru Larg de Scenă", "concerts"),
    ("photo-21.webp", "WhatsApp Image 2025-03-16 at 22.22.02.jpeg", "Ansamblu Muzical pe Scenă", "concerts"),
    ("photo-22.webp", "WhatsApp Image 2025-12-17 at 15.17.15 (1).jpeg", "Atmosferă și Public la Concert", "concerts"),
    ("photo-23.webp", "WhatsApp Image 2025-12-17 at 15.17.15.jpeg", "Siluetă în Contralumină pe Scenă", "concerts"),
    ("photo-24.webp", "WhatsApp Image 2025-09-14 at 15.42.23.jpeg", "TEDx Mețianu Street Youth Arad — Speaker", "events"),
    ("photo-25.webp", "WhatsApp Image 2025-09-14 at 15.44.05.jpeg", "Conferință & Eveniment Educațional", "events"),
    ("photo-26.webp", "WhatsApp Image 2025-03-16 at 22.10.49.jpeg", "Moment Emoționant în Culise / Eveniment", "events"),
]


def resize_long_edge(img: Image.Image, max_edge: int) -> Image.Image:
    w, h = img.size
    if max(w, h) <= max_edge:
        return img
    if w >= h:
        new_w = max_edge
        new_h = max(1, round(h * (max_edge / w)))
    else:
        new_h = max_edge
        new_w = max(1, round(w * (max_edge / h)))
    return img.resize((new_w, new_h), Image.Resampling.LANCZOS)


def process_gear() -> None:
    total_src = 0
    total_dst = 0
    for src_name, dst_name in GEAR_MAP:
        src_path = LEGACY / src_name
        dst_path = GEAR_OUT / dst_name
        total_src += src_path.stat().st_size
        with Image.open(src_path) as im:
            rgba = ImageOps.exif_transpose(im).convert("RGBA")
            resized = resize_long_edge(rgba, 700)
            resized.save(dst_path, "WEBP", quality=88, method=6)
            total_dst += dst_path.stat().st_size
            print(f"GEAR {dst_name}: {resized.width}x{resized.height} ({dst_path.stat().st_size/1024:.1f} KB)")
    print(f"Gear total: {total_src/1024:.1f} KB -> {total_dst/1024:.1f} KB")


def process_photos() -> None:
    total_src = 0
    total_dst = 0
    for dst_name, src_name, title, category in PHOTO_MAP:
        src_path = LEGACY / src_name
        dst_path = PHOTOS_OUT / dst_name
        total_src += src_path.stat().st_size
        with Image.open(src_path) as im:
            rgb = ImageOps.exif_transpose(im).convert("RGB")
            resized = resize_long_edge(rgb, 1400)
            resized.save(dst_path, "WEBP", quality=82, method=6)
            total_dst += dst_path.stat().st_size
            print(f"PHOTO {dst_name} | {resized.width}x{resized.height} | {category} | {dst_path.stat().st_size/1024:.1f} KB | {title}")
    print(f"Photos total: {total_src/1024:.1f} KB -> {total_dst/1024:.1f} KB (saved {(total_src-total_dst)/1024:.1f} KB)")


def generate_og_cover() -> None:
    w, h = 1200, 630
    canvas = Image.new("RGBA", (w, h), (9, 9, 11, 255))

    bg_photo = PHOTOS_OUT / "photo-01.webp"
    with Image.open(bg_photo) as im:
        fitted = ImageOps.fit(im.convert("RGBA"), (740, h), method=Image.Resampling.LANCZOS)
        # Apply horizontal fade mask from transparent on left to subtle on right
        alpha_mask = Image.new("L", (740, h), 0)
        mask_draw = ImageDraw.Draw(alpha_mask)
        for x in range(740):
            # Smooth ramp from 0 to 165 opacity
            t = x / 740.0
            a = int(165 * (t ** 1.4))
            mask_draw.line([(x, 0), (x, h)], fill=a)
        fitted.putalpha(alpha_mask)
        canvas.alpha_composite(fitted, (w - 740, 0))

    # Soft radial amber aurora spotlight (Gaussian blurred)
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.ellipse((-100, -80, 540, 560), fill=(245, 158, 11, 56))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=95))
    canvas = Image.alpha_composite(canvas, overlay)

    text_draw = ImageDraw.Draw(canvas)
    # Minimal brand badge rectangle border
    text_draw.rounded_rectangle([(72, 116), (262, 154)], radius=19, fill=(24, 24, 27, 230), outline=(245, 158, 11, 110), width=1)

    try:
        font_bold = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 62)
        font_sub = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 28)
        font_pill = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 18)
        font_meta = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 18)
    except OSError:
        font_bold = ImageFont.load_default()
        font_sub = ImageFont.load_default()
        font_pill = ImageFont.load_default()
        font_meta = ImageFont.load_default()

    text_draw.text((92, 124), "PUNCTUAL.VIDEO", font=font_pill, fill=(251, 191, 36, 255))
    text_draw.text((72, 190), "Filmări 4K &", font=font_bold, fill=(250, 250, 250, 255))
    text_draw.text((72, 266), "Producție Video", font=font_bold, fill=(251, 191, 36, 255))
    text_draw.text((72, 366), "Dronă · Spoturi Comerciale · Evenimente · Fotografie", font=font_sub, fill=(212, 212, 216, 255))
    text_draw.text((72, 488), "ARAD · TIMIȘOARA · ORADEA · CLUJ · DEVA · ALBA · SIBIU", font=font_meta, fill=(161, 161, 170, 255))

    out_path = PUBLIC / "og-cover.jpg"
    canvas.convert("RGB").save(out_path, "JPEG", quality=88, optimize=True)
    print(f"OG COVER: {out_path.name} 1200x630 ({out_path.stat().st_size/1024:.1f} KB)")


if __name__ == "__main__":
    process_gear()
    process_photos()
    generate_og_cover()
