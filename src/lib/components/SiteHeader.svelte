<script lang="ts">
	import { stopHref, type Locale, type StopId } from '#lib/stops.ts';
	import MotionToggle from './MotionToggle.svelte';
	import SiteNav from './SiteNav.svelte';

	let { locale, current }: { locale: Locale; current: StopId } = $props();
</script>

<!--
	Phone: wordmark and motion toggle on one row, the route below it.
	Desktop: one row, the route centred, inside the same 1440 px column as the content.
	The stage frame tucks its clear sky under this header.
-->
<header class="relative z-10">
	<div class="mx-auto flex max-w-[1440px] flex-wrap items-center md:h-19 md:flex-nowrap md:gap-8 md:px-12">
		<a
			href={stopHref(locale, 'home')}
			class="flex h-14 flex-1 items-center pl-5 font-display text-[13px] font-bold tracking-[0.12em] whitespace-nowrap text-heading no-underline max-[379px]:text-xs max-[379px]:tracking-[0.06em] md:h-auto md:flex-none md:pl-0 md:text-[15px]"
		>
			ANDREAS SCHELLEKENS
		</a>
		<div class="order-last w-full px-3 md:order-none md:flex md:w-auto md:flex-1 md:justify-center md:px-0">
			<SiteNav {locale} {current} />
		</div>
		<div class="pr-2 md:pr-0">
			<MotionToggle />
		</div>
	</div>
</header>
