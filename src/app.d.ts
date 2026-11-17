// See https://svelte.dev/docs/kit/types#app.d.ts
import type { StopId } from '#lib/stops.ts';
import type { Placement } from '#lib/stage/drive.ts';
import type { DriveStats } from '#lib/stage/perf.ts';
import type { Variants } from '#lib/stage/variants.ts';

declare global {
	namespace App {}

	interface Window {
		/** Read-only stage internals for the Playwright tests and the spike HUD. */
		__stage?: {
			readonly frames: number;
			readonly running: boolean;
			readonly state: {
				s: number;
				v: number;
				facing: 1 | -1;
				targetStop: StopId;
				placements: Placement[];
			};
			readonly drives: DriveStats[];
			variants: Variants;
		};
	}
}

export {};
