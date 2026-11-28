<script lang="ts">
	import { fade } from 'svelte/transition';
	import DriveOn from '#lib/components/DriveOn.svelte';
	import RisingTitle from '#lib/components/RisingTitle.svelte';
	import type { HomeMeta } from '#lib/content/schema.ts';
	import { stopHref, type Locale } from '#lib/stops.ts';

	let { locale, copy }: { locale: Locale; copy: HomeMeta } = $props();
</script>

<!--
	Presentation C (DECISIONS.md): on Home the hero sits in the sky above the landscape frame.
	On desktop it fills the screen down to the frame, so the frame ends at the bottom of the first view.
	The frame's clear sky tucks under the hero's last part; text never reaches the photo.

	The entrance: the title's letters rise (RisingTitle.svelte), then the lead and the buttons
	follow (`.follow`, app.css).
-->
<section
	in:fade={{ duration: 150 }}
	class="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-center gap-3.5 px-5 pt-4 pb-2 md:min-h-[calc(100svh-4.75rem-0.86*var(--stage-h))] md:gap-4 md:px-12 md:pt-6 md:pb-6"
>
	<h1
		tabindex="-1"
		aria-label={copy.title}
		class="font-display text-[clamp(2.5rem,5.8vw,6.5rem)] leading-none font-bold tracking-[-0.015em] text-heading max-[379px]:text-4xl"
	>
		<RisingTitle text={copy.title} />
	</h1>
	<p class="follow max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{copy.lead}</p>
	<div class="follow mt-1.5 flex flex-wrap gap-3" style:--step="1">
		<DriveOn {locale} stop="home" label={copy.primary} />
		<a
			href={stopHref(locale, 'contact')}
			data-magnet
			class="inline-flex h-12.5 items-center rounded-full border border-line px-5.5 text-base font-medium text-ink no-underline hover:border-muted"
		>
			{copy.secondary}
		</a>
	</div>
</section>
