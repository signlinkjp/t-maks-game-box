#!/usr/bin/env python3
"""Build the iOS icon and launch-screen assets for T-maks Game Box.

Source of truth: downloads/tbox-icon-512.png (the same artwork the Android
launcher uses). Xcode 14+ needs one 1024 icon, but the asset catalog here keeps
the full legacy set as well so an older Xcode or an App Store icon check always
finds every size it asks for.

    python3 tools/make-ios-assets.py [--icon PATH]

Writes:
    ios/App/App/Assets.xcassets/AppIcon.appiconset/*
    ios/App/App/Assets.xcassets/Splash.imageset/*
"""
import argparse
import json
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_ICON = os.path.abspath(os.path.join(ROOT, '..', '..', 'downloads', 'tbox-icon-512.png'))
ASSETS = os.path.join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets')
ICONSET = os.path.join(ASSETS, 'AppIcon.appiconset')
SPLASHSET = os.path.join(ASSETS, 'Splash.imageset')
BRAND = (255, 176, 32)  # #ffb020, the lobby's gold

# (idiom, points, scale) — every entry the classic AppIcon catalog defines.
ICON_SIZES = [
    ('iphone', 20, 2), ('iphone', 20, 3),
    ('iphone', 29, 2), ('iphone', 29, 3),
    ('iphone', 40, 2), ('iphone', 40, 3),
    ('iphone', 60, 2), ('iphone', 60, 3),
    ('ipad', 20, 1), ('ipad', 20, 2),
    ('ipad', 29, 1), ('ipad', 29, 2),
    ('ipad', 40, 1), ('ipad', 40, 2),
    ('ipad', 76, 1), ('ipad', 76, 2),
    ('ipad', 83.5, 2),
    ('ios-marketing', 1024, 1),
]


def load_icon(path):
    if not os.path.exists(path):
        sys.exit(f'icon not found: {path}')
    image = Image.open(path).convert('RGB')
    side = min(image.size)
    left = (image.width - side) // 2
    top = (image.height - side) // 2
    return image.crop((left, top, left + side, top + side))


def write_icons(icon):
    os.makedirs(ICONSET, exist_ok=True)
    for name in os.listdir(ICONSET):
        if name.endswith('.png'):
            os.remove(os.path.join(ICONSET, name))

    # One master at 1024, then every catalog size from it.
    master = icon.resize((1024, 1024), Image.LANCZOS)
    images = []
    used = {}
    for idiom, points, scale in ICON_SIZES:
        pixels = int(round(points * scale))
        filename = f'AppIcon-{pixels}.png'
        if pixels not in used:
            master.resize((pixels, pixels), Image.LANCZOS).save(os.path.join(ICONSET, filename), 'PNG')
            used[pixels] = filename
        else:
            filename = used[pixels]
        size_text = f'{points:g}x{points:g}'
        entry = {'idiom': idiom, 'size': size_text, 'scale': f'{scale}x', 'filename': filename}
        images.append(entry)

    contents = {'images': images, 'info': {'version': 1, 'author': 'xcode'}}
    with open(os.path.join(ICONSET, 'Contents.json'), 'w', encoding='utf-8') as handle:
        json.dump(contents, handle, indent=2)
        handle.write('\n')
    print(f'AppIcon: {len(images)} entries, {len(used)} PNG files, master 1024×1024')


def rounded(image, radius_ratio=0.225):
    mask = Image.new('L', image.size, 0)
    draw = ImageDraw.Draw(mask)
    radius = int(image.width * radius_ratio)
    draw.rounded_rectangle([(0, 0), (image.width - 1, image.height - 1)], radius=radius, fill=255)
    out = Image.new('RGB', image.size, BRAND)
    out.paste(image, (0, 0), mask)
    return out


def write_splash(icon):
    os.makedirs(SPLASHSET, exist_ok=True)
    for name in os.listdir(SPLASHSET):
        if name.endswith('.png'):
            os.remove(os.path.join(SPLASHSET, name))

    images = []
    for scale, filename in ((1, 'splash-1366.png'), (2, 'splash-2732.png'), (3, 'splash-4098.png')):
        side = 1366 * scale
        canvas = Image.new('RGB', (side, side), BRAND)
        logo_side = int(side * 0.44)
        logo = rounded(icon.resize((logo_side, logo_side), Image.LANCZOS))
        offset = (side - logo_side) // 2
        canvas.paste(logo, (offset, offset))
        canvas.save(os.path.join(SPLASHSET, filename), 'PNG', optimize=True)
        images.append({'idiom': 'universal', 'scale': f'{scale}x', 'filename': filename})
    contents = {'images': images, 'info': {'version': 1, 'author': 'xcode'}}
    with open(os.path.join(SPLASHSET, 'Contents.json'), 'w', encoding='utf-8') as handle:
        json.dump(contents, handle, indent=2)
        handle.write('\n')
    print('Splash: 1366 / 2732 / 4098 on brand gold')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--icon', default=os.environ.get('TGB_ICON', DEFAULT_ICON))
    args = parser.parse_args()
    icon = load_icon(args.icon)
    write_icons(icon)
    write_splash(icon)


if __name__ == '__main__':
    main()
