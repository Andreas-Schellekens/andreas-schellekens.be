/**
 * The frames of the screen on Projecten (Showcase.svelte), each with a hole where its picture is:
 * - the rendered monitor (art/scripts/monitor.py) as static/projects/monitor.{avif,webp};
 * - Andreas's own desk (his photo, art/assets/desk/desk.webp) with the picture of his monitor cut
 *   out, as art/renders/monitor/desk.{avif,webp}: the variant Andreas did not choose
 *   (docs/VARIANTS.md), kept so it can be built again.
 * Prints where the hole lies in each, in percent, for FRAMES in Showcase.svelte.
 *
 *     node art/scripts/export_monitor.mjs
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const percent = (box) => Object.fromEntries(Object.entries(box).map(([key, value]) => [key, Math.round(value * 10000) / 100]));

// The render: cut to the monitor and its shadow, the empty margin goes.
{
	const { size, screen } = JSON.parse(readFileSync('art/renders/monitor/screen.json', 'utf8'));
	const cut = { left: Math.round(size[0] * 0.1), top: Math.round(size[1] * 0.08), width: Math.round(size[0] * 0.8), height: Math.round(size[1] * 0.86) };
	// The desk under the monitor catches its shadow up to the edge of the render: it fades out round
	// the foot, so the picture has no edge on the page.
	const [w, h] = [1600, Math.round((1600 * cut.height) / cut.width)];
	const fade = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g"><stop offset="0.5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` +
			`<rect width="${w}" height="${h * 0.66}" fill="#fff"/><rect x="${w * 0.42}" width="${w * 0.16}" height="${h * 0.76}" fill="#fff"/><ellipse cx="${w / 2}" cy="${h * 0.82}" rx="${w * 0.46}" ry="${h * 0.18}" fill="url(#g)"/></svg>`
	);
	const cutOut = await sharp('art/renders/monitor/monitor.png').extract(cut).resize(w, h).png().toBuffer();
	const out = sharp(await sharp(cutOut).composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer());
	await out.clone().avif({ quality: 55 }).toFile('static/projects/monitor.avif');
	await out.clone().webp({ quality: 80 }).toFile('static/projects/monitor.webp');
	const box = {
		left: (screen.left * size[0] - cut.left) / cut.width,
		top: (screen.top * size[1] - cut.top) / cut.height,
		width: ((screen.right - screen.left) * size[0]) / cut.width,
		height: ((screen.bottom - screen.top) * size[1]) / cut.height
	};
	console.log('monitor', 1600, Math.round((1600 * cut.height) / cut.width), JSON.stringify(percent(box)));
}

// The desk: the lit picture of the monitor in the photo, as a shape with its bowed edges (read off the photo, in its pixels).
{
	const [width, height] = [1536, 864];
	const hole = `M218 284 Q570 296 928 293 L924 583 Q560 600 207 589 Z`;
	const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path fill-rule="evenodd" d="M0 0H${width}V${height}H0Z ${hole}" fill="#fff"/></svg>`);
	const photo = await sharp('art/assets/desk/desk.webp').ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
	await sharp(photo).avif({ quality: 60 }).toFile('art/renders/monitor/desk.avif');
	await sharp(photo).webp({ quality: 82 }).toFile('art/renders/monitor/desk.webp');
	console.log('desk', width, height, JSON.stringify(percent({ left: 205 / width, top: 282 / height, width: (930 - 205) / width, height: (598 - 282) / height })));
}
