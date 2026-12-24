<script lang="ts">
	/**
	 * The words of a page's main heading, letter by letter, for its entrance: each letter rises from
	 * behind its own mask with a small turn. CSS, because it has to run at the first paint, before
	 * any script is there; with motion off the letters simply stand. Goes inside the h1, which
	 * carries the same text as `aria-label`: these letters are hidden from screen readers.
	 */
	let { text }: { text: string } = $props();

	// Word by word: a word that does not fit on the line goes to the next one whole.
	const words = $derived(text.split(' ').map((word) => [...word]));
</script>

<span aria-hidden="true">
	{#each words as word, w (w)}
		{@const before = words.slice(0, w).reduce((sum, letters) => sum + letters.length, 0)}
		<span class="word"
			>{#each word as letter, l (l)}<span class="letter"><span style:--i={before + l}>{letter}</span></span>{/each}</span
		>{' '}
	{/each}
</span>

<style>
	/* Breaks between its letters only when it is longer than a whole line. */
	.word {
		display: inline-block;
	}

	/* The mask of one letter, with room below and beside it for descenders and overhang. */
	.letter {
		display: inline-block;
		clip-path: inset(-0.1em -0.06em -0.3em);
	}

	.letter > span {
		display: inline-block;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='off'])) .letter > span {
			animation: letter 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
			animation-delay: calc(var(--i) * 28ms);
		}
	}

	@keyframes letter {
		from {
			transform: translateY(135%) rotate(6deg);
		}
	}
</style>
