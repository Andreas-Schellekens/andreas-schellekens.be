// Stage presentation variants for Home: A window, B seamless band, C full-bleed.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
// Usage: node art/scripts/variants.mjs   (run composite.mjs first)
const R = fileURLToPath(new URL('../renders/home/', import.meta.url));
const img = (f) => 'data:image/png;base64,' + readFileSync(R + f).toString('base64');
const WIDE = img('composite_den.png'); // 4:1, car at the horizontal centre
const MOB = img('crop_den_mobile.png'); // 1.25:1, car at the centre
const OUT = R + 'variants/';
mkdirSync(OUT, { recursive: true });

const css = `
:root{--mist:#EEF5F3;--den:#24483E;--text:#09221C;--muted:#3A5D54;--line:#C7D9D3;--ember:#B4432A}
*{box-sizing:border-box}html,body{margin:0}body{background:var(--mist);color:var(--text);font-family:'Instrument Sans',sans-serif}
a{color:inherit}
.header{position:relative;z-index:3;display:flex;align-items:center;gap:32px;height:var(--hh)}
.mark{font-family:Syne;font-weight:700;letter-spacing:.12em;text-decoration:none;color:var(--den);white-space:nowrap}
.pill{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px;border-radius:999px;border:1px solid var(--line);font-size:13px;font-weight:500;white-space:nowrap}
.pill span{color:var(--muted)}
.route ol{list-style:none;margin:0;padding:0;display:flex;align-items:center}
.route li{display:flex;align-items:center}
.route a{display:flex;align-items:center;gap:10px;min-height:44px;text-decoration:none;color:var(--muted);font-weight:500;font-size:15px}
.route a.on{color:var(--text);font-weight:600}
.route .seg{width:44px;height:2px;margin:0 14px;background:var(--line)}
.dot{width:8px;height:8px;border-radius:50%;border:2px solid var(--muted)}
.on .dot{width:10px;height:10px;border:0;background:var(--ember);box-shadow:0 0 14px 3px rgb(180 67 42 / .55)}
.stage{position:relative;overflow:hidden}
.stage img{position:absolute;bottom:0;height:var(--ih);left:var(--anchor);transform:translateX(-50%);max-width:none}
.fade::after{content:'';position:absolute;inset:auto 0 0 0;height:var(--fade);background:linear-gradient(to bottom, rgb(238 245 243 / 0), var(--mist))}
.eyebrow{margin:0;font-size:13px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font-family:Syne;font-weight:700;line-height:1;letter-spacing:-.015em;color:var(--den)}
.lead{margin:0;color:var(--muted);line-height:1.55}
.cta{display:flex;flex-wrap:wrap;gap:12px}
.cta a{height:50px;padding:0 22px;border-radius:999px;display:inline-flex;align-items:center;gap:10px;font-weight:600;font-size:16px;text-decoration:none}
.p{background:var(--ember);color:#fff}.s{border:1px solid var(--line);font-weight:500}
.next{display:grid;grid-template-columns:1fr 1.3fr;gap:48px;align-items:center;border-top:1px solid var(--line)}
.next h2{margin:6px 0 10px;font-family:Syne;font-weight:700;color:var(--den)}
.ph{aspect-ratio:16/10;border-radius:18px;border:1px dashed var(--muted);display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:15px}
`;
const route = (cls = '') => `<nav class="route ${cls}" aria-label="Hoofdnavigatie"><ol>${['Home', 'Over mij', 'Projecten', 'Contact']
	.map((s, i, a) => `<li><a href="#" class="${i === 0 ? 'on' : ''}"><span class="dot"></span>${s}</a>${i < a.length - 1 ? '<span class="seg"></span>' : ''}</li>`)
	.join('')}</ol></nav>`;
const arrow = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
const hero = (h1, lead, pad = '') => `<p class="eyebrow">Stop 1 van 4 · vertrek</p><h1 style="font-size:${h1}px">Andreas Schellekens</h1>
<p class="lead" style="font-size:${lead}px;max-width:620px">Ik ontwerp digitale producten met de precisie van engineering en de energie van een creatief merk.</p>
<div class="cta" style="margin-top:6px"><a class="p" href="#">Rij naar projecten ${arrow}</a><a class="s" href="#">Contact</a></div>`;
const next = (pad) => `<section class="next" style="padding:${pad}"><div><p class="eyebrow">Volgende stop · Projecten</p><h2 style="font-size:40px">Binderbase</h2>
<p class="lead" style="font-size:18px">Rebuild in Rust en Svelte. [Wat het opleverde, met een cijfer en de bron.]</p></div><div class="ph">[Screenshot Binderbase]</div></section>`;

function desktop(v, W, H) {
	const hh = 76;
	const head = (transparent) => `<header class="header" style="--hh:${hh}px;padding:0 48px;${transparent ? 'position:absolute;inset:0 0 auto 0' : ''}">
<a class="mark" href="#" style="font-size:15px">ANDREAS SCHELLEKENS</a><div style="flex:1;display:flex;justify-content:center">${route()}</div>
<span class="pill">Beweging <span>aan</span></span><a href="#" style="font-size:14px;font-weight:600;color:var(--muted);text-decoration:none">EN</a></header>`;
	const main = (top) => `<main style="max-width:1440px;margin:0 auto;padding:${top}px 48px 56px;display:flex;flex-direction:column;gap:18px">${hero(Math.round(Math.min(96, W * 0.055)), 21)}</main>`;
	if (v === 'A') {
		const sh = Math.round(H * 0.5);
		return `${head(false)}<div class="stage" style="height:${sh}px;--ih:${sh}px;--anchor:45%"><img src="${WIDE}" alt=""></div>${main(56)}${next('64px 48px')}`;
	}
	if (v === 'B') {
		const sh = Math.round(H * 0.6);
		return `<div style="position:relative">${head(true)}<div class="stage fade" style="height:${sh}px;--ih:${sh}px;--anchor:45%;--fade:${Math.round(sh * 0.07)}px"><img src="${WIDE}" alt=""></div></div>${main(24)}${next('64px 48px')}`;
	}
	// C: full viewport; landscape anchored to the bottom, hero in the sky
	const ih = Math.round(H * 0.6);
	return `<div style="position:relative;height:${H}px">${head(true)}<div class="stage fade" style="position:absolute;inset:0;--ih:${ih}px;--anchor:55%;--fade:${Math.round(ih * 0.07)}px"><img src="${WIDE}" alt=""></div>
<div style="position:relative;z-index:2;max-width:1440px;margin:0 auto;padding:${hh + Math.round(H * 0.06)}px 48px 0;display:flex;flex-direction:column;gap:16px">${hero(Math.round(Math.min(104, W * 0.058)), 21)}</div></div>${next('72px 48px')}`;
}

function mobile(v, W, H) {
	const head = (transparent) => `<header class="header" style="--hh:56px;padding:0 8px 0 20px;justify-content:space-between;${transparent ? 'position:absolute;inset:0 0 auto 0' : ''}">
<a class="mark" href="#" style="font-size:${W < 380 ? 12 : 13}px;letter-spacing:${W < 380 ? '.06em' : '.12em'}">ANDREAS SCHELLEKENS</a><span class="pill" style="font-size:12px;height:30px;padding:0 ${W < 380 ? 10 : 13}px">Beweging <span>aan</span></span></header>`;
	const mroute = `<nav class="mroute" aria-label="Hoofdnavigatie" style="padding:14px 20px 6px"><ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr)">${['Home', 'Over mij', 'Projecten', 'Contact']
		.map((s, i) => `<li><a href="#" class="${i === 0 ? 'on' : ''}" style="display:flex;flex-direction:column;align-items:center;gap:8px;min-height:52px;text-decoration:none;font-size:13px;font-weight:${i === 0 ? 600 : 500};color:var(${i === 0 ? '--text' : '--muted'})"><span class="dot"></span>${s}</a></li>`)
		.join('')}</ol></nav>`;
	const main = (top) => `<main style="padding:${top}px 20px 32px;display:flex;flex-direction:column;gap:14px">${hero(W < 380 ? 36 : 40, 17)}</main>`;
	if (v === 'A') {
		const sh = Math.round(H * 0.38);
		return `${head(false)}<div class="stage" style="height:${sh}px;--ih:${sh}px;--anchor:50%"><img src="${MOB}" alt=""></div><div style="border-bottom:1px solid var(--line)">${mroute}</div>${main(22)}`;
	}
	if (v === 'B') {
		const sh = Math.round(H * 0.44);
		return `<div style="position:relative">${head(true)}<div class="stage fade" style="height:${sh}px;--ih:${sh}px;--anchor:50%;--fade:${Math.round(sh * 0.1)}px"><img src="${MOB}" alt=""></div></div>${mroute}${main(14)}`;
	}
	const ih = Math.round(H * 0.4);
	return `<div style="position:relative">${head(true)}<div style="padding:72px 20px 0;display:flex;flex-direction:column;gap:12px;position:relative;z-index:2">${hero(W < 380 ? 36 : 40, 16)}</div>
<div class="stage fade" style="height:${ih}px;--ih:${ih}px;--anchor:50%;--fade:${Math.round(ih * 0.1)}px;margin-top:-8px"><img src="${MOB}" alt=""></div></div>${mroute}`;
}

const VPS = [[1920, 1080, desktop], [1440, 900, desktop], [390, 844, mobile], [360, 800, mobile]];
const b = await chromium.launch();
for (const v of ['A', 'B', 'C']) {
	for (const [W, H, fn] of VPS) {
		const p = await b.newPage({ viewport: { width: W, height: H } });
		await p.setContent(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Syne:wght@700&display=swap" rel="stylesheet"><style>${css}</style></head><body>${fn(v, W, H)}</body></html>`, { waitUntil: 'networkidle' });
		const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		await p.screenshot({ path: `${OUT}${v}_${W}.png` });
		await p.screenshot({ path: `${OUT}${v}_${W}_full.png`, fullPage: true });
		if (over > 0) console.log(`overflow ${v} ${W}: ${over}px`, await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".stage")).slice(0, 4).map((e) => e.tagName + "." + e.className + " " + Math.round(e.getBoundingClientRect().right))));
		await p.close();
	}
}
const pic = (f, w) => `<img src="data:image/png;base64,${readFileSync(OUT + f).toString('base64')}" style="width:${w}px;display:block;border:1px solid #aaa">`;
const label = { A: 'A · venster', B: 'B · naadloze band', C: 'C · volledig scherm (Home)' };
const sheet = async (file, W, cells) => {
	const s = await b.newPage({ viewport: { width: W, height: 600 } });
	await s.setContent(`<body style="margin:0;padding:16px;background:#dcdcdc;font:600 15px system-ui;display:flex;gap:16px;align-items:flex-start">${cells}</body>`);
	await s.screenshot({ path: OUT + file, fullPage: true }); await s.close();
};
await sheet('sheet_desktop.png', 1890, ['A', 'B', 'C'].map((v) => `<div><div style="margin-bottom:8px">${label[v]} · 1440</div>${pic(`${v}_1440.png`, 600)}</div>`).join(''));
await sheet('sheet_mobile.png', 1300, ['A', 'B', 'C'].map((v) => `<div><div style="margin-bottom:8px">${label[v]} · 390</div>${pic(`${v}_390.png`, 390)}</div>`).join(''));
await b.close();
console.log('ok');
