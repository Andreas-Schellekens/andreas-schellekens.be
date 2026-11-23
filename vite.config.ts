import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { markdownContent } from './src/lib/content/markdown.ts';

export default defineConfig({
	plugins: [
		markdownContent(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			// Absolute addresses for scripts and styles. /404.html is served for unknown addresses at
			// any depth (/nl/x, /a/b/c): with relative ones it would look for its code beside them.
			paths: { relative: false }
		})
	],
	// Fewer script files in the first load. Left alone, the bundler makes a chunk for every set of
	// pages that share a module: 21 files for 65 KB, most of them under 1 KB, and every file is a
	// request ahead of the first view (PERF.md, 2026-11-21). Modules that three or more entries
	// share now go into one chunk; what only two share (a route and its sub-route) and what is
	// imported on demand stays apart, so no page loads another page's code.
	// The first group is SvelteKit's own (kit/src/exports/vite/build/index.js): setting `groups`
	// here replaces its list, and it keeps the manifest in a file with a stable name.
	environments: {
		client: {
			build: {
				rolldownOptions: {
					output: {
						codeSplitting: {
							groups: [
								{ name: 'sveltekit-manifest', test: '<sveltekit:generated>/app-manifest.js' },
								{ name: 'common', minShareCount: 3 }
							]
						}
					}
				}
			}
		}
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
