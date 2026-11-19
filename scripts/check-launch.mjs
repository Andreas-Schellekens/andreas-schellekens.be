// Pre-launch check (CLAUDE.md section 8): fails while any content file still holds a
// `TODO(andreas): ...` placeholder, and lists each one. Usage: node scripts/check-launch.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MARKER = 'TODO(andreas';
const files = readdirSync('content', { recursive: true })
	.filter((file) => file.endsWith('.md'))
	.map((file) => join('content', file).replaceAll('\\', '/'))
	.sort();

const open = [];
for (const file of files) {
	readFileSync(file, 'utf8')
		.split(/\r?\n/)
		.forEach((line, i) => {
			if (line.includes(MARKER)) open.push(`${file}:${i + 1}  ${line.trim()}`);
		});
}

if (open.length > 0) {
	console.error(`${open.length} placeholder(s) left for Andreas:\n${open.join('\n')}`);
	process.exit(1);
}
console.log(`No placeholders left in ${files.length} content files.`);
