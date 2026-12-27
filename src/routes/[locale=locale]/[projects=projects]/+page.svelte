<script lang="ts">
	import ProjectIndex from '#lib/components/ProjectIndex.svelte';
	import Showcase from '#lib/components/Showcase.svelte';
	import StopPage from '#lib/components/StopPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** `?tabs=below` shows the tabs of the screen under the monitor: a variant kept to compare (docs/VARIANTS.md). */
	let tabs = $state<'above' | 'below'>('above');
	$effect(() => {
		tabs = new URLSearchParams(location.search).get('tabs') === 'below' ? 'below' : 'above';
	});
</script>

<StopPage locale={data.locale} stop="projects" content={data.content}>
	<Showcase locale={data.locale} screens={data.projects.screens} {tabs} />
	<ProjectIndex locale={data.locale} projects={data.projects} />
</StopPage>
