import type { Lang } from '../i18n';

/**
 * Cities on the Vladivostop route map (Moscow → Vladivostok), in travel order.
 * x / y: position of the dot in % of the map image (src/assets/rusko-mapa.png).
 * label: which side of the dot the name is written on.
 * href: where the city links to (article, gallery…). Leave out for now = not clickable.
 */
export interface RouteCity {
  name: Record<Lang, string>;
  x: number;
  y: number;
  label: 'left' | 'right' | 'below';
  href?: string;
}

export const ROUTE: RouteCity[] = [
  { name: { cs: 'Moskva', en: 'Moscow' }, x: 10.6, y: 59.3, label: 'right' },
  { name: { cs: 'Kazaň', en: 'Kazan' }, x: 20.6, y: 71.2, label: 'left' },
  { name: { cs: 'Jekatěrinburg', en: 'Yekaterinburg' }, x: 27.6, y: 73.2, label: 'right' },
  { name: { cs: 'Novosibirsk', en: 'Novosibirsk' }, x: 43.6, y: 79.8, label: 'left' },
  { name: { cs: 'Krasnojarsk', en: 'Krasnoyarsk' }, x: 49.5, y: 82.3, label: 'right' },
  { name: { cs: 'Irkutsk', en: 'Irkutsk' }, x: 58.7, y: 86.5, label: 'left' },
  { name: { cs: 'Ulan-Ude', en: 'Ulan-Ude' }, x: 60.0, y: 89.3, label: 'left' },
  { name: { cs: 'Petrovsk-Zabajkalskij', en: 'Petrovsk-Zabaykalsky' }, x: 63.7, y: 91.5, label: 'right' },
  { name: { cs: 'Čita', en: 'Chita' }, x: 67.6, y: 88.2, label: 'right' },
  { name: { cs: 'Chabarovsk', en: 'Khabarovsk' }, x: 87.7, y: 79.8, label: 'left' },
  { name: { cs: 'Komsomolsk na Amuru', en: 'Komsomolsk-on-Amur' }, x: 88.2, y: 75.7, label: 'left' },
  { name: { cs: 'Južno-Sachalinsk', en: 'Yuzhno-Sakhalinsk' }, x: 94.8, y: 76.5, label: 'below' },
  { name: { cs: 'Vladivostok', en: 'Vladivostok' }, x: 89.2, y: 94.5, label: 'left' },
];
