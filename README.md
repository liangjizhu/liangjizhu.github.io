# liangjizhu.github.io

Personal blog of **Liang Ji Zhu** / **朱良继** — Computer Science student, robotics
simulator engineer, trilingual wanderer between Madrid and Trondheim.

The home page is a small pixel art world. A character walks through Wenxi, Madrid and
Trondheim, and the projects, posts, jobs and hobbies are places to find. Everything in
it is also on the ordinary pages.

Built with [Next.js](https://nextjs.org/), plain CSS, Canvas and WebGL. Statically
exported and deployed to GitHub Pages.

- **English** (default), **Español** and **简体中文** — fully translated UI.
- Blog posts are per-locale Markdown files.
- Site content (profile, projects, timeline) is centralised in `content/` so it is
  easy to customize without touching pages.

## Getting started

```bash
npm install
npm run dev
```

The site runs at <http://localhost:3000>.

To build the static export that is deployed to GitHub Pages:

```bash
npm run export
```

The result lands in `./out`.

## Project structure

```
.
├── components/           Reusable UI (Nav, World, Road, Seabed, Photos, ...)
├── content/              Site data — the only place you usually need to edit
│   ├── site.js           Profile, socials, CV files, about-page content
│   ├── projects.js       Projects list (per-locale titles & summaries)
│   ├── hobbies.js        Hobbies, game rank and photo gear, for the about page and the world
│   ├── translations.js   UI strings for EN / ES / ZH
│   ├── home.js           Wording of the home, project and photo pages
│   ├── world.js          Wording of the world
│   ├── projects/<id>/    Project write-ups
│   └── posts/<slug>/     One folder per blog post
│       ├── meta.json     date, tags, originalLocale
│       ├── en.md         (optional) English version
│       ├── es.md         (optional) Spanish version
│       └── zh.md         (optional) Simplified Chinese version
├── cv/                   CV text and the script that makes the PDFs
├── lib/
│   ├── world/            The world: cities.js (map), art.js (sprites),
│   │                     terrain.js (tiles and light), engine.js (movement, drawing)
│   ├── roadScene.js      Live snow pole detector on the snow pole page
│   ├── seabedScene.js    Drone and sonar on the simulation page
│   ├── roadPaint.js      The road, drawn without WebGL
│   ├── seabedPaint.js    The seabed, drawn without WebGL
│   ├── i18n.js           React context + useT() hook
│   └── posts.js          Markdown post loader (runs at build time)
├── pages/                Next.js routes
├── photos/<place>/       Your photos, one folder per place
├── public/               Static assets: CV PDFs, pictures, favicon
├── scripts/              Prepares the photos for the site
└── styles/globals.css    All styles
```

## Adding photos

Put pictures in `photos/<place>/`, run `npm run photos` to take out their location and
other hidden data, then commit. A new folder is a new place. See
[photos/README.md](photos/README.md) for names and captions.

## Changing the world

`lib/world/cities.js` describes each city: the ground line, the water, and `things`, the
places with something to read. A place refers to its text by id, for example
`project:snow-pole` or `post:hello-from-trondheim`. To put a new project or post in the
world, add a line there with an `x` and a sprite from `art.js`, or `chest: true`. A click on
the sun, or the N key, brings the night.

## Adding a new blog post

1. Create a folder: `content/posts/my-slug/`.
2. Add `meta.json`:

   ```json
   {
     "date": "2026-05-01",
     "tags": ["robotics", "notes"],
     "originalLocale": "en"
   }
   ```

3. Write any subset of `en.md`, `es.md`, `zh.md`. Each file starts with YAML
   frontmatter:

   ```md
   ---
   title: "Your title"
   excerpt: "One-sentence summary shown in lists."
   ---

   Your post content in **Markdown**. Code blocks, tables and links are supported.
   ```

4. Restart `npm run dev`. The post is auto-discovered and sorted by date.

Posts do not need to exist in all three languages. Readers see posts in their
current language, with others listed under "Also available in".

## Adding a project write-up

Create `content/projects/<id>/` with `en.md`, `es.md` and `zh.md`, where `<id>`
matches an entry in `content/projects.js`. Each file starts with YAML frontmatter:

```md
---
title: "Project name"
lead: "One or two sentences shown at the top."
role: "Your role"
period: "April 2026"
links:
  - label: "Code"
    href: "https://github.com/..."
---
```

## Editing profile content

- **`content/site.js`** — name, email, socials, CV file paths, timeline,
  about-me story and values.
- **`content/projects.js`** — project cards with per-locale titles and summaries.
- **`content/translations.js`** — every UI string. Keys are identical across
  `en` / `es` / `zh`; edit values freely.

## CV PDFs

The three CV PDFs live in `public/`:

- `/cv2026.pdf` — English
- `/cv2026_es.pdf` — Spanish
- `/cv2026_zh.pdf` — Simplified Chinese

The `/cv` page shows the text of `cv/content.js` and links to the PDF in the current
language.

The PDFs are generated. Edit the text in `cv/content.js`, then run:

```bash
npm install --no-save playwright @fontsource/montserrat@5 @fontsource/noto-sans-sc@5 @fortawesome/fontawesome-free@7
npx playwright install chromium
node cv/build.js
```

The build stops with an error if a CV no longer fits on one page.

## Without graphics acceleration

Browsers without graphics acceleration get no WebGL. The road and the seabed are then drawn
on a plain 2D canvas (`lib/roadPaint.js`, `lib/seabedPaint.js`), and a note on the page says how
to turn acceleration on. To see this version, turn off "Use graphics acceleration when
available" in Chrome's system settings. `public/scene/ground.webp` is the ground of the road
from above, made with the shader in `lib/roadScene.js`: if the look of the ground changes
there, the picture has to be made again.

## Deploying

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push
to `main`. Because the repo is named `liangjizhu.github.io`, the site is served
at the root — no `basePath` needed.

## License

Code is MIT-licensed. Personal content (text, photos, CV) is &copy; Liang Ji Zhu.

The drone pictures (`public/scene/drone*.webp`, `public/world/drone.webp`) are rendered from
the Nautilus model in
[vortex-stonefish-sim](https://github.com/vortexntnu/vortex-stonefish-sim), MIT License,
Copyright (c) 2023 Vortex NTNU.
