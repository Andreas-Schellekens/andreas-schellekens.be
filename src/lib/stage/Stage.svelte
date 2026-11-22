<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { stopFromPath, stopIndex, type Locale, type StopId } from '#lib/stops.ts';
	import type { ArtLayer, Densities, StopArt, TurnArt } from './art/types';
	import { POSES, StageController, TURNS, type CarElements, type PoseElements, type SceneEntry, type StackElements } from './controller';
	import type { Placement } from './drive';
	import RoadSign from './RoadSign.svelte';
	import { emitRoute } from './route';
	import { ARTS, ART_CAR, ART_IDS, CARS, CAR_IDS, FRAME, LANDMARK, SIGN, SKY, STOP_ART, TURN_LOADERS, signPost, type ArtId, type CarId } from './scene';
	import { initMotion, stageState } from './state.svelte';
	import { readVariants } from './variants';

	let { locale }: { locale: Locale } = $props();

	// The stage lives in the root layout and is created once; later route changes drive the car.
	const initialStop: StopId = stopFromPath(page.url.pathname) ?? 'home';
	const initialArt = STOP_ART[initialStop];

	let placements = $state.raw<Placement[]>([{ id: 0, stop: initialStop, s: 0 }]);
	/**
	 * The art sets in the DOM, in stacking order: the stop's own, plus, during a drive, the one the
	 * car is heading for (and a third after a retarget), plus one preloaded for a link the visitor
	 * points at. The controller says which; a set that has faded out is removed, so its images
	 * leave memory.
	 */
	let mounted = $state.raw<ArtId[]>([initialArt]);
	/**
	 * Creating an art set's elements takes a few milliseconds of main-thread time. A click must
	 * change the page first (CLAUDE.md, hard UX rule 1), so while a navigation is under way the
	 * controller's wish waits, and is applied once the new page is in.
	 */
	/**
	 * How many layers of each art set are in the DOM. The first view's set is built whole, with the
	 * page. A set that mounts later, often in the middle of a drive, is built one layer per frame:
	 * all of it at once is about a hundred pictures in one frame, which at 4x CPU took 36 to 85 ms
	 * and showed as a stutter at the moment of a second click (PERF.md, 2026-11-21).
	 */
	let built = $state.raw<Partial<Record<ArtId, number>>>({ [initialArt]: Infinity });
	/**
	 * The cars in the DOM: those of the mounted art sets, so a car's images come and go with its art.
	 * A car joins once its art set is built, in a frame of its own, not in the frame of the click.
	 */
	const cars = $derived(CAR_IDS.filter((id) => mounted.some((art) => ART_CAR[art] === id && (built[art] ?? 0) >= ARTS[art].layers.length)));
	let wanted: ArtId[] = [initialArt];
	/**
	 * Tier 0 (CLAUDE.md section 5): with motion off (the toggle, reduced motion, save-data) the
	 * stage is the poster of the stop and nothing else. No layers, no car, no controller; a page
	 * change fades the next stop's poster in. Turning motion on mounts the layered stage.
	 */
	let tier0 = $state(false);
	/** The stop and art the poster shows: the first view's, or in Tier 0 the last one swapped in. */
	let posterStop: StopId = initialStop;
	let posterArt = $state<ArtId>(initialArt);
	/**
	 * The art set that has the drifting haze: the one the stage rests at. An art set that mounts for
	 * a drive gets its haze only once the car has stopped there: two more large layers created in
	 * the frame of a click cost 2 to 8 long frames per ten drives (PERF.md, 2026-11-22).
	 */
	let hazeArt = $state<ArtId | null>(null);
	/** Tier 0: the art sets whose poster is in the picture (the others are loading, at opacity 0). */
	let opaque = $state.raw<ArtId[]>([initialArt]);
	let navigations = 0;
	function setArts(next: ArtId[]) {
		wanted = next;
		if (!navigations) mounted = next;
	}

	let root = $state<HTMLElement>();
	let car = $state<HTMLElement>();
	const emptyStack = (): StackElements => ({ back: null!, front: null!, rows: [], blurRows: [] });
	const stackEls = Object.fromEntries(ART_IDS.map((id) => [id, emptyStack()])) as Record<ArtId, StackElements>;
	const stacks = new Map<ArtId, StackElements>();
	const pose = (): PoseElements => ({ el: null!, shadow: null!, body: null!, wheels: [], wheelSharp: [], wheelBlur: [] });
	const emptyCar = (): CarElements => ({ shadows: null, bodies: null, poses: { R: pose(), L: pose() }, turnCars: { rl: [], lr: [] }, turnShadows: { rl: [], lr: [] }, turnReady: false });
	const carEls = Object.fromEntries(CAR_IDS.map((id) => [id, emptyCar()])) as Record<CarId, CarElements>;
	/**
	 * The U-turn frames (96 images per car) only work with JS, so a car's turn manifest is imported
	 * once the deferred images are let through, and its frames mount a few at a time (attachTurn).
	 */
	let turns = $state.raw<Partial<Record<CarId, TurnArt>>>({});
	/** How many frames of each car's two turn sequences are in the DOM. */
	let turnBuilt = $state.raw<Partial<Record<CarId, number>>>({});
	const turnFrames = (id: CarId, seq: (typeof TURNS)[number]) => (turns[id]?.[seq] ?? []).slice(0, turnBuilt[id] ?? 0);
	let releaseDeferred = () => {};
	const deferredReleased = new Promise<void>((resolve) => (releaseDeferred = resolve));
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
		slice >= Math.floor(FRAME.carColumn - 0.68) && slice <= Math.floor(FRAME.carColumn + 0.68);
	/**
	 * Images that wait for the load event do so only in the first view. Once they have been let
	 * through (loadDeferred), anything mounted later, such as the next stop's art, loads at once.
	 * Not reactive on purpose: it is read when an image is created.
	 */
	const loading = { deferred: true };
	/**
	 * The stop of a link the visitor pointed at while the first view's images were still held back.
	 * Its art is preloaded once they are let through: the pointer event does not come again.
	 */
	let pointed: StopId | undefined;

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
	/** An art set's layers behind the road sign, or in front of it (the car goes between), as far as they are built. */
	function layersOf(id: ArtId, side: 'back' | 'front') {
		const art = ARTS[id];
		const road = art.layers.findIndex((layer) => layer.id === 'road');
		const count = built[id] ?? 0;
		return art.layers.map((layer, i) => ({ layer, i })).filter(({ i }) => i < count && (side === 'back' ? i <= road : i > road));
	}
	const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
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

	/**
	 * Tier 0: shows the poster of a stop. Its two images load in a group at opacity 0 on top of the
	 * one shown, which then fades in (CSS, 180 ms) together with the swap of the sign; the poster
	 * underneath goes once it is covered. The route map jumps at once.
	 */
	const POSTER_FADE_MS = 200;
	let swaps = 0;
	async function showPoster(stop: StopId) {
		if (stop === posterStop) return;
		posterStop = stop;
		emitRoute(stopIndex(stop));
		const art = STOP_ART[stop];
		const swap = ++swaps;
		if (!mounted.includes(art)) mounted = [...mounted, art];
		await tick();
		const images = [stackEls[art].back, stackEls[art].front].flatMap((el) => [...(el?.querySelectorAll('img') ?? [])]);
		await Promise.all(images.map((img) => settled(img).then(() => img.decode().catch(() => {}))));
		if (swap !== swaps) return;
		mounted = [...mounted.filter((id) => id !== art), art];
		opaque = [...opaque.filter((id) => id !== art), art];
		placements = [{ id: 0, stop, s: 0 }];
		posterArt = art;
		await new Promise((resolve) => setTimeout(resolve, POSTER_FADE_MS));
		if (swap !== swaps) return;
		mounted = opaque = [art];
	}

	/** Mounts the layered stage and starts the controller; resolves once it can drive. */
	function mountLayers(): Promise<void> {
		mounting ??= (async () => {
			built = { ...built, [posterArt]: Infinity };
			layered = true;
			await tick();
			startController();
			const shown = [...(root?.querySelectorAll<HTMLImageElement>('.row:not(.blur) img, .landmark img, [data-pose="R"] img, [data-shadow="R"] img') ?? [])];
			Promise.all(shown.map((img) => settled(img).then(() => img.decode().catch(() => {})))).then(() =>
				requestAnimationFrame(() => {
					posterGone = true;
					hazeArt ??= posterArt;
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
		loading.deferred = false;
		releaseDeferred();
		if (pointed) controller?.preload(pointed);
		pointed = undefined;
	}

	/**
	 * Fetches a car's U-turn frames and mounts them in slices, in idle time, while the car stands
	 * still. All 192 elements at once took one long frame, and right after the page loads that frame
	 * could be the one a first click lands on (PERF.md, 2026-11-22). A car needs its turn only when
	 * it leaves the stop it arrived at; until every frame is in, or if the import fails, it swaps
	 * poses without the turn. The frames go when the car leaves the DOM, and are built again in
	 * slices when it returns.
	 */
	const PARKED_POLL_MS = 150;
	const TURN_SLICE = 6;
	const IDLE_WAIT_MS = 500;
	const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
	const idle = () =>
		new Promise<void>((resolve) => {
			if ('requestIdleCallback' in window) requestIdleCallback(() => resolve(), { timeout: IDLE_WAIT_MS });
			else setTimeout(resolve, 50);
		});
	function attachTurn(id: CarId) {
		return () => {
			let live = true;
			(async () => {
				await deferredReleased;
				const { turn } = await TURN_LOADERS[id]();
				if (!live) return;
				turns = { ...turns, [id]: turn };
				const total = Math.max(turn.rl.length, turn.lr.length);
				let count = 0;
				while (count < total) {
					if (controller?.running) await pause(PARKED_POLL_MS);
					else {
						await idle();
						if (live && !controller?.running) turnBuilt = { ...turnBuilt, [id]: (count = Math.min(total, count + TURN_SLICE)) };
					}
					if (!live) return;
				}
				await tick();
				if (live) carEls[id].turnReady = true;
			})().catch(() => {});
			return () => {
				live = false;
				carEls[id].turnReady = false;
				turnBuilt = { ...turnBuilt, [id]: 0 };
			};
		};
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

	const TOUCH_HOLD_MS = 80;

	/**
	 * A stack (or a car) mounted after the first view starts invisible; the controller fades it in.
	 * Without a controller (the first view, and Tier 0 throughout) a stack shows once its poster is in.
	 */
	const stackOpacity = (id?: ArtId) => (controller || (id && !opaque.includes(id)) ? 0 : 1);

	/**
	 * Builds an art set's layers (one per frame, unless it is the first view's), then registers its
	 * elements with the controller once they are all bound, and tells it when every image in the
	 * set has loaded and decoded, so the set never fades in half-drawn.
	 */
	function attachStack(id: ArtId) {
		return () => {
			let live = true;
			// Not tracked: this runs as an attachment, which would start over whenever `built` changed.
			let count = untrack(() => built[id] ?? 0);
			(async () => {
				while (live && count < ARTS[id].layers.length) {
					await nextFrame();
					if (!live) return;
					built = { ...built, [id]: ++count };
				}
				await tick();
				if (!live) return;
				const els = stackEls[id];
				stacks.set(id, els);
				controller?.stackMounted();
				const images = [els.back, els.front].flatMap((el) => [...el.querySelectorAll('img')]);
				await Promise.all(images.map((img) => settled(img).then(() => img.decode().catch(() => {}))));
				if (live) controller?.stackReady(id);
			})();
			return () => {
				live = false;
				stacks.delete(id);
				stackEls[id] = emptyStack();
				built = { ...built, [id]: 0 };
				controller?.stackGone(id);
			};
		};
	}

	function startController() {
		const variants = stageState.variants;
		if (!root || !car || !variants) return;
		controller = new StageController(
			{ root, car, cars: carEls },
			scenes,
			stacks,
			posterStop,
			variants,
			stageState.motion,
			{
				placements: (next) => (placements = next),
				arts: setArts,
				driveEnd: (stats) => stageState.drives.push(stats),
				atRest: (art) => (hazeArt = art)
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
			get art() {
				return active.art;
			},
			get drives() {
				return $state.snapshot(stageState.drives);
			},
			variants
		};
	}

	onMount(() => {
		initMotion();
		const variants = (stageState.variants = readVariants());
		if (!stageState.motion) {
			tier0 = true;
			// The same read-only hook as the layered stage (app.d.ts), for the tests: nothing moves.
			window.__stage = {
				frames: 0,
				running: false,
				get state() {
					return { s: 0, v: 0, facing: 1 as const, turning: false, turn: 0, dolly: 0, targetStop: posterStop, placements: [{ id: 0, stop: posterStop, s: 0 }] };
				},
				get art() {
					const weights = Object.fromEntries(ART_IDS.map((id) => [id, id === posterArt ? 1 : 0])) as Record<ArtId, number>;
					return { shown: posterArt, weights };
				},
				drives: [],
				variants
			};
		} else {
			const posters = [...(root?.querySelectorAll<HTMLImageElement>('.poster img') ?? [])];
			const decoded = (img: HTMLImageElement) => settled(img).then(() => img.decode().catch(() => {}));
			Promise.all(posters.map(decoded))
				.then(posterShown)
				.then(() => void mountLayers());
		}
		// A link to a stop that is hovered, focused or touched: get that stop's art ready. Not on
		// save-data, where nothing is fetched before it is asked for, and not while the first view's
		// own images are still held back: a set mounted then would count its blank placeholders as
		// loaded and fade in with holes. Such an early stop is kept until they are let through.
		const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
		const preload = (event: Event) => {
			const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
			if (!link || saveData || link.origin !== location.origin) return;
			const stop = stopFromPath(link.pathname);
			if (!stop) return;
			if (controller && !loading.deferred) controller.preload(stop);
			else pointed = stop;
		};
		// A finger that lands on a link may be starting a scroll: wait a moment, and drop it if it moves.
		let touch: ReturnType<typeof setTimeout> | undefined;
		const touchStart = (event: Event) => {
			clearTimeout(touch);
			touch = setTimeout(() => preload(event), TOUCH_HOLD_MS);
		};
		const touchMove = () => clearTimeout(touch);
		const listeners: [string, (event: Event) => void][] = [
			['pointerover', preload],
			['focusin', preload],
			['touchstart', touchStart],
			['touchmove', touchMove]
		];
		for (const [type, listener] of listeners) document.addEventListener(type, listener, { passive: true });
		return () => {
			clearTimeout(touch);
			for (const [type, listener] of listeners) document.removeEventListener(type, listener);
			controller?.destroy();
		};
	});

	$effect(() => {
		if (tier0 && stageState.motion) {
			// Motion turned on: from the poster to the layered stage, at the stop the poster shows.
			tier0 = false;
			swaps++;
			wanted = [posterArt];
			mounted = opaque = [posterArt];
			void mountLayers();
		}
		controller?.setMotion(stageState.motion);
	});

	beforeNavigate((navigation) => {
		if (navigation.willUnload || !navigation.to) return;
		const stop = stopFromPath(navigation.to.url.pathname);
		if (!stop) return;
		if (tier0) {
			void showPoster(stop);
			// Cancelled or failed: the poster of where the visitor ends up.
			navigation.complete.catch(() => {
				const back = stopFromPath((navigating.to?.url ?? page.url).pathname);
				if (back && tier0) void showPoster(back);
			});
			return;
		}
		navigations++;
		// Start at the click, in parallel with loading the page. Never wait for the drive.
		const drive = () => {
			pointed = undefined;
			loadDeferred();
			if (stop !== controller?.drive.targetStop) posterGone = true;
			controller?.driveTo(stop);
		};
		if (controller) drive();
		else mountLayers().then(drive);
		navigation.complete
			.catch(() => {
				// Cancelled or failed: drive to where the visitor is going instead (a second click
				// that superseded this navigation), or back to the page they are still on.
				const back = stopFromPath((navigating.to?.url ?? page.url).pathname);
				if (back) controller?.driveTo(back);
			})
			.finally(() => {
				if (--navigations === 0) mounted = wanted;
			});
	});

	// SvelteKit does not call beforeNavigate for a click that lands while another navigation is
	// still loading (kit client.js, "the beforeNavigate calls are not triggered"). Whatever page
	// ends up shown, the car goes to its stop; a no-op when it is already heading there.
	afterNavigate(({ to }) => {
		const stop = to && stopFromPath(to.url.pathname);
		if (stop && tier0) void showPoster(stop);
		else if (stop) controller?.driveTo(stop);
	});
</script>

<!--
	defer 'phone': blank on portrait phones until load (off-screen slices).
	defer 'always': blank everywhere until load (images only a drive needs: motion-blurred copies).
-->
{#snippet image(src: Densities, size: [number, number], defer: 'phone' | 'always' | null = null)}
	<picture>
		{#if !loading.deferred}
			<!-- Mounted after the first view: nothing waits. -->
		{:else if defer === 'phone'}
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
{#snippet poster(id: ArtId, part: 'back' | 'front')}
	{@const POSTER = ARTS[id].poster}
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
					fetchpriority={part === 'back' && id === initialArt ? 'high' : 'auto'}
					elementtiming="poster"
					draggable="false"
				/>
			</picture>
		</div>
	{/if}
{/snippet}

<!-- One layer: its tile twice (so a row shifted by up to one tile still covers the frame), and its blurred copy. -->
{#snippet layerRows(id: ArtId, layer: ArtLayer, i: number)}
	<div class="layer" data-layer={layer.id} style:top={pct(layer.top)} style:height={pct(layer.height)} style:--top={layer.top}>
		<div class="row" bind:this={stackEls[id].rows[i]} style:--slices={layer.slices.length * 2}>
			{#each [0, 1] as copy (copy)}
				{#each layer.slices as slice, j (j)}
					{@render image(slice, layer.size, phoneFirstView(j) ? null : 'phone')}
				{/each}
			{/each}
		</div>
		{#if layer.blur}
			<!-- Motion-blurred copy, faded in with speed by the controller. -->
			<div class="row blur" bind:this={stackEls[id].blurRows[i]} style:--slices={layer.blur.length * 2}>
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
	style:--car-col={FRAME.carColumn}
	style:--horizon={pct(FRAME.horizon)}
	style:--hz={FRAME.horizon}
>
	<!-- Behind the car, one group per art set: its sky and its layers, opaque as a whole. -->
	{#each mounted as id (id)}
		<div class="stack" bind:this={stackEls[id].back} style:opacity={stackOpacity(id)}>
			<div class="sky" style:background={SKY[id]}></div>
			{#if !layered || id === posterArt}
				{@render poster(id, 'back')}
			{/if}
			{#if layered}
				{#each layersOf(id, 'back') as { layer, i } (layer.id)}
					{@render layerRows(id, layer, i)}
				{/each}
				<!-- Idle life (CLAUDE.md section 4): haze that drifts over the tree line, behind the
				     landmark and the car. CSS only; see .haze and hazeArt. -->
				{#if id === hazeArt}
					<div class="haze" data-art={id}></div>
				{/if}
			{/if}
		</div>
	{/each}

	{#each placements as placement (placement.id)}
		{@const landmark = LANDMARK[placement.stop]}
		<div
			class="scene"
			style:--hw={SIGN.halfWidth}
			style:--post={signPost(placement.s, ARTS[STOP_ART[placement.stop]])}
			{@attach attachScene(placement.id, SIGN.factor)}
		>
			{#if landmark && layered}
				<!-- The stop's landmark carries its name: no sign beside it. Until the layers mount it is
				     part of the poster (export_stage.mjs), so the first view stays two images. -->
				<div
					class="landmark"
					style:--x={landmark.left}
					style:--y={landmark.top}
					style:--w={landmark.width}
					style:--ht={landmark.height}
				>
					{@render image(landmark.image, landmark.size)}
				</div>
			{:else if !landmark}
				<RoadSign stop={placement.stop} {locale} />
			{/if}
		</div>
	{/each}

	{#if layered}
		<!-- The car column, translated with the car's lead. Everything in it is placed in frame heights
		     from the column (left) and the frame top. -->
		<div class="car" bind:this={car}>
			<!-- Every car in the DOM as two groups: the shadows of all cars first, then the bodies, so
			     while one car fades into another the shadows crossfade under bodies that stay opaque. -->
			{#each cars as carId (carId)}
				<div class="group" bind:this={carEls[carId].shadows} style:opacity={stackOpacity()}>
					{#each POSES as id (id)}
						{@const p = CARS[carId].poses[id]}
						<div
							class="placed"
							data-shadow={id}
							bind:this={carEls[carId].poses[id].shadow}
							style:--x={p.left}
							style:--y={p.top}
							style:--w={p.width}
							style:--ht={p.height}
							style:opacity={id === 'R' ? 1 : 0}
						>
							{@render image(p.shadow, p.size, id === 'R' ? null : 'always')}
						</div>
					{/each}
					{#each TURNS as seq (seq)}
						{#each turnFrames(carId, seq) as frame, k (k)}
							<div
								class="placed frame"
								bind:this={carEls[carId].turnShadows[seq][k]}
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
				</div>
			{/each}
			{#each cars as carId (carId)}
				<div class="group" data-car={carId} bind:this={carEls[carId].bodies} style:opacity={stackOpacity()} {@attach attachTurn(carId)}>
					<!-- Each pose: the body pitches and bounces on its springs while the shadow stays on the
					     road and the wheels roll. The far-lane pose (L) only shows after a U-turn. -->
					{#each POSES as id (id)}
						{@const p = CARS[carId].poses[id]}
						{@const defer = id === 'R' ? null : 'always'}
						{@const wheel = p.wheel.size[0] / FRAME.frameHeight}
						{@const pivot = (p.wheel.centres[0].x + p.wheel.centres[1].x) / 2}
						<div
							class="placed"
							data-pose={id}
							bind:this={carEls[carId].poses[id].el}
							style:--x={p.left}
							style:--y={p.top}
							style:--w={p.width}
							style:--ht={p.height}
							style:opacity={id === 'R' ? 1 : 0}
						>
							<div
								class="sprite body"
								bind:this={carEls[carId].poses[id].body}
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
									<div class="spin" bind:this={carEls[carId].poses[id].wheels[k]}>
										<div class="sprite" bind:this={carEls[carId].poses[id].wheelSharp[k]}>
											{@render image(p.wheel.image, p.wheel.size, defer)}
										</div>
										<div class="sprite" bind:this={carEls[carId].poses[id].wheelBlur[k]} style:opacity="0">
											{@render image(p.wheel.blur, p.wheel.size, 'always')}
										</div>
									</div>
								</div>
							{/each}
						</div>
					{/each}

					<!-- U-turn frames, crossfaded in pairs by the controller, each car frame above the one
					     before it. Mounted in slices once the car's turn manifest has arrived. -->
					{#each TURNS as seq (seq)}
						{#each turnFrames(carId, seq) as frame, k (k)}
							<div
								class="placed frame"
								bind:this={carEls[carId].turnCars[seq][k]}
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
				</div>
			{/each}
		</div>

	{/if}

	<!-- In front of the car, one group per art set. -->
	{#each mounted as id (id)}
		<div class="stack" bind:this={stackEls[id].front} style:opacity={stackOpacity(id)} {@attach attachStack(id)}>
			{#if layered}
				{#each layersOf(id, 'front') as { layer, i } (layer.id)}
					{@render layerRows(id, layer, i)}
				{/each}
			{/if}
			{#if !layered || id === posterArt}
				{@render poster(id, 'front')}
			{/if}
		</div>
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

	.stack,
	.sky,
	.fade {
		position: absolute;
		inset: 0;
	}

	.stack {
		pointer-events: none;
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

	/*
	 * Two bands of soft haze, twice the frame wide, each drawn twice side by side so that sliding
	 * one of them by half its width loops without a seam. They drift at different, very low speeds
	 * (one frame width in 75 s and in 130 s), transform only. Every patch fades out inside the
	 * band, so nothing is cut off at its edges and no mask is needed (a mask over two moving
	 * layers is drawn again every frame). The controller holds them still during a drive and
	 * while the stage is off screen (data-idle-paused); with motion off there is no haze at all. The haze fades in a moment after its layers: the
	 * layered frame replaces the poster unseen, and haze popping in at that moment would show.
	 */
	.haze {
		--haze: var(--color-paper);
		--soft: color-mix(in oklch, var(--haze) 36%, transparent);
		--thin: color-mix(in oklch, var(--haze) 22%, transparent);
		position: absolute;
		left: 0;
		top: 30%;
		width: 200%;
		height: 50%;
		pointer-events: none;
		animation: haze-in 4s ease-out 1.5s both;
	}

	@keyframes haze-in {
		from {
			opacity: 0;
		}
	}

	.haze[data-art='contact'] {
		--haze: var(--color-horizon-dusk);
	}

	.haze::before,
	.haze::after {
		content: '';
		position: absolute;
		inset: 0;
		background-repeat: repeat-x;
		background-size: 50% 100%;
		will-change: transform;
		animation: drift 150s linear infinite;
	}

	.haze::before {
		background-image:
			radial-gradient(ellipse 24% 40% at 14% 66%, var(--soft), transparent 72%),
			radial-gradient(ellipse 30% 36% at 52% 58%, var(--thin), transparent 70%),
			radial-gradient(ellipse 20% 42% at 84% 68%, var(--soft), transparent 72%);
	}

	.haze::after {
		background-image:
			radial-gradient(ellipse 34% 36% at 30% 70%, var(--thin), transparent 70%),
			radial-gradient(ellipse 22% 34% at 70% 62%, var(--soft), transparent 72%);
		animation-duration: 260s;
		animation-direction: reverse;
	}

	@keyframes drift {
		to {
			transform: translateX(-50%);
		}
	}

	:global([data-idle-paused]) .haze::before,
	:global([data-idle-paused]) .haze::after {
		animation-play-state: paused;
	}

	:global([data-motion='off']) .haze {
		display: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.haze {
			display: none;
		}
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

	/* Placed from the stop's centre (the middle of the scene box) and the frame top, in frame heights. */
	.landmark {
		position: absolute;
		left: calc((var(--hw) + var(--x)) * var(--h));
		top: calc(var(--y) * var(--h));
		width: calc(var(--w) * var(--h));
		height: calc(var(--ht) * var(--h));
	}

	.row :global(img),
	.landmark :global(img),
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

	/* A car's shadows or bodies: no box of its own, its children are placed from the car column. */
	.group {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 100%;
	}

	.sprite {
		position: absolute;
		inset: 0;
	}

	.body,
	.spin {
		will-change: transform;
	}

	.landmark :global(picture),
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

	:global([data-motion='off']) .stack,
	:global([data-motion='off']) .scene {
		transition: opacity 180ms ease-out;
	}
</style>
