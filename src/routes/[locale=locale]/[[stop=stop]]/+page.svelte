<script lang="ts">
	import { FILLER, SPIKE_COPY } from '#lib/content/spike.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(SPIKE_COPY[data.stop]);
	const title = $derived(
		data.stop === 'home' ? copy.title : `${copy.title} · Andreas Schellekens`
	);
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<!-- Home's heading lives in the hero above the stage (presentation C); the other stops start under it. -->
{#if data.stop !== 'home'}
	<h1 tabindex="-1" class="font-display text-[clamp(2.25rem,4.5vw,4rem)] leading-none font-bold tracking-[-0.015em] text-heading">
		{copy.title}
	</h1>
	<p class="mt-4 max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{copy.lead}</p>
{/if}

<div class="max-w-2xl">
	{#each FILLER as paragraph, i (i)}
		<p class="mt-6 leading-relaxed text-ink">{paragraph}</p>
	{/each}
</div>
