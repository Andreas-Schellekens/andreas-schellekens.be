import { describe, expect, it } from 'vitest';
import { Drive, PRESETS, TURN_TIME, type DriveMode, type PresetId, type View } from './drive';
import { SCENE_LAYERS, STOP_GRID } from './scene';
import type { StopId } from '#lib/stops.ts';

const PHONE_VIEW: View = { left: 0.6, right: 0.6 };
const DESKTOP_VIEW: View = { left: 1.1, right: 2.1 };
const FRAME = 1 / 60;

function makeDrive(preset: PresetId = 'b', mode: DriveMode = 'forward') {
	return new Drive('home', PRESETS[preset], mode, SCENE_LAYERS, STOP_GRID);
}

interface Sample {
	t: number;
	s: number;
	v: number;
}

/** Runs frames until settled (or a time limit) and records every frame. */
function run(drive: Drive, seconds = 8, onFrame?: (t: number) => void): Sample[] {
	const samples: Sample[] = [];
	for (let t = 0; t < seconds; t += FRAME) {
		onFrame?.(t);
		drive.step(FRAME);
		samples.push({ t, s: drive.s, v: drive.v });
		if (drive.settled && t > 0.1) break;
	}
	return samples;
}

/** Time at which the car is within 1% of a stage height of the target: the perceived arrival. */
function arrivalTime(samples: Sample[], target: number): number {
	const index = samples.findLastIndex((sample) => Math.abs(sample.s - target) >= 0.01);
	return samples[index + 1]?.t ?? Infinity;
}

/** Arrival windows per preset, in seconds: a calm ride (Andreas, 2026-11-18). */
const ARRIVAL: Record<PresetId, [number, number]> = { a: [2.6, 3.0], b: [2.1, 2.5], c: [1.8, 2.2] };

describe('drive presets', () => {
	for (const preset of ['a', 'b', 'c'] as const) {
		it(`preset ${preset} arrives in ${ARRIVAL[preset].join(' to ')} s without rolling past the stop`, () => {
			const drive = makeDrive(preset);
			drive.driveTo('about', DESKTOP_VIEW);
			const target = drive.targetPlacement.s;
			const samples = run(drive);

			expect(target).toBe(2 * STOP_GRID);
			const arrival = arrivalTime(samples, target);
			expect(arrival).toBeGreaterThanOrEqual(ARRIVAL[preset][0]);
			expect(arrival).toBeLessThanOrEqual(ARRIVAL[preset][1]);
			const overshoot = Math.max(...samples.map((sample) => sample.s - target));
			expect(overshoot).toBeLessThan(0.02);
			expect(drive.settled).toBe(true);
		});
	}
});

describe('retargeting', () => {
	it('keeps position and velocity continuous when a second stop is clicked mid-drive', () => {
		const drive = makeDrive('b');
		drive.driveTo('about', PHONE_VIEW);
		const samples = run(drive, 8, (t) => {
			if (Math.abs(t - 0.3) < FRAME / 2) drive.driveTo('contact', PHONE_VIEW);
		});

		const { maxSpeed, maxAccel, maxBrake } = PRESETS.b;
		const maxDeltaV = Math.max(maxAccel, maxBrake) * FRAME + 1e-9;
		for (let i = 1; i < samples.length; i++) {
			expect(Math.abs(samples[i].s - samples[i - 1].s)).toBeLessThanOrEqual(maxSpeed * FRAME + 1e-9);
			expect(Math.abs(samples[i].v - samples[i - 1].v)).toBeLessThanOrEqual(maxDeltaV);
		}
		expect(drive.targetStop).toBe('contact');
		expect(drive.settled).toBe(true);
		expect(drive.s).toBe(drive.targetPlacement.s);
	});

	it('drops a target that is not visible yet, so the new stop is the next scene', () => {
		const drive = makeDrive('b');
		drive.driveTo('about', PHONE_VIEW);
		run(drive, 0.3);
		drive.driveTo('contact', PHONE_VIEW);

		expect(drive.placements.map((p) => p.stop)).not.toContain('about');
	});

	it('drives past a stop that is already on screen and places the new one beyond it', () => {
		const drive = makeDrive('b');
		drive.driveTo('about', DESKTOP_VIEW);
		const about = drive.targetPlacement.s;
		run(drive, 0.9);
		expect(drive.isVisibleAt(about, DESKTOP_VIEW)).toBe(true);

		drive.driveTo('contact', DESKTOP_VIEW);
		expect(drive.targetPlacement.s).toBeGreaterThan(about);
		expect(drive.isVisibleAt(drive.targetPlacement.s, DESKTOP_VIEW)).toBe(false);
	});

	it('places a new stop offscreen', () => {
		for (const view of [PHONE_VIEW, DESKTOP_VIEW]) {
			const drive = makeDrive('b');
			drive.driveTo('projects', view);
			expect(drive.isVisibleAt(drive.targetPlacement.s, view)).toBe(false);
		}
	});
});

describe('direction', () => {
	it('forward mode always drives right, also back to an earlier stop', () => {
		const drive = new Drive('contact', PRESETS.b, 'forward', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		run(drive);
		expect(drive.s).toBeGreaterThan(0);
		expect(drive.facing).toBe(1);
	});

	it('turn mode makes a U-turn in place, then drives left to an earlier stop', () => {
		const drive = new Drive('contact', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		run(drive, TURN_TIME / 2);
		expect(drive.turning).toBe(true);
		expect(drive.s).toBe(0);
		run(drive, 2);
		expect(drive.facing).toBe(-1);
		expect(drive.s).toBeLessThan(0);
	});

	it('turn mode turns the car round again when it arrives at the first stop', () => {
		const drive = new Drive('about', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		const target = drive.targetPlacement.s;
		let turnedAt = Infinity;
		const samples = run(drive, 12, (t) => {
			if (drive.turning && drive.facing === -1) turnedAt = Math.min(turnedAt, t);
		});
		// The second turn starts only once the car has arrived.
		expect(turnedAt).toBeGreaterThan(arrivalTime(samples, target) - 0.1);
		expect(drive.facing).toBe(1);
		expect(drive.s).toBe(target);
		expect(drive.settled).toBe(true);
	});

	it('turn mode leaves the car facing left at a stop in the middle of the route', () => {
		const drive = new Drive('contact', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('about', PHONE_VIEW);
		run(drive);
		expect(drive.facing).toBe(-1);
		expect(drive.settled).toBe(true);
	});

	it('a click during the turn at the first stop finishes the turn and drives on', () => {
		const drive = new Drive('about', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		for (let t = 0; t < 12 && !(drive.turning && drive.facing === -1); t += FRAME) drive.step(FRAME);
		run(drive, TURN_TIME / 2);
		drive.driveTo('projects', PHONE_VIEW);
		run(drive);
		expect(drive.facing).toBe(1);
		expect(drive.targetStop).toBe('projects');
		expect(drive.s).toBe(drive.targetPlacement.s);
		expect(drive.settled).toBe(true);
	});

	it('snapping to the first stop leaves the car facing the route', () => {
		const drive = new Drive('about', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		drive.snap();
		expect(drive.facing).toBe(1);
	});

	it('turn mode turns back when the stop ahead is clicked again mid-turn', () => {
		const drive = new Drive('contact', PRESETS.b, 'turn', SCENE_LAYERS, STOP_GRID);
		drive.driveTo('home', PHONE_VIEW);
		run(drive, TURN_TIME / 2);
		drive.driveTo('contact', PHONE_VIEW);
		run(drive);
		expect(drive.facing).toBe(1);
		expect(drive.s).toBe(0);
		expect(drive.targetStop).toBe('contact');
	});

	it('turn mode returns to the stop it just left when clicked again', () => {
		const drive = makeDrive('b', 'turn');
		drive.driveTo('about', DESKTOP_VIEW);
		run(drive, 0.3);
		drive.driveTo('home', DESKTOP_VIEW);
		run(drive);
		expect(drive.s).toBe(0);
		expect(drive.targetStop).toBe('home');
	});
});

describe('stop grid', () => {
	const onGrid = (s: number) => Math.abs(s / STOP_GRID - Math.round(s / STOP_GRID)) < 1e-9;

	it('parks at a grid point after every drive, retarget and U-turn', () => {
		for (const mode of ['forward', 'turn'] as const) {
			for (const view of [PHONE_VIEW, DESKTOP_VIEW]) {
				const drive = makeDrive('b', mode);
				const route: [StopId, number][] = [
					['projects', 8],
					['about', 0.4],
					['contact', 0.9],
					['home', 8],
					['contact', 1.6],
					['about', 8]
				];
				for (const [stop, seconds] of route) {
					drive.driveTo(stop, view);
					expect(onGrid(drive.targetPlacement.s)).toBe(true);
					run(drive, seconds);
				}
				run(drive);
				expect(drive.settled).toBe(true);
				expect(onGrid(drive.s)).toBe(true);
			}
		}
	});
});

describe('motion off', () => {
	it('swaps the stop in place without moving', () => {
		const drive = makeDrive('b');
		drive.arriveAt('contact');
		expect(drive.s).toBe(0);
		expect(drive.v).toBe(0);
		expect(drive.targetStop).toBe('contact');
		expect(drive.nearStop).toBe('contact');
	});
});

describe('frame-rate independence', () => {
	it('lands in the same place at 30, 60 and 120 fps', () => {
		const results = [30, 60, 120].map((fps) => {
			const drive = makeDrive('b');
			drive.driveTo('about', PHONE_VIEW);
			for (let i = 0; i < fps * 0.5; i++) drive.step(1 / fps);
			return drive.s;
		});
		expect(Math.abs(results[0] - results[2])).toBeLessThan(0.02);
		expect(Math.abs(results[1] - results[2])).toBeLessThan(0.02);
	});
});

describe('camera dolly', () => {
	it('moves in while driving and is back at the rendered framing at rest', () => {
		const drive = makeDrive();
		expect(drive.dolly).toBe(0);
		drive.driveTo('about', DESKTOP_VIEW);
		let peak = 0;
		run(drive, 8, () => (peak = Math.max(peak, drive.dolly)));
		expect(peak).toBeGreaterThan(0.85);
		expect(peak).toBeLessThanOrEqual(1.05);
		expect(drive.settled).toBe(true);
		expect(drive.dolly).toBe(0);
	});

	it('keeps running after the car stops until the camera has pulled back', () => {
		const drive = makeDrive();
		drive.driveTo('about', DESKTOP_VIEW);
		const target = drive.targetPlacement.s;
		let stoppedWithDolly = false;
		run(drive, 8, () => {
			const parked = Math.abs(drive.s - target) < 1e-3 && Math.abs(drive.v) < 1e-2;
			if (parked && drive.dolly > 0.01) {
				stoppedWithDolly = true;
				expect(drive.settled).toBe(false);
			}
		});
		expect(stoppedWithDolly).toBe(true);
		expect(drive.settled).toBe(true);
	});
});
