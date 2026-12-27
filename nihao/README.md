# Ni Hao

First words in a new language, for travellers who start from nothing. A static page: no build step, no dependencies, works offline.

Each language has six steps: Meet, Script, Sounds, Phrases, Signs, Test.

| File | What it holds |
|---|---|
| `lang/common.js` | The English side of every phrase and sign, and which phrases the test must not offer together |
| `lang/zh.js` and so on | One language: its lessons, phrases, signs and written test questions |
| `data/strokes-*.js` | Stroke order for the writing lessons |
| `app.js`, `app.css` | Draw the lessons and run the test |
| `sw.js` | Keeps everything on the device. Written by a script, never by hand |

## Adding a language

1. Copy `lang/de.js` (Latin letters) or `lang/ko.js` (another script), keep the ids, and change the rest. In a phrase the order is: words, how to say it, Latin spelling, word by word, note.
2. In the written questions the first answer is the right one. The app shuffles them.
3. If phones list its voice under another name, add `voice`, as in `lang/yue.js`.
4. Give it an ink: `--xx` in each theme at the top of `app.css`.
5. Load it in `index.html`.
6. For a new script, add its font and stroke order to `scripts/nihao-assets.py` and run it.
7. Run `node scripts/build-nihao.js`. It fails if a phrase, a sign or a stroke order is missing.

Run step 7 after any other change here too. The deploy workflow runs it as well.

## Sound

The device's own voices speak the phrases (Web Speech API). Most phones have them built in and they work offline. If a language has no voice, the app hides the play buttons and explains how to add one.
