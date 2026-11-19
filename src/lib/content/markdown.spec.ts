import { describe, expect, it } from 'vitest';
import { compileContent } from './markdown';

const STOP = `---
title: Over mij
description: Een zin.
lead: De zin onder de titel.
---

Eerste alinea.
`;

describe('content files', () => {
	it('compile to the frontmatter plus the body as HTML', () => {
		const page = compileContent(STOP, '/repo/content/nl/about.md');
		expect(page).toEqual({
			title: 'Over mij',
			description: 'Een zin.',
			lead: 'De zin onder de titel.',
			html: '<p>Eerste alinea.</p>\n'
		});
	});

	it('fail on a missing field, naming the file and the field', () => {
		const source = STOP.replace('lead: De zin onder de titel.\n', '');
		expect(() => compileContent(source, '/repo/content/nl/about.md')).toThrow(/content\/nl\/about\.md[\s\S]*lead/);
	});

	it('fail on a misspelt field', () => {
		const source = STOP.replace('lead:', 'laed:');
		expect(() => compileContent(source, '/repo/content/nl/about.md')).toThrow(/laed/);
	});

	it('fail on an empty field', () => {
		const source = STOP.replace('title: Over mij', 'title: ""');
		expect(() => compileContent(source, '/repo/content/nl/about.md')).toThrow(/title/);
	});

	it('hold Home to the hero fields too', () => {
		expect(() => compileContent(STOP, '/repo/content/nl/home.md')).toThrow(/eyebrow/);
	});

	it('fail without frontmatter', () => {
		expect(() => compileContent('Alleen tekst.', '/repo/content/nl/about.md')).toThrow(/frontmatter/);
	});
});
