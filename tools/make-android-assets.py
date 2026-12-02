#!/usr/bin/env python3
"""Builds the Android launcher icons and splash screens from the box artwork.

Run after `npx cap add android` (and any time the artwork changes):
    python3 tools/make-android-assets.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT.parent.parent
SRC = WORKSPACE / "downloads" / "tbox-icon-512.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

# Android launcher icon sizes (legacy + adaptive foreground)
LEGACY = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
FOREGROUND = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
SPLASH = {"mdpi": 320, "hdpi": 480, "xhdpi": 720, "xxhdpi": 960, "xxxhdpi": 1280}
BRAND = (255, 176, 32)


def squared(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    side = min(img.size)
    left = (img.width - side) // 2
    top = (img.height - side) // 2
    return img.crop((left, top, left + side, top + side))


def main() -> None:
    if not SRC.exists():
        raise SystemExit(f"missing {SRC}")
    with Image.open(SRC) as raw:
        icon = squared(raw)

    for density, size in LEGACY.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        icon.resize((size, size), Image.LANCZOS).save(folder / "ic_launcher.png", "PNG", optimize=True)
        icon.resize((size, size), Image.LANCZOS).save(folder / "ic_launcher_round.png", "PNG", optimize=True)

        # Adaptive foreground: Android crops ~18% on each side, so the artwork
        # sits inside a safe zone on a transparent square.
        fg_size = FOREGROUND[density]
        canvas = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
        inner = int(fg_size * 0.64)
        art = icon.resize((inner, inner), Image.LANCZOS)
        canvas.alpha_composite(art, ((fg_size - inner) // 2, (fg_size - inner) // 2))
        canvas.save(folder / "ic_launcher_foreground.png", "PNG", optimize=True)

    # Splash: warm brand background with the icon in the middle (Capacitor reads
    # drawable/splash.png and the orientation variants).
    for density, width in SPLASH.items():
        height = int(width * 1.9)
        canvas = Image.new("RGB", (width, height), BRAND)
        draw = ImageDraw.Draw(canvas)
        draw.rectangle([0, 0, width, height], fill=BRAND)
        art = icon.resize((int(width * 0.34),) * 2, Image.LANCZOS)
        canvas.paste(art, ((width - art.width) // 2, (height - art.height) // 2), art)
        canvas.save(RES / f"drawable-port-{density}" / "splash.png", "PNG")
        landscape = Image.new("RGB", (height, width), BRAND)
        landscape.paste(art, ((height - art.width) // 2, (width - art.height) // 2), art)
        landscape.save(RES / f"drawable-land-{density}" / "splash.png", "PNG")

    base = Image.new("RGB", (480, 800), BRAND)
    art = icon.resize((160, 160), Image.LANCZOS)
    base.paste(art, ((480 - 160) // 2, (800 - 160) // 2), art)
    base.save(RES / "drawable" / "splash.png", "PNG")
    (RES / "drawable" / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n'
        '    <solid android:color="#FFB020" />\n</shape>\n'
    )
    (RES / "values" / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFB020</color>\n</resources>\n'
    )
    print("android icons + splash written")


if __name__ == "__main__":
    main()
