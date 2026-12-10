import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';
import data from '../data/gallery.json';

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
}

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/gallery/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

/** All gallery photos with titles in the given language, newest year first. */
export function getPhotos(lang: Lang = 'cs'): Photo[] {
  return (data as PhotoData[])
    .map((p) => {
      const mod = files[`../assets/gallery/${p.file}`];
      if (!mod) throw new Error(`gallery.json: missing image src/assets/gallery/${p.file}`);
      return {
        file: p.file,
        title: lang === 'en' ? (p.title_en ?? p.title) : p.title,
        year: p.year,
        tags: p.tags ?? [],
        image: mod.default,
      };
    })
    .sort((a, b) => b.year - a.year);
}

export function getYears(photos: Photo[]): number[] {
  return [...new Set(photos.map((p) => p.year))].sort((a, b) => b - a);
}
