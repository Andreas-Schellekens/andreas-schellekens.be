/**
 * The pictures of the case about this site (content/<locale>/cases/roadtrip.md), taken from the
 * built site itself: static/cases/roadtrip/ and static/projects/screens/roadtrip.avif. Run it again
 * when Home, Onderweg or the scenes change, after export-share.mjs (the day over the stops is cut
 * from its pictures).
 *
 *     npm run build && node scripts/export-share.mjs && node scripts/export-self.mjs
 */
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { preview } from 'vite';

const PORT = 4188;
const OUT = 'static/cases/roadtrip';
/** The route strip floats over the page and the drawer's hint moves: neither belongs in a still. */
const STILL = '.strip { display: none !important; }';

const save = async (picture, name, webp = false) => {
	await picture.clone().avif({ quality: 55 }).toFile(`${OUT}/${name}.avif`);
	if (webp) await picture.clone().webp({ quality: 78 }).toFile(`${OUT}/${name}.webp`);
	console.log(`${OUT}/${name}`);
};

/** The day over the four stops, two by two: the lower part of each share picture, under the name. */
async function day() {
	const [width, height, gap] = [636, 396, 8];
	const lefts = { home: 250, about: 150, projects: 250, contact: 330 };
	const tiles = await Promise.all(
		Object.entries(lefts).map(([stop, left]) => sharp(`static/share/${stop}.jpg`).extract({ left, top: 129, width: 804, height: 501 }).resize(width, height).toBuffer())
	);
	const sheet = sharp({ create: { width: 1280, height: 800, channels: 3, background: '#eef5f3' } }).composite(
		tiles.map((input, i) => ({ input, left: (i % 2) * (width + gap), top: (i >> 1) * (height + gap) }))
	);
	await save(sharp(await sheet.png().toBuffer()), 'day');
}

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
/** Loaded is not shown yet: a picture the browser decodes later (the 404, one in a drawer that just opened) can miss the still. */
const shown = (page) => page.evaluate(() => Promise.allSettled([...document.images].filter((img) => img.getClientRects().length).map((img) => img.decode())));
/** A page as it stands: motion off leaves the poster, so nothing is caught half way. */
const open = async (path, viewport, deviceScaleFactor = 1) => {
	const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });
	await page.goto(`http://localhost:${PORT}${path}`);
	await page.addStyleTag({ content: STILL });
	await page.evaluate(() => document.querySelectorAll('img').forEach((img) => Object.assign(img, { loading: 'eager', decoding: 'sync' })));
	await page.waitForLoadState('networkidle');
	await shown(page);
	await page.waitForTimeout(400);
	return page;
};

try {
	await Promise.all([
		day(),
		(async () => {
			const page = await open('/nl', { width: 1600, height: 1000 });
			await save(sharp(await page.screenshot()), 'cover', true);
		})(),
		(async () => {
			// The screen on Projecten: 1376 wide like the others, at most 3600 high (Showcase.svelte).
			const page = await open('/nl', { width: 1376, height: 860 });
			const shot = sharp(await page.screenshot({ fullPage: true }));
			const { height } = await shot.metadata();
			const kept = Math.min(height, 3600);
			await shot.extract({ left: 0, top: 0, width: 1376, height: kept }).avif({ quality: 48 }).toFile('static/projects/screens/roadtrip.avif');
			console.log(`static/projects/screens/roadtrip.avif 1376x${kept}`);
		})(),
		(async () => {
			const page = await open('/nl/over-mij', { width: 1280, height: 800 });
			await page.locator('[data-dash] summary').click();
			await page.locator('[data-dash]').evaluate((dash) => scrollTo(0, dash.getBoundingClientRect().top + scrollY - 20));
			await page.locator('[data-dash] li img').last().waitFor();
			await shown(page);
			await page.waitForTimeout(600);
			await save(sharp(await page.screenshot()), 'dashboard');
		})(),
		(async () => {
			const page = await open('/404', { width: 1280, height: 800 });
			await save(sharp(await page.screenshot()), 'lost');
		})()
	]);
	await save(sharp('docs/variants/presentation/presentation-a-b-c-desktop.webp').extract({ left: 0, top: 0, width: 1800, height: 412 }).resize(1600), 'placing');
} finally {
	await browser.close();
	await server.close();
}
