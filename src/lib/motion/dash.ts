import type { Motion } from './gsap.ts';

/**
 * The car radio and the glovebox of "Onderweg" (Offroad.svelte), found by `data-dash`. Both
 * already work by CSS alone; this adds what makes them feel like things:
 *
 * - the radio switches on when it comes into view: the needle sweeps to its station, the numbers
 *   come up one after the other, the display writes its line;
 * - a preset: the knob and the needle swing to it and settle, the display's letters flip in;
 * - the glovebox slides open and shut, and what is inside drops out, one after the other.
 *
 * Transforms and custom properties, with one exception: the drawer animates its height, once per
 * click, because the dashboard has to grow with it (DECISIONS.md, 2026-12-03). Text is masked,
 * never faded.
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
		const moving = [...(face ? [face] : []), ...keys, ...all('.knob, .inside, .glovebox li, .pull')];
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
					gsap.fromTo(keys[index], { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)', clearProps: 'transform' });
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

		// The drawer: its height follows what is inside, so the dashboard grows with it instead of
		// jumping; the papers drop out while it opens. Shut is the same, the other way and quicker.
		for (const box of all('.glovebox') as HTMLDetailsElement[]) {
			const summary = box.querySelector<HTMLElement>('summary');
			const inside = box.querySelector<HTMLElement>('.inside');
			if (!summary || !inside) continue;
			const papers = box.querySelectorAll('li');
			const pull = box.querySelector('.pull');
			listen(summary, 'click', (event) => {
				event.preventDefault();
				gsap.killTweensOf([inside, ...papers]);
				gsap.fromTo(pull, { y: 0 }, { y: 5, duration: 0.12, repeat: 1, yoyo: true, clearProps: 'transform' });
				if (box.open && !box.hasAttribute('data-closing')) {
					box.setAttribute('data-closing', '');
					gsap.set(inside, { overflow: 'hidden' });
					gsap.to(inside, {
						height: 0,
						duration: 0.4,
						ease: 'power3.inOut',
						onComplete: () => {
							box.open = false;
							box.removeAttribute('data-closing');
							gsap.set(inside, { clearProps: 'height,overflow' });
							ScrollTrigger.refresh();
						}
					});
					return;
				}
				const from = box.open ? inside.offsetHeight : 0;
				box.removeAttribute('data-closing');
				box.open = true;
				gsap.set(inside, { overflow: 'hidden' });
				gsap.fromTo(
					inside,
					{ height: from },
					{ height: 'auto', duration: 0.6, ease: 'power3.out', onComplete: () => (gsap.set(inside, { clearProps: 'height,overflow' }), ScrollTrigger.refresh()) }
				);
				if (!from) gsap.fromTo(papers, { y: -28, scale: 0.92 }, { y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.07, delay: 0.08, clearProps: 'transform' });
			});
			cleanups.push(() => {
				box.removeAttribute('data-closing');
				inside.style.removeProperty('height');
				inside.style.removeProperty('overflow');
			});
		}

		cleanups.push(() => {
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
