// First-view weight and LCP per viewport, for PERF.md.
// Usage: node scripts/measure-first-view.mjs [baseURL] [path]   (against `vite preview`)
//
// Phone viewports are throttled like Lighthouse mobile (150 ms RTT, 1.6 Mbit/s down, 4x CPU);
// desktop viewports are not throttled, so their LCP is only a sanity check.
// "First view" counts every response that started before the load event; images warmed
// after load for the drive are listed separately.
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4175';
const PATH = process.argv[3] ?? '/nl';
const VIEWPORTS = [
	{ name: '360x800', width: 360, height: 800, dpr: 3, phone: true },
	{ name: '390x844', width: 390, height: 844, dpr: 3, phone: true },
	{ name: '1440x900', width: 1440, height: 900, dpr: 2, phone: false },
	{ name: '1920x1080', width: 1920, height: 1080, dpr: 1, phone: false }
];
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
	const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr });
	const page = await context.newPage();
	const cdp = await context.newCDPSession(page);
	await cdp.send('Network.enable');
	await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
	if (vp.phone) {
		await cdp.send('Network.emulateNetworkConditions', {
			offline: false,
			latency: 150,
			downloadThroughput: (1.6 * 1024 * 1024) / 8,
			uploadThroughput: (750 * 1024) / 8
		});
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
	}
	await page.addInitScript(() => {
		window.__lcp = null;
		new PerformanceObserver((list) => {
			const e = list.getEntries().at(-1);
			window.__lcp = { time: Math.round(e.startTime), element: e.element?.outerHTML.slice(0, 120) ?? e.url, size: e.size };
		}).observe({ type: 'largest-contentful-paint', buffered: true });
	});
	const responses = [];
	let loaded = false;
	page.on('response', async (r) => {
		const before = !loaded;
		try {
			const body = await r.body();
			responses.push({ url: r.url(), type: r.request().resourceType(), bytes: body.length, before });
		} catch {
			// Redirects and aborted requests have no body.
		}
	});
	page.on('load', () => (loaded = true));
	await page.goto(BASE + PATH, { waitUntil: 'load' });
	await page.waitForTimeout(vp.phone ? 6000 : 1500);
	const lcp = await page.evaluate(() => window.__lcp);
	const sum = (f) => responses.filter(f).reduce((n, r) => n + r.bytes, 0);
	const img = (r) => r.type === 'image';
	console.log(
		`${vp.name} @${vp.dpr}x: first-view images ${kb(sum((r) => img(r) && r.before))} (${responses.filter((r) => img(r) && r.before).length} files),`,
		`fonts ${kb(sum((r) => r.type === 'font' && r.before))}, js ${kb(sum((r) => r.type === 'script' && r.before))},`,
		`css ${kb(sum((r) => r.type === 'stylesheet' && r.before))}, html ${kb(sum((r) => r.type === 'document'))};`,
		`warmed after load ${kb(sum((r) => img(r) && !r.before))};`,
		`LCP ${lcp?.time} ms on ${lcp?.element}`
	);
	await context.close();
}
await browser.close();
