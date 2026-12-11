<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';

	/**
	 * The skills of Over mij, as a signpost: a pole, and each group a sign that points at what it
	 * holds. Andreas found the list on a panel dull and no longer of this site and picked this from
	 * three looks (2026-12-11: "a wil ik"). The other two and the list as it was are in commit
	 * 218be13 (docs/VARIANTS.md).
	 *
	 * A sign is not a link: no arrow on it and nothing on hover.
	 */
	let { content }: { content: AboutContent['skills'] } = $props();
</script>

<section aria-labelledby="skills" class="mt-16 md:mt-24">
	<h2 id="skills" class="title-2 marking">{content.title}</h2>
	<p data-rise class="mt-3 max-w-measure leading-relaxed text-muted">{content.intro}</p>
	<ul class="post mt-8 md:mt-10">
		{#each content.groups as group (group.title)}
			<li class="reveal sign">
				<h3 class="shrink-0 font-display text-lg leading-snug font-bold text-on-night">{group.title}</h3>
				<ul class="flex flex-wrap gap-x-2.5 gap-y-1 leading-snug text-on-night-soft">
					{#each group.items as item, i (item)}
						<li>{item}{#if i < group.items.length - 1}<span class="ml-2.5 text-unlit" aria-hidden="true">·</span>{/if}</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
</section>

<style lang="postcss">
	@reference '../../app.css';

	/* The pole the signs hang on; it stands a little taller and lower than they do. */
	.post {
		display: grid;
		justify-items: start;
		gap: --spacing(3);
		padding-block: --spacing(4) --spacing(10);
		border-inline-start: --spacing(1.5) solid var(--color-metal);
	}

	/* A direction sign: a dark plate as long as what it says, with a point at its far end. */
	.sign {
		display: grid;
		gap: --spacing(1.5);
		max-width: 100%;
		padding: --spacing(3.5) --spacing(10) --spacing(4) --spacing(5);
		background: var(--color-night);
		clip-path: polygon(0 0, calc(100% - --spacing(6)) 0, 100% 50%, calc(100% - --spacing(6)) 100%, 0 100%);
	}

	@media (width >= theme(--breakpoint-md)) {
		.sign {
			display: flex;
			align-items: baseline;
			gap: --spacing(6);
			padding-block: --spacing(3.5);
		}
	}
</style>
