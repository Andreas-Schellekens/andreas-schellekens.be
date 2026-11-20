<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale, StopId } from '#lib/stops.ts';
	import SiteNav from './SiteNav.svelte';

	/**
	 * Variant `?map=b`: once the header has scrolled away, a slim strip with the route slides in at
	 * the top, so the route (and the car on it) stays in reach while reading. Inert while hidden.
	 */
	let { locale, current, watch }: { locale: Locale; current: StopId; watch: HTMLElement | undefined } = $props();

	let shown = $state(false);

	$effect(() => {
		if (!watch) return;
		const observer = new IntersectionObserver(([entry]) => {
			shown = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
		});
		observer.observe(watch);
		return () => observer.disconnect();
	});
</script>

<div
	inert={!shown}
	class="fixed inset-x-0 top-0 z-30 border-b border-line bg-paper/95 transition duration-200 ease-out {shown
		? ''
		: '-translate-y-full opacity-0 motion-off:translate-y-0'}"
>
	<div class="mx-auto flex max-w-[1440px] justify-center px-3 md:px-12">
		<SiteNav {locale} {current} label={DICTIONARY[locale].routeStrip} compact />
	</div>
</div>
