import type { Motion } from './gsap.ts';

/**
 * The car radio and the glovebox of "Onderweg" (Offroad.svelte), found by `data-dash`. Both
 * already work by CSS alone; this adds what makes them feel like things:
 *
 * - the radio switches on when it comes into view: the needle sweeps to its station, the numbers
 *   come up one after the other, the display writes its line;
 * - a preset: the knob and the needle swing to it and settle, the display's letters flip in;
 * - the knob turns under the pointer or the finger: the needle follows, the station under it
 *   plays, and on release the knob settles on that station. A click still tunes to the next;
 * - the glovebox slides open and shut, and what is inside turns up out of it, one after the other,
 *   in depth;
 * - a thing rendered from every side (`data-turn`) turns under the pointer or the finger, keeps
 *   some of its speed when let go, and spins round once when the box opens.
 *
 * Transforms and custom properties, with one exception: the drawer animates its height, once per
 * click, because the dashboard has to grow with it (DECISIONS.md, 2026-12-03). Text is masked,
 * never faded.
 */
/** Degrees the knob turns per station; the same number as in Offroad.svelte. */
const KNOB_STEP = 48;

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
		// Split into words too: letters alone would let a title break in the middle of a word.
		const writing = new Map<HTMLElement, () => void>();
		const write = (track: HTMLElement | undefined) => {
			if (!track) return;
			writing.get(track)?.();
			const split = SplitText.create(track.querySelectorAll('.title, .artist'), { type: 'words,chars', mask: 'chars', aria: 'none' });
			const done = () => (tween.kill(), split.revert(), writing.delete(track));
			const tween = gsap.from(split.chars, { yPercent: 110, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.018, onComplete: done });
			writing.set(track, done);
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
			const knob = dash.querySelector<HTMLElement>('.knob');
			// Turning the knob: the angle of the pointer round its centre is the angle of the knob.
			// Past the first and the last station it stops, as a tuner does.
			if (knob && inputs.length > 1) {
				let from = 0;
				let last = 0;
				let turned = 0;
				let dragged = false;
				const angle = (event: PointerEvent) => {
					const box = knob.getBoundingClientRect();
					return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
				};
				const move = (event: PointerEvent) => {
					const now = angle(event);
					turned += ((now - last + 540) % 360) - 180;
					last = now;
					if (!dragged && Math.abs(turned) < 6) return;
					dragged = true;
					const at = Math.min(inputs.length - 0.75, Math.max(-0.25, from + turned / KNOB_STEP));
					gsap.set(face, { '--at': at });
					const index = Math.min(inputs.length - 1, Math.max(0, Math.round(at)));
					if (!inputs[index].checked) {
						inputs[index].checked = true;
						write(tracks[index]);
					}
				};
				const end = () => {
					removeEventListener('pointermove', move);
					removeEventListener('pointerup', end);
					removeEventListener('pointercancel', end);
					if (dragged) gsap.to(face, { '--at': current(), duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: true });
				};
				listen(knob, 'pointerdown', (event) => {
					if (event.button) return;
					dragged = false;
					turned = 0;
					last = angle(event);
					from = parseFloat(face.style.getPropertyValue('--at')) || 0;
					gsap.killTweensOf(face);
					addEventListener('pointermove', move);
					addEventListener('pointerup', end);
					addEventListener('pointercancel', end);
				});
				// A turn is not a click: the click that ends it must not tune to the next station.
				const swallow = (event: MouseEvent) => {
					if (dragged) event.preventDefault();
					dragged = false;
				};
				knob.addEventListener('click', swallow, true);
				cleanups.push(() => (end(), knob.removeEventListener('click', swallow, true)));
			}
			// The knob with one preset has nowhere to go: it still gives when turned.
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

		// A thing to turn: its sheet holds a cell per angle; dragging across its width is half a turn.
		const spins: (() => void)[] = [];
		for (const turn of all('[data-turn]')) {
			const frames = Number(turn.dataset.frames);
			const columns = Number(turn.dataset.columns);
			const rows = Math.ceil(frames / columns);
			const state = { at: 0 };
			const show = () => {
				const frame = ((Math.round(state.at) % frames) + frames) % frames;
				turn.style.backgroundPosition = `${((frame % columns) / Math.max(1, columns - 1)) * 100}% ${(Math.floor(frame / columns) / Math.max(1, rows - 1)) * 100}%`;
			};
			let held = false;
			let from = 0;
			let fromAt = 0;
			let last = 0;
			let lastTime = 0;
			let speed = 0;
			// Sideways is turning, up and down stays scrolling.
			turn.style.touchAction = 'pan-y';
			turn.style.cursor = 'grab';
			listen(turn, 'pointerdown', (event) => {
				if (event.button) return;
				held = true;
				from = last = event.clientX;
				fromAt = state.at;
				lastTime = event.timeStamp;
				speed = 0;
				gsap.killTweensOf(state);
				turn.setPointerCapture(event.pointerId);
				turn.style.cursor = 'grabbing';
			});
			listen(turn, 'pointermove', (event) => {
				if (!held) return;
				const perPixel = frames / 2 / turn.offsetWidth;
				state.at = fromAt + (event.clientX - from) * perPixel;
				const elapsed = event.timeStamp - lastTime;
				if (elapsed > 0) speed = ((event.clientX - last) * perPixel) / elapsed;
				last = event.clientX;
				lastTime = event.timeStamp;
				show();
			});
			const release = () => {
				if (!held) return;
				held = false;
				turn.style.cursor = 'grab';
				// What it had of speed carries it on for a moment (frames per millisecond, over 300 ms).
				gsap.to(state, { at: Math.round(state.at + speed * 300), duration: 0.9, ease: 'power3.out', onUpdate: show });
			};
			listen(turn, 'pointerup', release);
			listen(turn, 'pointercancel', release);
			spins.push(() => gsap.fromTo(state, { at: state.at + frames }, { at: Math.round(state.at / frames) * frames, duration: 1.6, ease: 'power3.out', delay: 0.25, onUpdate: show }));
			cleanups.push(() => {
				gsap.killTweensOf(state);
				for (const name of ['background-position', 'touch-action', 'cursor']) turn.style.removeProperty(name);
			});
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
				if (!from) {
					spins.forEach((spin) => spin());
					gsap.fromTo(
						papers,
						{ rotationX: -95, y: -18, transformOrigin: '50% 0%' },
						{ rotationX: 0, y: 0, duration: 0.95, ease: 'back.out(1.3)', stagger: 0.12, delay: 0.1, clearProps: 'transform,transformOrigin' }
					);
				}
			});
			cleanups.push(() => {
				box.removeAttribute('data-closing');
				inside.style.removeProperty('height');
				inside.style.removeProperty('overflow');
			});
		}

		cleanups.push(() => {
			triggers.forEach((trigger) => trigger.kill());
			[...writing.values()].forEach((done) => done());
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
