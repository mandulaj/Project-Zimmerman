import type { APIContext } from 'astro';
import { excerptOf, getListedArticles } from '../lib/articles';
import { BOOKS } from '../data/books';
import { SITE } from '../lib/site';
import { t, route, type Lang } from '../i18n';

/**
 * /llms.txt (https://llmstxt.org): a plain-Markdown overview of the site for AI assistants –
 * who Kateřina is, the books and the list of articles in both languages. Generated on build,
 * so new articles appear automatically.
 */
export async function GET({ site }: APIContext) {
  const abs = (path: string) => new URL(path, site).href;
  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${t('en').description} ${t('cs').description}`,
    '',
    'Personal website of Kateřina Mandulová, Czech mountaineer, traveller and author. The site is in Czech (default) with English translations under /en.',
    '',
    '## Pages',
    '',
    ...(['cs', 'en'] as Lang[]).flatMap((l) => {
      const s = t(l);
      return [
        `- [${s.home} – ${SITE.name} (${l})](${abs(route(l, 'home'))})`,
        `- [${s.articles.title} (${l})](${abs(route(l, 'articles'))}): ${s.articles.description}`,
        `- [${s.books.title} (${l})](${abs(route(l, 'books'))}): ${s.books.description}`,
        `- [${s.gallery.title} (${l})](${abs(route(l, 'gallery'))}): ${s.gallery.description}`,
        `- [${s.events.title} (${l})](${abs(route(l, 'events'))}): ${s.events.description}`,
      ];
    }),
    '',
    '## Books',
    '',
    ...BOOKS.map((b) => `- [${b.title} (${b.year})](${abs(route('en', 'books', b.id))}): ${b.subtitle.en}.${b.isbn ? ` ISBN ${b.isbn}.` : ''}`),
  ];
  for (const [lang, heading] of [['en', 'Articles (English)'], ['cs', 'Články (česky)']] as const) {
    const items = (await getListedArticles(lang)).filter((i) => i.lang === lang);
    lines.push('', `## ${heading}`, '');
    for (const { entry, href } of items) {
      const ex = excerptOf(entry, 160);
      lines.push(`- [${entry.data.title}](${abs(href)})${ex ? `: ${ex}` : ''}`);
    }
  }
  lines.push('', '## Optional', '', `- [Sitemap](${abs('/sitemap-index.xml')})`, `- [RSS (cs)](${abs('/clanky/rss.xml')})`, `- [RSS (en)](${abs('/en/articles/rss.xml')})`, '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
