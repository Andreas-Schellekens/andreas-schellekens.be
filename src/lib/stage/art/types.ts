/** Image URLs for one crop, per format. */
export interface Sources {
	avif: string;
	webp: string;
}

/** One crop at 1x (phones and standard desktop screens) and 2x (high-density desktop screens). */
export interface Densities {
	x1: Sources;
	x2: Sources;
}

/**
 * One depth layer of a stop, as a seamless tile cut into slices one frame height wide.
 * Vertical placement is in frame heights from the top of the frame.
 */
export interface ArtLayer {
	/** 'poles': the upper rows of the road layer (telephone poles and wires), split off so they can crossfade to their blur. */
	id: 'ridge' | 'hills' | 'trees' | 'poles' | 'road' | 'grass' | 'front';
	top: number;
	height: number;
	/** Pixel size of one 2x slice, for width and height attributes. */
	size: [number, number];
	slices: Densities[];
	/** Horizontally blurred copy for the cruise (near layers only), same placement, 1x only. */
	blur?: Densities[];
}

/** A sprite placed in the frame: left relative to the car column, top from the frame top, in frame heights. */
export interface Placed {
	left: number;
	top: number;
	width: number;
	height: number;
	/** Pixel size of the 2x image, for width and height attributes. */
	size: [number, number];
}

/** The car standing in one lane: body and contact shadow share its box, the wheels roll. */
export interface CarPose extends Placed {
	image: Densities;
	shadow: Densities;
	wheel: {
		/** Tyre radius on screen, for rolling without slip on the road image. */
		radius: number;
		/** Pixel size of the square 2x sprite; the sprite is centred on the axle. */
		size: [number, number];
		/** Axle centres, rear then front: x relative to the car column, y from the frame top. */
		centres: { x: number; y: number }[];
		image: Densities;
		/** Blurred around the axle over one spoke period, for speed. */
		blur: Densities;
	};
}

/** One frame of a U-turn: the whole car, and its shadow as a separate sprite. */
export interface TurnFrame {
	car: Placed & { image: Densities };
	shadow: Placed & { image: Densities };
}

/** A stop's rendered art, as written by art/scripts/export_stage.mjs. Lengths are in frame heights. */
export interface StopArt {
	/** The stop these renders were made for; also the folder under /stage/. */
	id: string;
	frameHeight: number;
	/** Tile width, in frame heights. Equals the number of slices per layer. */
	tile: number;
	/** Column of the car in the tile, in frame heights from the tile's left edge. */
	carColumn: number;
	/** Horizon height from the top of the frame. */
	horizon: number;
	/** Centres of the telephone poles, in frame heights from the tile's left edge. Stop scenery dodges them. */
	poles: number[];
	layers: ArtLayer[];
	/** The stop's landmark, one sprite placed at the stop (over the road layer, at its speed). */
	scenery?: Placed & { image: Densities };
	/** Tier 0 poster: the parked frame in two images, behind and in front of the stop's sign. */
	poster: Poster;
}

/** The sprites of one car: the same car in the light of one time of day (scene.ts, CARS). */
export interface CarArt {
	/** R: near lane, heading right. L: far lane, heading left (right-hand traffic). */
	poses: Record<'R' | 'L', CarPose>;
}

/**
 * U-turns between the poses, in time order: rl from R to L (shows its back), lr from L to R. A
 * module of its own (art/<stop>.turn.ts): 96 frames are most of the manifest, and no first view
 * needs them, so the stage imports it with the deferred images.
 */
export type TurnArt = Record<'rl' | 'lr', TurnFrame[]>;

/** One poster image at 1x: its files and pixel size. */
export interface PosterImage {
	avif: string;
	webp: string;
	size: [number, number];
}

/** A poster crop: its left edge relative to the car column and its width, in frame heights. */
export interface PosterCrop {
	left: number;
	width: number;
	back: PosterImage;
	front: PosterImage;
}

export interface Poster {
	/** Rows of each part, in frame heights from the frame top. */
	back: { top: number; height: number };
	front: { top: number; height: number };
	/** Portrait phones (the stage's PHONE_VIEW) and everything else. */
	phone: PosterCrop;
	desktop: PosterCrop;
}
