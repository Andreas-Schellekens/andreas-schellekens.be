import type { Locale, StopId } from '#lib/stops.ts';
import type { HomeContent, StopContent } from './schema.ts';

type Meta<T> = Omit<T, 'html'>;

/**
 * Every stop page in every locale, compiled at build time (markdown.ts). The frontmatter (title,
 * lead, description, the hero's lines) is bundled with the page code: it is a few lines per page,
 * and the heading of a stop must be there at the click. The body is a chunk per page and language:
 * with real copy the bodies of all pages in both languages cost every page 2.5 KB gzip of
 * JavaScript and pushed Projecten over its budget (PERF.md, 2026-11-22). A page's body loads with
 * the page; SvelteKit fetches it when a link is hovered or touched, and the layout fetches the
 * bodies of the current language a few seconds after the first view (preloadBodies), so a click
 * on a stop still waits for nothing (CLAUDE.md, hard UX rule 1).
 */
const META = import.meta.glob<Meta<StopContent>>('/content/*/*.md', { eager: true, import: 'default', query: '?meta' });
const FULL = import.meta.glob<StopContent>('/content/*/*.md', { import: 'default' });

/** A stop page's frontmatter, at once. */
export function stopMeta(locale: Locale, stop: 'home'): Meta<HomeContent>;
export function stopMeta(locale: Locale, stop: StopId): Meta<StopContent>;
export function stopMeta(locale: Locale, stop: StopId): Meta<StopContent> {
	const page = META[`/content/${locale}/${stop}.md`];
	if (!page) throw new Error(`Missing content file: content/${locale}/${stop}.md`);
	return page;
}

/** A whole stop page, body included, for its own route. */
export async function stopContent(locale: Locale, stop: StopId): Promise<StopContent> {
	const load = FULL[`/content/${locale}/${stop}.md`];
	if (!load) throw new Error(`Missing content file: content/${locale}/${stop}.md`);
	return load();
}

/** Fetches the bodies of every stop page in one language, ahead of a click. */
export function preloadBodies(locale: Locale): void {
	for (const [file, load] of Object.entries(FULL)) if (file.startsWith(`/content/${locale}/`)) void load().catch(() => {});
}
