<script lang="ts">
	import StopPage from '#lib/components/StopPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<StopPage locale={data.locale} stop={data.stop} content={data.content} />
