import { defineParams } from '@sveltejs/kit/params';
import { isLocale, isStopSlug } from '#lib/stops.ts';

export const params = defineParams({
	locale: (param) => (isLocale(param) ? param : undefined),
	stop: (param) => (isStopSlug(param) ? param : undefined)
});
