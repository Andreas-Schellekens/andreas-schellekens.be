<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';

	/**
	 * The skills of Over mij, as a signpost: a pole, and each group a sign that points at what it
	 * holds. Andreas found the list on a panel dull and no longer of this site and picked this from
	 * three looks (2026-12-11: "a wil ik", docs/VARIANTS.md).
	 *
	 * The looks he did not pick stay behind a switch until they are in a commit that file can name:
	 * `?skills=b` number plates, `?skills=c` a large index, `?skills=list` the list as it was. The
	 * switch is read on the client only (the page is prerendered), so the signpost is what is built.
	 */
	let { content }: { content: AboutContent['skills'] } = $props();

	type Look = 'list' | 'signs' | 'plates' | 'index';
	const LOOKS: Record<string, Look> = { a: 'signs', b: 'plates', c: 'index', list: 'list' };

	let look = $state<Look>('signs');
	$effect(() => {
		look = LOOKS[new URLSearchParams(location.search).get('skills') ?? ''] ?? 'signs';
	});

	const number = (n: number) => String(n + 1).padStart(2, '0');
</script>

<section aria-labelledby="skills" class="mt-16 md:mt-24 {look === 'list' || look === 'plates' ? 'panel' : ''}">
	<h2 id="skills" class="title-2 marking">{content.title}</h2>
	<p data-rise class="mt-3 max-w-measure leading-relaxed text-muted">{content.intro}</p>

	{#if look === 'signs'}
		<!-- A signpost: each group is a sign on the pole, pointing at what it holds. -->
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
	{:else if look === 'plates'}
		<!-- Number plates: every skill is a plate, a row per group. -->
		<dl class="mt-6 border-b border-line-strong md:mt-8">
			{#each content.groups as group (group.title)}
				<div class="reveal grid gap-x-8 gap-y-3 border-t border-line-strong py-5 md:grid-cols-project-index md:items-baseline">
					<dt class="font-semibold text-heading">{group.title}</dt>
					<dd>
						<ul class="flex flex-wrap gap-2">
							{#each group.items as item (item)}
								<li class="tag">{item}</li>
							{/each}
						</ul>
					</dd>
				</div>
			{/each}
		</dl>
	{:else if look === 'index'}
		<!-- A large index: the group small and numbered, what it holds in the display face. -->
		<dl class="mt-8 border-b border-line-strong md:mt-10">
			{#each content.groups as group, n (group.title)}
				<div class="reveal grid gap-x-8 gap-y-2 border-t border-line-strong py-6 md:grid-cols-project-index md:items-baseline md:py-8">
					<dt class="text-muted"><span class="mr-3 text-label font-medium tabular-nums">{number(n)}</span>{group.title}</dt>
					<dd class="font-display text-title-card leading-tight font-bold tracking-title wrap-break-word text-heading hyphens-auto">
						{#each group.items as item, i (item)}<span class="mr-2.5 inline-block max-w-full">{item}{#if i < group.items.length - 1}<span class="ml-2.5 text-unlit" aria-hidden="true">/</span><span class="sr-only">, </span>{/if}</span>{/each}
					</dd>
				</div>
			{/each}
		</dl>
	{:else}
		<dl class="mt-6 grid max-w-5xl gap-x-16 border-b border-line-strong md:mt-8 md:grid-cols-2">
			{#each content.groups as group (group.title)}
				<div class="reveal border-t border-line-strong py-4">
					<dt class="plate">{group.title}</dt>
					<dd class="mt-2 leading-relaxed text-ink">{group.items.join(', ')}</dd>
				</div>
			{/each}
		</dl>
	{/if}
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

	/* A number plate: white, a dark edge and the band at its left end. */
	.tag {
		padding: --spacing(1.5) --spacing(3);
		border: calc(var(--hairline) * 1.5) solid var(--color-night);
		border-inline-start: --spacing(2) solid var(--color-brand);
		border-radius: var(--radius-sm);
		background: var(--color-highlight);
		color: var(--color-night);
		font-weight: 600;
		line-height: 1.25;
	}
</style>
