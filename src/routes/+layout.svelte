<script lang="ts">
	import '../app.css';
	import textFont from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url';
	import displayFont from '@fontsource-variable/syne/files/syne-latin-wght-normal.woff2?url';
	import { fade } from 'svelte/transition';
	import { afterNavigate, beforeNavigate, preloadCode, preloadData } from '$app/navigation';
	import { page } from '$app/state';
	import HomeHero from '#lib/components/HomeHero.svelte';
	import RouteStrip from '#lib/components/RouteStrip.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { preloadBodies, stopMeta } from '#lib/content/pages.ts';
	import { DICTIONARY, otherLocale } from '#lib/i18n.ts';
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
	 * Ahead of a click: the bodies of the stop pages in this language (pages.ts), and Projecten's code.
	 * Projecten has a chunk of its own (the project list). It is fetched a few seconds after the
	 * page has loaded, so a click on Projecten changes the page at once (hard UX rule 1) without
	 * that code being part of any other page's first load. Not right at the load event: fetched
	 * there it competed with the first view and cost 0.15 s of LCP in Lighthouse (PERF.md). A
	 * click before it has arrived still finds it on the way: SvelteKit fetches a link's code when
	 * it is hovered or touched. Not on save-data.
	 *
	 * The code of the stop pages themselves comes sooner: once the first picture is on screen
	 * (two frames after the load event, then a moment). The navigation used to ask for it while
	 * the page hydrated (`data-sveltekit-preload-code="eager"`); those requests started before the
	 * first paint and cost Home 0.14 s of LCP in Lighthouse (PERF.md, 2026-11-22).
	 */
	const PRELOAD_AFTER_LOAD_MS = 3000;
	const CODE_AFTER_PAINT_MS = 300;
	$effect(() => {
		const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
		if (saveData) return;
		let timer: ReturnType<typeof setTimeout>;
		let codeTimer: ReturnType<typeof setTimeout>;
		const later = () => {
			requestAnimationFrame(() =>
				requestAnimationFrame(() => {
					codeTimer = setTimeout(() => {
						// The type wants a route pattern; a real path is what the function takes at run time.
						type CodePath = Parameters<typeof preloadCode>[0];
						for (const id of STOPS) void preloadCode(stopHref(locale, id) as CodePath).catch(() => {});
					}, CODE_AFTER_PAINT_MS);
				})
			);
			timer = setTimeout(() => {
				preloadBodies(locale);
				// Its code and what its load needs (the list in this language), in one go.
				void preloadData(stopHref(locale, 'projects')).catch(() => {});
			}, PRELOAD_AFTER_LOAD_MS);
		};
		if (document.readyState === 'complete') later();
		else addEventListener('load', later, { once: true });
		return () => {
			clearTimeout(timer);
			clearTimeout(codeTimer);
			removeEventListener('load', later);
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
		below.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], MOVE);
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

<!-- data-stop: the page under the stage takes the light of its stop (app.css, "the light of the stop"). -->
<main id="inhoud" data-stop={stop}>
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
		{#key page.url.pathname}
			<div in:fade={{ duration: 150 }} class="mx-auto max-w-[1440px] px-5 pt-6 pb-24 md:px-12 md:pt-10">
				{@render children()}
			</div>
		{/key}
	</div>
</main>

{#if stageState.variants?.perf}
	<PerfHud preset={stageState.variants.preset} mode={stageState.variants.mode} />
{/if}
