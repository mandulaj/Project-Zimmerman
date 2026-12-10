import { getCollection, type CollectionEntry } from 'astro:content';
import { readFileSync } from 'node:fs';
import { LOCALE, route, type Lang } from '../i18n';

export type CsArticle = CollectionEntry<'articles'>;
export type EnArticle = CollectionEntry<'articlesEn'>;
export type AnyArticle = CsArticle | EnArticle;

/** An article as listed on a page of a given language. */
export interface ListedArticle {
  entry: AnyArticle;
  /** Language the entry is written in (may differ from the page language). */
  lang: Lang;
  href: string;
}

const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

const when = (a: AnyArticle): number | undefined =>
  a.data.date?.getTime() ?? (a.data.year !== undefined ? Date.UTC(a.data.year, 11, 31) : undefined);

/** Newest first: by `date` (or `year`), undated ones last by `order`. */
export function compareArticles(a: AnyArticle, b: AnyArticle): number {
  const da = when(a);
  const db = when(b);
  if (da !== undefined && db !== undefined && da !== db) return db - da;
  if (da !== undefined && db === undefined) return -1;
  if (da === undefined && db !== undefined) return 1;
  return a.data.order - b.data.order;
}

/**
 * Card accent colours. Articles get one each, in order from the oldest article,
 * cycling through the palette – so adding a new article never changes older ones.
 * A `color:` field in an article's frontmatter overrides its palette colour.
 */
export const PALETTE = [
  'rgb(102, 176, 211)',
  'rgb(79, 119, 179)',
  'rgb(106, 172, 169)',
  'rgb(116, 150, 202)',
  'rgb(85, 162, 144)',
  'rgb(106, 133, 172)',
  'rgb(131, 199, 224)',
  'rgb(85, 127, 162)',
  'rgb(127, 158, 224)',
  'rgb(106, 154, 172)',
];

/** Czech article id an entry belongs to (itself, or the original of a translation). */
export const sourceId = (a: AnyArticle): string => ('translationOf' in a.data ? a.data.translationOf : a.id);

let accents: Promise<Map<string, string>> | undefined;
/** Map: Czech article id -> accent colour. */
export function getAccents(): Promise<Map<string, string>> {
  accents ??= getCollection('articles').then((all) => {
    const oldestFirst = [...all].sort((a, b) => compareArticles(b, a) || a.id.localeCompare(b.id));
    return new Map(oldestFirst.map((a, i) => [a.id, a.data.color ?? PALETTE[i % PALETTE.length]]));
  });
  return accents;
}

export async function accentFor(a: AnyArticle): Promise<string> {
  return a.data.color ?? (await getAccents()).get(sourceId(a)) ?? PALETTE[0];
}

export async function getCsArticles(): Promise<CsArticle[]> {
  return (await getCollection('articles', visible)).sort(compareArticles);
}

export async function getEnArticles(): Promise<EnArticle[]> {
  return (await getCollection('articlesEn', visible)).sort(compareArticles);
}

/** Map: Czech article id -> English translation. */
export async function getTranslations(): Promise<Map<string, EnArticle>> {
  return new Map((await getEnArticles()).map((e) => [e.data.translationOf, e]));
}

/**
 * Articles for a listing page. English pages show translations where they exist
 * and fall back to the Czech original (flagged by `lang: 'cs'`) otherwise.
 */
export async function getListedArticles(lang: Lang): Promise<ListedArticle[]> {
  const cs = await getCsArticles();
  if (lang === 'cs') return cs.map((entry) => ({ entry, lang: 'cs', href: route('cs', 'articles', entry.id) }));
  const tr = await getTranslations();
  return cs
    .map((c): ListedArticle => {
      const en = tr.get(c.id);
      return en
        ? { entry: en, lang: 'en', href: route('en', 'articles', en.id) }
        : { entry: c, lang: 'cs', href: route('cs', 'articles', c.id) };
    })
    .sort((a, b) => compareArticles(a.entry, b.entry));
}

export const formatDate = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(d);

/** Year of an article (from `date` or `year`), if known. */
export const articleYear = (a: AnyArticle): number | undefined => a.data.date?.getFullYear() ?? a.data.year;

/** Sortable timestamp: date, else end of the year, else undefined. */
export const articleTime = (a: AnyArticle): number | undefined => when(a);

/** Display date of an article: full date if known, otherwise just the year. */
export function articleWhen(a: AnyArticle, lang: Lang): { label: string; iso: string } | undefined {
  if (a.data.date) return { label: formatDate(a.data.date, lang), iso: a.data.date.toISOString().slice(0, 10) };
  if (a.data.year !== undefined) return { label: String(a.data.year), iso: String(a.data.year) };
  return undefined;
}

/** Rough plain text of a markdown body, used for search and reading time. */
export function plainText(md: string | undefined): string {
  return (md ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Crop focus for the cover: explicit `coverPosition`, else upper part for portrait photos. */
export function coverFocus(a: AnyArticle): string | undefined {
  const c = a.data.cover;
  if (!c) return undefined;
  return a.data.coverPosition ?? (c.height > c.width ? '50% 25%' : undefined);
}

/**
 * The `cover:` path exactly as written in the article's frontmatter (e.g.
 * "../../assets/articles/x/y.jpg"). Used instead of reading `data.cover.src`: touching an
 * image's `.src` makes Astro publish the original, unoptimized file.
 */
export function coverPath(a: AnyArticle): string | undefined {
  if (!a.data.cover || !a.filePath) return undefined;
  try {
    return readFileSync(a.filePath, 'utf8').match(/^cover:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];
  } catch {
    return undefined;
  }
}

/**
 * Teaser generated from the article text: the first real paragraphs, skipping headings,
 * images, bylines and bold interview questions, ending at a sentence boundary when
 * possible. An `excerpt` in the frontmatter overrides it.
 */
export function excerptOf(a: AnyArticle, max = 230): string | undefined {
  if (a.data.excerpt) return a.data.excerpt;
  const paragraphs = (a.body ?? '')
    .replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2') // words split across lines ("malin- kého")
    .split(/\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(#|!\[|\|)/.test(p))
    .filter((p) => !/^.{0,60}\|\s*\d{1,2}\.\s?\d{1,2}\.\s?\d{4}$/.test(p)) // "Name | 27.02.2018"
    .filter((p) => !/^(\*\*|__)[^*_]+\?\s*(\*\*|__)$/.test(p)); // bold question = interview question
  let text = '';
  for (const p of paragraphs) {
    const clean = p
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/(\*\*|__|\*|_|`)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) continue;
    text = text ? `${text} ${clean}` : clean;
    if (text.length >= max) break;
  }
  if (!text) return undefined;
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentenceEnd = Math.max(...['. ', '! ', '? ', '… '].map((m) => cut.lastIndexOf(m)));
  if (sentenceEnd > max * 0.5) return cut.slice(0, sentenceEnd + 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–-]+$/, '')}…`;
}

export function readingMinutes(md: string | undefined): number {
  const words = plainText(md).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
