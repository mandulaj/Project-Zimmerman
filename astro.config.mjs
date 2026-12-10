// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeFigureCaptions from './src/lib/rehype-figure-captions.mjs';

export default defineConfig({
  site: 'https://mandulova.cz',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  image: {
    // caps size, lowers quality a little, strips metadata and adds a copyright EXIF
    service: { entrypoint: './src/lib/image-service.mjs' },
  },
  markdown: {
    // remark/rehype pipeline so we can add our own plugin:
    // article photos with alt text get it as a caption underneath.
    processor: unified({ rehypePlugins: [rehypeFigureCaptions] }),
  },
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
