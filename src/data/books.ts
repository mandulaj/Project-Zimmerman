import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';
import vladivostop from '../assets/books/vladivostop.jpg';
import jasanove from '../assets/books/jasanove-basne.jpg';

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
  isbn: string;
  illustrator?: string;
  buy: string;
  soldOut?: boolean;
  /** Intro video, played when arriving at the book via its link. */
  video?: { webm: string; mp4: string };
  description: Record<Lang, string[]>;
  /** Related articles (ids in the Czech collection). */
  related: string[];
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
];
