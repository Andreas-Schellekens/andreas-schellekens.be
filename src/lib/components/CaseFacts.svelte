<script lang="ts">
	import type { CaseCardContent } from '#lib/content/schema.ts';
	import type { Dictionary } from '#lib/i18n.ts';

	/**
	 * The facts every case answers in the same order, on the card and above the fold of the case
	 * page: what Andreas did (role), with what (tech) and what came out of it (result).
	 */
	let { work, words, results = true }: { work: Pick<CaseCardContent, 'role' | 'tech' | 'result'>; words: Dictionary['cases']; results?: boolean } = $props();
</script>

<dl class="grid gap-x-8 gap-y-4 text-[15px] leading-[1.5] md:text-base">
	<div>
		<dt class="text-[13px] font-semibold tracking-[0.09em] text-muted uppercase">{words.role}</dt>
		<dd class="mt-1 text-ink">{work.role}</dd>
	</div>
	<div>
		<dt class="text-[13px] font-semibold tracking-[0.09em] text-muted uppercase">{words.tech}</dt>
		<dd class="mt-1.5">
			<ul class="flex flex-wrap gap-1.5">
				{#each work.tech as item (item)}
					<li class="rounded-full border border-line px-3 py-0.5 text-sm font-medium text-heading">{item}</li>
				{/each}
			</ul>
		</dd>
	</div>
	{#if results}
		<div>
			<dt class="text-[13px] font-semibold tracking-[0.09em] text-muted uppercase">{words.result}</dt>
			<dd class="mt-1 text-ink">{work.result}</dd>
		</div>
	{/if}
</dl>
