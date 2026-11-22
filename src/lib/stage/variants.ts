import { PRESETS, type DriveMode, type PresetId } from './drive';
import { DOLLY, type DepthId } from './scene';

/**
 * Spike-only switches, read from the query string and kept for the session so they
 * survive client-side navigation and reloads:
 * `?drive=a|b|c`, `?dir=turn|forward`, `?depth=off|a|b|c`, `?strip=off|a|b|c`, `?perf`.
 */
/** The route strip on scroll (RouteStrip.svelte): off until Andreas picks one. */
export type StripId = 'off' | 'a' | 'b' | 'c';
const STRIPS: readonly string[] = ['off', 'a', 'b', 'c'];

export interface Variants {
	strip: StripId;
	preset: PresetId;
	mode: DriveMode;
	depth: DepthId;
	perf: boolean;
}


const KEY = 'stage-variants';
const DEFAULTS: Variants = { strip: 'off', preset: 'b', mode: 'turn', depth: 'b', perf: false };

function parse(search: URLSearchParams, base: Variants): Variants {
	const preset = search.get('drive');
	const mode = search.get('dir');
	const depth = search.get('depth');
	const strip = search.get('strip');
	return {
		strip: strip && STRIPS.includes(strip) ? (strip as StripId) : base.strip,
		preset: preset && preset in PRESETS ? (preset as PresetId) : base.preset,
		mode: mode === 'turn' || mode === 'forward' ? mode : base.mode,
		depth: depth && depth in DOLLY ? (depth as DepthId) : base.depth,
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
