import * as v from 'valibot';

/**
 * Frontmatter schemas for the content files. They run at build time only (markdown.ts, a Vite
 * plugin); the app imports their types, never the schemas, so valibot stays out of the browser.
 * Strict objects: an unknown key fails too, so a misspelt field cannot slip through as missing.
 */

/** Required text: trimmed, not empty. Unwritten copy is a `TODO(andreas): ...` placeholder, never empty. */
const text = v.pipe(v.string(), v.trim(), v.nonEmpty());

/** A stop page: `content/<locale>/<stop>.md`. */
export const StopPage = v.strictObject({
	/** Page heading, and the document title before " · Andreas Schellekens". */
	title: text,
	/** Meta description for search results and shared links. */
	description: v.pipe(text, v.maxLength(160)),
	/** The sentence under the heading. */
	lead: text
});

/** Home adds the hero above the landscape (presentation C): a line above the heading and two calls to action. */
export const HomePage = v.strictObject({
	...StopPage.entries,
	eyebrow: text,
	primary: text,
	secondary: text
});

/** A stop page as the app sees it: the frontmatter plus the body as HTML. */
export type StopContent = v.InferOutput<typeof StopPage> & { html: string };
export type HomeContent = v.InferOutput<typeof HomePage> & { html: string };
