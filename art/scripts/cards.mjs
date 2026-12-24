/**
 * The three cards in the glovebox (Offroad.svelte), drawn here so that no one else's artwork is on
 * the site. Three looks were drawn for Andreas, who picked a (docs/VARIANTS.md, 2026-12-24):
 *
 *     a  the site's own renders: the car in the mud, the Topobinder station, the phone box
 *     b  one beetle in three stages: Bug, Feature, Legacy
 *     c  the backs of three cards: contour lines that run on from card to card, with the route on them
 *
 *     node art/scripts/cards.mjs a static/about/cards
 *
 * It writes three cards as AVIF and WebP, 368x514, four times the size they are shown at. No
 * words but names that are the same in Dutch and English: both pages show the same files.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const [look, folder] = process.argv.slice(2);
const [WIDTH, HEIGHT] = [368, 514];
const NAMES = { a: ['lost', 'station', 'phone-box'], b: ['bug', 'feature', 'legacy'], c: ['map-1', 'map-2', 'map-3'] };

/** The palette of src/app.css, in the values its comments give. */
const INK = {
	50: '#EEF5F3',
	100: '#DFEBE7',
	200: '#C7D9D3',
	300: '#A4BEB6',
	400: '#7A9A91',
	500: '#55776D',
	600: '#3A5D54',
	700: '#24483E',
	800: '#12322A',
	900: '#09221C',
	950: '#041511',
	ember: '#B4432A'
};

const font = readFileSync('node_modules/@fontsource-variable/syne/files/syne-latin-wght-normal.woff2').toString('base64');
const CSS = `
	@font-face { font-family: Syne; font-weight: 400 800; src: url(data:font/woff2;base64,${font}); }
	body { margin: 0; }
	svg { display: block; }
	text { font-family: Syne; font-weight: 700; letter-spacing: -0.02em; }
`;

const card = (inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${inside}</svg>`;

/** Repeatable noise: the same drawing at every run. */
function random(seed) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
}

/* ---------- a: the site's own renders ---------- */

async function renders(browser) {
	const SITE = 'https://andreas-schellekens.be';
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 });
	/** A piece of a stop's scene as the site shows it, `left` to `right` measured from the landmark's middle. */
	async function stop(path, landmark, { left, right, top, bottom }) {
		await page.goto(SITE + path);
		await page.waitForSelector('[data-stage] .poster', { state: 'detached', timeout: 15_000 });
		await page.waitForTimeout(1200);
		const box = await page.locator(landmark).first().boundingBox();
		const middle = box.x + box.width / 2;
		const foot = box.y + box.height;
		const clip = { x: middle + left, y: foot + top, width: right - left, height: bottom - top };
		return page.screenshot({ clip });
	}
	/** On the site a card is as wide as a thumb: the two dark pictures are a little lighter there than in the scene. */
	const data = async (picture) => `data:image/png;base64,${(await picture.resize({ width: 1000 }).png().toBuffer()).toString('base64')}`;
	const mud = await data(sharp('static/notfound/stuck-tall.webp').extract({ left: 118, top: 60, width: 690, height: 960 }).linear(1.14, 4));
	const station = await data(sharp(await stop('/nl/projecten', '[data-stage] .station, [data-stage] .landmark', { left: -112, right: 288, top: -345, bottom: 42 })));
	const phone = await data(sharp(await stop('/nl/contact', '[data-stage] .landmark', { left: -118, right: 102, top: -285, bottom: 30 })).linear(1.3, 6));
	await page.close();

	/** The picture stands on the foot of the card and dissolves into the sky above it. */
	const face = (n, name, { edge, sky, ink, picture, from, haze, scrim = 0 }) =>
		card(`
			<defs>
				<clipPath id="c"><rect x="16" y="16" width="336" height="482" rx="12"/></clipPath>
				<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="${haze}" stop-color="#fff"/></linearGradient>
				<mask id="m"><rect x="0" y="${from}" width="368" height="${498 - from}" fill="url(#h)"/></mask>
				<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK[950]}" stop-opacity="${scrim}"/><stop offset="1" stop-color="${INK[950]}" stop-opacity="0"/></linearGradient>
			</defs>
			<rect width="100%" height="100%" fill="${edge}"/>
			<g clip-path="url(#c)">
				<rect width="100%" height="100%" fill="${sky}"/>
				<g mask="url(#m)"><image href="${picture}" x="16" y="${from}" width="336" height="${498 - from}" preserveAspectRatio="xMidYMax slice"/></g>
				<rect x="16" y="16" width="336" height="190" fill="url(#s)"/>
			</g>
			<text x="34" y="72" font-size="${name.length > 8 ? 48 : 58}" fill="${ink}">${name}</text>`);
	return [
		face(1, '404', { edge: INK[700], sky: INK[50], ink: INK[700], picture: mud, from: 16, haze: 0.05 }),
		face(2, 'Topobinder', { edge: INK.ember, sky: INK[50], ink: INK[700], picture: station, from: 173, haze: 0.22 }),
		face(3, 'Contact', { edge: INK[950], sky: INK[800], ink: INK[50], picture: phone, from: 16, haze: 0.02, scrim: 0.75 })
	];
}

/* ---------- b: one beetle, three stages ---------- */

const mirrored = (half) => `<g>${half}</g><g transform="scale(-1 1)">${half}</g>`;

const LEGS = `
	<path d="M52 -66C88 -84 104 -104 102 -140C101 -152 110 -160 120 -164"/>
	<path d="M84 0C118 -4 136 4 150 26C156 36 166 40 178 38"/>
	<path d="M82 76C112 88 124 106 122 140C122 154 130 162 142 168"/>`;
const FEELER = 'M22 -128C30 -160 48 -176 72 -178';
const SHIELD = 'M0 -112C36 -112 66 -92 64 -50C40 -38 18 -36 0 -36C-18 -36 -40 -38 -64 -50C-66 -92 -36 -112 0 -112Z';
const HEAD = 'M0 -146C22 -146 38 -132 36 -110C24 -102 -24 -102 -36 -110C-38 -132 -22 -146 0 -146Z';
const WING = 'M3 -32C54 -34 94 -10 97 46C99 110 58 162 3 172Z';
/** The pattern on its back: a pair of braces. */
const BRACE = 'M14 6C30 6 32 14 32 28V44C32 56 36 62 46 64C36 66 32 72 32 84V100C32 114 30 122 14 122';

function beetle({ body, dark, mark, legs = dark }) {
	return `
		<g fill="none" stroke="${legs}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${mirrored(LEGS)}<g stroke-width="7">${mirrored(`<path d="${FEELER}"/>`)}</g></g>
		<path d="${HEAD}" fill="${dark}"/>
		${mirrored(`<path d="${WING}" fill="${body}"/><path d="${BRACE}" transform="translate(8 -2)" fill="none" stroke="${mark}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`)}
		<path d="${SHIELD}" fill="${dark}"/>
		${mirrored(`<circle cx="38" cy="-84" r="8" fill="${mark === dark ? body : mark}"/>`)}`;
}

function stages() {
	const name = (word, n, fill, soft) => `
		<text x="28" y="478" font-size="62" fill="${fill}">${word}</text>
		<g>${[1, 2, 3].map((dot) => `<circle cx="${270 + dot * 22}" cy="38" r="7" fill="${dot <= n ? fill : 'none'}" stroke="${dot <= n ? fill : soft}" stroke-width="3"/>`).join('')}</g>`;

	// Bug: on squared paper, as if someone just wrote it down.
	let grid = '';
	for (let at = 23; at < HEIGHT; at += 23) grid += `<path d="M0 ${at}H${WIDTH}M${at} 0V${HEIGHT}"/>`;
	const bug = card(`
		<rect width="100%" height="100%" fill="${INK[50]}"/>
		<g stroke="${INK[200]}" stroke-width="2" fill="none">${grid}</g>
		<g transform="translate(184 232) rotate(-14) scale(1.02)">${beetle({ body: INK.ember, dark: INK[900], mark: INK[900] })}</g>
		<rect y="418" width="100%" height="96" fill="${INK[50]}"/>
		${name('Bug', 1, INK[900], INK[300])}`);

	// Feature: the same beetle, wings open, presented as if it was always the plan.
	const rays = Array.from({ length: 24 }, (_, n) => `<path d="M0 0L-46 -640L46 -640Z" transform="rotate(${n * 15})" fill="${n % 2 ? '#C5583D' : INK.ember}"/>`).join('');
	const veil = 'M4 -30C70 -74 150 -62 176 -10C184 30 150 74 104 84C60 92 20 60 4 30Z';
	const open = mirrored(`
		<path d="${veil}" fill="${INK[50]}" fill-opacity=".82"/>
		<path d="M10 -14C70 -44 120 -42 168 -6M12 4C62 -8 112 4 146 46M12 18C46 24 84 46 104 78" fill="none" stroke="${INK[400]}" stroke-width="4" stroke-linecap="round"/>
		<g transform="translate(26 -34) rotate(-126)"><path d="M0 0C54 -2 94 22 97 78C99 142 58 176 14 178C2 130 -4 60 0 0Z" fill="${INK[900]}" stroke="${INK.ember}" stroke-width="7" transform="translate(-6 10) scale(.86)"/><path d="${BRACE}" transform="translate(12 22) scale(.86)" fill="none" stroke="${INK[50]}" stroke-width="13" stroke-linecap="round"/></g>`);
	const belly = [0, 1, 2, 3, 4].map((n) => `<path d="M${-44 + n * 3} ${-6 + n * 30}H${44 - n * 3}"/>`).join('');
	const feature = card(`
		<rect width="100%" height="100%" fill="${INK.ember}"/>
		<g transform="translate(184 250)">${rays}</g>
		<g transform="translate(184 262) scale(.9)">
			<g fill="none" stroke="${INK[900]}" stroke-width="11" stroke-linecap="round">${mirrored('<path d="M50 96C84 104 98 122 96 156"/>')}<g stroke-width="7">${mirrored(`<path d="${FEELER}"/>`)}</g></g>
			${open}
			<path d="M0 -36C40 -36 52 0 50 50C48 110 24 160 0 172C-24 160 -48 110 -50 50C-52 0 -40 -36 0 -36Z" fill="${INK[700]}"/>
			<g stroke="${INK[900]}" stroke-width="6" stroke-linecap="round">${belly}</g>
			<path d="${HEAD}" fill="${INK[900]}"/><path d="${SHIELD}" fill="${INK[900]}"/>
			${mirrored(`<circle cx="38" cy="-84" r="8" fill="${INK.ember}"/>`)}
		</g>
		<path d="M0 414H368V514H0Z" fill="${INK.ember}"/>
		${name('Feature', 2, INK[50], '#D98A76')}`);

	// Legacy: still in there, and nobody dares to take it out.
	const dice = random(7);
	let layers = '';
	for (let n = 0; n < 9; n++) {
		const y = 26 + n * 54;
		const wave = Array.from({ length: 7 }, (_, step) => `${step * 62 - 4} ${(y + dice() * 26 - 13).toFixed(1)}`);
		layers += `<path d="M${wave.join('L')}L400 ${y + 60}L-10 ${y + 60}Z" fill="${n % 2 ? INK[800] : '#173B32'}"/>`;
	}
	const LEFT = 'M52 -66C88 -84 104 -104 102 -140M82 76C112 88 124 106 122 140C122 154 130 162 142 168';
	const seen = `
		<path d="M52 -66C88 -84 104 -104 102 -140C101 -152 110 -160 120 -164M84 0C118 -4 136 4 150 26M82 76C112 88 124 106 122 140C122 154 130 162 142 168"/>
		<path d="${LEFT}" transform="scale(-1 1)"/>
		<path d="M0 172C-64 160 -99 110 -97 46C-94 -10 -54 -34 0 -34C54 -34 94 -10 97 46C99 110 64 160 0 172Z"/><path d="M0 -34V172"/>
		<path d="${HEAD}"/><path d="${SHIELD}"/>${mirrored(`<path d="${BRACE}" transform="translate(12 -2)"/>`)}`;
	const relief = (color, shift, fill = 'none') => `<g transform="translate(${shift} ${shift})" fill="${fill}" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${seen}</g>`;
	const stone = 'M-96 -196L-8 -212L88 -190L150 -112L166 0L146 118L84 186L-18 204L-112 178L-160 84L-168 -34L-142 -138Z';
	const legacy = card(`
		<rect width="100%" height="100%" fill="${INK[800]}"/>
		${layers}
		<g transform="translate(184 224) rotate(17) scale(.96)">
			<path d="${stone}" transform="translate(8 9)" fill="${INK[950]}" fill-opacity=".55"/>
			<path d="${stone}" fill="${INK[600]}"/>
			<path d="M166 0L118 14L104 -8L62 10M-160 84L-128 74L-118 92" fill="none" stroke="${INK[800]}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
			${relief(INK[900], 4)}${relief(INK[300], 0)}
		</g>
		<path d="M0 418H368V514H0Z" fill="${INK[900]}"/>
		${name('Legacy', 3, INK[50], INK[500])}`);
	return [bug, feature, legacy];
}

/* ---------- c: the backs, one map over three cards ---------- */

function backs() {
	// Hills as a sum of smooth bumps, over the width of the three cards.
	const dice = random(42);
	const hills = Array.from({ length: 26 }, () => ({ x: dice() * 1200 - 50, y: dice() * 620 - 50, r: 60 + dice() * 130, h: dice() * 2 - 0.75 }));
	const height = (x, y) => hills.reduce((sum, hill) => sum + hill.h * Math.exp(-((x - hill.x) ** 2 + (y - hill.y) ** 2) / (2 * hill.r ** 2)), 0);
	const STEP = 6;
	/** The line at one height, by marching squares. */
	function contour(level, from) {
		let d = '';
		for (let y = -STEP; y < HEIGHT + STEP; y += STEP) {
			for (let x = -STEP; x < WIDTH + STEP; x += STEP) {
				const corners = [[x, y], [x + STEP, y], [x + STEP, y + STEP], [x, y + STEP]].map(([cx, cy]) => [cx, cy, height(cx + from, cy) - level]);
				const cuts = [];
				for (let n = 0; n < 4; n++) {
					const [ax, ay, a] = corners[n];
					const [bx, by, b] = corners[(n + 1) % 4];
					if (a < 0 !== b < 0) cuts.push(`${(ax + ((bx - ax) * a) / (a - b)).toFixed(1)} ${(ay + ((by - ay) * a) / (a - b)).toFixed(1)}`);
				}
				for (let n = 0; n + 1 < cuts.length; n += 2) d += `M${cuts[n]}L${cuts[n + 1]}`;
			}
		}
		return d;
	}
	const road = 'M-20 430C120 400 150 240 300 236C430 232 430 400 570 392C700 384 690 180 830 170C960 160 980 270 1130 236';
	/** Where the road is, `along` (0 to 1) one of its curves. */
	const curves = [[[-20, 430], [120, 400], [150, 240], [300, 236]], [[300, 236], [430, 232], [430, 400], [570, 392]], [[570, 392], [700, 384], [690, 180], [830, 170]], [[830, 170], [960, 160], [980, 270], [1130, 236]]];
	const on = (curve, along) => [0, 1].map((axis) => [1, 3, 3, 1].reduce((sum, times, n) => sum + times * (1 - along) ** (3 - n) * along ** n * curves[curve][n][axis], 0));
	const stops = [on(0, 0.42), on(1, 0.82), on(3, 0.02), on(3, 0.68)];
	const tones = [
		{ ground: INK[100], thin: INK[300], thick: INK[400], road: INK[700], dash: INK[100], edge: INK[700] },
		{ ground: INK[700], thin: '#3D6257', thick: INK[500], road: INK[50], dash: INK[700], edge: INK[50] },
		{ ground: INK[950], thin: '#1E463B', thick: INK[600], road: INK[200], dash: INK[950], edge: INK[200] }
	];
	return tones.map((tone, n) => {
		const from = n * WIDTH;
		let lines = '';
		for (let level = -2.2, count = 0; level < 3.4; level += 0.17, count++) lines += `<path d="${contour(level, from)}" stroke="${count % 4 ? tone.thin : tone.thick}" stroke-width="${count % 4 ? 3 : 4.5}"/>`;
		return card(`
			<rect width="100%" height="100%" fill="${tone.ground}"/>
			<g fill="none" stroke-linecap="round">${lines}</g>
			<rect x="13" y="13" width="342" height="488" rx="12" fill="none" stroke="${tone.edge}" stroke-width="6"/>
			<g transform="translate(${-from} 0)" fill="none" stroke-linecap="round">
				<path d="${road}" stroke="${tone.ground}" stroke-width="40"/><path d="${road}" stroke="${tone.road}" stroke-width="24"/>
				<path d="${road}" stroke="${tone.dash}" stroke-width="3.5" stroke-dasharray="15 15"/>
				${stops.map(([x, y], at) => `<circle cx="${x}" cy="${y}" r="20" fill="${at === 1 ? INK.ember : tone.ground}" stroke="${tone.road}" stroke-width="9"/>`).join('')}
			</g>
			<g transform="translate(276 422)"><rect width="56" height="56" rx="10" fill="${INK[700]}" stroke="${tone.edge}" stroke-width="${n ? 3 : 0}"/><g transform="scale(.07)"><path d="M392 183H420L558 533H492L381.5 243.1L271 533H254ZM311.3 421.9H451.7V433.9H306.8ZM210 533H315V545H210ZM448 533H602V545H448Z" fill="${INK[50]}"/><rect x="348" y="606" width="116" height="22" fill="${INK.ember}"/></g></g>`);
	});
}

const browser = await chromium.launch();
try {
	const cards = look === 'a' ? await renders(browser) : look === 'b' ? stages() : backs();
	mkdirSync(folder, { recursive: true });
	const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 3 });
	for (const [n, svg] of cards.entries()) {
		await page.setContent(`<style>${CSS}</style>${svg}`);
		await page.evaluate(() => document.fonts.ready);
		const shot = sharp(await page.screenshot()).resize(WIDTH, HEIGHT);
		await shot.clone().avif({ quality: 62 }).toFile(`${folder}/${NAMES[look][n]}.avif`);
		await shot.clone().webp({ quality: 86 }).toFile(`${folder}/${NAMES[look][n]}.webp`);
	}
	console.log(`look ${look}: ${folder}`);
} finally {
	await browser.close();
}
