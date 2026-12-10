<script lang="ts">
	import { onMount } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { SITE_NAME } from '#lib/site.ts';
	import { STOPS, localeFromPath, stopHref, type Locale } from '#lib/stops.ts';

	/**
	 * The car took a wrong turn (CLAUDE.md section 9): the page for an address that does not exist,
	 * and for any other error. Short and loud: the car stuck in the mud fills the screen, with what
 * happened, the way back and the four stops on it (Andreas, 2026-12-04: a 404 may dare more).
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

<!-- The whole screen is the picture of where the wrong turn ended: the car in the mud beside the
     road, its lights on, rendered in Home's scene (art/scripts/stuck.py). The words stand on the
     dark grass at its foot, over a scrim; the wordmark on the pale sky at its top. -->
<div class="notfound">
	<picture aria-hidden="true">
		<source media="(orientation: portrait)" srcset="/notfound/stuck-tall.avif" type="image/avif" />
		<source media="(orientation: portrait)" srcset="/notfound/stuck-tall.webp" type="image/webp" />
		<source srcset="/notfound/stuck-wide.avif" type="image/avif" />
		<img src="/notfound/stuck-wide.webp" alt="" width="1920" height="1080" decoding="async" fetchpriority="high" />
	</picture>

	<div class="mx-auto flex min-h-svh w-full max-w-page flex-col px-5 pt-6 pb-10 md:px-12 md:pt-10 md:pb-14">
		<a
			href={stopHref(locale, 'home')}
			class="wordmark inline-flex min-h-11 items-center gap-3 self-start font-display text-label font-bold tracking-wordmark text-dusk no-underline md:text-caption md:tracking-wordmark-wide"
		>
			<span class="mark size-8 shrink-0" aria-hidden="true"></span>
			ANDREAS SCHELLEKENS
		</a>

		<div class="mt-auto pt-10">
			<p><span class="plate tabular-nums">{status}</span></p>
			<h1 tabindex="-1" class="mt-4 max-w-[9ch] font-display text-title-404 leading-sign font-bold tracking-sign text-highlight">
				{copy.title}
			</h1>
			<p class="mt-5 max-w-120 text-lead-404 leading-normal text-on-night-soft">{copy.text}</p>
			<p class="mt-7">
				<a
					href={stopHref(locale, 'home')}
					class="inline-flex h-12.5 items-center gap-2.5 lamp rounded-full bg-accent px-5.5 text-base font-semibold whitespace-nowrap text-on-accent no-underline"
				>
					{words.notFound.home}
					<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
						<path d="M3 8h10M9 4l4 4-4 4" />
					</svg>
				</a>
			</p>

			<nav aria-label={words.nav} class="mt-10 border-t border-highlight/25 pt-5 md:mt-12">
				<h2 class="text-sm font-semibold text-on-night-muted">{words.notFound.route}</h2>
				<ul class="mt-1 flex flex-wrap gap-x-8 text-lg">
					{#each STOPS as stop (stop)}
						<li><a href={stopHref(locale, stop)} class="inline-flex min-h-11 min-w-11 items-center font-medium text-highlight underline underline-offset-4">{words.stops[stop]}</a></li>
					{/each}
				</ul>
			</nav>
		</div>
	</div>
</div>

<style lang="postcss">
	@reference '../../app.css';

	/* As wide as the window and a screen tall, out of the page's own padding (+layout.svelte:
	   1.5rem above, 2.5rem from 48rem, 6rem below); main clips the width of a scrollbar. */
	.notfound {
		position: relative;
		isolation: isolate;
		width: 100vw;
		margin: --spacing(-6) calc(50% - 50vw) --spacing(-24);
		overflow: hidden;
		background: var(--color-night);
	}

	@media (width >= theme(--breakpoint-md)) {
		.notfound {
			margin-top: --spacing(-10);
		}
	}

	picture,
	img {
		position: absolute;
		z-index: -2;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	img {
		object-fit: cover;
		/* Wide: the car stands right of the middle. */
		object-position: 68% 50%;
	}

	@media (orientation: portrait) {
		img {
			object-position: 50% 0%;
		}
	}

	/* The scrim under the words: Den 950, dense at the foot, gone before the car. */
	.notfound::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		background: linear-gradient(to top, --alpha(var(--color-glass) / 94%) 0%, --alpha(var(--color-glass) / 80%) 38%, --alpha(var(--color-glass) / 0%) 72%);
	}

	@media (width >= theme(--breakpoint-lg)) and (orientation: landscape) {
		.notfound::after {
			background:
				linear-gradient(to right, --alpha(var(--color-glass) / 78%) 0%, --alpha(var(--color-glass) / 0%) 58%),
				linear-gradient(to top, --alpha(var(--color-glass) / 90%) 0%, --alpha(var(--color-glass) / 0%) 55%);
		}

		/* The scrim from the left darkens the sky behind the wordmark too. */
		.wordmark {
			color: var(--color-highlight);
		}
	}
</style>
