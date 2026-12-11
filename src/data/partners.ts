import type { Lang } from '../i18n';
import devold from '../assets/partneri/devold.jpg';
import vakuum from '../assets/partneri/vakuum.jpg';
import tesco from '../assets/partneri/tesco.jpg';
import norskamoda from '../assets/partneri/norskamoda.jpg';
import vertikala from '../assets/partneri/vertikala.jpg';

/**
 * Partners shown on /partneri. Logo files live in src/assets/partneri.
 * url: leave out if the partner has no working website (then the logo is not a link).
 */
export interface Partner {
  name: string;
  logo: ImageMetadata;
  url?: string;
  note?: Record<Lang, string>;
}

export const PARTNERS: Partner[] = [
  { name: 'Devold', logo: devold, url: 'https://www.devold.cz/' },
  { name: 'Vakuum-Servis', logo: vakuum, url: 'https://www.vakuum-servis.cz/' },
  { name: 'Nadační fond Tesco', logo: tesco }, // old link itesco.cz/cs no longer works
  { name: 'Norskamoda.cz', logo: norskamoda, url: 'https://www.norskamoda.cz/' },
  { name: 'Vertikála', logo: vertikala }, // old link ck-vertikala.cz no longer exists
];
