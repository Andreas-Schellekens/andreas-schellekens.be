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

<h1 tabindex="-1" class="text-3xl font-semibold tracking-tight text-ink md:text-4xl">{copy.title}</h1>
<p class="mt-3 text-lg text-muted">{copy.lead}</p>

{#each FILLER as paragraph, i (i)}
	<p class="mt-6 leading-relaxed text-ink">{paragraph}</p>
{/each}
