<script lang="ts">
	import { SPIKE_COPY } from '#lib/content/spike.ts';
	import type { StopId } from '#lib/stops.ts';
	import { LANDMARK } from './scene';
	import type { LayerSpec } from './scene';

	let { stop, layer }: { stop: StopId; layer: LayerSpec['id'] } = $props();
</script>

{#if layer === 'trees'}
	<div class="far" data-stop={stop} style:background={LANDMARK[stop]}></div>
{:else}
	<div class="building" data-stop={stop} style:background={LANDMARK[stop]}></div>
	<div class="sign"><span>{SPIKE_COPY[stop].nav}</span></div>
{/if}

<style>
	.far {
		position: absolute;
		bottom: 0;
		left: 50%;
		translate: -50% 0;
		width: 40%;
		height: 100%;
	}

	.far[data-stop='home'] {
		clip-path: polygon(10% 100%, 10% 45%, 50% 10%, 90% 45%, 90% 100%);
	}

	.far[data-stop='about'] {
		width: 60%;
		border-radius: 50% 50% 10% 10%;
	}

	.far[data-stop='projects'] {
		width: 90%;
		clip-path: polygon(0 100%, 0 40%, 30% 40%, 30% 0, 45% 0, 45% 40%, 100% 40%, 100% 100%);
	}

	.far[data-stop='contact'] {
		width: 22%;
		clip-path: polygon(20% 100%, 35% 0, 65% 0, 80% 100%);
	}

	/* The scene is 2.4 H wide and centred on the car; a phone shows about 1.3 H, so keep the key pieces near the middle. */
	.building {
		position: absolute;
		bottom: 0;
		left: 22%;
		width: 26%;
		height: 48%;
		border-radius: 3px 3px 0 0;
	}

	.sign {
		position: absolute;
		bottom: 0;
		left: 52%;
		width: 20%;
		height: 80%;
		display: flex;
		justify-content: center;
		background: linear-gradient(90deg, transparent 47%, #2f3b4b 47% 53%, transparent 53%);
	}

	.sign span {
		height: fit-content;
		padding: 0.2em 0.5em;
		border-radius: 3px;
		background: #f2f4f7;
		color: #1f2a3a;
		font-size: calc(0.065 * var(--stage-h));
		font-weight: 600;
		white-space: nowrap;
	}
</style>
