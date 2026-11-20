import type { Locale, StopId } from '#lib/stops.ts';

/**
 * Interface strings, one typed dictionary per locale (CLAUDE.md section 7). Page copy lives in
 * `content/<locale>/*.md`; this holds only the words the interface itself needs on every page.
 */
export interface Dictionary {
	/** Value for `<html lang>` and `hreflang`. */
	lang: string;
	skipLink: string;
	/** Accessible name of the primary navigation. */
	nav: string;
	/** Accessible name of the route strip that appears on scroll (variant `?map=b`). */
	routeStrip: string;
	/** Stop names in the route and on the road signs. */
	stops: Record<StopId, string>;
	motion: { label: string; on: string; off: string };
	/** The link to the same page in the other language: its short label and the language's own name. */
	switchTo: { short: string; name: string };
}

export const DICTIONARY: Record<Locale, Dictionary> = {
	nl: {
		lang: 'nl',
		skipLink: 'Naar de inhoud',
		nav: 'Hoofdnavigatie',
		routeStrip: 'Route',
		stops: { home: 'Home', about: 'Over mij', projects: 'Projecten', contact: 'Contact' },
		motion: { label: 'Beweging', on: 'aan', off: 'uit' },
		switchTo: { short: 'EN', name: 'English' }
	},
	en: {
		lang: 'en',
		skipLink: 'Skip to content',
		nav: 'Main navigation',
		routeStrip: 'Route',
		stops: { home: 'Home', about: 'About', projects: 'Projects', contact: 'Contact' },
		motion: { label: 'Motion', on: 'on', off: 'off' },
		switchTo: { short: 'NL', name: 'Nederlands' }
	}
};

/** The other locale: the target of the language switch. */
export function otherLocale(locale: Locale): Locale {
	return locale === 'nl' ? 'en' : 'nl';
}
