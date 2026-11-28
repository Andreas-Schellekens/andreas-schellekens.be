<script lang="ts">
	import { fade } from 'svelte/transition';
	import DriveOn from '#lib/components/DriveOn.svelte';
	import type { HomeMeta } from '#lib/content/schema.ts';
	import { stopHref, type Locale } from '#lib/stops.ts';

	let { locale, copy }: { locale: Locale; copy: HomeMeta } = $props();

	// The title letter by letter, for the entrance; word by word so a line never breaks inside one.
	const words = $derived(copy.title.split(' ').map((word) => [...word]));
</script>

<!--
	Presentation C (DECISIONS.md): on Home the hero sits in the sky above the landscape frame.
	On desktop it fills the screen down to the frame, so the frame ends at the bottom of the first view.
	The frame's clear sky tucks under the hero's last part; text never reaches the photo.

	The entrance is CSS (below): it has to run at the first paint, before any script is there. The
	letters rise from behind a mask, then the lead and the buttons follow. Screen readers get the
	title as one text (the label); the letters are hidden from them.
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
		<span aria-hidden="true">
			{#each words as word, w (w)}
				{@const before = words.slice(0, w).reduce((sum, letters) => sum + letters.length, 0)}
				<span class="word"
					>{#each word as letter, l (l)}<span class="letter"><span style:--i={before + l}>{letter}</span></span
						>{/each}</span
				>{' '}
			{/each}
		</span>
	</h1>
	<p class="follow max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{copy.lead}</p>
	<div class="follow mt-1.5 flex flex-wrap gap-3" style:--step="1">
		<DriveOn {locale} stop="home" label={copy.primary} />
		<a
			href={stopHref(locale, 'contact')}
			class="inline-flex h-12.5 items-center rounded-full border border-line px-5.5 text-base font-medium text-ink no-underline hover:border-muted"
		>
			{copy.secondary}
		</a>
	</div>
</section>

<style>
	.word {
		display: inline-block;
		white-space: nowrap;
	}

	/* The mask of one letter; a little room below and beside it for descenders and overhang. */
	.letter {
		display: inline-block;
		clip-path: inset(-0.1em -0.06em -0.14em);
	}

	.letter > span {
		display: inline-block;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='off'])) .letter > span {
			animation: letter 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
			animation-delay: calc(var(--i) * 28ms);
		}

		:global(:root:not([data-motion='off'])) .follow {
			animation: follow 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
			animation-delay: calc(480ms + var(--step, 0) * 120ms);
		}
	}

	@keyframes letter {
		from {
			transform: translateY(118%) rotate(6deg);
		}
	}

	@keyframes follow {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
</style>
