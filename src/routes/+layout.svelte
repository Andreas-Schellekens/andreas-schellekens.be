<script lang="ts">
	import '../app.css';
	import { fade } from 'svelte/transition';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import MotionToggle from '#lib/components/MotionToggle.svelte';
	import SiteNav from '#lib/components/SiteNav.svelte';
	import PerfHud from '#lib/stage/PerfHud.svelte';
	import Stage from '#lib/stage/Stage.svelte';
	import { stageState } from '#lib/stage/state.svelte.ts';
	import { stopFromPath } from '#lib/stops.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const stop = $derived(stopFromPath(page.url.pathname));

	afterNavigate(({ type }) => {
		if (type === 'enter') return;
		document.querySelector<HTMLElement>('main h1')?.focus();
	});
</script>

{#if stop}
	<a
		href="#inhoud"
		class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
	>
		Naar de inhoud
	</a>
	<header class="flex h-14 items-center px-4 md:px-8">
		<SiteNav locale="nl" current={stop} />
	</header>
	<div class="relative">
		<Stage />
		<div class="absolute top-3 right-3 md:top-4 md:right-8">
			<MotionToggle />
		</div>
	</div>
{/if}

<main id="inhoud" class="mx-auto max-w-2xl px-4 pt-8 pb-24 md:px-8">
	{#key page.url.pathname}
		<div in:fade={{ duration: 150 }}>
			{@render children()}
		</div>
	{/key}
</main>

{#if stageState.variants?.perf}
	<PerfHud preset={stageState.variants.preset} mode={stageState.variants.mode} />
{/if}
