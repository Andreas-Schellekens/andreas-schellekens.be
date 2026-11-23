<script lang="ts">
	import { page } from '$app/state';
</script>

<!--
	An address the client router does not know (a broken link inside the site), or any other error.
	The page itself is imported on demand: SvelteKit loads this file with every page, and a static
	import put two more requests ahead of every first view (PERF.md, 2026-11-23).
-->
{#await import('#lib/components/NotFound.svelte') then { default: NotFound }}
	<NotFound status={page.status} />
{/await}
