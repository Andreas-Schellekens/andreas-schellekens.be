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
	<div class="mx-auto flex max-w-page flex-wrap items-center md:h-19 md:flex-nowrap md:gap-4 md:px-12 wide:gap-8">
		<a
			href={stopHref(locale, 'home')}
			class="flex h-14 flex-1 items-center gap-3 pl-5 font-display text-wordmark font-bold tracking-wordmark whitespace-nowrap text-heading no-underline md:h-11 md:min-w-11 md:flex-none md:pl-0 md:text-caption md:tracking-wordmark-wide"
		>
			<!--
				The mark, from 768 px: on a phone the row has no room to spare. Between 768 and 1104 px the
				one row has no room for the name beside the route, so the mark stands alone there (the name
				stays for a screen reader); it used to push Contact and the controls off the screen.
			-->
			<span class="mark hidden size-8 shrink-0 md:block" aria-hidden="true"></span>
			<span class="md:max-wide:sr-only">ANDREAS SCHELLEKENS</span>
		</a>
		<div class="order-last w-full px-3 md:order-none md:flex md:w-auto md:flex-1 md:justify-center md:px-0">
			<SiteNav {locale} {current} />
		</div>
		<div class="ml-auto flex items-center pr-2 md:gap-2 md:pr-0">
			<!--
				The same stop in the other language: the car stays parked, only the words change.
				A quiet text link, not a pill, so it fits beside the motion toggle on a phone.
				44 px for a finger: on a phone its box reaches 8 px into the empty end of the wordmark's row.
			-->
			<a
				href={switchHref ?? stopHref(other, current)}
				hreflang={DICTIONARY[other].lang}
				lang={DICTIONARY[other].lang}
				class="-ml-2 inline-flex h-11 min-w-11 items-center justify-center px-1 text-label md:ml-0 font-semibold text-muted no-underline hover:text-ink"
			>
				{switchTo.short}<span class="sr-only"> · {switchTo.name}</span>
			</a>
			<MotionToggle {locale} />
		</div>
	</div>
</header>
