import { error } from '@sveltejs/kit';
import { projectsFor } from '#lib/content/cases.ts';
import { stopContent } from '#lib/content/pages.ts';
import { LOCALES, STOPS, stopFromSlug, stopSlug } from '#lib/stops.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** Every stop in every locale, so pages no link leads to (yet) are prerendered too. */
export const entries: EntryGenerator = () =>
	LOCALES.flatMap((locale) => STOPS.map((stop) => ({ locale, stop: stopSlug(locale, stop) || undefined })));

export const load: PageLoad = ({ params }) => {
	const stop = stopFromSlug(params.locale, params.stop);
	if (!stop) error(404, 'Not found');
	// Projecten lists the projects; the other stops have none.
	const projects = stop === 'projects' ? projectsFor(params.locale) : null;
	return { locale: params.locale, stop, content: stopContent(params.locale, stop), projects };
};
