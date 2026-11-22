<script lang="ts">
	import { DICTIONARY, otherLocale } from '#lib/i18n.ts';
	import { stopHref, type Locale, type StopId } from '#lib/stops.ts';
	import MotionToggle from './MotionToggle.svelte';
	import SiteNav from './SiteNav.svelte';

	/** `switchHref`: where the language link leads, when it is not the current stop (a case page keeps its case). */
	let { locale, current, switchHref }: { locale: Locale; current: StopId; switchHref?: string } = $props();

	const other = $derived(otherLocale(locale));
	const switchTo = $derived(DICTIONARY[locale].switchTo);
</script>

<!--
	Phone: wordmark, language link and motion toggle on one row, the route below it. The wordmark
	scales with the screen width so that row keeps about 9 px to spare from 360 px up; should it
	still not fit (large system text), the controls wrap to a row of their own, right-aligned.
	Desktop: one row, the route centred, inside the same 1440 px column as the content.
	The stage frame tucks its clear sky under this header.
-->
<header class="relative z-10" data-site-header>
	<div class="mx-auto flex max-w-[1440px] flex-wrap items-center md:h-19 md:flex-nowrap md:gap-8 md:px-12">
		<a
			href={stopHref(locale, 'home')}
			class="flex h-14 flex-1 items-center gap-3 pl-5 font-display text-[clamp(11px,calc((100vw-178px)/16),13px)] font-bold tracking-[0.08em] whitespace-nowrap text-heading no-underline md:h-auto md:flex-none md:pl-0 md:text-[15px] md:tracking-[0.12em]"
		>
			<!-- The mark, from 768 px: on a phone the row has no room to spare. -->
			<span class="mark hidden size-8 shrink-0 md:block" aria-hidden="true"></span>
			ANDREAS SCHELLEKENS
		</a>
		<div class="order-last w-full px-3 md:order-none md:flex md:w-auto md:flex-1 md:justify-center md:px-0">
			<SiteNav {locale} {current} />
		</div>
		<div class="ml-auto flex items-center gap-1 pr-2 md:gap-2 md:pr-0">
			<!--
				The same stop in the other language: the car stays parked, only the words change.
				A quiet text link, not a pill, so it fits beside the motion toggle on a phone.
			-->
			<a
				href={switchHref ?? stopHref(other, current)}
				hreflang={DICTIONARY[other].lang}
				lang={DICTIONARY[other].lang}
				class="inline-flex h-8 min-w-7 items-center justify-center px-1 text-[13px] font-semibold text-muted no-underline hover:text-ink"
			>
				{switchTo.short}<span class="sr-only"> · {switchTo.name}</span>
			</a>
			<MotionToggle {locale} />
		</div>
	</div>
</header>
