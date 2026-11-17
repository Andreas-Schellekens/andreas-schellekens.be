import type { StopId } from '#lib/stops.ts';

/**
 * Placeholder copy for the motion spike. Real Dutch copy is written by Andreas in milestone 4
 * and moves to Markdown with a schema in milestone 3.
 */
export const SPIKE_COPY: Record<StopId, { nav: string; title: string; lead: string }> = {
	home: {
		nav: 'Home',
		title: 'Andreas Schellekens',
		lead: 'Vultekst voor de motion spike. De echte tekst volgt in mijlpaal 4.'
	},
	about: {
		nav: 'Over mij',
		title: 'Over mij',
		lead: 'Vultekst voor de motion spike. De echte tekst volgt in mijlpaal 4.'
	},
	projects: {
		nav: 'Projecten',
		title: 'Projecten',
		lead: 'Vultekst voor de motion spike. De echte tekst volgt in mijlpaal 4.'
	},
	contact: {
		nav: 'Contact',
		title: 'Contact',
		lead: 'Vultekst voor de motion spike. De echte tekst volgt in mijlpaal 4.'
	}
};

/** Neutral filler paragraphs so pages are long enough to scroll the stage out of view. */
export const FILLER = [
	'Deze alinea is vultekst. Ze bestaat alleen om de pagina lang genoeg te maken, zodat je kunt scrollen en kunt zien wat de stage doet als ze uit beeld verdwijnt.',
	'Ook deze alinea is vultekst. Navigeer gerust tijdens het scrollen: de inhoud wisselt meteen, de rit loopt erachter.',
	'Laatste alinea vultekst. Probeer ook de knop Beweging bovenaan, en de varianten ?drive=a, ?drive=c, ?dir=forward en ?perf in de adresbalk.'
];
