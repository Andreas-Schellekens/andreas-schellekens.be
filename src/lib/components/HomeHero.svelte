<script lang="ts">
	import { fade } from 'svelte/transition';
	import type { HomeContent } from '#lib/content/schema.ts';
	import { stopHref, type Locale } from '#lib/stops.ts';

	let { locale, copy }: { locale: Locale; copy: HomeContent } = $props();
</script>

<!--
	Presentation C (DECISIONS.md): on Home the hero sits in the sky above the landscape frame.
	On desktop it fills the screen down to the frame, so the frame ends at the bottom of the first view.
	The frame's clear sky tucks under the hero's last part; text never reaches the photo.
-->
<section
	in:fade={{ duration: 150 }}
	class="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-center gap-3.5 px-5 pt-4 pb-2 md:min-h-[calc(100svh-4.75rem-0.86*var(--stage-h))] md:gap-4 md:px-12 md:pt-6 md:pb-6"
>
	<p class="text-[13px] font-semibold tracking-[0.09em] text-muted uppercase">{copy.eyebrow}</p>
	<h1
		tabindex="-1"
		class="font-display text-[clamp(2.5rem,5.8vw,6.5rem)] leading-none font-bold tracking-[-0.015em] text-heading max-[379px]:text-4xl"
	>
		{copy.title}
	</h1>
	<p class="max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{copy.lead}</p>
	<div class="mt-1.5 flex flex-wrap gap-3">
		<a
			href={stopHref(locale, 'projects')}
			class="inline-flex h-12.5 items-center gap-2.5 rounded-full bg-ember px-5.5 text-base font-semibold text-white no-underline"
		>
			{copy.primary}
			<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
				<path d="M3 8h10M9 4l4 4-4 4" />
			</svg>
		</a>
		<a
			href={stopHref(locale, 'contact')}
			class="inline-flex h-12.5 items-center rounded-full border border-line px-5.5 text-base font-medium text-ink no-underline hover:border-muted"
		>
			{copy.secondary}
		</a>
	</div>
</section>
