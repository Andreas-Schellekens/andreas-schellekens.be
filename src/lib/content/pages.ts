import type { Locale, StopId } from '#lib/stops.ts';
import type { HomeMeta, StopContent, StopContents, StopMeta } from './schema.ts';

/**
 * Every stop page in every locale, compiled at build time (markdown.ts). What every page needs of
 * a stop (its heading, lead and the hero's lines: schema.ts, META_FIELDS) is bundled with the page
 * code: a few lines per page, and the heading of a stop must be there at the click. The rest (the
 * sections and the body) is a chunk per page and language: with real copy, all pages in both
 * languages cost every page 2.5 KB gzip of JavaScript and pushed Projecten over its budget
 * (PERF.md, 2026-11-22). A page's chunk loads with the page; SvelteKit fetches it when a link is
 * hovered or touched, and the layout fetches those of the current language a few seconds after the
 * first view (preloadBodies), so a click on a stop still waits for nothing (CLAUDE.md, hard UX rule 1).
 *
 * Only the four stops: any other page (privacy.md) is loaded by its own route.
 */
const META = import.meta.glob<StopMeta>('/content/*/{home,about,projects,contact}.md', { eager: true, import: 'default', query: '?meta' });
const FULL = import.meta.glob<StopContent>('/content/*/{home,about,projects,contact}.md', { import: 'default' });

/** What every page carries of a stop page, at once. */
export function stopMeta(locale: Locale, stop: 'home'): HomeMeta;
export function stopMeta(locale: Locale, stop: StopId): StopMeta;
export function stopMeta(locale: Locale, stop: StopId): StopMeta {
	const page = META[`/content/${locale}/${stop}.md`];
	if (!page) throw new Error(`Missing content file: content/${locale}/${stop}.md`);
	return page;
}

/** A whole stop page, for its own route. */
export async function stopContent<S extends StopId>(locale: Locale, stop: S): Promise<StopContents[S]> {
	const load = FULL[`/content/${locale}/${stop}.md`];
	if (!load) throw new Error(`Missing content file: content/${locale}/${stop}.md`);
	return (await load()) as StopContents[S];
}

/** Fetches every stop page of one language, ahead of a click. */
export function preloadBodies(locale: Locale): void {
	for (const [file, load] of Object.entries(FULL)) if (file.startsWith(`/content/${locale}/`)) void load().catch(() => {});
}
