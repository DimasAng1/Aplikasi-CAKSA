#!/usr/bin/env python3
"""Membuat ikon dan splash CAKSA secara programatis.

Desain: kalender putih dengan pita kuning, titik-titik hari hijau
(satu titik koral sebagai hari ini), dan bintang berkilau kuning di
sudut kanan bawah — mengikuti ikon Kalender Berkilau di navigasi
tengah aplikasi. Warna mengikuti tema aplikasi (src/theme.ts).

Jalankan: python3 scripts/generate-icons.py
Hasil masuk ke folder assets/.
"""

import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")

# Warna tema aplikasi (src/theme.ts)
GREEN_TOP = (16, 168, 127)      # #10a87f
GREEN_BOTTOM = (10, 125, 95)    # #0a7d5f primaryDark
PRIMARY = (14, 159, 122)        # #0e9f7a
YELLOW = (255, 197, 61)         # #ffc53d
CORAL = (255, 122, 89)          # #ff7a59
INK = (18, 49, 43)              # #12312b
MUTED = (92, 122, 113)          # #5c7a71
BG_LIGHT = (244, 250, 246)      # #f4faf6
WHITE = (255, 255, 255)

SS = 4  # supersampling supaya tepi halus


def gradient(size, top, bottom):
    img = Image.new("RGB", (size, size))
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(size - 1, 1)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (size, y)], fill=color)
    return img


def sparkle_points(cx, cy, radius):
    """Bintang berkilau 4 ujung (seperti ikon Kalender Berkilau).

    Ujung luar di empat arah mata angin, titik dalam kecil di arah
    diagonal, dihubungkan garis lurus supaya tepinya cekung tajam.
    """
    points = []
    inner = radius * 0.20
    for i in range(8):
        angle = (i / 8) * 2 * math.pi - math.pi / 2
        r = radius if i % 2 == 0 else inner
        points.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    return points


def draw_mark(draw, cx, cy, width, mono=False):
    """Gambar kalender + bintang berpusat di (cx, cy), lebar kalender=width.

    mono=True menghasilkan siluet satu warna (putih) untuk ikon
    monokrom Android dan ikon notifikasi; titik hari jadi lubang
    transparan bila digambar di atas lapisan alfa.
    """
    w = width
    h = width
    x0, y0 = cx - w / 2, cy - h / 2
    x1, y1 = cx + w / 2, cy + h / 2
    radius = w * 0.13
    header_h = h * 0.26

    body = WHITE
    header = WHITE if mono else YELLOW
    ring = WHITE if mono else WHITE
    ring_outline = None if mono else GREEN_BOTTOM
    dot = (0, 0, 0, 0) if mono else PRIMARY
    dot_today = (0, 0, 0, 0) if mono else CORAL
    star = WHITE if mono else YELLOW

    # Cincin pengikat kalender (di belakang badan, menonjol ke atas)
    for fx in (0.26, 0.74):
        rx = x0 + w * fx
        rw = w * 0.085
        draw.rounded_rectangle(
            [rx - rw / 2, y0 - h * 0.13, rx + rw / 2, y0 + header_h * 0.55],
            radius=rw / 2,
            fill=ring,
            outline=ring_outline,
            width=max(2, int(w * 0.018)) if ring_outline else 1,
        )

    # Badan kalender
    draw.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=body)

    # Pita atas kalender
    draw.rounded_rectangle([x0, y0, x1, y0 + header_h], radius=radius, fill=header)
    draw.rectangle([x0, y0 + header_h - radius, x1, y0 + header_h], fill=header)

    # Titik-titik hari: 3 kolom x 2 baris, titik tengah koral (hari ini)
    dot_r = w * 0.068
    for row, fy in enumerate((0.52, 0.78)):
        for col, fx in enumerate((0.26, 0.5, 0.74)):
            dx, dy = x0 + w * fx, y0 + h * fy
            fill = dot_today if (row == 0 and col == 1) else dot
            draw.ellipse([dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r], fill=fill)

    # Bintang berkilau di sudut kanan bawah
    star_r = w * 0.24
    pts = sparkle_points(x1, y1, star_r)
    if not mono:
        # Garis tepi putih supaya bintang terpisah dari latar hijau
        outline_pts = sparkle_points(x1, y1, star_r * 1.14)
        draw.polygon(outline_pts, fill=WHITE)
    draw.polygon(pts, fill=star)


def save(img, name):
    path = os.path.join(ASSETS, name)
    img.save(path)
    print(name, img.size)


def make_icon():
    size = 1024 * SS
    img = gradient(size, GREEN_TOP, GREEN_BOTTOM).convert("RGBA")
    draw = ImageDraw.Draw(img)
    draw_mark(draw, size / 2, size / 2 + size * 0.02, size * 0.52)
    save(img.resize((1024, 1024), Image.LANCZOS).convert("RGB"), "icon.png")
    return img


def make_adaptive():
    size = 1024 * SS
    # Latar: gradasi hijau penuh
    bg = gradient(size, GREEN_TOP, GREEN_BOTTOM)
    save(bg.resize((1024, 1024), Image.LANCZOS), "android-icon-background.png")
    # Depan: tanda di zona aman tengah, latar transparan
    fg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw_mark(ImageDraw.Draw(fg), size / 2, size / 2 + size * 0.015, size * 0.40)
    save(fg.resize((1024, 1024), Image.LANCZOS), "android-icon-foreground.png")
    # Monokrom: siluet putih satu warna
    mono = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw_mark(ImageDraw.Draw(mono), size / 2, size / 2 + size * 0.015, size * 0.40, mono=True)
    save(mono.resize((1024, 1024), Image.LANCZOS), "android-icon-monochrome.png")
    # Ikon notifikasi Android: siluet putih kecil
    save(mono.resize((96, 96), Image.LANCZOS), "notification-icon.png")


def load_font(weight, size):
    candidates = [
        os.path.join(
            ROOT, "node_modules", "@expo-google-fonts", "plus-jakarta-sans",
            weight, f"PlusJakartaSans_{weight}.ttf",
        ),
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def make_splash():
    size = 1024 * 2
    img = Image.new("RGB", (size, size), BG_LIGHT)
    draw = ImageDraw.Draw(img)

    # Lencana hijau membulat berisi tanda kalender
    badge = size * 0.34
    bx0, by0 = (size - badge) / 2, size * 0.16
    bx1, by1 = bx0 + badge, by0 + badge
    badge_img = gradient(int(badge), GREEN_TOP, GREEN_BOTTOM)
    mask = Image.new("L", (int(badge), int(badge)), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, badge, badge], radius=badge * 0.24, fill=255
    )
    img.paste(badge_img, (int(bx0), int(by0)), mask)
    draw = ImageDraw.Draw(img)
    draw_mark(draw, size / 2, (by0 + by1) / 2 + badge * 0.02, badge * 0.56)

    # Nama dan kepanjangan
    title_font = load_font("800ExtraBold", int(size * 0.105))
    sub_font = load_font("600SemiBold", int(size * 0.042))
    title = "CAKSA"
    sub = "Cakap Kuasai Bahasa"
    ty = by1 + size * 0.055
    tw = draw.textlength(title, font=title_font)
    draw.text(((size - tw) / 2, ty), title, font=title_font, fill=INK)
    sy = ty + size * 0.125
    sw = draw.textlength(sub, font=sub_font)
    draw.text(((size - sw) / 2, sy), sub, font=sub_font, fill=MUTED)

    save(img.resize((1024, 1024), Image.LANCZOS), "splash-icon.png")


def make_favicon(icon_big):
    save(icon_big.resize((196, 196), Image.LANCZOS), "favicon.png")


if __name__ == "__main__":
    os.makedirs(ASSETS, exist_ok=True)
    icon = make_icon()
    make_adaptive()
    make_splash()
    make_favicon(icon)
