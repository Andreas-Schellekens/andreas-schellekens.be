import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { car } from '../src/lib/stage/art/home';
import { PRESETS } from '../src/lib/stage/drive';

const STOPS = [
	{ path: '/nl', heading: 'Andreas Schellekens', nav: 'Home', id: 'home' },
	{ path: '/nl/over-mij', heading: 'Over mij', nav: 'Over mij', id: 'about' },
	{ path: '/nl/projecten', heading: 'Projecten', nav: 'Projecten', id: 'projects' },
	{ path: '/nl/contact', heading: 'Contact', nav: 'Contact', id: 'contact' }
];

/** Stops with a landmark in place of a road sign: every stop but Home. */
const LANDMARKS = ['about', 'projects', 'contact'];

const heading = (page: Page) => page.locator('main h1');
const nav = (page: Page) => page.getByRole('navigation', { name: 'Hoofdnavigatie' });

async function hydrated(page: Page) {
	await page.waitForFunction(() => window.__stage !== undefined);
}

async function stageState(page: Page) {
	return page.evaluate(() => ({ frames: window.__stage!.frames, running: window.__stage!.running, ...window.__stage!.state }));
}

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	for (const stop of STOPS) {
		test(`${stop.path} renders heading, nav and a parked stage`, async ({ page }) => {
			await page.goto(stop.path);
			await expect(heading(page)).toHaveText(stop.heading);
			await expect(nav(page).getByRole('link')).toHaveCount(4);
			await expect(nav(page).getByRole('link', { name: stop.nav })).toHaveAttribute('aria-current', 'page');
			await expect(page.locator('[data-stage]')).toBeVisible();
			// Each stop has its scenery: a place-name sign at Home, elsewhere a landmark (the buildings at
			// Over mij, the Topobinder station at Projecten, the phone box at Contact), part of the poster.
			if (LANDMARKS.includes(stop.id)) await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
			else await expect(page.locator('[data-stage] .sign', { hasText: stop.nav })).toBeVisible();
			// Without JS the stage is the Tier 0 poster; the layers, the car sprites and the U-turn frames
			// only work with JS and are not in the prerendered page.
			await expect(page.locator('[data-stage] .poster img').first()).toBeVisible();
			await expect(page.locator('[data-stage] .row, [data-stage] [data-pose], [data-stage] .frame')).toHaveCount(0);
			await expect(page.getByRole('button', { name: 'Beweging' })).toBeHidden();
		});
	}

	test('nav links are real links', async ({ page }) => {
		await page.goto('/nl');
		await nav(page).getByRole('link', { name: 'Projecten' }).click();
		await expect(page).toHaveURL('/nl/projecten');
		await expect(heading(page)).toHaveText('Projecten');
	});

	test('the root sends visitors to /nl', async ({ page }) => {
		await page.goto('/');
		await expect(page).toHaveURL('/nl');
	});
});

test.describe('English', () => {
	const EN_STOPS = [
		{ path: '/en', heading: 'Andreas Schellekens', nav: 'Home', nl: '/nl' },
		{ path: '/en/about', heading: 'About', nav: 'About', nl: '/nl/over-mij' },
		{ path: '/en/projects', heading: 'Projects', nav: 'Projects', nl: '/nl/projecten' },
		{ path: '/en/contact', heading: 'Contact', nav: 'Contact', nl: '/nl/contact' }
	];
	const enNav = (page: Page) => page.getByRole('navigation', { name: 'Main navigation' });

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		for (const stop of EN_STOPS) {
			test(`${stop.path} is prerendered in English, with its Dutch alternate`, async ({ page }) => {
				await page.goto(stop.path);
				await expect(page.locator('html')).toHaveAttribute('lang', 'en');
				await expect(heading(page)).toHaveText(stop.heading);
				await expect(enNav(page).getByRole('link', { name: stop.nav })).toHaveAttribute('aria-current', 'page');
				if (stop.path !== '/en') await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
				else await expect(page.locator('[data-stage] .sign', { hasText: stop.nav })).toBeVisible();
				const alternate = (lang: string) => page.locator(`link[rel="alternate"][hreflang="${lang}"]`);
				await expect(alternate('en')).toHaveAttribute('href', `https://andreas-schellekens.be${stop.path}`);
				await expect(alternate('nl')).toHaveAttribute('href', `https://andreas-schellekens.be${stop.nl}`);
				await expect(alternate('x-default')).toHaveAttribute('href', `https://andreas-schellekens.be${stop.nl}`);
				await expect(page.getByRole('link', { name: 'NL · Nederlands' })).toHaveAttribute('href', stop.nl);
			});
		}
	});

	test('the Dutch pages say they are Dutch', async ({ page }) => {
		await page.goto('/nl/over-mij');
		await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
		await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://andreas-schellekens.be/en/about');
	});

	test('switching language keeps the stop and the stage, and changes every word', async ({ page }) => {
		await page.goto('/nl/over-mij');
		await hydrated(page);
		await page.evaluate(() => ((document.querySelector('[data-stage]') as HTMLElement).dataset.marker = 'same'));

		await page.getByRole('link', { name: 'EN · English' }).click();
		await expect(page).toHaveURL('/en/about');
		await expect(heading(page)).toHaveText('About');
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
		await expect(enNav(page)).toBeVisible();
		await expect(page.getByRole('button', { name: 'Motion' })).toBeVisible();
		await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
		await expect(page.locator('[data-stage]')).toHaveAttribute('data-marker', 'same');
		const state = await stageState(page);
		expect(state.running).toBe(false);
		expect(state.targetStop).toBe('about');

		await page.getByRole('link', { name: 'NL · Nederlands' }).click();
		await expect(heading(page)).toHaveText('Over mij');
		await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
	});
});

test.describe('search and sharing', () => {
	const SITE = 'https://andreas-schellekens.be';
	const CASES = ['topobinder', 'schellekens-digital', 'roadtrip', 'modelmonitor'].flatMap((slug) => [`/nl/projecten/${slug}`, `/en/projects/${slug}`]);
	const PAGES = ['/nl', '/nl/over-mij', '/nl/projecten', '/nl/contact', '/en', '/en/about', '/en/projects', '/en/contact', '/nl/privacy', '/en/privacy', ...CASES];

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('every page has its own title and description, a canonical URL and Open Graph', async ({ page }) => {
			// Titles are unique within a language; across languages "Contact" is the same word.
			const titles = new Set<string>();
			const descriptions = new Set<string>();
			for (const path of PAGES) {
				await page.goto(path);
				const title = await page.title();
				const description = await page.locator('meta[name="description"]').getAttribute('content');
				expect(description?.trim()).toBeTruthy();
				titles.add(`${path.slice(1, 3)} ${title}`);
				descriptions.add(description!);
				await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
				await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
				await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', SITE + path);
				await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
				// The picture of a shared link: there, a JPEG, of the size it says.
				const picture = (await page.locator('meta[property="og:image"]').getAttribute('content'))!;
				expect(picture.startsWith(`${SITE}/share/`), picture).toBe(true);
				const file = await page.request.get(picture.replace(SITE, ''));
				expect(file.status(), picture).toBe(200);
				expect(file.headers()['content-type'], picture).toBe('image/jpeg');
				const people = page.locator('script[type="application/ld+json"]');
				if (path === '/nl' || path === '/en') {
					const person = JSON.parse((await people.textContent())!);
					expect(person).toMatchObject({ '@type': 'Person', name: 'Andreas Schellekens', url: SITE + path });
				} else if (CASES.includes(path)) {
					const work = JSON.parse((await people.textContent())!);
					expect(work).toMatchObject({ '@type': 'CreativeWork', url: SITE + path });
					if (path.endsWith('/topobinder')) expect(work).toMatchObject({ name: 'Topobinder', keywords: 'Rust, SvelteKit' });
					expect(work.author).toMatchObject({ '@type': 'Person', name: 'Andreas Schellekens' });
				} else {
					await expect(people).toHaveCount(0);
				}
			}
			expect(titles.size).toBe(PAGES.length);
			expect(descriptions.size).toBe(PAGES.length);
		});
	});

	test('the sitemap lists every page with its alternates, and robots.txt points to it', async ({ request }) => {
		const sitemap = await (await request.get('/sitemap.xml')).text();
		const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
		expect(locs.sort()).toEqual(PAGES.map((path) => SITE + path).sort());
		expect(sitemap.match(/<xhtml:link rel="alternate"/g)).toHaveLength(PAGES.length * 3);
		const robots = await (await request.get('/robots.txt')).text();
		expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
	});

	test('the head follows client-side navigation', async ({ page }) => {
		await page.goto('/nl');
		await hydrated(page);
		await nav(page).getByRole('link', { name: 'Over mij' }).click();
		await expect(heading(page)).toHaveText('Over mij');
		await expect(page).toHaveTitle('Over mij · Andreas Schellekens');
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/nl/over-mij`);
		await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `${SITE}/en/about`);
		await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
	});
});

test.describe('cases', () => {
	const CASE_PAGES = [
		{ path: '/nl/projecten/topobinder', projects: '/nl/projecten', other: '/en/projects/topobinder', lang: 'nl', nav: 'Hoofdnavigatie', otherLink: 'EN · English' },
		{ path: '/en/projects/topobinder', projects: '/en/projects', other: '/nl/projecten/topobinder', lang: 'en', nav: 'Main navigation', otherLink: 'NL · Nederlands' }
	];

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		for (const c of CASE_PAGES) {
			test(`${c.path} renders its heading, the facts above the rest, and the stage parked at Projecten`, async ({ page }) => {
				await page.goto(c.path);
				await expect(page.locator('html')).toHaveAttribute('lang', c.lang);
				await expect(heading(page)).toHaveText('Topobinder');
				await expect(page.locator('main h1')).toHaveCount(1);
				await expect(page.locator('main dl dd li')).toHaveText(['Rust', 'SvelteKit']);
				await expect(page.getByRole('navigation', { name: c.nav }).locator('[aria-current="page"]')).toHaveAttribute('href', c.projects);
				await expect(page.getByRole('link', { name: c.otherLink })).toHaveAttribute('href', c.other);
				// The station stands at Projecten in place of a road sign.
				await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
			});

			test(`${c.projects} shows the case on the screen with role and tech, and not again in the list`, async ({ page }) => {
				await page.goto(c.projects);
				const screen = page.locator('.showcase');
				const info = screen.locator('.info', { hasText: 'Topobinder' });
				await expect(info).toBeVisible();
				await expect(info.getByRole('link', { name: 'Topobinder' })).toHaveAttribute('href', c.path);
				await expect(info).toContainText('Rust');
				// The second tab shows the second project, without script.
				await screen.locator('label').nth(1).click();
				await expect(info).toBeHidden();
				await expect(screen.locator('.info:visible h3')).toHaveText('Schellekens Digital');
				await expect(page.locator('main article', { hasText: 'Topobinder' })).toHaveCount(0);
			});
		}
	});

	test('from Projecten to a case the car does not drive, and the language switch keeps the case', async ({ page }) => {
		await page.goto('/nl/projecten');
		await hydrated(page);
		await page.evaluate(() => ((document.querySelector('[data-stage]') as HTMLElement).dataset.marker = 'same'));

		await page.getByRole('link', { name: 'Topobinder' }).first().click();
		await expect(page).toHaveURL('/nl/projecten/topobinder');
		await expect(heading(page)).toHaveText('Topobinder');
		await expect(heading(page)).toBeFocused();
		let state = await stageState(page);
		expect(state.running).toBe(false);
		expect(state.targetStop).toBe('projects');

		await page.getByRole('link', { name: 'EN · English' }).click();
		await expect(page).toHaveURL('/en/projects/topobinder');
		await expect(heading(page)).toHaveText('Topobinder');
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
		await expect(page.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/en/projects');
		state = await stageState(page);
		expect(state.running).toBe(false);
		expect(state.targetStop).toBe('projects');

		await page.getByRole('link', { name: 'All projects' }).click();
		await expect(page).toHaveURL('/en/projects');
		state = await stageState(page);
		expect(state.running).toBe(false);
		expect(state.targetStop).toBe('projects');
		await expect(page.locator('[data-stage]')).toHaveAttribute('data-marker', 'same');
	});

	test('landing directly on a case shows the car parked at Projecten, with no animation', async ({ page }) => {
		await page.goto('/nl/projecten/topobinder');
		await hydrated(page);
		await page.waitForTimeout(800);
		const state = await stageState(page);
		expect(state.frames).toBe(0);
		expect(state.running).toBe(false);
		expect(state.targetStop).toBe('projects');
		expect(state.s).toBe(state.placements.find((p) => p.stop === 'projects')!.s);
	});

	test('a case page has no horizontal overflow on a phone', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto('/nl/projecten/topobinder');
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	});
});

test.describe('Tier 0 poster', () => {
	const LAYER_FILE = /\/stage\/\w+\/(?!poster-)/;

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('the poster is the whole stage, and no layer image is fetched', async ({ page }) => {
			const fetched: string[] = [];
			page.on('request', (request) => fetched.push(request.url()));
			await page.goto('/nl/over-mij');
			await page.waitForLoadState('load');
			const posters = page.locator('[data-stage] .poster img');
			await expect(posters).toHaveCount(2);
			for (const img of await posters.all()) {
				await expect(img).toBeVisible();
				expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(1);
			}
			expect(fetched.filter((url) => LAYER_FILE.test(url))).toEqual([]);
			await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
		});
	});

	test('the poster is the first paint and the LCP element, and makes way for the layers unseen', async ({ page }) => {
		const sharp = (await import('sharp')).default;
		await page.setViewportSize({ width: 390, height: 844 });
		let release = () => {};
		const gate = new Promise<void>((resolve) => (release = resolve));
		await page.route(LAYER_FILE, async (route) => {
			await gate;
			await route.continue();
		});
		await page.goto('/nl/over-mij', { waitUntil: 'commit' });
		await page.waitForFunction(() =>
			[...document.querySelectorAll<HTMLImageElement>('.poster img')].every((img) => img.complete && img.naturalWidth > 1)
		);
		await hydrated(page);
		const stage = page.locator('[data-stage]');
		const withPoster = await stage.screenshot();

		release();
		await expect(page.locator('[data-stage] .poster')).toHaveCount(0, { timeout: 15_000 });
		await page.waitForTimeout(200);
		const withLayers = await stage.screenshot();

		// The parked car is the near-lane pose; the far-lane one stays hidden.
		await expect(page.locator('[data-pose="R"]')).toHaveCSS('opacity', '1');
		await expect(page.locator('[data-pose="L"]')).toHaveCSS('opacity', '0');

		const lcp = await page.evaluate(
			() =>
				new Promise<string>((resolve) =>
					// The element itself is gone by now (removed with the poster); its image URL tells.
					new PerformanceObserver((list) => resolve((list.getEntries().at(-1) as PerformanceEntry & { url: string }).url)).observe({
						type: 'largest-contentful-paint',
						buffered: true
					})
				)
		);
		expect(lcp).toMatch(/\/stage\/about\/poster-(back|front)-phone_1x\.[0-9a-f]+\.avif$/);

		// Same frame: the difference is compression and resampling, no shift (measured: mean 4.3, p99 26 of 255).
		const a = await sharp(withPoster).raw().toBuffer({ resolveWithObject: true });
		const b = await sharp(withLayers).raw().toBuffer();
		const diffs: number[] = [];
		for (let i = 0; i < b.length; i += a.info.channels) {
			diffs.push(Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b[i + k]))));
		}
		diffs.sort((x, y) => x - y);
		expect(diffs.reduce((sum, d) => sum + d, 0) / diffs.length).toBeLessThan(7);
		expect(diffs[Math.floor(0.99 * diffs.length)]).toBeLessThan(45);
	});
});

test.describe('route map', () => {
	/** Centre x of the route marker and of each stop's dot in the header, in px. */
	const positions = (page: Page) =>
		page.evaluate(() => {
			const nav = document.querySelector('header nav')!;
			const centre = (el: Element) => {
				const r = el.getBoundingClientRect();
				return r.left + r.width / 2;
			};
			return {
				marker: centre(nav.querySelector('[data-route-marker]')!),
				dots: [...nav.querySelectorAll('[data-route-dot]')].map(centre)
			};
		});

	test('the marker follows the car along the route and stops on the new stop', async ({ page }) => {
		await page.goto('/nl');
		await hydrated(page);
		const start = await positions(page);
		expect(Math.abs(start.marker - start.dots[0])).toBeLessThan(1);

		await nav(page).getByRole('link', { name: 'Contact' }).click();
		await page.waitForFunction(() => window.__stage!.running);
		const xs: number[] = [];
		await expect(async () => {
			xs.push((await positions(page)).marker);
			expect((await stageState(page)).running).toBe(false);
		}).toPass({ intervals: [50], timeout: 10_000 });

		const end = await positions(page);
		expect(Math.abs(end.marker - end.dots[3])).toBeLessThan(1);
		// It travelled: somewhere between the stops on the way, never backwards.
		expect(xs.some((x) => x > end.dots[1] && x < end.dots[3] - 1)).toBe(true);
		for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] - 0.5);
	});

	test.describe('reduced motion', () => {
		test.use({ reducedMotion: 'reduce' });

		test('the marker moves to the new stop at once', async ({ page }) => {
			await page.goto('/nl');
			await hydrated(page);
			await nav(page).getByRole('link', { name: 'Projecten' }).click();
			await expect(heading(page)).toHaveText('Projecten');
			const now = await positions(page);
			expect(Math.abs(now.marker - now.dots[2])).toBeLessThan(1);
		});
	});
});

test('the stage survives client-side navigation', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	await page.evaluate(() => ((document.querySelector('[data-stage]') as HTMLElement).dataset.marker = 'same'));

	await nav(page).getByRole('link', { name: 'Over mij' }).click();
	await expect(heading(page)).toHaveText('Over mij');
	await nav(page).getByRole('link', { name: 'Contact' }).click();
	await expect(heading(page)).toHaveText('Contact');

	await expect(page.locator('[data-stage]')).toHaveAttribute('data-marker', 'same');
});

test('content changes at once while the car is still driving', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	// The code and the data of the other stops are fetched just after the first paint
	// (+layout.svelte): a visitor cannot click sooner than that, so the test does not either.
	await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
	await page.waitForLoadState('networkidle');
	const result = await page.evaluate(
		() =>
			new Promise<{ ms: number; driving: boolean }>((resolve) => {
				const h1 = () => document.querySelector('main h1')?.textContent;
				const before = h1();
				const start = performance.now();
				new MutationObserver((_, observer) => {
					if (h1() === before) return;
					observer.disconnect();
					resolve({ ms: performance.now() - start, driving: window.__stage!.running });
				}).observe(document.querySelector('main')!, { subtree: true, childList: true, characterData: true });
				document.querySelector<HTMLElement>('a[href="/nl/projecten"]')!.click();
			})
	);
	expect(result.ms).toBeLessThan(100);
	expect(result.driving).toBe(true);
});

test('a second click mid-drive retargets without a jump', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	const samples = await page.evaluate(
		() =>
			new Promise<{ t: number; s: number; v: number }[]>((resolve) => {
				const out: { t: number; s: number; v: number }[] = [];
				const start = performance.now();
				document.querySelector<HTMLElement>('a[href="/nl/over-mij"]')!.click();
				setTimeout(() => document.querySelector<HTMLElement>('a[href="/nl/contact"]')!.click(), 300);
				const frame = (now: number) => {
					const { s, v } = window.__stage!.state;
					out.push({ t: now - start, s, v });
					const done = now - start > 400 && !window.__stage!.running;
					if (done || now - start > 6000) resolve(out);
					else requestAnimationFrame(frame);
				};
				requestAnimationFrame(frame);
			})
	);

	// Preset b limits (top speed, the larger of acceleration and braking). One frame of slack for sampling order:
	// this sampler and the stage's loop share frames but not their order within a frame, so an
	// interval can hold one more step of the drive, as long as the frame before it.
	for (let i = 1; i < samples.length; i++) {
		const previous = i > 1 ? samples[i - 1].t - samples[i - 2].t : 1000 / 60;
		const dt = Math.min(0.1, (samples[i].t - samples[i - 1].t) / 1000) + Math.max(1 / 60, previous / 1000);
		expect(Math.abs(samples[i].s - samples[i - 1].s)).toBeLessThanOrEqual(PRESETS.b.maxSpeed * dt);
		expect(Math.abs(samples[i].v - samples[i - 1].v)).toBeLessThanOrEqual(Math.max(PRESETS.b.maxAccel, PRESETS.b.maxBrake) * dt);
	}
	const state = await stageState(page);
	expect(state.running).toBe(false);
	expect(state.targetStop).toBe('contact');
	await expect(page).toHaveURL('/nl/contact');
	await expect(heading(page)).toHaveText('Contact');
});

test('landing directly on a stop shows the car parked and runs no animation', async ({ page }) => {
	await page.goto('/nl/contact');
	await hydrated(page);
	await page.waitForTimeout(1000);
	const state = await stageState(page);
	expect(state.frames).toBe(0);
	expect(state.s).toBe(0);
	expect(state.targetStop).toBe('contact');

	// The stop's scenery is centred on the car anchor, and the parked car sits on it.
	const anchor = await page.evaluate(() => {
		const stage = document.querySelector<HTMLElement>('[data-stage]')!;
		const box = stage.getBoundingClientRect();
		return box.x + (parseFloat(getComputedStyle(stage).getPropertyValue('--anchor')) / 100) * box.width;
	});
	const car = await page.locator('[data-stage] [data-pose="R"]').boundingBox();
	const sign = await page.locator('[data-stage] .scene').boundingBox();
	expect(car && sign).toBeTruthy();
	expect(Math.abs(sign!.x + sign!.width / 2 - anchor)).toBeLessThan(1);
	expect(car!.x).toBeLessThan(anchor);
	expect(car!.x + car!.width).toBeGreaterThan(anchor);
});

test('the wheels roll with the road and blur at speed', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	const result = await page.evaluate(
		() =>
			new Promise<{ peakBlur: number; angle: number; s: number; blur: number; sharp: number }>((resolve) => {
				const wheel = document.querySelector<HTMLElement>('[data-stage] .spin')!;
				const [sharp, blur] = wheel.children as unknown as HTMLElement[];
				let peakBlur = 0;
				let started = false;
				document.querySelector<HTMLElement>('a[href="/nl/over-mij"]')!.click();
				const frame = () => {
					peakBlur = Math.max(peakBlur, Number(blur.style.opacity || 0));
					started ||= window.__stage!.running;
					if (!started || window.__stage!.running) return requestAnimationFrame(frame);
					const m = new DOMMatrix(getComputedStyle(wheel).transform);
					resolve({
						peakBlur,
						angle: Math.atan2(m.b, m.a),
						s: window.__stage!.state.s,
						blur: Number(blur.style.opacity),
						sharp: Number(sharp.style.opacity)
					});
				};
				requestAnimationFrame(frame);
			})
	);
	// Rolling without slip: the wheel has turned by distance over radius.
	const radius = car.poses.R.wheel.radius;
	const expected = Math.atan2(Math.sin(result.s / radius), Math.cos(result.s / radius));
	expect(Math.abs(Math.atan2(Math.sin(result.angle - expected), Math.cos(result.angle - expected)))).toBeLessThan(0.01);
	expect(result.peakBlur).toBeGreaterThan(0.95);
	expect(result.blur).toBe(0);
	expect(result.sharp).toBe(1);
});

test('driving back makes a rendered U-turn, then shows the far-lane pose', async ({ page }) => {
	await page.goto('/nl/contact');
	await hydrated(page);
	// The turn frames mount in slices and load after the page; the test is about showing them, so
	// wait until the last slice is in (the images of an earlier slice alone are not enough).
	await page.waitForFunction(() => {
		const images = [...document.querySelectorAll<HTMLImageElement>('[data-stage] .frame img')];
		return window.__stage?.turnReady && images.every((i) => i.complete && i.naturalWidth > 1);
	});
	const result = await page.evaluate(
		() =>
			new Promise<{ turnFrames: number; posesDuringTurn: number; facing: number; r: number; l: number; framesAfter: number }>(
				(resolve) => {
					const stage = document.querySelector('[data-stage]')!;
					const r = stage.querySelector<HTMLElement>('[data-pose="R"]')!;
					const l = stage.querySelector<HTMLElement>('[data-pose="L"]')!;
					const frames = [...stage.querySelectorAll<HTMLElement>('.frame')];
					const opacity = (el: HTMLElement) => Number(el.style.opacity || getComputedStyle(el).opacity);
					const shownFrames = () => frames.filter((f) => opacity(f) > 0).length;
					let turnFrames = 0;
					let posesDuringTurn = 0;
					let started = false;
					document.querySelector<HTMLElement>('a[href="/nl/over-mij"]')!.click();
					const tick = () => {
						started ||= window.__stage!.running;
						if (window.__stage!.state.turning) {
							turnFrames += shownFrames() > 0 ? 1 : 0;
							posesDuringTurn += opacity(r) + opacity(l);
						}
						if (!started || window.__stage!.running) return requestAnimationFrame(tick);
						resolve({
							turnFrames,
							posesDuringTurn,
							facing: window.__stage!.state.facing,
							r: opacity(r),
							l: opacity(l),
							framesAfter: shownFrames()
						});
					};
					requestAnimationFrame(tick);
				}
			)
	);
	expect(result.turnFrames).toBeGreaterThan(10);
	expect(result.posesDuringTurn).toBe(0);
	expect(result.facing).toBe(-1);
	expect(result.l).toBe(1);
	expect(result.r).toBe(0);
	expect(result.framesAfter).toBe(0);
});

test('a car that drives back to Home turns round on arrival and stands facing the route', async ({ page }) => {
	await page.goto('/nl/over-mij');
	await hydrated(page);
	const result = await page.evaluate(
		() =>
			new Promise<{ facing: number; turns: number; r: number; l: number }>((resolve) => {
				const stage = document.querySelector('[data-stage]')!;
				const opacity = (el: HTMLElement) => Number(el.style.opacity || getComputedStyle(el).opacity);
				let started = false;
				let turns = 0;
				let turning = false;
				document.querySelector<HTMLElement>('a[href="/nl"]')!.click();
				const tick = () => {
					started ||= window.__stage!.running;
					if (window.__stage!.state.turning && !turning) turns++;
					turning = window.__stage!.state.turning;
					if (!started || window.__stage!.running) return requestAnimationFrame(tick);
					resolve({
						facing: window.__stage!.state.facing,
						turns,
						r: opacity(stage.querySelector<HTMLElement>('[data-pose="R"]')!),
						l: opacity(stage.querySelector<HTMLElement>('[data-pose="L"]')!)
					});
				};
				requestAnimationFrame(tick);
			})
	);
	// One U-turn to drive back, one at Home.
	expect(result.turns).toBe(2);
	expect(result.facing).toBe(1);
	expect(result.r).toBe(1);
	expect(result.l).toBe(0);
});

test('the camera moves in while driving and is back at the rendered framing at rest', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	const result = await page.evaluate(
		() =>
			new Promise<{ peak: number; rest: number; layersAtRest: number }>((resolve) => {
				const stage = document.querySelector('[data-stage]')!;
				const car = stage.querySelector<HTMLElement>('.car')!;
				const scale = (el: HTMLElement) => new DOMMatrix(getComputedStyle(el).transform).a;
				let peak = 1;
				let started = false;
				document.querySelector<HTMLElement>('a[href="/nl/over-mij"]')!.click();
				const frame = () => {
					peak = Math.max(peak, scale(car));
					started ||= window.__stage!.running;
					if (!started || window.__stage!.running) return requestAnimationFrame(frame);
					const rows = [...stage.querySelectorAll<HTMLElement>('.row')];
					resolve({ peak, rest: scale(car), layersAtRest: Math.max(...rows.map(scale)) });
				};
				requestAnimationFrame(frame);
			})
	);
	// Default depth variant: 3 m in at speed, so the road layer and the car grow by up to 40 / 37.
	expect(result.peak).toBeGreaterThan(1.05);
	expect(result.peak).toBeLessThan(40 / 37 + 0.001);
	expect(result.rest).toBe(1);
	expect(result.layersAtRest).toBe(1);
});

test('after every drive the front plants are back where the render put them', async ({ page }) => {
	const offset = () =>
		page.evaluate(() => {
			const row = document.querySelector<HTMLElement>('[data-stage] .layer[data-layer="front"] .row:not(.blur)')!;
			return new DOMMatrix(getComputedStyle(row).transform).e;
		});
	const drive = async (...paths: string[]) => {
		for (const [i, path] of paths.entries()) {
			if (i > 0) await page.waitForTimeout(300);
			await page.evaluate((href) => document.querySelector<HTMLElement>(`a[href="${href}"]`)!.click(), path);
		}
		await page.waitForFunction(() => window.__stage!.running);
		await page.waitForFunction(() => !window.__stage!.running, null, { timeout: 15_000 });
	};

	await page.goto('/nl');
	await hydrated(page);
	const rendered = await offset();
	await drive('/nl/projecten');
	expect(Math.abs((await offset()) - rendered)).toBeLessThan(0.5);
	// Back (a U-turn), then ahead again mid-turn: a retarget from a position off the grid.
	await drive('/nl/over-mij', '/nl/contact');
	expect(Math.abs((await offset()) - rendered)).toBeLessThan(0.5);
});

test.describe('art per stop', () => {
	/** Folders under /stage/ that the layer images in the DOM come from (the car is not a layer). */
	const layerFolders = (page: Page) =>
		page.evaluate(() => [
			...new Set(
				[...document.querySelectorAll<HTMLImageElement>('[data-stage] .layer img')].map((img) => img.currentSrc.split('/stage/')[1]?.split('/')[0])
			)
		]);

	test('a drive fades the art of one stop into the next and drops the art it left', async ({ page }) => {
		await page.goto('/nl');
		await hydrated(page);
		await expect(page.locator('[data-stage] .layer')).not.toHaveCount(0);
		expect(await layerFolders(page)).toEqual(['home']);

		await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/projecten"]')!.click());
		// Both sets are in the DOM while the car drives, and at some point both are in the picture.
		const mixed = await page.evaluate(
			() =>
				new Promise<boolean>((resolve) => {
					let seen = false;
					let started = false;
					const frame = () => {
						const { weights } = window.__stage!.art;
						seen ||= weights.home > 0 && weights.projects > 0 && document.querySelectorAll('[data-stage] .stack').length === 4;
						started ||= window.__stage!.running;
						if (!started || window.__stage!.running) return requestAnimationFrame(frame);
						resolve(seen);
					};
					requestAnimationFrame(frame);
				})
		);
		expect(mixed).toBe(true);
		expect(await page.evaluate(() => window.__stage!.art)).toEqual({ shown: 'projects', weights: { home: 0, about: 0, projects: 1, contact: 0 } });
		await expect(page.locator('[data-stage] .stack')).toHaveCount(2);
		expect(await layerFolders(page)).toEqual(['projects']);
	});

	test('pointing at a link gets the art of that stop ready, so the click finds it in place', async ({ page }) => {
		await page.goto('/nl');
		await hydrated(page);
		// Preloading starts once the first view's own images are through: the poster has made way.
		await expect(page.locator('[data-stage] .poster')).toHaveCount(0, { timeout: 15_000 });
		await nav(page).getByRole('link', { name: 'Projecten' }).hover();
		// The second set is in the DOM, loaded, and not in the picture; nothing animates.
		await expect(page.locator('[data-stage] .stack')).toHaveCount(4);
		await page.waitForFunction(() =>
			[...document.querySelectorAll<HTMLImageElement>('[data-stage] .layer img')].every((img) => img.complete && img.naturalWidth > 1)
		);
		expect((await layerFolders(page)).sort()).toEqual(['home', 'projects']);
		expect(await page.evaluate(() => window.__stage!.art)).toEqual({ shown: 'home', weights: { home: 1, about: 0, projects: 0, contact: 0 } });
		expect((await stageState(page)).frames).toBe(0);

		// The drive then fades to that same set (no new elements) and drops the art it left.
		const preloaded = await page.locator('[data-stage] .stack').nth(1).elementHandle();
		await nav(page).getByRole('link', { name: 'Projecten' }).click();
		await page.waitForFunction(() => window.__stage!.art.weights.projects === 1);
		expect(await layerFolders(page)).toEqual(['projects']);
		expect(await preloaded!.evaluate((el) => el.isConnected)).toBe(true);
	});

	test('the car is in the light of its stop: the dusk car at Contact, the morning car after driving away', async ({ page }) => {
		const cars = () =>
			page.evaluate(() =>
				[...document.querySelectorAll<HTMLElement>('[data-stage] [data-car]')].map((el) => [el.dataset.car, Number(getComputedStyle(el).opacity)])
			);
		await page.goto('/nl/contact');
		await hydrated(page);
		await expect(page.locator('[data-stage] .poster')).toHaveCount(0, { timeout: 15_000 });
		expect(await cars()).toEqual([['contact', 1]]);
		for (const img of await page.locator('[data-stage] [data-car] [data-pose="R"] .body img').all()) {
			expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain('/stage/contact/car_');
		}

		await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/projecten"]')!.click());
		await page.waitForFunction(() => window.__stage!.art.weights.projects === 1, null, { timeout: 15_000 });
		await page.waitForFunction(() => !window.__stage!.running, null, { timeout: 15_000 });
		expect(await cars()).toEqual([['home', 1]]);
	});

	test('the station stands at Projecten in place of the sign, once the layers are in', async ({ page }) => {
		await page.goto('/nl/projecten');
		await hydrated(page);
		await expect(page.locator('[data-stage] .poster')).toHaveCount(0, { timeout: 15_000 });
		await expect(page.locator('[data-stage] .landmark img')).toBeVisible();
		await expect(page.locator('[data-stage] .sign')).toHaveCount(0);
	});

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('the poster of a stop is its own art', async ({ page }) => {
			await page.goto('/nl/projecten');
			for (const img of await page.locator('[data-stage] .poster img').all()) {
				await expect(img).toHaveJSProperty('complete', true);
				expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain('/stage/projects/poster-');
			}
		});
	});

	test.describe('reduced motion', () => {
		test.use({ reducedMotion: 'reduce' });

		const posterFolders = (page: Page) =>
			page.evaluate(() => [
				...new Set(
					[...document.querySelectorAll<HTMLImageElement>('[data-stage] .poster img')].map((img) => img.currentSrc.split('/stage/')[1]?.split('/')[0])
				)
			]);
		const stageImages = (page: Page) =>
			page.evaluate(() =>
				performance
					.getEntriesByType('resource')
					.map((entry) => entry.name)
					.filter((name) => name.includes('/stage/'))
					.map((name) => name.split('/stage/')[1])
			);

		test('Tier 0: the stage is the poster of the stop and loads nothing else', async ({ page }) => {
			await page.goto('/nl');
			await hydrated(page);
			await page.waitForLoadState('load');
			await page.waitForTimeout(500);
			await expect(page.locator('[data-stage] .layer')).toHaveCount(0);
			await expect(page.locator('[data-stage] .car')).toHaveCount(0);
			const loaded = await stageImages(page);
			expect(loaded).toHaveLength(2);
			expect(loaded.every((name) => name.startsWith('home/poster-'))).toBe(true);
		});

		test('Tier 0: a page change swaps the poster in place, without a frame of animation', async ({ page }) => {
			await page.goto('/nl');
			await hydrated(page);
			// A click without a hover before it: the poster loads after the swap of the page.
			await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/projecten"]')!.click());
			await page.waitForFunction(() => window.__stage!.art.weights.projects === 1);
			await expect(page.locator('[data-stage] .stack')).toHaveCount(2);
			expect(await posterFolders(page)).toEqual(['projects']);
			expect(await layerFolders(page)).toEqual([]);
			expect((await stageState(page)).frames).toBe(0);
			// The station is part of the poster: no sign beside it. Back at Home the sign returns.
			await expect(page.locator('[data-stage] .scene .sign')).toHaveCount(0);
			await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl"]')!.click());
			await page.waitForFunction(() => window.__stage!.art.weights.home === 1);
			await expect(page.locator('[data-stage] .stack')).toHaveCount(2);
			expect(await posterFolders(page)).toEqual(['home']);
			await expect(page.locator('[data-stage] .scene .sign')).toHaveCount(1);
		});

		test('Tier 0: turning motion on mounts the layered stage at the stop shown, and it drives', async ({ page }) => {
			await page.goto('/nl');
			await hydrated(page);
			await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/contact"]')!.click());
			await page.waitForFunction(() => window.__stage!.art.weights.contact === 1);
			await page.getByRole('button', { name: 'Beweging' }).click();
			await expect(page.locator('[data-stage] .car')).toHaveCount(1);
			await page.waitForFunction(() => document.querySelectorAll('[data-stage] .poster').length === 0);
			expect(await layerFolders(page)).toEqual(['contact']);
			await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/projecten"]')!.click());
			await page.waitForFunction(() => window.__stage!.running);
		});
	});

	test('save-data counts as motion off: the poster only', async ({ page }) => {
		await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
		await page.goto('/nl/over-mij');
		await hydrated(page);
		await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
		await page.waitForLoadState('load');
		await page.waitForTimeout(500);
		await expect(page.locator('[data-stage] .layer')).toHaveCount(0);
	});
});

test('no drive runs while the stage is scrolled out of view', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 500 });
	// A band stop: the stage sits at the top there, so the page can scroll it out of view.
	await page.goto('/nl/over-mij');
	await hydrated(page);
	await page.mouse.wheel(0, 2000);
	await page.waitForFunction(() => document.querySelector('[data-stage]')!.getBoundingClientRect().bottom < 0);
	await page.evaluate(() => document.querySelector<HTMLElement>('a[href="/nl/contact"]')!.click());
	await expect(heading(page)).toHaveText('Contact');
	const state = await stageState(page);
	expect(state.running).toBe(false);
	expect(state.targetStop).toBe('contact');
	expect(state.s).toBe(state.placements.find((p) => p.stop === 'contact')!.s);
});

test('focus moves to the page heading after navigation', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	await nav(page).getByRole('link', { name: 'Over mij' }).click();
	await expect(heading(page)).toBeFocused();
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('there is no drive, the stop swaps in place', async ({ page }) => {
		await page.goto('/nl');
		await hydrated(page);
		await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
		await nav(page).getByRole('link', { name: 'Projecten' }).click();
		await expect(heading(page)).toHaveText('Projecten');
		await page.waitForTimeout(400);
		const state = await stageState(page);
		expect(state.frames).toBe(0);
		expect(state.s).toBe(0);
		expect(state.targetStop).toBe('projects');
		expect(state.placements).toHaveLength(1);
	});
});

test('the motion toggle turns the drive off and is remembered', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	const toggle = page.getByRole('button', { name: 'Beweging' });
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');

	await page.reload();
	await hydrated(page);
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');

	await nav(page).getByRole('link', { name: 'Contact' }).click();
	await expect(heading(page)).toHaveText('Contact');
	await page.waitForTimeout(400);
	expect((await stageState(page)).frames).toBe(0);
});

// Between 768 and 1104 px the header's one row had no room for the wordmark beside the route:
// Contact and the controls stood off the screen (found 2026-12-11).
for (const width of [768, 834, 1024, 1103]) {
	test(`the header fits the window at ${width} px: nothing to scroll sideways`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/nl/over-mij');
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		await expect(page.getByRole('button', { name: 'Beweging' })).toBeInViewport({ ratio: 1 });
		await expect(nav(page).getByRole('link', { name: 'Contact' })).toBeInViewport({ ratio: 1 });
	});
}

test('a tab or an arrow of the screen on Projecten changes the project and leaves the page where it is', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/nl/projecten');
	await hydrated(page);
	const shown = page.locator('.showcase .info:visible h3');
	await page.locator('.showcase .about').scrollIntoViewIfNeeded();
	let at = await page.evaluate(() => scrollY);
	await page.getByRole('button', { name: 'Volgend project' }).click();
	await expect(shown).toHaveText('Schellekens Digital');
	expect(await page.evaluate(() => scrollY)).toBe(at);
	await page.getByRole('button', { name: 'Vorig project' }).click();
	await page.getByRole('button', { name: 'Vorig project' }).click();
	await expect(shown).toHaveText('Flavor Chef');

	// A tab at the foot of the window: its input must not pull the page anywhere.
	await page.locator('.showcase .tabs').evaluate((tabs) => tabs.scrollIntoView({ block: 'end' }));
	at = await page.evaluate(() => scrollY);
	await page.locator('.showcase label', { hasText: 'Skolio' }).click();
	await expect(shown).toHaveText('Skolio');
	expect(await page.evaluate(() => scrollY)).toBe(at);
});

test('the motion toggle stops the drive at once, without a reload', async ({ page }) => {
	await page.goto('/nl');
	await hydrated(page);
	// The layered stage is up: the toggle has to reach its controller.
	await nav(page).getByRole('link', { name: 'Over mij' }).click();
	await expect(heading(page)).toHaveText('Over mij');
	await expect.poll(async () => (await stageState(page)).running).toBe(false);
	const before = (await stageState(page)).frames;
	expect(before).toBeGreaterThan(0);

	await page.getByRole('button', { name: 'Beweging' }).click();
	await nav(page).getByRole('link', { name: 'Contact' }).click();
	await expect(heading(page)).toHaveText('Contact');
	await page.waitForTimeout(400);
	const state = await stageState(page);
	expect(state.running).toBe(false);
	expect(state.frames).toBe(before);
	expect(state.targetStop).toBe('contact');
});

// Shifts right after a click are the navigation itself (Home has a hero above the stage, the
// other stops do not); CLS leaves them out via hadRecentInput, and so does this test.
test('no layout shift on load or during navigation', async ({ page }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { __shift: number };
		w.__shift = 0;
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
				if (!entry.hadRecentInput) w.__shift += entry.value;
			}
		}).observe({ type: 'layout-shift', buffered: true });
	});
	await page.goto('/nl');
	await hydrated(page);
	for (const name of ['Over mij', 'Projecten', 'Contact', 'Home']) {
		await nav(page).getByRole('link', { name }).click();
		await expect(heading(page)).toHaveText(name === 'Home' ? 'Andreas Schellekens' : name);
		await page.waitForTimeout(1600);
	}
	const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
	expect(shift).toBeLessThan(0.01);
});

test.describe('route strip', () => {
	const cases = [
		{ name: 'a phone: a pill at the bottom', size: { width: 390, height: 600 }, bottom: true },
		{ name: 'desktop: a bar across the top', size: { width: 1440, height: 700 }, bottom: false }
	];
	for (const { name, size, bottom } of cases) {
		test(`${name}; hidden and inert until the header has scrolled away, and it navigates`, async ({ page }) => {
			await page.setViewportSize(size);
			await page.goto('/nl/over-mij');
			await hydrated(page);
			const strip = page.locator('[data-route-strip]');
			await expect(strip).toHaveAttribute('data-shown', 'false');
			await expect(strip).toHaveAttribute('inert', '');
			await page.mouse.wheel(0, 900);
			await expect(strip).toHaveAttribute('data-shown', 'true');
			await expect(strip).not.toHaveAttribute('inert', '');
			await page.waitForTimeout(350);
			const box = (await strip.boundingBox())!;
			if (bottom) expect(box.y + box.height).toBeGreaterThan(size.height - 40);
			else expect(box.y).toBe(0);
			await strip.getByRole('link', { name: 'Contact' }).click();
			await expect(heading(page)).toHaveText('Contact');
			await expect(strip).toHaveAttribute('data-shown', 'false');
		});
	}

	test('the bar keeps the wordmark clear of the route on a tablet', async ({ page }) => {
		await page.goto('/nl/over-mij');
		await hydrated(page);
		const strip = page.locator('[data-route-strip]');
		for (const width of [768, 1024, 1103, 1104, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			await page.mouse.wheel(0, 900);
			await expect(strip).toHaveAttribute('data-shown', 'true');
			const mark = (await strip.locator('.wordmark').boundingBox())!;
			const first = (await strip.getByRole('link', { name: 'Home', exact: true }).boundingBox())!;
			expect(mark.x + mark.width, `at ${width} px`).toBeLessThanOrEqual(first.x);
		}
	});

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });
		test('the strip never shows and stays inert', async ({ page }) => {
			await page.goto('/nl/projecten');
			await expect(page.locator('[data-route-strip]')).toHaveAttribute('inert', '');
			await expect(page.locator('[data-route-strip]')).toHaveCSS('opacity', '0');
		});
	});
});

test.describe('the sections of a stop come from its content file', () => {
	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('Home shows how Andreas works, Over mij the journey and the skills, Contact its links', async ({ page }) => {
			await page.goto('/nl');
			await expect(page.getByRole('heading', { name: 'Hoe ik werk' })).toBeVisible();
			await expect(page.locator('.step')).toHaveCount(3);

			await page.goto('/nl/over-mij');
			await expect(page.locator('.road .stop')).toHaveCount(4);
			await expect(page.locator('.road .stop').first()).toContainText('2018 tot 2024');
			await expect(page.getByRole('heading', { name: 'Skills', exact: true })).toBeVisible();

			await page.goto('/nl/contact');
			const main = page.getByRole('main');
			await expect(main.getByRole('link', { name: /E-mail/ })).toHaveAttribute('href', /^mailto:/);
			await expect(main.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\//);
		});
	});

	test.describe('reduced motion', () => {
		test.use({ reducedMotion: 'reduce' });
		test('no travelling light on the journey, and every block is in place', async ({ page }) => {
			await page.goto('/nl/over-mij');
			await hydrated(page);
			await expect(page.locator('.road .marker')).toBeHidden();
			for (const block of await page.locator('.reveal').all()) await expect(block).toHaveCSS('transform', 'none');
		});
	});
});

test.describe('the screen on Projecten', () => {
	test('they are fetched after the first paint and take their place without a shift', async ({ page }) => {
		await page.goto('/nl/projecten');
		await hydrated(page);
		const cover = page.locator('.showcase picture img');
		await cover.scrollIntoViewIfNeeded();
		await page.waitForFunction(() => {
			// The monitor and the site on it; the other sites load with their tab.
			const images = [...document.querySelectorAll<HTMLImageElement>('.showcase picture img, .showcase .pane:first-child img')];
			return images.length > 0 && images.every((i) => i.complete && i.naturalWidth > 1);
		});
		const result = await page.evaluate(
			() =>
				new Promise<{ paint: number; firstCover: number; shift: number }>((resolve) => {
					let shift = 0;
					new PerformanceObserver((list) => {
						for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
							if (!entry.hadRecentInput) shift += entry.value;
						}
					}).observe({ type: 'layout-shift', buffered: true });
					const paint = performance.getEntriesByName('first-contentful-paint')[0].startTime;
					const covers = performance.getEntriesByType('resource').filter((r) => /\/projects\/(monitor|screens\/)/.test(r.name));
					setTimeout(() => resolve({ paint, firstCover: Math.min(...covers.map((r) => r.startTime)), shift }), 100);
				})
		);
		expect(result.firstCover).toBeGreaterThan(result.paint);
		expect(result.shift).toBeLessThan(0.01);
	});

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('the monitor and the site on it are ordinary images, and the tabs still switch', async ({ page }) => {
			await page.goto('/nl/projecten');
			await expect(page.locator('.showcase picture img')).toBeVisible();
			await expect(page.locator('.showcase .pane img').first()).toBeVisible();
			await page.locator('.showcase label').nth(1).click();
			await expect(page.locator('.showcase .pane img').nth(1)).toBeVisible();
		});
	});
});

test.describe('the demo of a case', () => {
	const CASE = '/nl/projecten/modelmonitor';
	const frame = (page: Page) => page.locator('.demo iframe');
	const link = (page: Page) => page.getByRole('link', { name: 'Open de demo' });

	test('on a wide screen it is fetched when it comes into view, and plays', async ({ page }) => {
		// The privacy page says nothing comes from another party: the recording and the font are in the file.
		const elsewhere: string[] = [];
		page.on('request', (request) => {
			const { protocol, hostname } = new URL(request.url());
			if (protocol.startsWith('http') && hostname !== 'localhost') elsewhere.push(request.url());
		});
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(CASE);
		await expect(frame(page)).not.toHaveAttribute('src');
		await expect(link(page)).toBeHidden();
		await frame(page).scrollIntoViewIfNeeded();
		await expect(frame(page)).toHaveAttribute('src', '/modelmonitor/demo.html');
		await expect(page.frameLocator('.demo iframe').locator('#mname')).not.toHaveText('Laden');
		await page.frameLocator('.demo iframe').locator('body').evaluate(() => document.fonts.ready);
		expect(elsewhere).toEqual([]);
	});

	test('the recording says nothing about the day or the hour a model was used', async ({ request }) => {
		const demo = (await (await request.get('/modelmonitor/demo.html')).text()).replace(/base64,[A-Za-z0-9+/=]+/g, '');
		expect(demo).toContain('"requests"');
		expect(demo.match(/\d{12,}|\b\d{1,2}:\d{2}:\d{2}\b/g)).toBeNull();
	});

	test('on a phone and with motion off the picture stands in for it and leads to it', async ({ page }) => {
		const fetched: string[] = [];
		page.on('request', (request) => fetched.push(new URL(request.url()).pathname));
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(CASE);
		await link(page).scrollIntoViewIfNeeded();
		await expect(link(page)).toHaveAttribute('href', '/modelmonitor/demo.html');
		await expect(frame(page)).toBeHidden();
		// Off first: a wide window with motion on shows the frame, and would rightly fetch the demo.
		await page.evaluate(() => (document.documentElement.dataset.motion = 'off'));
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(link(page)).toBeVisible();
		await expect(frame(page)).toBeHidden();
		expect(fetched).not.toContain('/modelmonitor/demo.html');
	});
});

test.describe('404', () => {
	/** A static host serves /404.html, with status 404, for every address it does not know. */
	async function unknown(page: Page, path: string) {
		const body = await (await page.request.get('/404')).text();
		await page.route(`**${path}`, (route) => route.fulfill({ status: 404, contentType: 'text/html', body }));
		await page.goto(path);
	}

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('the page says what happened and leads back to every stop', async ({ page }) => {
			await unknown(page, '/nl/bestaat-niet');
			await expect(page.locator('h1')).toHaveText('Verkeerde afslag');
			for (const href of ['/nl', '/nl/over-mij', '/nl/projecten', '/nl/contact']) {
				await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
			}
			await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
		});
	});

	test('an unknown Dutch address keeps the page after hydration, without errors', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await unknown(page, '/nl/bestaat-niet');
		await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
		await expect(page.locator('h1')).toHaveText('Verkeerde afslag');
		expect(errors).toEqual([]);
	});

	test('an unknown English address turns the page English', async ({ page }) => {
		await unknown(page, '/en/does-not-exist');
		await expect(page.locator('h1')).toHaveText('Wrong turn');
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
		await expect(page.locator('main a[href="/en/projects"]')).toBeVisible();
	});

	test('the way back works: Home is one click away', async ({ page }) => {
		await unknown(page, '/nl/bestaat-niet');
		await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
		await page.locator('main a[href="/nl"]').filter({ hasText: 'Takel me terug naar huis' }).click();
		await expect(page).toHaveURL(/\/nl$/);
		await expect(page.locator('h1')).toHaveText('Andreas Schellekens');
	});

	test('no horizontal overflow on a phone', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await unknown(page, '/nl/bestaat-niet');
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	});
});

test.describe('the work on Home', () => {
	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('Home names what he built, each with a link and a picture, and leads to all projects', async ({ page }) => {
			for (const [path, name, all] of [
				['/nl', 'Dit heb ik gebouwd', '/nl/projecten'],
				['/en', 'What I have built', '/en/projects']
			]) {
				await page.goto(path);
				const work = page.getByRole('region', { name });
				await expect(work.getByRole('heading', { level: 3 })).toHaveText(['Topobinder', 'Schellekens Digital', 'Skolio']);
				await expect(work.getByRole('link', { name: 'Topobinder' })).toHaveAttribute('href', `${all}/topobinder`);
				await expect(work.locator(`a[href="${all}"]`)).toHaveCount(1);
				for (const src of await work.locator('img').evaluateAll((images) => images.map((img) => img.getAttribute('src')!))) {
					expect((await page.request.get(src)).status(), src).toBe(200);
				}
			}
		});
	});

	for (const width of [390, 1440]) {
		test(`the row moves sideways and the page does not, also with the Tab key, at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });
			await page.goto('/nl');
			await hydrated(page);
			const work = page.getByRole('region', { name: 'Dit heb ik gebouwd' });
			const last = work.getByRole('link', { name: 'Skolio' });
			await work.getByRole('link', { name: 'Schellekens Digital' }).focus();
			await page.keyboard.press('Tab');
			await expect(last).toBeFocused();
			await expect(work.locator('li').last().locator('picture')).toBeInViewport({ ratio: 0.99 });
			expect(await work.locator('ul').evaluate((row) => row.scrollLeft)).toBeGreaterThan(0);
			expect(await page.evaluate(() => [scrollX, document.documentElement.scrollWidth - innerWidth])).toEqual([0, 0]);
		});
	}
});

test.describe('content that is not as expected', () => {
	const LONG = 'Projectadministratieondersteuningsplatform voor vrijwilligersverenigingen';

	for (const path of ['/nl', '/nl/over-mij', '/nl/projecten', '/nl/projecten/topobinder']) {
		test(`a title longer than the line breaks and stays on the page at 320 px: ${path}`, async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto(path);
			await hydrated(page);
			const tooWide = await page.evaluate((long) => {
				// The main heading is built letter by letter: make its first word five times as long.
				const word = document.querySelector('h1 .word')!;
				const letters = [...word.children];
				for (let n = 0; n < 4; n++) for (const letter of letters) word.append(letter.cloneNode(true));
				for (const title of document.querySelectorAll('main h2, main h3, main h3 a')) {
					if (!title.childElementCount || title.tagName === 'A') title.textContent = long;
				}
				// The row on Home runs off the screen on purpose: there a title is measured against its own tile.
				return [...document.querySelectorAll('main h1, main h2, main h3')]
					.filter((title) => title.getClientRects().length && !title.closest('.sr-only'))
					.filter((title) => title.scrollWidth > title.clientWidth + 1 || (!title.closest('.items') && title.getBoundingClientRect().right > innerWidth))
					.map((title) => title.textContent);
			}, LONG);
			expect(tooWide).toEqual([]);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		});
	}

	test('a picture that does not come leaves its place and its description on Home', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.route((url) => /\.(avif|webp)$/.test(url.pathname) && !url.pathname.startsWith('/stage/'), (route) => route.abort());
		await page.goto('/nl');
		await hydrated(page);
		const tile = page.getByRole('region', { name: 'Dit heb ik gebouwd' }).getByRole('listitem').first();
		await tile.scrollIntoViewIfNeeded();
		await expect(tile.getByAltText('De startpagina van Topobinder.')).toBeVisible();
		const box = (await tile.locator('picture').boundingBox())!;
		expect(box.width / box.height).toBeCloseTo(1.6, 1);
		await expect(tile.getByRole('link', { name: 'Topobinder' })).toBeVisible();
	});

	for (const [width, height, picture] of [
		[320, 640, true],
		[640, 450, true], // 1280x900 at 200 % zoom
		[1440, 900, true],
		[390, 844, false]
	] as const) {
		test(`the words on the 404 can be read at ${width}x${height}${picture ? '' : ', also without its picture'}`, async ({ page }) => {
			await page.setViewportSize({ width, height });
			if (!picture) await page.route('**/notfound/*', (route) => route.abort());
			await page.goto('/404');
			await page.evaluate(() => document.fonts.ready);
			if (picture) await page.locator('.notfound img').evaluate((img: HTMLImageElement) => img.decode());
			const texts = await page.evaluate(() => {
				const canvas = document.createElement('canvas').getContext('2d')!;
				const found = [...document.querySelectorAll('.notfound .wordmark, .notfound h1, .notfound .words > p:not(:has(a, span))')].map((element) => {
					canvas.fillStyle = getComputedStyle(element).color;
					canvas.fillRect(0, 0, 1, 1);
					const words = document.createRange();
					words.selectNodeContents(element);
					const { x, y, width, height } = words.getBoundingClientRect();
					// The mark in front of the name is no text.
					const skip = element.matches('.wordmark') ? 46 : 0;
					return { text: element.textContent!.trim(), least: element.matches('h1') ? 3 : 4.5, color: [...canvas.getImageData(0, 0, 1, 1).data], x: x + skip, y, width: width - skip, height };
				});
				// What is behind the words: the page without them.
				document.head.insertAdjacentHTML('beforeend', '<style>.notfound .wordmark > span, .notfound .plate { visibility: hidden } .notfound * { color: transparent !important }</style>');
				return found;
			});
			expect(texts).toHaveLength(3);
			const { data, info } = await sharp(await page.screenshot({ fullPage: true })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
			const luminance = (rgb: ArrayLike<number>) => {
				const [r, g, b] = [rgb[0], rgb[1], rgb[2]].map((value) => (value / 255 <= 0.03928 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
				return 0.2126 * r + 0.7152 * g + 0.0722 * b;
			};
			for (const { text, least, color, ...box } of texts) {
				let lowest = 21;
				for (let y = Math.floor(box.y); y < Math.min(info.height, box.y + box.height); y += 2) {
					for (let x = Math.floor(box.x); x < Math.min(info.width, box.x + box.width); x += 2) {
						const at = (y * info.width + x) * 3;
						const [dark, light] = [luminance(color), luminance(data.subarray(at, at + 3))].sort((a, b) => a - b);
						lowest = Math.min(lowest, (light + 0.05) / (dark + 0.05));
					}
				}
				expect(lowest, `contrast of "${text}"`).toBeGreaterThanOrEqual(least);
			}
		});
	}
});

test.describe('footer and privacy page', () => {
	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('every page ends on the footer, which links to the privacy page in the page language', async ({ page }) => {
			for (const [path, href, name] of [
				['/nl', '/nl/privacy', 'Privacy, cookies en credits'],
				['/en/projects', '/en/privacy', 'Privacy, cookies and credits'],
				['/nl/privacy', '/nl/privacy', 'Privacy, cookies en credits'],
				['/404', '/nl/privacy', 'Privacy, cookies en credits']
			]) {
				await page.goto(path);
				await expect(page.getByRole('contentinfo').last().getByRole('link', { name })).toHaveAttribute('href', href);
			}
			// The licence of the car's model (CC BY) asks for this credit; every page leads to it through the link above.
			for (const path of ['/nl/privacy', '/en/privacy']) {
				await page.goto(path);
				const credit = page.getByRole('main').getByRole('paragraph').filter({ hasText: 'myedsu' });
				await expect(credit.getByRole('link', { name: 'Volvo V60 Polestar (2013)' })).toHaveAttribute('href', /^https:\/\/sketchfab\.com\//);
				await expect(credit.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
			}
			await page.goto('/nl/privacy');
			await expect(heading(page)).toHaveAttribute('aria-label', 'Privacy en cookies');
			await expect(page.getByRole('heading', { name: 'Cookies', exact: true })).toBeVisible();
		});
	});

	test('from the footer to the privacy page and back to Home, without errors', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(String(error)));
		await page.goto('/nl');
		await hydrated(page);
		await page.locator('footer a[href="/nl/privacy"]').click();
		await expect(page).toHaveURL(/\/nl\/privacy$/);
		await expect(heading(page)).toBeFocused();
		await page.locator('main a[href="/nl"]').first().click();
		await expect(page).toHaveURL(/\/nl$/);
		await expect(nav(page)).toBeVisible();
		expect(errors).toEqual([]);
	});
});

test('after a click from Home, the last blocks of a stop still come in (measured again after the page slid into place)', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/nl');
	await hydrated(page);
	await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
	// GSAP arrives after the first view; the bug needs it there at the click.
	await page.waitForTimeout(1500);
	await nav(page).getByRole('link', { name: 'Over mij' }).click();
	await expect(heading(page)).toHaveAttribute('aria-label', 'Over mij');
	await page.waitForTimeout(800);
	const height = await page.evaluate(() => document.documentElement.scrollHeight);
	for (let y = 0; y < height; y += 450) {
		await page.evaluate((to) => scrollTo(0, to), y);
		await page.waitForTimeout(100);
	}
	await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
	const last = page.locator('#skills ~ ul > li').last();
	await expect(last).toContainText('Rijbewijs B');
	await expect.poll(() => last.evaluate((el) => getComputedStyle(el).transform), { timeout: 4000 }).toBe('none');
});

test.describe('the scene answers a click', () => {
	/** The parked car stands there, and the play chunk (fetched after the first view) has had its time. */
	async function ready(page: Page) {
		await hydrated(page);
		await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
		await page.waitForFunction(() => !window.__stage!.running && document.querySelector('[data-car] [data-pose]') !== null);
		await page.waitForTimeout(1200);
	}
	/** The middle of the car's body on screen (scene.ts, BODY: the sprite is wider than the car). */
	const carPoint = (page: Page) =>
		page.evaluate(() => {
			const box = document.querySelector('[data-car] [data-pose="R"]')!.getBoundingClientRect();
			return { x: box.left + box.width * 0.5, y: box.top + box.height * 0.45 };
		});
	const toots = (page: Page) => page.locator('[data-stage] div', { hasText: /^Tuut$/ });

	test('the parked car toots without a sound and the page stays; the key H does the same', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/nl');
		await ready(page);
		const point = await carPoint(page);
		await page.mouse.click(point.x, point.y);
		await expect(toots(page)).toHaveCount(1);
		await expect(page).toHaveURL(/\/nl$/);
		await expect(toots(page)).toHaveCount(0, { timeout: 4000 });
		await page.keyboard.press('h');
		await expect(toots(page)).toHaveCount(1);
		// The stage is decoration for assistive technology, also now.
		await expect(page.locator('[data-stage]')).toHaveAttribute('aria-hidden', 'true');
	});

	test('nothing answers during a drive, and a drive ends what was playing', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/nl');
		await ready(page);
		const point = await carPoint(page);
		await page.mouse.click(point.x, point.y);
		await expect(toots(page)).toHaveCount(1);
		await nav(page).getByRole('link', { name: 'Contact' }).click();
		await page.waitForFunction(() => window.__stage!.running);
		await expect(toots(page)).toHaveCount(0);
		await page.mouse.click(point.x, point.y);
		await page.waitForTimeout(150);
		await expect(toots(page)).toHaveCount(0);
	});

	test('the station on Projecten leads to the Topobinder case', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/nl/projecten');
		await ready(page);
		const point = await page.evaluate(() => {
			const box = document.querySelector('[data-landmark]')!.getBoundingClientRect();
			return { x: box.left + box.width * 0.64, y: box.top + box.height * 0.3 };
		});
		await page.mouse.click(point.x, point.y);
		await expect(page).toHaveURL(/\/nl\/projecten\/topobinder$/);
	});

	test.describe('reduced motion', () => {
		test.use({ reducedMotion: 'reduce' });
		test('nothing in the scene answers', async ({ page }) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await page.goto('/nl');
			await hydrated(page);
			await page.waitForFunction(() => document.documentElement.classList.contains('loaded'));
			await page.waitForTimeout(1200);
			const stage = (await page.locator('[data-stage]').boundingBox())!;
			await page.mouse.click(stage.x + stage.width * 0.55, stage.y + stage.height * 0.8);
			await page.keyboard.press('h');
			await page.waitForTimeout(200);
			await expect(toots(page)).toHaveCount(0);
		});
	});
});


test.describe('the car radio of Onderweg', () => {
	const tuned = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLInputElement>('input[name="preset"]')].findIndex((input) => input.checked));

	test('the knob turns under the pointer and settles on a station; a click tunes to the next', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/nl/over-mij');
		await hydrated(page);
		const knob = page.locator('[data-dash] .knob');
		await knob.scrollIntoViewIfNeeded();
		await page.waitForFunction(() => document.querySelector('[data-dash] .face')?.hasAttribute('data-live'));
		await page.waitForTimeout(2000);
		expect(await tuned(page)).toBe(0);
		// A quarter turn clockwise, held on the rim: two stations further (48 degrees each).
		const box = (await knob.boundingBox())!;
		const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		const rim = (degrees: number) => [centre.x + 26 * Math.cos((degrees * Math.PI) / 180), centre.y + 26 * Math.sin((degrees * Math.PI) / 180)] as const;
		await page.mouse.move(...rim(-90));
		await page.mouse.down();
		for (let degrees = -80; degrees <= 10; degrees += 10) await page.mouse.move(...rim(degrees));
		await page.mouse.up();
		expect(await tuned(page)).toBe(2);
		await expect.poll(() => page.evaluate(() => Number(document.querySelector<HTMLElement>('[data-dash] .face')!.style.getPropertyValue('--at')))).toBeCloseTo(2, 1);
		// The turn did not count as a click; a click does.
		await page.mouse.click(...rim(-90));
		expect(await tuned(page)).toBe(3);
	});

	test('without motion the stations still answer the keyboard', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/nl/over-mij');
		await hydrated(page);
		await page.locator('#preset-0').focus();
		await page.keyboard.press('ArrowRight');
		expect(await tuned(page)).toBe(1);
		await expect(page.locator('[data-dash] .track').nth(1)).toBeVisible();
	});
});

/*
 * A finger needs 44 px (WCAG 2.5.8; the school assignment asks for it). Exempt: a link inside
 * running text. A project row is one link that covers the whole row, so the row is measured.
 */
test.describe('click zones', () => {
	const PAGES = ['/nl', '/nl/over-mij', '/nl/projecten', '/nl/projecten/topobinder', '/nl/projecten/roadtrip', '/nl/projecten/modelmonitor', '/nl/contact', '/nl/privacy', '/404'];

	for (const width of [320, 390, 1440]) {
		test(`every control is at least 44 px high and wide at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			// With reduced motion every block stands in place, so nothing is measured mid-entrance.
			await page.emulateMedia({ reducedMotion: 'reduce' });
			for (const path of PAGES) {
				await page.goto(path);
				await page.waitForLoadState('networkidle');
				const small = await page.evaluate(() => {
					document.querySelectorAll('details').forEach((details) => (details.open = true));
					const found: string[] = [];
					for (const control of document.querySelectorAll<HTMLElement>('a, button, label[for], label:has(input), summary, select, textarea')) {
						if (control.closest('[data-stage]')) continue;
						const style = getComputedStyle(control);
						const parent = control.parentElement;
						const inText =
							control.tagName === 'A' &&
							style.display.startsWith('inline') &&
							parent !== null &&
							parent.matches('p, li, dd, span') &&
							(parent.textContent ?? '').trim().length > (control.textContent ?? '').trim().length + 2;
						if (inText) continue;
						// A link whose ::after covers its row: the row is the zone.
						const zone = getComputedStyle(control, '::after').position === 'absolute' ? (control.closest('.relative') ?? control) : control;
						const box = zone.getBoundingClientRect();
						if (box.width < 2 || box.height < 2 || style.visibility === 'hidden') continue;
						if (box.width < 43.5 || box.height < 43.5)
							found.push(`${control.tagName.toLowerCase()} "${(control.textContent ?? '').trim().slice(0, 24)}" ${Math.round(box.width)}x${Math.round(box.height)}`);
					}
					return found;
				});
				expect(small, `${path} at ${width} px`).toEqual([]);
			}
		});
	}
});
