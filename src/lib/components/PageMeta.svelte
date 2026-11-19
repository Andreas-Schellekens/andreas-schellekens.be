<script lang="ts">
	import type { StopContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { SITE_NAME, SITE_URL } from '#lib/site.ts';
	import { LOCALES, stopHref, type Locale, type StopId } from '#lib/stops.ts';

	/**
	 * Everything a stop page tells search engines and link previews (CLAUDE.md section 9): a unique
	 * title and description per page and language, the canonical URL, its language alternates, Open
	 * Graph, and on Home the schema.org Person. The Open Graph image comes with the posters (M7).
	 */
	let { locale, stop, content }: { locale: Locale; stop: StopId; content: StopContent } = $props();

	const title = $derived(stop === 'home' ? content.title : `${content.title} · ${SITE_NAME}`);
	const url = $derived(SITE_URL + stopHref(locale, stop));

	// Only facts this repo can back up; profiles (sameAs) and a job title wait for Andreas.
	const person = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'Person',
			name: SITE_NAME,
			url: SITE_URL + stopHref(locale, 'home')
		}).replaceAll('<', '\\u003c')
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={content.description} />
	<link rel="canonical" href={url} />
	{#each LOCALES as alternate (alternate)}
		<link rel="alternate" hreflang={DICTIONARY[alternate].lang} href={SITE_URL + stopHref(alternate, stop)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={SITE_URL + stopHref('nl', stop)} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={content.description} />
	<meta property="og:url" content={url} />
	{#if stop === 'home'}
		{@html `<script type="application/ld+json">${person}<\/script>`}
	{/if}
</svelte:head>
