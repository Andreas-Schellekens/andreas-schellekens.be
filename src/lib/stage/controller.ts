import type { StopId } from '#lib/stops.ts';
import { Drive, PRESETS, type Placement, type View } from './drive';
import { createLoop } from './loop';
import { FrameRecorder, type DriveStats } from './perf';
import { RouteProgress, emitRoute } from './route';
import { ARTS, ART_CAR, ART_IDS, CARS, CAR_IDS, DOLLY, FACTOR, FRAME, SCENE_LAYERS, STOP_ART, STOP_GRID, dollyScale, type ArtId, type CarId } from './scene';
import type { Variants } from './variants';

export const POSES = ['R', 'L'] as const;
export type PoseId = (typeof POSES)[number];
export const TURNS = ['rl', 'lr'] as const;
export type TurnId = (typeof TURNS)[number];

/** One pose of a car (CarArt.poses). */
export interface PoseElements {
	/** The body and the wheels, shown or hidden as a whole. */
	el: HTMLElement;
	/** The contact shadow, shown and hidden with it. */
	shadow: HTMLElement;
	/** Pitches and bounces on the springs. */
	body: HTMLElement;
	/** Rear and front wheel: the rotating element, and its sharp and blurred sprite. */
	wheels: HTMLElement[];
	wheelSharp: HTMLElement[];
	wheelBlur: HTMLElement[];
}

export interface StageElements {
	root: HTMLElement;
	/** Carries the car's lead. */
	car: HTMLElement;
	/** One entry per car; a car that is not in the DOM has no groups. */
	cars: Record<CarId, CarElements>;
}

/**
 * One car in the DOM, as two groups: every shadow, and above the shadows of all cars every body.
 * While one car fades into another the shadows crossfade and the bodies lie over each other, so
 * the car never turns see-through and its shadow never doubles.
 */
export interface CarElements {
	shadows: HTMLElement | null;
	bodies: HTMLElement | null;
	poses: Record<PoseId, PoseElements>;
	/** U-turn frames per sequence, in time order: the car, and its shadow. */
	turnCars: Record<TurnId, HTMLElement[]>;
	turnShadows: Record<TurnId, HTMLElement[]>;
	/** Every turn frame of both sequences is in the DOM; they mount in slices (Stage.svelte). */
	turnReady: boolean;
}

/**
 * One art set in the DOM: everything behind the car (sky included, so the group is opaque) and
 * everything in front of it. Each group fades as a whole.
 */
export interface StackElements {
	back: HTMLElement;
	front: HTMLElement;
	/** One row of tile slices per entry in the art's layers, same order. */
	rows: HTMLElement[];
	/** Motion-blurred row per layer that has one (sparse, same index as rows). */
	blurRows: HTMLElement[];
}

/** A stop's scenery element in one layer. */
export interface SceneEntry {
	el: HTMLElement;
	factor: number;
}

export interface StageCallbacks {
	/** Called when the set of placed stops changes (rare, never per frame). */
	placements(placements: Placement[]): void;
	/** Called when the art sets that must be in the DOM change (rare, never per frame). */
	arts(ids: ArtId[]): void;
	/** Called when a drive comes to rest, with its frame statistics. */
	driveEnd(stats: DriveStats): void;
	/** Called whenever the stage is at rest and on screen, with the art it shows: time for idle life. */
	atRest(art: ArtId): void;
}

/**
 * One stop's art fades into the next in this many seconds, linearly, once the car is nearer the
 * next stop: by then it is at speed and the near layers are motion-blurred, so two landscapes are
 * never both sharp on screen. The far layers (ridge, hills) hardly move and simply dissolve.
 */
const ART_FADE = 0.6;
const FADE_MS = 180;
/** A preloaded art set that is not driven to is dropped again after this long. */
const PRELOAD_HOLD_MS = 8000;
const VIEW_MARGIN = 0.05;
const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;

/**
 * Motion blur fades in with each layer's own speed (H/s): none below `from`, full at `full`.
 * At top speed the road moves 0.15 H per frame, so it is fully blurred for most of a drive.
 */
const LAYER_BLUR = { from: 0.8, full: 4 };
/**
 * The front plants and the telephone poles swap sharp for blurred (thin things go see-through
 * when blurred, as on film). The others keep the sharp copy under the blurred one: their ground is
 * opaque, and a crossfade would let the layer behind show through halfway.
 */
const CROSSFADE: ReadonlySet<string> = new Set(['front', 'poles']);
/**
 * Opacity of an art set that is loaded but not in the picture yet. The browser does not draw a
 * group at opacity 0, so the first frame of a fade had to paint every layer of the new set at once:
 * 36 to 55 ms at 4x CPU on a desktop-sized stage, in the middle of the drive (PERF.md, 2026-11-21).
 * At one percent nobody sees it, and it is painted when it becomes ready: while the visitor still
 * points at the link, or at the start of the drive.
 */
const WARM = 0.01;
/**
 * The rim has six spokes, 60 degrees apart. Above about 25 degrees of turn per 60 Hz frame
 * the eye loses track of them (the wagon-wheel effect), so the spin-blurred sprite takes over
 * between 6 and 25 degrees per frame.
 */
const WHEEL_RADIUS = CARS.home.poses.R.wheel.radius;
const WHEEL_BLUR = { from: 6 * DEG * 60 * WHEEL_RADIUS, full: 25 * DEG * 60 * WHEEL_RADIUS };
/** Body bounce on the springs while driving: amplitude in H at speed, two road frequencies in Hz. */
const BOUNCE = { amplitude: 0.0015, speed: 3, hz: [9.3, 13.1] };

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const smooth = (x: number, { from, full }: { from: number; full: number }) =>
	smoothstep(Math.min(1, Math.max(0, (x - from) / (full - from))));

/**
 * Connects the drive model to the stage DOM. Writes only `transform` and `opacity`,
 * and runs its animation loop only while something moves.
 */
export class StageController {
	readonly drive: Drive;
	/** Animation frames run since load. Zero after a direct landing. */
	frames = 0;

	private els: StageElements;
	private scenes: Map<number, SceneEntry[]>;
	private stacks: Map<ArtId, StackElements>;
	private callbacks: StageCallbacks;
	private loop = createLoop((dt, now) => this.tick(dt, now));
	private recorder = new FrameRecorder();
	/** Share of each art set in the picture, 0 to 1. They add up to 1 except briefly after a retarget. */
	private weights: Record<ArtId, number>;
	/** The art set the weights move toward. */
	private shown: ArtId;
	/** Art sets whose images have loaded and decoded. A set is never faded in before that. */
	private ready = new Set<ArtId>();
	/** Art sets kept in the DOM a moment longer, for the CSS fade when motion is off. */
	private leaving = new Set<ArtId>();
	private leaveTimer: ReturnType<typeof setTimeout> | undefined;
	/** The art set of a stop the visitor points at, kept ready for a drive (see preload). */
	private held: ArtId | undefined;
	private holdTimer: ReturnType<typeof setTimeout> | undefined;
	private mounted = '';
	private height = 1;
	private width = 1;
	private anchor = 0;
	private motion: boolean;
	private onScreen = true;
	private fadeTimer: ReturnType<typeof setTimeout> | undefined;
	private resizeObserver: ResizeObserver;
	private intersectionObserver: IntersectionObserver;
	private onVisibility = () => this.updateVisibility();
	/** Last opacity written per element. Weak: art sets come and go, and their elements must be freed. */
	private opacities = new WeakMap<HTMLElement, string>();
	/** How far the camera moves in at full dolly, in metres (variant `depth`). */
	private dollyMax: number;
	/** Car elements now shown: a pose, or two turn frames and their shadows. */
	private carShown = new Map<CarId, HTMLElement[]>();
	private images = new WeakMap<HTMLElement, HTMLImageElement | null>();
	/** The car's place on the route map in the navigation. */
	private route: RouteProgress;

	constructor(
		els: StageElements,
		scenes: Map<number, SceneEntry[]>,
		stacks: Map<ArtId, StackElements>,
		stop: StopId,
		variants: Variants,
		motion: boolean,
		callbacks: StageCallbacks
	) {
		this.els = els;
		this.scenes = scenes;
		this.stacks = stacks;
		this.callbacks = callbacks;
		this.motion = motion;
		this.drive = new Drive(stop, PRESETS[variants.preset], variants.mode, SCENE_LAYERS, STOP_GRID);
		this.dollyMax = DOLLY[variants.depth];
		this.shown = STOP_ART[stop];
		this.ready.add(this.shown);
		this.weights = Object.fromEntries(ART_IDS.map((id) => [id, id === this.shown ? 1 : 0])) as Record<ArtId, number>;
		this.mounted = this.shown;
		this.route = new RouteProgress(stop);
		emitRoute(this.route.index);

		this.resizeObserver = new ResizeObserver(() => {
			this.measure();
			if (!this.loop.running) this.render();
		});
		this.resizeObserver.observe(els.root);
		this.intersectionObserver = new IntersectionObserver(([entry]) => {
			this.onScreen = entry.isIntersecting;
			this.updateVisibility();
		});
		this.intersectionObserver.observe(els.root);
		document.addEventListener('visibilitychange', this.onVisibility);
		this.measure();
	}

	get running(): boolean {
		return this.loop.running;
	}

	driveTo(stop: StopId): void {
		if (!this.motion) {
			if (this.drive.arriveAt(stop)) this.fadeSwap();
			this.route.jump(stop);
			emitRoute(this.route.index);
			return;
		}
		if (!this.drive.driveTo(stop, this.view())) return;
		this.route.retarget(stop, this.drive.s, this.drive.targetPlacement.s);
		this.publish();
		if (!this.visible) {
			this.finishNow();
			return;
		}
		if (!this.recorder.recording) this.recorder.start(performance.now());
		this.pauseIdle(true);
		this.loop.start();
	}

	setMotion(enabled: boolean): void {
		this.motion = enabled;
		if (!enabled) this.finishNow();
	}

	/** Positions a scene element the moment it is added, so it never shows at the wrong place for a frame. */
	placeScene(id: number, entry: SceneEntry): void {
		const placement = this.drive.placements.find((p) => p.id === id);
		if (!placement) return;
		entry.el.style.transform = this.sceneTransform(placement, entry.factor);
		const fadingIn = !this.motion && id === this.drive.targetId && this.drive.placements.length > 1;
		if (fadingIn) {
			entry.el.style.opacity = '0';
			requestAnimationFrame(() => requestAnimationFrame(() => (entry.el.style.opacity = '1')));
		}
	}

	/**
	 * Gets a stop's art ready before the click: the visitor hovers, focuses or touches a link to it
	 * (CLAUDE.md section 6). Creating and decoding the set then happens while nothing moves, not in
	 * the first frames of the drive. One set at a time, dropped again if no drive follows.
	 */
	preload(stop: StopId): void {
		this.held = STOP_ART[stop];
		clearTimeout(this.holdTimer);
		this.holdTimer = setTimeout(() => {
			this.held = undefined;
			this.publishArts();
		}, PRELOAD_HOLD_MS);
		this.publishArts();
	}

	/** An art set's elements are in the DOM (and in `stacks`): place them before they show. */
	stackMounted(): void {
		if (!this.loop.running) this.render();
	}

	/** An art set's images have loaded and decoded: it may fade in. */
	stackReady(id: ArtId): void {
		if (this.ready.has(id)) return;
		this.ready.add(id);
		// A preloaded set only has to be ready; nothing fades until a drive goes there. One render
		// puts it in the picture at WARM, so it is painted now and not in the first frame of its fade.
		if (this.loop.running) return;
		if (id !== STOP_ART[this.drive.targetStop]) return this.render();
		if (this.motion && this.visible) {
			this.pauseIdle(true);
			this.loop.start();
		} else {
			this.showNow();
			this.render();
		}
	}

	stackGone(id: ArtId): void {
		this.ready.delete(id);
	}

	/** The art in the picture, for tests and the HUD. */
	get art(): { shown: ArtId; weights: Record<ArtId, number> } {
		return { shown: this.shown, weights: { ...this.weights } };
	}

	destroy(): void {
		this.loop.stop();
		clearTimeout(this.fadeTimer);
		clearTimeout(this.leaveTimer);
		clearTimeout(this.holdTimer);
		this.resizeObserver.disconnect();
		this.intersectionObserver.disconnect();
		document.removeEventListener('visibilitychange', this.onVisibility);
	}

	private get visible(): boolean {
		return this.onScreen && !document.hidden;
	}

	/**
	 * Idle life (the drifting haze, CSS in Stage.svelte) holds still during a drive, which then
	 * costs what it did without it, and while nobody can see the stage.
	 */
	private pauseIdle(moving: boolean): void {
		this.els.root.toggleAttribute('data-idle-paused', moving || !this.visible);
		if (!moving && this.visible) this.callbacks.atRest(this.shown);
	}

	private updateVisibility(): void {
		this.pauseIdle(this.loop.running);
		if (!this.visible && this.loop.running) this.finishNow();
	}

	private measure(): void {
		const root = this.els.root;
		this.height = root.clientHeight || 1;
		this.width = root.clientWidth || 1;
		const anchorPercent = parseFloat(getComputedStyle(root).getPropertyValue('--anchor')) || 50;
		this.anchor = (anchorPercent / 100) * this.width;
	}

	private view(): View {
		return {
			left: this.anchor / this.height + VIEW_MARGIN,
			right: (this.width - this.anchor) / this.height + VIEW_MARGIN
		};
	}

	private publish(): void {
		this.callbacks.placements([...this.drive.placements]);
		this.publishArts();
	}

	/** In the DOM: the art in the picture, the target stop's (it loads while the car drives), a preloaded set, and any fading out. */
	private publishArts(): void {
		const target = STOP_ART[this.drive.targetStop];
		const ids = ART_IDS.filter((id) => this.weights[id] > 0 || id === target || id === this.held || this.leaving.has(id));
		const key = ids.join();
		if (key === this.mounted) return;
		this.mounted = key;
		this.callbacks.arts(ids);
	}

	/**
	 * Moves the weights toward the art of the stop the car is in. If that art has not loaded yet,
	 * the picture stays as it is: the car drives on through the landscape it left, which repeats,
	 * and the new one fades in when it is there. Returns true while a fade runs.
	 */
	private blend(dt: number): boolean {
		const want = STOP_ART[this.drive.nearStop];
		if (this.ready.has(want)) this.shown = want;
		const step = dt / ART_FADE;
		let fading = false;
		for (const id of ART_IDS) {
			const target = id === this.shown ? 1 : 0;
			const weight = this.weights[id];
			if (weight === target) continue;
			this.weights[id] = weight + Math.min(step, Math.max(-step, target - weight));
			fading = true;
		}
		if (fading) this.publishArts();
		return fading;
	}

	/**
	 * Shows the target stop's art at once, if it has loaded. With motion off, CSS fades the group
	 * opacities, so the art that leaves stays in the DOM until that fade is over.
	 */
	private showNow(): void {
		const want = STOP_ART[this.drive.targetStop];
		if (this.ready.has(want)) {
			this.shown = want;
			for (const id of ART_IDS) {
				if (id !== want && this.weights[id] > 0) this.leaving.add(id);
				this.weights[id] = id === want ? 1 : 0;
			}
			clearTimeout(this.leaveTimer);
			this.leaveTimer = setTimeout(() => {
				this.leaving.clear();
				this.publishArts();
			}, FADE_MS + 20);
		}
		this.publishArts();
	}

	/** Ends any motion at once: hidden tab, stage scrolled away, or motion switched off. */
	private finishNow(): void {
		this.loop.stop();
		this.pauseIdle(false);
		this.recorder.finish();
		this.drive.snap();
		this.drive.prune(this.view());
		this.route.update(this.drive.s);
		emitRoute(this.route.index);
		this.publish();
		this.showNow();
		this.render();
	}

	/** Motion off: the new stop fades in where the car stands, the old one fades out, under 200 ms. */
	private fadeSwap(): void {
		this.publish();
		this.showNow();
		this.render();
		for (const p of this.drive.placements) {
			if (p.id === this.drive.targetId) continue;
			for (const entry of this.scenes.get(p.id) ?? []) entry.el.style.opacity = '0';
		}
		clearTimeout(this.fadeTimer);
		this.fadeTimer = setTimeout(() => {
			this.drive.keepOnlyTarget();
			this.publish();
		}, FADE_MS + 20);
	}

	private tick(dt: number, now: number): boolean {
		const workStart = performance.now();
		this.frames++;
		this.drive.step(dt);
		if (this.drive.prune(this.view())) this.publish();
		this.route.update(this.drive.s);
		emitRoute(this.route.index);

		const fading = this.blend(dt);

		this.render();
		this.recorder.frame(now, performance.now() - workStart);

		const done = this.drive.settled && !fading;
		if (done) {
			this.pauseIdle(false);
			const stats = this.recorder.finish();
			if (stats) this.callbacks.driveEnd(stats);
		}
		return !done;
	}

	/** Writes opacity only when it changes (two decimals), to keep style work per frame small. */
	private setOpacity(el: HTMLElement, value: number): void {
		const next = value.toFixed(2);
		if (this.opacities.get(el) === next) return;
		this.opacities.set(el, next);
		el.style.opacity = next;
	}

	/**
	 * True once the element is there and its image has loaded (deferred images are a 1 px blank
	 * until then; turn frames mount with the deferred images).
	 */
	private loaded(el: HTMLElement | undefined): boolean {
		if (!el) return false;
		let img = this.images.get(el);
		if (img === undefined) {
			img = el.querySelector('img');
			this.images.set(el, img);
		}
		return !!img && img.complete && img.naturalWidth > 1;
	}

	/** Shows these elements of a car at these opacities and hides the ones shown before. */
	private showCar(id: CarId, shown: HTMLElement[], opacities: number[]): void {
		for (const el of this.carShown.get(id) ?? []) if (!shown.includes(el)) this.setOpacity(el, 0);
		shown.forEach((el, k) => this.setOpacity(el, opacities[k]));
		this.carShown.set(id, shown);
	}

	/**
	 * Picks what shows of the car: the pose it faces, or, during a U-turn, two neighbouring turn
	 * frames crossfaded. The later frame lies over the earlier one and fades in over the first half
	 * of the step; the earlier one fades out over the second half. One of them is always fully
	 * opaque, so the car never turns see-through, and where their outlines differ the earlier frame
	 * fades away instead of popping off. The shadows, see-through anyway, crossfade evenly.
	 * Frames and the far-lane pose load after the page; until they have, the car shows the pose
	 * that is there. Returns the pose shown, if any.
	 */
	private renderCar(id: CarId, set: CarElements): PoseId | null {
		const { drive } = this;
		const from: PoseId = drive.facing === 1 ? 'R' : 'L';
		if (drive.turning && set.turnReady) {
			const sequence: TurnId = from === 'R' ? 'rl' : 'lr';
			const cars = set.turnCars[sequence];
			const shadows = set.turnShadows[sequence];
			const position = smoothstep(drive.turn) * (cars.length - 1);
			const i = Math.min(cars.length - 2, Math.floor(position));
			const f = position - i;
			if (this.loaded(cars[i]) && this.loaded(cars[i + 1])) {
				const next = Math.min(1, 2 * f);
				const previous = Math.min(1, 2 - 2 * f);
				this.showCar(id, [cars[i], cars[i + 1], shadows[i], shadows[i + 1]], [previous, next, 1 - f, f]);
				return null;
			}
		}
		// The far-lane pose loads after the load event: until it has, a car that has turned stays in
		// the near-lane pose. Never the other way round: the near-lane pose is the parked car, and
		// showing the far-lane one because it happened to load first would put the car in the wrong lane.
		const pose = from === 'L' && !this.loaded(set.poses.L.body) ? 'R' : from;
		this.showCar(id, [set.poses[pose].el, set.poses[pose].shadow], [1, 1]);
		return pose;
	}

	/**
	 * Translation and camera-dolly scale for an element moving with a layer of this factor. CSS puts
	 * each element's transform origin on the horizon at the car anchor (the camera's principal
	 * point), so scaling there is what moving the camera in does; the translation scales along.
	 */
	private layerTransform(x: number, factor: number): string {
		const k = dollyScale(factor, this.dollyMax * this.drive.dolly);
		// At the rendered framing (the car at rest) the offset snaps to whole device pixels. At a
		// fractional offset the edges of two neighbouring slices are each drawn part see-through, and
		// a hairline shows where they meet: plain to see at a stop, in the dark dusk art most of all.
		if (k === 1) {
			const dpr = window.devicePixelRatio || 1;
			return `translate3d(${Math.round(x * dpr) / dpr}px,0,0)`;
		}
		return `translate3d(${(k * x).toFixed(2)}px,0,0) scale(${k.toFixed(4)})`;
	}

	private sceneTransform(placement: Placement, factor: number): string {
		return this.layerTransform((placement.s - this.drive.camera) * factor * this.height, factor);
	}

	private render(): void {
		const { drive, els, height } = this;
		const camera = drive.camera;

		// CSS places each row with the tile's car column under the anchor (camera 0). The row holds
		// two tiles, so wrapping its left edge into [-tile, 0) keeps the frame covered up to one tile wide.
		const tile = FRAME.tile * height;
		const base = this.anchor - FRAME.carColumn * height;
		const speed = Math.abs(drive.v);
		// Groups in stacking order. Behind the car each group is opaque, so "over" blends them
		// exactly: a group's opacity is its weight over the sum of the weights up to it (the lowest
		// one in the picture gets 1). The groups in front are see-through and each take their weight.
		// With motion off the weights jump and CSS fades the opacities. Two opaque groups fading
		// against each other would let the page show through halfway, so a set that leaves from
		// under the new one stays at 1 until it is removed, and only the one on top fades.
		const total = ART_IDS.reduce((sum, id) => sum + this.weights[id], 0);
		const shownAt = ART_IDS.indexOf(this.shown);
		let below = 0;
		ART_IDS.forEach((id, at) => {
			const weight = this.weights[id] / total;
			below += weight;
			const stack = this.stacks.get(id);
			if (!stack) return;
			const under = this.leaving.has(id) && at < shownAt;
			const warm = this.motion && weight === 0 && this.ready.has(id) ? WARM : 0;
			this.setOpacity(stack.back, Math.max(warm, under ? 1 : below > 0 ? weight / below : 0));
			this.setOpacity(stack.front, Math.max(warm, weight));
			ARTS[id].layers.forEach((layer, i) => {
				const row = stack.rows[i];
				if (!row) return;
				const x = base - camera * FACTOR[layer.id] * height;
				const left = (((x % tile) + tile) % tile) - tile;
				const transform = this.layerTransform(left - base, FACTOR[layer.id]);
				row.style.transform = transform;
				const blurred = stack.blurRows[i];
				if (!blurred) return;
				const amount = smooth(speed * FACTOR[layer.id], LAYER_BLUR);
				blurred.style.transform = transform;
				this.setOpacity(blurred, amount);
				if (CROSSFADE.has(layer.id)) this.setOpacity(row, 1 - amount);
			});
		});

		for (const placement of drive.placements) {
			for (const entry of this.scenes.get(placement.id) ?? []) {
				entry.el.style.transform = this.sceneTransform(placement, entry.factor);
			}
		}

		// The car stays on the road layer: same factor, same dolly scale.
		els.car.style.transform = this.layerTransform(drive.lead * height, FACTOR.road);

		// Each car in the DOM shows the same pose; its share of the picture is that of the art it
		// belongs to. Bodies lie over each other, bottom first, like the art's back groups.
		let under = 0;
		for (const id of CAR_IDS) {
			const set = els.cars[id];
			if (!set.shadows || !set.bodies) {
				this.carShown.delete(id);
				continue;
			}
			const weight = ART_IDS.reduce((sum, art) => sum + (ART_CAR[art] === id ? this.weights[art] : 0), 0) / total;
			under += weight;
			this.setOpacity(set.shadows, weight);
			this.setOpacity(set.bodies, weight > 0 ? weight / under : 0);
			this.renderPose(id, set, speed, height);
		}
	}

	/** One car: what shows of it, the body on its springs, the wheels rolling. */
	private renderPose(id: CarId, set: CarElements, speed: number, height: number): void {
		const { drive } = this;
		const pose = this.renderCar(id, set);
		if (pose) {
			const { body, wheels, wheelSharp, wheelBlur } = set.poses[pose];
			const t = performance.now() / 1000;
			const road = BOUNCE.hz.reduce((sum, hz, k) => sum + Math.sin(TWO_PI * hz * t + k * 1.3), 0) / BOUNCE.hz.length;
			const bounce = road * BOUNCE.amplitude * height * Math.min(1, speed / BOUNCE.speed);
			// Nose up is counter-clockwise on screen when the car faces right, clockwise when it faces left.
			const pitch = pose === 'R' ? -drive.pitch : drive.pitch;
			body.style.transform = `translate3d(0,${bounce.toFixed(2)}px,0) rotate(${pitch.toFixed(3)}deg)`;

			// Rolling without slip on the road image under the wheel, which moves by s whichever lane
			// the car is in: angle is distance over the pose's own on-screen radius. Driving left, s
			// falls and the wheels turn anticlockwise, as they should.
			const angle = (drive.s / CARS[id].poses[pose].wheel.radius) % TWO_PI;
			const blur = smooth(speed, WHEEL_BLUR);
			wheels.forEach((wheel, k) => {
				wheel.style.transform = `rotate(${angle.toFixed(4)}rad)`;
				this.setOpacity(wheelSharp[k], 1 - blur);
				this.setOpacity(wheelBlur[k], blur);
			});
		}
	}
}
