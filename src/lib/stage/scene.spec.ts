import { describe, expect, it } from 'vitest';
import { ART, STOP_GRID, signPost } from './scene';

/** Distance from the post to the nearest pole, in H, for a stop at road position s. */
function poleGap(s: number, post: number): number {
	return Math.min(
		...ART.poles.map((column) => {
			const x = (((column - ART.carColumn - s - post) % ART.tile) + ART.tile) % ART.tile;
			return Math.min(x, ART.tile - x);
		})
	);
}

describe('road sign', () => {
	it('stands at its rendered spot where no pole is near: at the landing stop', () => {
		expect(signPost(0)).toBe(0.3);
	});

	it('keeps clear of the poles at every grid stop, above the car and inside a phone frame', () => {
		for (let n = -40; n <= 40; n++) {
			const s = n * STOP_GRID;
			const post = signPost(s);
			expect(poleGap(s, post)).toBeGreaterThanOrEqual(0.12 - 1e-9);
			expect(post).toBeGreaterThanOrEqual(0.1);
			expect(post).toBeLessThanOrEqual(0.42);
		}
	});
});
