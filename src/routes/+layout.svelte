<script lang="ts">
	import '../app.css';
	import textFont from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url';
	import displayFont from '@fontsource-variable/syne/files/syne-latin-wght-normal.woff2?url';
	import { fade } from 'svelte/transition';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import HomeHero from '#lib/components/HomeHero.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { stopContent } from '#lib/content/pages.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { SITE_URL } from '#lib/site.ts';
	import PerfHud from '#lib/stage/PerfHud.svelte';
	import Stage from '#lib/stage/Stage.svelte';
	import { stageState } from '#lib/stage/state.svelte.ts';
	import { LOCALES, localeFromPath, stopFromPath, stopHref } from '#lib/stops.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const stop = $derived(stopFromPath(page.url.pathname));
	const locale = $derived(localeFromPath(page.url.pathname) ?? 'nl');
	const words = $derived(DICTIONARY[locale]);

	// The server sets <html lang> per page (hooks.server.ts); a client-side switch of language updates it here.
	$effect(() => {
		document.documentElement.lang = words.lang;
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
	{#if stop}
		{#each LOCALES as alternate (alternate)}
			<link rel="alternate" hreflang={DICTIONARY[alternate].lang} href={SITE_URL + stopHref(alternate, stop)} />
		{/each}
		<link rel="alternate" hreflang="x-default" href={SITE_URL + stopHref('nl', stop)} />
	{/if}
</svelte:head>

{#if stop}
	<a
		href="#inhoud"
		class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
	>
		{words.skipLink}
	</a>
	<SiteHeader {locale} current={stop} />
{/if}

<main id="inhoud">
	{#if stop === 'home'}
		<HomeHero {locale} copy={stopContent(locale, 'home')} />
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
