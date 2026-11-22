import { stopIndex, type StopId } from '#lib/stops.ts';

/**
 * Drive model for the stage. Pure TypeScript, no DOM.
 *
 * Units: positions in stage heights (H), time in seconds. Using the stage height as the
 * unit keeps the car the same size relative to the road on every viewport, so the drive
 * covers the same number of car lengths on a phone and on a desktop.
 *
 * The road is virtual. Stops are not at fixed places: when a drive starts, the target stop
 * is placed about a constant distance ahead, so every drive takes about the same time. Placements
 * that are neither the target nor visible are dropped.
 *
 * Stops sit on a grid (`grid`, in H) chosen by the scene, so that a layer passing in front of the
 * stop scenery is back at its rendered phase at every stop (scene.ts, STOP_GRID).
 */

/**
 * 'forward': the car always drives right. 'turn': the car drives toward the stop's side of the
 * route; to go back it stops, makes a U-turn across the road (TURN_TIME) and drives on. It never
 * reverses. At the first stop the road ends: a car that arrives there turns round again, so it
 * stands facing the route (Andreas, 2026-11-22). At the last stop it already does.
 */
export type DriveMode = 'forward' | 'turn';

export interface DriveParams {
	/** Spring stiffness toward the target, in 1/s². */
	stiffness: number;
	/** Spring damping ratio. 1 is critical damping. */
	dampingRatio: number;
	/** Max acceleration, in H/s². */
	maxAccel: number;
	/** Max braking deceleration, in H/s². */
	maxBrake: number;
	/** Top speed, in H/s. */
	maxSpeed: number;
	/** How far the car runs ahead of the camera, in seconds of velocity. */
	leadTime: number;
	/** Body pitch, in degrees nose-up per H/s² of forward acceleration. */
	pitchGain: number;
}

export type PresetId = 'a' | 'b' | 'c';

/**
 * Three calm feels (Andreas, 2026-11-18: "een rustig ritje, niet snel snel"): unhurried, standard,
 * a little brisker. Gentle pull-away, moderate cruise, long ease-out. Times are for one drive from a
 * stop to the next (two grid steps, 5.4 H) and are checked by the arrival tests in drive.spec.ts; the
 * camera dolly settles about 1.7 s after arrival. The earlier, quicker presets (arrival 1.05 to
 * 1.45 s, up to 11 H/s and 38 H/s²) are in DECISIONS.md.
 */
export const PRESETS: Record<PresetId, DriveParams> = {
	// Arrival (within 0.01 H) at about 2.8 s.
	a: {
		stiffness: 13,
		dampingRatio: 1,
		maxAccel: 6.5,
		maxBrake: 5.5,
		maxSpeed: 4.8,
		leadTime: 0.04,
		pitchGain: 0.16
	},
	// Arrival at about 2.3 s. The default.
	b: {
		stiffness: 18,
		dampingRatio: 1,
		maxAccel: 8.5,
		maxBrake: 7,
		maxSpeed: 5.5,
		leadTime: 0.04,
		pitchGain: 0.13
	},
	// Arrival at about 2.0 s.
	c: {
		stiffness: 30,
		dampingRatio: 1,
		maxAccel: 12,
		maxBrake: 12,
		maxSpeed: 6.8,
		leadTime: 0.035,
		pitchGain: 0.11
	}
};

/** Distance to a newly placed stop before it moves to the nearest grid point, in H. */
export const DRIVE_DISTANCE = 6;
/** Min distance between the centres of two placed stops, in H. */
const PLACEMENT_SPACING = 3.4;
const LEAD_LIMIT = 0.35;
const STEP = 1 / 240;
const MAX_FRAME = 0.1;
/** Duration of a U-turn, in seconds. */
export const TURN_TIME = 1.3;
/** Below this speed (H/s) the car counts as stopped and may start a U-turn. */
const STOP_SPEED = 0.05;
/** A target closer than this (H) is neither ahead nor behind. */
const AT_TARGET = 0.01;
/**
 * Camera dolly: while the car drives, the camera moves in toward the scene; at rest it is back at
 * the rendered framing. `dolly` follows a target set by speed (full from DOLLY_SPEED of top speed)
 * through a critically damped spring, slow enough to read as a camera move (settles in about 1 s).
 */
const DOLLY_SPEED = 0.7;
const DOLLY_STIFFNESS = 14;
const PITCH_STIFFNESS = 150;
const PITCH_DAMPING = 2 * 0.45 * Math.sqrt(PITCH_STIFFNESS);

export interface Placement {
	id: number;
	stop: StopId;
	/** Road position of the stop's centre, in H. */
	s: number;
}

/** Visible extent around the camera, in H: distance from the car anchor to the left and right edge. */
export interface View {
	left: number;
	right: number;
}

/** Geometry of a layer that carries stop scenery: parallax factor and half the scenery width, in H. */
export interface SceneLayer {
	factor: number;
	halfWidth: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export class Drive {
	/** Car position on the road, in H. */
	s = 0;
	/** Car velocity, in H/s. */
	v = 0;
	/** Last acceleration, in H/s². */
	a = 0;
	/** Body pitch, degrees nose-up. */
	pitch = 0;
	/** Direction the car faces: 1 right (near lane), -1 left (far lane). During a U-turn, the side it turns from. */
	facing: 1 | -1 = 1;
	/** U-turn progress, 0 (facing `facing`) to 1 (turned), while `turning`. */
	turn = 0;
	turning = false;
	/** Camera dolly toward the scene, 0 (the rendered framing, at rest) to 1 (closest, at speed). */
	dolly = 0;
	placements: Placement[];
	targetId = 0;

	params: DriveParams;
	mode: DriveMode;

	private sceneLayers: SceneLayer[];
	private grid: number;
	private pitchVelocity = 0;
	private dollyVelocity = 0;
	private nextId = 1;
	private pending = 0;

	constructor(stop: StopId, params: DriveParams, mode: DriveMode, sceneLayers: SceneLayer[], grid: number) {
		this.params = params;
		this.mode = mode;
		this.sceneLayers = sceneLayers;
		this.grid = grid;
		this.placements = [{ id: 0, stop, s: 0 }];
	}

	get targetPlacement(): Placement {
		const target = this.placements.find((p) => p.id === this.targetId);
		if (!target) throw new Error('Drive lost its target placement');
		return target;
	}

	get targetStop(): StopId {
		return this.targetPlacement.stop;
	}

	/** Horizontal offset of the car ahead of the camera, in H. */
	get lead(): number {
		return clamp(this.v * this.params.leadTime, -LEAD_LIMIT, LEAD_LIMIT);
	}

	get camera(): number {
		return this.s - this.lead;
	}

	get settled(): boolean {
		return (
			!this.turning &&
			!this.wrongWay() &&
			Math.abs(this.s - this.targetPlacement.s) < 1e-3 &&
			Math.abs(this.v) < 1e-2 &&
			Math.abs(this.pitch) < 0.02 &&
			Math.abs(this.pitchVelocity) < 0.05 &&
			this.dolly < 1e-3 &&
			Math.abs(this.dollyVelocity) < 1e-2
		);
	}

	/** Retargets toward a stop from the current position and velocity. Returns true if anything changed. */
	driveTo(stop: StopId, view: View): boolean {
		if (stop === this.targetStop) return false;
		const reference = this.nearestPlacement();
		// The old target may go too: a stop that is not on screen yet is simply never reached.
		this.placements = this.placements.filter((p) => this.isVisibleAt(p.s, view));

		const reusable = this.findReusable(stop);
		if (reusable) {
			this.targetId = reusable.id;
			return true;
		}

		const direction = this.directionTo(stop, reference);
		const placement = { id: this.nextId++, stop, s: this.freePosition(direction, view) };
		this.placements.push(placement);
		this.targetId = placement.id;
		return true;
	}

	/** Swaps to a stop in place, without driving (reduced motion or motion off). */
	arriveAt(stop: StopId): boolean {
		if (stop === this.targetStop) return false;
		this.snap();
		const placement = { id: this.nextId++, stop, s: this.s };
		this.placements.push(placement);
		this.targetId = placement.id;
		return true;
	}

	/** Jumps to the target and stops all motion, as if any U-turn on the way had been made. */
	snap(): void {
		if (this.mode === 'turn' && this.targetBehind()) this.facing = this.facing === 1 ? -1 : 1;
		if (this.wrongWay()) this.facing = 1;
		this.turning = false;
		this.turn = 0;
		this.s = this.targetPlacement.s;
		this.v = 0;
		this.a = 0;
		this.pitch = 0;
		this.pitchVelocity = 0;
		this.dolly = 0;
		this.dollyVelocity = 0;
		this.pending = 0;
	}

	/** Drops every placement except the target. */
	keepOnlyTarget(): void {
		this.placements = [this.targetPlacement];
	}

	/** Drops placements that are neither the target nor visible. Returns true if any were dropped. */
	prune(view: View): boolean {
		const before = this.placements.length;
		this.placements = this.placements.filter(
			(p) => p.id === this.targetId || this.isVisibleAt(p.s, view)
		);
		return this.placements.length !== before;
	}

	/** Advances the simulation in fixed steps, so the result does not depend on the frame rate. */
	step(dt: number): void {
		this.pending += Math.min(dt, MAX_FRAME);
		while (this.pending >= STEP) {
			this.integrate(STEP);
			this.pending -= STEP;
		}
		if (this.settled) this.snap();
	}

	/**
	 * The stop whose scenery the car is in: the nearest placed stop, the target when it is as near.
	 * The stage shows that stop's art; this changes at most once per drive leg, at speed.
	 */
	get nearStop(): StopId {
		let near = this.targetPlacement;
		for (const p of this.placements) {
			if (Math.abs(p.s - this.s) < Math.abs(near.s - this.s) - 1e-9) near = p;
		}
		return near.stop;
	}

	isVisibleAt(position: number, view: View): boolean {
		const offset = position - this.camera;
		return this.sceneLayers.some(({ factor, halfWidth }) => {
			const x = offset * factor;
			return x + halfWidth > -view.left && x - halfWidth < view.right;
		});
	}

	private integrate(h: number): void {
		const { stiffness, dampingRatio, maxAccel, maxBrake, maxSpeed, pitchGain } = this.params;
		const damping = 2 * dampingRatio * Math.sqrt(stiffness);
		const previous = this.v;
		const turnsRound = this.turnsRoundHere();

		if (this.mode === 'turn' && !turnsRound && (this.turning || this.targetBehind())) {
			if (!this.targetBehind()) {
				// Clicked back to the way the car came from, mid-turn: turn back.
				this.turn = Math.max(0, this.turn - h / TURN_TIME);
				this.turning = this.turn > 0;
			} else if (this.turning || Math.abs(this.v) < STOP_SPEED) {
				// Stopped with the target behind: make the U-turn.
				this.v = 0;
				this.turning = true;
				this.turn = Math.min(1, this.turn + h / TURN_TIME);
				if (this.turn >= 1) {
					this.facing = this.facing === 1 ? -1 : 1;
					this.turn = 0;
					this.turning = false;
				}
			} else {
				// Still rolling the old way: brake to a stop first, never past zero.
				const next = this.v + clamp(-damping * this.v, -maxBrake, maxBrake) * h;
				this.v = Math.sign(next) === Math.sign(this.v) ? next : 0;
			}
		} else {
			let a = -stiffness * (this.s - this.targetPlacement.s) - damping * this.v;
			const braking = this.v !== 0 && Math.sign(a) !== Math.sign(this.v);
			a = clamp(a, -(braking ? maxBrake : maxAccel), braking ? maxBrake : maxAccel);
			this.v = clamp(this.v + a * h, -maxSpeed, maxSpeed);
			// In turn mode the car only ever drives the way it faces.
			if (this.mode === 'turn' && this.v * this.facing < 0) this.v = 0;
		}

		this.s += this.v * h;
		if (turnsRound) {
			// Arrived at the first stop facing away from the route: turn round where the car stands.
			// The spring above keeps easing it onto the stop meanwhile.
			this.turning = true;
			this.turn = Math.min(1, this.turn + h / TURN_TIME);
			if (this.turn >= 1) {
				this.facing = 1;
				this.turn = 0;
				this.turning = false;
				this.s = this.targetPlacement.s;
				this.v = 0;
			}
		}
		this.a = (this.v - previous) / h;

		const pitchTarget = pitchGain * this.a * this.facing;
		const pitchAccel =
			-PITCH_STIFFNESS * (this.pitch - pitchTarget) - PITCH_DAMPING * this.pitchVelocity;
		this.pitchVelocity += pitchAccel * h;
		this.pitch += this.pitchVelocity * h;

		const speed = clamp(Math.abs(this.v) / (DOLLY_SPEED * maxSpeed), 0, 1);
		const dollyTarget = speed * speed * (3 - 2 * speed);
		const dollyAccel =
			DOLLY_STIFFNESS * (dollyTarget - this.dolly) - 2 * Math.sqrt(DOLLY_STIFFNESS) * this.dollyVelocity;
		this.dollyVelocity += dollyAccel * h;
		this.dolly = Math.max(0, this.dolly + this.dollyVelocity * h);
	}

	/** True when the target lies behind the way the car faces. */
	private targetBehind(): boolean {
		return (this.targetPlacement.s - this.s) * this.facing < -AT_TARGET;
	}

	/** True when the car faces left with the first stop as its target: it has to turn round there. */
	private wrongWay(): boolean {
		return this.mode === 'turn' && this.facing === -1 && stopIndex(this.targetStop) === 0;
	}

	/** True once that car has all but stopped at the first stop, until its turn is done. */
	private turnsRoundHere(): boolean {
		return (
			this.wrongWay() &&
			Math.abs(this.targetPlacement.s - this.s) < AT_TARGET &&
			(this.turning || Math.abs(this.v) < STOP_SPEED)
		);
	}

	private findReusable(stop: StopId): Placement | undefined {
		const stoppingDistance = (this.v * this.v) / (2 * this.params.maxBrake);
		const candidates = this.placements.filter(
			(p) =>
				p.stop === stop &&
				(this.mode === 'turn' || (this.v >= 0 && p.s - this.s >= stoppingDistance))
		);
		candidates.sort((x, y) => Math.abs(x.s - this.s) - Math.abs(y.s - this.s));
		return candidates[0];
	}

	private nearestPlacement(): Placement {
		return [...this.placements].sort((x, y) => Math.abs(x.s - this.s) - Math.abs(y.s - this.s))[0];
	}

	private directionTo(stop: StopId, reference: Placement): 1 | -1 {
		if (this.mode === 'forward') return 1;
		return stopIndex(stop) >= stopIndex(reference.stop) ? 1 : -1;
	}

	/**
	 * The grid point nearest DRIVE_DISTANCE ahead in the given direction, moved on by whole grid
	 * steps until it is clear of the stops ahead and offscreen.
	 */
	private freePosition(dir: 1 | -1, view: View): number {
		const blocked = (position: number) =>
			this.isVisibleAt(position, view) ||
			this.placements.some(
				(p) => (p.s - this.s) * dir >= 0 && (position - p.s) * dir < PLACEMENT_SPACING
			);
		let index = Math.round((this.s + dir * DRIVE_DISTANCE) / this.grid);
		for (let i = 0; i < 40 && blocked(index * this.grid); i++) index += dir;
		return index * this.grid;
	}
}
