import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { compileContent } from './markdown';
import { compareCases } from './cases';
import type { CaseContent } from './schema';

const work = (slug: string, featured: boolean, order: number) => ({ slug, featured, order }) as CaseContent;

describe('case order', () => {
	it('lists featured first, then by order, then by slug', () => {
		const sorted = [work('c', false, 1), work('b', true, 2), work('a', true, 2), work('d', true, 1)].sort(compareCases);
		expect(sorted.map((w) => w.slug)).toEqual(['d', 'a', 'b', 'c']);
	});
});

describe('the real short project files', () => {
	const files = (locale: string) => readdirSync(`content/${locale}/projects`).filter((f) => f.endsWith('.md')).sort();

	// The build does not check this pair (cases.ts loads one language's list at a time).
	it('exist in every language under the same name, and none is also a case', () => {
		expect(files('en')).toEqual(files('nl'));
		const cases = readdirSync('content/nl/cases');
		expect(files('nl').filter((f) => cases.includes(f))).toEqual([]);
	});

	it('all pass the schema, and agree on kind, year and order across languages', () => {
		for (const file of files('nl')) {
			const [nl, en] = ['nl', 'en'].map((locale) => {
				const path = `content/${locale}/projects/${file}`;
				return compileContent(readFileSync(path, 'utf8'), `/repo/${path}`);
			});
			expect([en.kind, en.year, en.order], file).toEqual([nl.kind, nl.year, nl.order]);
		}
	});
});

describe('the real case files', () => {
	const files = (locale: string) => readdirSync(`content/${locale}/cases`).filter((f) => f.endsWith('.md')).sort();

	it('exist in every language under the same name', () => {
		expect(files('en')).toEqual(files('nl'));
		expect(files('nl').length).toBeGreaterThan(0);
	});

	it('all pass the schema, and agree on slug, order, featured and year across languages', () => {
		for (const file of files('nl')) {
			const [nl, en] = ['nl', 'en'].map((locale) => {
				const path = `content/${locale}/cases/${file}`;
				const source = readFileSync(path, 'utf8');
				compileContent(source, `/repo/${path}`);
				return parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(source)![1]);
			});
			expect({ slug: en.slug, order: en.order, featured: en.featured }).toEqual({ slug: nl.slug, order: nl.order, featured: nl.featured });
			if (typeof nl.year === 'number') expect(en.year).toBe(nl.year);
		}
	});
});
