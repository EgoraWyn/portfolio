# Working on this repo (agents and humans)

Portfolio site for **Egora** (legal name Ege Mert), a game programmer finishing a Digital Game Design degree (Beykoz University, İstanbul) and looking for a spring 2027 internship. It's live at **https://egoradev.com**.

Read `README.md` for the stack, commands, content schema and deploy setup. This file holds the rules and the context the README doesn't.

## Hard rules

- **No phone number, home address or personal photos** anywhere in the repo or on the site. The only CVs allowed in `public/cv/` are the public ones without a phone number, built from `~/Documents/Pit/Job/Spring2027/public/`. Check any new PDF with `pdftotext file.pdf - | grep -c 505`; the result must be `0`.
- **Branding:** the brand is the handle **Egora**: header, titles, link previews and OG image. Use the legal name "Ege Mert" only where it's needed: About page, CV files, contact.
- **Commits:** no `Co-Authored-By` or AI attribution trailers. The author is the user (git user `Egora`).
- **No secrets in git.** `.env` is ignored; only `.env.example` is tracked.
- **Don't invent facts:** dates, team sizes, numbers, credits or quotes. If something is unknown, leave or add a `<Todo>` (dev-only placeholder) and list it for the user.
- **Don't push to `main` without the user's OK.** Work on a branch and push it: Cloudflare builds a preview URL for every branch. `main` deploys to production.

## Verify before you report done

```sh
npm run check            # types + content schemas
npm run build            # must succeed; also catches broken images
npx playwright test      # 35+ e2e tests against dist/ (update tests when you change behaviour on purpose)
```

For visual changes, look at screenshots at 1920×1080, 1440×900 and a phone width (390×844). `npm run preview` serves `dist/` at http://localhost:4321. Avoid horizontal overflow and console errors.

## Design context

- **Layout B:** a split landing page.
  - **Left side:** headline, a "Now" block and a horizontally sliding rail of square project tiles (`src/scripts/landing.ts`).
  - **Right side:** a full-height color field that swaps to the hovered project. A trailer, screenshot or code card sits in a straight 16:9 box, with the project title aligned to the tiles' midline (`alignTitle`).
- **Project pages:** a band in the project's colour (text plus 16:9 media), then two-column sections (`Section.astro`: label | text | figure).
- **Look:** the site shares its design language with DepotPipe, the user's desktop app: dark and quiet, with a small hint of early-2000s portal gloss. Tokens, header and buttons live at the top of `src/styles/skin-y2k.css` and apply to the landing (`.launcher`, `launcher.css`) and all inner pages (`data-skin="y2k"`). `global.css` holds the layouts and its older warm palette, which the skin overrides.
  - Each project's own colour carries the identity: the viewer's glossy title bar on the landing, the project band, section labels and work rows. It is always darkened behind white text.
  - The `.exe` side panel keeps its original Y2K colours by request: slate bar, chrome title, orange role line and glowing bullets, code card in the project's dark colour.
  - Elsewhere, orange `#ff9a2a` is only for the one main action, the active tab or tile, and the header line.
  - Buttons have a hard gloss line; bars have a softened one, picked by the user from four options (`--g1`/`--g2`). Red, green and yellow are for status only.
  - Inter everywhere; IBM Plex Mono only for code. No pixel fonts, no white text on light or mid-grey gloss.
  - The lab page (`/lab/aero/`) uses the shared `.y2` rules in `launcher.css`; put landing-only changes under `.y2.launcher`.
- **Feedback the user has given so far:**
  - They dislike the "AI-slop" look: a huge fancy serif headline with one italic colored phrase. The current landing still has it (the italic red "and the tools") and kept it only as the reference design, so replacing it is welcome.
  - They liked the modern square tiles that slide left/right.
  - They found an info-heavy landing (summary grid, latest note, list rows) an eyesore.
  - After trying a louder Y2K skin, they want only "a tiny sniff" of the 2000s look, not a costume: plain, readable, slick and simple, with no clutter or helper text everywhere.
  - An all-grey version went too far the other way: it "lost its color and identity", especially the `.exe` side panel. Keep some crunch (project colour, hard gloss lines, bevels, window buttons) without pixel fonts.
  - They were curious about late-90s/2000s "ugly web" influences. Eight retro skins exist in the old HTML prototype (`~/Documents/Pit/Job/Spring2027/Site/retro-*.html`) for reference.
- **HTML prototype the site was ported from:** `~/Documents/Pit/Job/Spring2027/Site/` (`index.html`, `css/site.css`, `js/`). It's reference only; the Astro repo is the source of truth.

## Content context

- **Projects** are `src/content/projects/*.mdx`. Frontmatter drives the tiles, landing scene, `/work/` rows and project band. **Notes** are `src/content/notes/*.mdx`. The schema is `src/content.config.ts`.
- **Source material for facts** (read-only; don't copy private details):
  - CVs: `~/Documents/Pit/Job/Spring2027/Ege-Mert-EN.pdf` / `-TR.pdf`. The private versions contain a phone number; never publish them.
  - Job-search notes: `~/Documents/Pit/Job/Spring2027/START.md`, `Software.md`, `Studios.md`.
  - Self-description: `~/Documents/Pit/Me/`.
  - Game repos:
    - `~/Projects/UnityProjects/ProjectLimbival` (Limbival: sole programmer, team of six)
    - `~/Projects/UnityProjects/CarDrivingProject` (four-player driving, horde simulation)
  - Public pages:
    - Steam: Limbival demo
    - itch.io: https://egora.itch.io
    - GitHub: https://github.com/EgoraWyn
- **Open content gaps** (the `<Todo>`s):
  - profiler numbers and a capture for the staggered AI note
  - Unity Test Runner screenshot
  - project dates and team credits
  - Horde frame-time numbers
  - a rewritten AI story
  - Send Help and Last Train write-ups

  Ask the user for anything that can't be found in the sources above.

## Deploy

Deploys run on Cloudflare Workers Builds, as Workers Static Assets. The Worker is `personal-website` (`wrangler.jsonc`) and is built from the GitHub repo `EgoraWyn/portfolio`.

- **Domains:** `egoradev.com` is the custom domain. `www` redirects to the root with a 301 Redirect Rule, and Always Use HTTPS is on.
- **`SITE_URL`** defaults to `https://egoradev.com` in `astro.config.mjs`.
- **Later plans:** feedback forms, beta signup, Steam stats and so on are in `docs/ROADMAP.md`.
