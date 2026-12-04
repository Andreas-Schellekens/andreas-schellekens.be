import { LOCALES, caseHref, type Locale } from '#lib/stops.ts';
import { PROJECT_KINDS, type ProjectKind } from './kinds.ts';
import type { CaseCardContent, CaseContent, ShortContent } from './schema.ts';

/**
 * The projects in every locale, compiled at build time (markdown.ts): cases
 * (content/<locale>/cases/<slug>.md, each with its own page) and short projects
 * (content/<locale>/projects/<slug>.md, a line on Projecten). Adding one is adding its file in
 * each language, nothing else.
 *
 * What Projecten lists is a chunk per language (lists/<locale>.ts): a page in Dutch never needs
 * the English cards, and with both in Projecten's own code every case cost that page 0.45 KB of
 * its 70 KB budget (PERF.md, 2026-11-22). The chunk loads with Projecten; SvelteKit fetches it
 * when the link is hovered or touched, and the layout fetches it a few seconds after the first
 * view (`preloadData` in routes/+layout.svelte), so a click on Projecten still waits for nothing (hard UX rule 1). The
 * rest of a case (problem, approach, numbers, media, story) is a chunk of its own that loads with
 * the case page.
 */
interface Lists {
	cards: Record<string, CaseCardContent>;
	shorts: Record<string, ShortContent>;
}
const LISTS: Record<Locale, () => Promise<Lists>> = {
	nl: () => import('./lists/nl.ts'),
	en: () => import('./lists/en.ts')
};
const FULL = import.meta.glob<CaseContent>('/content/*/cases/*.md', { import: 'default' });

const FILE = /^\/content\/([a-z]{2})\/(?:cases|projects)\/([a-z0-9-]+)\.md$/;

/** Slugs per locale, from the file names. */
function slugsOf(files: Record<string, unknown>, locale: Locale): string[] {
	return Object.keys(files)
		.map((file) => FILE.exec(file))
		.filter((match) => match?.[1] === locale)
		.map((match) => match![2])
		.sort();
}

/**
 * The slugs of one kind of file. Every one must exist in every language ("one file per language,
 * same slug"), so a missing translation fails the build here instead of producing a dead language switch.
 */
function slugs(files: Record<string, unknown>, what: string): string[] {
	const [first, ...others] = LOCALES;
	const all = slugsOf(files, first);
	for (const locale of others) {
		const theirs = slugsOf(files, locale);
		const missing = [...all.filter((s) => !theirs.includes(s)), ...theirs.filter((s) => !all.includes(s))];
		if (missing.length > 0) throw new Error(`${what} without a file in every language (${LOCALES.join(', ')}): ${missing.join(', ')}`);
	}
	return all;
}

/** The slugs of all cases, each a page under Projecten. */
export function caseSlugs(): string[] {
	return slugs(FULL, 'Cases');
}

/** A whole case, for its own page. */
export async function caseContent(locale: Locale, slug: string): Promise<CaseContent | undefined> {
	return FULL[`/content/${locale}/cases/${slug}.md`]?.();
}

/** Featured first, then by `order`, then by slug so the order never depends on file system order. */
export function compareCases<T extends { featured: boolean; order: number; slug: string }>(a: T, b: T): number {
	return Number(b.featured) - Number(a.featured) || a.order - b.order || a.slug.localeCompare(b.slug);
}

/** One line on Projecten: a case that is not featured, or a short project. */
export interface ProjectRow {
	slug: string;
	title: string;
	summary: string;
	role: string;
	year: number | string;
	tech: string[];
	order: number;
	/** Its case page, or where a short project can be seen; a short project may have neither. */
	href?: string;
	external?: boolean;
	screen?: CaseCardContent['screen'];
}

/** A project on the screen of Projecten (Showcase.svelte): its site as a long picture, and where it leads. */
export interface ProjectScreen {
	slug: string;
	title: string;
	summary: string;
	role: string;
	tech: string[];
	href?: string;
	external?: boolean;
	screen: NonNullable<CaseCardContent['screen']>;
}

export interface ProjectList {
	/** The projects with a picture of their site, cases first: the tabs of the screen. They are not in the lists below. */
	screens: ProjectScreen[];
	/** Featured cases, shown large with role, tech and result. */
	featured: CaseCardContent[];
	/** The other projects per kind, in the order of PROJECT_KINDS; kinds without projects are left out. */
	kinds: { kind: ProjectKind; rows: ProjectRow[] }[];
}

/** Within a kind: by `order`, then the newest first, then by slug. */
export function compareRows(a: ProjectRow, b: ProjectRow): number {
	const year = (row: ProjectRow) => (typeof row.year === 'number' ? row.year : 0);
	return a.order - b.order || year(b) - year(a) || a.slug.localeCompare(b.slug);
}

export async function projectsFor(locale: Locale): Promise<ProjectList> {
	const lists = await LISTS[locale]();
	const cases = caseSlugs().map((slug) => lists.cards[`/content/${locale}/cases/${slug}.md`]);
	// A short project missing in one language is caught by a unit test (cases.spec.ts): a glob of
	// every language's files here would put each file in a chunk of its own.
	const shorts = Object.values(lists.shorts);
	const clash = shorts.find((short) => cases.some((work) => work.slug === short.slug));
	if (clash) throw new Error(`"${clash.slug}" is both a case and a short project`);
	const rows = (kind: ProjectKind): ProjectRow[] =>
		[
			...cases.filter((work) => work.kind === kind && !work.featured).map((work) => ({ ...work, href: caseHref(locale, work.slug) })),
			...shorts.filter((short) => short.kind === kind).map(({ link, ...short }) => ({ ...short, href: link, external: link !== undefined }))
		].sort(compareRows);
	const screens: ProjectScreen[] = [
		...[...cases].sort(compareCases).map((work): ProjectRow => ({ ...work, href: caseHref(locale, work.slug) })),
		...PROJECT_KINDS.flatMap((kind) => rows(kind).filter((row) => !cases.some((work) => work.slug === row.slug)))
	].flatMap(({ slug, title, summary, role, tech, href, external, screen }) => (screen ? [{ slug, title, summary, role, tech, href, external, screen }] : []));
	return {
		screens,
		featured: cases.filter((work) => work.featured && !work.screen).sort(compareCases),
		kinds: PROJECT_KINDS.map((kind) => ({ kind, rows: rows(kind).filter((row) => !row.screen) })).filter(({ rows }) => rows.length > 0)
	};
}
