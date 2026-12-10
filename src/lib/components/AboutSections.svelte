<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';
	import { LANDMARK } from '#lib/stage/scene.ts';
	import type { Locale } from '#lib/stops.ts';
	import Offroad from './Offroad.svelte';

	/**
	 * Over mij under the stage: first "Onderweg" (his photo, the radio, the glovebox), then the journey as a road with its stops, why as the stop's band (with
	 * the house and workshop of the scene), the ambitions as the road ahead and the skills on a
	 * panel. All from the content file's frontmatter. The lit marker on the road is CSS only: it
	 * sticks to the middle of the screen while the road scrolls past, so it travels the road as the
	 * visitor reads. With motion on, GSAP fills the road behind it and brings each stop in
	 * (motion/page.ts); without it the road and its stops simply stand there.
	 */
	let { content, locale }: { content: AboutContent; locale: Locale } = $props();

	const building = LANDMARK.about?.image.x1.avif;
</script>

<!-- Onderweg comes first: Andreas wanted the radio at the top of the page, not hidden below it. -->
{#if content.offroad}
	<Offroad content={content.offroad} {locale} />
{/if}

<!-- On wide screens the title stands left and stays in view while its road or list scrolls past on the right. -->
<section aria-labelledby="journey" class="{content.offroad ? 'mt-16 md:mt-24' : 'mt-14 md:mt-20'} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
	<h2 id="journey" class="title-2 marking lg:sticky lg:top-24 lg:self-start">{content.journey.title}</h2>
	<ol class="road mt-8 max-w-3xl md:mt-10 lg:mt-0">
		<li class="driven" aria-hidden="true"></li>
		<li class="marker" aria-hidden="true"><span></span></li>
		{#each content.journey.stops as stop (stop.title)}
			<li class="stop">
				<span class="ring" aria-hidden="true"></span>
				<p class="plate tabular-nums">{stop.period}</p>
				<h3 class="rise mt-2 font-display text-xl leading-snug font-bold text-heading md:text-2xl">{stop.title}</h3>
				<p class="rise mt-2 max-w-measure leading-relaxed text-ink">{stop.text}</p>
			</li>
		{/each}
	</ol>
</section>

<section aria-labelledby="why" class="band mt-16 md:mt-24" style:--band-image={building ? `url(${building})` : undefined}>
	<h2 id="why" class="title-2 marking md:text-title-statement">{content.why.title}</h2>
	<p data-rise class="mt-5 max-w-statement text-lead-statement leading-statement md:max-w-[min(var(--container-statement),52%)]">{content.why.text}</p>
</section>

<!-- The ambitions are the road ahead: a dashed line, not yet driven, with a ring at each. -->
<section aria-labelledby="ambitions" class="mt-16 md:mt-24 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
	<h2 id="ambitions" class="title-2 marking lg:sticky lg:top-24 lg:self-start">{content.ambitions.title}</h2>
	<ul class="ahead mt-6 max-w-3xl md:mt-8 lg:mt-0">
		{#each content.ambitions.items as item (item)}
			<li class="reveal text-list leading-relaxed text-ink">{item}</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="skills" class="panel mt-16 md:mt-24">
	<h2 id="skills" class="title-2 marking">{content.skills.title}</h2>
	<p data-rise class="mt-3 max-w-measure leading-relaxed text-muted">{content.skills.intro}</p>
	<dl class="mt-6 grid max-w-5xl gap-x-16 border-b border-line-strong md:mt-8 md:grid-cols-2">
		{#each content.skills.groups as group (group.title)}
			<div class="reveal border-t border-line-strong py-4">
				<dt class="plate">{group.title}</dt>
				<dd class="mt-2 leading-relaxed text-ink">{group.items.join(', ')}</dd>
			</div>
		{/each}
	</dl>
</section>

<style lang="postcss">
	@reference '../../app.css';

	/* The road: a pale line with a dashed centre, like the route in the navigation. */
	.road {
		position: relative;
		padding-left: --spacing(10);
		/* Room under the last stop, so the light comes to rest on the end of the road, not past it. */
		padding-bottom: --spacing(3);
	}

	.road::before,
	.road::after {
		content: '';
		position: absolute;
		top: --spacing(1);
		bottom: --spacing(1);
		left: --spacing(1.75);
	}

	.road::before {
		width: calc(var(--hairline) * 7);
		border-radius: var(--radius-pill);
		background: var(--color-line);
	}

	.road::after {
		left: calc(--spacing(1.75) + calc(var(--hairline) * 3));
		width: var(--hairline);
		background: repeating-linear-gradient(to bottom, var(--color-paper) 0 calc(var(--hairline) * 3), transparent calc(var(--hairline) * 3) calc(var(--hairline) * 7));
	}

	/* The road already driven: grows from the top to the car's light (motion/page.ts). */
	.driven {
		position: absolute;
		top: --spacing(1);
		bottom: --spacing(1);
		left: calc(--spacing(1.75) + calc(var(--hairline) * 2));
		width: calc(var(--hairline) * 3);
		border-radius: var(--radius-pill) var(--radius-pill) 0 0;
		background: var(--color-heading);
		transform: scaleY(0);
		transform-origin: top;
	}

	.stop {
		position: relative;
	}

	.stop + .stop {
		margin-top: --spacing(9);
	}

	/* A stop on the road: the ring of the navigation's dots. */
	.ring {
		position: absolute;
		z-index: 1;
		top: --spacing(0.5);
		left: calc(--spacing(-10) + --spacing(1.75) + calc(var(--hairline) * 3.5) - --spacing(1.5));
		width: --spacing(3);
		height: --spacing(3);
		border: calc(var(--hairline) * 2) solid var(--color-muted);
		border-radius: var(--radius-pill);
		background: var(--color-paper);
		transition:
			background-color 200ms ease-out,
			border-color 200ms ease-out;
	}

	/* The light has passed this stop. */
	.stop:global(.passed) > .ring {
		border-color: var(--color-heading);
		background: var(--color-heading);
	}

	/* The car's light. No height of its own; sticky keeps it at mid-screen while it is on the road. */
	.marker {
		position: sticky;
		z-index: 2;
		top: 50svh;
		height: 0;
	}

	/* At rest it lies on the first stop's ring (0.5rem down the road), not above it. */
	.marker span {
		position: absolute;
		top: --spacing(0.5);
		left: calc(--spacing(-10) + --spacing(1.75) + calc(var(--hairline) * 3.5) - --spacing(1.5));
		width: --spacing(3);
		height: --spacing(3);
		border-radius: var(--radius-pill);
		background: var(--color-accent);
		box-shadow: 0 0 --spacing(3.5) calc(var(--hairline) * 3) --alpha(var(--color-accent) / 50%);
	}

	.ahead {
		position: relative;
		padding-left: --spacing(10);
	}

	.ahead::before {
		content: '';
		position: absolute;
		top: --spacing(3);
		bottom: --spacing(3);
		left: calc(--spacing(1.75) + calc(var(--hairline) * 2));
		width: calc(var(--hairline) * 3);
		background: repeating-linear-gradient(to bottom, var(--color-line-strong) 0 --spacing(2.5), transparent --spacing(2.5) --spacing(4.5));
	}

	.ahead li {
		position: relative;
		padding: --spacing(2.5) 0;
	}

	.ahead li::before {
		content: '';
		position: absolute;
		top: --spacing(4.2);
		left: calc(--spacing(-10) + --spacing(1.75) + calc(var(--hairline) * 3.5) - --spacing(1.5));
		width: --spacing(3);
		height: --spacing(3);
		border: calc(var(--hairline) * 2) solid var(--color-muted);
		border-radius: var(--radius-pill);
		background: var(--color-paper);
	}

	/* Motion off: no travelling light. */
	:global([data-motion='off']) .marker {
		display: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.marker {
			display: none;
		}
	}
</style>
