<script lang="ts">
	import AboutSections from '#lib/components/AboutSections.svelte';
	import ContactLinks from '#lib/components/ContactLinks.svelte';
	import HomeWork from '#lib/components/HomeWork.svelte';
	import HowIWork from '#lib/components/HowIWork.svelte';
	import StopPage from '#lib/components/StopPage.svelte';
	import type { AboutContent, ContactContent, HomeContent } from '#lib/content/schema.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<!-- What each stop shows under its heading comes from its content file; the stop decides the shape. -->
<StopPage locale={data.locale} stop={data.stop} content={data.content}>
	{#if data.stop === 'home'}
		<HomeWork work={(data.content as HomeContent).work} />
		<HowIWork steps={(data.content as HomeContent).steps} />
	{:else if data.stop === 'about'}
		<AboutSections content={data.content as AboutContent} locale={data.locale} />
	{:else if data.stop === 'contact'}
		<ContactLinks content={data.content as ContactContent} />
	{/if}
</StopPage>
