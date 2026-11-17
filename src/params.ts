import { defineParams } from '@sveltejs/kit/params';
import { isLocale, isStopSlug } from '#lib/stops';

export const params = defineParams({
	locale: (param) => (isLocale(param) ? param : undefined),
	stop: (param) => (isStopSlug(param) ? param : undefined)
});
