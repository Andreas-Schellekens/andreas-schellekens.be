<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { STOPS, stopFromPath, type StopId } from '#lib/stops.ts';
	import { StageController, type SceneEntry } from './controller';
	import type { Placement } from './drive';
	import Landmark from './Landmark.svelte';
	import { LAYERS, SKY } from './scene';
	import { initMotion, stageState } from './state.svelte';
	import { readVariants } from './variants';

	// The stage lives in the root layout and is created once; later route changes drive the car.
	const initialStop: StopId = stopFromPath(page.url.pathname) ?? 'home';

	let placements = $state.raw<Placement[]>([{ id: 0, stop: initialStop, s: 0 }]);
	let band = $state<number | null>(null);

	let root = $state<HTMLElement>();
	let car = $state<HTMLElement>();
	let body = $state<HTMLElement>();
	let rearWheel = $state<HTMLElement>();
	let frontWheel = $state<HTMLElement>();
	const tiles: HTMLElement[] = [];
	const skies = {} as Record<StopId, HTMLElement>;
	const scenes = new Map<number, SceneEntry[]>();
	let controller: StageController | undefined;

	function attachScene(id: number, factor: number) {
		return (el: HTMLElement) => {
			const entry = { el, factor };
			scenes.set(id, [...(scenes.get(id) ?? []), entry]);
			controller?.placeScene(id, entry);
			return () => {
				const rest = (scenes.get(id) ?? []).filter((e) => e !== entry);
				if (rest.length) scenes.set(id, rest);
				else scenes.delete(id);
			};
		};
	}

	onMount(() => {
		initMotion();
		const variants = readVariants();
		stageState.variants = variants;
		band = variants.band;
		if (!root || !car || !body || !rearWheel || !frontWheel) return;
		controller = new StageController(
			{ root, car, body, wheels: [rearWheel, frontWheel], tiles, skies },
			scenes,
			initialStop,
			variants,
			stageState.motion,
			{
				placements: (next) => (placements = next),
				driveEnd: (stats) => stageState.drives.push(stats)
			}
		);
		const active = controller;
		window.__stage = {
			get frames() {
				return active.frames;
			},
			get running() {
				return active.running;
			},
			get state() {
				const { s, v, facing, targetStop, placements } = active.drive;
				return { s, v, facing, targetStop, placements: placements.map((p) => ({ ...p })) };
			},
			get drives() {
				return $state.snapshot(stageState.drives);
			},
			variants
		};
		return () => controller?.destroy();
	});

	$effect(() => {
		controller?.setMotion(stageState.motion);
	});

	beforeNavigate((navigation) => {
		if (navigation.willUnload || !navigation.to) return;
		const stop = stopFromPath(navigation.to.url.pathname);
		if (!stop) return;
		// Start at the click, in parallel with loading the page. Never wait for the drive.
		controller?.driveTo(stop);
		navigation.complete.catch(() => {
			const back = stopFromPath(page.url.pathname);
			if (back) controller?.driveTo(back);
		});
	});
</script>

<div
	class="stage"
	bind:this={root}
	data-stage
	aria-hidden="true"
	style:--stage-h={band ? `${band}svh` : undefined}
>
	{#each STOPS as stop (stop)}
		<div
			class="sky"
			bind:this={skies[stop]}
			style:background={SKY[stop]}
			style:opacity={stop === initialStop ? 1 : 0}
		></div>
	{/each}

	{#each LAYERS as layer, i (layer.id)}
		<div
			class="tile"
			bind:this={tiles[i]}
			style:--tile={layer.tile}
			style:bottom="{layer.bottom}%"
			style:height="{layer.height}%"
			style:background-image={layer.svg}
		></div>

		{#if layer.scene}
			{#each placements as placement (placement.id)}
				<div
					class="scene"
					style:--hw={layer.scene.halfWidth}
					style:bottom="{layer.scene.bottom}%"
					style:height="{layer.scene.height}%"
					{@attach attachScene(placement.id, layer.factor)}
				>
					<Landmark stop={placement.stop} layer={layer.id} />
				</div>
			{/each}
		{/if}

		{#if layer.id === 'road'}
			<div class="car" bind:this={car}>
				<div class="shadow"></div>
				<div class="body" bind:this={body}>
					<div class="cabin"></div>
					<div class="hull"></div>
					<div class="tail-light"></div>
				</div>
				<div class="wheel rear" bind:this={rearWheel}></div>
				<div class="wheel front" bind:this={frontWheel}></div>
			</div>
		{/if}
	{/each}
</div>

<style>
	.stage {
		--stage-h: 38svh;
		--anchor: 50%;
		position: relative;
		height: var(--stage-h);
		overflow: hidden;
		contain: strict;
		background: #c9d6e4;
	}

	@media (min-width: 768px) {
		.stage {
			--stage-h: 50svh;
			--anchor: 40%;
		}
	}

	.sky {
		position: absolute;
		inset: 0;
	}

	.tile {
		position: absolute;
		left: 0;
		width: calc(100% + var(--tile) * var(--stage-h));
		background-repeat: repeat-x;
		background-size: calc(var(--tile) * var(--stage-h)) 100%;
		will-change: transform;
	}

	.scene {
		position: absolute;
		left: var(--anchor);
		width: calc(2 * var(--hw) * var(--stage-h));
		margin-left: calc(-1 * var(--hw) * var(--stage-h));
		overflow: hidden;
		will-change: transform;
	}

	.car {
		position: absolute;
		left: var(--anchor);
		bottom: 7%;
		width: calc(0.44 * var(--stage-h));
		height: calc(0.17 * var(--stage-h));
		margin-left: calc(-0.22 * var(--stage-h));
		will-change: transform;
	}

	.shadow {
		position: absolute;
		left: 4%;
		right: 4%;
		bottom: -3%;
		height: 14%;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgb(10 16 28 / 0.45), transparent);
	}

	.body {
		position: absolute;
		inset: 0 0 calc(0.045 * var(--stage-h)) 0;
		transform-origin: 50% 100%;
		will-change: transform;
	}

	.hull {
		position: absolute;
		inset: 38% 0 0 0;
		border-radius: 18% 30% 12% 12% / 40% 50% 20% 20%;
		background: #1f2a3a;
	}

	.cabin {
		position: absolute;
		left: 22%;
		right: 30%;
		top: 0;
		height: 50%;
		border-radius: 30% 45% 0 0;
		background: #34445a;
	}

	.tail-light {
		position: absolute;
		left: 0;
		top: 48%;
		width: 4%;
		height: 14%;
		background: #e8604c;
	}

	.wheel {
		position: absolute;
		bottom: 0;
		width: calc(0.1 * var(--stage-h));
		height: calc(0.1 * var(--stage-h));
		border-radius: 50%;
		background:
			linear-gradient(90deg, transparent 46%, #8a97a8 46% 54%, transparent 54%),
			radial-gradient(circle, #5d6a7b 32%, #11161f 34%);
		will-change: transform;
	}

	.wheel.rear {
		left: 14%;
	}

	.wheel.front {
		right: 14%;
	}

	:global([data-motion='off']) .sky,
	:global([data-motion='off']) .scene {
		transition: opacity 180ms ease-out;
	}
</style>
