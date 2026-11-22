<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';

	/**
	 * Over mij under the stage: the journey as a road with its stops (the site's own idea, once
	 * more: DECISIONS.md 2026-11-22), then why, the ambitions and the skills. All from the content
	 * file's frontmatter. The lit marker on the road is CSS only: it sticks to the middle of the
	 * screen while the road scrolls past, so it travels the road as the visitor reads.
	 */
	let { content }: { content: AboutContent } = $props();

	const h2 = 'font-display text-[clamp(1.625rem,2.6vw,2.25rem)] leading-tight font-bold tracking-[-0.01em] text-heading';
</script>

<!-- Wide screens: the road on the left, and why beside it, staying in view while the road scrolls. -->
<div data-part="top" class="mt-14 md:mt-20 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-x-24">
	<section aria-labelledby="journey">
		<h2 id="journey" class={h2}>{content.journey.title}</h2>
		<ol class="road mt-8 md:mt-10">
			<li class="marker" aria-hidden="true"><span></span></li>
			{#each content.journey.stops as stop (stop.title)}
				<li class="stop reveal">
					<p class="text-sm text-muted tabular-nums">{stop.period}</p>
					<h3 class="mt-1.5 font-display text-xl leading-snug font-bold text-heading md:text-2xl">{stop.title}</h3>
					<p class="mt-2 max-w-[38rem] leading-relaxed text-ink">{stop.text}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section aria-labelledby="why" data-part="why" class="reveal mt-16 md:mt-24 lg:sticky lg:top-28 lg:mt-0 lg:self-start">
		<h2 id="why" class={h2}>{content.why.title}</h2>
		<p class="mt-5 max-w-[46rem] text-[1.1875rem] leading-[1.6] text-ink md:text-[1.375rem]">{content.why.text}</p>
	</section>
</div>

<!-- Three ambitions and the skills: plain lists. No cards, numbers or pills: none of them added anything the words did not say. -->
<section aria-labelledby="ambitions" data-part="ambitions" class="mt-16 md:mt-24">
	<h2 id="ambitions" class={h2}>{content.ambitions.title}</h2>
	<ul class="mt-6 max-w-3xl border-b border-line md:mt-8">
		{#each content.ambitions.items as item (item)}
			<li class="reveal border-t border-line py-4 text-[17px] leading-relaxed text-ink md:py-5 md:text-lg">{item}</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="skills" data-part="skills" class="mt-16 md:mt-24">
	<h2 id="skills" class={h2}>{content.skills.title}</h2>
	<p class="mt-3 max-w-[38rem] leading-relaxed text-muted">{content.skills.intro}</p>
	<dl class="mt-6 grid max-w-5xl gap-x-16 border-b border-line md:mt-8 md:grid-cols-2">
		{#each content.skills.groups as group (group.title)}
			<div class="reveal border-t border-line py-4">
				<dt class="font-semibold text-heading">{group.title}</dt>
				<dd class="mt-1 leading-relaxed text-ink">{group.items.join(', ')}</dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	/* The road: a pale line with a dashed centre, like the route in the navigation. */
	.road {
		position: relative;
		padding-left: 2.5rem;
	}

	.road::before,
	.road::after {
		content: '';
		position: absolute;
		top: 0.25rem;
		bottom: 0.25rem;
		left: 0.4375rem;
	}

	.road::before {
		width: 7px;
		border-radius: 9999px;
		background: var(--color-line);
	}

	.road::after {
		left: calc(0.4375rem + 3px);
		width: 1px;
		background: repeating-linear-gradient(to bottom, var(--color-paper) 0 3px, transparent 3px 7px);
	}

	.stop {
		position: relative;
	}

	.stop + .stop {
		margin-top: 2.25rem;
	}

	/* A stop on the road: the ring of the navigation's dots. */
	.stop::before {
		content: '';
		position: absolute;
		z-index: 1;
		top: 0.125rem;
		left: calc(-2.5rem + 0.4375rem + 3.5px - 0.375rem);
		width: 0.75rem;
		height: 0.75rem;
		border: 2px solid var(--color-muted);
		border-radius: 9999px;
		background: var(--color-paper);
	}

	/* The car's light. No height of its own; sticky keeps it at mid-screen while it is on the road. */
	.marker {
		position: sticky;
		z-index: 2;
		top: 50svh;
		height: 0;
	}

	.marker span {
		position: absolute;
		top: -0.375rem;
		left: calc(-2.5rem + 0.4375rem + 3.5px - 0.375rem);
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 9999px;
		background: var(--color-ember);
		box-shadow: 0 0 14px 3px oklch(53.5% 0.152 34 / 0.5);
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
