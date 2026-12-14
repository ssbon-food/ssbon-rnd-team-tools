#!/usr/bin/env python3
"""extension/ 폴더를 downloads/ssbon-review-collector.zip으로 묶어요 (zip 안 맨 위에 manifest.json)."""
import json, os, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'extension')
OUT = os.path.join(ROOT, 'downloads', 'ssbon-review-collector.zip')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
ver = json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf-8'))['version']
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, _, files in os.walk(SRC):
        for f in sorted(files):
            full = os.path.join(base, f)
            rel = os.path.relpath(full, SRC)
            zi = zipfile.ZipInfo(rel.replace(os.sep, '/'), date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = 0o644 << 16
            z.writestr(zi, open(full, 'rb').read())
print('built', os.path.relpath(OUT, ROOT), 'v' + ver)
