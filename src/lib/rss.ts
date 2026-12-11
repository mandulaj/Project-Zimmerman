import rss from '@astrojs/rss';
import { articleTime, excerptOf, getListedArticles } from './articles';
import { SITE } from './site';
import { TAGS } from '../data/tags';
import { t, route, type Lang } from '../i18n';

/** RSS feed of the articles in one language (newest first). */
export async function articlesFeed(lang: Lang, site: URL) {
  const s = t(lang);
  const items = (await getListedArticles(lang)).filter((i) => i.lang === lang);
  return rss({
    title: `${s.articles.title} · ${SITE.name}`,
    description: s.articles.description,
    site,
    customData: `<language>${lang === 'cs' ? 'cs-cz' : 'en-gb'}</language>`,
    items: items.map(({ entry, href }) => {
      const time = articleTime(entry);
      return {
        title: entry.data.title,
        link: href,
        description: excerptOf(entry),
        pubDate: time !== undefined ? new Date(time) : undefined,
        categories: entry.data.tags.map((tag) => TAGS[tag][lang]),
      };
    }),
  });
}

export const feedHref = (lang: Lang) => `${route(lang, 'articles')}/rss.xml`;
