// Generates public/og.png (1200×630) and public/apple-touch-icon.png (180×180)
// by rendering small HTML pages in headless Chromium with the site's own fonts.
// Run with `npm run og` after changing the artwork; outputs are committed.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const file = (p) => fileURLToPath(new URL(p, root));
const b64 = (p) => readFileSync(file(p)).toString('base64');

const inter = b64('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
const news = b64('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2');
const newsItalic = b64('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2');
const viktor = b64('src/assets/img/viktor.png');
const favicon = readFileSync(file('public/favicon.svg'), 'utf8');

const og = `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:100 900}
@font-face{font-family:News;src:url(data:font/woff2;base64,${news}) format('woff2');font-weight:200 800}
@font-face{font-family:News;font-style:italic;src:url(data:font/woff2;base64,${newsItalic}) format('woff2');font-weight:200 800}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#b8302a;position:relative;font-family:Inter;color:#fff}
body::before{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,0) 50%,rgba(0,0,0,.25))}
.k{position:absolute;left:72px;top:64px;font-size:24px;font-weight:500;color:rgba(255,255,255,.85)}
h1{position:absolute;z-index:2;left:72px;bottom:88px;font:400 84px/1.02 News;letter-spacing:-.025em}
h1 i{display:block;font-style:italic;color:#ffd9d3}
img{position:absolute;right:24px;bottom:-30px;height:480px;filter:drop-shadow(0 20px 30px rgba(0,0,0,.35))}
</style></head><body>
<div class="k">Portfolio</div>
<h1>Ege Mert<i>Game programmer</i></h1>
<img src="data:image/png;base64,${viktor}" alt="">
</body></html>`;

const icon = `<!doctype html><html><head><style>*{margin:0}body{width:180px;height:180px;overflow:hidden}svg{width:180px;height:180px;display:block}</style></head><body>${favicon.replace('rx="12"', 'rx="0"')}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(og);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: file('public/og.png') });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(icon);
await page.screenshot({ path: file('public/apple-touch-icon.png') });
await browser.close();
console.log('wrote public/og.png and public/apple-touch-icon.png');
