import { stopIndex, type StopId } from '#lib/stops.ts';

/**
 * Where the car is on the route map, as a fractional stop index: 0 is Home, 3 is Contact, 1.5 is
 * halfway between Over mij and Projecten. The road the car drives is virtual (drive.ts), so this
 * maps the drive's progress onto the route: from wherever the marker was when the drive started
 * or retargeted, to the target stop, in step with the car's position on the road. A U-turn holds
 * it still (the car does not move along the road while it turns).
 */
export class RouteProgress {
	index: number;
	private from: number;
	private to: number;
	private s0 = 0;
	private s1 = 0;

	constructor(stop: StopId) {
		this.index = this.from = this.to = stopIndex(stop);
	}

	/** A drive starts or retargets: from the marker's current place, at road position s, to the stop at targetS. */
	retarget(stop: StopId, s: number, targetS: number): void {
		this.from = this.index;
		this.to = stopIndex(stop);
		this.s0 = s;
		this.s1 = targetS;
	}

	/** Motion off: the marker is at the stop at once. */
	jump(stop: StopId): void {
		this.index = this.from = this.to = stopIndex(stop);
		this.s0 = this.s1 = 0;
	}

	update(s: number): void {
		const span = this.s1 - this.s0;
		const t = span === 0 ? 1 : Math.min(1, Math.max(0, (s - this.s0) / span));
		this.index = this.from + (this.to - this.from) * t;
	}
}

type Listener = (index: number) => void;
const listeners = new Set<Listener>();
let current: number | undefined;

/**
 * Route maps (the navigation) follow the car here. The stage calls `emitRoute` from its frame
 * loop; listeners only write a transform, so nothing per frame runs through reactivity.
 */
export function onRoute(listener: Listener): () => void {
	listeners.add(listener);
	if (current !== undefined) listener(current);
	return () => listeners.delete(listener);
}

export function emitRoute(index: number): void {
	if (index === current) return;
	current = index;
	for (const listener of listeners) listener(index);
}
