// Fails when a component holds a loose value: every colour, size and breakpoint is a token in
// the @theme block of src/app.css (AGENTS.md). Checks the markup and the <style> block of every
// Svelte file; a <script> block may compute pixels at run time and is left alone.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = (dir) =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		return entry.isDirectory() ? files(path) : path.endsWith('.svelte') ? [path] : [];
	});

const RULES = [
	[/(?<![\w.-])-?\d*\.?\d+(?:px|rem)\b/, 'a length in px or rem'],
	[/#[0-9a-fA-F]{3,8}\b/, 'a hex colour'],
	[/\b(?:oklch|oklab|rgb|rgba|hsl)\(/, 'a literal colour'],
	[/\bden-\d{2,3}\b|\bember\b|(?:text|bg|border|fill|stroke|ring|outline|shadow)-white\b|--color-white\b/, 'a palette step instead of a role'],
];

// Blank out what is not checked, keeping the line numbers.
const blank = (text) => text.replace(/[^\n]/g, '');
const strip = (source) =>
	source
		.replace(/<script[\s\S]*?<\/script>/g, blank)
		.replace(/\/\*[\s\S]*?\*\//g, blank)
		.replace(/<!--[\s\S]*?-->/g, blank);

let found = 0;
for (const file of files(process.argv[2] ?? 'src')) {
	strip(readFileSync(file, 'utf8'))
		.split('\n')
		.forEach((line, index) => {
			for (const [pattern, what] of RULES) {
				const match = line.match(pattern);
				if (match) {
					found += 1;
					console.log(`${file}:${index + 1}  ${what}: ${match[0]}`);
				}
			}
		});
}

if (found) {
	console.error(`\n${found} loose value${found === 1 ? '' : 's'}. Use a token from @theme in src/app.css, or add one there.`);
	process.exit(1);
}
console.log('No loose values: every component uses the tokens of @theme.');
