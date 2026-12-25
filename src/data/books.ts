import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';
import vladivostop from '../assets/books/vladivostop.jpg';
import jasanove from '../assets/books/jasanove-basne.jpg';

/**
 * Komix pages, cut from the scan by scripts/split-komix.py. Files are named by their place in the
 * scan (p<sheet>-<panel>, panels row by row); this list is the reading order – reorder freely.
 * The first page is the front cover, the last one the back cover.
 */
const KOMIX_ORDER = [
  'p08-2', // cover: Plzeňský dark komiks
  'p01-1', 'p01-2', 'p01-3', 'p01-4', 'p01-5', 'p01-6',
  'p02-1', 'p02-2', 'p02-3', 'p02-4', 'p02-5', 'p02-6',
  'p03-1', 'p03-2', 'p03-3', 'p03-4', 'p03-5', 'p03-6',
  'p04-1', 'p04-2', 'p04-3', 'p04-4', 'p04-5', 'p04-6',
  'p05-1', 'p05-2', 'p05-3', 'p05-4', 'p05-5', 'p05-6',
  'p06-1', 'p06-2', 'p06-3', 'p06-4', 'p06-5', 'p06-6',
  'p07-1', 'p07-2', 'p07-3', 'p07-4', 'p07-5', 'p07-6',
  'p08-3', 'p08-4', 'p08-5', 'p08-6',
  'p08-1', // back: credits
];
const komixFiles = import.meta.glob<ImageMetadata>('../assets/komix/*.jpg', { eager: true, import: 'default' });
const komix = KOMIX_ORDER.map((name) => {
  const img = komixFiles[`../assets/komix/${name}.jpg`];
  if (!img) throw new Error(`Komix page ${name}.jpg not found in src/assets/komix`);
  return img;
});

export interface Book {
  id: string;
  title: string;
  subtitle: Record<Lang, string>;
  cover: ImageMetadata;
  /** Spine / back colour of the 3D model and the colour of the spine lettering (from the original site). */
  spine: string;
  spineInk: string;
  year: number;
  pages: number;
  isbn?: string;
  illustrator?: string;
  buy?: string;
  soldOut?: boolean;
  /** Intro video, played when arriving at the book via its link. */
  video?: { webm: string; mp4: string };
  description: Record<Lang, string[]>;
  /** Related articles (ids in the Czech collection). */
  related: string[];
  /** Pages to leaf through in the on-page flipbook (first = front cover, last = back cover). */
  flipbook?: ImageMetadata[];
}

export const BOOKS: Book[] = [
  {
    id: 'jasanove-basne',
    title: 'Jasanové básně',
    subtitle: { cs: 'Básně o jízdě na jasanových lyžích', en: 'Ash-Wood Poems – verses about skiing on ash-wood skis' },
    cover: jasanove,
    spine: '#dae2e5',
    spineInk: '#7f9cab',
    year: 2017,
    pages: 80,
    isbn: '978-80-270-2161-1',
    illustrator: 'Ana Banica',
    buy: 'https://www.kosmas.cz/knihy/237345/jasanove-basne/',
    description: {
      cs: [
        'Sbírka krátkých básní, které vznikaly na stopě i na sjezdovce – při jízdě na starých jasanových lyžích, v zimní krajině a jiskřícím sněhu.',
        'Verše doprovázejí ilustrace rumunské výtvarnice Any Banici.',
      ],
      en: [
        'A collection of short poems born on the ski track – riding old ash-wood skis through winter landscapes and sparkling snow.',
        'The verses are accompanied by illustrations by the Romanian artist Ana Banica. The book is in Czech.',
      ],
    },
    related: ['jizda-na-jasanovych-lyzich-ze-me-dela-basnika', 'jasanove-mistrovstvi', 'drevene-lyze-jsou-nestarnouci-hit'],
  },
  {
    id: 'vladivostop',
    title: 'Vladivostop',
    subtitle: { cs: 'Zápisky z cesty na Dálný východ', en: 'Notes from a journey to the Far East' },
    cover: vladivostop,
    spine: '#64a9ba',
    spineInk: '#ffffff',
    year: 2010,
    pages: 168,
    isbn: '978-80-254-8245-2',
    buy: 'https://www.kosmas.cz/knihy/156171/vladivostop/',
    soldOut: true,
    video: { webm: '/video/stoparka_1_0.webm', mp4: '/video/stoparka_1_0.mp4' },
    description: {
      cs: [
        'Kateřina vypráví o jízdě autostopem z Třebíče do Vladivostoku. Na cestu se vypravila v létě roku 2009, na vlastní pěst s batohem na zádech.',
        'Potkala zajímavé lidi, prozkoumala ruská velkoměsta i sibiřskou divočinu a poznala Rusko jiné, než jaké známe z večerních zpráv.',
      ],
      en: [
        'Kateřina tells the story of hitchhiking from Třebíč in the Czech Republic all the way to Vladivostok. She set off in the summer of 2009, on her own, with a backpack.',
        'She met remarkable people, explored Russian cities and the Siberian wilderness, and discovered a Russia very different from the one on the evening news. The book is in Czech.',
      ],
    },
    related: ['stopem-na-dalny-vychod', 'stopem-do-vladivostoku', 'cerna-duse-sachalinu'],
  },
  {
    id: 'komix',
    title: 'Plzeňský dark komiks',
    subtitle: { cs: 'Komix', en: 'A comic' },
    cover: komix[0],
    spine: '#f4f1ea',
    spineInk: '#1a1a1a',
    year: 2025,
    pages: komix.length,
    illustrator: 'Kateřina Mandulová',
    description: {
      cs: [
        'Samizdatový komiks o Plzni a okolí – Krimi Plzeň, místní názvy, pivo a černý humor.',
        'Nakreslila Kateřina Mandulová, komiksový konzultant Jan Rambousek Král, technická podpora Alexandros Rusidis. Prolistujte si ho.',
      ],
      en: [
        'A samizdat comic about Pilsen and its surroundings – crime news, local place names, beer and dark humour.',
        'Drawn by Kateřina Mandulová, comic consultant Jan Rambousek Král, technical support Alexandros Rusidis. Leaf through it below. The comic is in Czech.',
      ],
    },
    related: [],
    flipbook: komix,
  },
];

/** Order on the books page (/knizky); the home-page shelf keeps the order of BOOKS. */
const BOOKS_PAGE_ORDER = ['komix', 'jasanove-basne', 'vladivostop'];
export const BOOKS_PAGE = [...BOOKS].sort((a, b) => {
  const ia = BOOKS_PAGE_ORDER.indexOf(a.id), ib = BOOKS_PAGE_ORDER.indexOf(b.id);
  return (ia < 0 ? Infinity : ia) - (ib < 0 ? Infinity : ib);
});
