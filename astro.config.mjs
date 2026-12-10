// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mandulova.cz',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  i18n: {
    locales: ['cs', 'en'],
    defaultLocale: 'cs',
    routing: { prefixDefaultLocale: false },
  },
  redirects: {
    // Old book page.
    '/kniha': '/knizky#vladivostop',
  },
});
