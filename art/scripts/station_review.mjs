// Put the station variants (art/scripts/station.py) into the stop's frame, for a side-by-side choice.
// Usage: node art/scripts/station_review.mjs [stop] [carStop]   (default: projects home)
//
// In:  art/renders/<stop>/graded_<layer>.png (composite.mjs), station_<v>.png and station_<v>_road.png,
//      and the graded car passes of <carStop>.
// Out: art/renders/<stop>/station_review_desktop.png and station_review_phone.png: every variant at the
//      stage's framing (desktop band at 1440x900, phone band at 390x844), stacked or side by side.
//
// Stacking as in the stage: ridge, hills, trees, road (with the building's shadow patched in), the
// building, the car, verge grass, front plants.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { grade, SKY } from './grade.mjs';

const [stop = 'projects', carStop = 'home'] = process.argv.slice(2);
const dir = new URL(`../renders/${stop}/`, import.meta.url);
const carDir = new URL(`../renders/${carStop}/`, import.meta.url);
const frame = JSON.parse(readFileSync(new URL('frame.json', dir), 'utf8'));
const carFrame = JSON.parse(readFileSync(new URL('frame.json', carDir), 'utf8'));
const VARIANTS = ['a', 'b', 'c'].filter((v) => existsSync(new URL(`station_${v}.png`, dir)));
const { width: W, height: H } = frame;

// The stage's band: its width in frame heights, and where the car column sits in it.
const VIEWS = {
	desktop: { aspect: 1440 / 540, anchor: 0.55, out: 1440 },
	phone: { aspect: 390 / (0.42 * 844), anchor: 0.5, out: 780 }
};

async function raw(file, from = dir) {
	const { data } = await sharp(fileURLToPath(new URL(file, from))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	return data;
}
const image = (data) => sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();

const layers = Object.fromEntries(await Promise.all(['ridge', 'hills', 'trees', 'road', 'grass', 'front'].map(async (n) => [n, await raw(`graded_${n}.png`)])));
const car = Object.fromEntries(await Promise.all(['shadow', 'car', 'wheel'].map(async (n) => [n, await raw(`graded_${n}.png`, carDir)])));
const rearOffset = Math.round(carFrame.wheels.rear.x - carFrame.wheels.front.x);

const sky = Buffer.from(
	`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="${frame.horizonFromTop}">` +
		`<stop offset="0" stop-color="${SKY.top}"/><stop offset="1" stop-color="${SKY.horizon}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
);

async function composite(variant) {
	const building = grade(await raw(`station_${variant}.png`));
	const patch = grade(await raw(`station_${variant}_road.png`));
	// The patch was rendered inside a border: its columns replace the road layer's.
	const road = Buffer.from(layers.road);
	for (let x = 0; x < W; x++) {
		let any = false;
		for (let y = 0; y < H && !any; y++) any = patch[(y * W + x) * 4 + 3] > 0;
		if (!any) continue;
		for (let y = 0; y < H; y++) patch.copy(road, (y * W + x) * 4, (y * W + x) * 4, (y * W + x) * 4 + 4);
	}
	const stack = [layers.ridge, layers.hills, layers.trees, road, building, car.shadow, car.car, car.wheel, layers.grass, layers.front];
	const inputs = await Promise.all(stack.map(async (data) => ({ input: await image(data), left: 0, top: 0 })));
	inputs.splice(8, 0, { input: await image(car.wheel), left: rearOffset, top: 0 });
	return sharp(sky).composite(inputs).png().toBuffer();
}

const frames = {};
for (const variant of VARIANTS) frames[variant] = await composite(variant);

for (const [name, view] of Object.entries(VIEWS)) {
	const width = Math.round(view.aspect * H);
	const left = Math.round(W / 2 - view.anchor * width);
	const height = Math.round((view.out / width) * H);
	const crops = await Promise.all(VARIANTS.map((v) => sharp(frames[v]).extract({ left, top: 0, width, height: H }).resize(view.out, height).png().toBuffer()));
	const gap = 16;
	const stacked = name === 'desktop';
	const sheet = sharp({
		create: {
			width: stacked ? view.out : crops.length * view.out + (crops.length - 1) * gap,
			height: stacked ? crops.length * height + (crops.length - 1) * gap : height,
			channels: 3,
			background: '#ffffff'
		}
	}).composite(crops.map((input, i) => ({ input, left: stacked ? 0 : i * (view.out + gap), top: stacked ? i * (height + gap) : 0 })));
	const file = new URL(`station_review_${name}.png`, dir);
	await sheet.png().toFile(fileURLToPath(file));
	console.log('wrote', fileURLToPath(file), VARIANTS.join(' '));
}
