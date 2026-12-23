<script lang="ts">
	import RisingTitle from '#lib/components/RisingTitle.svelte';
	import { DICTIONARY, otherLocale } from '#lib/i18n.ts';
	import { SITE_NAME, SITE_URL } from '#lib/site.ts';
	import { LOCALES, privacyHref, stopHref } from '#lib/stops.ts';
	import type { PageProps } from './$types';

	/**
	 * The privacy and cookie statement (DECISIONS.md, 2026-12-03). Not a stop: no landscape, no
	 * route, like the 404. Its own small head: the wordmark and the link to the other language.
	 */
	let { data }: PageProps = $props();

	const words = $derived(DICTIONARY[data.locale]);
	const other = $derived(otherLocale(data.locale));
</script>

<svelte:head>
	<title>{data.content.title} · {SITE_NAME}</title>
	<meta name="description" content={data.content.description} />
	<link rel="canonical" href={SITE_URL + privacyHref(data.locale)} />
	{#each LOCALES as alternate (alternate)}
		<link rel="alternate" hreflang={DICTIONARY[alternate].lang} href={SITE_URL + privacyHref(alternate)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={SITE_URL + privacyHref('nl')} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content="{data.content.title} · {SITE_NAME}" />
	<meta property="og:description" content={data.content.description} />
	<meta property="og:url" content={SITE_URL + privacyHref(data.locale)} />
	<meta property="og:image" content="{SITE_URL}/share/home.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="flex items-center justify-between gap-4">
	<a
		href={stopHref(data.locale, 'home')}
		class="inline-flex min-h-11 items-center gap-3 font-display text-label font-bold tracking-wordmark text-heading no-underline md:text-caption md:tracking-wordmark-wide"
	>
		<span class="mark size-8 shrink-0" aria-hidden="true"></span>
		ANDREAS SCHELLEKENS
	</a>
	<a
		href={privacyHref(other)}
		hreflang={DICTIONARY[other].lang}
		lang={DICTIONARY[other].lang}
		class="inline-flex h-11 min-w-11 items-center justify-center px-1 text-label font-semibold text-muted no-underline hover:text-ink"
	>
		{words.switchTo.short}<span class="sr-only"> · {words.switchTo.name}</span>
	</a>
</div>

<div class="mt-16 md:mt-24">
	<h1
		tabindex="-1"
		aria-label={data.content.title}
		class="font-display text-title-legal leading-none font-bold tracking-title text-heading"
	>
		<RisingTitle text={data.content.title} />
	</h1>
	<p class="follow mt-4 max-w-lead text-lead leading-normal text-muted">{data.content.lead}</p>
</div>

<!-- Body from content/<locale>/privacy.md. Short sections: a heading and a few lines each. -->
<div
	class="md mt-12 max-w-2xl *:mt-3 *:leading-relaxed *:text-ink md:mt-16 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-heading [&_h2:first-child]:mt-0 [&>p:last-child]:mt-10 [&>p:last-child]:text-caption [&>p:last-child]:text-muted"
>
	{@html data.content.html}
</div>

<p class="mt-9">
	<a href={stopHref(data.locale, 'home')} class="inline-flex min-h-11 items-center font-medium text-ink underline underline-offset-4">{words.drive.restart}</a>
</p>
