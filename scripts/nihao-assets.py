#!/usr/bin/env python3
"""Builds what nihao/ needs from outside: stroke order and small fonts.

Usage: python3 scripts/nihao-assets.py <sources>
Needs fonttools and brotli, and node. <sources> holds
  hanzi-writer-data/   npm pack hanzi-writer-data, unpacked           (Arphic Public License)
  kanjivg/             github.com/KanjiVG/kanjivg                     (CC BY-SA 3.0)
  fonts/               SpaceGrotesk, NotoSansSC, NotoSansHK, NotoSansJP, NotoSansKR and NotoSansGurmukhi .ttf,
                       the variable fonts from github.com/google/fonts (OFL)
Run it again after adding characters to a language file: the fonts hold only the
characters that the lessons use."""
import json, re, subprocess, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC, APP = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'nihao'

def written(lang):
    """The characters of every 'write' and 'kana' lesson of a language."""
    js = ("const N=require('./lang/common.js');globalThis.NIHAO=N;require('./lang/%s.js');"
          "const o=[];for(const b of N.langs[0].script){if(b.k==='write')b.rows.forEach(r=>o.push(r[0]));"
          "if(b.k==='kana')b.rows.forEach(r=>o.push(...r[0],...r[1]));}console.log(JSON.stringify(o))") % lang
    out = json.loads(subprocess.check_output(['node', '-e', js], cwd=APP))
    return [c for c in dict.fromkeys(out) if c.strip('\u3000 ')]

def save(name, note, data):
    body = ',\n'.join(f'  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in data.items())
    (APP / 'data' / name).write_text(f'/* {note}\n   Written by scripts/nihao-assets.py. */\n(window.NIHAO_STROKES = window.NIHAO_STROKES || {{}}).{name[8:-3]} = {{\n{body}\n}};\n')
    print(name, len(data), 'characters')

(APP / 'data').mkdir(exist_ok=True); (APP / 'fonts').mkdir(exist_ok=True)

# Mandarin and Cantonese: an outline for every stroke, and the line the pen takes through it (1024 units, y upwards from -124)
for lang in ('zh', 'yue'):
    zh = {}
    for c in written(lang):
        d = json.loads((SRC / 'hanzi-writer-data' / f'{c}.json').read_text())
        zh[c] = {'o': d['strokes'], 'm': ['M' + 'L'.join(f'{x} {y}' for x, y in m) for m in d['medians']]}
    save(f'strokes-{lang}.js', 'Stroke order from Make Me a Hanzi, through hanzi-writer-data. Copyright Arphic Technology, licensed under ARPHICPL.TXT beside this file.', zh)

# Japanese: the pen line only (109 units)
ja = {c: re.findall(r'<path[^>]*? d="([^"]+)"', (SRC / 'kanjivg' / 'kanji' / f'{ord(c):05x}.svg').read_text()) for c in written('ja')}
save('strokes-ja.js', 'Stroke order from KanjiVG, copyright Ulrich Apel, licensed under CC BY-SA 3.0. https://kanjivg.tagaini.net', ja)

# Fonts
def shrink(src, out, text='', ranges=(), wght=None):
    f = TTFont(SRC / 'fonts' / src)
    pins = {a.axisTag: (wght if a.axisTag == 'wght' else a.defaultValue) for a in f['fvar'].axes if not (a.axisTag == 'wght' and wght is None)}
    if pins: f = instantiateVariableFont(f, pins)
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*'] if ranges else ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']
    s = subset.Subsetter(o); s.populate(unicodes=[u for a, b in ranges for u in range(a, b + 1)], text=text); s.subset(f)
    subset.save_font(f, APP / 'fonts' / out, o); print(out, (APP / 'fonts' / out).stat().st_size)

chars = lambda l: ''.join(sorted({c for c in (APP / 'lang' / f'{l}.js').read_text() if ord(c) > 0x2E7F or 0x1100 <= ord(c) < 0x1200}))
blocks = ''.join(chr(0xAC00 + (a * 21 + b) * 28 + c) for a in (0, 2, 3, 5, 6, 7, 9, 11, 12, 18) for b in (0, 4, 8, 13, 18, 20) for c in (0, 1, 4, 8, 16, 17, 21))
shrink('SpaceGrotesk.ttf', 'space-grotesk.woff2', ranges=[(0x20, 0x17F), (0x1A0, 0x1A1), (0x1AF, 0x1B0), (0x1CD, 0x1DC), (0x1E00, 0x1EFF), (0x2010, 0x2026), (0x2190, 0x2193)])
shrink('NotoSansSC.ttf', 'zh.woff2', chars('zh'), wght=500)
shrink('NotoSansHK.ttf', 'yue.woff2', chars('yue'), wght=500)
shrink('NotoSansJP.ttf', 'ja.woff2', chars('ja'), wght=500)
shrink('NotoSansKR.ttf', 'ko.woff2', chars('ko') + blocks, wght=500)
shrink('NotoSansGurmukhi.ttf', 'pa.woff2', ranges=[(0x0A00, 0x0A7F), (0x200C, 0x200D), (0x25CC, 0x25CC), (0x20, 0x7E)], wght=500)
