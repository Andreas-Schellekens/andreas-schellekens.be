<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import { setMotion, stageState } from '#lib/stage/state.svelte.ts';
	import type { Locale } from '#lib/stops.ts';

	let { locale }: { locale: Locale } = $props();
	const words = $derived(DICTIONARY[locale].motion);
</script>

<!--
	Hidden without JS (it could not do anything). The visible on/off text follows the
	data-motion attribute set before first paint, so it is right before hydration too.
	The button is 44 px tall for a finger; the pill drawn inside it stays 32.
-->
<button
	type="button"
	aria-pressed={stageState.motion}
	onclick={() => setMotion(!stageState.motion)}
	class="group hidden h-11 shrink-0 items-center rounded-full js:inline-flex"
>
	<span class="inline-flex h-8 items-center gap-1.5 rounded-full border border-edge px-3 text-label font-medium whitespace-nowrap text-ink group-hover:border-muted max-xs:px-2.5">
		{words.label}
		<span aria-hidden="true" class="text-muted motion-off:hidden">{words.on}</span>
		<span aria-hidden="true" class="hidden text-muted motion-off:inline">{words.off}</span>
	</span>
</button>
