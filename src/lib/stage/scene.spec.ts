import { describe, expect, it } from 'vitest';
import { ARTS, ART_IDS, FRAME, STOP_GRID, signPost } from './scene';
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
	it('share one frame: same size, tile, car column and horizon, and the same layers in the same order', () => {
		const layers = ARTS.home.layers.map((layer) => layer.id);
		for (const id of ART_IDS) {
			const { frameHeight, tile, carColumn, horizon } = ARTS[id];
			expect({ frameHeight, tile, carColumn, horizon }).toEqual(FRAME);
			expect(ARTS[id].layers.map((layer) => layer.id)).toEqual(layers);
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
