// The shared look for every render pass: haze with distance, then the Den grade.
//
// The grade maps luminance onto the Den ramp and blends it with the original. It is an affine
// colour map, so grading each layer and then compositing gives the same result as grading the
// flattened image, which keeps the layers usable on their own in the stage. The sky is never
// graded: it is drawn from the tokens so it meets the page without a seam.
//
// composite.mjs applies the same map in a canvas to the landscape layers; export_stage.mjs applies
// it here, in Node, to the car sprites (both poses and every turn frame), which are many and small.

/** The Den look (DECISIONS.md, colour system). Sky and horizon are page tokens. */
export const GRADE = { dark: '#0E1D19', light: '#E2ECE8', haze: '#CCDBD6', strength: 0.4 };
export const SKY = { top: '#EEF5F3', horizon: '#DAE6E1' };
/**
 * The look per stop: its grade and its sky. The day runs on one Den ramp, graded a little less hard
 * and with thinner haze as the sun climbs (late morning at Over mij, afternoon at Projecten). Dusk
 * (Contact) is the Den ramp, darker and graded harder, with the glow of the set sun on the ridge in
 * Gloed (look c of the light study, DECISIONS.md 2026-11-21); the stage draws that sky in CSS
 * (scene.ts SKY), this one is for the review composite.
 */
export const LOOKS = {
	home: { grade: GRADE, sky: SKY },
	about: { grade: { dark: '#0C1B17', light: '#E6EFEB', haze: '#D2E0DB', strength: 0.34 }, sky: { top: SKY.top, horizon: '#DCE8E3' } },
	projects: { grade: { dark: '#091713', light: '#EAF1EE', haze: '#D9E4DF', strength: 0.28 }, sky: { top: SKY.top, horizon: '#E0EAE6' } },
	contact: {
		grade: { dark: '#0B1714', light: '#B4C8C1', haze: '#A9BFB8', strength: 0.55 },
		sky: { top: SKY.top, horizon: '#B3C8C1' }
	}
};
export const lookFor = (stop) => LOOKS[stop] ?? LOOKS.home;
/** Haze amount at a camera distance d (m): 1 - exp(-d / HAZE_K). */
export const HAZE_K = 1100;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/**
 * Grades raw RGBA pixels in place (straight alpha). Car sprites sit at distance 0: no haze.
 * `look` is the Den look unless a study passes another (light_study.mjs).
 */
export function grade(data, distance = 0, look = GRADE) {
	const dark = hex(look.dark);
	const light = hex(look.light);
	const haze = hex(look.haze);
	const h = 1 - Math.exp(-distance / HAZE_K);
	const c = [0, 0, 0];
	for (let i = 0; i < data.length; i += 4) {
		if (data[i + 3] === 0) continue;
		for (let k = 0; k < 3; k++) c[k] = data[i + k] + (haze[k] - data[i + k]) * h;
		const lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
		for (let k = 0; k < 3; k++) {
			const target = dark[k] + (light[k] - dark[k]) * lum;
			data[i + k] = Math.round(c[k] + (target - c[k]) * look.strength);
		}
	}
	return data;
}
