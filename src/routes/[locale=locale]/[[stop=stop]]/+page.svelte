<script lang="ts">
	import DriveOn from '#lib/components/DriveOn.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import ProjectIndex from '#lib/components/ProjectIndex.svelte';
	import type { ProjectList } from '#lib/content/cases.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/**
	 * `/nl/projecten?list=sample` fills the list with sample projects (src/lib/spike/sampleProjects.ts),
	 * to judge the page at the length it will have, until the real projects are written. Read on the
	 * client only (the pages are prerendered) and imported on demand, so it is in no page's bundle.
	 */
	let sample = $state<ProjectList | null>(null);
	$effect(() => {
		if (data.stop !== 'projects' || new URLSearchParams(location.search).get('list') !== 'sample') return void (sample = null);
		import('#lib/spike/sampleProjects.ts').then((module) => (sample = module.SAMPLE));
	});
	const projects = $derived(sample ?? data.projects);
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

{#if projects}
	<ProjectIndex locale={data.locale} {projects} />
{/if}

<!-- Body from content/<locale>/<stop>.md, compiled at build time from Andreas's own Markdown. -->
<div class="max-w-2xl *:mt-6 *:leading-relaxed *:text-ink [&_a]:underline">
	{@html data.content.html}
</div>
