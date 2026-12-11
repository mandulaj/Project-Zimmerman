/**
 * Article tags. An article lists its tags in the frontmatter, e.g. `tags: [rozhovor]`;
 * without `tags` it counts as `clanek`. Only the ids below are allowed (a typo fails the build,
 * so the live site stays untouched). New tag = add a line here.
 * Colours stay in the blue–violet family of the site.
 */
export const TAGS = {
  clanek: { cs: 'Článek', en: 'Article', plural: { cs: 'Články', en: 'Articles' }, color: '#3f6fd8' },
  rozhovor: { cs: 'Rozhovor', en: 'Interview', plural: { cs: 'Rozhovory', en: 'Interviews' }, color: '#8b55d6' },
  audio: { cs: 'Audio', en: 'Audio', plural: { cs: 'Audio', en: 'Audio' }, color: '#2b8fc4' },
  video: { cs: 'Video', en: 'Video', plural: { cs: 'Videa', en: 'Videos' }, color: '#b44fc2' },
} as const;

export type TagId = keyof typeof TAGS;
export const TAG_IDS = Object.keys(TAGS) as [TagId, ...TagId[]];
