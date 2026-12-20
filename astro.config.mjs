// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Canonical origin. Set SITE_URL in the Cloudflare Pages build env once a custom domain exists.
const site = process.env.SITE_URL || 'https://egoradev.com';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/lab/') })],
  image: {
    // Only local images are processed; nothing remote.
    responsiveStyles: false,
  },
  build: {
    format: 'directory',
  },
});
