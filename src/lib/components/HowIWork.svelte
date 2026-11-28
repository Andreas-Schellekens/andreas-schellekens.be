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
	<p data-rise class="mt-3 max-w-[40rem] text-[17px] leading-[1.55] text-muted md:text-[1.1875rem]">{steps.intro}</p>
	<ol data-draw class="steps mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
		{#each steps.items as step, i (step.title)}
			<li class="step reveal">
				<p data-pop class="number" aria-hidden="true">{i + 1}</p>
				<h3 class="mt-4 font-display text-xl leading-snug font-bold text-heading md:text-2xl">{step.title}</h3>
				<p class="mt-2 max-w-[26rem] leading-relaxed text-ink">{step.text}</p>
			</li>
		{/each}
	</ol>
</section>

<style>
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
		width: 3rem;
		height: 3rem;
		border: 2px solid var(--color-muted);
		border-radius: 9999px;
		background: var(--color-paper);
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--color-heading);
	}

	/* The road: down the left on a phone, across the top on wide screens. */
	.steps::before {
		content: '';
		position: absolute;
		top: 1.5rem;
		bottom: 1.5rem;
		left: calc(1.5rem - 3.5px);
		width: 7px;
		border-radius: 9999px;
		background: var(--color-line);
		transform: scaleY(var(--drawn, 1));
		transform-origin: top left;
	}

	.step {
		position: relative;
		padding-left: 4.25rem;
	}

	.step .number {
		position: absolute;
		left: 0;
		top: -0.375rem;
	}

	.step :global(h3) {
		margin-top: 0;
	}

	@media (min-width: 48rem) {
		.steps::before {
			top: calc(1.5rem - 3.5px);
			bottom: auto;
			left: 1.5rem;
			right: 1.5rem;
			width: auto;
			height: 7px;
			transform: scaleX(var(--drawn, 1));
		}

		.step {
			padding-left: 0;
			padding-top: 4.25rem;
		}

		.step .number {
			top: 0;
		}
	}
</style>
