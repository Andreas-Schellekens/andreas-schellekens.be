import { error } from '@sveltejs/kit';
import { stopFromSlug } from '#lib/stops.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const stop = stopFromSlug(params.locale, params.stop);
	if (!stop) error(404, 'Not found');
	return { locale: params.locale, stop };
};
