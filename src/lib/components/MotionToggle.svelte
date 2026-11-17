<script lang="ts">
	import { setMotion, stageState } from '#lib/stage/state.svelte.ts';
</script>

<!--
	Hidden without JS (it could not do anything). The visible on/off text follows the
	data-motion attribute set before first paint, so it is right before hydration too.
-->
<button
	type="button"
	aria-pressed={stageState.motion}
	onclick={() => setMotion(!stageState.motion)}
	class="hidden h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] font-medium whitespace-nowrap text-ink hover:border-muted max-[379px]:px-2.5 js:inline-flex"
>
	Beweging
	<span aria-hidden="true" class="text-muted motion-off:hidden">aan</span>
	<span aria-hidden="true" class="hidden text-muted motion-off:inline">uit</span>
</button>
