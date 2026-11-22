import { error } from '@sveltejs/kit';
import { stopContent } from '#lib/content/pages.ts';
import { LOCALES, STOPS, stopFromSlug, stopSlug } from '#lib/stops.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** Every stop in every locale, so pages no link leads to (yet) are prerendered too. Projecten has its own route. */
const HERE = STOPS.filter((stop) => stop !== 'projects');
export const entries: EntryGenerator = () =>
	LOCALES.flatMap((locale) => HERE.map((stop) => ({ locale, stop: stopSlug(locale, stop) || undefined })));

export const load: PageLoad = async ({ params }) => {
	const stop = stopFromSlug(params.locale, params.stop);
	// Projecten is served by the route beside this one, which SvelteKit tries first.
	if (!stop || stop === 'projects') error(404, 'Not found');
	return { locale: params.locale, stop, content: await stopContent(params.locale, stop) };
};
