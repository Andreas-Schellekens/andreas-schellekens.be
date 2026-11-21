<script lang="ts">
	import CaseCard from '#lib/components/CaseCard.svelte';
	import DriveOn from '#lib/components/DriveOn.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/**
	 * Spike switch: `/nl/projecten?list=a|b|c` shows a variant of the project list on sample data
	 * (src/lib/spike/ProjectsSpike.svelte) in place of the cases. Read on the client only: the pages
	 * are prerendered, and the spike is imported on demand so it is in no page's bundle.
	 */
	let list = $state<string | null>(null);
	$effect(() => {
		list = data.stop === 'projects' ? new URLSearchParams(location.search).get('list') : null;
	});
</script>

<PageMeta locale={data.locale} stop={data.stop} content={data.content} />

<!-- Home's heading lives in the hero above the stage (presentation C); the other stops start under it. -->
{#if data.stop !== 'home'}
	<!-- The title and, at the same place on every stop, the button that drives on: beside the title
	     on wide screens, under the lead on a phone. -->
	<div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
		<div>
			<h1 tabindex="-1" class="font-display text-[clamp(2.25rem,4.5vw,4rem)] leading-none font-bold tracking-[-0.015em] text-heading">
				{data.content.title}
			</h1>
			<p class="mt-4 max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{data.content.lead}</p>
		</div>
		<div><DriveOn locale={data.locale} stop={data.stop} /></div>
	</div>
{/if}

{#if list}
	{#await import('#lib/spike/ProjectsSpike.svelte') then { default: ProjectsSpike }}
		<ProjectsSpike variant={list} />
	{/await}
{:else if data.cases.length > 0}
	<!-- Featured first, then by order (cases.ts). Each card carries role, tech and result. -->
	<ul aria-label={DICTIONARY[data.locale].cases.list} class="mt-8 grid gap-5 md:mt-10 md:gap-6 lg:grid-cols-2">
		{#each data.cases as work (work.slug)}
			<li class={work.featured ? 'lg:col-span-2' : ''}>
				<CaseCard locale={data.locale} {work} />
			</li>
		{/each}
	</ul>
{/if}

<!-- Body from content/<locale>/<stop>.md, compiled at build time from Andreas's own Markdown. -->
<div class="max-w-2xl *:mt-6 *:leading-relaxed *:text-ink [&_a]:underline">
	{@html data.content.html}
</div>
