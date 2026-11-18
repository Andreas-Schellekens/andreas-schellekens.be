// Grade a stop's layer passes with one shared look and flatten them over the sky for review.
// Usage: node art/scripts/composite.mjs [stop]   (default stop: home)
//
// In:  art/renders/<stop>/layer_<name>.png and frame.json, from render_layers.py.
// Out: graded_<name>.png per layer (haze, then the shared grade; transparent where the
//      pass is) and composite.png (sky gradient plus all graded layers) for review.
//
// The grade maps luminance onto the Den ramp and blends it with the original. It is an
// affine colour map, so grading each layer and then compositing gives the same result as
// grading the flattened image, which keeps the layers usable on their own in the stage.
// The sky is never graded: it is drawn from the tokens so it meets the page without a seam.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const stop = process.argv[2] ?? 'home';
const dir = new URL(`../renders/${stop}/`, import.meta.url);
const png = (name) => `data:image/png;base64,${readFileSync(new URL(name, dir)).toString('base64')}`;
const frame = JSON.parse(readFileSync(new URL('frame.json', dir), 'utf8'));

// Representative camera distance per layer (metres), used for haze. Back to front, as stacked
// in the stage: the car's shadow, body and wheels sit between the road and the verge grass.
const LAYERS = [
	['ridge', 2200],
	['hills', 650],
	['trees', 140],
	['road', 0],
	['shadow', 0],
	['car', 0],
	['wheel', 0],
	['grass', 0],
	['front', 0]
];
const HAZE_K = 1100; // haze = 1 - exp(-d / k)
// The Den look (DECISIONS.md, colour system). Sky and horizon are page tokens.
const GRADE = { dark: '#0E1D19', light: '#E2ECE8', haze: '#CCDBD6', strength: 0.4 };
export const SKY = { top: '#EEF5F3', horizon: '#DAE6E1' };

const layers = Object.fromEntries(LAYERS.map(([n]) => [n, png(`layer_${n}.png`)]));

const browser = await chromium.launch();
const page = await browser.newPage();
const results = await page.evaluate(
	async ({ layers, LAYERS, GRADE, SKY, HAZE_K, horizon, rearOffset }) => {
		const load = (src) =>
			new Promise((res, rej) => {
				const i = new Image();
				i.onload = () => res(i);
				i.onerror = rej;
				i.src = src;
			});
		const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
		const dark = hex(GRADE.dark);
		const light = hex(GRADE.light);
		const out = {};
		let W = 0;
		let H = 0;
		const graded = {};
		for (const [n, d] of LAYERS) {
			const img = await load(layers[n]);
			W = img.width;
			H = img.height;
			const c = document.createElement('canvas');
			c.width = W;
			c.height = H;
			const ctx = c.getContext('2d');
			ctx.drawImage(img, 0, 0);
			ctx.globalCompositeOperation = 'source-atop';
			ctx.globalAlpha = 1 - Math.exp(-d / HAZE_K);
			ctx.fillStyle = GRADE.haze;
			ctx.fillRect(0, 0, W, H);
			const id = ctx.getImageData(0, 0, W, H);
			const px = id.data;
			for (let i = 0; i < px.length; i += 4) {
				if (px[i + 3] === 0) continue;
				const lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
				for (let k = 0; k < 3; k++) {
					const target = dark[k] + (light[k] - dark[k]) * lum;
					px[i + k] = px[i + k] + (target - px[i + k]) * GRADE.strength;
				}
			}
			ctx.putImageData(id, 0, 0);
			graded[n] = c;
			out[`graded_${n}`] = c.toDataURL('image/png');
		}
		const c = document.createElement('canvas');
		c.width = W;
		c.height = H;
		const ctx = c.getContext('2d');
		const sky = ctx.createLinearGradient(0, 0, 0, H * horizon);
		sky.addColorStop(0, SKY.top);
		sky.addColorStop(1, SKY.horizon);
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, W, H);
		for (const [n] of LAYERS) {
			ctx.drawImage(graded[n], 0, 0);
			// The wheel pass holds the front wheel; the rear wheel is the same sprite moved back.
			if (n === 'wheel') ctx.drawImage(graded[n], rearOffset, 0);
		}
		out.composite = c.toDataURL('image/png');
		return out;
	},
	{ layers, LAYERS, GRADE, SKY, HAZE_K, horizon: frame.horizonFromTop, rearOffset: frame.wheels.rear.x - frame.wheels.front.x }
);
await browser.close();
for (const [name, url] of Object.entries(results)) {
	writeFileSync(new URL(`${name}.png`, dir), Buffer.from(url.split(',')[1], 'base64'));
}
console.log('wrote', Object.keys(results).join(', '), `(${frame.width}x${frame.height})`);
