<script lang="ts">
	import type { ProjectScreen } from '#lib/content/cases.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';

	/**
	 * The screen of Projecten (Andreas, 2026-12-04): a monitor that looks at the sites he built. Each
	 * project with a `screen` in its content file is a tab; its site, one long picture, scrolls past
	 * in the monitor, and its name, one sentence and the way on stand under it.
	 *
	 * No script: the tabs are radio inputs, the scrolling is one CSS animation of a transform (off
	 * with motion off), and a picture loads when its tab is first shown, never before the first paint
	 * (`late` in app.css). Pictures, never the live
	 * sites: an embedded site is another host, which the privacy page rules out.
	 *
	 * The frame is a picture with a hole where the monitor's own picture is, lying over the pane:
	 * a rendered monitor (art/scripts/monitor.py; Andreas chose it over a photo of his own desk,
	 * docs/VARIANTS.md). Where the hole lies comes from art/scripts/export_monitor.mjs.
	 *
	 * A project on the screen is not in the list under it (ProjectIndex.svelte), so its role and
	 * what it is built with stand here.
	 */
	let { locale, screens }: { locale: Locale; screens: ProjectScreen[] } = $props();

	const around = { src: '/projects/monitor', width: 1600, height: 1015, hole: { left: 7.18, top: 6.57, width: 85.64, height: 56.7 } };
	/** The styles below switch between at most this many tabs. */
	const MOST = 6;

	const words = $derived(DICTIONARY[locale].cases);
	const shown = $derived(screens.slice(0, MOST));
	/** Seconds for one pass down the page: longer for a longer page, at a pace that can be read. */
	const pace = (screen: ProjectScreen['screen']) => Math.max(6, Math.round((screen.height / screen.width - around.hole.height / around.hole.width / (around.width / around.height)) * 11));
</script>

{#if shown.length > 0}
	<section class="showcase reveal mt-8 md:mt-12" aria-labelledby="showcase-title">
		<h2 id="showcase-title" class="sr-only">{words.screen}</h2>
		{#each shown as item, n (item.slug)}
			<input class="sr-only" type="radio" name="showcase" id="show-{n}" checked={n === 0} aria-label={item.title} />
		{/each}

		<div class="wide">
			<div class="frame" style:aspect-ratio="{around.width} / {around.height}">
				<div class="screen" style:left="{around.hole.left}%" style:top="{around.hole.top}%" style:width="{around.hole.width}%" style:height="{around.hole.height}%">
					{#each shown as item (item.slug)}
						<div class="pane">
							<img
								src={item.screen.src}
								alt={item.screen.alt}
								width={item.screen.width}
								height={item.screen.height}
								loading="lazy"
								decoding="async"
								class="late"
								style:--pace="{pace(item.screen)}s"
							/>
						</div>
					{/each}
				</div>
				<picture aria-hidden="true">
					<source srcset="{around.src}.avif" type="image/avif" />
					<img src="{around.src}.webp" alt="" width={around.width} height={around.height} loading="lazy" decoding="async" class="late" />
				</picture>
			</div>
		</div>

		<div class="tabs" aria-hidden="true">
			{#each shown as item, n (item.slug)}
				<label for="show-{n}">{item.title}</label>
			{/each}
		</div>

		<div class="about">
			{#each shown as item (item.slug)}
				<div class="info">
					<h3 class="font-display text-xl font-bold text-heading md:text-2xl">{item.title}</h3>
					<p class="mt-1.5 text-muted">{item.summary}</p>
					<p class="mt-2 text-caption leading-normal text-muted"><span class="text-ink">{item.role}</span><br />{item.tech.join(', ')}</p>
					{#if item.href}
						<p class="mt-1">
							<a href={item.href} rel={item.external ? 'noopener' : undefined} class="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4">
								{item.external ? words.toSite : words.toCase} <span class="sr-only">{item.title}</span>
							</a>
						</p>
					{/if}
				</div>
			{/each}
		</div>
	</section>
{/if}

<style lang="postcss">
	@reference '../../app.css';

	.showcase {
		display: grid;
		justify-items: center;
	}

	/* The room the monitor is sized against: the frame is wider than it on a phone. */
	.wide {
		width: 100%;
	}

	.frame {
		position: relative;
		width: min(100%, --spacing(240));
		margin-inline: auto;
	}

	/* On a phone the monitor is wider than the page, so its picture is as large as the page allows
	   (main clips what sticks out). */
	@media (width < theme(--breakpoint-md)) {
		.frame {
			width: 122%;
			margin-inline: -11%;
		}
	}

	/* The monitor's own picture: the pane behind the hole. Its size is what the page scrolls in. */
	.screen {
		position: absolute;
		overflow: hidden;
		container-type: size;
		background: var(--color-glass);
	}

	.frame > picture,
	.frame > picture img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.pane,
	.info {
		display: none;
	}

	.pane img {
		display: block;
		width: 100%;
		height: auto;
		animation: browse var(--pace) ease-in-out 1.2s infinite alternate;
	}

	/* Down the page until its foot stands on the foot of the screen, and back. */
	@keyframes browse {
		to {
			translate: 0 calc(-100% + 100cqh);
		}
	}

	:global([data-motion='off']) .pane img {
		animation: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.pane img {
			animation: none;
		}
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: --spacing(2);
		justify-content: center;
		/* The foot's shadow is part of the picture: the tabs stand close under the foot. */
		margin-top: --spacing(-2);
	}

	label {
		display: inline-flex;
		/* 44 px, for a finger. */
		height: --spacing(11);
		align-items: center;
		padding-inline: --spacing(4);
		border: var(--hairline) solid var(--color-edge);
		border-radius: var(--radius-pill);
		background: var(--color-paper);
		color: var(--color-ink);
		font-size: var(--text-caption);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 200ms ease-out,
			color 200ms ease-out,
			border-color 200ms ease-out;
	}

	label:hover {
		border-color: var(--color-muted);
	}

	.about {
		max-width: --spacing(152);
		margin-top: --spacing(5);
		text-align: center;
	}

	/* Which tab is on: the nth input shows the nth pane and the nth text, and marks the nth label. */
	.showcase:has(> input:nth-of-type(1):checked) :is(.pane, .info):nth-child(1),
	.showcase:has(> input:nth-of-type(2):checked) :is(.pane, .info):nth-child(2),
	.showcase:has(> input:nth-of-type(3):checked) :is(.pane, .info):nth-child(3),
	.showcase:has(> input:nth-of-type(4):checked) :is(.pane, .info):nth-child(4),
	.showcase:has(> input:nth-of-type(5):checked) :is(.pane, .info):nth-child(5),
	.showcase:has(> input:nth-of-type(6):checked) :is(.pane, .info):nth-child(6) {
		display: block;
	}

	.showcase:has(> input:nth-of-type(1):checked) label:nth-child(1),
	.showcase:has(> input:nth-of-type(2):checked) label:nth-child(2),
	.showcase:has(> input:nth-of-type(3):checked) label:nth-child(3),
	.showcase:has(> input:nth-of-type(4):checked) label:nth-child(4),
	.showcase:has(> input:nth-of-type(5):checked) label:nth-child(5),
	.showcase:has(> input:nth-of-type(6):checked) label:nth-child(6) {
		border-color: var(--color-night);
		background: var(--color-night);
		color: var(--color-highlight);
	}

	.showcase:has(> input:nth-of-type(1):focus-visible) label:nth-child(1),
	.showcase:has(> input:nth-of-type(2):focus-visible) label:nth-child(2),
	.showcase:has(> input:nth-of-type(3):focus-visible) label:nth-child(3),
	.showcase:has(> input:nth-of-type(4):focus-visible) label:nth-child(4),
	.showcase:has(> input:nth-of-type(5):focus-visible) label:nth-child(5),
	.showcase:has(> input:nth-of-type(6):focus-visible) label:nth-child(6) {
		outline: calc(var(--hairline) * 2) solid var(--color-accent);
		outline-offset: calc(var(--hairline) * 2);
	}
</style>
