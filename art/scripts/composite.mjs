// Composite a stop's layer passes into graded stills for review.
// Usage: node art/scripts/composite.mjs [stop]   (default stop: home)
//
// Order: sky gradient, then each layer with distance haze, then one shared grade
// applied identically to every pixel (CLAUDE.md section 6: one shared look, never
// per image by hand). Output: art/renders/<stop>/composite_<grade>.png plus
// desktop and mobile crops for the review sheet.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const stop = process.argv[2] ?? 'home';
const dir = new URL(`../renders/${stop}/`, import.meta.url);
const png = (name) => `data:image/png;base64,${readFileSync(new URL(name, dir)).toString('base64')}`;

// Representative camera distance per layer (metres), used for haze.
const LAYERS = [
	['ridge', 2200],
	['hills', 650],
	['trees', 140],
	['road', 0],
	['car', 0],
	['front', 0]
];
// Stage crops (M1 layout): desktop band 3.2:1 with the car at 40%, mobile 1.25:1 with the car at 50%.
const CROPS = { desktop: { aspect: 3.2, anchor: 0.4 }, mobile: { aspect: 1.25, anchor: 0.5 } };
const HAZE_K = 1100; // haze = 1 - exp(-d / k)
const HORIZON = 0.625; // horizon height from the top, as a fraction (camera shift)

// Three variants within green (Andreas leaned to green, CLAUDE.md 10.3: judge on the render).
const GRADES = {
	mist: { dark: '#1D2722', light: '#EEF2EC', sky: '#C9D3CB', haze: '#DCE3DC', strength: 0.35 },
	den: { dark: '#0E1D19', light: '#E2ECE8', sky: '#EEF5F3', skyHorizon: '#DAE6E1', haze: '#CCDBD6', strength: 0.4 },
	mos: { dark: '#20251A', light: '#EFF0E3', sky: '#D1D5C2', haze: '#DFE1D1', strength: 0.35 }
};

const layers = Object.fromEntries(LAYERS.map(([n]) => [n, png(`layer_${n}.png`)]));

const browser = await chromium.launch();
const page = await browser.newPage();
const results = await page.evaluate(
	async ({ layers, LAYERS, GRADES, HAZE_K, HORIZON, CROPS }) => {
		const load = (src) =>
			new Promise((res, rej) => {
				const i = new Image();
				i.onload = () => res(i);
				i.onerror = rej;
				i.src = src;
			});
		const imgs = {};
		for (const [n] of LAYERS) imgs[n] = await load(layers[n]);
		const W = imgs.road.width;
		const H = imgs.road.height;
		const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
		const out = {};
		for (const [g, p] of Object.entries(GRADES)) {
			const c = document.createElement('canvas');
			c.width = W;
			c.height = H;
			const ctx = c.getContext('2d');
			// Layers first, on a transparent canvas, so the grade never touches the sky:
			// the sky stays exactly on its tokens and can meet the page background without a seam.
			const scene = document.createElement('canvas');
			scene.width = W;
			scene.height = H;
			const sc = scene.getContext('2d');
			for (const [n, d] of LAYERS) {
				const l = document.createElement('canvas');
				l.width = W;
				l.height = H;
				const lc = l.getContext('2d');
				lc.drawImage(imgs[n], 0, 0);
				lc.globalCompositeOperation = 'source-atop';
				lc.globalAlpha = 1 - Math.exp(-d / HAZE_K);
				lc.fillStyle = p.haze;
				lc.fillRect(0, 0, W, H);
				sc.drawImage(l, 0, 0);
			}
			// Shared grade: map luminance onto the palette ramp, blend with the original.
			const id = sc.getImageData(0, 0, W, H);
			const a = hex(p.dark);
			const b = hex(p.light);
			const px = id.data;
			for (let i = 0; i < px.length; i += 4) {
				if (px[i + 3] === 0) continue;
				const lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
				for (let k = 0; k < 3; k++) {
					const target = a[k] + (b[k] - a[k]) * lum;
					px[i + k] = px[i + k] + (target - px[i + k]) * p.strength;
				}
			}
			sc.putImageData(id, 0, 0);
			const sky = ctx.createLinearGradient(0, 0, 0, H * HORIZON);
			sky.addColorStop(0, p.sky);
			sky.addColorStop(1, p.skyHorizon ?? p.light);
			ctx.fillStyle = sky;
			ctx.fillRect(0, 0, W, H);
			ctx.drawImage(scene, 0, 0);
			out[`composite_${g}`] = c.toDataURL('image/png');
			for (const [name, { aspect, anchor }] of Object.entries(CROPS)) {
				const cw = Math.round(H * aspect);
				const cc = document.createElement('canvas');
				cc.width = cw;
				cc.height = H;
				cc.getContext('2d').drawImage(c, Math.round(W / 2 - anchor * cw), 0, cw, H, 0, 0, cw, H);
				out[`crop_${g}_${name}`] = cc.toDataURL('image/png');
			}
		}
		return out;
	},
	{ layers, LAYERS, GRADES, HAZE_K, HORIZON, CROPS }
);
await browser.close();
for (const [name, url] of Object.entries(results)) {
	writeFileSync(new URL(`${name}.png`, dir), Buffer.from(url.split(',')[1], 'base64'));
}
console.log('wrote', Object.keys(results).length, 'images:', Object.keys(results).join(', '));
