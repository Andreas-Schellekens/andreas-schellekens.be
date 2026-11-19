<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { STOPS, stopFromPath, type Locale, type StopId } from '#lib/stops.ts';
	import type { Densities } from './art/types';
	import { POSES, StageController, TURNS, type PoseElements, type SceneEntry } from './controller';
	import type { Placement } from './drive';
	import RoadSign from './RoadSign.svelte';
	import { ART, SIGN, SKY, signPost } from './scene';
	import { initMotion, stageState } from './state.svelte';
	import { readVariants } from './variants';

	let { locale }: { locale: Locale } = $props();

	// The stage lives in the root layout and is created once; later route changes drive the car.
	const initialStop: StopId = stopFromPath(page.url.pathname) ?? 'home';

	let placements = $state.raw<Placement[]>([{ id: 0, stop: initialStop, s: 0 }]);

	let root = $state<HTMLElement>();
	let car = $state<HTMLElement>();
	const rows: HTMLElement[] = [];
	const blurRows: HTMLElement[] = [];
	const pose = (): PoseElements => ({ el: null!, body: null!, wheels: [], wheelSharp: [], wheelBlur: [] });
	const poses = { R: pose(), L: pose() };
	const turnCars = { rl: [] as HTMLElement[], lr: [] as HTMLElement[] };
	const turnShadows = { rl: [] as HTMLElement[], lr: [] as HTMLElement[] };
	/** The U-turn frames (96 images) only work with JS, so they mount with the deferred images. */
	let turnFrames = $state(false);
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

	/**
	 * Lets the deferred images load, and decodes each one as soon as it has loaded. Left to the
	 * browser, they decode the first time a drive shows them, which stalled that frame by up to
	 * 85 ms (PERF.md). Runs at the load event, or at the first drive if that comes sooner (a drive
	 * may need the far-lane pose and the U-turn frames).
	 */
	function loadDeferred() {
		for (const source of root?.querySelectorAll('source[data-deferred]') ?? []) {
			const img = source.parentElement?.querySelector('img');
			img?.addEventListener('load', () => img.decode().catch(() => {}), { once: true });
			source.remove();
		}
		turnFrames = true;
	}

	/** Decodes a turn frame's image as soon as it has loaded (see loadDeferred). */
	function decodeOnLoad(el: HTMLElement) {
		const img = el.querySelector('img');
		if (!img) return;
		const decode = () => img.decode().catch(() => {});
		if (img.complete) decode();
		else img.addEventListener('load', decode, { once: true });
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
		if (!root || !car) return;
		controller = new StageController(
			{ root, car, poses, turnCars, turnShadows, rows, blurRows, skies },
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
				const { s, v, facing, turning, turn, dolly, targetStop, placements } = active.drive;
				return { s, v, facing, turning, turn, dolly, targetStop, placements: placements.map((p) => ({ ...p })) };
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
		loadDeferred();
		controller?.driveTo(stop);
		navigation.complete.catch(() => {
			const back = stopFromPath(page.url.pathname);
			if (back) controller?.driveTo(back);
		});
	});
</script>

<!--
	defer 'phone': blank on portrait phones until load (off-screen slices).
	defer 'always': blank everywhere until load (images only a drive needs: motion-blurred copies).
-->
{#snippet image(src: Densities, size: [number, number], defer: 'phone' | 'always' | null = null)}
	<picture>
		{#if defer === 'phone'}
			<source media={PHONE_VIEW} srcset={BLANK} data-deferred />
		{:else if defer === 'always'}
			<source srcset={BLANK} data-deferred />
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
	style:--hz={ART.horizon}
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
		<div class="layer" style:top={pct(layer.top)} style:height={pct(layer.height)} style:--top={layer.top}>
			<!-- Two copies of the tile, so a row shifted by up to one tile still covers the frame. -->
			<div class="row" bind:this={rows[i]} style:--slices={layer.slices.length * 2}>
				{#each [0, 1] as copy (copy)}
					{#each layer.slices as slice, j (j)}
						{@render image(slice, layer.size, phoneFirstView(j) ? null : 'phone')}
					{/each}
				{/each}
			</div>
			{#if layer.blur}
				<!-- Motion-blurred copy, faded in with speed by the controller. -->
				<div class="row blur" bind:this={blurRows[i]} style:--slices={layer.blur.length * 2}>
					{#each [0, 1] as copy (copy)}
						{#each layer.blur as slice, j (j)}
							{@render image(slice, layer.size, 'always')}
						{/each}
					{/each}
				</div>
			{/if}
		</div>

		{#if layer.id === 'road'}
			{#each placements as placement (placement.id)}
				<div
					class="scene"
					style:--hw={SIGN.halfWidth}
					style:--post={signPost(placement.s)}
					{@attach attachScene(placement.id, SIGN.factor)}
				>
					<RoadSign stop={placement.stop} {locale} />
				</div>
			{/each}

			<!-- The car column, translated with the car's lead. Everything in it is placed in frame heights
			     from the column (left) and the frame top. -->
			<div class="car" bind:this={car}>
				<!-- Each pose: the body pitches and bounces on its springs while the shadow stays on the
				     road and the wheels roll. The far-lane pose (L) only shows after a U-turn. -->
				{#each POSES as id (id)}
					{@const p = ART.car.poses[id]}
					{@const defer = id === 'R' ? null : 'always'}
					{@const wheel = p.wheel.size[0] / ART.frameHeight}
					{@const pivot = (p.wheel.centres[0].x + p.wheel.centres[1].x) / 2}
					<div
						class="placed"
						data-pose={id}
						bind:this={poses[id].el}
						style:--x={p.left}
						style:--y={p.top}
						style:--w={p.width}
						style:--ht={p.height}
						style:opacity={id === 'R' ? 1 : 0}
					>
						<div class="sprite">{@render image(p.shadow, p.size, defer)}</div>
						<div
							class="sprite body"
							bind:this={poses[id].body}
							style:transform-origin="{pct((pivot - p.left) / p.width)} 92%"
						>
							{@render image(p.image, p.size, defer)}
						</div>
						{#each p.wheel.centres as centre, k (k)}
							<div
								class="wheel"
								style:left={pct((centre.x - p.left - wheel / 2) / p.width)}
								style:top={pct((centre.y - p.top - wheel / 2) / p.height)}
								style:--size={wheel}
							>
								<div class="spin" bind:this={poses[id].wheels[k]}>
									<div class="sprite" bind:this={poses[id].wheelSharp[k]}>
										{@render image(p.wheel.image, p.wheel.size, defer)}
									</div>
									<div class="sprite" bind:this={poses[id].wheelBlur[k]} style:opacity="0">
										{@render image(p.wheel.blur, p.wheel.size, 'always')}
									</div>
								</div>
							</div>
						{/each}
					</div>
				{/each}

				<!-- U-turn frames, crossfaded in pairs by the controller: all shadows under all cars, and
				     each car frame above the one before it. Mounted with the deferred images. -->
				{#if turnFrames}
					{#each TURNS as seq (seq)}
						{#each ART.car.turn[seq] as frame, k (k)}
							<div
								class="placed frame"
								bind:this={turnShadows[seq][k]}
								{@attach decodeOnLoad}
								style:--x={frame.shadow.left}
								style:--y={frame.shadow.top}
								style:--w={frame.shadow.width}
								style:--ht={frame.shadow.height}
							>
								{@render image(frame.shadow.image, frame.shadow.size)}
							</div>
						{/each}
					{/each}
					{#each TURNS as seq (seq)}
						{#each ART.car.turn[seq] as frame, k (k)}
							<div
								class="placed frame"
								bind:this={turnCars[seq][k]}
								{@attach decodeOnLoad}
								style:--x={frame.car.left}
								style:--y={frame.car.top}
								style:--w={frame.car.width}
								style:--ht={frame.car.height}
							>
								{@render image(frame.car.image, frame.car.size)}
							</div>
						{/each}
					{/each}
				{/if}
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
		/* The camera dolly scales about the horizon at the car anchor (see controller layerTransform). */
		transform-origin: calc(var(--car-col) * var(--h)) calc((var(--hz) - var(--top)) * var(--h));
	}

	.blur {
		opacity: 0;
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
		transform-origin: calc(var(--hw) * var(--h)) calc(var(--hz) * var(--h));
	}

	.car {
		position: absolute;
		left: var(--anchor);
		top: 0;
		width: 0;
		height: 100%;
		will-change: transform;
		transform-origin: 0 calc(var(--hz) * var(--h));
	}

	.placed {
		position: absolute;
		left: calc(var(--x) * var(--h));
		top: calc(var(--y) * var(--h));
		width: calc(var(--w) * var(--h));
		height: calc(var(--ht) * var(--h));
	}

	.frame {
		opacity: 0;
	}

	.sprite {
		position: absolute;
		inset: 0;
	}

	.body,
	.spin {
		will-change: transform;
	}

	.car :global(picture) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.wheel {
		position: absolute;
		width: calc(var(--size) * var(--h));
		height: calc(var(--size) * var(--h));
	}

	.spin {
		position: absolute;
		inset: 0;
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
