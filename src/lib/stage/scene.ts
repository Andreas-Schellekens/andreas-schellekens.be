import type { StopId } from '#lib/stops.ts';
import { art } from './art/home';
import type { ArtLayer } from './art/types';
import type { SceneLayer } from './drive';

/**
 * Scene description for the stage. Every stop shares the Home renders until milestone 4
 * renders the other stops; stops are told apart by their road sign and the page content.
 */
export const ART = art;

/** Parallax factor per layer, from each layer's camera distance (DECISIONS.md, Home look-dev). */
export const FACTOR: Record<ArtLayer['id'], number> = {
	ridge: 0.02,
	hills: 0.06,
	trees: 0.3,
	poles: 1,
	road: 1,
	grass: 1,
	front: 1.48
};

/** Stop scenery: a place-name sign beside the road, carried by the road layer. Width in H. */
export const SIGN = { factor: FACTOR.road, halfWidth: 0.6 };

export const SCENE_LAYERS: SceneLayer[] = [SIGN];

/**
 * Sky per stop. The journey runs from morning (Home) to dusk (Contact) once every stop has
 * its own render; until then all stops share the Home morning sky, which starts at Mist so
 * the frame has no top edge.
 */
const MORNING = 'linear-gradient(var(--color-paper), var(--color-horizon) var(--horizon), var(--color-horizon))';
export const SKY: Record<StopId, string> = {
	home: MORNING,
	about: MORNING,
	projects: MORNING,
	contact: MORNING
};
