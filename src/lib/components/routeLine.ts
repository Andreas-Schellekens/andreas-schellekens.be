/**
 * Geometry of the route line in the navigation: a path through the stops' dot centres, straight
 * or winding, and the point at a fractional stop index along it (by arc length, so the marker
 * moves at an even pace through the bends). Pure functions, no DOM.
 */

export interface Point {
	x: number;
	y: number;
}

export type RouteShape = 'straight' | 'winding';

/** How far a winding segment swings off the straight line, as a share of the segment's length. */
const SWING = 0.1;
const SAMPLES = 32;

type Segment = [Point, Point, Point, Point];

/** One cubic Bézier per pair of neighbouring dots; winding ones swing up and down in turn. */
function segments(dots: Point[], shape: RouteShape): Segment[] {
	return dots.slice(1).map((end, i) => {
		const start = dots[i];
		const dx = end.x - start.x;
		const swing = shape === 'winding' ? (i % 2 === 0 ? -1 : 1) * SWING * dx : 0;
		return [
			start,
			{ x: start.x + dx / 3, y: start.y + swing },
			{ x: end.x - dx / 3, y: end.y + swing },
			end
		];
	});
}

function bezier([a, b, c, d]: Segment, t: number): Point {
	const u = 1 - t;
	return {
		x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
		y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y
	};
}

/** SVG path data through the dots. */
export function routePath(dots: Point[], shape: RouteShape): string {
	const [first] = dots;
	if (!first) return '';
	const curves = segments(dots, shape).map(
		([, b, c, d]) => `C${b.x.toFixed(1)} ${b.y.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${d.x.toFixed(1)} ${d.y.toFixed(1)}`
	);
	return `M${first.x.toFixed(1)} ${first.y.toFixed(1)}${curves.join('')}`;
}

/**
 * A lookup for points along the route: `at(1.5)` is halfway (by length) between the second and
 * third dot. Indexes outside the route clamp to its ends.
 */
export function routeWalker(dots: Point[], shape: RouteShape): (index: number) => Point {
	const tables = segments(dots, shape).map((segment) => {
		const points = Array.from({ length: SAMPLES + 1 }, (_, k) => bezier(segment, k / SAMPLES));
		const lengths = [0];
		for (let k = 1; k <= SAMPLES; k++) {
			lengths.push(lengths[k - 1] + Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y));
		}
		return { points, lengths };
	});
	return (index) => {
		if (tables.length === 0) return dots[0] ?? { x: 0, y: 0 };
		const clamped = Math.min(tables.length, Math.max(0, index));
		const i = Math.min(tables.length - 1, Math.floor(clamped));
		const { points, lengths } = tables[i];
		const target = (clamped - i) * lengths[SAMPLES];
		let k = 1;
		while (k < SAMPLES && lengths[k] < target) k++;
		const span = lengths[k] - lengths[k - 1] || 1;
		const f = (target - lengths[k - 1]) / span;
		return {
			x: points[k - 1].x + (points[k].x - points[k - 1].x) * f,
			y: points[k - 1].y + (points[k].y - points[k - 1].y) * f
		};
	};
}
