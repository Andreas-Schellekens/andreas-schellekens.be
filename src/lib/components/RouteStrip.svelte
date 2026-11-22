<script lang="ts">
	import { onMount } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { stopHref, type Locale, type StopId } from '#lib/stops.ts';
	import SiteNav from './SiteNav.svelte';

	/**
	 * The route on scroll (CLAUDE.md section 3): once the header has left the screen, a slim strip
	 * with the route map takes its place, so the next stop is one tap away on a long page.
	 * On a phone it is a pill that floats at the bottom, under the thumb; from 768 px a bar across
	 * the top with the wordmark (Andreas, 2026-11-22; DECISIONS.md). Hidden and inert until then,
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
		<a href={stopHref(locale, 'home')} class="wordmark">ANDREAS SCHELLEKENS</a>
		<SiteNav {locale} {current} compact label={DICTIONARY[locale].navStrip} />
	</div>
</div>

<style>
	/* Phone: a pill at the bottom. */
	.strip {
		position: fixed;
		z-index: 40;
		bottom: max(0.75rem, env(safe-area-inset-bottom));
		left: 0.75rem;
		right: 0.75rem;
		background: var(--color-paper);
		border: 1px solid var(--color-line);
		border-radius: 1.25rem;
		box-shadow: 0 6px 24px -8px oklch(23% 0.033 175 / 0.28);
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
		padding: 0 0.75rem;
	}

	.wordmark {
		display: none;
	}

	/* Desktop: a bar across the top, the wordmark at the left of the column, the route centred. */
	@media (min-width: 48rem) {
		.strip {
			top: 0;
			bottom: auto;
			left: 0;
			right: 0;
			border: 0;
			border-bottom: 1px solid var(--color-line);
			border-radius: 0;
			box-shadow: none;
			transform: translateY(-100%);
		}

		.inner {
			display: flex;
			align-items: center;
			justify-content: center;
			height: 3.5rem;
			max-width: 1440px;
			margin: 0 auto;
			padding: 0 3rem;
		}

		.wordmark {
			display: block;
			position: absolute;
			left: 3rem;
			font-family: var(--font-display);
			font-size: 13px;
			font-weight: 700;
			letter-spacing: 0.12em;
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
