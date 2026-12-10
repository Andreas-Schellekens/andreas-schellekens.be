<script lang="ts">
	import type { CaseCardContent } from '#lib/content/schema.ts';
	import type { Dictionary } from '#lib/i18n.ts';

	/**
	 * The facts every case answers in the same order, on the card and above the fold of the case
	 * page: what Andreas did (role), with what (tech) and what came out of it (result).
	 */
	let { work, words, results = true }: { work: Pick<CaseCardContent, 'role' | 'tech' | 'result'>; words: Dictionary['cases']; results?: boolean } = $props();
</script>

<dl class="grid gap-x-8 gap-y-4 text-caption leading-normal md:text-base">
	<div>
		<dt class="text-sm text-muted">{words.role}</dt>
		<dd class="mt-1 text-ink">{work.role}</dd>
	</div>
	<div>
		<dt class="text-sm text-muted">{words.tech}</dt>
		<dd class="mt-1">
			<!-- A list for a screen reader, a line of text for the eye: the commas are drawn by CSS. -->
			<ul class="flex flex-wrap gap-x-1.5 text-ink">
				{#each work.tech as item (item)}
					<li class="not-last:after:content-[',']">{item}</li>
				{/each}
			</ul>
		</dd>
	</div>
	{#if results}
		<div>
			<dt class="text-sm text-muted">{words.result}</dt>
			<dd class="mt-1 text-ink">{work.result}</dd>
		</div>
	{/if}
</dl>
