import { describe, expect, it } from 'vitest';
import { routePath, routeWalker } from './routeLine';

const DOTS = [
	{ x: 10, y: 5 },
	{ x: 110, y: 5 },
	{ x: 210, y: 5 },
	{ x: 310, y: 5 }
];

describe('route line', () => {
	for (const shape of ['straight', 'winding'] as const) {
		it(`${shape}: passes through every dot, and clamps beyond the ends`, () => {
			const at = routeWalker(DOTS, shape);
			DOTS.forEach((dot, i) => {
				expect(at(i).x).toBeCloseTo(dot.x, 6);
				expect(at(i).y).toBeCloseTo(dot.y, 6);
			});
			expect(at(-1)).toEqual(at(0));
			expect(at(5)).toEqual(at(3));
		});

		it(`${shape}: moves forward smoothly between dots`, () => {
			const at = routeWalker(DOTS, shape);
			let previous = at(0);
			for (let index = 0.01; index <= 3; index += 0.01) {
				const point = at(index);
				expect(point.x).toBeGreaterThan(previous.x);
				expect(Math.hypot(point.x - previous.x, point.y - previous.y)).toBeLessThan(2.5);
				previous = point;
			}
		});
	}

	it('straight stays on the line; winding swings off it between the dots', () => {
		expect(routeWalker(DOTS, 'straight')(0.5).y).toBeCloseTo(5, 6);
		expect(Math.abs(routeWalker(DOTS, 'winding')(0.5).y - 5)).toBeGreaterThan(5);
	});

	it('draws one curve per pair of dots', () => {
		const d = routePath(DOTS, 'winding');
		expect(d.startsWith('M10.0 5.0')).toBe(true);
		expect(d.match(/C/g)).toHaveLength(3);
		expect(d.endsWith('310.0 5.0')).toBe(true);
	});
});
