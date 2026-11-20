<script lang="ts">
	import { onMount, tick } from 'svelte';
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
	 * Tier 0 poster first (CLAUDE.md section 5). The server renders only what the parked frame needs
	 * without JS: the sky, the poster (two parts, behind and in front of the sign) and the sign. The
	 * layered stage (layers, car, turn frames) mounts once the poster has loaded and been painted, so
	 * the first paint is the poster, quick and on its own (the page's LCP element), and hydration has
	 * little to do. Once the layered frame's images have loaded and decoded, the poster goes: it is the
	 * same frame, so nothing visibly changes. A drive to another stop before that mounts the layers and
	 * removes the poster at once.
	 * "Shown" means on screen, not just painted: frames can be drawn for a while before the first one
	 * is presented (seen in Lighthouse runs: the poster painted at 61 ms, the first frame presented at
	 * 400 ms, by which time the layers had replaced it). Mounting before that would mean the page never
	 * showed the poster, nor counted it as its largest paint. See posterShown.
	 */
	const POSTER = ART.poster;
	const ROAD = ART.layers.findIndex((layer) => layer.id === 'road');
	const LAYERS = ART.layers.map((layer, i) => ({ layer, i }));
	/** Layers behind the road sign, and in front of it (the car goes between). */
	const BACK = LAYERS.filter(({ i }) => i <= ROAD);
	const FRONT = LAYERS.filter(({ i }) => i > ROAD);
	let layered = $state(false);
	let posterGone = $state(false);
	let mounting: Promise<void> | undefined;

	const settled = (img: HTMLImageElement) =>
		img.complete
			? Promise.resolve()
			: new Promise<void>((resolve) => {
					img.addEventListener('load', () => resolve(), { once: true });
					img.addEventListener('error', () => resolve(), { once: true });
				});

	/**
	 * Resolves once the poster is on screen. Element Timing (Chromium) reports exactly that; elsewhere,
	 * two frames after the first contentful paint, which is also presentation time. Never later than
	 * POSTER_WAIT: the layers must come, even if no signal does.
	 */
	const POSTER_WAIT = 3000;
	function posterShown(): Promise<void> {
		return new Promise((resolve) => {
			let observer: PerformanceObserver | undefined;
			const done = () => {
				observer?.disconnect();
				resolve();
			};
			const after = () => requestAnimationFrame(() => requestAnimationFrame(done));
			const types = PerformanceObserver.supportedEntryTypes ?? [];
			if (types.includes('element')) {
				observer = new PerformanceObserver((list) => {
					if (list.getEntries().some((entry) => (entry as PerformanceEntry & { identifier: string }).identifier === 'poster')) done();
				});
				observer.observe({ type: 'element', buffered: true });
			} else if (types.includes('paint')) {
				observer = new PerformanceObserver((list) => {
					if (list.getEntriesByName('first-contentful-paint').length) after();
				});
				observer.observe({ type: 'paint', buffered: true });
			} else {
				after();
			}
			setTimeout(done, POSTER_WAIT);
		});
	}

	/** Mounts the layered stage and starts the controller; resolves once it can drive. */
	function mountLayers(): Promise<void> {
		mounting ??= (async () => {
			layered = true;
			await tick();
			startController();
			const shown = [...(root?.querySelectorAll<HTMLImageElement>('.row:not(.blur) img, [data-pose="R"] img') ?? [])];
			Promise.all(shown.map((img) => settled(img).then(() => img.decode().catch(() => {})))).then(() =>
				requestAnimationFrame(() => {
					posterGone = true;
					loadDeferred();
				})
			);
		})();
		return mounting;
	}

	/**
	 * Lets the deferred images load, and decodes each one as soon as it has loaded. Left to the
	 * browser, they decode the first time a drive shows them, which stalled that frame by up to
	 * 85 ms (PERF.md). Runs once the parked frame is complete, or at the first drive if that comes
	 * sooner (a drive may need the far-lane pose and the U-turn frames).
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

	function startController() {
		const variants = stageState.variants;
		if (!root || !car || !variants) return;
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
	}

	onMount(() => {
		initMotion();
		stageState.variants = readVariants();
		const posters = [...(root?.querySelectorAll<HTMLImageElement>('.poster img') ?? [])];
		const decoded = (img: HTMLImageElement) => settled(img).then(() => img.decode().catch(() => {}));
		Promise.all(posters.map(decoded))
			.then(posterShown)
			.then(() => void mountLayers());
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
		const drive = () => {
			loadDeferred();
			if (stop !== controller?.drive.targetStop) posterGone = true;
			controller?.driveTo(stop);
		};
		if (controller) drive();
		else mountLayers().then(drive);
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

<!-- One poster part, cropped for portrait phones or for everything else (the crops differ in width). -->
{#snippet poster(part: 'back' | 'front')}
	{#if !posterGone}
		<div
			class="poster"
			style:top={pct(POSTER[part].top)}
			style:height={pct(POSTER[part].height)}
			style:--pl={POSTER.phone.left}
			style:--pw={POSTER.phone.width}
			style:--dl={POSTER.desktop.left}
			style:--dw={POSTER.desktop.width}
		>
			<picture>
				<source media={PHONE_VIEW} type="image/avif" srcset={POSTER.phone[part].avif} />
				<source media={PHONE_VIEW} type="image/webp" srcset={POSTER.phone[part].webp} />
				<source type="image/avif" srcset={POSTER.desktop[part].avif} />
				<img
					src={POSTER.desktop[part].webp}
					alt=""
					width={POSTER.desktop[part].size[0]}
					height={POSTER.desktop[part].size[1]}
					fetchpriority={part === 'back' ? 'high' : 'auto'}
					elementtiming="poster"
					draggable="false"
				/>
			</picture>
		</div>
	{/if}
{/snippet}

<!-- One layer: its tile twice (so a row shifted by up to one tile still covers the frame), and its blurred copy. -->
{#snippet layerRows(layer: (typeof ART.layers)[number], i: number)}
	<div class="layer" style:top={pct(layer.top)} style:height={pct(layer.height)} style:--top={layer.top}>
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

	{@render poster('back')}

	{#if layered}
		{#each BACK as { layer, i } (layer.id)}
			{@render layerRows(layer, i)}
		{/each}
	{/if}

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

	{#if layered}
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

		{#each FRONT as { layer, i } (layer.id)}
			{@render layerRows(layer, i)}
		{/each}
	{/if}

	{@render poster('front')}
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

	/* Placed like the rows: the crop's car column under the anchor. */
	.poster {
		position: absolute;
		left: calc(var(--anchor) + var(--dl) * var(--h));
		width: calc(var(--dw) * var(--h));
		pointer-events: none;
	}

	@media (max-width: 767px) and (max-aspect-ratio: 4/7) {
		.poster {
			left: calc(var(--anchor) + var(--pl) * var(--h));
			width: calc(var(--pw) * var(--h));
		}
	}

	.poster img {
		display: block;
		width: 100%;
		height: 100%;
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
