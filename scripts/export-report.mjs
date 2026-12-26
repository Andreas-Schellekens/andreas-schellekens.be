/**
 * The design report as a PDF in the house style: docs/ONTWERPVERSLAG.nl.md, word for word, becomes
 * docs/ONTWERPVERSLAG.nl.pdf. The Markdown stays the source: run this again after a change in it.
 * The colours and type faces are read from the tokens in src/app.css, the layout is docs/report/report.css.
 *
 *     node scripts/export-report.mjs
 */
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { marked } from 'marked';
import sharp from 'sharp';

const REPO = 'https://github.com/Andreas-Schellekens/andreas-schellekens.be/blob/main/';
const SOURCE = 'docs/ONTWERPVERSLAG.nl.md';
const OUT = 'docs/ONTWERPVERSLAG.nl.pdf';
const work = mkdtempSync(join(tmpdir(), 'report-'));
const file = (path) => pathToFileURL(resolve(path)).href;

/** The four questions are the four stops: the day runs from morning to dusk through the report. */
const STOPS = [
	{ band: 'stop-home', paper: '--color-paper' },
	{ band: 'stop-about', paper: '--color-paper-late-morning' },
	{ band: 'stop-projects', paper: '--color-paper-afternoon' },
	{ band: 'stop-contact', paper: '--color-paper', dusk: true }
];
/**
 * Pictures that hold variants above each other: cut apart, so they stand side by side. `crop` is
 * left, top, width, height within a part; the labels are the report's own words for the variants.
 */
const SPLIT = {
	'day-across-four-stops-desktop': { columns: 2, labels: ['Home', 'Over mij', 'Projecten', 'Contact'] },
	'hue-grades-den-mist-mos': { columns: 3, labels: ['Mist', 'Den', 'Mos'], crop: [352, 14, 868, 540] },
	'landscape-variants': { columns: 2, labels: ['Zoals het was', 'Met mist', 'Met Kempense herkenningspunten', 'Met allebei'], crop: [0, 36, 960, 356] },
	'station-a-b-c-desktop': { columns: 3, labels: ['a: een werkplaats', 'b: een tankstation', 'c: een stationnetje'], crop: [390, 0, 900, 540] }
};
/** Two pictures that follow each other and stand side by side. */
const WITH_NEXT = new Set(['scene-in-blender']);
/** The empty foot of a comparison sheet. */
const TRIM = { 'presentation-a-b-c-desktop': 412 };
const NARROW = new Set(['presentation-a-b-c-phone.webp', 'sheet-1440.webp']);

const tokens = [...readFileSync('src/app.css', 'utf8').match(/@theme \{([\s\S]*?)\n\}/)[1].matchAll(/^\t(--[\w-]+): ([^;]*);/gm)]
	.filter(([, name, value]) => !name.includes('*') && !value.includes('--alpha('))
	.map(([, name, value]) => `${name}: ${value};`)
	.join('\n');

const link = (href) => (/^(https?:|mailto:)/.test(href) ? href : REPO + posix.normalize(posix.join('docs', href)));
const curly = (html) =>
	html
		.split(/(<[^>]+>)/)
		.map((part) => (part.startsWith('<') ? part : part.replace(/(^|[\s(])(?:"|&quot;)/g, '$1“').replace(/"|&quot;/g, '”').replace(/'|&#39;/g, '’')))
		.join('');
marked.use({ renderer: { link({ href, tokens: inner }) { return `<a href="${link(href)}">${this.parser.parseInline(inner)}</a>`; } } });
marked.use({ tokenizer: { url(src) { const found = /^https?:\/\/[^\s<]+/.exec(src); return found && { type: 'link', raw: found[0], href: found[0], text: found[0], tokens: [{ type: 'text', raw: found[0], text: found[0].replace('https://', '') }] }; } } });
const inline = (text) => curly(marked.parseInline(text));

/** A picture as JPEG: Chromium stores any other kind uncompressed in a PDF. */
let count = 0;
async function shot(path, region) {
	let picture = sharp(join('docs', path)).flatten({ background: '#eef5f3' });
	if (region) picture = picture.extract(region);
	const name = join(work, `${++count}.jpg`);
	const { width, height } = await picture.resize({ width: 1900, withoutEnlargement: true }).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toFile(name);
	return { src: file(name), width, height };
}
const img = (picture, alt = '') => `<img src="${picture.src}" width="${picture.width}" height="${picture.height}" alt="${curly(alt).replace(/"/g, '&quot;')}">`;

async function figure({ href, text }) {
	const key = posix.basename(href).replace(/\.\w+$/, '');
	const { width, height } = await sharp(join('docs', href)).metadata();
	const caption = `<figcaption>${curly(text)}</figcaption>`;
	if (SPLIT[key]) {
		const { columns, labels, crop } = SPLIT[key];
		const tall = Math.floor(height / labels.length);
		const [left, top, wide, high] = crop ?? [0, 0, width, tall];
		const parts = await Promise.all(labels.map((_, i) => shot(href, { left, top: i * tall + top, width: wide, height: high })));
		const cells = parts.map((part, i) => `<div class="shot"><span class="label">${labels[i]}</span>${img(part, i ? '' : text)}</div>`);
		return `<figure><div class="grid" style="grid-template-columns: repeat(${columns}, 1fr)">${cells.join('')}</div>${caption}</figure>`;
	}
	const picture = await shot(href, TRIM[key] && { left: 0, top: 0, width, height: TRIM[key] });
	return `<figure class="${NARROW.has(posix.basename(href)) ? 'narrow' : ''}">${img(picture, text)}${caption}</figure>`;
}

const imageOf = (tokens) => tokens?.length === 1 && tokens[0].type === 'image' && tokens[0];

/** One row of a table of pictures: before and after beside each other, or above each other when they are strips. */
async function pair(header, cells) {
	const pictures = await Promise.all(cells.map((cell) => shot(imageOf(cell.tokens).href)));
	const ratio = pictures[0].width / pictures[0].height;
	const cell = (picture, i) => `<div class="shot"><span class="label">${inline(header[i].text)}</span>${img(picture, imageOf(cells[i].tokens).text)}<figcaption>${curly(imageOf(cells[i].tokens).text)}</figcaption></div>`;
	return `<figure><div class="pair ${ratio > 5 ? 'stack' : ''}" style="--max: ${ratio < 0.8 ? 82 : 62}mm">${pictures.map(cell).join('')}</div></figure>`;
}

const table = (token) => `<table><thead><tr>${token.header.map((cell) => `<th scope="col">${inline(cell.text)}</th>`).join('')}</tr></thead><tbody>${token.rows.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell.text)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// The Markdown as blocks, per chapter; what stands before the first question goes on the cover and the contents.
const chapters = [];
const front = { intro: '', files: '', note: '', links: [] };
let title = '';
let head = '';
let beside = false;
for (const token of marked.lexer(readFileSync(SOURCE, 'utf8'))) {
	if (token.type === 'space') continue;
	if (token.type === 'heading' && token.depth === 1) title = token.text;
	else if (token.type === 'heading' && token.depth === 2) chapters.push({ title: token.text, blocks: [] });
	else if (!chapters.length) {
		if (token.type === 'paragraph') front.intro = inline(token.text);
		else if (token.type === 'blockquote') front.note = inline(token.tokens[0].text);
		else if (token.type === 'list') for (const item of token.items) (/^(Live|Code): /.test(item.text) ? front.links.push(item.text) : (front.files = inline(item.text)));
		else throw new Error(`No place on the front for: ${token.type}`);
	} else {
		const { blocks } = chapters.at(-1);
		const row = (html, kind = '') => {
			blocks.push(`<div class="row ${kind} ${head && 'head'}">${head && `<h3>${head}</h3>`}<div>${html}</div></div>`);
			head = '';
		};
		if (token.type === 'heading') head = inline(token.text);
		else if (token.type === 'paragraph' && imageOf(token.tokens)) {
			const html = await figure(imageOf(token.tokens));
			if (beside) blocks.push(`<div class="two">${blocks.pop()}${html}</div>`);
			else blocks.push(html);
			beside = WITH_NEXT.has(posix.basename(imageOf(token.tokens).href, '.webp'));
		}
		else if (token.type === 'paragraph') row(`<p>${inline(token.text)}</p>`);
		else if (token.type === 'list') for (const item of token.items) row(`<p class="item">${inline(item.text)}</p>`, 'li');
		else if (token.type === 'table' && imageOf(token.rows[0][0].tokens)) for (const cells of token.rows) blocks.push(await pair(token.header, cells));
		else if (token.type === 'table') head ? row(table(token)) : blocks.push(`<div class="wide">${table(token)}</div>`);
		else throw new Error(`No layout for: ${token.type}`);
	}
}
if (chapters.length !== STOPS.length + 1) throw new Error('The report has four questions and a list of tools');

/** The route in the foot of a page: the light is at the stop you are reading. */
const route = (at) => `<svg viewBox="0 0 208 20" aria-hidden="true"><path d="M4 10C30 0 46 0 70 10S114 20 138 10S182 0 204 10" fill="none" stroke="var(--color-line-strong)" stroke-width="2.4"/>${[4, 70, 138, 204].map((x, i) => `<circle cx="${x}" cy="10" r="${i === at ? 6 : 4.4}" fill="${i === at ? 'var(--color-accent)' : 'var(--color-paper)'}" stroke="${i === at ? 'var(--color-accent)' : 'var(--color-edge)'}" stroke-width="2"/>`).join('')}</svg>`;
const marking = '<div class="marking" aria-hidden="true"><i></i><i></i><i></i></div>';
const [name, site] = title.split(': ');

const cover = `<section class="page cover">
	<div class="scene"><img src="${(await shot('report/cover.webp')).src}" alt=""></div>
	<header><span class="brand"><img src="${file('static/logo.svg')}" alt="">ANDREAS SCHELLEKENS</span><span>${front.intro.split('. ')[0]}</span></header>
	<div class="name"><h1>${name}</h1><p class="site">${site}</p>
	<dl>${front.links.map((text) => { const [label, href] = text.split(': '); return `<dt>${label}</dt><dd><a href="${href}">${href.replace('https://', '')}</a></dd>`; }).join('')}</dl></div>
</section>`;
const bends = [54, 162, 270, 378];
const road = 'M60 -20C60 10 30 24 30 54S96 118 96 162S30 226 30 270S96 334 96 378';
const contents = `<section class="page contents plain"><div class="flow">${marking}<h2>Inhoud</h2>
	<div class="route"><svg viewBox="0 0 160 432" aria-hidden="true"><path d="${road}" fill="none" stroke="var(--color-brand)" stroke-width="22" stroke-linecap="round"/><path d="${road}" fill="none" stroke="var(--color-paper)" stroke-width="2.4" stroke-dasharray="12 10"/>${bends.map((y, i) => `<circle cx="${i % 2 ? 96 : 30}" cy="${y}" r="15" fill="${i ? 'var(--color-paper)' : 'var(--color-accent)'}" stroke="var(--color-brand)" stroke-width="5"/>`).join('')}</svg>
	${chapters.map((chapter, i) => `<a class="stop ${i === 4 ? 'last' : ''}" href="#q${i + 1}"><span>${inline(chapter.title)}</span><b data-page="q${i + 1}"></b></a>`).join('')}</div>
	<div class="note"><p>${front.note}</p></div><p class="files">${front.files}</p></div></section>`;

const openers = await Promise.all(STOPS.map(({ band }) => shot(`renders/${band}.webp`)));
const source = chapters
	.map((chapter, i) => {
		const stop = STOPS[i];
		return `<template data-at="${i}" data-class="${stop ? (stop.dusk ? 'dusk' : '') : 'plain'}" data-paper="${stop?.paper ?? '--color-paper'}"><div class="opening">${stop ? `<div class="band">${img(openers[i])}</div>` : ''}<div class="title">${marking}<h2 id="q${i + 1}">${inline(chapter.title)}</h2></div></div>${chapter.blocks.join('\n')}</template>`;
	})
	.join('\n');

const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>${curly(title)}, Andreas Schellekens</title><meta name="author" content="Andreas Schellekens"><style>
@font-face { font-family: 'Syne Variable'; src: url('${file('node_modules/@fontsource-variable/syne/files/syne-latin-wght-normal.woff2')}'); font-weight: 400 800; }
@font-face { font-family: 'Instrument Sans Variable'; src: url('${file('node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2')}'); font-weight: 400 700; }
:root { ${tokens} }
${readFileSync('docs/report/report.css', 'utf8')}</style></head><body>${cover}${contents}${source}
<template id="routes">${[0, 1, 2, 3, 4].map((at) => `<div>${route(at)}</div>`).join('')}</template></body></html>`;
writeFileSync(join(work, 'report.html'), html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
await page.goto(file(join(work, 'report.html')));
await page.evaluate(() => Promise.all([document.fonts.load('700 20px "Syne Variable"'), document.fonts.load('400 20px "Instrument Sans Variable"'), document.fonts.load('650 20px "Instrument Sans Variable"')]));
/** Fills page after page. A section stays together when it can; a picture may give way a little to fit. */
const report = await page.evaluate(async () => {
	const routes = document.querySelector('#routes').content.children;
	const report = [];
	let flow;
	const over = () => flow.scrollHeight > flow.clientHeight + 1;
	const room = () => flow.clientHeight - (flow.lastElementChild ? flow.lastElementChild.getBoundingClientRect().bottom - flow.getBoundingClientRect().top : 0);
	const empty = () => Math.round((room() / flow.clientHeight) * 100);
	const blocksIn = () => document.querySelectorAll('.flow .row, .flow figure, .flow .wide').length;
	let expected = 0;
	for (const template of [...document.querySelectorAll('template[data-at]')]) {
		const add = (opening) => {
			const page = document.createElement('section');
			page.className = `page ${opening ? 'opener ' + template.dataset.class : ''}`;
			page.style.setProperty('--paper', `var(${template.dataset.paper})`);
			if (opening) page.append(...opening.childNodes);
			flow = Object.assign(document.createElement('div'), { className: 'flow' });
			const footer = document.createElement('footer');
			page.append(flow, footer);
			document.body.append(page);
			footer.append(Object.assign(document.createElement('span'), { textContent: 'Ontwerpverslag, Andreas Schellekens' }), routes[template.dataset.at].firstElementChild.cloneNode(true), Object.assign(document.createElement('b'), { textContent: document.querySelectorAll('.page').length }));
			if (opening) flow.style.top = `${page.querySelector('.title').getBoundingClientRect().bottom - page.getBoundingClientRect().top + 27}px`;
		};
		const blocks = [...document.importNode(template.content, true).children];
		// The list of tools goes on under the fourth question when there is room for it.
		const opening = blocks.shift();
		if (template.dataset.class === 'plain') {
			const last = [Object.assign(document.createElement('div'), { className: 'closing', innerHTML: opening.querySelector('.title').innerHTML }), ...blocks];
			flow.append(...last);
			if (over()) last.forEach((block) => block.remove());
			else {
				expected += blocks.length;
				report.push('the tools stand under the fourth question');
				continue;
			}
		}
		add(opening);
		expected += blocks.reduce((sum, block) => sum + (block.matches('.two') ? 2 : 1), 0);
		await Promise.all(blocks.flatMap((block) => [...block.querySelectorAll('img')]).map((image) => image.decode()));
		const sections = [];
		for (const block of blocks) block.matches('.head') || !sections.length ? sections.push([block]) : sections.at(-1).push(block);
		for (const section of sections) {
			// A title taller than its first lines of text must not push the next lines down.
			if (section[1]?.matches('.row')) section[0].querySelector('h3')?.style.setProperty('height', '0');
			// Together on this page, or together on the next when little is lost by it.
			if (flow.children.length) {
				const before = room();
				flow.append(...section);
				const fits = !over();
				section.forEach((block) => block.remove());
				if (!fits && before < flow.clientHeight * 0.3) add();
			}
			for (const block of section) {
				flow.append(block);
				if (!over()) continue;
				if (block.matches('figure')) {
					const full = block.getBoundingClientRect().width;
					let share = 1;
					while (over() && share > 0.92) {
						share -= 0.02;
						block.style.width = `${full * share}px`;
					}
					if (!over()) continue;
					block.style.width = '';
				}
				// A title with a line or two of text goes along with its picture; a longer text can stay behind.
				const title = block.previousElementSibling;
				const announces = title?.matches('.head') ? title.getBoundingClientRect().height < 100 : title?.textContent.trim().endsWith(':');
				const move = announces && title.previousElementSibling ? [title, block] : [block];
				move.forEach((part) => part.remove());
				report.push(`page ${document.querySelectorAll('.page').length}: ${empty()}% empty`);
				add();
				flow.append(...move);
				if (over()) throw new Error(`Too tall for a page: ${block.textContent.trim().slice(0, 60)}`);
			}
		}
		report.push(`page ${document.querySelectorAll('.page').length}: ${empty()}% empty, end of the chapter`);
	}
	document.querySelectorAll('template').forEach((template) => template.remove());
	const pages = [...document.querySelectorAll('.page')];
	for (const number of document.querySelectorAll('[data-page]')) number.textContent = pages.indexOf(document.getElementById(number.dataset.page).closest('.page')) + 1;
	if (blocksIn() !== expected) throw new Error(`${expected} blocks in the report, ${blocksIn()} in the PDF`);
	return [...report, `${pages.length} pages`];
});
await page.pdf({ path: OUT, printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
if (process.argv.includes('--pictures')) {
	const at = process.argv[process.argv.indexOf('--pictures') + 1];
	await page.setViewportSize({ width: 794, height: 1123 });
	for (const [i, element] of (await page.$$('.page')).entries()) await element.screenshot({ path: join(at, `p${String(i + 1).padStart(2, '0')}.png`) });
}
await browser.close();
rmSync(work, { recursive: true });
console.log(report.join('\n'), `\n${OUT}: ${(statSync(OUT).size / 1048576).toFixed(1)} MB`);
