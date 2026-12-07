"""Builds responsive WebP files in public/img/ from the Instagram originals in research/ig/full/.

Run from the project folder:  python scripts/optimise_images.py
Writes public/img/<key>-<width>.webp and src/images.json ({key: [width, height, [widths]]}).
"""
import json, os
from PIL import Image, ImageOps

SRC = 'research/ig/full'
OUT = 'public/img'
WIDTHS = [480, 800, 1200, 1600]

PICK = {
    # key: source file stem
    'kitchen-1': 'DRIZIGdjECb-01', 'kitchen-2': 'DRIZIGdjECb-02', 'kitchen-3': 'DRIZIGdjECb-03',
    'kitchen-4': 'DRIZIGdjECb-04', 'kitchen-5': 'DRIZIGdjECb-05', 'kitchen-6': 'DRIZIGdjECb-06',
    'warehouse-1': 'DQ7c75GjFDF-01', 'warehouse-2': 'DQ7c75GjFDF-02', 'warehouse-3': 'DQ7c75GjFDF-03',
    'warehouse-4': 'DQ7c75GjFDF-05', 'warehouse-5': 'DQ7c75GjFDF-06', 'warehouse-6': 'DQ7c75GjFDF-07',
    'warehouse-7': 'DQ7c75GjFDF-08', 'warehouse-8': 'DQ7c75GjFDF-10',
    'stair-1': 'DFw1RAHtj8C-04', 'stair-2': 'DFw1RAHtj8C-03', 'stair-3': 'DFw1RAHtj8C-02',
    'stair-4': 'DFw1RAHtj8C-01', 'stair-5': 'DFw1RAHtj8C-05', 'stair-6': 'DFw1RAHtj8C-06',
    'stair-7': 'DFw1RAHtj8C-07', 'stair-8': 'DFw1RAHtj8C-08',
    'bath-lux-1': 'DD2R5FTNwkp-01', 'bath-lux-2': 'DD2R5FTNwkp-02', 'bath-lux-3': 'DD2R5FTNwkp-04', 'bath-lux-4': 'DD2R5FTNwkp-03',
    'basement-garden-1': 'DHo0xx6t8Lt-01', 'basement-garden-2': 'DHo0xx6t8Lt-02', 'basement-garden-3': 'DHo0xx6t8Lt-03',
    'basement-garden-4': 'DHo0xx6t8Lt-04', 'basement-garden-5': 'DHo0xx6t8Lt-07', 'basement-garden-6': 'DHo0xx6t8Lt-06',
    'courtyard-1': 'DeaCoHREW1L-01', 'courtyard-2': 'DeaCoHREW1L-03', 'courtyard-3': 'DeaCoHREW1L-05', 'courtyard-4': 'DeaCoHREW1L-07',
    'dalston-1': 'DcjRVwWClO8-02', 'dalston-2': 'DcjRVwWClO8-01', 'dalston-3': 'DcjRVwWClO8-03',
    'dalston-4': 'DcjRVwWClO8-05', 'dalston-5': 'DcjRVwWClO8-10', 'dalston-6': 'DcjRVwWClO8-04',
    'micro-pink-1': 'DY7d1cCitrI-01', 'micro-pink-2': 'DY7d1cCitrI-02', 'micro-pink-3': 'DY7d1cCitrI-03',
    'micro-pink-4': 'DY7d1cCitrI-04', 'micro-pink-5': 'DY7d1cCitrI-06', 'micro-pink-6': 'DY7d1cCitrI-07',
    'micro-stone-1': 'DRNDHLFDGij-02', 'micro-stone-2': 'DRNDHLFDGij-07', 'micro-stone-3': 'DRNDHLFDGij-03',
    'micro-stone-4': 'DRNDHLFDGij-04', 'micro-stone-5': 'DRNDHLFDGij-05', 'micro-stone-6': 'DRNDHLFDGij-06',
    'micro-stone-7': 'DRNDHLFDGij-01', 'micro-stone-8': 'DRNDHLFDGij-08', 'micro-stone-9': 'DRNDHLFDGij-10',
    'micro-stone-10': 'DRNDHLFDGij-15', 'micro-stone-11': 'DRNDHLFDGij-13',
    'studio-1': 'C6E0oeDoMHg-01', 'studio-2': 'C6E0oeDoMHg-02',
    'shop-1': 'C521e3joh_1-02', 'shop-2': 'C521e3joh_1-03', 'shop-3': 'C521e3joh_1-01', 'shop-4': 'C521e3joh_1-05',
}

os.makedirs(OUT, exist_ok=True)
manifest = {}
for key, stem in PICK.items():
    im = ImageOps.exif_transpose(Image.open(f'{SRC}/{stem}.jpg')).convert('RGB')
    w, h = im.size
    made = []
    for tw in WIDTHS:
        tw = min(tw, w)
        if made and tw <= made[-1]:
            break
        r = im.resize((tw, round(h * tw / w)), Image.LANCZOS) if tw < w else im
        r.save(f'{OUT}/{key}-{tw}.webp', 'WEBP', quality=74, method=6)
        made.append(tw)
    manifest[key] = [w, h, made]

# Open Graph image (1200x630 JPEG crop of the hero)
og = ImageOps.fit(ImageOps.exif_transpose(Image.open(f'{SRC}/DRIZIGdjECb-01.jpg')).convert('RGB'), (1200, 630), Image.LANCZOS, centering=(0.5, 0.45))
og.save('public/og-image.jpg', 'JPEG', quality=82, optimize=True, progressive=True)

with open('src/images.json', 'w') as f:
    json.dump(manifest, f, indent=0)
print(len(manifest), 'images')
