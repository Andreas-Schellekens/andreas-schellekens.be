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
	id: 'ridge' | 'hills' | 'trees' | 'road' | 'grass' | 'front';
	top: number;
	height: number;
	/** Pixel size of one 2x slice, for width and height attributes. */
	size: [number, number];
	slices: Densities[];
	/** Horizontally blurred copy for the cruise (near layers only), same placement, 1x only. */
	blur?: Densities[];
}

/** A stop's rendered art, as written by art/scripts/export_stage.mjs. Lengths are in frame heights. */
export interface StopArt {
	frameHeight: number;
	/** Tile width, in frame heights. Equals the number of slices per layer. */
	tile: number;
	/** Column of the car in the tile, in frame heights from the tile's left edge. */
	carColumn: number;
	/** Horizon height from the top of the frame. */
	horizon: number;
	layers: ArtLayer[];
	/** Body, contact shadow and wheels. Body and shadow share this box. */
	car: {
		/** Left edge relative to the car column. */
		left: number;
		top: number;
		width: number;
		height: number;
		size: [number, number];
		image: Densities;
		shadow: Densities;
		wheel: {
			/** Tyre radius, for rolling without slip. */
			radius: number;
			/** Pixel size of the square 2x sprite; the sprite is centred on the axle. */
			size: [number, number];
			/** Axle centres, rear then front: x relative to the car column, y from the frame top. */
			centres: { x: number; y: number }[];
			image: Densities;
			/** Blurred around the axle over one spoke period, for speed. */
			blur: Densities;
		};
	};
}
