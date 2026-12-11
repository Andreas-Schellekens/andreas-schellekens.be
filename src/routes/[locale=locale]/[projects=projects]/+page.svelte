<script lang="ts">
	import ProjectIndex from '#lib/components/ProjectIndex.svelte';
	import Showcase from '#lib/components/Showcase.svelte';
	import StopPage from '#lib/components/StopPage.svelte';
	import type { ProjectList } from '#lib/content/cases.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/**
	 * `/nl/projecten?list=sample` fills the list with sample projects (src/lib/spike/sampleProjects.ts),
	 * to judge the page at the length it will have, until the real projects are written. Read on the
	 * client only (the pages are prerendered) and imported on demand, so it is in no page's bundle.
	 */
	let sample = $state<ProjectList | null>(null);
	/** `?tabs=below` shows the tabs of the screen under the monitor: a variant kept to compare (docs/VARIANTS.md). */
	let tabs = $state<'above' | 'below'>('above');
	$effect(() => {
		tabs = new URLSearchParams(location.search).get('tabs') === 'below' ? 'below' : 'above';
		if (new URLSearchParams(location.search).get('list') !== 'sample') return void (sample = null);
		import('#lib/spike/sampleProjects.ts').then((module) => (sample = module.SAMPLE));
	});
</script>

<StopPage locale={data.locale} stop="projects" content={data.content}>
	<Showcase locale={data.locale} screens={data.projects.screens} {tabs} />
	<ProjectIndex locale={data.locale} projects={sample ?? data.projects} />
</StopPage>
