/**
 * A requestAnimationFrame loop that only runs while there is something to animate.
 * `tick` receives the frame interval in seconds and returns true to keep running.
 */
export function createLoop(tick: (dt: number, now: number) => boolean) {
	let handle = 0;
	let last = 0;

	function frame(now: number) {
		const dt = Math.max(0, (now - last) / 1000);
		last = now;
		handle = tick(dt, now) ? requestAnimationFrame(frame) : 0;
	}

	return {
		start() {
			if (handle) return;
			last = performance.now();
			handle = requestAnimationFrame(frame);
		},
		stop() {
			cancelAnimationFrame(handle);
			handle = 0;
		},
		get running() {
			return handle !== 0;
		}
	};
}
