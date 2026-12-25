#!/usr/bin/env python3
"""Generate 1200x630 Open Graph images for Full Art Hunter Reviews.

Usage: python3 scripts/og_images.py manifest.json out_dir
"""
import json
import math
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
ROOT = "/workspace"
SYMBOL = f"{ROOT}/work/fullarthunter-reviews/src/assets/img/fa-symbol.png"
F_COND_B = f"{ROOT}/.fonts/BarlowCondensed-Bold.ttf"
F_COND_SB = f"{ROOT}/.fonts/BarlowCondensed-SemiBold.ttf"
F_COND_M = f"{ROOT}/.fonts/BarlowCondensed-Medium.ttf"
F_MONO = f"{ROOT}/.fonts/JetBrainsMono-Regular.ttf"

BG0 = (13, 10, 26)
NAVY = (21, 17, 42)
PURPLE = (106, 79, 224)
PURPLE_L = (154, 134, 255)
GOLD = (255, 184, 0)
GOLD_L = (255, 226, 122)
MINT = (109, 255, 194)
WHITE = (245, 242, 255)
TEXT = (201, 194, 227)


def font(path, size):
    return ImageFont.truetype(path, size)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient_bg():
    img = Image.new("RGB", (W, H), BG0)
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        row = lerp(BG0, (30, 22, 66), t ** 1.25)
        for x in range(W):
            px[x, y] = row
    # purple glow top right
    glow = Image.new("L", (W, H), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((760, -260, 1400, 380), fill=120)
    gd.ellipse((-260, 380, 320, 900), fill=70)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    overlay = Image.new("RGB", (W, H), PURPLE)
    img = Image.composite(Image.blend(img, overlay, 0.55), img, glow)
    return img


def add_grid(img):
    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, W, 60):
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 9), width=1)
    for y in range(0, H, 60):
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 9), width=1)
    # top accent bar
    for x in range(W):
        t = x / W
        if t < 0.55:
            c = lerp(PURPLE, GOLD, t / 0.55)
        else:
            c = lerp(GOLD, MINT, (t - 0.55) / 0.45)
        d.line([(x, 0), (x, 6)], fill=c + (255,))
    return img


def spark(d, cx, cy, r, color=GOLD_L, alpha=220):
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i
        rr = r if i % 2 == 0 else r * 0.24
        pts.append((cx + math.cos(ang) * rr, cy + math.sin(ang) * rr))
    d.polygon(pts, fill=color + (alpha,))


def wrap(d, text, fnt, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=fnt) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def build(item, out_path):
    img = add_grid(gradient_bg())
    d = ImageDraw.Draw(img, "RGBA")

    # brand row
    sym = Image.open(SYMBOL).convert("RGBA")
    sh = 78
    sw = int(sym.width * sh / sym.height)
    sym = sym.resize((sw, sh), Image.LANCZOS)
    img.paste(sym, (64, 52), sym)
    d.text((64 + sw + 18, 52), "FULL ART HUNTER", font=font(F_COND_SB, 40), fill=WHITE)
    d.text((64 + sw + 20, 100), "R E V I E W S   &   G U I D E S", font=font(F_MONO, 15), fill=GOLD_L)

    # kicker chip
    kick = item.get("kicker", "GUIDE").upper()
    kf = font(F_MONO, 17)
    kw = d.textlength(kick, font=kf)
    d.rounded_rectangle((64, 168, 64 + kw + 34, 168 + 38), radius=19, fill=(106, 79, 224, 90), outline=(255, 184, 0, 150), width=2)
    d.text((64 + 17, 178), kick, font=kf, fill=GOLD_L)

    # title
    title = item.get("title", "")
    max_w = W - 128 - 60
    size = 92
    tf = font(F_COND_B, size)
    lines = wrap(d, title, tf, max_w)
    while (len(lines) > 3 or any(d.textlength(l, font=tf) > max_w for l in lines)) and size > 54:
        size -= 4
        tf = font(F_COND_B, size)
        lines = wrap(d, title, tf, max_w)
    lines = lines[:3]
    y = 236
    lh = int(size * 1.04)
    for i, line in enumerate(lines):
        # last line's final word in gold
        d.text((64, y), line, font=tf, fill=WHITE if i < len(lines) - 1 else GOLD_L)
        y += lh

    # sub
    sub = item.get("sub", "")
    sf = font(F_COND_M, 30)
    slines = wrap(d, sub, sf, W - 128 - 180)[:2]
    sy = max(y + 18, 486)
    for line in slines:
        d.text((64, sy), line, font=sf, fill=TEXT)
        sy += 36

    # bottom rule + url
    d.line([(64, H - 76), (W - 64, H - 76)], fill=(255, 255, 255, 40), width=1)
    d.text((64, H - 58), "fullarthunter-reviews.vercel.app", font=font(F_MONO, 19), fill=GOLD_L)
    rt = "PRICES CHECKED DEC 2026"
    rw = d.textlength(rt, font=font(F_MONO, 15))
    d.text((W - 64 - rw, H - 55), rt, font=font(F_MONO, 15), fill=(147, 138, 179))

    # decorative sparks
    spark(d, W - 110, 128, 20)
    spark(d, W - 64, 196, 10, MINT, 180)
    spark(d, W - 190, 62, 8, PURPLE_L, 200)

    img.save(out_path, "PNG", optimize=True)


def main():
    manifest = json.load(open(sys.argv[1]))
    out_dir = sys.argv[2]
    for item in manifest:
        build(item, f"{out_dir}/{item['file']}")
    print(f"OG images: {len(manifest)} written to {out_dir}")


if __name__ == "__main__":
    main()
