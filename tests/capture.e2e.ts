import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Evidence for PERF.md and design review, run with `npm run capture`.
 * Writes screenshots and a JSON report to captures/ (kept out of Playwright's output folder, which is wiped per run).
 */
const OUT = 'captures';
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
	{ name: '360x800', width: 360, height: 800, deviceScaleFactor: 3, mobile: true },
	{ name: '390x844', width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
	{ name: '1440x900', width: 1440, height: 900, deviceScaleFactor: 1.5, mobile: false },
	{ name: '1920x1080', width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }
];

async function hydrated(page: Page) {
	await page.waitForFunction(() => window.__stage !== undefined);
}

function click(page: Page, href: string) {
	return page.evaluate((target) => document.querySelector<HTMLElement>(`a[href="${target}"]`)!.click(), href);
}

async function untilParked(page: Page) {
	await page.waitForFunction(() => !window.__stage!.running, null, { timeout: 10_000 });
}

for (const viewport of VIEWPORTS) {
	test.describe(`@capture ${viewport.name}`, () => {
		test.use({
			viewport: { width: viewport.width, height: viewport.height },
			deviceScaleFactor: viewport.deviceScaleFactor,
			isMobile: viewport.mobile,
			hasTouch: viewport.mobile
		});

		test('screenshots: parked, mid-drive, arrived', async ({ page }) => {
			await page.goto('/nl');
			await hydrated(page);
			await page.screenshot({ path: `${OUT}/${viewport.name}-1-home.png` });
			await click(page, '/nl/projecten');
			await page.waitForTimeout(450);
			await page.screenshot({ path: `${OUT}/${viewport.name}-2-mid-drive.png` });
			// Halfway through the fade from Home's art to Projecten's.
			await page.waitForFunction(() => window.__stage!.art.weights.projects >= 0.4);
			await page.screenshot({ path: `${OUT}/${viewport.name}-2b-art-fade.png` });
			await untilParked(page);
			await page.screenshot({ path: `${OUT}/${viewport.name}-3-projecten.png` });
		});

		test('decoded image memory: parked, during a drive to other art, arrived', async ({ page }) => {
			// Bitmap memory of every loaded stage image, each file counted once (width x height x 4
			// bytes, CLAUDE.md section 6). Images still in the DOM are what the browser may keep decoded.
			await page.addInitScript(() => {
				(window as unknown as { __decoded: () => { files: number; mb: number } }).__decoded = () => {
					const seen = new Map<string, number>();
					for (const img of document.querySelectorAll<HTMLImageElement>('[data-stage] img')) {
						if (img.complete && img.naturalWidth > 1) seen.set(img.currentSrc, img.naturalWidth * img.naturalHeight * 4);
					}
					const bytes = [...seen.values()].reduce((sum, value) => sum + value, 0);
					return { files: seen.size, mb: Math.round((bytes / 2 ** 20) * 10) / 10 };
				};
			});
			const decoded = () => page.evaluate(() => (window as unknown as { __decoded: () => { files: number; mb: number } }).__decoded());
			await page.goto('/nl');
			await hydrated(page);
			await page.waitForLoadState('load');
			await page.waitForTimeout(1500); // the deferred images (blur, far-lane pose, turn frames)
			const parked = await decoded();
			await click(page, '/nl/projecten');
			const peak = await page.evaluate(
				() =>
					new Promise<{ files: number; mb: number }>((resolve) => {
						const w = window as unknown as { __decoded: () => { files: number; mb: number } };
						let worst = w.__decoded();
						let started = false;
						const frame = () => {
							const now = w.__decoded();
							if (now.mb > worst.mb) worst = now;
							started ||= window.__stage!.running;
							if (!started || window.__stage!.running) return requestAnimationFrame(frame);
							resolve(worst);
						};
						requestAnimationFrame(frame);
					})
			);
			await page.waitForTimeout(400);
			const arrived = await decoded();
			const report = { viewport: viewport.name, parked, peak, arrived };
			writeFileSync(`${OUT}/memory-${viewport.name}.json`, JSON.stringify(report, null, 2));
			console.log(JSON.stringify(report));
		});

		test('frame times at 4x CPU throttling', async ({ page }) => {
			test.setTimeout(120_000); // ten calm drives of about 3.5 s each, at 4x CPU
			const cdp = await page.context().newCDPSession(page);
			await page.addInitScript(() => {
				const w = window as unknown as { __worstInteraction: number };
				w.__worstInteraction = 0;
				new PerformanceObserver((list) => {
					for (const entry of list.getEntries() as PerformanceEventTiming[]) {
						if (entry.interactionId) w.__worstInteraction = Math.max(w.__worstInteraction, entry.duration);
					}
				}).observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
			});
			// A/B for the idle haze: CAPTURE_NO_HAZE=1 runs the same drives without it.
			if (process.env.CAPTURE_NO_HAZE) {
				await page.addInitScript(() =>
					addEventListener('DOMContentLoaded', () => {
						const style = document.createElement('style');
						style.textContent = '.haze{display:none!important}';
						document.head.append(style);
					})
				);
			}
			await page.goto('/nl?perf');
			await hydrated(page);
			await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

			// 10 drives; 3 of them are interrupted 300 ms in by a second click.
			const plan: [string, string?][] = [
				['/nl/over-mij'],
				['/nl/projecten'],
				['/nl/contact'],
				['/nl', '/nl/projecten'],
				['/nl/over-mij'],
				['/nl/contact', '/nl'],
				['/nl/projecten'],
				['/nl/over-mij', '/nl/contact'],
				['/nl'],
				['/nl/contact']
			];
			for (const [first, second] of plan) {
				// Real pointer clicks, so the Event Timing API sees interactions. The route nav comes
				// first in the page; the Home hero repeats two of its links. A visitor's pointer rests on
				// a link for a moment before the click, which is when the stage preloads that stop's art.
				await page.locator(`a[href="${first}"]`).first().hover();
				await page.waitForTimeout(250);
				await page.locator(`a[href="${first}"]`).first().click();
				await page.waitForFunction(() => window.__stage!.running);
				if (second) {
					await page.waitForTimeout(300);
					await page.locator(`a[href="${second}"]`).first().click();
				}
				await untilParked(page);
				await page.waitForTimeout(150);
			}

			const drives = await page.evaluate(() => window.__stage!.drives);
			const worstInteraction = await page.evaluate(
				() => (window as unknown as { __worstInteraction: number }).__worstInteraction
			);
			const browser = page.context().browser()?.version();
			const summary = {
				viewport: viewport.name,
				browser,
				throttling: '4x CPU',
				drives: drives.length,
				fpsMin: Math.min(...drives.map((d) => d.fps)),
				fpsMean: Math.round((drives.reduce((sum, d) => sum + d.fps, 0) / drives.length) * 10) / 10,
				p95Worst: Math.max(...drives.map((d) => d.p95)),
				maxFrame: Math.max(...drives.map((d) => d.max)),
				framesOver32: drives.reduce((sum, d) => sum + d.over32, 0),
				worstInteractionMs: Math.round(worstInteraction),
				perDrive: drives
			};
			writeFileSync(`${OUT}/perf-${viewport.name}.json`, JSON.stringify(summary, null, 2));
			console.log(JSON.stringify({ ...summary, perDrive: undefined }));
			expect(drives).toHaveLength(10);
		});
	});
}
