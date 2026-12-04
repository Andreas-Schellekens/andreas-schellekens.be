<script lang="ts">
	import '../app.css';
	import textFont from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url';
	import displayFont from '@fontsource-variable/syne/files/syne-latin-wght-normal.woff2?url';
	import { fade } from 'svelte/transition';
	import { afterNavigate, beforeNavigate, preloadCode, preloadData } from '$app/navigation';
	import { page } from '$app/state';
	import HomeHero from '#lib/components/HomeHero.svelte';
	import RouteStrip from '#lib/components/RouteStrip.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { preloadBodies, stopMeta } from '#lib/content/pages.ts';
	import { DICTIONARY, otherLocale } from '#lib/i18n.ts';
	import { firstView, motion, remeasure } from '#lib/motion/gsap.ts';
	import { pageMotion } from '#lib/motion/page.ts';
	import PerfHud from '#lib/stage/PerfHud.svelte';
	import Stage from '#lib/stage/Stage.svelte';
	import { stageState } from '#lib/stage/state.svelte.ts';
	import { STOPS, caseFromPath, caseHref, localeFromPath, stopFromPath, stopHref } from '#lib/stops.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const stop = $derived(stopFromPath(page.url.pathname));
	const locale = $derived(localeFromPath(page.url.pathname) ?? 'nl');
	const words = $derived(DICTIONARY[locale]);
	// A case page belongs to Projecten (the car stays parked); its language switch leads to the same case.
	const caseSlug = $derived(caseFromPath(page.url.pathname));
	const switchHref = $derived(caseSlug ? caseHref(otherLocale(locale), caseSlug) : undefined);

	// The server sets <html lang> per page (hooks.server.ts); a client-side switch of language updates it here.
	$effect(() => {
		document.documentElement.lang = words.lang;
	});

	/**
	 * Ahead of a click, so that a click changes the page at once (hard UX rule 1): the code of the
	 * four stops, the bodies of the stop pages in this language (pages.ts), and what Projecten's
	 * load needs (the project list in this language). None of it is part of a page's first load.
	 *
	 * When: once the first picture is on screen (the event `firstview`, app.html). Whatever is
	 * requested before the first paint counts against the LCP in Lighthouse: asked for while the
	 * page hydrated (`data-sveltekit-preload-code="eager"` on the navigation) or at the load event,
	 * this cost 0.14 to 0.15 s (PERF.md, 2026-11-22). A click before it has arrived still finds the
	 * code on the way: SvelteKit fetches a link's code when it is hovered or touched. Not on save-data.
	 */
	$effect(() => {
		const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
		if (saveData) return;
		const preload = () => {
			// The type wants a route pattern; a real path is what the function takes at run time.
			type CodePath = Parameters<typeof preloadCode>[0];
			for (const id of STOPS) void preloadCode(stopHref(locale, id) as CodePath).catch(() => {});
			preloadBodies(locale);
			void preloadData(stopHref(locale, 'projects')).catch(() => {});
		};
		if (document.documentElement.classList.contains('loaded')) preload();
		else addEventListener('firstview', preload, { once: true });
		return () => removeEventListener('firstview', preload);
	});

	/**
	 * Motion in the content (motion/page.ts), set up again for every page and undone with motion
	 * off. Only here: a page's own code importing it would split it off as one more script file
	 * ahead of the first paint (PERF.md, 2026-11-28).
	 */
	let main = $state<HTMLElement>();

	$effect(() => {
		void page.url.pathname;
		if (!stageState.motion || !main) return;
		return motion(main, pageMotion);
	});

	/**
	 * The scene that answers a click, and a few hidden things (play/index.ts): fetched after the
	 * first view like GSAP, only with motion on, and never part of a page's first load.
	 */
	$effect(() => {
		if (!stageState.motion) return;
		let stop: (() => void) | undefined;
		let dead = false;
		void firstView()
			.then(() => import('#lib/play/index.ts'))
			.then(({ play }) => {
				// Read at every click: the language and the page change under it.
				if (!dead) stop = play(() => ({ locale, asides: (page.data.content as { asides?: string[] } | undefined)?.asides ?? [] }));
			});
		return () => {
			dead = true;
			stop?.();
		};
	});

	/**
	 * Home shows the hero above the stage, the other stops do not, so the stage and everything
	 * under it move by the hero's height between Home and another stop. The layout changes at
	 * once with the content; this animates only the visual move, with a transform (FLIP).
	 */
	let below = $state<HTMLElement>();
	let topBefore: number | null = null;
	const MOVE = { duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' };

	beforeNavigate(({ to, willUnload }) => {
		topBefore = !willUnload && to && below ? below.getBoundingClientRect().top : null;
	});

	afterNavigate(({ type }) => {
		if (type === 'enter') return;
		document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
		if (topBefore === null || !below) return;
		const delta = topBefore - below.getBoundingClientRect().top;
		topBefore = null;
		if (!stageState.motion || Math.abs(delta) < 1 || Math.abs(delta) > innerHeight) return;
		// The scroll triggers of the new page were measured mid-slide: measure again once it stands still.
		void below
			.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], MOVE)
			.finished.then(remeasure, () => {});
	});
</script>

<svelte:head>
	<link rel="preload" as="font" type="font/woff2" href={textFont} crossorigin="anonymous" />
	<link rel="preload" as="font" type="font/woff2" href={displayFont} crossorigin="anonymous" />
</svelte:head>

{#if stop}
	<a
		href="#inhoud"
		class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
	>
		{words.skipLink}
	</a>
	<SiteHeader {locale} current={stop} {switchHref} />
	<RouteStrip {locale} current={stop} />
{/if}

<main bind:this={main} id="inhoud">
	{#if stop === 'home'}
		<HomeHero {locale} copy={stopMeta(locale, 'home')} />
	{/if}
	<div bind:this={below}>
		{#if stop}
			<!-- The frame's top 14% is clear sky; it tucks under the header or the hero. -->
			<div class="-mt-[calc(0.14*var(--stage-h))]">
				<Stage {locale} />
			</div>
		{/if}
		<!-- The page under the stage takes the light of its stop (app.css, "the light of the stop"). -->
		{#key page.url.pathname}
			<div in:fade={{ duration: 150 }} class="light" data-light={stop}>
				<div class="mx-auto max-w-[1440px] px-5 pt-6 pb-24 md:px-12 md:pt-10">
					{@render children()}
				</div>
			</div>
		{/key}
	</div>
</main>

<SiteFooter {locale} strip={Boolean(stop)} />

{#if stageState.variants?.perf}
	<PerfHud preset={stageState.variants.preset} mode={stageState.variants.mode} />
{/if}
