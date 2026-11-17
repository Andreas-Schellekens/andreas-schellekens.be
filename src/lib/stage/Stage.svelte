<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { STOPS, stopFromPath, type StopId } from '#lib/stops.ts';
	import type { Densities } from './art/types';
	import { StageController, type SceneEntry } from './controller';
	import type { Placement } from './drive';
	import RoadSign from './RoadSign.svelte';
	import { ART, SIGN, SKY } from './scene';
	import { initMotion, stageState } from './state.svelte';
	import { readVariants } from './variants';

	// The stage lives in the root layout and is created once; later route changes drive the car.
	const initialStop: StopId = stopFromPath(page.url.pathname) ?? 'home';

	let placements = $state.raw<Placement[]>([{ id: 0, stop: initialStop, s: 0 }]);

	let root = $state<HTMLElement>();
	let car = $state<HTMLElement>();
	let body = $state<HTMLElement>();
	const rows: HTMLElement[] = [];
	const skies = {} as Record<StopId, HTMLElement>;
	const scenes = new Map<number, SceneEntry[]>();
	let controller: StageController | undefined;

	/** Phones and standard screens get the 1x images (the frame is at most ~650 device px tall there). */
	const HIDPI = '(min-width: 768px) and (min-resolution: 1.5dppx)';
	const pct = (v: number) => `${(v * 100).toFixed(3)}%`;

	/**
	 * A portrait phone (aspect up to 4:7, frame 42svh) sees at most 0.68 frame heights each side of the car when parked, so only the
	 * slices around the car column are needed for its first view. Until the page has loaded, the
	 * other slices get a blank source on such screens; then the blank is removed and the real image
	 * loads, well before a drive needs it. Native lazy loading was tried and does not fit: it loaded
	 * clipped slices on phones and held back visible ones on desktop until after the load event.
	 */
	const PHONE_VIEW = '(max-width: 767px) and (max-aspect-ratio: 4/7)';
	const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
	const phoneFirstView = (slice: number) =>
		slice >= Math.floor(ART.carColumn - 0.68) && slice <= Math.floor(ART.carColumn + 0.68);

	function loadDeferred() {
		for (const source of root?.querySelectorAll('source[data-deferred]') ?? []) source.remove();
	}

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
		if (!root || !car || !body) return;
		controller = new StageController(
			{ root, car, body, rows, skies },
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
		if (document.readyState === 'complete') loadDeferred();
		else addEventListener('load', loadDeferred, { once: true });
		return () => {
			removeEventListener('load', loadDeferred);
			controller?.destroy();
		};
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

{#snippet image(src: Densities, size: [number, number], deferOnPhone = false)}
	<picture>
		{#if deferOnPhone}
			<source media={PHONE_VIEW} srcset={BLANK} data-deferred />
		{/if}
		<source media={HIDPI} type="image/avif" srcset={src.x2.avif} />
		<source media={HIDPI} type="image/webp" srcset={src.x2.webp} />
		<source type="image/avif" srcset={src.x1.avif} />
		<img
			src={src.x1.webp}
			alt=""
			width={size[0]}
			height={size[1]}
			decoding="async"
			draggable="false"
		/>
	</picture>
{/snippet}

<div
	class="stage"
	bind:this={root}
	data-stage
	aria-hidden="true"
	style:--car-col={ART.carColumn}
	style:--horizon={pct(ART.horizon)}
>
	{#each STOPS as stop (stop)}
		<div
			class="sky"
			bind:this={skies[stop]}
			style:background={SKY[stop]}
			style:opacity={stop === initialStop ? 1 : 0}
		></div>
	{/each}

	{#each ART.layers as layer, i (layer.id)}
		<div class="layer" style:top={pct(layer.top)} style:height={pct(layer.height)}>
			<!-- Two copies of the tile, so a row shifted by up to one tile still covers the frame. -->
			<div class="row" bind:this={rows[i]} style:--slices={layer.slices.length * 2}>
				{#each [0, 1] as copy (copy)}
					{#each layer.slices as slice, j (j)}
						{@render image(slice, layer.size, !phoneFirstView(j))}
					{/each}
				{/each}
			</div>
		</div>

		{#if layer.id === 'road'}
			{#each placements as placement (placement.id)}
				<div class="scene" style:--hw={SIGN.halfWidth} {@attach attachScene(placement.id, SIGN.factor)}>
					<RoadSign stop={placement.stop} />
				</div>
			{/each}

			<div
				class="car"
				bind:this={car}
				style:--left={ART.car.left}
				style:top={pct(ART.car.top)}
				style:--w={ART.car.width}
				style:--ht={ART.car.height}
			>
				<div class="body" bind:this={body} style:transform-origin="{pct(-ART.car.left / ART.car.width)} 92%">
					{@render image(ART.car.image, ART.car.size)}
				</div>
			</div>
		{/if}
	{/each}

	<div class="fade"></div>
</div>

<style>
	.stage {
		--h: var(--stage-h);
		--anchor: 50%;
		position: relative;
		height: var(--h);
		overflow: hidden;
		contain: strict;
	}

	@media (min-width: 768px) {
		.stage {
			--anchor: 55%;
		}
	}

	.sky,
	.fade {
		position: absolute;
		inset: 0;
	}

	.layer {
		position: absolute;
		left: 0;
		right: 0;
	}

	.row {
		position: absolute;
		top: 0;
		bottom: 0;
		left: var(--anchor);
		margin-left: calc(-1 * var(--car-col) * var(--h));
		display: flex;
		width: calc(var(--slices) * var(--h));
		will-change: transform;
	}

	.row :global(img),
	.car :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
	}

	.row :global(picture) {
		flex: none;
		width: var(--h);
		height: 100%;
	}

	.scene {
		position: absolute;
		left: var(--anchor);
		top: 0;
		width: calc(2 * var(--hw) * var(--h));
		height: 84%; /* bottom edge on the far verge, just behind the asphalt */
		margin-left: calc(-1 * var(--hw) * var(--h));
		will-change: transform;
	}

	.car {
		position: absolute;
		left: var(--anchor);
		margin-left: calc(var(--left) * var(--h));
		width: calc(var(--w) * var(--h));
		height: calc(var(--ht) * var(--h));
		will-change: transform;
	}

	.body {
		height: 100%;
		will-change: transform;
	}

	.fade {
		top: auto;
		height: 9%;
		background: linear-gradient(transparent, var(--color-paper));
	}

	:global([data-motion='off']) .sky,
	:global([data-motion='off']) .scene {
		transition: opacity 180ms ease-out;
	}
</style>
