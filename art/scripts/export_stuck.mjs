/**
 * The pictures of the 404 page, from the renders of art/scripts/stuck.py: graded like Home and
 * set on Home's sky, one for a wide screen and one for a phone held upright, as
 * static/notfound/stuck-{wide,tall}.{avif,webp}. NotFound.svelte fills the screen with one.
 *
 *     node art/scripts/export_stuck.mjs
 */
import sharp from 'sharp';
import { GRADE, SKY, grade } from './grade.mjs';

// name: the size it is served at, and how far down the picture the sky's gradient reaches its horizon.
const VIEWS = { wide: { size: [1920, 1080], horizon: 0.35 }, tall: { size: [900, 1500], horizon: 0.3 } };

for (const [name, { size, horizon }] of Object.entries(VIEWS)) {
	const { data, info } = await sharp(`art/renders/stuck/stuck_${name}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	grade(data, 0, GRADE);
	const sky = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY.top}"/><stop offset="${horizon}" stop-color="${SKY.horizon}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#s)"/></svg>`
	);
	const picture = await sharp(sky)
		.composite([{ input: data, raw: { width: info.width, height: info.height, channels: 4 } }])
		.png()
		.toBuffer();
	const out = sharp(picture).resize(size[0], size[1]);
	await out.clone().avif({ quality: 50 }).toFile(`static/notfound/stuck-${name}.avif`);
	await out.clone().webp({ quality: 76 }).toFile(`static/notfound/stuck-${name}.webp`);
	console.log(`stuck ${name}: ${size[0]}x${size[1]}`);
}
