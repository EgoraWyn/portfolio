# Portfolio roadmap

Status as of 17 December 2026: the portfolio is live at https://egoradev.com (Astro on Cloudflare Workers). The launch items and the domain are done, except Web Analytics and Email Routing. Everything below comes later, in roughly this order. Each item is small, works on its own, and should get a short write-up on the Notes page when it ships.

## Now: launch the portfolio

- Choose the final landing style. Inner pages follow it.
- Polish:
  - remove the prototype style switcher
  - compress the trailer
  - add a favicon, link previews (Open Graph) and a sitemap
  - hide sections that are still placeholders
- Rebuild in Astro, with projects and notes stored as Markdown files and an optional browser editor (Sveltia or Decap CMS).
- Add automated checks on every push: broken links, Lighthouse performance and accessibility, and Playwright click-through tests.
- Host for free on a `*.pages.dev` or `*.github.io` address until a domain is bought.
- Turn on Cloudflare Web Analytics, which is free and needs no cookie banner.

## Later: domain

- Buy a domain through Cloudflare Registrar (~$10–15 a year) and point it at the site.
- Set up Cloudflare Email Routing so `hello@domain` forwards to Gmail.
- Optionally give each game a subdomain (`limbival.domain`) or its own domain. Every site and domain lives in the same Cloudflare account.

## Wanted features

### 1. Feedback and bug-report form on game pages
- A web form posts to a Cloudflare Worker or Pages Function and is saved in a D1 database.
- Turnstile blocks spam. Screenshots are stored in R2.
- Optionally post each report to Discord or email.

### 2. Beta signup and newsletter
- Beta signup form: Worker to D1, with CSV export.
- Newsletter through an external service (Buttondown, MailerLite or Brevo). Cloudflare doesn't send newsletters.

### 3. In-game bug reporter
- A Unity "Report bug" button sends the message, game version, OS, screenshot and log file to the same endpoint as the web form, using `UnityWebRequest`.
- Store an anonymous player ID. Add a short privacy note to the site and the game.
- Alternative or addition: Sentry or Backtrace for automatic crash reports.

### 4. Steam stats and admin dashboard
- A scheduled Worker pulls numbers from the Steam Web API:
  - current players: `ISteamUserStats/GetNumberOfCurrentPlayers`
  - global achievement percentages
  - global stats
- The Worker stores them in D1 so you can chart history over time.
- Wishlist and sales data mostly live in the Steamworks partner site. Check what the account's API access allows before automating it.
- A `/admin` dashboard with charts and the feedback and bug inbox, locked with Cloudflare Access (free for up to 50 users).

### 5. Activation key server (only if Steam's tools aren't enough)
- **Steam builds:** use Steamworks keys or Steam Playtest first.
- **itch.io builds:** use itch.io download keys.
- **Own system:**
  1. Codes are stored in D1.
  2. A Worker redeems a code and returns a signed token.
  3. The Unity game checks the token at startup.
- This is access control for betas, not copy protection.

## If WordPress is ever wanted

WordPress needs PHP and MySQL, so it can't run on Cloudflare Pages. Host it elsewhere (for example Hostinger or a VPS) with Cloudflare in front for DNS and caching.

Prefer a subdomain (`blog.domain`) over moving the whole site.
