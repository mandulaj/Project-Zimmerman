import type { Lang } from '../i18n';
import moskva from '../assets/articles/vychod/vychod1.jpg';
import ulanUde from '../assets/articles/vychod/vychod2.jpg';
import krasnojarsk from '../assets/articles/vychod/vychod3.jpg';
import cita from '../assets/articles/vychod/vychod4.jpg';
import novosibirsk from '../assets/articles/vychod/vychod6.jpg';
import vladivostok from '../assets/articles/vladivostok/slavjanka.jpg';
import kazan from '../assets/articles/vladivostok/kazan.jpg';
import chabarovsk from '../assets/articles/vladivostok/pout-primorie.jpg';
import olchon from '../assets/articles/stop-na-olchonu/18470.jpg';
import sachalin from '../assets/articles/sachalin/sach2.jpg';

/**
 * Cities on the Vladivostop route map (Moscow → Vladivostok), in travel order.
 * x / y:    position of the dot in % of the map image (src/assets/rusko-mapa.png).
 * label:    which side of the dot the name is written on.
 * photo:    shown when hovering the city; clicking opens it full screen (with `caption`).
 * article:  id (file name) of a Czech article – clicking the city opens it instead of the photo.
 *           The photo's "from the article" link uses `from` (defaults to stopem-na-dalny-vychod).
 * A city with neither photo nor article is just a dot.
 */
export interface RouteCity {
  name: Record<Lang, string>;
  x: number;
  y: number;
  label: 'left' | 'right' | 'below';
  photo?: ImageMetadata;
  caption?: Record<Lang, string>;
  article?: string;
  from?: string;
}

/** Article the route photos come from. */
export const ROUTE_ARTICLE = 'stopem-na-dalny-vychod';

export const ROUTE: RouteCity[] = [
  {
    name: { cs: 'Moskva', en: 'Moscow' }, x: 10.6, y: 59.3, label: 'right',
    photo: moskva, caption: { cs: 'Zlaté kopule cestou do Moskvy', en: 'Golden domes on the way to Moscow' },
  },
  {
    name: { cs: 'Kazaň', en: 'Kazan' }, x: 20.6, y: 71.2, label: 'left',
    photo: kazan, caption: { cs: 'Tento sympaťák mě vezl do Kazaně', en: 'This charming guy gave me a lift to Kazan' }, from: 'stopem-do-vladivostoku',
  },
  { name: { cs: 'Jekatěrinburg', en: 'Yekaterinburg' }, x: 27.6, y: 73.2, label: 'right' },
  {
    name: { cs: 'Novosibirsk', en: 'Novosibirsk' }, x: 43.6, y: 79.8, label: 'left',
    photo: novosibirsk, caption: { cs: 'Kamarádi ze stopu do Novosibirsku', en: 'Friends from the ride to Novosibirsk' },
  },
  {
    name: { cs: 'Krasnojarsk', en: 'Krasnoyarsk' }, x: 49.5, y: 82.3, label: 'right',
    photo: krasnojarsk, caption: { cs: 'Pirožky a čaj u silnice', en: 'Pirozhki and tea by the road' },
  },
  {
    name: { cs: 'Irkutsk', en: 'Irkutsk' }, x: 58.7, y: 86.5, label: 'left',
    photo: olchon, article: 'stop-na-olchonu',
  },
  {
    name: { cs: 'Ulan-Ude', en: 'Ulan-Ude' }, x: 60.0, y: 89.3, label: 'left',
    photo: ulanUde, caption: { cs: 'Burjatský zápas', en: 'Buryat wrestling' },
  },
  { name: { cs: 'Petrovsk-Zabajkalskij', en: 'Petrovsk-Zabaykalsky' }, x: 63.7, y: 91.5, label: 'right' },
  {
    name: { cs: 'Čita', en: 'Chita' }, x: 67.6, y: 88.2, label: 'right',
    photo: cita, caption: { cs: 'Procesí u silnice', en: 'A procession by the road' },
  },
  {
    name: { cs: 'Chabarovsk', en: 'Khabarovsk' }, x: 87.7, y: 79.8, label: 'left',
    photo: chabarovsk, caption: { cs: 'Pouť na silnici mezi Chabarovskem a Vladivostokem', en: 'A pilgrimage on the road between Khabarovsk and Vladivostok' }, from: 'stopem-do-vladivostoku',
  },
  { name: { cs: 'Komsomolsk na Amuru', en: 'Komsomolsk-on-Amur' }, x: 88.2, y: 75.7, label: 'left' },
  {
    name: { cs: 'Južno-Sachalinsk', en: 'Yuzhno-Sakhalinsk' }, x: 94.8, y: 76.5, label: 'below',
    photo: sachalin, article: 'cerna-duse-sachalinu',
  },
  {
    name: { cs: 'Vladivostok', en: 'Vladivostok' }, x: 89.2, y: 94.5, label: 'left',
    photo: vladivostok, caption: { cs: 'Pobřeží Ussurijského zálivu u Slavjanky', en: 'The coast of Ussuri Bay near Slavyanka' }, from: 'stopem-do-vladivostoku',
  },
];
