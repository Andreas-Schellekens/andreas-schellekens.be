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

/** Camera distance to the car and the road layer, in metres. A layer's distance is this over its factor. */
export const CAR_DISTANCE = 40;

export type DepthId = 'off' | 'a' | 'b' | 'c';
/**
 * How far the camera moves in toward the scene at speed, in metres, per depth variant. Each layer
 * then scales about the horizon by distance / (distance - dolly): the front plants (27 m) the most,
 * the ridge (2 km) not visibly. At 3 m the car grows 8% and its wheels stay just above the fade into
 * the page; at 4 m they reach its first few pixels.
 */
export const DOLLY: Record<DepthId, number> = { off: 0, a: 2, b: 3, c: 4 };

/** Scale of a layer with this parallax factor when the camera has moved in by `dolly` metres. */
export function dollyScale(factor: number, dolly: number): number {
	const distance = CAR_DISTANCE / factor;
	return distance / Math.max(1, distance - dolly);
}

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
