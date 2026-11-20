import { STOPS, type StopId } from '#lib/stops.ts';
import { Drive, PRESETS, type Placement, type View } from './drive';
import { createLoop } from './loop';
import { FrameRecorder, type DriveStats } from './perf';
import { RouteProgress, emitRoute } from './route';
import { ART, DOLLY, FACTOR, SCENE_LAYERS, STOP_GRID, dollyScale } from './scene';
import type { Variants } from './variants';

export const POSES = ['R', 'L'] as const;
export type PoseId = (typeof POSES)[number];
export const TURNS = ['rl', 'lr'] as const;
export type TurnId = (typeof TURNS)[number];

/** One pose of the car (ART.car.poses). */
export interface PoseElements {
	/** Shown or hidden as a whole. */
	el: HTMLElement;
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
	poses: Record<PoseId, PoseElements>;
	/** U-turn frames per sequence, same order as ART.car.turn: the car, and its shadow. */
	turnCars: Record<TurnId, HTMLElement[]>;
	turnShadows: Record<TurnId, HTMLElement[]>;
	/** One row of tile slices per entry in ART.layers, same order. */
	rows: HTMLElement[];
	/** Motion-blurred row per layer that has one (sparse, same index as rows). */
	blurRows: HTMLElement[];
	skies: Record<StopId, HTMLElement>;
}

/** A stop's scenery element in one layer. */
export interface SceneEntry {
	el: HTMLElement;
	factor: number;
}

export interface StageCallbacks {
	/** Called when the set of placed stops changes (rare, never per frame). */
	placements(placements: Placement[]): void;
	/** Called when a drive comes to rest, with its frame statistics. */
	driveEnd(stats: DriveStats): void;
}

const SKY_SMOOTHING = 0.25;
const FADE_MS = 180;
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
 * The rim has six spokes, 60 degrees apart. Above about 25 degrees of turn per 60 Hz frame
 * the eye loses track of them (the wagon-wheel effect), so the spin-blurred sprite takes over
 * between 6 and 25 degrees per frame.
 */
const WHEEL_RADIUS = ART.car.poses.R.wheel.radius;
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
	private callbacks: StageCallbacks;
	private loop = createLoop((dt, now) => this.tick(dt, now));
	private recorder = new FrameRecorder();
	private sky: Record<StopId, number>;
	private height = 1;
	private width = 1;
	private anchor = 0;
	private motion: boolean;
	private onScreen = true;
	private fadeTimer: ReturnType<typeof setTimeout> | undefined;
	private resizeObserver: ResizeObserver;
	private intersectionObserver: IntersectionObserver;
	private onVisibility = () => this.updateVisibility();
	private opacities = new Map<HTMLElement, string>();
	/** How far the camera moves in at full dolly, in metres (variant `depth`). */
	private dollyMax: number;
	/** Car elements now shown: a pose, or two turn frames and their shadows. */
	private carShown: HTMLElement[] = [];
	private images = new WeakMap<HTMLElement, HTMLImageElement | null>();
	/** The car's place on the route map in the navigation. */
	private route: RouteProgress;

	constructor(
		els: StageElements,
		scenes: Map<number, SceneEntry[]>,
		stop: StopId,
		variants: Variants,
		motion: boolean,
		callbacks: StageCallbacks
	) {
		this.els = els;
		this.scenes = scenes;
		this.callbacks = callbacks;
		this.motion = motion;
		this.drive = new Drive(stop, PRESETS[variants.preset], variants.mode, SCENE_LAYERS, STOP_GRID);
		this.dollyMax = DOLLY[variants.depth];
		this.sky = this.drive.stopWeights();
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

	destroy(): void {
		this.loop.stop();
		clearTimeout(this.fadeTimer);
		this.resizeObserver.disconnect();
		this.intersectionObserver.disconnect();
		document.removeEventListener('visibilitychange', this.onVisibility);
	}

	private get visible(): boolean {
		return this.onScreen && !document.hidden;
	}

	private updateVisibility(): void {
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
	}

	/** Ends any motion at once: hidden tab, stage scrolled away, or motion switched off. */
	private finishNow(): void {
		this.loop.stop();
		this.recorder.finish();
		this.drive.snap();
		this.drive.prune(this.view());
		this.route.update(this.drive.s);
		emitRoute(this.route.index);
		this.publish();
		this.sky = this.drive.stopWeights();
		this.render();
	}

	/** Motion off: the new stop fades in where the car stands, the old one fades out, under 200 ms. */
	private fadeSwap(): void {
		this.publish();
		this.sky = this.drive.stopWeights();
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

		const weights = this.drive.stopWeights();
		const blend = 1 - Math.exp(-dt / SKY_SMOOTHING);
		let skyDone = true;
		for (const stop of STOPS) {
			const next = this.sky[stop] + (weights[stop] - this.sky[stop]) * blend;
			const close = Math.abs(weights[stop] - next) < 0.004;
			this.sky[stop] = close ? weights[stop] : next;
			skyDone &&= close;
		}

		this.render();
		this.recorder.frame(now, performance.now() - workStart);

		const done = this.drive.settled && skyDone;
		if (done) {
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

	/** Shows these car elements at these opacities and hides the ones shown before. */
	private showCar(shown: HTMLElement[], opacities: number[]): void {
		for (const el of this.carShown) if (!shown.includes(el)) this.setOpacity(el, 0);
		shown.forEach((el, k) => this.setOpacity(el, opacities[k]));
		this.carShown = shown;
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
	private renderCar(): PoseId | null {
		const { drive, els } = this;
		const from: PoseId = drive.facing === 1 ? 'R' : 'L';
		if (drive.turning) {
			const sequence: TurnId = from === 'R' ? 'rl' : 'lr';
			const cars = els.turnCars[sequence];
			const shadows = els.turnShadows[sequence];
			const position = smoothstep(drive.turn) * (cars.length - 1);
			const i = Math.min(cars.length - 2, Math.floor(position));
			const f = position - i;
			if (this.loaded(cars[i]) && this.loaded(cars[i + 1])) {
				const next = Math.min(1, 2 * f);
				const previous = Math.min(1, 2 - 2 * f);
				this.showCar([cars[i], cars[i + 1], shadows[i], shadows[i + 1]], [previous, next, 1 - f, f]);
				return null;
			}
		}
		// The far-lane pose loads after the load event: until it has, a car that has turned stays in
		// the near-lane pose. Never the other way round: the near-lane pose is the parked car, and
		// showing the far-lane one because it happened to load first would put the car in the wrong lane.
		const pose = from === 'L' && !this.loaded(els.poses.L.body) ? 'R' : from;
		this.showCar([els.poses[pose].el], [1]);
		return pose;
	}

	/**
	 * Translation and camera-dolly scale for an element moving with a layer of this factor. CSS puts
	 * each element's transform origin on the horizon at the car anchor (the camera's principal
	 * point), so scaling there is what moving the camera in does; the translation scales along.
	 */
	private layerTransform(x: number, factor: number): string {
		const k = dollyScale(factor, this.dollyMax * this.drive.dolly);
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
		const tile = ART.tile * height;
		const base = this.anchor - ART.carColumn * height;
		const speed = Math.abs(drive.v);
		ART.layers.forEach((layer, i) => {
			const x = base - camera * FACTOR[layer.id] * height;
			const left = (((x % tile) + tile) % tile) - tile;
			const transform = this.layerTransform(left - base, FACTOR[layer.id]);
			els.rows[i].style.transform = transform;
			const blurred = els.blurRows[i];
			if (!blurred) return;
			const amount = smooth(speed * FACTOR[layer.id], LAYER_BLUR);
			blurred.style.transform = transform;
			this.setOpacity(blurred, amount);
			if (CROSSFADE.has(layer.id)) this.setOpacity(els.rows[i], 1 - amount);
		});

		for (const placement of drive.placements) {
			for (const entry of this.scenes.get(placement.id) ?? []) {
				entry.el.style.transform = this.sceneTransform(placement, entry.factor);
			}
		}

		// The car stays on the road layer: same factor, same dolly scale.
		els.car.style.transform = this.layerTransform(drive.lead * height, FACTOR.road);

		const pose = this.renderCar();
		if (pose) {
			const { body, wheels, wheelSharp, wheelBlur } = els.poses[pose];
			const t = performance.now() / 1000;
			const road = BOUNCE.hz.reduce((sum, hz, k) => sum + Math.sin(TWO_PI * hz * t + k * 1.3), 0) / BOUNCE.hz.length;
			const bounce = road * BOUNCE.amplitude * height * Math.min(1, speed / BOUNCE.speed);
			// Nose up is counter-clockwise on screen when the car faces right, clockwise when it faces left.
			const pitch = pose === 'R' ? -drive.pitch : drive.pitch;
			body.style.transform = `translate3d(0,${bounce.toFixed(2)}px,0) rotate(${pitch.toFixed(3)}deg)`;

			// Rolling without slip on the road image under the wheel, which moves by s whichever lane
			// the car is in: angle is distance over the pose's own on-screen radius. Driving left, s
			// falls and the wheels turn anticlockwise, as they should.
			const angle = (drive.s / ART.car.poses[pose].wheel.radius) % TWO_PI;
			const blur = smooth(speed, WHEEL_BLUR);
			wheels.forEach((wheel, k) => {
				wheel.style.transform = `rotate(${angle.toFixed(4)}rad)`;
				this.setOpacity(wheelSharp[k], 1 - blur);
				this.setOpacity(wheelBlur[k], blur);
			});
		}

		for (const stop of STOPS) els.skies[stop].style.opacity = this.sky[stop].toFixed(3);
	}
}
