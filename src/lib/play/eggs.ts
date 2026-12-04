import { toot } from './scene.ts';

/**
 * Small things for whoever looks for them (DECISIONS.md, 2026-12-03). Silent, nothing stored,
 * nothing essential: each is a wink, not a feature.
 *
 * - The key H sounds the horn: the car answers as it does to a click.
 * - A line in the console for who opens the developer tools.
 */
export function playEggs(): () => void {
	const onKey = (event: KeyboardEvent) => {
		if (event.key.toLowerCase() !== 'h' || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
		const target = event.target;
		// Not while someone is typing or working a control.
		if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName))) return;
		toot();
	};
	document.addEventListener('keydown', onKey);
	console.info(document.documentElement.lang === 'en' ? CONSOLE.en : CONSOLE.nl);
	return () => {
		document.removeEventListener('keydown', onKey);
	};
}

const CONSOLE = {
	nl: 'Onder de motorkap aan het kijken? De code staat op https://github.com/Andreas-Schellekens. Tip: druk eens op H.',
	en: 'Having a look under the bonnet? The code is at https://github.com/Andreas-Schellekens. Tip: try the H key.'
};
