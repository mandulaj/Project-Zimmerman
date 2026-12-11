// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import rehypeFigureCaptions from './src/lib/rehype-figure-captions.mjs';
import rehypeInterviewQuestions from './src/lib/rehype-interview-questions.mjs';

export default defineConfig({
  site: 'https://mandulova.cz',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'cs', locales: { cs: 'cs-CZ', en: 'en-GB' } },
      // leave out redirect stubs
      filter: (page) => !/\/(kniha|akce\.html|llms\.txt|sitemap\.xml)\/?$/.test(page),
    }),
  ],
  build: { format: 'directory' },
  image: {
    // caps size, lowers quality a little, strips metadata and adds a copyright EXIF
    service: { entrypoint: './src/lib/image-service.mjs' },
  },
  markdown: {
    // remark/rehype pipeline so we can add our own plugin:
    // article photos with alt text get it as a caption underneath, and
    // interview questions (a paragraph that is all italic) get a class to indent them.
    processor: unified({ rehypePlugins: [rehypeFigureCaptions, rehypeInterviewQuestions] }),
  },
  i18n: {
    locales: ['cs', 'en'],
    defaultLocale: 'cs',
    routing: { prefixDefaultLocale: false },
  },
  redirects: {
    // Old book page.
    '/kniha': '/knizky/vladivostop',
    // Old events page.
    '/akce.html': '/akce',
  },
});
