import { defineParams } from '@sveltejs/kit/params';
import { isLocale, isProjectsSlug, isStopSlug } from '#lib/stops.ts';

export const params = defineParams({
	locale: (param) => (isLocale(param) ? param : undefined),
	stop: (param) => (isStopSlug(param) ? param : undefined),
	// The Projecten segment, the parent of case pages; the route checks it against the locale.
	projects: (param) => (isProjectsSlug(param) ? param : undefined)
});
