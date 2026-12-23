/**
 * The picture a shared link shows, one per stop: static/share/<stop>.jpg, 1200x630 (PageMeta.svelte).
 * It is the stop's own scene as the site draws it, with Andreas's name in its sky, so it follows
 * the art: run it again after a stop changes. A case makes its own while the site is built
 * (routes/share/cases).
 *
 *     npm run build && node scripts/export-share.mjs
 */
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { preview } from 'vite';

const PORT = 4186;
const STOPS = { home: '/nl', about: '/nl/over-mij', projects: '/nl/projecten', contact: '/nl/contact' };
const [WIDTH, HEIGHT] = [1200, 630];

/** Only the scene is left of the page: larger than the picture, so its fade at the foot falls outside. */
const CSS = `
	:root { --stage-h: 600px !important; }
	:has(> main) > :not(main, #share), .light, main section { display: none !important; }
	main, main * { margin-top: 0 !important; }
	[data-stage] { position: fixed !important; inset: 74px 0 auto 0 !important; }
	[data-stage] .sign { display: none !important; }
	#share { position: fixed; z-index: 99; left: 56px; top: 40px; display: flex; align-items: center; gap: 22px;
		font: 700 58px/1 'Syne Variable'; letter-spacing: -0.02em; color: #24483e; }
	#share .mark { width: 62px; height: 62px; }
`;

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
try {
	await Promise.all(
		Object.entries(STOPS).map(async ([stop, path]) => {
			// Twice the size, then halved: the stage picks its sharper layers.
			const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2 });
			await page.goto(`http://localhost:${PORT}${path}`);
			await page.waitForSelector('[data-stage] .car', { state: 'attached', timeout: 15_000 });
			await page.waitForSelector('[data-stage] .poster', { state: 'detached', timeout: 15_000 });
			await page.addStyleTag({ content: CSS });
			await page.evaluate(() => {
				document.body.insertAdjacentHTML('beforeend', '<div id="share"><span class="mark"></span>Andreas Schellekens</div>');
				dispatchEvent(new Event('resize'));
			});
			await page.waitForTimeout(1500);
			const shot = await page.screenshot();
			await sharp(shot).resize(WIDTH, HEIGHT).jpeg({ quality: 84, mozjpeg: true }).toFile(`static/share/${stop}.jpg`);
			console.log(`static/share/${stop}.jpg`);
		})
	);
} finally {
	await browser.close();
	await server.close();
}
