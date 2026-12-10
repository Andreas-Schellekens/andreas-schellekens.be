import { caseHref, stopFromPath, type Locale, type StopId } from '#lib/stops.ts';

/**
 * The scene answers a click or a tap: the car and each stop's landmark react (DECISIONS.md,
 * 2026-12-03). An extra beside the page, never the only way to anything (CLAUDE.md, hard UX rule
 * 9): the stage stays `aria-hidden`, nothing in it takes focus, and what a click leads to is also
 * a normal link on the page.
 *
 * Rules it keeps:
 * - Only while the car is parked. Nothing new moves in the stage during a drive, so a drive that
 *   starts ends every reaction at once.
 * - Only `transform` and `opacity`, with the Web Animations API, on the element itself: never a
 *   property on an ancestor of the stage (PERF.md, 2026-11-24). At rest the stage's own loop is
 *   stopped, so nothing else writes these elements; the car's body is animated on top of its
 *   resting transform (`composite: 'add'`).
 * - Nothing is stored and nothing is fetched (the privacy page stays true).
 */
export interface PlayContext {
	locale: Locale;
	/** Short lines for the speech bubble at Over mij (content/<locale>/about.md, `asides`). */
	asides: readonly string[];
}

/** Where the building stands inside its landmark image (the rest is forecourt and air), as fractions of its width. */
const HOTSPOT: Partial<Record<StopId, [from: number, to: number]>> = { about: [0.14, 0.9], projects: [0.42, 0.86], contact: [0.2, 0.7] };
/** Where the speech bubble points to at Over mij: above the office, where the silhouette sits. */
const OFFICE = { x: 0.77, y: 0.4 };
/**
 * The car inside the box of its pose, as fractions of that box (the sprite is wider than the car,
 * read from the exported images): where the body stands, and its headlamp, which flashes.
 */
const BODY: Record<string, { box: [x0: number, x1: number, y0: number, y1: number]; lamp: { x: number; y: number } }> = {
	R: { box: [0.27, 0.72, 0.06, 0.83], lamp: { x: 0.688, y: 0.53 } },
	L: { box: [0.29, 0.7, 0.06, 0.72], lamp: { x: 0.317, y: 0.456 } }
};
const TOOT: Record<Locale, string> = { nl: 'Tuut', en: 'Toot' };

type Target = { kind: 'car'; el: HTMLElement; pose: string } | { kind: 'landmark' | 'sign'; el: HTMLElement };

const stageEl = () => document.querySelector<HTMLElement>('[data-stage]');
const parked = () => window.__stage !== undefined && !window.__stage.running;
const shown = (el: Element) => Number(getComputedStyle(el).opacity) > 0.5;
const inside = (rect: DOMRect, x: number, y: number, x0 = 0, x1 = 1, y0 = 0, y1 = 1) =>
	x >= rect.left + rect.width * x0 && x <= rect.left + rect.width * x1 && y >= rect.top + rect.height * y0 && y <= rect.top + rect.height * y1;

/** The pose of the car that is in the picture now. */
function carPose(stage: HTMLElement): { el: HTMLElement; pose: string } | undefined {
	for (const group of stage.querySelectorAll<HTMLElement>('[data-car]')) {
		if (!shown(group)) continue;
		for (const el of group.querySelectorAll<HTMLElement>('[data-pose]')) if (shown(el)) return { el, pose: el.dataset.pose! };
	}
}

/** What stands under this point of the screen: the car first, it is in front. */
function targetAt(stage: HTMLElement, x: number, y: number): Target | undefined {
	const car = carPose(stage);
	if (car && inside(car.el.getBoundingClientRect(), x, y, ...(BODY[car.pose]?.box ?? []))) return { kind: 'car', ...car };
	const stop = stopFromPath(location.pathname);
	const hotspot = stop && HOTSPOT[stop];
	for (const el of stage.querySelectorAll<HTMLElement>('[data-landmark]')) {
		if (hotspot && inside(el.getBoundingClientRect(), x, y, ...hotspot)) return { kind: 'landmark', el };
	}
	for (const el of stage.querySelectorAll<HTMLElement>('.sign')) if (inside(el.getBoundingClientRect(), x, y)) return { kind: 'sign', el };
}

export function playScene(context: () => PlayContext): () => void {
	/** Everything a reaction started, so a drive can end it all at once. */
	const running = new Set<Animation>();
	const extras = new Set<HTMLElement>();
	let watching = 0;
	let aside = 0;
	let hinted = false;

	const stopAll = () => {
		for (const animation of running) animation.cancel();
		for (const el of extras) el.remove();
		running.clear();
		extras.clear();
	};

	/** While anything plays, look every frame whether a drive has started. */
	const watch = () => {
		cancelAnimationFrame(watching);
		const look = () => {
			if (!parked()) return stopAll();
			if (running.size > 0) watching = requestAnimationFrame(look);
		};
		watching = requestAnimationFrame(look);
	};

	const animate = (el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation => {
		const animation = el.animate(keyframes, options);
		running.add(animation);
		const done = () => running.delete(animation);
		animation.finished.then(done, done);
		watch();
		return animation;
	};

	/** An element of the reaction's own, placed in the stage in px from its corner, removed with the reaction. */
	const extra = (parent: HTMLElement, css: string): HTMLElement => {
		const el = document.createElement('div');
		el.style.cssText = `position:absolute;pointer-events:none;${css}`;
		parent.append(el);
		extras.add(el);
		return el;
	};

	/** A small speech bubble whose tail points at (x, y) on the screen. It pops in; it does not fade while it is read. */
	const bubble = (stage: HTMLElement, text: string, x: number, y: number, hold: number) => {
		const box = stage.getBoundingClientRect();
		const el = extra(
			stage,
			`top:${Math.max(y - box.top, 48)}px;translate:-50% -100%;width:max-content;max-width:min(calc(var(--spacing)*64),${box.width - 24}px);padding:calc(var(--spacing)*1.6) calc(var(--spacing)*2.8);` +
				'border:calc(var(--hairline)*1.5) solid var(--color-night);border-radius:calc(var(--spacing)*2.8);background:var(--color-note);color:var(--color-night);' +
				'font:600 var(--text-sm)/1.3 var(--font-sans);text-align:center;transform-origin:50% 100%;z-index:1'
		);
		el.textContent = text;
		// Kept inside the stage, which clips what leaves it.
		const half = el.offsetWidth / 2 + 12;
		el.style.left = `${Math.min(Math.max(x - box.left, half), box.width - half)}px`;
		const total = 260 + hold + 140;
		const animation = animate(
			el,
			[
				{ transform: 'scale(0.6)', opacity: 0 },
				{ transform: 'scale(1)', opacity: 1, offset: 260 / total, easing: 'linear' },
				{ transform: 'scale(1)', opacity: 1, offset: (260 + hold) / total },
				{ transform: 'scale(0.96)', opacity: 0 }
			],
			{ duration: total, easing: 'cubic-bezier(0.2, 1.4, 0.4, 1)' }
		);
		const gone = () => {
			el.remove();
			extras.delete(el);
		};
		animation.finished.then(gone, gone);
	};

	/** The car dips on its springs and flashes its lamps. With `toot`, it also says so. */
	const car = (stage: HTMLElement, target: { el: HTMLElement; pose: string }, toot: boolean) => {
		const body = target.el.querySelector<HTMLElement>('.body');
		if (body) {
			animate(
				body,
				[{ transform: 'translateY(0)' }, { transform: 'translateY(2.4%)', offset: 0.22 }, { transform: 'translateY(-0.9%)', offset: 0.55 }, { transform: 'translateY(0)' }],
				{ duration: 560, easing: 'ease-out', composite: 'add' }
			);
		}
		const { box, lamp } = BODY[target.pose] ?? {};
		if (lamp) {
			const glow = extra(
				target.el,
				`left:${lamp.x * 100}%;top:${lamp.y * 100}%;width:9%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;opacity:0;` +
					'background:radial-gradient(closest-side,oklch(98% 0.04 90),oklch(88% 0.1 80 / 0.5) 40%,transparent)'
			);
			const flash = animate(glow, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.1, offset: 0.4 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 560 });
			const gone = () => {
				glow.remove();
				extras.delete(glow);
			};
			flash.finished.then(gone, gone);
		}
		if (toot && box) {
			// Above the roof.
			const rect = target.el.getBoundingClientRect();
			bubble(stage, TOOT[context().locale], rect.left + (rect.width * (box[0] + box[1])) / 2, rect.top + rect.height * box[2] - 4, 700);
		}
	};

	const react = (stage: HTMLElement, target: Target) => {
		const { locale, asides } = context();
		if (target.kind === 'car') return car(stage, target, true);
		if (target.kind === 'sign') {
			target.el.style.transformOrigin = '50% 100%';
			animate(target.el, [{ rotate: '0deg' }, { rotate: '5deg', offset: 0.2 }, { rotate: '-3.5deg', offset: 0.5 }, { rotate: '1.5deg', offset: 0.75 }, { rotate: '0deg' }], { duration: 900, easing: 'ease-out' });
			return;
		}
		const stop = stopFromPath(location.pathname);
		target.el.style.transformOrigin = '50% 100%';
		if (stop === 'contact') {
			// The phone box rings, without a sound; the links to reach Andreas are further down the page.
			const shake = [0, -1.4, 1.4, -1.1, 1.1, 0, 0, -1.4, 1.4, -1.1, 1.1, 0].map((deg) => ({ rotate: `${deg}deg` }));
			animate(target.el, shake, { duration: 900 });
			document.querySelector('main a[href^="mailto:"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}
		animate(target.el, [{ scale: '1' }, { scale: '1.015', offset: 0.3 }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
		if (stop === 'projects') {
			// The station carries Topobinder's name: it leads to that case, at once (the page never
			// waits), by the page's own link to it (so nothing here pulls in the router).
			document.querySelector<HTMLAnchorElement>(`main a[href="${caseHref(locale, 'topobinder')}"]`)?.click();
		} else if (stop === 'about' && asides.length > 0) {
			const rect = target.el.getBoundingClientRect();
			const text = asides[aside++ % asides.length];
			bubble(stage, text, rect.left + rect.width * OFFICE.x, rect.top + rect.height * OFFICE.y, 1400 + text.length * 35);
		}
	};

	const onClick = (event: MouseEvent) => {
		const stage = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-stage]') : null;
		if (!stage || !parked()) return;
		const target = targetAt(stage, event.clientX, event.clientY);
		if (!target) return;
		hinted = true;
		react(stage, target);
	};

	/** The pointer shows what answers a click. On the stage itself, and only when it changes. */
	let frame = 0;
	const onMove = (event: PointerEvent) => {
		if (event.pointerType !== 'mouse') return;
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const stage = stageEl();
			if (!stage) return;
			const over = event.target instanceof Element && stage.contains(event.target);
			const cursor = over && parked() && targetAt(stage, event.clientX, event.clientY) ? 'pointer' : '';
			if (stage.style.cursor !== cursor) stage.style.cursor = cursor;
		});
	};

	/** Once per visit, a moment after the page stands: the car dips and flashes, to say it can be clicked. */
	const hint = setTimeout(() => {
		const stage = stageEl();
		if (hinted || !stage || !parked() || stage.getBoundingClientRect().bottom < 120) return;
		hinted = true;
		const target = carPose(stage);
		if (target) car(stage, target, false);
	}, 2600);

	document.addEventListener('click', onClick);
	document.addEventListener('pointermove', onMove, { passive: true });

	return () => {
		clearTimeout(hint);
		cancelAnimationFrame(frame);
		cancelAnimationFrame(watching);
		document.removeEventListener('click', onClick);
		document.removeEventListener('pointermove', onMove);
		stopAll();
		const stage = stageEl();
		if (stage) stage.style.cursor = '';
	};
}

/** The horn key: a click on the parked car, when one is in view. */
export function toot(): void {
	const stage = stageEl();
	if (!stage || !parked() || stage.getBoundingClientRect().bottom < 120) return;
	const rect = carPose(stage)?.el.getBoundingClientRect();
	if (rect) stage.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }));
}
