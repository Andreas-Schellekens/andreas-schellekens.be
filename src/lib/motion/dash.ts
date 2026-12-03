import type { Motion } from './gsap.ts';

/**
 * The car radio and the glovebox of "Onderweg" (Dashboard.svelte), found by `data-dash`. The
 * radio already works by CSS alone; this adds what makes it feel like a thing:
 *
 * - it switches on when it comes into view: the dial sweeps to its station, the keys light up
 *   one after the other, the display writes its line;
 * - a preset: the knob and the needle swing to it and settle, the display's letters flip in, the
 *   key gives;
 * - the record turns and the level bars move while the radio is on screen (look e);
 * - the glovebox opens: what is inside drops out, one after the other.
 *
 * Only transforms and custom properties; text is masked, never faded.
 */
export function dashMotion({ gsap, ScrollTrigger, SplitText }: Motion, root: HTMLElement, late: boolean): () => void {
	const cleanups: (() => void)[] = [];
	const listen = <K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, handler: (event: HTMLElementEventMap[K]) => void) => {
		target.addEventListener(type, handler);
		cleanups.push(() => target.removeEventListener(type, handler));
	};

	for (const dash of root.querySelectorAll<HTMLElement>('[data-dash]')) {
		const all = (selector: string) => [...dash.querySelectorAll<HTMLElement>(selector)];
		const face = dash.querySelector<HTMLElement>('.face');
		const inputs = all('input[name="preset"]') as HTMLInputElement[];
		const tracks = all('.track');
		const keys = all('.key');
		const moving = [...(face ? [face] : []), ...keys, ...all('.knob, .disc, .eq span, .glovebox li, .grip')];
		const triggers: ScrollTrigger[] = [];

		/** The letters of the line now on the display flip in from below. */
		const write = (track: HTMLElement | undefined) => {
			if (!track) return;
			const split = SplitText.create(track.querySelectorAll('.title, .artist'), { type: 'chars', mask: 'chars', aria: 'none' });
			gsap.from(split.chars, { yPercent: 110, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.018, onComplete: () => split.revert() });
		};
		const current = () => Math.max(0, inputs.findIndex((input) => input.checked));

		if (face) {
			face.dataset.live = '';
			gsap.set(face, { '--at': current() });
			for (const [index, input] of inputs.entries()) {
				listen(input, 'change', () => {
					gsap.to(face, { '--at': index, duration: 0.9, ease: 'elastic.out(1, 0.55)', overwrite: true });
					write(tracks[index]);
					gsap.fromTo(keys[index], { scale: 0.88 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)', clearProps: 'transform' });
				});
			}
			// The knob with one preset has nowhere to go: it still gives when turned.
			const knob = dash.querySelector<HTMLElement>('.knob');
			if (knob && inputs.length < 2) {
				listen(knob, 'click', () => {
					gsap.fromTo(knob, { rotation: 0 }, { rotation: 360, duration: 0.9, ease: 'back.out(1.4)', clearProps: 'transform' });
					write(tracks[0]);
				});
			}

			// Switching on, once, when the radio comes into view (not when it already stood there).
			if (!late || dash.getBoundingClientRect().top > innerHeight * 0.9) {
				gsap.set(keys, { scale: 0 });
				triggers.push(
					ScrollTrigger.create({
						trigger: face,
						start: 'clamp(top 85%)',
						once: true,
						onEnter: () => {
							gsap.fromTo(face, { '--at': 5.4 }, { '--at': current(), duration: 1.5, ease: 'power3.out', overwrite: true });
							gsap.to(keys, { scale: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.07, delay: 0.2, clearProps: 'transform' });
							gsap.delayedCall(0.35, () => write(tracks[current()]));
						}
					})
				);
			}
		}

		// The record and the level bars: only while the radio is on screen.
		const playing = gsap.timeline({ paused: true });
		for (const disc of all('.disc')) playing.to(disc, { rotation: 360, duration: 6, ease: 'none', repeat: -1 }, 0);
		for (const [index, bar] of all('.eq span').entries()) {
			playing.fromTo(bar, { scaleY: 0.25 }, { scaleY: 1, duration: 0.32 + index * 0.07, ease: 'sine.inOut', repeat: -1, yoyo: true }, index * 0.05);
		}
		if (playing.getChildren().length) {
			triggers.push(ScrollTrigger.create({ trigger: dash, start: 'top bottom', end: 'bottom top', onToggle: (self) => playing.paused(!self.isActive) }));
		}

		for (const box of all('.glovebox') as HTMLDetailsElement[]) {
			listen(box, 'toggle', () => {
				if (!box.open) return;
				gsap.from(box.querySelectorAll('li'), { y: -20, scale: 0.9, duration: 0.55, ease: 'back.out(1.7)', stagger: 0.07, clearProps: 'transform' });
				gsap.fromTo(box.querySelector('.grip'), { y: 0 }, { y: 5, duration: 0.12, repeat: 1, yoyo: true, clearProps: 'transform' });
			});
		}

		cleanups.push(() => {
			playing.kill();
			triggers.forEach((trigger) => trigger.kill());
			gsap.killTweensOf(moving);
			gsap.set(moving, { clearProps: 'transform' });
			if (face) {
				face.style.removeProperty('--at');
				delete face.dataset.live;
			}
		});
	}

	return () => cleanups.forEach((cleanup) => cleanup());
}
