<script lang="ts">
	import type { ProjectScreen } from '#lib/content/cases.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';

	/**
	 * The screen of Projecten (Andreas, 2026-12-04): a monitor that looks at the sites he built. Each
	 * project with a `screen` in its content file is a tab; its site, one long picture, scrolls past
	 * in the monitor, and its name, one sentence and the way on stand under it.
	 *
	 * The tabs are radio inputs and need no script; the scrolling is one CSS animation of a transform
	 * (off with motion off), and a picture loads when its tab is first shown, never before the first
	 * paint (`late` in app.css). Pictures, never the live sites: an embedded site is another host,
	 * which the privacy page rules out.
	 *
	 * Each input sits inside its own tab: a click on a tab focuses its input, and the browser scrolls a
	 * focused input into view, so an input anywhere else makes the page jump (Andreas, 2026-12-11).
	 * The two arrows are buttons that check the neighbouring input without focusing it; they need
	 * script and are hidden without it.
	 *
	 * That there are several projects is said above the monitor, and the tabs stand there too
	 * (`tabs`: above or below; Andreas found them hidden under it).
	 *
	 * The frame is a picture with a hole where the monitor's own picture is, lying over the pane:
	 * a rendered monitor (art/scripts/monitor.py; Andreas chose it over a photo of his own desk,
	 * docs/VARIANTS.md). Where the hole lies comes from art/scripts/export_monitor.mjs.
	 *
	 * A project on the screen is not in the list under it (ProjectIndex.svelte), so its role and
	 * what it is built with stand here.
	 */
	let { locale, screens, tabs = 'above' }: { locale: Locale; screens: ProjectScreen[]; tabs?: 'above' | 'below' } = $props();

	const around = { src: '/projects/monitor', width: 1600, height: 1015, hole: { left: 7.18, top: 6.57, width: 85.64, height: 56.7 } };
	/** The styles below switch between at most this many tabs. */
	const MOST = 6;

	const words = $derived(DICTIONARY[locale].cases);
	const shown = $derived(screens.slice(0, MOST));
	/** Seconds for one pass down the page: longer for a longer page, at a pace that can be read. */
	const pace = (screen: ProjectScreen['screen']) => Math.max(6, Math.round((screen.height / screen.width - around.hole.height / around.hole.width / (around.width / around.height)) * 11));

	let section: HTMLElement | undefined = $state();

	/** To the project before or after the one shown, round the ends. No focus moves, so nothing scrolls. */
	function step(by: number) {
		const inputs = [...(section?.querySelectorAll<HTMLInputElement>('input[name="showcase"]') ?? [])];
		const at = inputs.findIndex((input) => input.checked);
		const to = inputs[(at + by + inputs.length) % inputs.length];
		if (to) to.checked = true;
	}
</script>

{#snippet arrow(d: string)}
	<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path {d} /></svg>
{/snippet}

{#if shown.length > 0}
	<section bind:this={section} class="showcase reveal mt-8 md:mt-12" data-tabs={tabs} aria-labelledby="showcase-title">
		<h2 id="showcase-title" class="text-caption font-semibold text-heading">
			{words.screen}{#if shown.length > 1}<span class="font-normal text-muted">: {words.screenCount(shown.length)}</span>{/if}
		</h2>

		<fieldset class="tabs">
			<legend class="sr-only">{words.screenPick}</legend>
			{#each shown as item, n (item.slug)}
				<label><input class="sr-only" type="radio" name="showcase" checked={n === 0} />{item.title}</label>
			{/each}
		</fieldset>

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

		<div class="about">
			{#if shown.length > 1}
				<button type="button" class="step prev" aria-label={words.previous} onclick={() => step(-1)}>{@render arrow('M13 8H3M7 4 3 8l4 4')}</button>
				<button type="button" class="step next" aria-label={words.next} onclick={() => step(1)}>{@render arrow('M3 8h10M9 4l4 4-4 4')}</button>
			{/if}
			<div aria-live="polite">
				{#each shown as item, n (item.slug)}
					<div class="info">
						{#if shown.length > 1}
							<p class="text-label font-medium text-muted tabular-nums">{n + 1} / {shown.length}</p>
						{/if}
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
		/* The description of a picture that does not come. */
		color: var(--color-on-night);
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

	/* The tabs: above the monitor, so the projects are seen before it, or under its foot. */
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: --spacing(2);
		justify-content: center;
		margin-top: --spacing(3);
	}

	.wide {
		margin-top: --spacing(6);
	}

	[data-tabs='below'] .tabs {
		order: 1;
		/* The foot's shadow is part of the picture: the tabs stand close under the foot. */
		margin-top: --spacing(-2);
	}

	[data-tabs='below'] .about {
		order: 2;
	}

	label {
		position: relative;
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

	label:has(input:checked) {
		border-color: var(--color-night);
		background: var(--color-night);
		color: var(--color-highlight);
	}

	label:has(input:focus-visible) {
		outline: calc(var(--hairline) * 2) solid var(--color-accent);
		outline-offset: calc(var(--hairline) * 2);
	}

	.about {
		position: relative;
		width: 100%;
		max-width: --spacing(152);
		text-align: center;
	}

	[data-tabs='below'] .about {
		margin-top: --spacing(5);
	}

	/* The arrows stand left and right of the project's name. They need script. */
	.step {
		position: absolute;
		top: 0;
		display: none;
		width: --spacing(11);
		height: --spacing(11);
		align-items: center;
		justify-content: center;
		border: var(--hairline) solid var(--color-edge);
		border-radius: var(--radius-pill);
		background: var(--color-paper);
		color: var(--color-ink);
		transition: border-color 200ms ease-out;
	}

	:global(.js) .step {
		display: inline-flex;
	}

	.step:hover {
		border-color: var(--color-muted);
	}

	.prev {
		left: 0;
	}

	.next {
		right: 0;
	}

	/* The name and its count keep clear of the arrows. */
	.info > :is(p:first-child, h3) {
		margin-inline: --spacing(13);
	}

	/* Which tab is on: the nth input shows the nth pane and the nth text. */
	.showcase:has(label:nth-of-type(1) input:checked) :is(.pane, .info):nth-child(1),
	.showcase:has(label:nth-of-type(2) input:checked) :is(.pane, .info):nth-child(2),
	.showcase:has(label:nth-of-type(3) input:checked) :is(.pane, .info):nth-child(3),
	.showcase:has(label:nth-of-type(4) input:checked) :is(.pane, .info):nth-child(4),
	.showcase:has(label:nth-of-type(5) input:checked) :is(.pane, .info):nth-child(5),
	.showcase:has(label:nth-of-type(6) input:checked) :is(.pane, .info):nth-child(6) {
		display: block;
	}
</style>
