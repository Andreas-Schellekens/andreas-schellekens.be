import type { ProjectList, ProjectRow } from '#lib/content/cases.ts';
import type { ProjectKind } from '#lib/content/kinds.ts';
import type { CaseCardContent } from '#lib/content/schema.ts';

/**
 * Sample projects, not content: `/nl/projecten?list=sample` shows Projecten at the length it will
 * have (fifteen projects over three kinds), so the page can be judged before the real projects
 * are written. None of this is real work except the name Topobinder. Imported on demand; delete
 * this file and the switch in the stop page once the real list is long enough to judge.
 */
const featured = (slug: string, title: string, kind: ProjectKind, tech: string[], order: number): CaseCardContent => ({
	slug,
	title,
	kind,
	tech,
	order,
	year: 2026,
	status: 'live',
	role: 'Voorbeeld: wat ik zelf deed, in één zin.',
	summary: 'Voorbeeldzin: wat het is en voor wie, in één regel.',
	result: 'Voorbeeld: wat het opleverde.',
	featured: true
});

let order = 0;
const row = (title: string, summary: string, year: number, tech: string[], page = false): ProjectRow => ({
	slug: `voorbeeld-${++order}`,
	title: `Voorbeeld: ${title}`,
	summary: `Voorbeeldzin: ${summary}`,
	role: 'Voorbeeld: mijn rol',
	year,
	tech,
	order,
	href: page ? '#' : undefined
});

export const SAMPLE: ProjectList = {
	screens: [],
	featured: [
		featured('topobinder', 'Topobinder', 'own', ['Rust', 'Svelte'], 1),
		featured('voorbeeld-garage', 'Voorbeeld: planning voor een garage', 'client', ['SvelteKit', 'PostgreSQL'], 2)
	],
	kinds: [
		{
			kind: 'client',
			rows: [
				row('site voor een transportbedrijf', 'offerteaanvragen zonder telefoontjes.', 2025, ['SvelteKit'], true),
				row('webshop met maatwerk', 'bestellen met eigen afmetingen.', 2025, ['Next.js', 'Stripe'], true),
				row('boekingstool', 'reserveren in drie stappen.', 2024, ['Laravel', 'Vue'])
			]
		},
		{
			kind: 'own',
			rows: [
				row('eigen bundler-experiment', 'waarom en wat ik eruit leerde.', 2025, ['Rust']),
				row('weer-app', 'één scherm, geen instellingen.', 2024, ['Flutter']),
				row('spel in de browser', 'een avond bouwen, een week bijschaven.', 2023, ['TypeScript', 'Canvas'])
			]
		},
		{
			kind: 'school',
			rows: [
				row('eindwerk derde jaar', 'het vraagstuk en mijn deel erin.', 2026, ['.NET', 'Angular'], true),
				row('groepsproject API', 'wat de groep bouwde en wat ik deed.', 2026, ['Node.js', 'MongoDB']),
				row('mobiele app', 'opdracht, aanpak, resultaat.', 2025, ['Flutter', 'Firebase']),
				row('databankontwerp', 'van schema tot rapport.', 2025, ['SQL Server']),
				row('game in Unity', 'één level, goed afgewerkt.', 2025, ['Unity', 'C#']),
				row('netwerkopdracht', 'opzet en wat er misliep.', 2024, ['Linux', 'Docker']),
				row('eerste website', 'waar het begon.', 2024, ['HTML', 'CSS'])
			]
		}
	]
};
