// The day across the four stops, and three ways to do dusk, side by side. Look-dev only.
// Usage: node art/scripts/light_study.mjs
//
// In:  art/renders/<stop>/layer_<name>.png and frame.json for home, about, projects and contact
//      (raw passes from render_layers.py, any size; a stop without car passes borrows Home's), and
//      a stop's scenery if it has one (layer_station.png, layer_landmark.png).
// Out: art/renders/study/day_desktop.png (the four stops, top to bottom), dusk_desktop.png and
//      dusk_phone.png (Contact in looks a, b, c), landmarks_desktop.png and landmarks_phone.png
//      (Over mij and Contact with their landmarks, once landmark.py has rendered them), each at the
//      stage's framing with the fade into the page under it.
//
// A look is a grade (grade.mjs: the ramp luminance is pulled toward, and how hard) plus the sky's
// horizon colour and the haze. The sky always starts at the page colour, so the frame has no top
// edge (the header sits on it).
//
// Dusk, the open question of CLAUDE.md section 2 ("lightness and warmth inside the palette, not
// new hues") and the M0 note in DECISIONS.md:
//   a  lightness only: the Den ramp, darker and graded harder. No warmth at all.
//   b  warmth let through: the Den ramp graded more lightly, so the low sun's own colour survives,
//      and a horizon a few degrees warmer. The hue of the picture drifts.
//   c  the accent carries it: as a, plus the glow of the set sun low on the horizon in Gloed, a
//      light source like the car's lamps.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { GRADE, SKY, grade } from './grade.mjs';

const W = 2990;
const H = 650;
const PAPER = SKY.top;
const SHADOW_BASE = 10; // as in export_stage.mjs
const DISTANCE = { ridge: 2200, hills: 650, trees: 140 };
const out = new URL('../renders/study/', import.meta.url);
mkdirSync(out, { recursive: true });

// The day: the same Den ramp at every stop, graded a little less hard and with thinner haze as the
// sun climbs, so late morning is clearer than the misty early morning and the afternoon crisper still.
const LOOKS = {
	home: { grade: GRADE, horizon: SKY.horizon },
	about: { grade: { dark: '#0C1B17', light: '#E6EFEB', haze: '#D2E0DB', strength: 0.34 }, horizon: '#DCE8E3' },
	projects: { grade: { dark: '#091713', light: '#EAF1EE', haze: '#D9E4DF', strength: 0.28 }, horizon: '#E0EAE6' },
	a: { grade: { dark: '#0B1714', light: '#B4C8C1', haze: '#A9BFB8', strength: 0.55 }, horizon: '#B3C8C1' },
	b: { grade: { dark: '#0E1A15', light: '#D9DCCB', haze: '#C3C6B0', strength: 0.22 }, horizon: '#D3D2BA' },
	c: { grade: { dark: '#0B1714', light: '#B4C8C1', haze: '#A9BFB8', strength: 0.55 }, horizon: '#B3C8C1', glow: '#B4432A' }
};

const dir = (stop) => new URL(`../renders/${stop}/`, import.meta.url);
const has = (stop, file) => existsSync(new URL(file, dir(stop)));

async function pass(stop, file, look, distance = 0, shadow = false) {
	const { data } = await sharp(fileURLToPath(new URL(file, dir(stop)))).resize(W, H).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	if (shadow) for (let i = 3; i < data.length; i += 4) data[i] = Math.max(0, Math.round(((data[i] - SHADOW_BASE) * 255) / (255 - SHADOW_BASE)));
	grade(data, distance, look.grade);
	return sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

// The glow sits where the sun went down: on the ridge line (the true horizon is behind the hills),
// to the right, wide and low.
const RIDGE = 0.215;
function sky(look, horizon) {
	const cy = RIDGE * H;
	const glow = look.glow
		? `<radialGradient id="s" gradientUnits="userSpaceOnUse" cx="${0.7 * W}" cy="${cy}" r="${0.3 * W}" gradientTransform="translate(0 ${cy}) scale(1 0.16) translate(0 ${-cy})">` +
			`<stop offset="0" stop-color="${look.glow}" stop-opacity="0.5"/><stop offset="0.45" stop-color="${look.glow}" stop-opacity="0.18"/><stop offset="1" stop-color="${look.glow}" stop-opacity="0"/></radialGradient>`
		: '';
	return Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="${horizon}">` +
			`<stop offset="0" stop-color="${PAPER}"/><stop offset="1" stop-color="${look.horizon}"/></linearGradient>${glow}</defs>` +
			`<rect width="100%" height="100%" fill="url(#g)"/>${look.glow ? '<rect width="100%" height="100%" fill="url(#s)"/>' : ''}</svg>`
	);
}

async function frame(stop, lookId) {
	const look = LOOKS[lookId];
	const info = JSON.parse(readFileSync(new URL('frame.json', dir(stop)), 'utf8'));
	const carStop = has(stop, 'layer_car.png') ? stop : 'home';
	const carInfo = JSON.parse(readFileSync(new URL('frame.json', dir(carStop)), 'utf8'));
	const rear = Math.round(((carInfo.wheels.rear.x - carInfo.wheels.front.x) * W) / carInfo.width);
	const layers = [];
	for (const name of ['ridge', 'hills', 'trees', 'road']) layers.push(await pass(stop, `layer_${name}.png`, look, DISTANCE[name] ?? 0));
	for (const scenery of ['layer_station.png', 'layer_landmark.png']) if (has(stop, scenery)) layers.push(await pass(stop, scenery, look));
	layers.push(await pass(carStop, 'layer_shadow.png', look, 0, true), await pass(carStop, 'layer_car.png', look));
	const wheel = await pass(carStop, 'layer_wheel.png', look);
	const inputs = layers.map((input) => ({ input, left: 0, top: 0 }));
	inputs.push({ input: wheel, left: 0, top: 0 }, { input: wheel, left: rear, top: 0 });
	for (const name of ['grass', 'front']) inputs.push({ input: await pass(stop, `layer_${name}.png`, look), left: 0, top: 0 });
	console.log(stop, lookId, 'car from', carStop);
	// Rasterised to opaque RGB first: an SVG with a see-through gradient otherwise comes in with an
	// alpha channel and the layers blend onto it differently.
	const base = await sharp(sky(look, info.horizonFromTop)).flatten({ background: PAPER }).removeAlpha().png().toBuffer();
	return sharp(base).composite(inputs).png().toBuffer();
}

// The stage's band (its width in frame heights, where the car column sits), plus the fade into
// the page over the last 9% and a strip of page under it.
const VIEWS = { desktop: { aspect: 1440 / 540, anchor: 0.55, width: 1440 }, phone: { aspect: 390 / (0.42 * 844), anchor: 0.5, width: 780 } };

async function crop(image, view) {
	const width = Math.round(view.aspect * H);
	const left = Math.round(W / 2 - view.anchor * width);
	const height = Math.round((view.width / width) * H);
	const fade = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${view.width}" height="${height}"><defs><linearGradient id="f" x1="0" y1="0.91" x2="0" y2="1">` +
			`<stop offset="0" stop-color="${PAPER}" stop-opacity="0"/><stop offset="1" stop-color="${PAPER}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`
	);
	const band = await sharp(image).extract({ left, top: 0, width, height: H }).resize(view.width, height).composite([{ input: fade }]).png().toBuffer();
	return { band, height };
}

async function sheet(name, frames, view, stacked) {
	const crops = [];
	for (const image of frames) crops.push(await crop(image, view));
	const gap = 28;
	const { height } = crops[0];
	const n = crops.length;
	const file = fileURLToPath(new URL(`${name}.png`, out));
	await sharp({ create: { width: stacked ? view.width : n * view.width + (n - 1) * gap, height: stacked ? n * height + n * gap : height + gap, channels: 3, background: PAPER } })
		.composite(crops.map(({ band }, i) => ({ input: band, left: stacked ? 0 : i * (view.width + gap), top: stacked ? i * (height + gap) : 0 })))
		.png()
		.toFile(file);
	console.log('wrote', file);
}

const dusk = [];
for (const look of ['a', 'b', 'c']) dusk.push(await frame('contact', look));
const day = [await frame('home', 'home'), await frame('about', 'about'), await frame('projects', 'projects'), dusk[2]];
await sheet('day_desktop', day, VIEWS.desktop, true);
await sheet('dusk_desktop', dusk, VIEWS.desktop, true);
await sheet('dusk_phone', dusk, VIEWS.phone, false);
// The landmarks (landmark.py), each on its own stop.
await sheet('landmarks_desktop', [day[1], dusk[2]], VIEWS.desktop, true);
await sheet('landmarks_phone', [day[1], dusk[2]], VIEWS.phone, false);
