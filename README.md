# Egora — portfolio

Personal portfolio site: a split-screen landing page with a project rail, project case-study pages, and notes (including an interactive simulation). Built as a static site and deployed to Cloudflare Workers at https://egoradev.com.

## Stack

- [Astro](https://astro.build) 7, static output, TypeScript (strict)
- MDX content collections (`src/content/`) validated with zod schemas (`src/content.config.ts`)
- `astro:assets` for images (AVIF/WebP, responsive `srcset`)
- Self-hosted fonts via `@fontsource-variable/inter`, `@fontsource-variable/newsreader`, `@fontsource/ibm-plex-mono`
- `@astrojs/sitemap`, Playwright end-to-end tests, GitHub Actions CI with a lychee external-link check

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:4321 — shows `<Todo>` placeholders |
| `npm run build` | Production build into `dist/` — placeholders removed |
| `npm run preview` | Serve `dist/` locally |
| `npm run check` | `astro check` (types, content schemas, templates) |
| `npm test` | Playwright tests against the production build (run `npm run build` first; first time: `npx playwright install chromium`) |
| `npm run og` | Regenerate `public/og.png` and `public/apple-touch-icon.png` |

Requires Node 22.23+ (the repo pins 26 in `.nvmrc`).

## Layout

```
src/
  content.config.ts        collection schemas (projects, notes)
  content/projects/*.mdx   one file per project — frontmatter drives tiles, landing scenes, /work/ rows and the project band
  content/notes/*.mdx      notes; link-only notes set `href`, unwritten ones set `soon: true`
  components/              Section, Todo, Callout, Code, Flow, StaggerSim, Trailer, Header, Footer
  layouts/BaseLayout.astro <head> SEO / Open Graph / Twitter tags, fonts, analytics beacon
  pages/                   /, /work/, /notes/, /notes/[slug]/, /projects/[slug]/, /about/, robots.txt
  scripts/landing.ts       rail pagination, hover → field swap, title alignment
  styles/global.css        design tokens and styles ported from the HTML prototype
public/
  media/                   compressed, silent trailer (webm + mp4)
  cv/                      CV PDFs (EN / TR)
  _headers                 cache headers (served by Workers Static Assets)
docs/ROADMAP.md
```

## Adding a project

Create `src/content/projects/<slug>.mdx`. The file name becomes the URL (`/projects/<slug>/`). Copy the frontmatter of an existing project and adjust:

- `order` sets the position on the landing rail and `/work/`; `featured: false` hides it from the landing.
- `img` (square tile) and `wide` (16:9) are paths to images in `src/assets/img/`.
- `panel`: `cutout` (trailer + character), `shot` (screenshot) or `code` (code card using `code`).
- `facts` fill the band; mark unknown ones `todo: true` so they only show in dev.
- `external: true` (+ optional `href`) for projects without their own page.

Write the body with sections:

```mdx
<Section label="01 — Scope" title="What I built" id="scope">
Text in Markdown.

<Fragment slot="figure">
  <Picture src={img} formats={['avif', 'webp']} widths={[480, 960]} sizes="30vw" alt="…" />
  <figcaption>Caption.</figcaption>
</Fragment>
</Section>
```

`Section`, `Todo`, `Callout`, `Code`, `Flow`, `Trailer`, `StaggerSim` and `Prose` are available in every MDX file without importing.

**Placeholders.** Wrap anything unfinished in `<Todo>` (`as="box"` for a dashed figure, `as="p"` for text, `as="caption"`). Todos render only in `npm run dev`. In production a section whose figure is only a Todo renders text-only at full width, and a section with nothing left is omitted.

## Adding a note

Create `src/content/notes/<slug>.mdx` with `title`, `kicker`, `summary`, `order` (and optionally `stand`, `interactive`, `project`). Notes without `href` get a page at `/notes/<slug>/`; wrap long-form text in `<Prose>…</Prose>`. To list a note that points at a project section instead, set `href: /projects/limbival/#csv` and leave the body empty.

## Deploy

Live at **https://egoradev.com**. The site deploys through **Cloudflare Workers Builds** as **Workers Static Assets**. There is no Worker script: `wrangler.jsonc` (Worker `personal-website`) serves `dist/`, and `dist/404.html` handles unknown paths.

- **Production:** every push to `main` builds (`npm run build`) and deploys (`npx wrangler deploy`).
- **Previews:** every other branch gets a preview URL on `*-personal-website.egoradev.workers.dev`, shown in the Cloudflare dashboard and in the build status on the commit.
- **`SITE_URL`** defaults to `https://egoradev.com` in `astro.config.mjs`. Canonical URLs, Open Graph tags, the sitemap and `robots.txt` use it. Override it with a build variable only if the domain changes.
- **`PUBLIC_CF_BEACON_TOKEN`** (optional build variable): Cloudflare Web Analytics token. The beacon is only included when it's set.
- **Domain:**
  - `egoradev.com` is registered at Cloudflare Registrar and attached as a Worker **Custom Domain**.
  - `www.egoradev.com` is a proxied `A 192.0.2.0` placeholder record plus a 301 Redirect Rule to the root.
  - **Always Use HTTPS** is on.

`public/_headers` gives `/_astro/*` (fingerprinted) a one-year immutable cache and `/media/*` a one-year cache. A replaced trailer therefore needs a new file name.

Check a deploy locally without uploading anything:

```sh
npm run build && npx wrangler deploy --dry-run
```

## Working on the repo

Read [`AGENTS.md`](AGENTS.md) first. It has the hard rules (privacy, branding, commits), design and content context, and the checks to run before calling something done. Future plans are in [`docs/ROADMAP.md`](docs/ROADMAP.md).
