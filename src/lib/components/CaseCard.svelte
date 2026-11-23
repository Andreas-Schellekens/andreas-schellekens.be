<script lang="ts">
	import type { CaseCardContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { caseHref, type Locale } from '#lib/stops.ts';
	import CaseFacts from './CaseFacts.svelte';

	/** `wide`: the card has the full width to itself, so on wide screens the facts stand beside the text. */
	let { locale, work, wide = false }: { locale: Locale; work: CaseCardContent; wide?: boolean } = $props();

	const words = $derived(DICTIONARY[locale].cases);
	const status = $derived(work.status in words.statuses ? words.statuses[work.status as keyof typeof words.statuses] : work.status);
</script>

<!--
	A card never lacks its role, tech and result (the schema requires them). The title link
	stretches over the whole card, so the card is one tap target and one link for a screen reader.
	Under the pointer the card lifts 2 px, its picture moves in a little and its arrow steps
	forward: feedback that the whole card is the link. Transform only; nothing with motion off.
-->
<article
	class="group relative flex h-full flex-col gap-5 {wide ? 'lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-x-20' : ''} rounded-2xl border border-line bg-surface p-5 transition-[translate,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-muted focus-within:border-muted motion-off:hover:translate-y-0 md:p-8"
>
	{#if work.cover}
		<!--
			A picture of the work itself. Decorative beside the title for the link; described for who asks.
			It waits for the first paint (`late` in app.css); the picture holds its place meanwhile.
		-->
		<picture
			class="block overflow-hidden rounded-xl border border-line {wide ? 'lg:col-span-2' : ''}"
			style:aspect-ratio="{work.cover.width} / {work.cover.height}"
		>
			<source type="image/avif" srcset={work.cover.src} />
			<img
				src={work.cover.src.replace(/\.avif$/, '.webp')}
				alt={work.cover.alt}
				width={work.cover.width}
				height={work.cover.height}
				loading="lazy"
				decoding="async"
				class="late block h-auto w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-off:group-hover:scale-100"
			/>
		</picture>
	{/if}
	<div>
		<h2 class="font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-bold tracking-[-0.01em] text-heading">
			<a href={caseHref(locale, work.slug)} class="no-underline after:absolute after:inset-0 after:content-['']">{work.title}</a>
		</h2>
		<p class="mt-2.5 flex items-center gap-2.5"><span class="plate tabular-nums">{work.year}</span><span class="text-sm text-muted">{status}</span></p>
		<p class="mt-3 max-w-[38rem] text-[17px] leading-[1.55] text-ink">{work.summary}</p>
	</div>
	<CaseFacts {work} {words} />
	<p class="mt-auto inline-flex {wide ? 'lg:col-span-2' : ''} items-center gap-2 text-base font-semibold text-ink" aria-hidden="true">
		{words.read}
		<svg
			class="transition-transform duration-200 ease-out group-hover:translate-x-1 motion-off:group-hover:translate-x-0"
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
		>
			<path d="M3 8h10M9 4l4 4-4 4" />
		</svg>
	</p>
</article>
