/** The four stops of the road trip, in route order. */
export const STOPS = ['home', 'about', 'projects', 'contact'] as const;
export type StopId = (typeof STOPS)[number];

/** Locales, Dutch first: it is the default and the language copy is written in. */
export const LOCALES = ['nl', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** URL slug per stop and locale. Home has no slug. */
const SLUGS: Record<Locale, Record<StopId, string>> = {
	nl: { home: '', about: 'over-mij', projects: 'projecten', contact: 'contact' },
	en: { home: '', about: 'about', projects: 'projects', contact: 'contact' }
};

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}

/** True when the slug names a stop in at least one locale. */
export function isStopSlug(value: string): boolean {
	return LOCALES.some((locale) => Object.values(SLUGS[locale]).includes(value));
}

/** True when the slug is the Projecten segment in at least one locale. */
export function isProjectsSlug(value: string): boolean {
	return LOCALES.some((locale) => SLUGS[locale].projects === value);
}

export function stopFromSlug(locale: Locale, slug: string | undefined): StopId | undefined {
	const wanted = slug ?? '';
	return STOPS.find((stop) => SLUGS[locale][stop] === wanted);
}

/** The stop's URL segment in this locale; empty for Home. */
export function stopSlug(locale: Locale, stop: StopId): string {
	return SLUGS[locale][stop];
}

export function stopHref(locale: Locale, stop: StopId): string {
	const slug = stopSlug(locale, stop);
	return slug ? `/${locale}/${slug}` : `/${locale}`;
}

/** The privacy and cookie statement: a page of its own, with the same slug in every language. */
export function privacyHref(locale: Locale): string {
	return `/${locale}/privacy`;
}

/** The locale a pathname like `/en/about` starts with, or undefined. */
export function localeFromPath(pathname: string): Locale | undefined {
	const [, locale] = pathname.split('/');
	return locale && isLocale(locale) ? locale : undefined;
}

/**
 * Resolves a pathname like `/nl/over-mij` to its stop, or undefined for other paths. A case page
 * (`/nl/projecten/<slug>`) belongs to the Projecten stop, so the car stays parked there; extra
 * segments under any other stop stay unresolved.
 */
export function stopFromPath(pathname: string): StopId | undefined {
	const [, locale, slug, ...rest] = pathname.replace(/\/+$/, '').split('/');
	if (!locale || !isLocale(locale) || rest.length > 1) return undefined;
	const stop = stopFromSlug(locale, slug);
	if (rest.length === 1 && (stop !== 'projects' || !rest[0])) return undefined;
	return stop;
}

/** The case slug a pathname like `/nl/projecten/topobinder` ends with, or undefined. Cases share their slug across languages. */
export function caseFromPath(pathname: string): string | undefined {
	const [, locale, slug, caseSlug, ...rest] = pathname.replace(/\/+$/, '').split('/');
	if (!locale || !isLocale(locale) || !caseSlug || rest.length > 0) return undefined;
	return stopFromSlug(locale, slug) === 'projects' ? caseSlug : undefined;
}

/** A case page's URL: under the Projecten slug of the locale. */
export function caseHref(locale: Locale, slug: string): string {
	return `${stopHref(locale, 'projects')}/${slug}`;
}

export function stopIndex(stop: StopId): number {
	return STOPS.indexOf(stop);
}
