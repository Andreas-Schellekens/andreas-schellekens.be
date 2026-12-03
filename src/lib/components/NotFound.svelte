<script lang="ts">
	import { onMount } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { SITE_NAME } from '#lib/site.ts';
	import { STOPS, localeFromPath, stopHref, type Locale } from '#lib/stops.ts';

	/**
	 * The car took a wrong turn (CLAUDE.md section 9): the page for an address that does not exist,
	 * and for any other error. Short: what happened, the way back, and the four stops.
	 *
	 * It is prerendered once, as /404.html, which the host serves for every unknown address. The
	 * server cannot know the language of such an address, so the page is Dutch as built and turns
	 * English after hydration when the address starts with /en.
	 */
	let { status = 404 }: { status?: number } = $props();

	let locale = $state<Locale>('nl');
	onMount(() => {
		locale = localeFromPath(location.pathname) ?? 'nl';
		document.documentElement.lang = DICTIONARY[locale].lang;
	});

	const words = $derived(DICTIONARY[locale]);
	const copy = $derived(status === 404 ? words.notFound : words.error);
</script>

<svelte:head>
	<title>{copy.title} · {SITE_NAME}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<a
	href={stopHref(locale, 'home')}
	class="inline-flex items-center gap-3 font-display text-[13px] font-bold tracking-[0.08em] text-heading no-underline md:text-[15px] md:tracking-[0.12em]"
>
	<span class="mark size-8 shrink-0" aria-hidden="true"></span>
	ANDREAS SCHELLEKENS
</a>

<div class="mt-16 md:mt-24 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-x-20">
	<div>
		<p><span class="plate tabular-nums">{status}</span></p>
		<h1 tabindex="-1" class="mt-5 font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-none font-bold tracking-[-0.02em] text-heading">
			{copy.title}
		</h1>
		<p class="mt-4 max-w-[36rem] text-[clamp(1.125rem,1.7vw,1.5rem)] leading-[1.5] text-muted">{copy.text}</p>
		<p class="mt-8">
			<a
				href={stopHref(locale, 'home')}
				class="inline-flex h-12.5 items-center gap-2.5 rounded-full bg-ember px-5.5 text-base font-semibold whitespace-nowrap text-white no-underline"
			>
				{words.notFound.home}
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
					<path d="M3 8h10M9 4l4 4-4 4" />
				</svg>
			</a>
		</p>
	</div>

	<!-- The road sign for what the car does next: turn round. Decoration; the words above say it.
	     Clicked, it makes its turn (play/eggs.ts). -->
	<svg data-turn-sign class="mt-14 h-auto w-[clamp(6rem,14vw,11rem)] text-den-400 lg:mt-0" viewBox="0 0 120 120" aria-hidden="true" fill="none">
		<rect x="3" y="3" width="114" height="114" rx="16" stroke="currentColor" stroke-width="6" />
		<path d="M44 92V52a18 18 0 0 1 36 0v22" stroke="currentColor" stroke-width="9" stroke-linecap="round" />
		<path d="M66 64l14 16 14-16" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" />
	</svg>
</div>

<nav aria-label={words.nav} class="mt-16 md:mt-24">
	<h2 class="title-2 marking">{words.notFound.route}</h2>
	<ul class="mt-5 flex flex-col gap-x-10 gap-y-3 text-lg sm:flex-row">
		{#each STOPS as stop (stop)}
			<li><a href={stopHref(locale, stop)} class="font-medium text-ink underline underline-offset-4">{words.stops[stop]}</a></li>
		{/each}
	</ul>
</nav>
