import { defineConfig } from 'astro/config';

// Set these at build time for either user-site or project-site GitHub Pages.
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  site: process.env.SITE_URL,
  // Asset and route helpers append paths to BASE_URL, so keep its final slash.
  base: `${(process.env.BASE_PATH || '/').replace(/\/+$/, '')}/`,
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar'],
    routing: { prefixDefaultLocale: false },
  },
});
