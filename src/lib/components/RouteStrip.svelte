<script lang="ts">
	import { onMount } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { ARTS, STOP_ART } from '#lib/stage/scene.ts';
	import type { StripId } from '#lib/stage/variants.ts';
	import { stopHref, type Locale, type StopId } from '#lib/stops.ts';
	import SiteNav from './SiteNav.svelte';

	/**
	 * The route on scroll (CLAUDE.md section 3): once the header has left the screen, a slim strip
	 * with the route map takes its place, so the next stop is one tap away on a long page.
	 * Three variants to choose from (`?strip=a|b|c`, DECISIONS.md 2026-11-22):
	 * a: a bar with the route. b: the bar with a letterbox of the stop's landscape, the stage shrunk.
	 * c: a floating pill, at the bottom on a phone (under the thumb), at the top on desktop.
	 */
	let { locale, current, variant }: { locale: Locale; current: StopId; variant: Exclude<StripId, 'off'> } = $props();

	let shown = $state(false);
	/** The letterbox images load the first time the strip shows, not with the page. */
	let everShown = $state(false);

	onMount(() => {
		const header = document.querySelector('[data-site-header]');
		if (!header) return;
		// No scroll listener: the browser reports when the header leaves or enters the screen.
		const observer = new IntersectionObserver(([entry]) => {
			shown = !entry.isIntersecting;
			everShown ||= shown;
		});
		observer.observe(header);
		return () => observer.disconnect();
	});

	const poster = $derived(ARTS[STOP_ART[current]].poster);
	const PARTS = ['back', 'front'] as const;
</script>

<div class="strip" data-route-strip data-variant={variant} data-shown={shown} inert={!shown}>
	<div class="inner">
		{#if variant === 'b'}
			<!-- The road and the car of this stop, cut from its poster: rows 64% to 94% of the frame.
			     The wide crop on every screen: the phone crop is too narrow for a strip this low. -->
			<div class="letterbox" aria-hidden="true" style:--dl={poster.desktop.left} style:--dw={poster.desktop.width}>
				{#if everShown}
					{#each PARTS as part (part)}
						<picture class="part" style:--top={poster[part].top} style:--ht={poster[part].height}>
							<source type="image/avif" srcset={poster.desktop[part].avif} />
							<img src={poster.desktop[part].webp} alt="" width={poster.desktop[part].size[0]} height={poster.desktop[part].size[1]} draggable="false" />
						</picture>
					{/each}
				{/if}
			</div>
		{/if}
		{#if variant === 'a'}
			<a href={stopHref(locale, 'home')} class="wordmark">ANDREAS SCHELLEKENS</a>
		{/if}
		<div class="route">
			<SiteNav {locale} {current} compact label={DICTIONARY[locale].navStrip} />
		</div>
	</div>
</div>

<style>
	.strip {
		position: fixed;
		z-index: 40;
		top: 0;
		left: 0;
		right: 0;
		background: var(--color-paper);
		border-bottom: 1px solid var(--color-line);
		opacity: 0;
		transform: translateY(-100%);
		transition:
			transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1),
			opacity 220ms ease-out;
	}

	.strip[data-shown='true'] {
		opacity: 1;
		transform: none;
	}

	/* Motion off: the strip only fades. */
	:global([data-motion='off']) .strip {
		transform: none;
		transition: opacity 150ms ease-out;
	}

	.inner {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		max-width: 1440px;
		margin: 0 auto;
		padding: 0 0.75rem;
	}

	.route {
		width: 100%;
	}

	.wordmark {
		display: none;
	}

	@media (min-width: 48rem) {
		.inner {
			height: 3.5rem;
			padding: 0 3rem;
		}

		.route {
			width: auto;
		}

		/* Left in the column; the route stays centred. */
		[data-variant='a'] .wordmark {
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

	/* b: the letterbox. --h is the height the whole frame would have; the box shows 30% of it. */
	[data-variant='b'] .inner {
		flex-direction: column;
		padding: 0;
	}

	[data-variant='b'] .route {
		padding: 0 0.75rem;
	}

	.letterbox {
		--box: 2.5rem;
		--h: calc(var(--box) / 0.3);
		position: relative;
		width: 100%;
		height: var(--box);
		overflow: hidden;
	}

	/* The car column in the middle of the screen. */
	.part {
		position: absolute;
		top: calc((var(--top) - 0.64) * var(--h));
		height: calc(var(--ht) * var(--h));
		left: calc(50% + var(--dl) * var(--h));
		width: calc(var(--dw) * var(--h));
	}

	.part img {
		display: block;
		width: 100%;
		height: 100%;
	}

	@media (min-width: 48rem) {
		[data-variant='b'] .inner {
			height: auto;
		}

		.letterbox {
			mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent);
		}

		[data-variant='b'] .route {
			display: flex;
			justify-content: center;
		}
	}

	@media (min-width: 73.75rem) {
		/* One row: the landscape, as wide as its crop, at the left of the column; the route centred. */
		[data-variant='b'] .inner {
			flex-direction: row;
			height: 3.5rem;
			padding: 0 3rem;
		}

		.letterbox {
			--box: 3.5rem;
			position: absolute;
			left: 0;
			top: 0;
			width: calc(var(--dw) * var(--h));
			mask-image: linear-gradient(to right, transparent, #000 12%, #000 72%, transparent);
		}

		.part {
			left: 0;
		}
	}

	/* c: a pill that floats. Under the thumb on a phone, top centre on desktop. */
	[data-variant='c'] {
		top: auto;
		bottom: max(0.75rem, env(safe-area-inset-bottom));
		left: 0.75rem;
		right: 0.75rem;
		border: 1px solid var(--color-line);
		border-radius: 1.25rem;
		box-shadow: 0 6px 24px -8px oklch(23% 0.033 175 / 0.28);
		transform: translateY(150%);
	}

	@media (min-width: 48rem) {
		[data-variant='c'] {
			top: 0.75rem;
			bottom: auto;
			left: 50%;
			right: auto;
			border-radius: 9999px;
			transform: translate(-50%, -150%);
		}

		[data-variant='c'][data-shown='true'] {
			transform: translate(-50%, 0);
		}

		:global([data-motion='off']) [data-variant='c'] {
			transform: translate(-50%, 0);
		}

		[data-variant='c'] .inner {
			padding: 0 1.5rem;
		}
	}
</style>
