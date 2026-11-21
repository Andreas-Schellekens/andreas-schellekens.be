import { describe, expect, it } from 'vitest';
import { STOPS } from '#lib/stops.ts';
import { ARTS, ART_IDS, FRAME, LANDMARK, SIGN, STOP_ART, STOP_GRID, landmarkShift, signPost } from './scene';
import type { StopArt } from './art/types';

/** Distance from the post to the nearest pole, in H, for a stop at road position s. */
function poleGap(art: StopArt, s: number, post: number): number {
	return Math.min(
		...art.poles.map((column) => {
			const x = (((column - FRAME.carColumn - s - post) % FRAME.tile) + FRAME.tile) % FRAME.tile;
			return Math.min(x, FRAME.tile - x);
		})
	);
}

describe('art sets', () => {
	it('share one frame: same size, tile, car column and horizon', () => {
		for (const id of ART_IDS) {
			const { frameHeight, tile, carColumn, horizon } = ARTS[id];
			expect({ frameHeight, tile, carColumn, horizon }).toEqual(FRAME);
		}
	});
});

describe('landmarks', () => {
	it('fit inside the scenery box, so a stop is not dropped while its landmark is still on screen', () => {
		for (const landmark of Object.values(LANDMARK)) {
			expect(Math.max(-landmark.left, landmark.left + landmark.width)).toBeLessThanOrEqual(SIGN.halfWidth);
		}
	});

	it('stand where the poster has them on a direct landing, and clear of the poles at every stop of the grid', () => {
		for (const stop of Object.keys(LANDMARK) as (keyof typeof LANDMARK)[]) {
			const landmark = LANDMARK[stop]!;
			const art = ARTS[STOP_ART[stop]];
			expect(landmarkShift(0, art, landmark)).toBe(0);
			for (let k = -40; k <= 40; k++) {
				const s = k * STOP_GRID;
				const centre = landmark.left + landmark.width / 2 + landmarkShift(s, art, landmark);
				for (const column of art.poles) {
					const x = (((column - FRAME.carColumn - s) % FRAME.tile) + FRAME.tile) % FRAME.tile;
					const pole = x > FRAME.tile / 2 ? x - FRAME.tile : x;
					expect(Math.abs(pole - centre)).toBeGreaterThanOrEqual(landmark.width / 2 + 0.03 - 1e-9);
				}
			}
		}
	});

	it('are in the poster of art that no other stop shows', () => {
		for (const stop of Object.keys(LANDMARK) as (keyof typeof LANDMARK)[]) {
			expect(STOPS.filter((other) => STOP_ART[other] === STOP_ART[stop])).toEqual([stop]);
		}
	});
});

describe('road sign', () => {
	it('stands at its rendered spot where no pole is near: at the landing stop', () => {
		expect(signPost(0, ARTS.home)).toBe(0.3);
	});

	it('keeps clear of the poles at every grid stop, above the car and inside a phone frame', () => {
		for (const id of ART_IDS) {
			for (let n = -40; n <= 40; n++) {
				const s = n * STOP_GRID;
				const post = signPost(s, ARTS[id]);
				expect(poleGap(ARTS[id], s, post)).toBeGreaterThanOrEqual(0.12 - 1e-9);
				expect(post).toBeGreaterThanOrEqual(0.1);
				expect(post).toBeLessThanOrEqual(0.42);
			}
		}
	});
});
