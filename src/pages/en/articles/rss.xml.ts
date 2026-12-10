import type { APIContext } from 'astro';
import { articlesFeed } from '../../../lib/rss';

export const GET = (context: APIContext) => articlesFeed('en', context.site!);
