import type { ImageMetadata } from 'astro';
import { route, type Lang } from '../i18n';
import data from '../data/gallery.json';
import { articleYear, coverFocus, coverPath, getCsArticles, getTranslations } from './articles';

interface PhotoData {
  file: string;
  title: string;
  title_en?: string;
  year: number;
  tags?: string[];
}

export interface Photo {
  file: string;
  title: string;
  year: number;
  tags: string[];
  image: ImageMetadata;
  /** Crop focus for the thumbnail (CSS object-position). */
  position?: string;
  /** Article the photo comes from (photos collected from articles). */
  article?: { title: string; href: string };
  /** Photo caption from the article (the alt text), if it has one. */
  caption?: string;
}

const galleryFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/gallery/*.{jpg,jpeg,png,webp}', {
  eager: true,
});
const articleFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/articles/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

const byYear = (a: Photo, b: Photo) => b.year - a.year;

/** Curated gallery photos (src/data/gallery.json), newest year first. */
export function getPhotos(lang: Lang = 'cs'): Photo[] {
  return (data as PhotoData[])
    .map((p) => {
      const mod = galleryFiles[`../assets/gallery/${p.file}`];
      if (!mod) throw new Error(`gallery.json: missing image src/assets/gallery/${p.file}`);
      return {
        file: p.file,
        title: lang === 'en' ? (p.title_en ?? p.title) : p.title,
        year: p.year,
        tags: p.tags ?? [],
        image: mod.default,
      };
    })
    .sort(byYear);
}

/** Skip non-photos such as sponsor logos. */
const isPhoto = (path: string) => !/logo/i.test(path);
const MD_IMAGE = /!\[([^\]]*)\]\(\.\.\/\.\.\/assets\/articles\/([^)\s]+)\)/g;

/**
 * Photos used in articles: every image in an article body, plus the cover when the
 * body doesn't contain it. Each links back to its article and takes the article's year.
 */
export async function getArticlePhotos(lang: Lang = 'cs'): Promise<Photo[]> {
  const articles = await getCsArticles();
  const translations = lang === 'en' ? await getTranslations() : new Map();
  const seen = new Set<string>();
  const photos: Photo[] = [];

  for (const a of articles) {
    const year = articleYear(a);
    if (year === undefined) continue;
    const en = translations.get(a.id);
    const article = en
      ? { title: en.data.title, href: route('en', 'articles', en.id) }
      : { title: a.data.title, href: route('cs', 'articles', a.id) };

    const add = (key: string, caption?: string) => {
      const mod = articleFiles[key];
      // media/ holds video thumbnails and radio artwork – not photos for the gallery
      if (!mod || seen.has(key) || !isPhoto(key) || key.includes('/articles/media/')) return;
      seen.add(key);
      const img = mod.default;
      const position = key === coverKey ? coverFocus(a) : img.height > img.width ? '50% 25%' : undefined;
      photos.push({ file: key, title: article.title, year, tags: [], image: img, article, position, caption: caption || undefined });
    };

    const coverKey = coverPath(a)?.replace('../../assets/', '../assets/');
    for (const m of (a.body ?? '').matchAll(MD_IMAGE)) add(`../assets/articles/${m[2]}`, m[1].trim());
    const cover = coverPath(a);
    if (cover?.startsWith('../../assets/articles/')) add(cover.replace('../../assets/', '../assets/'));
  }
  return photos.sort(byYear);
}

/** Everything shown on the gallery page: curated photos and photos from articles. */
export async function getAllPhotos(lang: Lang = 'cs'): Promise<Photo[]> {
  return [...getPhotos(lang), ...(await getArticlePhotos(lang))].sort(byYear);
}

export function getYears(photos: Photo[]): number[] {
  return [...new Set(photos.map((p) => p.year))].sort((a, b) => b - a);
}
