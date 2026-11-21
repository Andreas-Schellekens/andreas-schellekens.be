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
