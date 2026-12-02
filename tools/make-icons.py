#!/usr/bin/env python3
"""Builds the lobby icons and brand images from the game repositories.

Reads catalog/catalog.json:
  game.iconSource  → www/icons/{id}.webp   (256×256, square-cropped)
and the box artwork in downloads/:
  downloads/tbox-icon-512.png          → www/brand/icon-512.webp, www/brand/icon-192.png
  downloads/tbox-feature-1024x500.png  → www/brand/feature.webp

The game repositories are only read, never written.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT.parent.parent  # /workspace


def read_catalog() -> dict:
    return json.loads((ROOT / "catalog" / "catalog.json").read_text(encoding="utf-8"))


def square(img: Image.Image, size: int) -> Image.Image:
    img = img.convert("RGBA")
    side = min(img.size)
    left = (img.width - side) // 2
    top = (img.height - side) // 2
    img = img.crop((left, top, left + side, top + side))
    return img.resize((size, size), Image.LANCZOS)


def save_webp(img: Image.Image, path: Path, quality: int = 88) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)
    return path.stat().st_size


def make_icon(source: Path, target: Path, size: int = 256) -> tuple[bool, int]:
    if not source.exists():
        return False, 0
    with Image.open(source) as img:
        out = square(img, size)
    return True, save_webp(out, target)


def main() -> int:
    catalog = read_catalog()
    icons_dir = ROOT / "www" / "icons"
    brand_dir = ROOT / "www" / "brand"
    icons_dir.mkdir(parents=True, exist_ok=True)
    brand_dir.mkdir(parents=True, exist_ok=True)

    total = 0
    missing = []
    for game in catalog["games"]:
        source = WORKSPACE / game["iconSource"]
        target = ROOT / "www" / game["icon"]
        ok, size = make_icon(source, target)
        if not ok:
            missing.append(game["id"])
            print(f"  ! {game['id']}: icon source not found ({game['iconSource']})")
            continue
        total += size
        print(f"  {game['id']:<12} {size / 1024:6.1f} KB  ← {game['iconSource']}")

    icon_src = WORKSPACE / "downloads" / "tbox-icon-512.png"
    feature_src = WORKSPACE / "downloads" / "tbox-feature-1024x500.png"
    if icon_src.exists():
        with Image.open(icon_src) as img:
            total += save_webp(square(img, 512), brand_dir / "icon-512.webp", 90)
            square(img, 192).save(brand_dir / "icon-192.png", "PNG", optimize=True)
            total += (brand_dir / "icon-192.png").stat().st_size
            # Android launcher icons live under android/app/src/main/res/* — the
            # android build copies these from www/brand via tools/sync-android-icons.py.
            for density, px in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
                d = brand_dir / "android" / f"mipmap-{density}"
                d.mkdir(parents=True, exist_ok=True)
                square(img, px).save(d / "ic_launcher.png", "PNG", optimize=True)
    if feature_src.exists():
        with Image.open(feature_src) as img:
            out = img.convert("RGB").resize((1024, 500), Image.LANCZOS)
            total += save_webp(out, brand_dir / "feature.webp", 86)
    else:
        missing.append("brand/feature")

    print(f"icons+brand: {total / 1024:.1f} KB total")
    if missing:
        print(f"missing icons: {', '.join(missing)}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
