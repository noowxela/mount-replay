// Extra smoke assertions for rules that used to live only in AGENTS.md / SDDs:
// reduced motion, client-side media, panel chrome, and placement boundaries.
import { writeFileSync } from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function jpegWithExif({ when, lat, lon }) {
  const dt = Buffer.from(when + '\0', 'latin1');
  const e = (b, o, tag, type, n, v) => { b.writeUInt16BE(tag, o); b.writeUInt16BE(type, o + 2); b.writeUInt32BE(n, o + 4); b.writeUInt32BE(v, o + 8); };
  const hasGps = lat != null && lon != null;
  const ifd0 = Buffer.alloc(2 + (hasGps ? 2 : 1) * 12 + 4);
  const exif = Buffer.alloc(2 + 12 + 4);
  const gps = hasGps ? Buffer.alloc(2 + 4 * 12 + 4) : Buffer.alloc(0);
  const o0 = 8, oE = o0 + ifd0.length, oG = oE + exif.length, oDt = oG + gps.length, oLat = oDt + dt.length, oLon = oLat + 24;
  ifd0.writeUInt16BE(hasGps ? 2 : 1, 0); e(ifd0, 2, 0x8769, 4, 1, oE);
  if (hasGps) e(ifd0, 14, 0x8825, 4, 1, oG);
  exif.writeUInt16BE(1, 0); e(exif, 2, 0x9003, 2, dt.length, oDt);
  if (hasGps) {
    gps.writeUInt16BE(4, 0); e(gps, 2, 1, 2, 2, 0x4e000000); e(gps, 14, 2, 5, 3, oLat); e(gps, 26, 3, 2, 2, 0x45000000); e(gps, 38, 4, 5, 3, oLon);
  }
  const rat = (deg) => { const b = Buffer.alloc(24); const d = Math.floor(deg), m = Math.floor((deg - d) * 60), sec = Math.round(((deg - d) * 60 - m) * 60 * 1e4); [d, 1, m, 1, sec, 1e4].forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; };
  const tiff = Buffer.concat([Buffer.from('MM\0\x2a\0\0\0\x08', 'latin1'), ifd0, exif, gps, dt, hasGps ? rat(lat) : Buffer.alloc(0), hasGps ? rat(lon) : Buffer.alloc(0)]);
  const app1 = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]); const len = Buffer.alloc(2); len.writeUInt16BE(app1.length + 2);
  const px = Buffer.from('ffd8ffdb004300080606070605080707070909080a0c140d0c0b0b0c1912130f141d1a1f1e1d1a1c1c20242e2720222c231c1c2837292c30313434341f27393d38323c2e333432ffc0000b080001000101011100ffc4001f0000010501010101010100000000000000000102030405060708090a0bffc400b5100002010303020403050504040000017d01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9faffda0008010100003f00fbd3ffd9', 'hex');
  return Buffer.concat([px.subarray(0, 2), Buffer.from([0xff, 0xe1]), len, app1, px.subarray(2)]);
}

function allowedUrl(url, origin) {
  if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('about:')) return true;
  try { return new URL(url).origin === origin; } catch { return false; }
}

async function open(browser, base, name, q, vp, extra = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: vp.width < 500 ? 3 : 1, isMobile: vp.width < 500, hasTouch: vp.width < 500, ...extra });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${name}] ${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`[${name}] pageerror: ${e.message}`));
  await p.goto(`${base}?${q}`, { waitUntil: 'networkidle', timeout: 120000 });
  await p.waitForFunction(() => window.__mr?.ready, null, { timeout: 60000 });
  return { ctx, p, errors };
}

export async function runRuleChecks({ browser, base, bad, errors, out }) {
  const origin = new URL(base).origin;

  // Reduced motion: no autoplay, no scan sweep, instant camera.
  {
    const { ctx, p, errors: e } = await open(browser, base, 'reduced', 'lang=en', { width: 1440, height: 900 }, { reducedMotion: 'reduce' });
    errors.push(...e);
    const c0 = await p.evaluate(() => window.__mr.clock);
    await sleep(1500);
    const state = await p.evaluate(() => ({
      clock: window.__mr.clock,
      paused: document.getElementById('replay-status')?.classList.contains('paused'),
      play: document.getElementById('play')?.textContent,
      scan: window.__mr.view.scanAlt,
    }));
    if (!(Math.abs(state.clock - c0) < 0.05)) bad.push(`reduced motion still autoplays (clock ${c0} -> ${state.clock})`);
    if (!state.paused) bad.push('reduced motion: replay status is not paused');
    if (state.scan != null) bad.push(`reduced motion: scan sweep still running (${state.scan})`);
    await p.click('[data-view="top"]');
    const cam = await p.evaluate(() => ({ view: window.__mr.view.view, tween: window.__mr.view.tween }));
    if (cam.view !== 'top' || cam.tween) bad.push(`reduced motion: camera move was not instant (${JSON.stringify(cam)})`);
    await ctx.close();
  }

  // Privacy: importing a photo must not leave the origin.
  {
    const { ctx, p, errors: e } = await open(browser, base, 'privacy', 'lang=en&autoplay=0', { width: 1440, height: 900 });
    errors.push(...e);
    const leaked = [];
    p.on('request', (r) => { if (!allowedUrl(r.url(), origin)) leaked.push(r.url()); });
    const f = `${out}/_privacy.jpg`; writeFileSync(f, jpegWithExif({ when: '2024:05:11 09:40:00' }));
    await p.evaluate(() => { for (const id of ['aside-tab', 'bottom-tab']) { const b = document.getElementById(id); if (b?.getAttribute('aria-expanded') === 'false') b.click(); } });
    await p.setInputFiles('#file', f);
    await p.waitForFunction(() => window.__mr.media().some((m) => m.name === '_privacy.jpg'), null, { timeout: 20000 });
    await sleep(500);
    if (leaked.length) bad.push(`privacy: import made off-origin requests: ${leaked.join(', ')}`);
    await ctx.close();
  }

  // Panel chrome from the implemented SDDs.
  {
    const labels = {
      en: ['01 Record', '02 Checkpoints', '05 Photos', '04 Location', '06 Credits'],
      zh: ['01 记录', '02 检查点', '05 照片', '04 位置', '06 致谢'],
      ms: ['01 Rekod', '02 Pusat', '05 Foto', '04 Lokasi', '06 Kredit'],
    };
    for (const [lg, want] of Object.entries(labels)) {
      const { ctx, p, errors: e } = await open(browser, base, `panels-${lg}`, `lang=${lg}&autoplay=0`, { width: 1440, height: 900 });
      errors.push(...e);
      const closed = await p.evaluate(() => ({
        aside: document.getElementById('aside-tab')?.getAttribute('aria-expanded'),
        chart: document.getElementById('bottom-tab')?.getAttribute('aria-expanded'),
        asideClosed: document.querySelector('.layout')?.classList.contains('aside-closed'),
        chartClosed: document.querySelector('.bottom')?.classList.contains('chart-closed'),
      }));
      if (closed.aside !== 'false' || closed.chart !== 'false' || !closed.asideClosed || !closed.chartClosed) bad.push(`${lg}: reload did not start with aside and chart closed (${JSON.stringify(closed)})`);
      await p.evaluate(() => { for (const id of ['aside-tab', 'bottom-tab']) { const b = document.getElementById(id); if (b?.getAttribute('aria-expanded') === 'false') b.click(); } });
      await sleep(300);
      const ui = await p.evaluate(() => ({
        labels: [...document.querySelectorAll('.panels button')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()),
        world: document.querySelector('[data-i="world"]')?.textContent,
        malaysia: document.querySelector('[data-i="malaysia"]')?.textContent,
        locInBottom: !!document.querySelector('.bottom #panel-loc'),
        locInAside: !!document.querySelector('#side #panel-loc'),
        aside: document.getElementById('aside-tab')?.getAttribute('aria-expanded'),
        chart: document.getElementById('bottom-tab')?.getAttribute('aria-expanded'),
      }));
      if (ui.labels.join('|') !== want.join('|')) bad.push(`${lg}: panel labels ${JSON.stringify(ui.labels)}`);
      if (ui.aside !== 'true' || ui.chart !== 'true') bad.push(`${lg}: tabs did not set aria-expanded true`);
      if (!ui.locInBottom || ui.locInAside) bad.push(`${lg}: 04 Location is not beside the chart`);
      if (lg === 'en' && (ui.world !== 'World' || ui.malaysia !== 'Malaysia')) bad.push(`en: location labels ${ui.world} / ${ui.malaysia}`);
      if (lg === 'zh' && (ui.world !== '世界' || ui.malaysia !== '马来西亚')) bad.push(`zh: location labels ${ui.world} / ${ui.malaysia}`);
      if (lg === 'ms' && (ui.world !== 'Dunia' || ui.malaysia !== 'Malaysia')) bad.push(`ms: location labels ${ui.world} / ${ui.malaysia}`);
      await ctx.close();
    }
    const { ctx, p, errors: e } = await open(browser, base, 'panels-390', 'lang=en&autoplay=0', { width: 390, height: 844 });
    errors.push(...e);
    const mobile = await p.evaluate(() => {
      const brand = document.querySelector('.brand')?.getBoundingClientRect();
      const langs = document.querySelector('.langs')?.getBoundingClientRect();
      const buttons = [...document.querySelectorAll('.panels button')].map((b) => b.getBoundingClientRect());
      const overlap = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      return { brandLang: overlap(brand, langs), overflow: document.documentElement.scrollWidth - innerWidth, n: buttons.length };
    });
    if (mobile.n !== 5) bad.push(`390px: expected 5 panel toggles, got ${mobile.n}`);
    if (mobile.overflow > 1) bad.push(`390px: horizontal overflow ${mobile.overflow}px`);
    await ctx.close();
  }

  // Placement boundaries: GPS farther than 300 m stays unplaced; no-GPS time uses a 90 min margin.
  {
    const { ctx, p, errors: e } = await open(browser, base, 'place', 'lang=en&autoplay=0', { width: 1440, height: 900 });
    errors.push(...e);
    const files = {
      '_far.jpg': jpegWithExif({ when: '2024:05:11 13:05:00', lat: 6.08, lon: 116.5658497 }),
      '_early.jpg': jpegWithExif({ when: '2024:05:11 06:30:00' }),
      '_tooearly.jpg': jpegWithExif({ when: '2024:05:11 06:29:00' }),
      '_lateok.jpg': jpegWithExif({ when: '2024:05:12 15:30:00' }),
      '_toolate.jpg': jpegWithExif({ when: '2024:05:12 15:31:00' }),
    };
    const paths = Object.entries(files).map(([name, buf]) => { const f = `${out}/${name}`; writeFileSync(f, buf); return f; });
    await p.evaluate(() => { for (const id of ['aside-tab', 'bottom-tab']) { const b = document.getElementById(id); if (b?.getAttribute('aria-expanded') === 'false') b.click(); } });
    await p.fill('#day1', '2024-05-11');
    await p.dispatchEvent('#day1', 'change');
    await p.setInputFiles('#file', paths);
    await p.waitForFunction(() => window.__mr.media().length >= 5, null, { timeout: 20000 });
    const how = Object.fromEntries(await p.evaluate(() => window.__mr.media().map((m) => [m.name, m.how])));
    if (how['_far.jpg'] !== 'offtrail') bad.push(`GPS >300 m should be offtrail: ${how['_far.jpg']}`);
    if (how['_early.jpg'] !== 'time') bad.push(`06:30 (90 min before start) should snap by time: ${how['_early.jpg']}`);
    if (how['_tooearly.jpg'] !== 'late') bad.push(`06:29 should be outside the 90 min margin: ${how['_tooearly.jpg']}`);
    if (how['_lateok.jpg'] !== 'time') bad.push(`15:30 (90 min after finish) should snap by time: ${how['_lateok.jpg']}`);
    if (how['_toolate.jpg'] !== 'late') bad.push(`15:31 should be outside the 90 min margin: ${how['_toolate.jpg']}`);
    await ctx.close();
  }
}
