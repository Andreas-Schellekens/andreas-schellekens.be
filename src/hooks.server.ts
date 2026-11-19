import type { Handle } from '@sveltejs/kit/hooks';
import { DICTIONARY } from '#lib/i18n.ts';
import { localeFromPath } from '#lib/stops.ts';

/** Fills `<html lang="%lang%">` in app.html with the page's language (prerendered per page). */
export const handle: Handle = ({ event, resolve }) => {
	const lang = DICTIONARY[localeFromPath(event.url.pathname) ?? 'nl'].lang;
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', lang) });
};
