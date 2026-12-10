<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import { STOPS, stopHref, type Locale, type StopId } from '#lib/stops.ts';

	/**
	 * The one way onward, the same at every stop: drive to the next stop of the route (Andreas,
	 * 2026-11-21: a button that is always there is clearer than a jump to one named page). At the
	 * last stop it leads back to the start, as a quiet link: there the page's own action comes first.
	 * `label` replaces the default words (Home's hero has its own, from its content file).
	 */
	let { locale, stop, label }: { locale: Locale; stop: StopId; label?: string } = $props();

	const next = $derived(STOPS[STOPS.indexOf(stop) + 1]);
	const words = $derived(DICTIONARY[locale]);
</script>

{#if next}
	<a
		href={stopHref(locale, next)}
		data-magnet
		class="group inline-flex h-12.5 shrink-0 items-center gap-2.5 lamp rounded-full bg-accent px-5.5 text-base font-semibold whitespace-nowrap text-on-accent no-underline"
	>
		{label ?? words.drive.to(words.stops[next])}
		<svg
			class="transition-transform duration-200 ease-out group-hover:translate-x-1 motion-off:group-hover:translate-x-0"
			width="16"
			height="16"
			viewBox="0 0 16 16"
			aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
			<path d="M3 8h10M9 4l4 4-4 4" />
		</svg>
	</a>
{:else}
	<a
		href={stopHref(locale, STOPS[0])}
		class="inline-flex h-12.5 shrink-0 items-center rounded-full border border-edge px-5.5 text-base font-medium whitespace-nowrap text-ink no-underline hover:border-muted"
	>
		{words.drive.restart}
	</a>
{/if}
