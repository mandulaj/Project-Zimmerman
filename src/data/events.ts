import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';

/**
 * Upcoming events (talks, book launches, expeditions…) for /akce and the home page.
 * The list is empty for now – add an entry and it appears on /akce and, while it is upcoming,
 * as a "Chystané akce" box on the home page. Past events (date before today) are hidden.
 *
 * Example:
 * {
 *   date: '2027-03-12',            // ISO date; time optional in `time`
 *   time: '19:00',
 *   title: { cs: 'Přednáška: Sněžný leopard', en: 'Talk: Snow Leopard' },
 *   place: { cs: 'Kino Pilotů, Praha', en: 'Kino Pilotů, Prague' },
 *   description: { cs: 'Povídání o expedici…', en: 'A talk about the expedition…' },
 *   link: 'https://…',              // optional (tickets, Facebook event…)
 * },
 */
export interface SiteEvent {
  date: string;
  time?: string;
  title: Record<Lang, string>;
  place?: Record<Lang, string>;
  description?: Record<Lang, string>;
  link?: string;
  image?: ImageMetadata;
}

export const EVENTS: SiteEvent[] = [];

/** Upcoming events, soonest first (today counts as upcoming). */
export function upcomingEvents(now = new Date()): SiteEvent[] {
  const today = now.toISOString().slice(0, 10);
  return EVENTS.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}
