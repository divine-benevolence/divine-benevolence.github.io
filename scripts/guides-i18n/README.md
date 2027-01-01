# Languages in the guides

Every guide is written in English. `assets/js/i18n.js`, the same file in each of them, shows it in the reader's language: it looks up each paragraph, heading, cell and label in `i18n/<lang>/common.js` and `i18n/<lang>/<page>.js`. What it does not find stays in English, so an edited paragraph is never wrong, only not yet translated. The choice is shared with the home page (`site-lang` in localStorage).

Left in English on purpose: code, formulas, and the titles of sources.

The dictionaries are made by machine translation, on your own computer, and each translated page says so. To make them again after the guides have changed, or for another language:

```bash
# 1. build every guide into work/www/<guide>/ (Jekyll with the github-pages gem; Components is plain files)
bundle exec jekyll build --baseurl /quantization -d work/www/quantization

# 2. write down what the pages say, those of the labs included
npm i playwright && export WORK=work
node serve.js 8100 &
for i in 0 1 2 3; do node harvest.js $i 4 & done; wait

# 3. translate what no dictionary knows yet (stop and start it as you like)
GUIDES=../../.. node build.js zh                     # lists that in work/missing_zh.json
MODEL=/path/to/Hy-MT3-1.8B python translate.py zh ALL

# 4. write the dictionaries into the clones beside this repository
GUIDES=../../.. node build.js zh

# 5. what failed its check once more, sentence by sentence; then step 4 again
MODEL=/path/to/Hy-MT3-1.8B python translate.py zh REPAIR
```

| File | What |
|---|---|
| `harvest.js`, `serve.js` | Open every page, work its labs, and save each text that `i18n.js` asks for |
| `translate.py`, `lean.py` | Run [Hy-MT3-1.8B](https://huggingface.co/tencent/Hy-MT3-1.8B) (Apache-2.0) and check each translation: every tag and every number has to come through |
| `glossary_zh.py` | The terms all guides share, and slips that are corrected |
| `fix_zh.json` | Corrections by hand, `{"English text": "译文"}`. They win over the machine |
| `build.js` | Writes the dictionaries. Chapter names come from `assets/i18n/zh.js`, which was done by hand |

**Another language:** add it to `LANGS` in `i18n.js` (in every guide), write `glossary_<lang>.py` with the same two names, `GLOSS` and `fix`, add its name to `LN` in `translate.py` with a rule in `good()` for what a translation must contain, then do steps 3 and 4.
