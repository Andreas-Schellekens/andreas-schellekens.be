import type { Motion } from './gsap.ts';

/**
 * Motion in the content of a page, set up from the layout after every page change (one module, so
 * no page's own code imports GSAP or shares a module with the layout; DECISIONS.md, 2026-11-28).
 * It finds its targets by what the markup already says:
 *
 * - a section title (`.title-2`, an h2 in a Markdown body): its road marking draws and its lines rise;
 * - `[data-rise]`: the lines of a text rise from behind a mask;
 * - `.reveal`: a block comes up, neighbours one after the other (replaces the CSS reveal of app.css);
 * - `[data-pop]`: a small thing pops up;
 * - `[data-draw]`: a line draws with the scroll (the element's CSS reads `--drawn`, 0 to 1);
 * - `[data-magnet]`: a button leans toward the pointer;
 * - `.road`: the journey on Over mij;
 * - `[data-dash]`: the car radio and the glovebox of "Onderweg" (dash.ts).
 *
 * Text never fades (contrast, DECISIONS.md 2026-11-22): it is masked or moved. When GSAP arrives
 * `late` (the page was already on screen), what is in view is left as it stands.
 */
export function pageMotion(kit: Motion, root: HTMLElement, late: boolean): () => void {
	const { gsap, ScrollTrigger, SplitText } = kit;
	const cleanups: (() => void)[] = [];
	const all = (selector: string, scope: ParentNode = root) => [...scope.querySelectorAll<HTMLElement>(selector)];
	/** Not yet on screen, or the page has only just appeared: free to start hidden. */
	const fresh = (element: Element) => !late || element.getBoundingClientRect().top > innerHeight * 0.9;
	/** Clamped, like every start below: what stands at the very end of a page still comes in when the page ends. */
	const enter = (trigger: Element) => ({ trigger, start: 'clamp(top 90%)', once: true });

	/** The lines of `targets` rise from behind a mask when `trigger` comes into view. The split is undone afterwards. */
	const rise = (targets: HTMLElement | HTMLElement[], trigger: Element, delay = 0) => {
		const split = SplitText.create(targets, { type: 'lines', mask: 'lines', aria: 'none' });
		gsap.from(split.lines, {
			yPercent: 115,
			duration: 0.9,
			ease: 'expo.out',
			stagger: 0.07,
			delay,
			scrollTrigger: enter(trigger),
			onComplete: () => split.revert()
		});
	};

	for (const title of all('.title-2, .story h2, .md h2').filter(fresh)) {
		gsap.fromTo(title, { '--mark': 0 }, { '--mark': 1, duration: 0.9, ease: 'expo.out', scrollTrigger: enter(title) });
		rise(title, title, 0.05);
	}

	for (const text of all('[data-rise]').filter(fresh)) rise(text, text);

	// Blocks: the CSS reveal steps aside for these, and comes back when this is undone.
	const blocks = all('.reveal').filter(fresh);
	for (const block of blocks) block.classList.remove('reveal');
	cleanups.push(() => blocks.forEach((block) => block.classList.add('reveal')));
	gsap.set(blocks, { y: 48 });
	ScrollTrigger.batch(blocks, {
		start: 'clamp(top 94%)',
		once: true,
		onEnter: (batch) => gsap.to(batch, { y: 0, duration: 1, ease: 'expo.out', stagger: 0.09, overwrite: true, clearProps: 'transform' })
	});

	const pops = all('[data-pop]').filter(fresh);
	gsap.set(pops, { scale: 0 });
	ScrollTrigger.batch(pops, {
		start: 'clamp(top 90%)',
		once: true,
		onEnter: (batch) => gsap.to(batch, { scale: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.14, overwrite: true, clearProps: 'transform' })
	});

	// A line that runs down the page draws with the scroll (clamped: near the end of a page the
	// scroll stops before the line has passed). One that runs across draws once, when it comes in.
	for (const line of all('[data-draw]').filter(fresh)) {
		const down = line.offsetHeight > line.offsetWidth;
		gsap.fromTo(
			line,
			{ '--drawn': 0 },
			down
				? { '--drawn': 1, ease: 'none', scrollTrigger: { trigger: line, start: 'clamp(top 85%)', end: 'clamp(bottom 55%)', scrub: 0.4 } }
				: { '--drawn': 1, duration: 1.4, ease: 'power2.inOut', scrollTrigger: enter(line) }
		);
	}

	if (matchMedia('(pointer: fine)').matches) {
		for (const button of all('[data-magnet]')) {
			const x = gsap.quickTo(button, 'x', { duration: 0.45, ease: 'power3.out' });
			const y = gsap.quickTo(button, 'y', { duration: 0.45, ease: 'power3.out' });
			const move = (event: PointerEvent) => {
				const box = button.getBoundingClientRect();
				x((event.clientX - box.left - box.width / 2) * 0.22);
				y((event.clientY - box.top - box.height / 2) * 0.3);
			};
			const leave = () => (x(0), y(0));
			button.addEventListener('pointermove', move);
			button.addEventListener('pointerleave', leave);
			cleanups.push(() => (button.removeEventListener('pointermove', move), button.removeEventListener('pointerleave', leave)));
		}
	}

	const road = root.querySelector<HTMLElement>('.road');
	if (road) {
		// The light sticks at mid-screen (AboutSections.svelte), so the driven road ends there too.
		gsap.fromTo(
			all('.driven', road),
			{ scaleY: 0 },
			{ scaleY: 1, ease: 'none', scrollTrigger: { trigger: road, start: 'top 50%', end: 'bottom 50%', scrub: 0.3 } }
		);
		for (const stop of all('.stop', road)) {
			const ring = stop.querySelector('.ring');
			ScrollTrigger.create({
				trigger: stop,
				start: 'top 50%',
				end: 'max',
				onToggle: ({ isActive, progress }) => {
					const passed = isActive || progress === 1;
					stop.classList.toggle('passed', passed);
					if (passed) gsap.fromTo(ring, { scale: 0.4 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
				}
			});
			cleanups.push(() => stop.classList.remove('passed'));
			if (!fresh(stop)) continue;
			gsap.from(stop.querySelector('.plate'), { scale: 0, transformOrigin: '0 50%', duration: 0.6, ease: 'back.out(1.6)', scrollTrigger: enter(stop) });
			rise(all('.rise', stop), stop, 0.1);
		}
	}

	// The car radio of "Onderweg": its motion is a file of its own, fetched only where there is one.
	if (root.querySelector('[data-dash]')) {
		let stop: (() => void) | undefined;
		let dead = false;
		void import('./dash.ts').then(({ dashMotion }) => {
			if (!dead) stop = dashMotion(kit, root, late);
		});
		cleanups.push(() => ((dead = true), stop?.()));
	}

	return () => cleanups.forEach((cleanup) => cleanup());
}
