import { PRESETS, type DriveMode, type PresetId } from './drive';

/**
 * Spike-only switches, read from the query string and kept for the session so they
 * survive client-side navigation and reloads:
 * `?drive=a|b|c`, `?dir=turn|forward`, `?perf`.
 */
export interface Variants {
	preset: PresetId;
	mode: DriveMode;
	perf: boolean;
}

const KEY = 'stage-variants';
const DEFAULTS: Variants = { preset: 'b', mode: 'turn', perf: false };

function parse(search: URLSearchParams, base: Variants): Variants {
	const preset = search.get('drive');
	const mode = search.get('dir');
	return {
		preset: preset && preset in PRESETS ? (preset as PresetId) : base.preset,
		mode: mode === 'turn' || mode === 'forward' ? mode : base.mode,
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
