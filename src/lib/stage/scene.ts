import type { StopId } from '#lib/stops.ts';
import { art as home, car } from './art/home';
import { art as projects } from './art/projects';
import type { ArtLayer, StopArt } from './art/types';
import type { SceneLayer } from './drive';

/**
 * Scene description for the stage. A stop shows one set of rendered art; stops without renders of
 * their own yet borrow Home's and are told apart by their road sign and the page content.
 */
export type ArtId = 'home' | 'projects';
export const ARTS: Record<ArtId, StopArt> = { home, projects };
/** In stacking order, bottom first (the stage crossfades the stacks, see controller.ts). */
export const ART_IDS = Object.keys(ARTS) as ArtId[];
export const STOP_ART: Record<StopId, ArtId> = { home: 'home', about: 'home', projects: 'projects', contact: 'home' };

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
export const SIGN = { factor: FACTOR.road, halfWidth: 1.05 };
export const LANDMARK: Partial<Record<StopId, NonNullable<StopArt['scenery']>>> = { projects: projects.scenery };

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
	const { tile, carColumn } = FRAME;
	const poles = art.poles.map((column) => {
		const x = (((column - carColumn - s) % tile) + tile) % tile;
		return x > tile / 2 ? x - tile : x;
	});
	const clear = (post: number) => poles.every((pole) => Math.abs(pole - post) >= POLE_CLEARANCE - 1e-9);
	const spots = [POST, ...poles.flatMap((pole) => [pole - POLE_CLEARANCE, pole + POLE_CLEARANCE])].filter(
		(post) => post >= POST_MIN && post <= POST_MAX && clear(post)
	);
	return spots.sort((a, b) => Math.abs(a - POST) - Math.abs(b - POST))[0] ?? POST;
}

export const SCENE_LAYERS: SceneLayer[] = [SIGN];

/**
 * Sky per art set. The journey runs from morning (Home) to dusk (Contact) once every stop has its
 * own render and the skies are chosen; until then they share the morning sky, which starts at Mist
 * so the frame has no top edge.
 */
const MORNING = 'linear-gradient(var(--color-paper), var(--color-horizon) var(--horizon), var(--color-horizon))';
export const SKY: Record<ArtId, string> = { home: MORNING, projects: MORNING };
