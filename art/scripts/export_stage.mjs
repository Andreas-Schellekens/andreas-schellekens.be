// Turn a stop's graded layers into stage images: seamless tiles, sliced, two densities,
// AVIF and WebP, plus a typed manifest the stage reads.
// Usage: node art/scripts/export_stage.mjs [stop]   (run composite.mjs first)
//
// In:  art/renders/<stop>/graded_<layer>.png, graded_car|shadow|wheel.png, frame.json
// Out: static/stage/<stop>/*.avif|webp (content-hashed names) and src/lib/stage/art/<stop>.ts
//
// Tiling: the frame is TILE + overlap frame heights wide. The tile keeps columns [0, TILE)
// and replaces the first `overlap` columns by a blend of the image there and the image one
// tile further right, cut along the vertical path where the two differ least (minimum
// error boundary cut), with a short feather. Column TILE then continues into column 0.
// Slicing: each tile is cut into TILE slices one frame height wide (2048 px rule, CLAUDE.md
// section 6) and cropped vertically to the layer's opaque rows.
// Motion: the near layers also get a horizontally blurred copy for the cruise, and the wheel a
// copy blurred around its axle, which the stage fades in with speed (CLAUDE.md section 4).
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const stop = process.argv[2] ?? 'home';
const renders = new URL(`../renders/${stop}/`, import.meta.url);
const outDir = new URL(`../../static/stage/${stop}/`, import.meta.url);
const manifestFile = new URL(`../../src/lib/stage/art/${stop}.ts`, import.meta.url);
const frame = JSON.parse(readFileSync(new URL('frame.json', renders), 'utf8'));

const TILE = 4; // frame heights per tile
const FEATHER = 0.006; // of the frame height, each side of the cut
const LAYERS = ['ridge', 'hills', 'trees', 'road', 'grass', 'front'];
// High-density copies can take harder compression: each artefact is half as big on screen.
const AVIF = { x1: { quality: 50, effort: 6, chromaSubsampling: '4:2:0' }, x2: { quality: 32, effort: 6, chromaSubsampling: '4:2:0' } };
const WEBP = { x1: { quality: 76, alphaQuality: 85, effort: 5 }, x2: { quality: 66, alphaQuality: 80, effort: 5 } };
// Scale of the high-density copy relative to the render (null: the 1x copy serves every screen).
// Far layers are soft with haze, so extra pixels buy nothing (PERF.md, M2 image weight).
const HIDPI_SCALE = { ridge: null, hills: null, trees: 0.75, road: 1, grass: 0.75, front: 0.85, car: 1, shadow: null, wheel: 1 };
// Motion blur per layer, as a box in frame heights: about half of what the layer moves in one
// 60 Hz frame at the default preset's top speed (5.5 H/s times its parallax factor), like a 180
// degree shutter. The trees (factor 0.3) move about 0.03 H per frame at that speed: too little
// blur to pay for another large layer, so only the near layers get a copy. 1x only.
const BLUR = { road: 0.045, grass: 0.045, front: 0.065 };
const SPOKE_PERIOD = Math.PI / 3; // the rim has six spokes, so a 60 degree spin blur evens it out
// The shadow catcher leaves this alpha on the whole asphalt, far from the car too. Without
// subtracting it, a faint rectangle would travel with the car.
const SHADOW_BASE = 10;

async function raw(file) {
	const { data, info } = await sharp(fileURLToPath(new URL(file, renders)))
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	return { data, width: info.width, height: info.height };
}

/** Seamless tile of width T from an image of width T + overlap. Premultiplied blend. */
function tile(img) {
	const { data, width: W, height: H } = img;
	const T = TILE * H;
	const O = W - T;
	if (O <= 0) throw new Error(`frame is ${W / H} heights wide, needs more than ${TILE}`);
	const at = (x, y) => (y * W + x) * 4;
	// Cost of switching from the right copy (A, x + T) to the left copy (B, x) at (x, y).
	const cost = new Float32Array(O * H);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < O; x++) {
			const a = at(x + T, y);
			const b = at(x, y);
			const aa = data[a + 3] / 255;
			const ba = data[b + 3] / 255;
			let c = (data[a + 3] - data[b + 3]) ** 2;
			for (let k = 0; k < 3; k++) c += (data[a + k] * aa - data[b + k] * ba) ** 2;
			cost[y * O + x] = c;
		}
	}
	// Dynamic programming, top to bottom, path kept away from the overlap's edges.
	const margin = Math.round(O * 0.12);
	const lo = margin;
	const hi = O - 1 - margin;
	const acc = new Float64Array(O * H).fill(Infinity);
	const from = new Int8Array(O * H);
	for (let x = lo; x <= hi; x++) acc[x] = cost[x];
	for (let y = 1; y < H; y++) {
		for (let x = lo; x <= hi; x++) {
			let best = acc[(y - 1) * O + x];
			let step = 0;
			if (x > lo && acc[(y - 1) * O + x - 1] < best) (best = acc[(y - 1) * O + x - 1]), (step = -1);
			if (x < hi && acc[(y - 1) * O + x + 1] < best) (best = acc[(y - 1) * O + x + 1]), (step = 1);
			acc[y * O + x] = cost[y * O + x] + best;
			from[y * O + x] = step;
		}
	}
	const path = new Int32Array(H);
	let x = lo;
	for (let i = lo; i <= hi; i++) if (acc[(H - 1) * O + i] < acc[(H - 1) * O + x]) x = i;
	for (let y = H - 1; y >= 0; y--) {
		path[y] = x;
		x += from[y * O + x];
	}
	const f = Math.max(2, Math.round(FEATHER * H));
	const out = Buffer.alloc(T * H * 4);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < T; x++) {
			const o = (y * T + x) * 4;
			const b = at(x, y);
			if (x >= O) {
				data.copy(out, o, b, b + 4);
				continue;
			}
			const a = at(x + T, y);
			const w = Math.min(1, Math.max(0, (x - (path[y] - f)) / (2 * f)));
			const aa = data[a + 3];
			const ba = data[b + 3];
			const alpha = aa + (ba - aa) * w;
			out[o + 3] = Math.round(alpha);
			for (let k = 0; k < 3; k++) {
				const pre = data[a + k] * aa + (data[b + k] * ba - data[a + k] * aa) * w;
				out[o + k] = alpha > 0 ? Math.round(pre / alpha) : 0;
			}
		}
	}
	return { data: out, width: T, height: H };
}

/** Opaque rows [y0, y1), widened to even numbers so the 1x copy halves cleanly. */
function rows(img, x0 = 0, x1 = img.width) {
	let y0 = img.height;
	let y1 = 0;
	for (let y = 0; y < img.height; y++) {
		for (let x = x0; x < x1; x++) {
			if (img.data[(y * img.width + x) * 4 + 3] > 2) {
				y0 = Math.min(y0, y);
				y1 = Math.max(y1, y + 1);
				break;
			}
		}
	}
	return [Math.floor(y0 / 2) * 2, Math.min(img.height, Math.ceil(y1 / 2) * 2)];
}

/**
 * First row from which every row down to the bottom is opaque in at least one of the nearer
 * layers, in every column. Layers only shift sideways, so those rows of a farther layer are
 * never seen, whatever the parallax offset.
 */
// The asphalt-verge edge renders at alpha 242-247; what shows through there is a few percent.
const OPAQUE = 235;
function hiddenFrom(nearer) {
	if (!nearer.length) return Infinity;
	const { width: W, height: H } = nearer[0];
	let cut = H;
	for (let y = H - 1; y >= 0; y--) {
		for (let x = 0; x < W; x++) {
			let a = 0;
			for (const n of nearer) a = Math.max(a, n.data[(y * W + x) * 4 + 3]);
			if (a < OPAQUE) return cut;
		}
		cut = y;
	}
	return cut;
}

/** Horizontal box blur of a seamless tile, wrapping around, on premultiplied colour. */
function motionBlur(img, length) {
	const { data, width: W, height: H } = img;
	const n = Math.max(1, Math.round(length)) | 1;
	const half = (n - 1) / 2;
	const out = Buffer.alloc(data.length);
	const acc = new Float64Array(4);
	const add = (row, x, sign) => {
		const i = (row + (((x % W) + W) % W)) * 4;
		const a = data[i + 3];
		acc[3] += sign * a;
		for (let k = 0; k < 3; k++) acc[k] += (sign * data[i + k] * a) / 255;
	};
	for (let y = 0; y < H; y++) {
		const row = y * W;
		acc.fill(0);
		for (let x = -half; x <= half; x++) add(row, x, 1);
		for (let x = 0; x < W; x++) {
			const o = (row + x) * 4;
			const a = acc[3] / n;
			out[o + 3] = Math.round(a);
			for (let k = 0; k < 3; k++) out[o + k] = a > 0.5 ? Math.min(255, Math.round((acc[k] * 255) / acc[3])) : 0;
			add(row, x + half + 1, 1);
			add(row, x - half, -1);
		}
	}
	return { data: out, width: W, height: H };
}

/** Premultiplied bilinear sample at a continuous position (pixel centres at i + 0.5). */
function sample(img, x, y, into) {
	into.fill(0);
	const x0 = Math.floor(x - 0.5);
	const y0 = Math.floor(y - 0.5);
	const fx = x - 0.5 - x0;
	const fy = y - 0.5 - y0;
	for (const [dx, dy, w] of [
		[0, 0, (1 - fx) * (1 - fy)],
		[1, 0, fx * (1 - fy)],
		[0, 1, (1 - fx) * fy],
		[1, 1, fx * fy]
	]) {
		const px = x0 + dx;
		const py = y0 + dy;
		if (w === 0 || px < 0 || py < 0 || px >= img.width || py >= img.height) continue;
		const i = (py * img.width + px) * 4;
		const a = img.data[i + 3];
		into[3] += w * a;
		for (let k = 0; k < 3; k++) into[k] += (w * img.data[i + k] * a) / 255;
	}
}

/**
 * Square crop of size S centred exactly on (cx, cy), resampled so the wheel centre is the
 * crop centre (CSS rotates about the centre; a half-pixel offset would make the rim wobble).
 * With spin > 0, every pixel averages `steps` samples rotated over `spin` radians.
 */
function wheelCrop(img, cx, cy, S, spin = 0, steps = 48) {
	const out = Buffer.alloc(S * S * 4);
	const px = new Float64Array(4);
	const acc = new Float64Array(4);
	const n = spin > 0 ? steps : 1;
	for (let y = 0; y < S; y++) {
		for (let x = 0; x < S; x++) {
			const dx = x + 0.5 - S / 2;
			const dy = y + 0.5 - S / 2;
			acc.fill(0);
			for (let k = 0; k < n; k++) {
				const t = spin > 0 ? (k / n - 0.5) * spin : 0;
				const c = Math.cos(t);
				const s = Math.sin(t);
				sample(img, cx + dx * c - dy * s, cy + dx * s + dy * c, px);
				for (let j = 0; j < 4; j++) acc[j] += px[j] / n;
			}
			const o = (y * S + x) * 4;
			out[o + 3] = Math.round(acc[3]);
			for (let j = 0; j < 3; j++) out[o + j] = acc[3] > 0.5 ? Math.min(255, Math.round((acc[j] * 255) / acc[3])) : 0;
		}
	}
	return { data: out, width: S, height: S };
}

const written = [];
async function write(name, pipeline, density) {
	const urls = {};
	for (const [format, opts] of [
		['avif', AVIF[density]],
		['webp', WEBP[density]]
	]) {
		const buf = await pipeline.clone()[format](opts).toBuffer();
		const hash = createHash('sha256').update(buf).digest('hex').slice(0, 8);
		const file = `${name}.${hash}.${format}`;
		writeFileSync(new URL(file, outDir), buf);
		written.push({ file, bytes: buf.length });
		urls[format] = `/stage/${stop}/${file}`;
	}
	return urls;
}

/** One crop at 1x (half the render) and a high-density copy (see HIDPI_SCALE). */
async function densities(name, img, left, top, width, height, scale) {
	const base = sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } }).extract({
		left,
		top,
		width,
		height
	});
	const resized = (f) => base.clone().resize(Math.round(width * f), Math.round(height * f), { kernel: 'lanczos3' });
	const x1 = await write(`${name}@1x`, resized(0.5), 'x1');
	const x2 = scale === null ? x1 : await write(`${name}@2x`, scale === 1 ? base.clone() : resized(scale), 'x2');
	return { x1, x2 };
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(new URL(f, outDir));
mkdirSync(new URL('.', manifestFile), { recursive: true });

// Sizes come from the graded images themselves; frame.json only supplies the horizon.
const first = await raw(`graded_${LAYERS[0]}.png`);
const H = first.height;
const manifest = { frameHeight: H, tile: TILE, carColumn: first.width / 2 / H, horizon: frame.horizonFromTop, layers: [], car: null };

const tiles = [];
for (const id of LAYERS) tiles.push(tile(id === LAYERS[0] ? first : await raw(`graded_${id}.png`)));

for (const [i, id] of LAYERS.entries()) {
	const t = tiles[i];
	const [y0, opaqueEnd] = rows(t);
	// Rows always covered by nearer layers carry nothing visible: drop them (plus a small overlap).
	const y1 = Math.min(opaqueEnd, Math.ceil((hiddenFrom(tiles.slice(i + 1)) + 0.004 * H) / 2) * 2);
	const crop = async (img, name, scale) => {
		const slices = [];
		for (let j = 0; j < TILE; j++) slices.push(await densities(`${name}-${j}`, img, j * H, y0, H, y1 - y0, scale));
		return slices;
	};
	const layer = { id, top: y0 / H, height: (y1 - y0) / H, size: [H, y1 - y0], slices: await crop(t, id, HIDPI_SCALE[id]) };
	if (BLUR[id]) layer.blur = await crop(motionBlur(t, BLUR[id] * H), `${id}-blur`, null);
	manifest.layers.push(layer);
	console.log(id, 'rows', y0, y1, `(opaque to ${opaqueEnd})`, layer.blur ? `blur ${Math.round(BLUR[id] * H)} px` : '');
}

// Car: body and shadow share one box around the car, so they line up in the stage.
const car = await raw('graded_car.png');
const shadow = await raw('graded_shadow.png');
for (let i = 3; i < shadow.data.length; i += 4) {
	shadow.data[i] = Math.max(0, Math.round(((shadow.data[i] - SHADOW_BASE) * 255) / (255 - SHADOW_BASE)));
}
const centre = (frame.wheels.front.x + frame.wheels.rear.x) / 2;
let bx0 = Infinity;
let bx1 = -Infinity;
let by0 = Infinity;
let by1 = -Infinity;
for (const img of [car, shadow]) {
	for (let y = Math.round(0.55 * H); y < H; y++) {
		for (let x = Math.round(centre - 0.45 * H); x < Math.round(centre + 0.45 * H); x++) {
			if (img.data[(y * img.width + x) * 4 + 3] > 24) {
				bx0 = Math.min(bx0, x);
				bx1 = Math.max(bx1, x + 1);
				by0 = Math.min(by0, y);
				by1 = Math.max(by1, y + 1);
			}
		}
	}
}
const pad = Math.round(0.01 * H);
const even = (v) => Math.round(v / 2) * 2;
const [l, t, r, b] = [even(bx0 - pad), even(by0 - pad), even(bx1 + pad), Math.min(H, even(by1 + pad))];
const carColumnPx = manifest.carColumn * H;

// Wheel: the front near wheel, centred exactly; the rear wheel reuses it at its own centre.
const wheelImg = await raw('graded_wheel.png');
const { front, rear } = frame.wheels;
const S = even(2 * Math.ceil(front.r + 0.006 * H));
const wheel = {
	radius: front.r / H,
	size: [S, S],
	centres: [rear, front].map((w) => ({ x: (w.x - carColumnPx) / H, y: w.y / H })),
	image: await densities('wheel', wheelCrop(wheelImg, front.x, front.y, S), 0, 0, S, S, HIDPI_SCALE.wheel),
	blur: await densities('wheel-blur', wheelCrop(wheelImg, front.x, front.y, S, SPOKE_PERIOD), 0, 0, S, S, null)
};

manifest.car = {
	left: l / H - manifest.carColumn,
	top: t / H,
	width: (r - l) / H,
	height: (b - t) / H,
	size: [r - l, b - t],
	image: await densities('car', car, l, t, r - l, b - t, HIDPI_SCALE.car),
	shadow: await densities('shadow', shadow, l, t, r - l, b - t, HIDPI_SCALE.shadow),
	wheel
};

const banner = `// Generated by art/scripts/export_stage.mjs from the ${stop} renders. Do not edit by hand.\n`;
writeFileSync(
	manifestFile,
	`${banner}import type { StopArt } from './types';\n\nexport const art: StopArt = ${JSON.stringify(manifest, null, '\t')};\n`
);
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const total = (test) => kb(written.filter((w) => w.file.endsWith('.avif') && test(w.file)).reduce((n, w) => n + w.bytes, 0));
console.log('files', written.length);
for (const id of [...LAYERS, 'car', 'shadow', 'wheel']) {
	const own = (f) => f.startsWith(`${id}-`) || f.startsWith(`${id}@`);
	console.log(
		id.padEnd(6),
		`1x avif ${total((f) => own(f) && !f.includes('blur') && f.includes('@1x.'))},`,
		`2x avif ${total((f) => own(f) && !f.includes('blur') && f.includes('@2x.'))},`,
		`blur avif ${total((f) => own(f) && f.includes('blur'))}`
	);
}
const sharpOnly = (d) => (f) => !f.includes('blur') && f.includes(`@${d}.`);
console.log(`sharp 1x avif ${total(sharpOnly('1x'))}, sharp 2x avif ${total(sharpOnly('2x'))}, blurred avif ${total((f) => f.includes('blur'))}`);
