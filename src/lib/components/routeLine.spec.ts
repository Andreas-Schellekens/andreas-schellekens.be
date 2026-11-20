import { describe, expect, it } from 'vitest';
import { routePath, routeWalker } from './routeLine';

const DOTS = [
	{ x: 10, y: 5 },
	{ x: 110, y: 5 },
	{ x: 210, y: 5 },
	{ x: 310, y: 5 }
];

describe('route road', () => {
	it('passes through every dot, and clamps beyond the ends', () => {
		const at = routeWalker(DOTS);
		DOTS.forEach((dot, i) => {
			expect(at(i).x).toBeCloseTo(dot.x, 6);
			expect(at(i).y).toBeCloseTo(dot.y, 6);
		});
		expect(at(-1)).toEqual(at(0));
		expect(at(5)).toEqual(at(3));
	});

	it('moves forward smoothly between the dots', () => {
		const at = routeWalker(DOTS);
		let previous = at(0);
		for (let index = 0.01; index <= 3; index += 0.01) {
			const point = at(index);
			expect(point.x).toBeGreaterThan(previous.x);
			expect(Math.hypot(point.x - previous.x, point.y - previous.y)).toBeLessThan(2.5);
			previous = point;
		}
	});

	it('swings up and down between the dots, never more than a tenth of the gap', () => {
		const at = routeWalker(DOTS);
		expect(at(0.5).y).toBeLessThan(5 - 5);
		expect(at(1.5).y).toBeGreaterThan(5 + 5);
		for (let index = 0; index <= 3; index += 0.05) expect(Math.abs(at(index).y - 5)).toBeLessThanOrEqual(10);
	});

	it('draws one curve per pair of dots', () => {
		const d = routePath(DOTS);
		expect(d.startsWith('M10.0 5.0')).toBe(true);
		expect(d.match(/C/g)).toHaveLength(3);
		expect(d.endsWith('310.0 5.0')).toBe(true);
	});
});
