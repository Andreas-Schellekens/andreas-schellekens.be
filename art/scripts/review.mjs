// Put real UI under the graded stage crops and screenshot each grade at the
// three review viewports (CLAUDE.md 10.2). Also prints WCAG contrast per grade.
// Usage: node art/scripts/review.mjs [stop]   (run composite.mjs first)
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const stop = process.argv[2] ?? 'home';
const dir = new URL(`../renders/${stop}/`, import.meta.url);
const outDir = new URL('review/', dir);
mkdirSync(outDir, { recursive: true });
const png = (name) => `data:image/png;base64,${readFileSync(new URL(name, dir)).toString('base64')}`;

// UI tokens per grade. The accent is the only non-green hue (light sources and the primary action).
const UI = {
	mist: { ground: '#F2F4F0', text: '#1D2722', muted: '#55625A', line: '#D5DBD3', accent: '#A45A14', onAccent: '#FFFFFF' },
	den: { ground: '#EEF3F1', text: '#0E1D19', muted: '#4A5B55', line: '#CBD8D3', accent: '#B4432A', onAccent: '#FFFFFF' },
	mos: { ground: '#F3F3EC', text: '#20251A', muted: '#585D4C', line: '#D8DACB', accent: '#8F5A12', onAccent: '#FFFFFF' }
};
const VIEWPORTS = [
	{ name: '390', width: 390, height: 844, crop: 'mobile', stage: 0.38 },
	{ name: '360', width: 360, height: 800, crop: 'mobile', stage: 0.38 },
	{ name: '1440', width: 1440, height: 900, crop: 'desktop', stage: 0.5 }
];

const lum = (hex) => {
	const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const l = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
	return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
};
const ratio = (a, b) => {
	const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
	return (x + 0.05) / (y + 0.05);
};
for (const [g, t] of Object.entries(UI)) {
	const rows = {
		'text/ground': ratio(t.text, t.ground),
		'muted/ground': ratio(t.muted, t.ground),
		'onAccent/accent': ratio(t.onAccent, t.accent),
		'accent ring/ground': ratio(t.accent, t.ground)
	};
	const fmt = Object.entries(rows).map(([k, v]) => `${k} ${v.toFixed(2)}${v < 4.5 ? (v < 3 ? ' FAIL' : ' (large/UI only)') : ''}`);
	console.log(`${g}: ${fmt.join(' | ')}`);
}

const page = (g, vp) => {
	const t = UI[g];
	const desktop = vp.crop === 'desktop';
	const nav = ['Home', 'Over mij', 'Projecten', 'Contact']
		.map(
			(s, i) =>
				`<li><a href="#" ${i === 0 ? 'aria-current="page"' : ''}><span class="dot"></span>${s}</a></li>`
		)
		.join('');
	return `<!doctype html><html lang="nl"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Syne:wght@700&display=swap" rel="stylesheet">
<style>
:root{--ground:${t.ground};--text:${t.text};--muted:${t.muted};--line:${t.line};--accent:${t.accent};--on:${t.onAccent}}
*{box-sizing:border-box}body{margin:0;background:var(--ground);color:var(--text);font-family:'IBM Plex Sans',system-ui,sans-serif}
header{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 ${desktop ? 40 : 8}px 0 ${desktop ? 40 : 20}px;height:${desktop ? 72 : 56}px}
.mark{font-family:Syne,sans-serif;font-weight:700;font-size:${desktop ? 14 : 13}px;letter-spacing:.12em;text-decoration:none;color:var(--text)}
.pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--line);font-size:12px;font-weight:500}
.pill span{color:var(--muted)}
.stage{height:${Math.round(vp.height * vp.stage)}px;background:url(${png(`crop_${g}_${vp.crop}.png`)}) ${desktop ? '40%' : '50%'} 100%/auto 100% no-repeat}
nav ol{list-style:none;margin:0;padding:0;display:${desktop ? 'flex' : 'grid'};grid-template-columns:repeat(4,1fr);gap:${desktop ? '36px' : '0'}}
nav{padding:${desktop ? '0' : '16px 20px 4px'};border-bottom:${desktop ? '0' : '1px solid var(--line)'}}
nav a{display:flex;${desktop ? 'flex-direction:row' : 'flex-direction:column'};align-items:center;gap:${desktop ? 10 : 8}px;min-height:${desktop ? 44 : 52}px;text-decoration:none;color:var(--muted);font-size:${desktop ? 14 : 13}px;font-weight:500}
nav a[aria-current]{color:var(--text);font-weight:600}
.dot{width:8px;height:8px;border-radius:50%;border:2px solid var(--muted)}
a[aria-current] .dot{width:10px;height:10px;border:0;background:var(--accent);box-shadow:0 0 12px 2px var(--accent)}
main{padding:${desktop ? '48px 40px' : '24px 20px'};max-width:1360px;margin:0 auto;display:flex;flex-direction:column;gap:${desktop ? 18 : 14}px}
.eyebrow{margin:0;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font-family:Syne,sans-serif;font-weight:700;font-size:${desktop ? 72 : 40}px;line-height:1.02;letter-spacing:-.01em}
.lead{margin:0;max-width:640px;font-size:${desktop ? 20 : 17}px;line-height:1.55;color:var(--muted)}
.cta{display:flex;gap:12px;margin-top:6px;flex-wrap:wrap}
.cta a{height:48px;padding:0 20px;border-radius:999px;display:inline-flex;align-items:center;font-weight:600;font-size:15px;text-decoration:none}
.primary{background:var(--accent);color:var(--on)}.secondary{border:1px solid var(--line);color:var(--text);font-weight:500}
</style></head><body>
<header><a class="mark" href="#">ANDREAS SCHELLEKENS</a>${desktop ? `<nav aria-label="Hoofdnavigatie"><ol>${nav}</ol></nav>` : ''}<span class="pill">Beweging <span>aan</span></span></header>
<div class="stage" aria-hidden="true"></div>
${desktop ? '' : `<nav aria-label="Hoofdnavigatie"><ol>${nav}</ol></nav>`}
<main><p class="eyebrow">Stop 1 van 4 · vertrek</p><h1>Andreas Schellekens</h1>
<p class="lead">Ik ontwerp digitale producten met de precisie van engineering en de energie van een creatief merk.</p>
<div class="cta"><a class="primary" href="#">Rij naar projecten</a><a class="secondary" href="#">Contact</a></div></main>
</body></html>`;
};

const browser = await chromium.launch();
for (const g of Object.keys(UI)) {
	for (const vp of VIEWPORTS) {
		const p = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
		await p.setContent(page(g, vp), { waitUntil: 'networkidle' });
		await p.screenshot({ path: fileURLToPath(new URL(`${g}_${vp.name}.png`, outDir)) });
		await p.close();
	}
}
// One sheet: a row per grade with the 390 phone view next to the desktop view.
const cell = (f, w) => `<img src="${`data:image/png;base64,${readFileSync(new URL(f, outDir)).toString('base64')}`}" style="width:${w}px;display:block;border:1px solid #bbb">`;
const rows = Object.keys(UI)
	.map((g) => `<div style="display:flex;gap:16px;align-items:flex-start"><div style="width:90px;font:600 14px system-ui">${g}</div>${cell(`${g}_390.png`, 234)}${cell(`${g}_1440.png`, 864)}</div>`)
	.join('');
const s = await browser.newPage({ viewport: { width: 1240, height: 800 } });
await s.setContent(`<body style="margin:0;padding:16px;background:#e6e6e6;display:flex;flex-direction:column;gap:20px">${rows}</body>`);
await s.screenshot({ path: fileURLToPath(new URL('sheet.png', outDir)), fullPage: true });
await browser.close();
console.log('review images in', fileURLToPath(outDir));
