import type { StopId } from '#lib/stops.ts';
import type { SceneLayer } from './drive';

/**
 * Placeholder scene for the motion spike: flat shapes, no imagery.
 * Sizes are in stage heights (H) so CSS and the drive model share one unit.
 * Vertical placement (`bottom`, `height`) is in percent of the stage height.
 */
export interface LayerSpec {
	id: 'ridge' | 'hills' | 'trees' | 'road' | 'front';
	/** Parallax factor: 1 moves with the road, 0 stands still. */
	factor: number;
	/** Width of one repeating tile, in H. */
	tile: number;
	bottom: number;
	height: number;
	/** Inline SVG for the repeating tile. */
	svg: string;
	/** Stop scenery carried by this layer: half its width in H, and its own vertical box. */
	scene?: { halfWidth: number; bottom: number; height: number };
}

const svg = (viewBox: string, body: string) =>
	`url("data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}' preserveAspectRatio='none'>${body}</svg>`
	)}")`;

export const LAYERS: LayerSpec[] = [
	{
		id: 'ridge',
		factor: 0.06,
		tile: 4,
		bottom: 36,
		height: 32,
		svg: svg(
			'0 0 400 100',
			"<path d='M0 100 L0 70 L40 40 L80 62 L130 18 L175 55 L220 30 L270 64 L320 26 L360 58 L400 70 L400 100Z' fill='#9aa9bd'/>"
		)
	},
	{
		id: 'hills',
		factor: 0.18,
		tile: 3,
		bottom: 26,
		height: 26,
		svg: svg(
			'0 0 300 100',
			"<path d='M0 100 L0 55 Q40 20 90 50 T180 45 T300 55 L300 100Z' fill='#7d8fa6'/>"
		)
	},
	{
		id: 'trees',
		factor: 0.5,
		tile: 1.6,
		bottom: 20,
		height: 20,
		svg: svg(
			'0 0 160 100',
			"<g fill='#5c6f88'><path d='M10 100 L25 30 L40 100Z'/><path d='M44 100 L56 50 L68 100Z'/><path d='M90 100 L108 20 L126 100Z'/><path d='M130 100 L142 55 L154 100Z'/></g><rect y='92' width='160' height='8' fill='#5c6f88'/>"
		),
		scene: { halfWidth: 0.7, bottom: 22, height: 40 }
	},
	{
		id: 'road',
		factor: 1,
		tile: 1,
		bottom: 0,
		height: 22,
		svg: svg(
			'0 0 100 100',
			"<rect width='100' height='100' fill='#46566b'/><rect y='0' width='100' height='18' fill='#6f8197'/><rect x='10' y='56' width='34' height='5' fill='#d9e0e8'/><rect y='94' width='100' height='6' fill='#6f8197'/>"
		),
		scene: { halfWidth: 1.2, bottom: 21, height: 46 }
	},
	{
		id: 'front',
		factor: 1.5,
		tile: 2.2,
		bottom: 0,
		height: 8,
		svg: svg(
			'0 0 220 100',
			"<g fill='#2f3b4b'><rect x='20' y='10' width='6' height='90'/><rect x='130' y='10' width='6' height='90'/><path d='M0 100 Q30 40 60 100Z'/><path d='M150 100 Q175 30 200 100Z'/></g>"
		)
	}
];

export const SCENE_LAYERS: SceneLayer[] = LAYERS.flatMap((layer) =>
	layer.scene ? [{ factor: layer.factor, halfWidth: layer.scene.halfWidth }] : []
);

/** Sky per stop: the journey runs from early morning (home) to dusk (contact). Placeholder colors. */
export const SKY: Record<StopId, string> = {
	home: 'linear-gradient(#e6edf5, #c9d6e4)',
	about: 'linear-gradient(#cfe0f1, #b4c8dd)',
	projects: 'linear-gradient(#d9d3cf, #b8b9c3)',
	contact: 'linear-gradient(#5b6a85, #9a8fa0)'
};

/** Placeholder landmark color per stop, so each stop is recognizable while driving. */
export const LANDMARK: Record<StopId, string> = {
	home: '#c8a27a',
	about: '#8fae8b',
	projects: '#b07f6e',
	contact: '#7f86b3'
};
