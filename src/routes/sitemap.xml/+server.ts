import { caseSlugs } from '#lib/content/cases.ts';
import { SITE_URL } from '#lib/site.ts';
import { caseHref, LOCALES, privacyHref, STOPS, stopHref, type Locale } from '#lib/stops.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/** One `<url>` with the language alternates (the same set as the pages' hreflang links). */
function entry(hrefIn: (locale: Locale) => string, locale: Locale): string {
	const alternates = [...LOCALES.map((alternate) => [alternate, hrefIn(alternate)]), ['x-default', hrefIn('nl')]].map(
		([lang, href]) => `\n\t\t<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${href}"/>`
	);
	return `\n\t<url>\n\t\t<loc>${SITE_URL}${hrefIn(locale)}</loc>${alternates.join('')}\n\t</url>`;
}

/** Every stop, every case (from its content files) and the privacy page in every locale, each with its language alternates. */
export const GET: RequestHandler = () => {
	const urls = [
		...STOPS.flatMap((stop) => LOCALES.map((locale) => entry((l) => stopHref(l, stop), locale))),
		...caseSlugs().flatMap((slug) => LOCALES.map((locale) => entry((l) => caseHref(l, slug), locale))),
		...LOCALES.map((locale) => entry(privacyHref, locale))
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
