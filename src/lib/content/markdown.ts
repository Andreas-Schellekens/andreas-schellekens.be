import { marked } from 'marked';
import * as v from 'valibot';
import type { Plugin } from 'vite';
import { parse } from 'yaml';
import { HomePage, StopPage } from './schema.ts';

/** `content/<locale>/<page>.md`, with forward slashes. */
const CONTENT_FILE = /\/content\/[a-z]{2}\/([a-z-]+)\.md$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * Compiles one content file to a module that exports its frontmatter and its body as HTML.
 * Throws with the file and the failing fields when the frontmatter does not match its schema.
 */
export function compileContent(source: string, file: string): { [key: string]: string } {
	const [, page] = CONTENT_FILE.exec(file) ?? [];
	const frontmatter = FRONTMATTER.exec(source);
	if (!page || !frontmatter) throw new Error(`${file}: expected content/<locale>/<page>.md starting with --- frontmatter ---`);
	const result = v.safeParse(page === 'home' ? HomePage : StopPage, parse(frontmatter[1]) ?? {});
	if (!result.success) throw new Error(`${file}: frontmatter does not match the schema\n${v.summarize(result.issues)}`);
	const html = marked(source.slice(frontmatter[0].length), { async: false });
	return { ...result.output, html };
}

/**
 * Vite plugin: content files become plain JS objects at build time (and in dev). The Markdown and
 * YAML parsers and the schemas never reach the browser, and a bad file fails the build.
 */
export function markdownContent(): Plugin {
	return {
		name: 'markdown-content',
		transform(source, id) {
			const file = id.split('?')[0].replaceAll('\\', '/');
			if (!CONTENT_FILE.test(file)) return;
			try {
				return { code: `export default ${JSON.stringify(compileContent(source, file))};`, map: null };
			} catch (error) {
				this.error(error instanceof Error ? error.message : String(error));
			}
		}
	};
}
