<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale, StopId } from '#lib/stops.ts';

	/** Placeholder landmark until milestone 4: a place-name sign on the far verge, beside the parked car. */
	let { stop, locale }: { stop: StopId; locale: Locale } = $props();
</script>

<div class="sign" data-stop={stop}>
	<span>{DICTIONARY[locale].stops[stop]}</span>
</div>

<style>
	/*
	 * Sizes in stage heights (--h), so the sign scales with the render: one frame height is about
	 * 12.5 m at the far verge, so the post is about 1.6 m and the plate clears the car's roof.
	 * It stands above the front of the parked car, inside a phone's frame. The scene box is centred on
	 * the stop; --post (scene.ts, signPost) is where the post stands, the plate centred on it.
	 */
	.sign {
		position: absolute;
		bottom: 0;
		left: calc(50% + var(--post) * var(--h));
		translate: -50% 0;
		padding: 0 0 calc(0.13 * var(--h));
		background: linear-gradient(var(--color-den-700), var(--color-den-700)) 50% 100% / calc(0.005 * var(--h)) calc(0.13 * var(--h)) no-repeat;
	}

	span {
		display: block;
		padding: calc(0.007 * var(--h)) calc(0.014 * var(--h));
		border: calc(0.003 * var(--h)) solid var(--color-den-900);
		border-radius: calc(0.005 * var(--h));
		background: var(--color-paper);
		color: var(--color-den-900);
		font: 600 calc(0.024 * var(--h)) / 1 var(--font-sans);
		white-space: nowrap;
	}
</style>
