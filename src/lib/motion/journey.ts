import type { Motion } from './gsap.ts';

/**
 * The journey on Over mij: the road fills behind the car's light as the visitor scrolls, each
 * stop's ring closes when the light passes it, and when a stop comes into view its plate pops up
 * and its lines rise from behind a mask. Nothing fades: half-transparent text fails the contrast check (DECISIONS.md,
 * 2026-11-22), a mask does not.
 */
export function journey({ gsap, ScrollTrigger, SplitText }: Motion, road: HTMLElement, late: boolean): void {
	// The light sticks at mid-screen (AboutSections.svelte), so the driven road ends there too.
	gsap.fromTo(
		'.driven',
		{ scaleY: 0 },
		{ scaleY: 1, ease: 'none', scrollTrigger: { trigger: road, start: 'top 50%', end: 'bottom 50%', scrub: 0.3 } }
	);

	for (const stop of gsap.utils.toArray<HTMLElement>('.stop')) {
		const ring = stop.querySelector('.ring');
		ScrollTrigger.create({
			trigger: stop,
			start: 'top 50%',
			onToggle: ({ isActive, progress }) => {
				const passed = isActive || progress === 1;
				stop.classList.toggle('passed', passed);
				if (passed) gsap.fromTo(ring, { scale: 0.4 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
			},
			end: 'max'
		});

		// Already on screen when GSAP arrived: leave it standing.
		if (late && stop.getBoundingClientRect().top < innerHeight * 0.88) continue;
		const scrollTrigger = { trigger: stop, start: 'top 88%', once: true };
		gsap.from(stop.querySelector('.plate'), { scale: 0, transformOrigin: '0 50%', duration: 0.6, ease: 'back.out(1.6)', scrollTrigger });
		SplitText.create(stop.querySelectorAll('.rise'), {
			type: 'lines',
			mask: 'lines',
			aria: 'none',
			autoSplit: true,
			onSplit: (split) =>
				gsap.from(split.lines, {
					yPercent: 110,
					duration: 0.9,
					ease: 'expo.out',
					stagger: 0.07,
					delay: 0.1,
					scrollTrigger
				})
		});
	}
}
