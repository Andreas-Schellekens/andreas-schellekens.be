import { error } from '@sveltejs/kit';
import type { StopContent } from '#lib/content/schema.ts';
import { LOCALES } from '#lib/stops.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** The privacy statement, `content/<locale>/privacy.md`: a page of its own, not a stop, loaded only here. */
const PAGES = import.meta.glob<StopContent>('/content/*/privacy.md', { import: 'default' });

export const entries: EntryGenerator = () => LOCALES.map((locale) => ({ locale }));

export const load: PageLoad = async ({ params }) => {
	const page = PAGES[`/content/${params.locale}/privacy.md`];
	if (!page) error(404, 'Not found');
	return { locale: params.locale, content: await page() };
};
