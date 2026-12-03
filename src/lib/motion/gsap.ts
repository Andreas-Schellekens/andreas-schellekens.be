import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextType } from 'gsap/SplitText';

export interface Motion {
	gsap: typeof Gsap;
	ScrollTrigger: typeof ScrollTriggerType;
	SplitText: typeof SplitTextType;
}

let loading: Promise<Motion> | undefined;

/** Resolves once the first picture is on screen (the class `loaded`, app.html). */
export function firstView(): Promise<void> {
	return new Promise((resolve) => {
		if (document.documentElement.classList.contains('loaded')) resolve();
		else addEventListener('firstview', () => resolve(), { once: true });
	});
}

/**
 * GSAP with its scroll and text plugins, for motion in the content under the stage. Never part
 * of a page's first load: it is fetched after the first view (a request before the first paint
 * counts against the LCP, PERF.md) and once for the whole visit. What must move at the first
 * paint itself (Home's hero) is CSS for that reason.
 */
export function loadMotion(): Promise<Motion> {
	loading ??= firstView()
		// Text is split into lines as it is laid out: wait for the fonts it is set in.
		.then(() => document.fonts.ready)
		.then(() => Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText')]))
		.then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
			gsap.registerPlugin(ScrollTrigger, SplitText);
			// ScrollTrigger measures where its triggers are once, and again only when the window
			// resizes. The page also changes height without that (a font or a picture arrives, a
			// page's body loads), so measure again whenever it does.
			let frame = 0;
			new ResizeObserver(() => {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => ScrollTrigger.refresh());
			}).observe(document.body);
			return { gsap, ScrollTrigger, SplitText };
		});
	return loading;
}

/**
 * Measures again where every scroll trigger is. For when the page was moved by something
 * ScrollTrigger cannot see: the layout slides the page into place after a page change, and a
 * trigger measured during that slide sits lower than it is (a block at the end of the page then
 * never came in). Does nothing while GSAP is not loaded.
 */
export function remeasure(): void {
	void loading?.then(({ ScrollTrigger }) => ScrollTrigger.refresh());
}

/**
 * Runs `build` inside a GSAP context scoped to `scope` once GSAP is there, and returns the
 * teardown that reverts everything it made (for an `$effect`), and runs the cleanup the builder
 * returned for what GSAP does not track (classes, listeners). `late` tells the builder that the
 * page was already on screen for a while when GSAP arrived: what is in view then stays as it is,
 * rather than vanish and come back.
 */
export function motion(scope: HTMLElement, build: (kit: Motion, scope: HTMLElement, late: boolean) => void | (() => void)): () => void {
	const mounted = performance.now();
	let context: gsap.Context | undefined;
	let dead = false;
	void loadMotion().then((kit) => {
		if (dead) return;
		const late = performance.now() - mounted > 200;
		context = kit.gsap.context(() => build(kit, scope, late), scope);
	});
	return () => {
		dead = true;
		context?.revert();
	};
}
