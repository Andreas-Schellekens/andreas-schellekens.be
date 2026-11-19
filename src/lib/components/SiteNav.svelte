<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import { STOPS, stopHref, type Locale, type StopId } from '#lib/stops.ts';

	let { locale, current }: { locale: Locale; current: StopId } = $props();
</script>

<!--
	The route as the primary navigation: the stops in driving order, the current one lit.
	Eager code preload: the four stop routes are tiny, so a click never waits for a chunk.
-->
<nav aria-label={DICTIONARY[locale].nav} data-sveltekit-preload-code="eager">
	<ol class="grid grid-cols-4 md:flex md:items-center">
		{#each STOPS as stop, i (stop)}
			<li class="flex items-center justify-center">
				<a
					href={stopHref(locale, stop)}
					aria-current={stop === current ? 'page' : undefined}
					class="group flex min-h-13 flex-col items-center justify-center gap-2 px-1 text-[13px] font-medium text-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink md:min-h-11 md:flex-row md:gap-2.5 md:text-[15px]"
				>
					<span
						class="size-2 rounded-full border-2 border-muted group-aria-[current=page]:size-2.5 group-aria-[current=page]:border-0 group-aria-[current=page]:bg-ember group-aria-[current=page]:shadow-[0_0_14px_3px_oklch(53.5%_0.152_34/0.5)]"
					></span>
					{DICTIONARY[locale].stops[stop]}
				</a>
				{#if i < STOPS.length - 1}
					<span aria-hidden="true" class="mx-3.5 hidden h-0.5 w-11 bg-line md:block"></span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
