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
	class="hidden items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:border-ink js:inline-flex"
>
	Beweging
	<span aria-hidden="true" class="text-muted motion-off:hidden">aan</span>
	<span aria-hidden="true" class="hidden text-muted motion-off:inline">uit</span>
</button>
