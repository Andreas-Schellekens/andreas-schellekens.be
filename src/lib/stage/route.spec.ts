import { describe, expect, it } from 'vitest';
import { RouteProgress } from './route';

describe('route progress', () => {
	it('starts at the landing stop', () => {
		expect(new RouteProgress('projects').index).toBe(2);
	});

	it('follows the car from the start stop to the target, in step with the road position', () => {
		const route = new RouteProgress('home');
		route.retarget('contact', 0, 6);
		route.update(3);
		expect(route.index).toBeCloseTo(1.5, 9);
		route.update(6);
		expect(route.index).toBe(3);
	});

	it('runs backwards on the road too (a U-turn drive to an earlier stop)', () => {
		const route = new RouteProgress('contact');
		route.retarget('home', 10, 4);
		route.update(10);
		expect(route.index).toBe(3);
		route.update(7);
		expect(route.index).toBeCloseTo(1.5, 9);
	});

	it('retargets from wherever the marker is, without a jump', () => {
		const route = new RouteProgress('home');
		route.retarget('contact', 0, 6);
		route.update(2);
		const before = route.index;
		route.retarget('about', 2, 8);
		route.update(2);
		expect(route.index).toBeCloseTo(before, 9);
		route.update(8);
		expect(route.index).toBe(1);
	});

	it('jumps when motion is off', () => {
		const route = new RouteProgress('home');
		route.jump('projects');
		route.update(123);
		expect(route.index).toBe(2);
	});
});
