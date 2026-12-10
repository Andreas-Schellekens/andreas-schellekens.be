<script lang="ts">
	import type { HomeContent } from '#lib/content/schema.ts';

	/**
	 * Home under the landscape: how Andreas works, as three numbered steps along a stretch of road
	 * (side by side on wide screens, one under the other on a phone). From the content file's frontmatter.
	 * With motion on the road draws with the scroll and the numbers pop up (motion/page.ts).
	 */
	let { steps }: { steps: HomeContent['steps'] } = $props();
</script>

<section aria-labelledby="how" class="mt-6 md:mt-10">
	<h2 id="how" class="title-2 marking">{steps.title}</h2>
	<p data-rise class="mt-3 max-w-lead text-body-lg leading-lead text-muted md:text-intro">{steps.intro}</p>
	<ol data-draw class="steps mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
		{#each steps.items as step, i (step.title)}
			<li class="step reveal">
				<p data-pop class="number" aria-hidden="true">{i + 1}</p>
				<h3 class="mt-4 font-display text-xl leading-snug font-bold text-heading md:text-2xl">{step.title}</h3>
				<p class="mt-2 max-w-104 leading-relaxed text-ink">{step.text}</p>
			</li>
		{/each}
	</ol>
</section>

<style lang="postcss">
	@reference '../../app.css';

	.steps {
		position: relative;
	}

	/* Each number is a stop: a ring with the number in it, on the road that runs through all three. */
	.number {
		position: relative;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: --spacing(12);
		height: --spacing(12);
		border: calc(var(--hairline) * 2) solid var(--color-muted);
		border-radius: var(--radius-pill);
		background: var(--color-paper);
		font-family: var(--font-display);
		font-size: var(--text-base);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--color-heading);
	}

	/* The road: down the left on a phone, across the top on wide screens. */
	.steps::before {
		content: '';
		position: absolute;
		top: --spacing(6);
		bottom: --spacing(6);
		left: calc(--spacing(6) - calc(var(--hairline) * 3.5));
		width: calc(var(--hairline) * 7);
		border-radius: var(--radius-pill);
		background: var(--color-line);
		transform: scaleY(var(--drawn, 1));
		transform-origin: top left;
	}

	.step {
		position: relative;
		padding-left: --spacing(17);
	}

	.step .number {
		position: absolute;
		left: 0;
		top: --spacing(-1.5);
	}

	.step :global(h3) {
		margin-top: 0;
	}

	@media (width >= theme(--breakpoint-md)) {
		.steps::before {
			top: calc(--spacing(6) - calc(var(--hairline) * 3.5));
			bottom: auto;
			left: --spacing(6);
			right: --spacing(6);
			width: auto;
			height: calc(var(--hairline) * 7);
			transform: scaleX(var(--drawn, 1));
		}

		.step {
			padding-left: 0;
			padding-top: --spacing(17);
		}

		.step .number {
			top: 0;
		}
	}
</style>
