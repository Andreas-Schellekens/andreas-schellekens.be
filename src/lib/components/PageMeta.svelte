<script lang="ts">
	import type { CaseContent, StopContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { SITE_NAME, SITE_URL } from '#lib/site.ts';
	import { caseHref, LOCALES, stopHref, type Locale, type StopId } from '#lib/stops.ts';

	/**
	 * Everything a page tells search engines and link previews (CLAUDE.md section 9): a unique
	 * title and description per page and language, the canonical URL, its language alternates, Open
	 * Graph, and on Home the schema.org Person. A case page (`work`) adds its schema.org
	 * CreativeWork; its description is the case's summary. The Open Graph image comes with the posters (M7).
	 */
	let { locale, stop, content, work }: { locale: Locale; stop: StopId; content?: StopContent; work?: CaseContent } = $props();

	const title = $derived(work ? `${work.title} · ${SITE_NAME}` : stop === 'home' ? content!.title : `${content!.title} · ${SITE_NAME}`);
	const description = $derived(work ? work.summary : content!.description);
	/** This page's URL in a locale: a case keeps its slug across languages. */
	const hrefIn = (target: Locale) => (work ? caseHref(target, work.slug) : stopHref(target, stop));
	const url = $derived(SITE_URL + hrefIn(locale));

	// Only facts this repo can back up; profiles (sameAs) and a job title wait for Andreas.
	const person = $derived({ '@type': 'Person', name: SITE_NAME, url: SITE_URL + stopHref(locale, 'home') });
	const jsonLd = $derived(
		JSON.stringify(
			work
				? {
						'@context': 'https://schema.org',
						'@type': 'CreativeWork',
						name: work.title,
						description: work.summary,
						url,
						inLanguage: DICTIONARY[locale].lang,
						author: person,
						keywords: work.tech.join(', '),
						// A year still waiting for Andreas is a placeholder, not a date.
						...(typeof work.year === 'number' ? { dateCreated: String(work.year) } : {}),
						...(work.links.length > 0 ? { sameAs: work.links.map((link) => link.href) } : {})
					}
				: { '@context': 'https://schema.org', ...person }
		).replaceAll('<', '\\u003c')
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	{#each LOCALES as alternate (alternate)}
		<link rel="alternate" hreflang={DICTIONARY[alternate].lang} href={SITE_URL + hrefIn(alternate)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={SITE_URL + hrefIn('nl')} />
	<meta property="og:type" content={work ? 'article' : 'website'} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	{#if work || stop === 'home'}
		{@html `<script type="application/ld+json">${jsonLd}<\/script>`}
	{/if}
</svelte:head>
