import { PRESETS, type DriveMode, type PresetId } from './drive';
import { DOLLY, type DepthId } from './scene';

/**
 * Spike-only switches, read from the query string and kept for the session so they
 * survive client-side navigation and reloads:
 * `?drive=a|b|c`, `?dir=turn|forward`, `?depth=off|a|b|c`, `?map=a|b|c`, `?perf`.
 */
export interface Variants {
	preset: PresetId;
	mode: DriveMode;
	depth: DepthId;
	/** Route map in the navigation: a straight line, a plus a strip when scrolled, or a winding road. */
	map: MapId;
	perf: boolean;
}

export type MapId = 'a' | 'b' | 'c';
const MAPS: MapId[] = ['a', 'b', 'c'];

const KEY = 'stage-variants';
const DEFAULTS: Variants = { preset: 'b', mode: 'turn', depth: 'b', map: 'a', perf: false };

function parse(search: URLSearchParams, base: Variants): Variants {
	const preset = search.get('drive');
	const mode = search.get('dir');
	const depth = search.get('depth');
	const map = search.get('map');
	return {
		preset: preset && preset in PRESETS ? (preset as PresetId) : base.preset,
		mode: mode === 'turn' || mode === 'forward' ? mode : base.mode,
		depth: depth && depth in DOLLY ? (depth as DepthId) : base.depth,
		map: MAPS.includes(map as MapId) ? (map as MapId) : base.map,
		perf: search.has('perf') ? search.get('perf') !== '0' : base.perf
	};
}

export function readVariants(): Variants {
	let stored = DEFAULTS;
	try {
		stored = { ...DEFAULTS, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') };
	} catch {
		// Storage can be unavailable (private mode, blocked); defaults are fine.
	}
	const variants = parse(new URLSearchParams(location.search), stored);
	try {
		sessionStorage.setItem(KEY, JSON.stringify(variants));
	} catch {
		// Not persisting is acceptable.
	}
	return variants;
}
