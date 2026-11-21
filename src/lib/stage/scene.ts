import type { StopId } from '#lib/stops.ts';
import { art as about } from './art/about';
import { art as contact } from './art/contact';
import { art as home, car } from './art/home';
import { art as projects } from './art/projects';
import type { ArtLayer, StopArt } from './art/types';
import type { SceneLayer } from './drive';

/**
 * Scene description for the stage. Every stop shows its own set of rendered art; the map from stop
 * to art stays, so a stop can borrow another's.
 */
export type ArtId = 'home' | 'about' | 'projects' | 'contact';
export const ARTS: Record<ArtId, StopArt> = { home, about, projects, contact };
/** In stacking order, bottom first (the stage crossfades the stacks, see controller.ts). */
export const ART_IDS = Object.keys(ARTS) as ArtId[];
export const STOP_ART: Record<StopId, ArtId> = { home: 'home', about: 'about', projects: 'projects', contact: 'contact' };

/** One car drives through every stop. */
export const CAR = car;

/**
 * What every art set shares, because every stop is rendered through the same camera and cut into
 * the same tile (art/scripts/stage_frame.py; checked in scene.spec.ts). The stage places all of
 * them with these numbers, so two stops line up while one fades into the other.
 */
export const FRAME = { frameHeight: home.frameHeight, tile: home.tile, carColumn: home.carColumn, horizon: home.horizon };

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

/**
 * Stop scenery stands on the far verge, so it moves with the road layer. A stop has either its own
 * landmark (a rendered sprite) or a place-name sign. Half the width of the widest scenery, in H:
 * a stop counts as on screen while this box is.
 */
export const SIGN = { factor: FACTOR.road, halfWidth: 1.1 };
export const LANDMARK: Partial<Record<StopId, NonNullable<StopArt['scenery']>>> = { about: about.scenery, projects: projects.scenery, contact: contact.scenery };

/**
 * Spacing of the stop grid, in H. The front plants pass in front of the sign at 1.48 times the
 * road's speed, so after a drive of any length they would stop at a random phase, and the large
 * saplings could stand in front of the sign. One grid step moves them exactly one tile, so at every
 * stop they are where the render put them: at the edges, the sign clear. (The verge grass is in
 * front too, but low enough to leave the sign readable at any phase.)
 */
export const STOP_GRID = FRAME.tile / FACTOR.front;

/** The sign's post, in H right of the car anchor: by default, and the range that keeps the plate above the car and inside a phone's frame. */
const POST = 0.3;
const POST_MIN = 0.1;
const POST_MAX = 0.42;
/** Min distance from the post to a pole: half the widest plate plus a gap, in H. */
const POLE_CLEARANCE = 0.12;

/**
 * Where the sign's post stands at the stop placed at road position `s`, among that stop's poles.
 * The poles move with the road but their spacing does not divide the stop grid, so at some stops
 * one would stand right behind the plate; there the sign moves to the nearest spot clear of the poles.
 */
export function signPost(s: number, art: StopArt): number {
	return clearSpot(s, art, POST, POST_MIN, POST_MAX, POLE_CLEARANCE);
}

/** The spot nearest `preferred` within [min, max] that is at least `clearance` from every pole of the stop placed at `s`. */
function clearSpot(s: number, art: StopArt, preferred: number, min: number, max: number, clearance: number): number {
	const { tile, carColumn } = FRAME;
	const poles = art.poles.map((column) => {
		const x = (((column - carColumn - s) % tile) + tile) % tile;
		return x > tile / 2 ? x - tile : x;
	});
	const clear = (spot: number) => poles.every((pole) => Math.abs(pole - spot) >= clearance - 1e-9);
	const spots = [preferred, ...poles.flatMap((pole) => [pole - clearance, pole + clearance])].filter(
		(spot) => spot >= min && spot <= max && clear(spot)
	);
	return spots.sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred))[0] ?? preferred;
}

/** How far a landmark may move from where it was rendered to get clear of a pole, and the gap it keeps, in H. */
const LANDMARK_REACH = 0.14;
const LANDMARK_GAP = 0.03;

/**
 * How far a stop's landmark stands from its rendered place at the stop placed at `s`, in H. A
 * landmark among poles (the phone box at Contact) moves aside like the sign when a pole would
 * stand behind it; it stands on its own pad, so it can. Art without poles never moves it, and at
 * `s` = 0 it is where the poster has it (checked in scene.spec.ts).
 */
export function landmarkShift(s: number, art: StopArt, landmark: NonNullable<StopArt['scenery']>): number {
	const centre = landmark.left + landmark.width / 2;
	return clearSpot(s, art, centre, centre - LANDMARK_REACH, centre + LANDMARK_REACH, landmark.width / 2 + LANDMARK_GAP) - centre;
}

export const SCENE_LAYERS: SceneLayer[] = [SIGN];

/**
 * Sky per art set. The journey runs from morning (Home) to dusk (Contact): the horizon clears as
 * the sun climbs, then darkens. Every sky starts at Mist, so the frame has no top edge.
 */
const sky = (horizon: string) => `linear-gradient(var(--color-paper), ${horizon} var(--horizon), ${horizon})`;
const MORNING = sky('var(--color-horizon)');
/**
 * Dusk (Andreas picked look c of the light study, DECISIONS.md 2026-11-21): the landscape stays
 * Den, and the set sun glows in Gloed, the accent that is reserved for light sources. The glow lies
 * on the ridge line (the true horizon is behind the hills), right of the car, wide and low; all in
 * frame heights from the car anchor, as in art/scripts/light_study.mjs.
 */
const GLOW = { x: 0.92, y: 0.215, width: 1.38, height: 0.22 };
const ember = (alpha: number) => `color-mix(in oklch, var(--color-ember) ${alpha * 100}%, transparent)`;
const DUSK =
	`radial-gradient(ellipse calc(${GLOW.width} * var(--h)) calc(${GLOW.height} * var(--h)) at calc(var(--anchor) + ${GLOW.x} * var(--h)) calc(${GLOW.y} * var(--h)), ` +
	`${ember(0.5)}, ${ember(0.18)} 45%, transparent), ${sky('var(--color-horizon-dusk)')}`;
export const SKY: Record<ArtId, string> = {
	home: MORNING,
	about: sky('var(--color-horizon-late-morning)'),
	projects: sky('var(--color-horizon-afternoon)'),
	contact: DUSK
};
