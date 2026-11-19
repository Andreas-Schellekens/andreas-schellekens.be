<script lang="ts">
	import { SITE_NAME, SITE_URL } from '#lib/site.ts';
</script>

<!-- Temporary: a static host cannot send a 301 from here. Replaced by a host redirect once hosting is chosen. -->
<svelte:head>
	<title>{SITE_NAME}</title>
	<meta http-equiv="refresh" content="0; url=/nl" />
	<link rel="canonical" href="{SITE_URL}/nl" />
</svelte:head>

<p><a href="/nl" class="underline">Naar andreas-schellekens.be</a></p>
