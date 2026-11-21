import { LOCALES, caseHref, type Locale } from '#lib/stops.ts';
import { PROJECT_KINDS, type ProjectKind } from './kinds.ts';
import type { CaseCardContent, CaseContent, ShortContent } from './schema.ts';

/**
 * The projects in every locale, compiled at build time (markdown.ts): cases
 * (content/<locale>/cases/<slug>.md, each with its own page) and short projects
 * (content/<locale>/projects/<slug>.md, a line on Projecten). Adding one is adding its file in
 * each language, nothing else.
 *
 * What Projecten lists is bundled with the pages, like the stop pages: a click on Projecten must
 * not wait for a chunk (hard UX rule 1). The rest of a case (problem, approach, numbers, media,
 * story) is a chunk of its own that loads with the case page; SvelteKit fetches it when the link
 * is hovered or touched. So the list can grow without the initial JavaScript growing with it by
 * more than a few lines per project.
 */
const CARDS = import.meta.glob<CaseCardContent>('/content/*/cases/*.md', { eager: true, import: 'default', query: '?card' });
const FULL = import.meta.glob<CaseContent>('/content/*/cases/*.md', { import: 'default' });
const SHORTS = import.meta.glob<ShortContent>('/content/*/projects/*.md', { eager: true, import: 'default' });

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
	return slugs(CARDS, 'Cases');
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
}

export interface ProjectList {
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

export function projectsFor(locale: Locale): ProjectList {
	const cases = caseSlugs().map((slug) => CARDS[`/content/${locale}/cases/${slug}.md`]);
	const shorts = slugs(SHORTS, 'Short projects').map((slug) => SHORTS[`/content/${locale}/projects/${slug}.md`]);
	const clash = shorts.find((short) => cases.some((work) => work.slug === short.slug));
	if (clash) throw new Error(`"${clash.slug}" is both a case and a short project`);
	const rows = (kind: ProjectKind): ProjectRow[] =>
		[
			...cases.filter((work) => work.kind === kind && !work.featured).map((work) => ({ ...work, href: caseHref(locale, work.slug) })),
			...shorts.filter((short) => short.kind === kind).map(({ link, ...short }) => ({ ...short, href: link, external: link !== undefined }))
		].sort(compareRows);
	return {
		featured: cases.filter((work) => work.featured).sort(compareCases),
		kinds: PROJECT_KINDS.map((kind) => ({ kind, rows: rows(kind) })).filter(({ rows }) => rows.length > 0)
	};
}
