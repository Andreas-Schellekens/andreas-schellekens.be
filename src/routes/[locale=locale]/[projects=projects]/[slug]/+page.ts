import { error } from '@sveltejs/kit';
import { caseContent, caseSlugs } from '#lib/content/cases.ts';
import { LOCALES, stopFromSlug, stopSlug } from '#lib/stops.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** One page per case file in every language, so adding a case needs no code change. */
export const entries: EntryGenerator = () =>
	LOCALES.flatMap((locale) => caseSlugs().map((slug) => ({ locale, projects: stopSlug(locale, 'projects'), slug })));

export const load: PageLoad = async ({ params }) => {
	// The matcher accepts either language's Projecten segment; only the locale's own one is a real URL.
	if (stopFromSlug(params.locale, params.projects) !== 'projects') error(404, 'Not found');
	const content = await caseContent(params.locale, params.slug);
	if (!content) error(404, 'Not found');
	return { locale: params.locale, content };
};
