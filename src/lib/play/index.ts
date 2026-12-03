import { playEggs } from './eggs.ts';
import { playScene, type PlayContext } from './scene.ts';

/**
 * What a visitor can play with: the scene that answers a click (scene.ts) and a few hidden things
 * (eggs.ts). One chunk, fetched by the layout after the first view and never part of a page's
 * first load; no page or component imports it (the rule for GSAP, CLAUDE.md section 13). Only
 * with motion on. Returns what undoes it.
 */
export function play(context: () => PlayContext): () => void {
	const stops = [playScene(context), playEggs()];
	return () => stops.forEach((stop) => stop());
}
