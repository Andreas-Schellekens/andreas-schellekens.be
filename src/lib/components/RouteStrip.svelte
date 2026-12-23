<script lang="ts">
	import { onMount } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { stopHref, type Locale, type StopId } from '#lib/stops.ts';
	import SiteNav from './SiteNav.svelte';

	/**
	 * The route on scroll (CLAUDE.md section 3): once the header has left the screen, a slim strip
	 * with the route map takes its place, so the next stop is one tap away on a long page.
	 * On a phone it is a pill that floats at the bottom, under the thumb; from 768 px a bar across
	 * the top with the wordmark (Andreas, 2026-11-22; DECISIONS.md), which is the mark alone while
	 * the name would run into the route, as in the header. Hidden and inert until then,
	 * so without JS it never shows.
	 */
	let { locale, current }: { locale: Locale; current: StopId } = $props();

	let shown = $state(false);

	onMount(() => {
		const header = document.querySelector('[data-site-header]');
		if (!header) return;
		// No scroll listener: the browser reports when the header leaves or enters the screen.
		const observer = new IntersectionObserver(([entry]) => (shown = !entry.isIntersecting));
		observer.observe(header);
		return () => observer.disconnect();
	});
</script>

<div class="strip" data-route-strip data-shown={shown} inert={!shown}>
	<div class="inner">
		<a href={stopHref(locale, 'home')} class="wordmark"><span class="mark md:max-wide:block hidden size-8" aria-hidden="true"></span><span class="md:max-wide:sr-only">ANDREAS SCHELLEKENS</span></a>
		<SiteNav {locale} {current} compact label={DICTIONARY[locale].navStrip} />
	</div>
</div>

<style lang="postcss">
	@reference '../../app.css';

	/* Phone: a pill at the bottom. */
	.strip {
		position: fixed;
		z-index: 40;
		bottom: max(--spacing(3), env(safe-area-inset-bottom));
		left: --spacing(3);
		right: --spacing(3);
		background: var(--color-paper);
		border: var(--hairline) solid var(--color-line);
		border-radius: --spacing(5);
		box-shadow: 0 --spacing(1.5) --spacing(6) --spacing(-2) --alpha(var(--color-night) / 28%);
		opacity: 0;
		transform: translateY(150%);
		transition:
			transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1),
			opacity 220ms ease-out;
	}

	.strip[data-shown='true'] {
		opacity: 1;
		transform: none;
	}

	.inner {
		position: relative;
		padding: 0 --spacing(3);
	}

	.wordmark {
		display: none;
	}

	/* Desktop: a bar across the top, the wordmark at the left of the column, the route centred. */
	@media (width >= theme(--breakpoint-md)) {
		.strip {
			top: 0;
			bottom: auto;
			left: 0;
			right: 0;
			border: 0;
			border-bottom: var(--hairline) solid var(--color-line);
			border-radius: 0;
			box-shadow: none;
			transform: translateY(-100%);
		}

		.inner {
			display: flex;
			align-items: center;
			justify-content: center;
			height: --spacing(14);
			max-width: var(--container-page);
			margin: 0 auto;
			padding: 0 --spacing(12);
		}

		.wordmark {
			display: flex;
			align-items: center;
			/* 44 px, for a finger. */
			min-width: --spacing(11);
			min-height: --spacing(11);
			position: absolute;
			left: --spacing(12);
			font-family: var(--font-display);
			font-size: var(--text-label);
			font-weight: 700;
			letter-spacing: var(--tracking-wordmark-wide);
			color: var(--color-heading);
			text-decoration: none;
			white-space: nowrap;
		}
	}

	/* Motion off: the strip only fades. */
	:global([data-motion='off']) .strip {
		transform: none;
		transition: opacity 150ms ease-out;
	}
</style>
