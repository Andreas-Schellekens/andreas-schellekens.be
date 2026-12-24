// Small pictures of the renders for the repository: the renders themselves are 12 to 14 MB each
// and stay out of git, like the Blender scenes. What they show is in docs/renders/README.md.
// Usage: node art/scripts/previews.mjs [site]   (needs art/renders/, so only on the laptop that
// rendered; the four stops are photographed on the site, where a stop has its building and sky)
//
// Out: docs/renders/*.webp
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [site = 'https://andreas-schellekens.be'] = process.argv.slice(2);
const renders = new URL('../renders/', import.meta.url);
const out = new URL('../../docs/renders/', import.meta.url);
const from = (path) => new URL(path, renders).pathname.replace(/^\/(\w:)/, '$1');
const to = (name) => new URL(`${name}.webp`, out).pathname.replace(/^\/(\w:)/, '$1');
mkdirSync(out, { recursive: true });

const PAPER = '#e9f1ee';
const INK = '#13302a';
const WIDTH = 1800;
const GAP = 12;

const label = (text, width) =>
	Buffer.from(
		`<svg width="${width}" height="40"><text x="14" y="27" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="${INK}">${text}</text></svg>`
	);

/** Tiles of one size on paper, each with its label under it. */
async function sheet(name, tiles, columns, tile) {
	const cell = { width: Math.floor((WIDTH - GAP * (columns + 1)) / columns), height: 0 };
	cell.height = Math.round((cell.width * tile.height) / tile.width);
	const step = cell.height + 40 + GAP;
	const composites = await Promise.all(
		tiles.map(async ({ file, crop, text }, i) => {
			const left = GAP + (i % columns) * (cell.width + GAP);
			const top = GAP + Math.floor(i / columns) * step;
			const image = sharp(from(file));
			const input = await (crop ? image.extract(crop) : image)
				.resize({ ...cell, fit: 'contain', background: '#cfded9' })
				.flatten({ background: '#cfded9' })
				.toBuffer();
			return [
				{ input, left, top },
				{ input: label(text, cell.width), left, top: top + cell.height }
			];
		})
	);
	await sharp({
		create: { width: WIDTH, height: GAP + Math.ceil(tiles.length / columns) * step, channels: 3, background: PAPER }
	})
		.composite(composites.flat())
		.webp({ quality: 80 })
		.toFile(to(name));
}

// The finished picture of each stop: the stage alone, without the interface on it.
const browser = await chromium.launch();
await Promise.all(
	Object.entries({ home: '/nl', about: '/nl/over-mij', projects: '/nl/projecten', contact: '/nl/contact' }).map(async ([stop, path]) => {
		const page = await browser.newPage({ viewport: { width: WIDTH, height: 1000 } });
		await page.goto(site + path);
		// The layers replace the poster a moment after the first paint.
		await page.waitForFunction(() => document.querySelectorAll('[data-stage] [data-layer]').length > 4);
		await page.waitForTimeout(1500);
		const clip = await page.evaluate(() => {
			const stage = document.querySelector('[data-stage]');
			document.body.style.visibility = 'hidden';
			for (const element of document.body.querySelectorAll('*')) element.style.visibility = stage.contains(element) || element === stage ? 'visible' : 'hidden';
			const { top, bottom, width } = stage.getBoundingClientRect();
			return { x: 0, y: Math.max(0, top), width, height: bottom - Math.max(0, top) };
		});
		await sharp(await page.screenshot({ clip })).webp({ quality: 84 }).toFile(to(`stop-${stop}`));
	})
);
await browser.close();

// One stop taken apart: every depth layer is a pass of its own, from one camera under one sun.
const middle = { left: 1690, top: 0, width: 2600, height: 1300 };
const layers = sheet(
	'layers',
	[
		['ridge', 'ridge, 2200 m'],
		['hills', 'hills, 650 m'],
		['trees', 'trees, 140 m'],
		['road', 'road'],
		['shadow', 'shadow of the car'],
		['car', 'body of the car'],
		['wheel', 'wheels, turned by the site'],
		['grass', 'verge'],
		['front', 'foreground']
	].map(([layer, text]) => ({ file: `home/graded_${layer}.png`, crop: middle, text })),
	3,
	middle
);

// The car turning round, 8 of the 24 frames.
const car = { left: 2600, top: 860, width: 780, height: 390 };
const turn = sheet(
	'car-turn',
	[0, 3, 6, 9, 13, 16, 19, 23].map((frame) => ({
		file: `home/layer_turn_lr_${String(frame).padStart(2, '0')}.png`,
		crop: car,
		text: `frame ${frame + 1} of 24`
	})),
	4,
	car
);

const props = [
	// The scene from above (overview.py): lifted, because Workbench draws it flat and dark.
	sharp(from('home/overview.png')).removeAlpha().linear([1.42, 1.5, 1.47], [-6, -4, -6]).webp({ quality: 80 }).toFile(to('scene-in-blender')),
	sharp(from('monitor/monitor.png')).resize({ width: 1400 }).flatten({ background: '#cfded9' }).webp({ quality: 82 }).toFile(to('monitor')),
	sharp(from('stuck/stuck_wide.png')).resize({ width: WIDTH }).flatten({ background: '#cfded9' }).webp({ quality: 82 }).toFile(to('stuck')),
	sheet(
		'controller',
		[0, 3, 6, 9, 12, 15, 18, 21].map((side) => ({
			file: `controller/f_${String(side).padStart(2, '0')}.png`,
			text: `side ${side + 1} of 24`
		})),
		4,
		{ width: 320, height: 240 }
	)
];

await Promise.all([layers, turn, ...props]);
