import type { DriveStats } from './perf';
import type { Variants } from './variants';

/**
 * UI-facing stage state. Per-frame values (car position, velocity) deliberately live
 * outside this object, in the drive model, so they do not run through reactivity 60 times a second.
 */
export const stageState = $state({
	/** False when the user turned motion off or prefers reduced motion. */
	motion: true,
	/** Spike switches, known after the stage mounts. */
	variants: null as Variants | null,
	/** Stats of finished drives, for the `?perf` HUD. */
	drives: [] as DriveStats[]
});

const STORAGE_KEY = 'motion';

/** Reads the preference that the inline script in app.html already applied to <html>. */
export function initMotion(): void {
	stageState.motion = document.documentElement.dataset.motion !== 'off';
}

export function setMotion(enabled: boolean): void {
	stageState.motion = enabled;
	if (enabled) delete document.documentElement.dataset.motion;
	else document.documentElement.dataset.motion = 'off';
	try {
		localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
	} catch {
		// The toggle still works for this page view without storage.
	}
}
