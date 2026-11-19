import type { Locale, StopId } from '#lib/stops.ts';
import type { HomeContent, StopContent } from './schema.ts';

/**
 * Every stop page in every locale, compiled at build time (markdown.ts). Bundled with the page code,
 * not loaded as data, so a click on a stop never waits for the network (CLAUDE.md, hard UX rule 1).
 */
const PAGES = import.meta.glob<StopContent>('/content/*/*.md', { eager: true, import: 'default' });

export function stopContent(locale: Locale, stop: 'home'): HomeContent;
export function stopContent(locale: Locale, stop: StopId): StopContent;
export function stopContent(locale: Locale, stop: StopId): StopContent {
	const page = PAGES[`/content/${locale}/${stop}.md`];
	if (!page) throw new Error(`Missing content file: content/${locale}/${stop}.md`);
	return page;
}
