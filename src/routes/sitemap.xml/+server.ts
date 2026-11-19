import { SITE_URL } from '#lib/site.ts';
import { LOCALES, STOPS, stopHref } from '#lib/stops.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/**
 * Every stop in every locale, each with its language alternates (the same set as the pages'
 * hreflang links). Case pages join here with the case template in M4, from their content files.
 */
export const GET: RequestHandler = () => {
	const urls = STOPS.flatMap((stop) =>
		LOCALES.map((locale) => {
			const alternates = [
				...LOCALES.map((alternate) => [alternate, stopHref(alternate, stop)]),
				['x-default', stopHref('nl', stop)]
			].map(([lang, href]) => `\n\t\t<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${href}"/>`);
			return `\n\t<url>\n\t\t<loc>${SITE_URL}${stopHref(locale, stop)}</loc>${alternates.join('')}\n\t</url>`;
		})
	);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
