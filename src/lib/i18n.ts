import type { ProjectKind } from '#lib/content/kinds.ts';
import type { CASE_STATUSES } from '#lib/content/schema.ts';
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
	/** The second navigation: the route strip that shows once the header has scrolled away. */
	navStrip: string;
	/** Stop names in the route and on the road signs. */
	stops: Record<StopId, string>;
	motion: { label: string; on: string; off: string };
	/** The button that drives on: to the next stop (given its name), and from the last stop back to the first. */
	drive: { to: (stop: string) => string; restart: string };
	/** The link to the same page in the other language: its short label and the language's own name. */
	switchTo: { short: string; name: string };
	/** Labels on case cards and case pages. */
	cases: {
		/** Accessible name of the index of sections on Projecten, the heading of the featured cases, and the sections per kind. */
		index: string;
		featured: string;
		/**
		 * The screen on Projecten (Showcase.svelte): its name, how many projects are on it, the name of
		 * the group of tabs, the two buttons that step through them, and the links to a case page and to a site.
		 */
		screen: string;
		screenCount: (count: number) => string;
		screenPick: string;
		previous: string;
		next: string;
		toCase: string;
		toSite: string;
		kinds: Record<ProjectKind, string>;
		role: string;
		tech: string;
		result: string;
		year: string;
		status: string;
		statuses: Record<(typeof CASE_STATUSES)[number], string>;
		problem: string;
		approach: string;
		metrics: string;
		source: string;
		links: string;
		media: string;
		/** Link text on a card, and the back link on a case page. */
		read: string;
		back: string;
	};
	/** The page for an address that does not exist: the car took a wrong turn. `route` heads the list of stops. */
	notFound: { title: string; text: string; home: string; route: string };
	/** Any other error. */
	error: { title: string; text: string };
	/**
	 * The foot of every page (SiteFooter.svelte): who Andreas is in one line, the label of its navigation, the mail link,
	 * the link to the privacy page, and the credit for the model of the car (site.ts, CAR_CREDIT): what it is, who made it, that it was changed.
	 */
	footer: { role: string; nav: string; mail: string; privacy: string; car: string; by: string; changed: string };
	/** "Onderweg" on Over mij (Offroad.svelte): how a preset key of the radio is named for a screen reader. */
	offroad: { preset: string };
}

export const DICTIONARY: Record<Locale, Dictionary> = {
	nl: {
		lang: 'nl',
		skipLink: 'Naar de inhoud',
		nav: 'Hoofdnavigatie',
		navStrip: 'Route',
		stops: { home: 'Home', about: 'Over mij', projects: 'Projecten', contact: 'Contact' },
		motion: { label: 'Beweging', on: 'aan', off: 'uit' },
		drive: { to: (stop) => `Rij naar ${stop}`, restart: 'Terug naar het begin' },
		switchTo: { short: 'EN', name: 'English' },
		cases: {
			index: 'Soorten projecten',
			featured: 'Uitgelicht',
			screen: 'Op het scherm',
			screenCount: (count) => `${count} projecten, kies er een`,
			screenPick: 'Kies een project',
			previous: 'Vorig project',
			next: 'Volgend project',
			toCase: 'Bekijk de case',
			toSite: 'Bekijk de site',
			kinds: { client: 'Klantenwerk', own: 'Eigen werk', school: 'School' },
			role: 'Mijn rol',
			tech: 'Gebouwd met',
			result: 'Resultaat',
			year: 'Jaar',
			status: 'Status',
			statuses: { live: 'Live', 'in-progress': 'In ontwikkeling', archived: 'Gearchiveerd' },
			problem: 'Het probleem',
			approach: 'Mijn aanpak',
			metrics: 'In cijfers',
			source: 'Bron',
			links: 'Bekijk het zelf',
			media: 'Beeld',
			read: 'Lees de case',
			back: 'Alle projecten'
		},
		notFound: {
			title: 'Verkeerde afslag',
			text: 'Deze pagina bestaat niet of is verhuisd, en de auto zit vast in de modder.',
			home: 'Takel me terug naar huis',
			route: 'De route'
		},
		error: { title: 'Er ging iets mis', text: 'Probeer het opnieuw, of rij verder vanaf een van de stops.' },
		footer: { role: 'Student Toegepaste Informatica en oprichter van Schellekens Digital.', nav: 'Voettekst', mail: 'E-mail', privacy: 'Privacy en cookies', car: '3D-model van de auto', by: 'van', changed: 'aangepast' },
		offroad: { preset: 'Voorkeuzetoets' }
	},
	en: {
		lang: 'en',
		skipLink: 'Skip to content',
		nav: 'Main navigation',
		navStrip: 'Route',
		stops: { home: 'Home', about: 'About', projects: 'Projects', contact: 'Contact' },
		motion: { label: 'Motion', on: 'on', off: 'off' },
		drive: { to: (stop) => `Drive to ${stop}`, restart: 'Back to the start' },
		switchTo: { short: 'NL', name: 'Nederlands' },
		cases: {
			index: 'Kinds of projects',
			featured: 'Featured',
			screen: 'On the screen',
			screenCount: (count) => `${count} projects, pick one`,
			screenPick: 'Pick a project',
			previous: 'Previous project',
			next: 'Next project',
			toCase: 'View the case',
			toSite: 'View the site',
			kinds: { client: 'Client work', own: 'Own work', school: 'School' },
			role: 'My role',
			tech: 'Built with',
			result: 'Result',
			year: 'Year',
			status: 'Status',
			statuses: { live: 'Live', 'in-progress': 'In development', archived: 'Archived' },
			problem: 'The problem',
			approach: 'My approach',
			metrics: 'In numbers',
			source: 'Source',
			links: 'See it yourself',
			media: 'Images',
			read: 'Read the case',
			back: 'All projects'
		},
		notFound: {
			title: 'Wrong turn',
			text: 'This page does not exist or has moved, and the car is stuck in the mud.',
			home: 'Tow me back home',
			route: 'The route'
		},
		error: { title: 'Something went wrong', text: 'Try again, or drive on from one of the stops.' },
		footer: { role: 'Student of Applied Computer Science and founder of Schellekens Digital.', nav: 'Footer', mail: 'Email', privacy: 'Privacy and cookies', car: '3D model of the car', by: 'by', changed: 'modified' },
		offroad: { preset: 'Preset' }
	}
};

/** The other locale: the target of the language switch. */
export function otherLocale(locale: Locale): Locale {
	return locale === 'nl' ? 'en' : 'nl';
}
