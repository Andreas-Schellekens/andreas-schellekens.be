import * as v from 'valibot';
import { PROJECT_KINDS } from './kinds.ts';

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

/** A picture under `static/`: an AVIF, with a WebP of the same name beside it as the fallback. */
export const CaseCover = v.strictObject({
	src: v.pipe(text, v.endsWith('.avif')),
	alt: text,
	width: v.pipe(v.number(), v.integer(), v.minValue(1)),
	height: v.pipe(v.number(), v.integer(), v.minValue(1))
});

/**
 * Home adds the hero above the landscape (presentation C): two calls to action; and, under the landscape, what he built (HomeWork.svelte)
 * and how he works as a few steps (HowIWork.svelte).
 */
export const HomePage = v.strictObject({
	...StopPage.entries,
	primary: text,
	secondary: text,
	/** What he built, right under the landscape (HomeWork.svelte), in the order of the row. `href` is a page of this site or an https address. */
	work: v.strictObject({
		title: text,
		all: v.strictObject({ label: text, href: v.pipe(text, v.startsWith('/')) }),
		items: v.pipe(v.array(v.strictObject({ title: text, text, href: v.pipe(text, v.regex(/^(https:\/\/|\/)\S+$/)), picture: CaseCover })), v.minLength(1), v.maxLength(3))
	}),
	steps: v.strictObject({
		title: text,
		intro: text,
		items: v.pipe(v.array(v.strictObject({ title: text, text })), v.minLength(1))
	})
});

/**
 * A thing rendered from every side, to turn under the pointer: one picture holding `frames` cells
 * of `width` by `height`, `columns` to a row (art/scripts/export_controller.mjs).
 */
export const TurnSheet = v.strictObject({
	src: v.pipe(text, v.endsWith('.avif')),
	alt: text,
	width: v.pipe(v.number(), v.integer(), v.minValue(1)),
	height: v.pipe(v.number(), v.integer(), v.minValue(1)),
	frames: v.pipe(v.number(), v.integer(), v.minValue(2)),
	columns: v.pipe(v.number(), v.integer(), v.minValue(1))
});

/** A till receipt in the glovebox: a shop, what was bought and what it came to. Amounts are written as on the slip. */
export const Receipt = v.strictObject({
	shop: text,
	lines: v.pipe(v.array(v.strictObject({ label: text, amount: text })), v.minLength(1), v.maxLength(6)),
	total: v.strictObject({ label: text, amount: text })
});

/** The things that can lie in the glovebox of "Onderweg" (Offroad.svelte draws them). */
export const GLOVEBOX_OBJECTS = ['controller', 'cards', 'memory'] as const;

/** Over mij: the journey as stops on a road, why, the ambitions and the skills (AboutSections.svelte). */
export const AboutPage = v.strictObject({
	...StopPage.entries,
	journey: v.strictObject({
		title: text,
		/** In the order of the road: earliest first. */
		stops: v.pipe(v.array(v.strictObject({ period: text, title: text, text })), v.minLength(1))
	}),
	why: v.strictObject({ title: text, text }),
	/** Short lines for the speech bubble at the office in the scene (play/scene.ts): a wink, nothing a visitor needs. */
	asides: v.optional(v.array(text)),
	/**
	 * "Onderweg": Andreas outside his work (Offroad.svelte). Optional as a whole and per part: what
	 * he has not supplied does not show.
	 */
	offroad: v.optional(
		v.strictObject({
			title: text,
			intro: v.optional(text),
			photo: v.optional(CaseCover),
			/**
			 * Hobbies and games: a title and one sentence each. How an item lies in the glovebox:
			 * with a `receipt`, as a till slip; with a `fan`, as a hand of up to three cards; with a `turn`, as a thing the
			 * visitor can turn round; with a `cutout` (a picture with a transparent
			 * background), as that thing itself; with a `photo`, as a polaroid; with an `object`, as that
			 * thing drawn; with none of these, as a note.
			 */
			glovebox: v.optional(
				v.strictObject({
					title: text,
					items: v.pipe(
						v.array(
							v.strictObject({
								title: text,
								text,
								object: v.optional(v.picklist(GLOVEBOX_OBJECTS)),
								photo: v.optional(CaseCover),
								cutout: v.optional(CaseCover),
								turn: v.optional(TurnSheet),
								fan: v.optional(v.pipe(v.array(CaseCover), v.minLength(1), v.maxLength(3))),
								receipt: v.optional(Receipt)
							})
						),
						v.minLength(1)
					)
				})
			),
			/** What he listens to: at most six presets, like the keys of a car radio. */
			radio: v.optional(
				v.strictObject({
					title: text,
					presets: v.pipe(v.array(v.strictObject({ title: text, artist: v.optional(text) })), v.minLength(1), v.maxLength(6))
				})
			)
		})
	),
	ambitions: v.strictObject({ title: text, items: v.pipe(v.array(text), v.minLength(1)) }),
	skills: v.strictObject({
		title: text,
		intro: text,
		groups: v.pipe(v.array(v.strictObject({ title: text, items: v.pipe(v.array(text), v.minLength(1)) })), v.minLength(1))
	})
});

/** The icons a contact link can show (ContactLinks.svelte draws them). */
export const CONTACT_ICONS = ['mail', 'linkedin', 'github'] as const;

/** Contact: a line of text and the ways to reach Andreas (ContactLinks.svelte). */
export const ContactPage = v.strictObject({
	...StopPage.entries,
	note: text,
	links: v.pipe(
		v.array(v.strictObject({ icon: v.picklist(CONTACT_ICONS), label: text, value: text, href: v.pipe(text, v.regex(/^(https:\/\/|mailto:)\S+$/)) })),
		v.minLength(1)
	)
});

/**
 * What every page's code carries of a stop page (the `?meta` build of a content file, pages.ts):
 * the heading, the lead and the hero's lines. The rest loads with the page itself.
 */
export const META_FIELDS = ['title', 'description', 'lead', 'primary', 'secondary'] as const;

/** A stop page as the app sees it: the frontmatter plus the body as HTML. */
export type StopContent = v.InferOutput<typeof StopPage> & { html: string };
export type HomeContent = v.InferOutput<typeof HomePage> & { html: string };
export type AboutContent = v.InferOutput<typeof AboutPage> & { html: string };
export type ContactContent = v.InferOutput<typeof ContactPage> & { html: string };
export interface StopContents {
	home: HomeContent;
	about: AboutContent;
	projects: StopContent;
	contact: ContactContent;
}
export type StopMeta = Pick<StopContent, 'title' | 'description' | 'lead'>;
export type HomeMeta = Pick<HomeContent, (typeof META_FIELDS)[number]>;

/**
 * A case: `content/<locale>/cases/<slug>.md`, one file per language with the same slug (the slug
 * is the file name and must match the `slug` field). The body, if any, is a free-form story
 * shown under the approach.
 *
 * Never invented: data Andreas has not given stays a `TODO(andreas): ...` placeholder, which is
 * valid text here and fails `npm run check:launch`. Fields that take a number or a fixed word
 * also accept such a placeholder, so a case can exist before every fact is known.
 *
 * Optionality: everything is required, except that `metrics`, `links` and `media` may be empty
 * arrays (not every project has a measured number, a public link or a screenshot yet; the
 * template then leaves that block out). `tech` needs at least one entry: no card without tech.
 * A metric always needs its source.
 */
const placeholder = v.pipe(text, v.startsWith('TODO(andreas)'));
const orPlaceholder = <const T extends v.GenericSchema<string | number>>(schema: T) => v.union([schema, placeholder]);

export const CASE_STATUSES = ['live', 'in-progress', 'archived'] as const;
// The kinds of project live in kinds.ts: the app needs that list at run time, and a value imported
// from this file would pull valibot into the browser.

export const CaseMetric = v.strictObject({
	/** What was measured. */
	label: text,
	/** The number as it is shown, with its unit. */
	value: text,
	/** Where the number comes from (a tool, a date, a page): a figure without a source does not ship. */
	source: text
});

export const CaseLink = v.strictObject({
	label: text,
	href: v.pipe(text, v.url(), v.startsWith('https://'))
});

export const CaseMedia = v.strictObject({
	/** Path under `static/`, for example `/cases/topobinder/overview.avif`. */
	src: text,
	alt: text,
	/** Pixel size of the file, so the page reserves its box and nothing shifts (CLAUDE.md section 9). */
	width: v.pipe(v.number(), v.integer(), v.minValue(1)),
	height: v.pipe(v.number(), v.integer(), v.minValue(1)),
	caption: v.optional(text)
});

/**
 * A demo to play with at the top of a case (CaseDemo.svelte): a page of its own under `static/`,
 * shown in a frame so its styles and scripts stay apart from the site's. The case's cover stands in
 * for it on a small screen, on a touch screen, without JS and with motion off, and links to it.
 */
export const CaseDemo = v.strictObject({
	src: v.pipe(text, v.startsWith('/'), v.endsWith('.html')),
	/** Names the frame for a screen reader. */
	title: text,
	/** The link under the cover. */
	open: text
});

/**
 * A long screenshot of a project's site for the screen on Projecten (Showcase.svelte): an AVIF under
 * `static/`, as wide as the screen and as long as the page, which scrolls past in it.
 */
export const ProjectScreen = CaseCover;

export const CasePage = v.strictObject({
	title: text,
	/** Same in every language, equal to the file name. */
	slug: v.pipe(v.string(), v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
	year: orPlaceholder(v.pipe(v.number(), v.integer(), v.minValue(2000), v.maxValue(2100))),
	status: orPlaceholder(v.picklist(CASE_STATUSES)),
	kind: v.picklist(PROJECT_KINDS),
	/** What Andreas did himself. */
	role: text,
	/** One sentence: what it is. Doubles as the meta description. */
	summary: v.pipe(text, v.maxLength(160)),
	problem: text,
	approach: text,
	tech: v.pipe(v.array(text), v.minLength(1)),
	/** What came out of it, in words. Numbers go in `metrics`. */
	result: text,
	metrics: v.array(CaseMetric),
	links: v.array(CaseLink),
	/**
	 * A picture of the work for its card on Projecten and the top of its page (Andreas, 2026-11-22):
	 * an AVIF under `static/`, with a WebP of the same name beside it as the fallback.
	 */
	cover: v.optional(CaseCover),
	/** With one, the project is a tab of the screen on Projecten. */
	screen: v.optional(ProjectScreen),
	/** In place of the cover at the top of the page. Needs a cover. */
	demo: v.optional(CaseDemo),
	media: v.array(CaseMedia),
	/** Featured cases are listed first on Projecten. */
	featured: v.boolean(),
	/** Ascending within featured and within the rest. The same in both languages. */
	order: v.pipe(v.number(), v.integer())
});

export type CaseContent = v.InferOutput<typeof CasePage> & { html: string };

/**
 * What Projecten shows of a case. Only these fields are bundled with the pages (the `?card` query
 * in markdown.ts); the rest of a case loads with its own page, so the list can grow.
 */
export const CARD_FIELDS = ['title', 'slug', 'year', 'status', 'kind', 'role', 'summary', 'tech', 'result', 'cover', 'screen', 'featured', 'order'] as const;
export type CaseCardContent = Pick<CaseContent, (typeof CARD_FIELDS)[number]>;

/**
 * A short project: `content/<locale>/projects/<slug>.md`, frontmatter only. For work that earns a
 * line on Projecten but not a case page (most school work): what it is, what Andreas did, with
 * what, and optionally where to see it. One file per language, same slug, like a case.
 */
export const ShortProject = v.strictObject({
	title: text,
	slug: v.pipe(v.string(), v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
	year: orPlaceholder(v.pipe(v.number(), v.integer(), v.minValue(2000), v.maxValue(2100))),
	kind: v.picklist(PROJECT_KINDS),
	role: text,
	summary: v.pipe(text, v.maxLength(160)),
	tech: v.pipe(v.array(text), v.minLength(1)),
	/** Where to see it, if anywhere. */
	link: v.optional(v.pipe(text, v.url(), v.startsWith('https://'))),
	/** With one, the project is a tab of the screen on Projecten. */
	screen: v.optional(ProjectScreen),
	/** Ascending within its kind. The same in both languages. */
	order: v.pipe(v.number(), v.integer())
});
export type ShortContent = v.InferOutput<typeof ShortProject>;
