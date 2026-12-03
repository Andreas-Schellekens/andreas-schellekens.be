/**
 * Packs the turntable frames of the glovebox's game controller (art/scripts/controller.py) into
 * one sheet, 6 columns by 4 rows, for static/about/controller.{avif,webp}. Offroad.svelte shows
 * one cell of it; motion/dash.ts moves to another cell while the visitor turns the thing.
 *
 *     node art/scripts/export_controller.mjs
 */
import sharp from 'sharp';

const FRAMES = 24;
const COLUMNS = 6;
const [WIDTH, HEIGHT] = [320, 240];

const cells = Array.from({ length: FRAMES }, (_, frame) => ({
	input: `art/renders/controller/f_${String(frame).padStart(2, '0')}.png`,
	left: (frame % COLUMNS) * WIDTH,
	top: Math.floor(frame / COLUMNS) * HEIGHT
}));
const sheet = await sharp({ create: { width: COLUMNS * WIDTH, height: (FRAMES / COLUMNS) * HEIGHT, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
	.composite(cells)
	.png()
	.toBuffer();
await sharp(sheet).avif({ quality: 55 }).toFile('static/about/controller.avif');
await sharp(sheet).webp({ quality: 78 }).toFile('static/about/controller.webp');
console.log(`controller sheet: ${COLUMNS * WIDTH}x${(FRAMES / COLUMNS) * HEIGHT}, ${FRAMES} frames of ${WIDTH}x${HEIGHT}`);
