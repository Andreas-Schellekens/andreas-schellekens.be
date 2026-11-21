import { LOCALES, type Locale } from '#lib/stops.ts';
import type { CaseContent } from './schema.ts';

/**
 * Every case in every locale, compiled at build time (markdown.ts). Eager, like the stop pages:
 * a click on Projecten or a case must not wait for a chunk to download (hard UX rule 1). Adding
 * a case is adding content/<locale>/cases/<slug>.md in each language, nothing else.
 */
const CASES = import.meta.glob<CaseContent>('/content/*/cases/*.md', { eager: true, import: 'default' });

const FILE = /^\/content\/([a-z]{2})\/cases\/([a-z0-9-]+)\.md$/;

/** Case slugs per locale, from the file names. */
function slugsOf(locale: Locale): string[] {
	return Object.keys(CASES)
		.map((file) => FILE.exec(file))
		.filter((match) => match?.[1] === locale)
		.map((match) => match![2])
		.sort();
}

/**
 * The slugs of all cases. Every case must exist in every language ("one file per language, same
 * slug"), so a missing translation fails the build here instead of producing a dead language switch.
 */
export function caseSlugs(): string[] {
	const [first, ...others] = LOCALES;
	const slugs = slugsOf(first);
	for (const locale of others) {
		const missing = [...slugs.filter((s) => !slugsOf(locale).includes(s)), ...slugsOf(locale).filter((s) => !slugs.includes(s))];
		if (missing.length > 0) throw new Error(`Cases without a file in every language (${LOCALES.join(', ')}): ${missing.join(', ')}`);
	}
	return slugs;
}

export function caseContent(locale: Locale, slug: string): CaseContent | undefined {
	return CASES[`/content/${locale}/cases/${slug}.md`];
}

/** Featured first, then by `order`, then by slug so the order never depends on file system order. */
export function compareCases(a: CaseContent, b: CaseContent): number {
	return Number(b.featured) - Number(a.featured) || a.order - b.order || a.slug.localeCompare(b.slug);
}

export function casesFor(locale: Locale): CaseContent[] {
	return slugsOf(locale)
		.map((slug) => caseContent(locale, slug)!)
		.sort(compareCases);
}
