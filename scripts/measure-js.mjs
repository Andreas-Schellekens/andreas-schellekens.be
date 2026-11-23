// Sums the gzip size of the JavaScript a prerendered page loads up front
// (modulepreload links plus the inline bootstrap imports). Usage: node scripts/measure-js.mjs [page]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const page = process.argv[2] ?? 'build/nl.html';
const html = readFileSync(page, 'utf8');
const hrefs = new Set([
	...[...html.matchAll(/<link href="([^"]+\.js)" rel="modulepreload"/g)].map((m) => m[1]),
	...[...html.matchAll(/import\("([^"]+\.js)"\)/g)].map((m) => m[1])
]);

let raw = 0;
let gzip = 0;
for (const href of hrefs) {
	// Addresses are absolute (kit.paths.relative is false): from the build folder, not from the page.
	const file = readFileSync(href.startsWith('/') ? join('build', href) : join(dirname(page), href));
	raw += file.length;
	gzip += gzipSync(file, { level: 9 }).length;
}
const kb = (bytes) => (bytes / 1024).toFixed(1);
console.log(`${page}: ${hrefs.size} files, ${kb(raw)} KB raw, ${kb(gzip)} KB gzip`);
