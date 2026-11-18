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
			await untilParked(page);
			await page.screenshot({ path: `${OUT}/${viewport.name}-3-projecten.png` });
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
				// first in the page; the Home hero repeats two of its links.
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
