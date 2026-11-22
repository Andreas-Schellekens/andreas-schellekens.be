import { describe, expect, it } from 'vitest';
import { compileContent } from './markdown';

const STOP = `---
title: Projecten
description: Een zin.
lead: De zin onder de titel.
---

Eerste alinea.
`;

describe('content files', () => {
	it('compile to the frontmatter plus the body as HTML', () => {
		const page = compileContent(STOP, '/repo/content/nl/projects.md');
		expect(page).toEqual({
			title: 'Projecten',
			description: 'Een zin.',
			lead: 'De zin onder de titel.',
			html: '<p>Eerste alinea.</p>\n'
		});
	});

	it('fail on a missing field, naming the file and the field', () => {
		const source = STOP.replace('lead: De zin onder de titel.\n', '');
		expect(() => compileContent(source, '/repo/content/nl/projects.md')).toThrow(/content\/nl\/projects\.md[\s\S]*lead/);
	});

	it('fail on a misspelt field', () => {
		const source = STOP.replace('lead:', 'laed:');
		expect(() => compileContent(source, '/repo/content/nl/projects.md')).toThrow(/laed/);
	});

	it('fail on an empty field', () => {
		const source = STOP.replace('title: Projecten', 'title: ""');
		expect(() => compileContent(source, '/repo/content/nl/projects.md')).toThrow(/title/);
	});

	it('hold Home to the hero fields too', () => {
		expect(() => compileContent(STOP, '/repo/content/nl/home.md')).toThrow(/primary/);
	});

	it('hold Over mij and Contact to their sections too', () => {
		expect(() => compileContent(STOP, '/repo/content/nl/about.md')).toThrow(/journey/);
		expect(() => compileContent(STOP, '/repo/content/nl/contact.md')).toThrow(/links/);
	});

	const CONTACT = STOP.replace('---\n\nEerste', 'note: Een zin.\nlinks:\n  - icon: mail\n    label: E-mail\n    value: iemand\n    href: "HREF"\n---\n\nEerste');

	it('take only https and mailto links on Contact', () => {
		const contact = (href: string) => CONTACT.replace('HREF', href);
		expect(() => compileContent(contact('mailto:iemand@example.com'), '/repo/content/nl/contact.md')).not.toThrow();
		expect(() => compileContent(contact('https://example.com/'), '/repo/content/nl/contact.md')).not.toThrow();
		expect(() => compileContent(contact('http://example.com/'), '/repo/content/nl/contact.md')).toThrow(/href/);
		expect(() => compileContent(contact('javascript:alert(1)'), '/repo/content/nl/contact.md')).toThrow(/href/);
	});

	it('compile, with meta, to what every page carries: no sections and no body', () => {
		const source = CONTACT.replace('HREF', 'mailto:iemand@example.com');
		expect(compileContent(source, '/repo/content/nl/contact.md', false, true)).toEqual({ title: 'Projecten', description: 'Een zin.', lead: 'De zin onder de titel.' });
	});

	it('fail without frontmatter', () => {
		expect(() => compileContent('Alleen tekst.', '/repo/content/nl/projects.md')).toThrow(/frontmatter/);
	});
});

const CASE = `---
title: Voorbeeld
slug: voorbeeld
year: 2025
status: live
kind: own
role: Ontwerp en bouw.
summary: Een voorbeeld in een zin.
problem: Het probleem.
approach: De aanpak.
tech: [Rust, Svelte]
result: Het resultaat.
metrics:
  - { label: Laadtijd, value: "1,2 s", source: "Lighthouse, mei 2026" }
links:
  - { label: voorbeeld.be, href: "https://voorbeeld.be" }
media: []
featured: true
order: 1
---

Het verhaal.
`;
const CASE_FILE = '/repo/content/nl/cases/voorbeeld.md';

describe('case files', () => {
	it('compile to the frontmatter plus the body as HTML', () => {
		const work = compileContent(CASE, CASE_FILE);
		expect(work).toMatchObject({ slug: 'voorbeeld', year: 2025, tech: ['Rust', 'Svelte'], featured: true, media: [], html: '<p>Het verhaal.</p>\n' });
		expect(work.metrics).toEqual([{ label: 'Laadtijd', value: '1,2 s', source: 'Lighthouse, mei 2026' }]);
	});

	it('accept an empty body and empty metrics, links and media', () => {
		const source = CASE.replace(/metrics:\n {2}- .*\n/, 'metrics: []\n').replace(/links:\n {2}- .*\n/, 'links: []\n').replace('\nHet verhaal.\n', '');
		expect(compileContent(source, CASE_FILE)).toMatchObject({ metrics: [], links: [], html: '' });
	});

	it.each(['title', 'slug', 'year', 'status', 'role', 'summary', 'problem', 'approach', 'tech', 'result', 'metrics', 'links', 'media', 'featured', 'order'])(
		'fail without %s, naming the file and the field',
		(field) => {
			const source = CASE.replace(new RegExp(`^${field}:.*\\n(  .*\\n)*`, 'm'), '');
			expect(() => compileContent(source, CASE_FILE)).toThrow(new RegExp(`cases/voorbeeld\\.md[\\s\\S]*${field}`));
		}
	);

	it('fail on a wrongly typed field', () => {
		expect(() => compileContent(CASE.replace('year: 2025', 'year: vorig jaar'), CASE_FILE)).toThrow(/year/);
		expect(() => compileContent(CASE.replace('status: live', 'status: bijna'), CASE_FILE)).toThrow(/status/);
		expect(() => compileContent(CASE.replace('featured: true', 'featured: ja'), CASE_FILE)).toThrow(/featured/);
		expect(() => compileContent(CASE.replace('[Rust, Svelte]', '[]'), CASE_FILE)).toThrow(/tech/);
		expect(() => compileContent(CASE.replace('https://voorbeeld.be', 'http://voorbeeld.be'), CASE_FILE)).toThrow(/href/);
	});

	it('fail on a metric without a source', () => {
		expect(() => compileContent(CASE.replace(', source: "Lighthouse, mei 2026"', ''), CASE_FILE)).toThrow(/source/);
	});

	it('let a placeholder stand in for a year or a status, but not other text', () => {
		const todo = '"TODO(andreas): het jaar"';
		expect(compileContent(CASE.replace('year: 2025', `year: ${todo}`), CASE_FILE)).toMatchObject({ year: 'TODO(andreas): het jaar' });
		expect(compileContent(CASE.replace('status: live', 'status: "TODO(andreas): status"'), CASE_FILE)).toMatchObject({ status: 'TODO(andreas): status' });
		expect(() => compileContent(CASE.replace('year: 2025', 'year: "ergens"'), CASE_FILE)).toThrow(/year/);
	});

	it('fail when the slug is not the file name', () => {
		expect(() => compileContent(CASE.replace('slug: voorbeeld', 'slug: ander'), CASE_FILE)).toThrow(/slug "ander" must equal the file name "voorbeeld"/);
	});

	it('fail on a misspelt field', () => {
		expect(() => compileContent(CASE.replace('role:', 'rol:'), CASE_FILE)).toThrow(/rol/);
	});
});

describe('what Projecten lists', () => {
	it('of a case is only the card fields: no story, numbers or media in the page bundle', () => {
		const card = compileContent(CASE, CASE_FILE, true);
		// `cover` is optional: the fixture has none, and JSON drops the undefined key.
		expect(Object.keys(JSON.parse(JSON.stringify(card))).sort()).toEqual(['featured', 'kind', 'order', 'result', 'role', 'slug', 'status', 'summary', 'tech', 'title', 'year']);
	});

	it('needs a kind on every case', () => {
		expect(() => compileContent(CASE.replace('kind: own\n', ''), CASE_FILE)).toThrow(/kind/);
		expect(() => compileContent(CASE.replace('kind: own', 'kind: hobby'), CASE_FILE)).toThrow(/kind/);
	});

	const SHORT = `---
title: Kort project
slug: kort-project
year: 2025
kind: school
role: Backend en databank.
summary: Een kort project in een zin.
tech: [Node.js]
link: "https://voorbeeld.be"
order: 3
---
`;
	const SHORT_FILE = '/repo/content/nl/projects/kort-project.md';

	it('of a short project is its frontmatter, with or without a link', () => {
		expect(compileContent(SHORT, SHORT_FILE)).toEqual({
			title: 'Kort project',
			slug: 'kort-project',
			year: 2025,
			kind: 'school',
			role: 'Backend en databank.',
			summary: 'Een kort project in een zin.',
			tech: ['Node.js'],
			link: 'https://voorbeeld.be',
			order: 3
		});
		expect(compileContent(SHORT.replace('link: "https://voorbeeld.be"\n', ''), SHORT_FILE)).not.toHaveProperty('link');
	});

	it('fails for a short project without a role, with a case field, or under another file name', () => {
		expect(() => compileContent(SHORT.replace('role: Backend en databank.\n', ''), SHORT_FILE)).toThrow(/role/);
		expect(() => compileContent(SHORT.replace('order: 3', 'order: 3\nproblem: Iets.'), SHORT_FILE)).toThrow(/problem/);
		expect(() => compileContent(SHORT, '/repo/content/nl/projects/ander.md')).toThrow(/must equal the file name/);
	});
});
