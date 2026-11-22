import { marked } from 'marked';
import * as v from 'valibot';
import type { Plugin } from 'vite';
import { parse } from 'yaml';
import { AboutPage, CARD_FIELDS, CasePage, ContactPage, HomePage, META_FIELDS, ShortProject, StopPage } from './schema.ts';

/** `content/<locale>/<page>.md`, `content/<locale>/cases/<slug>.md` or `content/<locale>/projects/<slug>.md`, with forward slashes. */
const CONTENT_FILE = /\/content\/[a-z]{2}\/(?:(cases|projects)\/)?([a-z0-9-]+)\.md$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * Compiles one content file to a module that exports its frontmatter and its body as HTML.
 * Throws with the file and the failing fields when the frontmatter does not match its schema.
 * With `card`, a case compiles to the fields Projecten lists (schema.ts, CARD_FIELDS); a short
 * project has no body. With `meta`, a stop page compiles to its frontmatter without the body.
 */
export function compileContent(source: string, file: string, card = false, meta = false): Record<string, unknown> {
	const [, folder, page] = CONTENT_FILE.exec(file) ?? [];
	const frontmatter = FRONTMATTER.exec(source);
	if (!page || !frontmatter) throw new Error(`${file}: expected content/<locale>/<page>.md starting with --- frontmatter ---`);
	const PAGES: Record<string, v.GenericSchema> = { home: HomePage, about: AboutPage, contact: ContactPage };
	const schema = folder === 'cases' ? CasePage : folder === 'projects' ? ShortProject : (PAGES[page] ?? StopPage);
	const result = v.safeParse(schema, parse(frontmatter[1]) ?? {});
	if (!result.success) throw new Error(`${file}: frontmatter does not match the schema\n${v.summarize(result.issues)}`);
	if (folder && (result.output as { slug: string }).slug !== page) {
		throw new Error(`${file}: slug "${(result.output as { slug: string }).slug}" must equal the file name "${page}"`);
	}
	const output = result.output as Record<string, unknown>;
	if (folder === 'projects') return output;
	if (folder === 'cases' && card) return Object.fromEntries(CARD_FIELDS.map((field) => [field, output[field]]));
	if (!folder && meta) return Object.fromEntries(META_FIELDS.filter((field) => field in output).map((field) => [field, output[field]]));
	const html = marked(source.slice(frontmatter[0].length), { async: false });
	return { ...output, html };
}

/**
 * Vite plugin: content files become plain JS objects at build time (and in dev). The Markdown and
 * YAML parsers and the schemas never reach the browser, and a bad file fails the build.
 */
export function markdownContent(): Plugin {
	return {
		name: 'markdown-content',
		transform(source, id) {
			const [path, query = ''] = id.split('?');
			const file = path.replaceAll('\\', '/');
			if (!CONTENT_FILE.test(file)) return;
			try {
				const flags = query.split('&');
				return { code: `export default ${JSON.stringify(compileContent(source, file, flags.includes('card'), flags.includes('meta')))};`, map: null };
			} catch (error) {
				this.error(error instanceof Error ? error.message : String(error));
			}
		}
	};
}
