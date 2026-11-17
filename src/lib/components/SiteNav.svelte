<script lang="ts">
	import { SPIKE_COPY } from '#lib/content/spike.ts';
	import { STOPS, stopHref, type Locale, type StopId } from '#lib/stops.ts';

	let { locale, current }: { locale: Locale; current: StopId } = $props();
</script>

<!-- Eager code preload: the four stop routes are tiny, so a click never waits for a chunk. -->
<nav aria-label="Hoofdnavigatie" data-sveltekit-preload-code="eager">
	<ul class="flex flex-wrap gap-x-5 gap-y-1">
		{#each STOPS as stop (stop)}
			<li>
				<a
					href={stopHref(locale, stop)}
					aria-current={stop === current ? 'page' : undefined}
					class="inline-block py-2 text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline aria-[current=page]:text-ink aria-[current=page]:underline"
				>
					{SPIKE_COPY[stop].nav}
				</a>
			</li>
		{/each}
	</ul>
</nav>
