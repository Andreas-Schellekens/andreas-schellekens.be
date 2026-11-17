/** The four stops of the road trip, in route order. */
export const STOPS = ['home', 'about', 'projects', 'contact'] as const;
export type StopId = (typeof STOPS)[number];

/** Locales with content. English is added in milestone 3. */
export const LOCALES = ['nl'] as const;
export type Locale = (typeof LOCALES)[number];

/** URL slug per stop and locale. Home has no slug. */
const SLUGS: Record<Locale, Record<StopId, string>> = {
	nl: { home: '', about: 'over-mij', projects: 'projecten', contact: 'contact' }
};

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}

/** True when the slug names a stop in at least one locale. */
export function isStopSlug(value: string): boolean {
	return LOCALES.some((locale) => Object.values(SLUGS[locale]).includes(value));
}

export function stopFromSlug(locale: Locale, slug: string | undefined): StopId | undefined {
	const wanted = slug ?? '';
	return STOPS.find((stop) => SLUGS[locale][stop] === wanted);
}

export function stopHref(locale: Locale, stop: StopId): string {
	const slug = SLUGS[locale][stop];
	return slug ? `/${locale}/${slug}` : `/${locale}`;
}

/** Resolves a pathname like `/nl/over-mij` to its stop, or undefined for other paths. */
export function stopFromPath(pathname: string): StopId | undefined {
	const [, locale, slug, ...rest] = pathname.replace(/\/+$/, '').split('/');
	if (!locale || !isLocale(locale) || rest.length > 0) return undefined;
	return stopFromSlug(locale, slug);
}

export function stopIndex(stop: StopId): number {
	return STOPS.indexOf(stop);
}
