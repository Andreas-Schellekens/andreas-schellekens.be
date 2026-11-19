<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(
		data.stop === 'home' ? data.content.title : `${data.content.title} · Andreas Schellekens`
	);
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<!-- Home's heading lives in the hero above the stage (presentation C); the other stops start under it. -->
{#if data.stop !== 'home'}
	<h1 tabindex="-1" class="font-display text-[clamp(2.25rem,4.5vw,4rem)] leading-none font-bold tracking-[-0.015em] text-heading">
		{data.content.title}
	</h1>
	<p class="mt-4 max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{data.content.lead}</p>
{/if}

<!-- Body from content/<locale>/<stop>.md, compiled at build time from Andreas's own Markdown. -->
<div class="max-w-2xl *:mt-6 *:leading-relaxed *:text-ink [&_a]:underline">
	{@html data.content.html}
</div>
