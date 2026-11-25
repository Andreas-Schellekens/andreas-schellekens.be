// Turn a stop's graded layers into stage images: seamless tiles, sliced, two densities,
// AVIF and WebP, plus a typed manifest the stage reads.
// Usage: node art/scripts/export_stage.mjs [stop] [--car=<stop>]   (run composite.mjs first)
//
// In:  art/renders/<stop>/graded_<layer>.png, the raw car passes (layer_car|shadow|wheel[_L].png,
//      layer_turn[shadow]_<rl|lr>_<k>.png, graded here with grade.mjs) and frame.json
// Out: static/stage/<stop>/*.avif|webp (content-hashed names), src/lib/stage/art/<stop>.ts and, for
//      a stop with its own car, src/lib/stage/art/<stop>.turn.ts (the U-turn frames, which the stage
//      imports on demand)
//
// --car=<stop>: this stop has no car passes of its own. Its poster borrows the parked car from that
// stop's renders, and no car sprites are written: the stage drives one car through every stop.
//
// Tiling: the frame is TILE + overlap frame heights wide. Each layer is first levelled (see level())
// so its two ends match in overall brightness. The tile keeps columns [0, TILE)
// and replaces the first `overlap` columns by a blend of the image there and the image one
// tile further right, cut along the vertical path where the two differ least (minimum
// error boundary cut), with a short feather. Column TILE then continues into column 0.
// Slicing: each tile is cut into TILE slices one frame height wide (2048 px rule, CLAUDE.md
// section 6) and cropped vertically to the layer's opaque rows.
// Motion: the near layers also get a horizontally blurred copy for the cruise, and the wheel a
// copy blurred around its axle, which the stage fades in with speed (CLAUDE.md section 4).
// Scenery: a stop's landmark (layer_station.png from station.py or layer_landmark.png from
// landmark.py, if the stop has one), graded and cropped to one sprite. The stage places it at the stop, over the road layer and at that layer's speed.
// Car: two poses (R near lane heading right, L far lane heading left), each with body, shadow
// and wheel, and the two U-turn sequences between them, each frame a whole car plus its shadow.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { grade, lookFor } from './grade.mjs';

const [stop = 'home', ...flags] = process.argv.slice(2);
const carStop = flags.find((flag) => flag.startsWith('--car='))?.slice(6) ?? stop;
const renders = new URL(`../renders/${stop}/`, import.meta.url);
const carRenders = new URL(`../renders/${carStop}/`, import.meta.url);
const outDir = new URL(`../../static/stage/${stop}/`, import.meta.url);
const manifestFile = new URL(`../../src/lib/stage/art/${stop}.ts`, import.meta.url);
const frame = JSON.parse(readFileSync(new URL('frame.json', renders), 'utf8'));
const carFrame = JSON.parse(readFileSync(new URL('frame.json', carRenders), 'utf8'));
if (carFrame.width !== frame.width || carFrame.height !== frame.height) throw new Error(`the car passes of ${carStop} have another frame size`);

const TILE = 4; // frame heights per tile
const FEATHER = 0.006; // of the frame height, each side of the cut
const LAYERS = ['ridge', 'hills', 'trees', 'road', 'grass', 'front'];
// High-density copies can take harder compression: each artefact is half as big on screen.
const AVIF = { x1: { quality: 50, effort: 6, chromaSubsampling: '4:2:0' }, x2: { quality: 32, effort: 6, chromaSubsampling: '4:2:0' } };
const WEBP = { x1: { quality: 76, alphaQuality: 85, effort: 5 }, x2: { quality: 66, alphaQuality: 80, effort: 5 } };
// Scale of the high-density copy relative to the render (null: the 1x copy serves every screen).
// Far layers are soft with haze, so extra pixels buy nothing (PERF.md, M2 image weight).
// Turn frames show for a fraction of a second each, in motion: 0.75 is plenty there.
// Scenery is scaled down further where needed, so its high-density copy stays within 2048 px
// (the station is 1.68 frame heights wide, the buildings at Over mij 1.73).
const HIDPI_SCALE = { ridge: null, hills: null, trees: 0.65, poles: 1, road: 1, grass: 0.75, front: 0.85, station: 0.9, landmark: 1, car: 1, shadow: null, wheel: 1, turn: 0.75 };
// Motion blur per layer, as a box in frame heights: about half of what the layer moves in one
// 60 Hz frame at the default preset's top speed (5.5 H/s times its parallax factor), like a 180
// degree shutter. The trees (factor 0.3) move about 0.03 H per frame at that speed: too little
// blur to pay for another large layer, so only the near layers get a copy. 1x only.
const BLUR = { poles: 0.045, road: 0.045, grass: 0.045, front: 0.065 };
// The road layer's rows above the verge hold only the telephone poles and wires. They are exported
// as a layer of their own ("poles", same parallax), which the stage crossfades to its blurred copy
// like the front plants; the ground below keeps its sharp copy under the blurred one. Kept as one
// layer, the sharp poles showed through the blur and jumped from frame to frame at speed.
const SPLIT = { road: 'poles' };
const GROUND = 0.3; // a row is ground once this share of its pixels is opaque
const SPOKE_PERIOD = Math.PI / 3; // the rim has six spokes, so a 60 degree spin blur evens it out
// The shadow catcher leaves this alpha on the whole asphalt, far from the car too. Without
// subtracting it, a faint rectangle would travel with the car.
const SHADOW_BASE = 10;

async function raw(file, dir = renders) {
	const { data, info } = await sharp(fileURLToPath(new URL(file, dir)))
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	return { data, width: info.width, height: info.height };
}

/**
 * Levels the large-scale brightness slope across a layer so the two ends of the tile match where
 * it wraps. The frame is about 72 degrees wide, so light that depends on the viewing angle (glare,
 * sheen, fog glowing toward a low sun) differs from one end to the other; the seam cut can only
 * hide local differences. Per row (averaged over LEVEL_ROWS rows each side) and per channel, a
 * straight line is fitted to the colour across the whole frame width, weighted by alpha; over
 * 6000 px the content averages out and the line is the light's slope. Colour is then divided by
 * that line and multiplied by its value in the middle, so the middle of the frame stays as it was.
 * Only for layers with continuous ground (LEVEL); rows the layer hardly covers are left alone.
 * In place; returns the image, with the largest factor applied in `levelled`.
 */
const LEVEL = new Set(['hills', 'trees', 'road', 'grass']);
const LEVEL_ROWS = 1 / 40; // of the frame height, each side of a row
const LEVEL_LIMIT = 0.25; // never scale by more than this
function level(img, id) {
	img.levelled = 0;
	if (!LEVEL.has(id)) return img;
	const { data, width: W, height: H } = img;
	// Per row: sum a, a*x, a*x^2, and per channel a*c, a*x*c (x centred on the frame, in frame widths).
	const sums = new Float64Array(H * 9);
	for (let y = 0; y < H; y++) {
		const o = y * 9;
		for (let x = 0; x < W; x++) {
			const i = (y * W + x) * 4;
			const a = data[i + 3] / 255;
			if (a === 0) continue;
			const u = x / W - 0.5;
			sums[o] += a;
			sums[o + 1] += a * u;
			sums[o + 2] += a * u * u;
			for (let c = 0; c < 3; c++) {
				sums[o + 3 + c] += a * data[i + c];
				sums[o + 6 + c] += a * u * data[i + c];
			}
		}
	}
	const r = Math.max(1, Math.round(LEVEL_ROWS * H));
	const acc = new Float64Array(9);
	for (let y = 0; y < H; y++) {
		acc.fill(0);
		const y0 = Math.max(0, y - r);
		const y1 = Math.min(H - 1, y + r);
		for (let yy = y0; yy <= y1; yy++) for (let k = 0; k < 9; k++) acc[k] += sums[yy * 9 + k];
		const [S, Su, Suu] = acc;
		const det = S * Suu - Su * Su;
		if (S < 0.2 * W * (y1 - y0 + 1) || det <= 0) continue;
		const lines = [0, 1, 2].map((c) => {
			const slope = (S * acc[6 + c] - Su * acc[3 + c]) / det;
			const mid = (acc[3 + c] - slope * Su) / S; // the line's value in the middle (u = 0)
			return { slope, mid };
		});
		for (let x = 0; x < W; x++) {
			const i = (y * W + x) * 4;
			if (data[i + 3] === 0) continue;
			const u = x / W - 0.5;
			for (let c = 0; c < 3; c++) {
				const { slope, mid } = lines[c];
				const line = mid + slope * u;
				if (mid <= 1 || line <= 1) continue;
				const f = Math.min(1 + LEVEL_LIMIT, Math.max(1 - LEVEL_LIMIT, mid / line));
				if (x === 0 || x === W - 1) img.levelled = Math.max(img.levelled, Math.abs(f - 1));
				data[i + c] = Math.min(255, Math.round(data[i + c] * f));
			}
		}
	}
	return img;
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
	// `_1x`, not `@1x`: Cloudflare redirects an address with an @ to its encoded form, a round trip per image.
	const x1 = await write(`${name}_1x`, resized(0.5), 'x1');
	const x2 = scale === null ? x1 : await write(`${name}_2x`, scale === 1 ? base.clone() : resized(scale), 'x2');
	return { x1, x2 };
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(new URL(f, outDir));
mkdirSync(new URL('.', manifestFile), { recursive: true });

// Sizes come from the graded images themselves; frame.json only supplies the horizon.
const first = await raw(`graded_${LAYERS[0]}.png`);
const H = first.height;
const manifest = { id: stop, frameHeight: H, tile: TILE, carColumn: first.width / 2 / H, horizon: frame.horizonFromTop, poles: [], layers: [] };

const tiles = [];
const levelled = {};
for (const id of LAYERS) {
	const img = level(id === LAYERS[0] ? first : await raw(`graded_${id}.png`), id);
	levelled[id] = img.levelled;
	tiles.push(tile(img));
}

/** First row (even) from which a row is mostly opaque: where the ground starts. */
function groundRow(img, from) {
	for (let y = from; y < img.height; y++) {
		let opaque = 0;
		for (let x = 0; x < img.width; x++) if (img.data[(y * img.width + x) * 4 + 3] > 200) opaque++;
		if (opaque > GROUND * img.width) return Math.floor(y / 2) * 2;
	}
	return img.height;
}

/** Centres of the columns that are opaque over most of rows [y0, y1): the poles, in frame heights. */
function poleCentres(img, y0, y1) {
	const centres = [];
	let start = -1;
	for (let x = 0; x <= img.width; x++) {
		let opaque = 0;
		if (x < img.width) for (let y = y0; y < y1; y++) if (img.data[(y * img.width + x) * 4 + 3] > 128) opaque++;
		if (opaque > 0.5 * (y1 - y0)) {
			if (start < 0) start = x;
		} else if (start >= 0) {
			centres.push((start + x - 1) / 2 / H);
			start = -1;
		}
	}
	return centres;
}

async function exportLayer(id, t, y0, y1, note) {
	const crop = async (img, name, scale) => {
		const slices = [];
		for (let j = 0; j < TILE; j++) slices.push(await densities(`${name}-${j}`, img, j * H, y0, H, y1 - y0, scale));
		return slices;
	};
	const layer = { id, top: y0 / H, height: (y1 - y0) / H, size: [H, y1 - y0], slices: await crop(t, id, HIDPI_SCALE[id]) };
	if (BLUR[id]) layer.blur = await crop(motionBlur(t, BLUR[id] * H), `${id}-blur`, null);
	manifest.layers.push(layer);
	console.log(id, 'rows', y0, y1, note, layer.blur ? `blur ${Math.round(BLUR[id] * H)} px` : '');
}

for (const [i, id] of LAYERS.entries()) {
	const t = tiles[i];
	const [y0, opaqueEnd] = rows(t);
	// Rows always covered by nearer layers carry nothing visible: drop them (plus a small overlap).
	const y1 = Math.min(opaqueEnd, Math.ceil((hiddenFrom(tiles.slice(i + 1)) + 0.004 * H) / 2) * 2);
	const note = `(opaque to ${opaqueEnd}) levelled up to ${(levelled[id] * 100).toFixed(1)}%`;
	const split = SPLIT[id] ? groundRow(t, y0) : y0;
	if (split > y0) {
		// Two rows of overlap, so a pole crossing the split never shows a hairline gap.
		await exportLayer(SPLIT[id], t, y0, split + 2, `(split from ${id})`);
		if (SPLIT[id] === 'poles') manifest.poles = poleCentres(t, y0, split);
	}
	await exportLayer(id, t, split, y1, note);
}

const pad = Math.round(0.01 * H);
const even = (v) => Math.round(v / 2) * 2;
const carColumnPx = manifest.carColumn * H;

/** A car pass, graded. Shadow passes lose the catcher's baseline alpha. */
async function carPass(file, shadow = false) {
	const img = await raw(file, carRenders);
	grade(img.data, 0, lookFor(carStop).grade);
	if (shadow) {
		for (let i = 3; i < img.data.length; i += 4) {
			img.data[i] = Math.max(0, Math.round(((img.data[i] - SHADOW_BASE) * 255) / (255 - SHADOW_BASE)));
		}
	}
	return img;
}

/** Even pixel box [l, t, r, b] around the visible pixels of the images, padded, within columns [x0, x1). */
function box(imgs, x0 = 0, x1 = H * 99, threshold = 24) {
	let bx0 = Infinity;
	let bx1 = -Infinity;
	let by0 = Infinity;
	let by1 = -Infinity;
	for (const img of imgs) {
		for (let y = Math.round(0.5 * H); y < H; y++) {
			for (let x = Math.max(0, Math.round(x0)); x < Math.min(img.width, Math.round(x1)); x++) {
				if (img.data[(y * img.width + x) * 4 + 3] > threshold) {
					bx0 = Math.min(bx0, x);
					bx1 = Math.max(bx1, x + 1);
					by0 = Math.min(by0, y);
					by1 = Math.max(by1, y + 1);
				}
			}
		}
	}
	return [even(bx0 - pad), even(by0 - pad), even(bx1 + pad), Math.min(H, even(by1 + pad))];
}

/** Placement of a box in the stage: left relative to the car column, all in frame heights. */
const place = ([l, t, r, b]) => ({ left: (l - carColumnPx) / H, top: t / H, width: (r - l) / H, height: (b - t) / H, size: [r - l, b - t] });

/** The passes of one pose and where they sit: body and shadow share one box, so they line up. */
async function poseParts(id) {
	const suffix = id === 'R' ? '' : `_${id}`;
	const car = await carPass(`layer_car${suffix}.png`);
	const shadow = await carPass(`layer_shadow${suffix}.png`, true);
	const { front, rear } = carFrame.poses[id];
	const centre = (front.x + rear.x) / 2;
	const bounds = box([car, shadow], centre - 0.45 * H, centre + 0.45 * H);
	// Wheel: the front near wheel, centred exactly; the rear wheel reuses it at its own centre.
	const wheel = await carPass(`layer_wheel${suffix}.png`);
	const S = even(2 * Math.ceil(front.r + 0.006 * H));
	return { car, shadow, wheel, bounds, front, rear, S };
}

/** Even pixel box [l, t, r, b] around every visible pixel of an image. */
function bounds(img, threshold = 2) {
	let x0 = img.width;
	let x1 = 0;
	let y0 = img.height;
	let y1 = 0;
	for (let y = 0; y < img.height; y++) {
		for (let x = 0; x < img.width; x++) {
			if (img.data[(y * img.width + x) * 4 + 3] <= threshold) continue;
			x0 = Math.min(x0, x);
			x1 = Math.max(x1, x + 1);
			y0 = Math.min(y0, y);
			y1 = Math.max(y1, y + 1);
		}
	}
	return [Math.floor(x0 / 2) * 2, Math.floor(y0 / 2) * 2, Math.min(img.width, Math.ceil(x1 / 2) * 2), Math.min(img.height, Math.ceil(y1 / 2) * 2)];
}

let scenery = null;
const sceneryName = ['station', 'landmark'].find((name) => existsSync(new URL(`layer_${name}.png`, renders)));
if (sceneryName) {
	scenery = await raw(`layer_${sceneryName}.png`);
	if (scenery.width !== first.width || scenery.height !== H) throw new Error(`layer_${sceneryName}.png has another frame size`);
	grade(scenery.data, 0, lookFor(stop).grade);
	const [l, t, r, b] = bounds(scenery);
	manifest.scenery = { ...place([l, t, r, b]), image: await densities(sceneryName, scenery, l, t, r - l, b - t, Math.min(HIDPI_SCALE[sceneryName], Math.floor((2048 / (r - l)) * 100) / 100)) };
	console.log('scenery', l, t, r, b);
}

/** One pose as stage sprites; the wheels roll on their own. */
async function pose(id) {
	const name = (part) => (id === 'R' ? part : `${part}-${id}`);
	const { car, shadow, wheel, bounds, front, rear, S } = await poseParts(id);
	const [l, t, r, b] = bounds;
	return {
		...place(bounds),
		image: await densities(name('car'), car, l, t, r - l, b - t, HIDPI_SCALE.car),
		shadow: await densities(name('shadow'), shadow, l, t, r - l, b - t, HIDPI_SCALE.shadow),
		wheel: {
			radius: front.r / H,
			size: [S, S],
			centres: [rear, front].map((w) => ({ x: (w.x - carColumnPx) / H, y: w.y / H })),
			image: await densities(name('wheel'), wheelCrop(wheel, front.x, front.y, S), 0, 0, S, S, HIDPI_SCALE.wheel),
			blur: await densities(name('wheel-blur'), wheelCrop(wheel, front.x, front.y, S, SPOKE_PERIOD), 0, 0, S, S, null)
		}
	};
}

/** A U-turn: every frame cropped to its own car and its own shadow. */
async function turn(sequence) {
	const frames = [];
	for (let k = 0; k < carFrame.turnFrames; k++) {
		const n = String(k).padStart(2, '0');
		const car = await carPass(`layer_turn_${sequence}_${n}.png`);
		const shadow = await carPass(`layer_turnshadow_${sequence}_${n}.png`, true);
		const carBox = box([car], 0, H * 99, 2);
		const shadowBox = box([shadow]);
		frames.push({
			car: { ...place(carBox), image: await densities(`turn-${sequence}-${n}`, car, carBox[0], carBox[1], carBox[2] - carBox[0], carBox[3] - carBox[1], HIDPI_SCALE.turn) },
			shadow: {
				...place(shadowBox),
				image: await densities(`turnshadow-${sequence}-${n}`, shadow, shadowBox[0], shadowBox[1], shadowBox[2] - shadowBox[0], shadowBox[3] - shadowBox[1], null)
			}
		});
	}
	return frames;
}

const carManifest = carStop === stop ? { poses: { R: await pose('R'), L: await pose('L') } } : null;
const turnManifest = carStop === stop ? { rl: await turn('rl'), lr: await turn('lr') } : null;

/**
 * Tier 0 poster (CLAUDE.md section 5): the parked frame as two images, the first paint for
 * everyone and the whole stage without JS. "back" holds every layer behind the road sign (ridge to
 * road, poles included, and the stop's landmark if it has one), "front" everything in front of it (the parked car, the verge grass, the
 * front plants), so the sign stays live HTML between them. Composited at full size from the same
 * tiles and car passes as the stage, in the stage's order, then cropped around the car column:
 * phones see at most 0.68 frame heights each side; desktops up to 1.63 to the left of the car (the
 * anchor sits at 55%) and 1.33 to the right on 16:9, which a 2048 px wide 1x crop just covers.
 */
const POSTER_CROPS = { phone: [-0.7, 0.7], desktop: [-1.75, 1.4] };

/** Straight-alpha source over destination, in place, src placed with its top left at (dx, dy). */
function over(dst, src, dx, dy) {
	for (let y = 0; y < src.height; y++) {
		const ty = y + dy;
		if (ty < 0 || ty >= dst.height) continue;
		for (let x = 0; x < src.width; x++) {
			const tx = x + dx;
			if (tx < 0 || tx >= dst.width) continue;
			const s = (y * src.width + x) * 4;
			const sa = src.data[s + 3] / 255;
			if (sa === 0) continue;
			const d = (ty * dst.width + tx) * 4;
			const da = dst.data[d + 3] / 255;
			const a = sa + da * (1 - sa);
			for (let k = 0; k < 3; k++) dst.data[d + k] = Math.round((src.data[s + k] * sa + dst.data[d + k] * da * (1 - sa)) / a);
			dst.data[d + 3] = Math.round(a * 255);
		}
	}
}

/** The region [l, t, r, b] of an image, as an image of its own. */
function region(img, [l, t, r, b]) {
	const out = Buffer.alloc((r - l) * (b - t) * 4);
	for (let y = t; y < b; y++) img.data.copy(out, (y - t) * (r - l) * 4, (y * img.width + l) * 4, (y * img.width + r) * 4);
	return { data: out, width: r - l, height: b - t };
}

async function poster() {
	const T = TILE * H;
	const canvas = () => ({ data: Buffer.alloc(T * H * 4), width: T, height: H });
	const back = canvas();
	for (const id of ['ridge', 'hills', 'trees', 'road']) over(back, tiles[LAYERS.indexOf(id)], 0, 0);
	// The stop's landmark is an image too, so it goes into the poster: the first view stays two
	// images. (A place-name sign is text and stays live HTML between the two parts.)
	if (scenery) over(back, scenery, 0, 0);

	// The parked car as the stage shows it: shadow, body, then the front wheel's sprite at both centres.
	const front = canvas();
	const R = await poseParts('R');
	over(front, region(R.shadow, R.bounds), R.bounds[0], R.bounds[1]);
	over(front, region(R.car, R.bounds), R.bounds[0], R.bounds[1]);
	const sprite = wheelCrop(R.wheel, R.front.x, R.front.y, R.S);
	for (const axle of [R.rear, R.front]) over(front, sprite, Math.round(axle.x - R.S / 2), Math.round(axle.y - R.S / 2));
	for (const id of ['grass', 'front']) over(front, tiles[LAYERS.indexOf(id)], 0, 0);

	const result = {};
	for (const [part, img] of [['back', back], ['front', front]]) {
		const [y0, y1] = rows(img);
		result[part] = { top: y0 / H, height: (y1 - y0) / H, y0, y1 };
	}
	for (const [crop, [from, to]] of Object.entries(POSTER_CROPS)) {
		const left = even(carColumnPx + from * H);
		const width = even((to - from) * H);
		const entry = { left: (left - carColumnPx) / H, width: width / H };
		for (const [part, img] of [['back', back], ['front', front]]) {
			const { y0, y1 } = result[part];
			const { x1 } = await densities(`poster-${part}-${crop}`, img, left, y0, width, y1 - y0, null);
			entry[part] = { ...x1, size: [width / 2, (y1 - y0) / 2] };
		}
		result[crop] = entry;
	}
	for (const part of ['back', 'front']) delete result[part].y0, delete result[part].y1;
	return result;
}

manifest.poster = await poster();

const banner = `// Generated by art/scripts/export_stage.mjs from the ${stop} renders. Do not edit by hand.\n`;
writeFileSync(
	manifestFile,
	`${banner}import type { ${carManifest ? 'CarArt, ' : ''}StopArt } from './types';\n\nexport const art: StopArt = ${JSON.stringify(manifest, null, '\t')};\n` +
		(carManifest ? `\nexport const car: CarArt = ${JSON.stringify(carManifest, null, '\t')};\n` : '')
);
if (turnManifest) {
	writeFileSync(
		new URL(`../../src/lib/stage/art/${stop}.turn.ts`, import.meta.url),
		`${banner}import type { TurnArt } from './types';\n\nexport const turn: TurnArt = ${JSON.stringify(turnManifest, null, '\t')};\n`
	);
}
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const total = (test) => kb(written.filter((w) => w.file.endsWith('.avif') && test(w.file)).reduce((n, w) => n + w.bytes, 0));
console.log('files', written.length);
for (const id of ['ridge', 'hills', 'trees', 'poles', 'road', 'grass', 'front', 'station', 'landmark', 'car', 'shadow', 'wheel', 'car-L', 'shadow-L', 'wheel-L', 'turn', 'turnshadow']) {
	const own = (f) => f.split(/_[12]x\./)[0].replace('-blur', '').replace(/-(rl|lr)-\d+$/, '').replace(/-\d+$/, '') === id;
	console.log(
		id.padEnd(6),
		`1x avif ${total((f) => own(f) && !f.includes('blur') && f.includes('_1x.'))},`,
		`2x avif ${total((f) => own(f) && !f.includes('blur') && f.includes('_2x.'))},`,
		`blur avif ${total((f) => own(f) && f.includes('blur'))}`
	);
}
// First paint: the poster. The layers and the parked car follow once it has loaded; the blurred
// copies, pose L and the turn frames after the load event.
for (const crop of Object.keys(POSTER_CROPS)) console.log(`poster ${crop}: avif ${total((f) => f.startsWith('poster-') && f.includes(`-${crop}_`))}`);
const deferred = (f) => f.includes('blur') || f.includes('-L') || f.startsWith('turn') || f.startsWith('poster');
const layered = (d) => (f) => !deferred(f) && f.includes(`_${d}.`);
console.log(`after the poster: 1x avif ${total(layered('1x'))}, 2x avif ${total(layered('2x'))}; after load 1x avif ${total((f) => deferred(f) && !f.startsWith('poster') && f.includes('_1x.'))}`);
