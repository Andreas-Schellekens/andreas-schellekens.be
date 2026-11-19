import type { StopId } from '#lib/stops.ts';

/** Stop names for the route and the road signs. Moves to the UI dictionary with English (milestone 3). */
export const SPIKE_COPY: Record<StopId, { nav: string }> = {
	home: { nav: 'Home' },
	about: { nav: 'Over mij' },
	projects: { nav: 'Projecten' },
	contact: { nav: 'Contact' }
};
