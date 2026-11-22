import { error } from '@sveltejs/kit';
import { projectsFor } from '#lib/content/cases.ts';
import { stopContent } from '#lib/content/pages.ts';
import { LOCALES, stopFromSlug, stopSlug } from '#lib/stops.ts';
import type { EntryGenerator, PageLoad } from './$types';

/**
 * Projecten is a stop like the others, with a route of its own: the project list and its code are
 * then in this page's chunk and not in every stop's. The layout fetches that chunk once the first
 * view is in (routes/+layout.svelte), so a click on Projecten still waits for nothing.
 */
export const entries: EntryGenerator = () => LOCALES.map((locale) => ({ locale, projects: stopSlug(locale, 'projects') }));

export const load: PageLoad = async ({ params }) => {
	// The matcher accepts either language's Projecten segment; only the locale's own one is a real URL.
	if (stopFromSlug(params.locale, params.projects) !== 'projects') error(404, 'Not found');
	return { locale: params.locale, content: await stopContent(params.locale, 'projects'), projects: await projectsFor(params.locale) };
};
