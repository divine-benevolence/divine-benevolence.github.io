# Let's Learn!

### 👉 Read it on the site: **[divine-benevolence.github.io](https://divine-benevolence.github.io/)**

This repository is the site's source code. The guides, maps, labs and search only work on the rendered pages, so start there.

<a href="https://divine-benevolence.github.io/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/home-dark.webp">
    <img src="assets/readme/home-light.webp" alt="The home page: “Let's Learn!” above the first cards of the Knowledge Base" width="100%">
  </picture>
</a>

Chaptered guides to the models, hardware and engineering behind modern AI, written by [Karamjot Singh](https://github.com/divine-benevolence). For everything else I make, see [my GitHub profile](https://github.com/divine-benevolence).

## What do you want to do?

Each link opens a route through the guides, with the chapters in reading order.

| Goal | Route |
|---|---|
| Write code that lasts | [Software Engineering](https://divine-benevolence.github.io/#pathways/swe) |
| Learn from data, then ship the model | [ML Engineering](https://divine-benevolence.github.io/#pathways/mle) |
| Teach a machine to see | [Computer Vision](https://divine-benevolence.github.io/#pathways/cv) |
| Build and train language models | [Model Training](https://divine-benevolence.github.io/#pathways/train) |
| Make models fast and cheap to run | [Inference Engineering](https://divine-benevolence.github.io/#pathways/inf) |
| Know the machine under the model | [Hardware & Systems](https://divine-benevolence.github.io/#pathways/hw) |
| Build products and agents on LLMs | [AI Engineering](https://divine-benevolence.github.io/#pathways/ai) |
| Crack the coding, design and ML rounds | [Tech Interviews](https://divine-benevolence.github.io/#pathways/job) |
| Teach a model with rewards | [Reinforcement Learning](https://divine-benevolence.github.io/#pathways/rl) |

<a href="https://divine-benevolence.github.io/#pathways">
  <img src="assets/readme/pathways.webp" alt="Pathways: the nine routes drawn as coloured lines that cross where they share chapters" width="100%">
</a>

## Things to try on the site

- **Search every chapter.** Press <kbd>/</kbd> on the home page.
- **Tilt the map.** [Pathways](https://divine-benevolence.github.io/#pathways) can be seen flat, in 3D, as constellations, as a metro map or as a plain list.
- **Turn a card over.** Every guide has odd facts on its back, each taken from one of its chapters.
- **Use an app.** They range from [Ni Hao](https://divine-benevolence.github.io/nihao/), first words for a trip, and [Longhand](https://divine-benevolence.github.io/longhand/), maths by hand, and [Safety](https://divine-benevolence.github.io/safety/), 74 machines at the heights they can reach, and [Greatness](https://divine-benevolence.github.io/greatness/), the lives of people who changed how we think, and [Sharpener](https://divine-benevolence.github.io/sharpener/), ten minutes of puzzles that are the same for everyone on Earth, to [GRE, revisited](https://divine-benevolence.github.io/gre/), an old exam for fun, and [Halflight](https://github.com/divine-benevolence/halflight), brightness for every display on Mac and Windows.
- **Read an essay.** [The blogs](https://divine-benevolence.github.io/#blogs) range from [Python Said Yes](https://divine-benevolence.github.io/blog/rust-for-python-devs/), Rust for Python developers, to every Marvel film in order.
- **Change the language.** The home page also speaks Chinese, Japanese, Korean, Dutch, German and Punjabi. The guides are in English.
- **Make it yours.** The palette button sets the theme, the accent colour and the card art.
- **Follow along.** New guides and posts are announced in the [RSS feed](https://divine-benevolence.github.io/feed.xml).

## How it is built

The home page is one HTML file, with no framework and no bundler. Each guide lives in its own repository and is published at `divine-benevolence.github.io/<guide>/`. This repository ties them together.

```mermaid
flowchart LR
  G["Guide repositories"] --> A["GitHub Actions<br/>on every push, and hourly"]
  I["index.html<br/>guides, routes, apps, posts"] --> A
  U["assets/updates.json<br/>announcements"] --> A
  A --> S["Search index"]
  A --> F["What's new, RSS, sitemaps"]
  A --> B["NEW and UPDATED banners"]
  S & F & B --> P["divine-benevolence.github.io"]
```

| Where | What |
|---|---|
| [`index.html`](index.html) | The home page, and the lists of guides, routes, apps and posts that everything else reads |
| [`assets/pathways.js`](assets/pathways.js) | The map of routes |
| [`assets/card-art.js`](assets/card-art.js) | The moving artwork on the cards, drawn by one WebGL shader |
| [`assets/search.js`](assets/search.js) | The search box |
| [`assets/i18n/`](assets/i18n) | One dictionary per language |
| [`blog/`](blog) | The essays, one folder each |
| [`nihao/`](nihao), [`nosleep/`](nosleep) | Two small apps that live inside the site |
| [`scripts/`](scripts) | What the deployment runs: search index, feeds and checks |
| [`scripts/guides-i18n/`](scripts/guides-i18n) | How the guides get their translations |

**Run it locally**

```bash
git clone --depth 1 https://github.com/divine-benevolence/divine-benevolence.github.io
cd divine-benevolence.github.io
python3 -m http.server 8000
```

Then open [localhost:8000](http://localhost:8000). There is nothing to install.

**Add a guide:** follow [the promotion workflow](resources/WORKFLOW-promote-wip-to-live.md).

**Found a mistake?** [Open an issue](https://github.com/divine-benevolence/divine-benevolence.github.io/issues/new) with a link to the page.

**Licence:** [MIT](LICENSE) for what I made. Third-party parts, such as KaTeX, the flags, and the fonts and stroke data in Ni Hao, keep their own licences, which sit next to them or are named on the page that uses them.
