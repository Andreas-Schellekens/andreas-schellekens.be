// Turn a stop's graded layers into stage images: seamless tiles, sliced, two densities,
// AVIF and WebP, plus a typed manifest the stage reads.
// Usage: node art/scripts/export_stage.mjs [stop]   (run composite.mjs first)
//
// In:  art/renders/<stop>/graded_<layer>.png, graded_car.png, frame.json
// Out: static/stage/<stop>/*.avif|webp (content-hashed names) and src/lib/stage/art/<stop>.ts
//
// Tiling: the frame is TILE + overlap frame heights wide. The tile keeps columns [0, TILE)
// and replaces the first `overlap` columns by a blend of the image there and the image one
// tile further right, cut along the vertical path where the two differ least (minimum
// error boundary cut), with a short feather. Column TILE then continues into column 0.
// Slicing: each tile is cut into TILE slices one frame height wide (2048 px rule, CLAUDE.md
// section 6) and cropped vertically to the layer's opaque rows.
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
const LAYERS = ['ridge', 'hills', 'trees', 'road', 'front'];
// High-density copies can take harder compression: each artefact is half as big on screen.
const AVIF = { x1: { quality: 50, effort: 6, chromaSubsampling: '4:2:0' }, x2: { quality: 32, effort: 6, chromaSubsampling: '4:2:0' } };
const WEBP = { x1: { quality: 76, alphaQuality: 85, effort: 5 }, x2: { quality: 66, alphaQuality: 80, effort: 5 } };
// Scale of the high-density copy relative to the render (null: the 1x copy serves every screen).
// Far layers are soft with haze, so extra pixels buy nothing (PERF.md, M2 image weight).
const HIDPI_SCALE = { ridge: null, hills: null, trees: 0.75, road: 1, front: 1, car: 1 };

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
	const slices = [];
	for (let i = 0; i < TILE; i++) slices.push(await densities(`${id}-${i}`, t, i * H, y0, H, y1 - y0, HIDPI_SCALE[id]));
	manifest.layers.push({ id, top: y0 / H, height: (y1 - y0) / H, size: [H, y1 - y0], slices });
	console.log(id, 'rows', y0, y1, `(opaque to ${opaqueEnd})`);
}

// Car: the opaque box around the frame centre (the pass also holds faint catcher shading elsewhere).
const car = await raw('graded_car.png');
const cx0 = Math.round(car.width / 2 - 0.4 * H);
const cx1 = Math.round(car.width / 2 + 0.4 * H);
let bx0 = cx1;
let bx1 = cx0;
let by0 = H;
let by1 = 0;
for (let y = Math.round(0.5 * H); y < H; y++) {
	for (let x = cx0; x < cx1; x++) {
		if (car.data[(y * car.width + x) * 4 + 3] > 24) {
			bx0 = Math.min(bx0, x);
			bx1 = Math.max(bx1, x + 1);
			by0 = Math.min(by0, y);
			by1 = Math.max(by1, y + 1);
		}
	}
}
const pad = Math.round(0.01 * H);
const even = (v) => Math.round(v / 2) * 2;
const [l, t, r, b] = [even(bx0 - pad), even(by0 - pad), even(bx1 + pad), Math.min(H, even(by1 + pad))];
manifest.car = {
	left: l / H - manifest.carColumn,
	top: t / H,
	width: (r - l) / H,
	height: (b - t) / H,
	size: [r - l, b - t],
	image: await densities('car', car, l, t, r - l, b - t, HIDPI_SCALE.car)
};

const banner = `// Generated by art/scripts/export_stage.mjs from the ${stop} renders. Do not edit by hand.\n`;
writeFileSync(
	manifestFile,
	`${banner}import type { StopArt } from './types';\n\nexport const art: StopArt = ${JSON.stringify(manifest, null, '\t')};\n`
);
const sum = (re) => written.filter((w) => re.test(w.file)).reduce((s, w) => s + w.bytes, 0);
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log('files', written.length);
for (const id of [...LAYERS, 'car']) {
	const size = (d) => kb(written.filter((w) => w.file.startsWith(id) && w.file.includes(`@${d}.`) && w.file.endsWith('.avif')).reduce((n, w) => n + w.bytes, 0));
	console.log(id.padEnd(6), `1x avif ${size('1x')}, 2x avif ${size('2x')}`);
}
for (const d of ['1x', '2x']) {
	for (const fmt of ['avif', 'webp']) {
		console.log(`${d} ${fmt}: layers ${kb(sum(new RegExp(`^(?!car).*@${d}\\..*\\.${fmt}$`)))}, car ${kb(sum(new RegExp(`^car@${d}\\..*\\.${fmt}$`)))}`);
	}
}
