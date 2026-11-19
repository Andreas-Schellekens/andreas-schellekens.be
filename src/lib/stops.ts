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

/** The locale a pathname like `/en/about` starts with, or undefined. */
export function localeFromPath(pathname: string): Locale | undefined {
	const [, locale] = pathname.split('/');
	return locale && isLocale(locale) ? locale : undefined;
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
