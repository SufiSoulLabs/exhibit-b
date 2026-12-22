#!/usr/bin/env node
// Render an episode to MP4, or stills for checking.
//   node engine/render.js episodes/ep001                 -> build/reel.mp4
//   node engine/render.js episodes/ep001 --stills 1,6.5   -> build/still_<t>.png
//   node engine/render.js episodes/ep001 --audio-only     -> rebuild build/mix.wav only
//   node engine/render.js episodes/ep001 --audit-all      -> layout audit every 0.5 s -> build/audit_full.json
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
// the house fonts load from node_modules (not in git): without `npm install` the browser silently falls back to a
// default serif and the whole reel renders off-brand (ep006 test run, 12.07.26). Refuse to render instead.
{ const html = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
  const missing = [...html.matchAll(/url\('\.\.\/(node_modules\/[^']+)'\)/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) { console.error(`ERROR: ${missing.length} house font file(s) missing (e.g. ${missing[0]}). Run \`npm install\` in the repo root, then render again.`); process.exit(1); } }
const ep = path.resolve(process.argv[2]);
const args = process.argv.slice(3);
const flag = f => args.includes(f);
const stillsArg = flag('--stills') ? args[args.indexOf('--stills') + 1] : null;
const until = flag('--until') ? Number(args[args.indexOf('--until') + 1]) : null;   // render only 0..until s (prototypes)
// --redo 3,4 (line numbers) or --redo 12.5-18 (seconds): re-render only those frames (+0.5 s each side) over the frames
// the last full render kept in build/frames, then re-grade and re-encode. A fix costs minutes, not a full render.
const redoArg = flag('--redo') ? args[args.indexOf('--redo') + 1] : null;
const WORKERS = Number(process.env.WORKERS || Math.max(1, Math.min(3, require('os').cpus().length)));   // 3 thrashed a 2-vCPU VM
process.stdout.on('error', () => {}); process.stderr.on('error', () => {});   // a closed tool pipe (EPIPE) must not kill a render
const build = path.join(ep, 'build');
const EP = JSON.parse(fs.readFileSync(path.join(ep, 'episode.json'), 'utf8'));
const TL = JSON.parse(fs.readFileSync(path.join(build, 'timeline.json'), 'utf8'));
// EP.score: an original score composed to this episode's timeline (engine/score.py -> build/score.wav) replaces the beds
const MUSIC = EP.score ? path.join(build, 'score.wav') : path.join(ROOT, 'assets/music', EP.music || 'bed01.mp3');
// optional second score for the noir act: the music changes world with the picture, on the cut
const MUSIC_NOIR = EP.music_noir && !EP.score ? path.join(ROOT, 'assets/music', EP.music_noir) : null;

// Serve the repo over http so CSS masks / images are same-origin.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const MISSING = new Set();
process.on('exit', () => { if (MISSING.size) { process.exitCode = 1; } if (MISSING.size) console.error('MISSING IMAGES (rendered as broken):\n  ' + [...MISSING].join('\n  ') + '\nCopy the props into assets/props/ and re-render.'); });
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) {
        if (/\.(png|jpe?g|webp)$/i.test(f)) MISSING.add(path.relative(ROOT, f));   // a prop that isn't there
        rsp.writeHead(404); return rsp.end();
      }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/engine/page.html`);
  await page.addScriptTag({ content: `window.EP=${JSON.stringify(EP)};window.TL=${JSON.stringify(TL)};` });
  // an episode is a plan of library devices (engine/devices.js); a legacy episode ships its own scenes.js
  if (EP.plan) await page.addScriptTag({ path: path.join(ROOT, 'engine/devices.js') });
  else await page.addScriptTag({ path: path.join(ep, 'scenes.js') });
  await page.evaluate(() => document.fonts.ready);
  // warm every image so no frame catches one half-loaded
  await page.evaluate(async T => { for (let t = 0; t < T; t += .5) renderAt(t); await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }, TL.duration);
  await page.waitForTimeout(300);
  if (errors.length) throw new Error(errors.join('\n'));
  return page;
}

// Layout audit of the frame on screen (12.12.26, after the video-agent repo's DOM telemetry): reads where every
// picture and piece of text actually sits. Stage coordinates (1080 x 1920). Flags what the stills check by eye.
function audit() {
  const st = document.getElementById('stage'), R = st.getBoundingClientRect(), k = 1080 / R.width;
  const conv = r => ({ x: (r.left - R.left) * k, y: (r.top - R.top) * k, w: r.width * k, h: r.height * k });
  const box = el => conv(el.getBoundingClientRect());
  const shown = el => { for (let e = el; e && e !== st; e = e.parentElement) { const c = getComputedStyle(e);
    if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .15) return false; } return true; };
  const vis = b => Math.max(0, Math.min(1080, b.x + b.w) - Math.max(0, b.x)) * Math.max(0, Math.min(1920, b.y + b.h) - Math.max(0, b.y));
  const frac = b => vis(b) / Math.max(1, b.w * b.h);
  const flags = [], SET = /^(desk|desk_[a-z]+|mascot_bust|lamp|bg_[a-z_]+|stamper)$/;
  const imgs = [...st.querySelectorAll('img')].filter(shown);
  imgs.forEach(i => { if (i.complete && i.naturalWidth === 0) flags.push('broken image ' + i.src.split('/').pop()); });
  const props = imgs.map(i => ({ name: decodeURIComponent(i.src.split('/').pop().replace(/\.png.*$/, '')), el: i, ...box(i) }))
    .filter(p => frac(p) > .5 && p.w > 30 && !SET.test(p.name));
  const by = {}; props.forEach(p => { (by[p.name] = by[p.name] || []).push(p); });
  Object.entries(by).forEach(([n, ps]) => { const big = ps.filter(p => vis(p) > 1080 * 1920 * .01);
    if (big.length === 2 && Math.abs(big[0].x - big[1].x) + Math.abs(big[0].y - big[1].y) > 40)
      flags.push(`${n} shown twice (x ${big.map(p => Math.round(p.x)).join(' and ')})`); });
  // the hero: the largest visible prop or document (documents are slip() sheets, marked data-doc)
  const docs = [...st.querySelectorAll('[data-doc]')].filter(shown).map(e => ({ name: 'document', ...box(e) }));
  const hero = [...props.filter(p => !/coin|chip/.test(p.name)), ...docs].sort((a, b) => vis(b) - vis(a))[0];
  // text, measured by its letters (a Range), not its container
  const texts = [], w = document.createTreeWalker(st, NodeFilter.SHOW_TEXT);
  // typed() fill-ins set one glyph per span (ep017 audit: the document's figures were invisible to every check):
  // a run of one-glyph spans is measured as one word, through its parent
  const runs = new Set();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    let node = n, txt = n.nodeValue.trim();
    if (txt.length < 2) { const g = n.parentElement && n.parentElement.parentElement;
      if (!g || runs.has(g) || g === st || g.children.length < 2 || [...g.children].some(c => c.textContent.trim().length > 1)) continue;
      runs.add(g); node = g; txt = g.textContent.trim(); if (txt.length < 2) continue; }
    const el = node.nodeType === 1 ? node.children[0] : node.parentElement;
    if (!shown(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(node); const b = conv(rg.getBoundingClientRect());
    // fs: the type size as seen (computed size x every transform on the way up: camera zoom, scale-ins)
    const sc = el.offsetWidth ? el.getBoundingClientRect().width * k / el.offsetWidth : 1;
    if (b.w > 2 && b.h > 2 && frac(b) > 0) texts.push({ s: txt.slice(0, 24), full: txt.replace(/\s/g, ''), fs: parseFloat(getComputedStyle(el).fontSize) * sc, el, ...b });
  }
  // what is actually painted on top at a point: the whole paint stack, pointer-events forced on (props inherit 'none'),
  // minus decorative layers (light, vignette, glints: elements that set pointer-events:none themselves) unless a picture
  const force = document.createElement('style'); force.textContent = '#stage, #stage * { pointer-events: auto !important }';
  document.head.appendChild(force);
  const deco = e => e.tagName !== 'IMG' && !!e.closest && (() => { for (let x = e; x && x !== st; x = x.parentElement) if (x.style && x.style.pointerEvents === 'none') return true; return false; })();
  const stack = (x, y) => document.elementsFromPoint(R.left + x / k, R.top + y / k).filter(e => st.contains(e) && e !== st && !deco(e));
  const rel = (e, t) => e === t || e.contains(t) || t.contains(e);
  const seen = b => { const x = Math.max(0, b.x) + (Math.min(1080, b.x + b.w) - Math.max(0, b.x)) / 2, y = Math.max(0, b.y) + (Math.min(1920, b.y + b.h) - Math.max(0, b.y)) / 2;
    const s = stack(x, y); return !s.length || rel(s[0], b.el) || s[0].nodeName === 'SPAN' && b.el.contains(s[0]); };
  // a document parked half off-frame is staging (ep005 keeps the old slip at the edge), not a cut
  const parked = b => { const d = b.el.closest('[data-doc]'); return d && frac(box(d)) < .7; };
  texts.forEach(b => { if (frac(b) > .6 && frac(b) < .999 && !parked(b) && seen(b)) flags.push(`text "${b.s}" cut by the frame edge`); });
  // the figures cut from the voice must stay readable on screen (owner 14.12.26): no listed figure under 19 px type
  const FIG = (window.EP && EP.figures) ? [EP.figures.headline, ...(EP.figures.screen || [])].map(f => String(f).replace(/\s/g, '')) : [];
  texts.forEach(b => { if (frac(b) > .9 && b.fs < 18.5 && FIG.some(f => b.full.includes(f)) && seen(b))
    flags.push(`figure "${b.s}" is ${b.fs.toFixed(1)} px type on screen (19 px minimum)`); });
  // Instagram draws its like / comment / share buttons over the right edge, about x 975+ and y 1000-1750
  texts.forEach(b => { if (frac(b) > .9 && b.x + b.w > 975 && b.y + b.h > 1000 && b.y < 1750 && seen(b))
    flags.push(`text "${b.s}" under Instagram's buttons (right edge x ${Math.round(b.x + b.w)})`); });
  // a prop's painted pixels over readable text, or a quarter of it under Instagram's buttons (ep017: an open shackle hid
  // a row and its source line, and audit saw nothing). Measured on the prop's opaque area, not its transparent PNG box.
  const tight = p => { const i = p.el; if (i._ab === undefined) { i._ab = null; try {
      const c = document.createElement('canvas'), N = 48; c.width = c.height = N; const g = c.getContext('2d');
      g.drawImage(i, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 60) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      if (x1 >= 0) i._ab = [x0 / N, y0 / N, (x1 + 1) / N, (y1 + 1) / N]; } catch (e) { i._ab = [0, 0, 1, 1]; } }
    const a = i._ab; return a && { x: p.x + a[0] * p.w, y: p.y + a[1] * p.h, w: (a[2] - a[0]) * p.w, h: (a[3] - a[1]) * p.h }; };
  props.forEach(p => { const t = tight(p); if (!t) return;
    const zx = Math.max(0, t.x + t.w - Math.max(975, t.x)), zy = Math.max(0, Math.min(1750, t.y + t.h) - Math.max(1000, t.y));
    if (zx * zy > .25 * t.w * t.h) flags.push(`${p.name} under Instagram's buttons (right edge x ${Math.round(t.x + t.w)})`);
    texts.forEach(b => { if (frac(b) < .9 || b.fs < 14) return;
      const x0 = Math.max(t.x, b.x), y0 = Math.max(t.y, b.y), ox = Math.min(t.x + t.w, b.x + b.w) - x0, oy = Math.min(t.y + t.h, b.y + b.h) - y0;
      if (ox <= 0 || oy <= 0 || ox * oy < .45 * b.w * b.h) return;
      const s = document.elementsFromPoint(R.left + (x0 + ox / 2) / k, R.top + (y0 + oy / 2) / k), ip = s.indexOf(p.el), it = s.findIndex(e => rel(e, b.el));
      if (ip >= 0 && (it < 0 || ip < it)) flags.push(`${p.name} covers text "${b.s}"`); }); });
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (a.s !== b.s && Math.max(a.h, b.h) < 2.5 * Math.min(a.h, b.h) && ox > 4 && oy > .35 * Math.min(a.h, b.h) && ox * oy > .5 * Math.min(a.w * a.h, b.w * b.h) && frac(a) > .9 && frac(b) > .9) {
      const top = stack(Math.max(a.x, b.x) + ox / 2, Math.max(a.y, b.y) + oy / 2)[0];   // only if one of the two is what shows there
      if (!top || rel(top, a.el) || rel(top, b.el)) flags.push(`text over text: "${a.s}" / "${b.s}"`); } }
  force.remove();
  return { hero: hero ? { name: hero.name, w: Math.round(Math.min(hero.w, 1080)), h: Math.round(Math.min(hero.h, 1920)),
           area_pct: +(100 * vis(hero) / (1080 * 1920)).toFixed(1) } : null,
           props: props.length, texts: texts.length, flags: [...new Set(flags)].slice(0, 12) };
}

async function shot(page, t, file, type = 'jpeg') {
  await page.evaluate(t => renderAt(t), t);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : i.decode().catch(() => {}))));
  // one DevTools capture of the stage's fixed box, no per-frame element lookup (13.12.26: pixel-identical, ~23% faster)
  if (!page._cdp) { page._cdp = await page.context().newCDPSession(page); page._clip = { ...(await (await page.$('#stage')).boundingBox()), scale: 1 }; }
  const r = await page._cdp.send('Page.captureScreenshot', { format: type, ...(type === 'jpeg' ? { quality: 98 } : {}), clip: page._clip, optimizeForSpeed: true });
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
}

// Begin-frame capture (13.12.26, from givemotion via social-media-video-agent): Chrome's headless shell draws one frame
// on request and hands it back, instead of a screenshot of a page that draws on its own. ~2x faster on ep015, and
// byte-identical to shot() on the hook, the pan and the noir act. CAPTURE=screenshot keeps the old path.
// Audit sweep (#12, 22.12.26): the beat stills miss anything that enters between samples (ep018's funnel arrived
// after line 8's still, under IG's buttons). Audit every `step` s of the reel; flags go to build/audit_full.json,
// and qc.py fails on any.
async function auditSweep(browser, port, step = .5) {
  const page = await openPage(browser, port), out = [];
  for (let t = 0; t < TL.duration; t += step) {
    await page.evaluate(t => renderAt(t), t);
    await page.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : i.decode().catch(() => {}))));
    const a = await page.evaluate(audit);
    if (!a.flags.length) continue;
    // a flag counts only if it is still there 0.25 s later: a prop or tag sliding through the edge is motion, not a
    // defect (calibrated 22.12.26: ep016's tag crossing at 18.5 s lasts 0.2 s; ep005's odometer drum mid-roll)
    await page.evaluate(t => renderAt(t), t + .25);
    const b = new Set((await page.evaluate(audit)).flags), keep = a.flags.filter(f => b.has(f));
    if (keep.length) out.push({ t: +t.toFixed(2), flags: keep });
  }
  await page.close();
  fs.writeFileSync(path.join(build, 'audit_full.json'), JSON.stringify(out, null, 1));
  console.log(`audit sweep: ${out.length} moment(s) flagged every ${step}s -> build/audit_full.json` + out.map(o => `\n   ${o.t}s ${o.flags.join('; ')}`).join(''));
}
async function bfPage(port) {
  const { FramePage, findChrome } = await import(require('url').pathToFileURL(path.join(ROOT, 'node_modules/givemotion/src/browser.js')).href);
  if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync('/opt/pw-browsers')) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const chrome = findChrome(process.env.BF_CHROME || undefined);
  if (!chrome || chrome.kind !== 'shell') throw new Error('no chrome-headless-shell');
  const fp = new FramePage({ chrome, width: 1080, height: 1920, capture: 'beginframe', timeoutMs: 120000 });
  await fp.start();
  if (fp.mode !== 'beginframe') { await fp.close(); throw new Error('begin-frame capture refused'); }
  const loaded = fp.browser.once('Page.loadEventFired', fp.sessionId, 60000);
  await fp.s('Page.navigate', { url: `http://127.0.0.1:${port}/engine/page.html` });
  let ok = false; loaded.then(() => ok = true);
  while (!ok) { await fp._beginFrame(false); await new Promise(r => setTimeout(r, 5)); }
  await fp.evaluate(`window.EP=${JSON.stringify(EP)};window.TL=${JSON.stringify(TL)};1`);
  await fp.evaluate(fs.readFileSync(EP.plan ? path.join(ROOT, 'engine/devices.js') : path.join(ep, 'scenes.js'), 'utf8') + '\n;1');
  await fp.evaluate(`(async()=>{await document.fonts.ready;for(let t=0;t<${TL.duration};t+=.5)renderAt(t);await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));return 1})()`);
  const st = JSON.parse(await fp.evaluate(`JSON.stringify((r=>({x:r.x,y:r.y,w:r.width,h:r.height}))(document.getElementById('stage').getBoundingClientRect()))`));
  if (Math.round(st.x) || Math.round(st.y) || Math.round(st.w) !== 1080 || Math.round(st.h) !== 1920) { await fp.close(); throw new Error('stage is not the full 1080x1920 window'); }
  if (fp.errors.length) { await fp.close(); throw new Error(fp.errors.map(e => e.message).join('; ')); }
  return {
    shot: async (t, file) => {
      await fp.evaluate(`renderAt(${t});Promise.all([...document.images].map(i=>i.complete?0:i.decode().catch(()=>{}))).then(()=>1)`);
      fs.writeFileSync(file, await fp.capture('jpeg', 98));
    },
    close: () => fp.close(),
  };
}

// ---------- audio: narration + music bed + Foley ----------
function mixAudio(cues) {
  const dur = TL.duration, out = path.join(build, 'mix.wav');
  const inputs = ['-i', path.join(build, 'vo.wav'), '-stream_loop', '-1', '-i', MUSIC];
  // a cue with no take anywhere (e.g. flare.wav when the licensed match was not downloaded) is dropped with a warning,
  // not fatal: the reel still renders (owner 12.07.26: portable outside Claude)
  const has = n => fs.existsSync(path.join(build, 'sfx', n + '.wav')) || fs.existsSync(path.join(ROOT, 'assets/sfx', n + '.wav'));
  const missing = [...new Set(cues.filter(c => !has(c.sfx)).map(c => c.sfx))];
  if (missing.length) console.warn('WARNING: no sound file for cue(s) ' + missing.join(', ') + ': skipped (run make_burn.py for flare/burn)');
  cues = cues.filter(c => has(c.sfx));
  const sfxNames = [...new Set(cues.map(c => c.sfx))];
  // a per-episode take (build/sfx/<name>.wav) wins over the house library: licensed recordings (Epidemic Sound,
// licensed per video) live only in that episode's build/ and are never committed or reused across episodes
sfxNames.forEach(n => { const own = path.join(build, 'sfx', n + '.wav');
  inputs.push('-i', fs.existsSync(own) ? own : path.join(ROOT, 'assets/sfx', n + '.wav')); });
  // music: low bed, fades in; dead-silent "vacuum" before the noir twist; bass removed in the coda
  // the music clears 0.3 s before the end stamp (a gap is how the ear finds the hit); else it fades at the end
  const endStamp = cues.find(c => c.dry && c.sfx === 'stamp');
  const musicEnd = endStamp ? endStamp.t - .3 : dur - .1;
  // EP.music_backtime (a licensed track with a real ending): start the track so its own last note lands on musicEnd and
  // play it once, unlooped, from frame 0; the reel opens mid-track (motion-video-kit audio.md, back-timing). The
  // house beds are loops with no ending: leave this off for them.
  let endFade = .25;
  if (EP.music_backtime && !EP.score) {
    const L = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', MUSIC]).toString());
    if (L >= musicEnd) { inputs.splice(2, 2, '-ss', (L - musicEnd).toFixed(3)); endFade = .05; }
    else console.warn(`WARNING: music_backtime: the track (${L.toFixed(1)} s) is shorter than the reel; looping instead`);
  }
  let vol = `volume=${EP.score ? (EP.score.gain ?? .25) : .17}`;   // the score is matched to the beds' loudness in the mix
  const fx = [];
  TL.lines.forEach((l, i) => {
    if (l.vacuum_after) {
      const a = (TL.lines[i + 1] ? TL.lines[i + 1].start : l.next) - l.vacuum_after, b = a + l.vacuum_after;
      fx.push(`volume=enable='between(t,${(a - .08).toFixed(3)},${b.toFixed(3)})':volume=0`);
    }
  });
  const coda = TL.lines.find(l => l.coda);
  const codaHp = '';   // (the coda high-pass thinned the piano down to its hiss)
  const noirL = TL.lines.filter((l, i) => EP.lines[i].noir);
  const nA0 = noirL.length ? noirL[0].start : 1e9, nB0 = noirL.length ? noirL[noirL.length - 1].next : 1e9;
  const fl = [];
  let src = '[1:a]';
  if (MUSIC_NOIR && noirL.length) {
    const ni = 2 + sfxNames.length;
    inputs.push('-stream_loop', '-1', '-i', MUSIC_NOIR);
    const ms = Math.round(nA0 * 1000);
    fl.push(`[1:a]atrim=0:${dur.toFixed(3)},asetpts=N/SR/TB,volume='1-between(t,${nA0.toFixed(3)},${nB0.toFixed(3)})-between(t,${nB0.toFixed(3)},${(nB0 + .5).toFixed(3)})*(1-(t-${nB0.toFixed(3)})/0.5)':eval=frame[mp]`);
    // the noir track opens with ~6.5 s of hiss wash; enter on its first clean downbeat (reads as static otherwise)
    const nIn = EP.music_noir_in ?? 20.03;
    fl.push(`[${ni}:a]atrim=${nIn.toFixed(3)}:${(nIn + nB0 - nA0 + .4).toFixed(3)},asetpts=N/SR/TB,afade=t=in:d=0.03,afade=t=out:st=${(nB0 - nA0 - .05).toFixed(3)}:d=0.3,adelay=${ms}|${ms},apad=whole_dur=${dur.toFixed(3)}[mn]`);
    fl.push(`[mp][mn]amix=inputs=2:normalize=0,atrim=0:${dur.toFixed(3)}[mus]`);
    src = '[mus]';
  }
  fl.push(`${src}atrim=0:${dur.toFixed(3)},asetpts=N/SR/TB,${vol}${fx.length ? ',' + fx.join(',') : ''}${codaHp},afade=t=in:d=0.6,afade=t=out:st=${(musicEnd - endFade).toFixed(3)}:d=${endFade}[m]`);
  // Foley bus: every cue placed in time, then one shared "room" so the recorded sounds sit
  // in the same space, high-passed so they never fight the score's low end.
  const fxIn = [], dryIn = [];   // dry cues (the end stamp's thump, the whisper) skip the bus high-pass and room
  cues.forEach((c, j) => {
    const idx = 2 + sfxNames.indexOf(c.sfx), ms = Math.max(0, Math.round(c.t * 1000));
    fl.push(`[${idx}:a]volume=${(c.gain - 14).toFixed(1)}dB,adelay=${ms}|${ms}[s${j}]`);
    (c.dry ? dryIn : fxIn).push(`[s${j}]`);
  });
  // room tone: the third layer (ambience under foley and music). A quiet paper-office air in daylight,
  // a lower, darker room in noir. The noir room arrives with the loupe (a J-cut into the next world).
  // Both drop out in each vacuum, so the silences are real.
  const lp = TL.lines.findIndex((l, i) => (EP.lines[i].seam === 'loupe'));
  const noirLines = TL.lines.filter((l, i) => EP.lines[i].noir);
  const nA = noirLines.length ? (lp >= 0 ? TL.lines[lp].next - ((EP.lines[lp].loupe || {}).lead || .6) : noirLines[0].start) : 1e9;
  const nB = noirLines.length ? noirLines[noirLines.length - 1].next : 1e9;
  const vac = TL.lines.filter(l => l.vacuum_after).map(l => { const b = l.next; return [b - l.vacuum_after - .08, b]; });
  const notVac = vac.map(([a, b]) => `*(1-between(t,${a.toFixed(3)},${b.toFixed(3)}))`).join('');
  // room tone removed: on a phone speaker the noise beds read as static, not air
  const mixIn = ['[0:a]', '[m]'];
  if (fxIn.length) {
    fl.push(`${fxIn.join('')}amix=inputs=${fxIn.length}:normalize=0,highpass=f=150:poles=2,aecho=0.9:0.6:19|37|61:0.22|0.14|0.08[fx]`);
    mixIn.push('[fx]');
  }
  if (dryIn.length) { fl.push(`${dryIn.join('')}amix=inputs=${dryIn.length}:normalize=0[dry]`); mixIn.push('[dry]'); }
  fl.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0,atrim=0:${dur.toFixed(3)},volume=1.3dB,alimiter=limit=0.89[out]`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fl.join(';'), '-map', '[out]',
    '-ar', '44100', '-ac', '2', out], { stdio: 'inherit' });
  return out;
}

(async () => {
  const srv = await serve(), port = srv.address().port;
  const browser = await chromium.launch();
  try {
    if (flag('--audit-all')) return await auditSweep(browser, port);
    if (stillsArg) {
      const page = await openPage(browser, port);
      // "--stills beats": frame 0, the cold open's middle, and each line's midpoint: the champion-comparison beats
      const hw = stillsArg === 'beats' ? await page.evaluate(() => (typeof hookWin === 'function' && hookWin()) || null) : null;
      const times = stillsArg === 'beats'
        ? [0, hw ? +((hw[0] + hw[1]) / 2).toFixed(2) : 5.5, ...TL.lines.map(l => +((l.start + l.end) / 2).toFixed(2))]
        : stillsArg.split(',').map(Number);
      const report = [];
      for (const t of times) {
        const f = path.join(build, `still_${t.toFixed(2)}.png`);
        await shot(page, t, f, 'png');
        const a = await page.evaluate(audit);
        a.t = t; a.line = (TL.lines.find(l => t >= l.start && t < l.next) || {}).id ?? null;
        report.push(a);
        console.log(f + (a.flags.length ? '\n   ' + a.flags.join('\n   ') : '') +
          (a.hero ? `\n   hero ${a.hero.name} ${a.hero.w}x${a.hero.h}px, ${a.hero.area_pct}% of frame` : '\n   hero: none'));
      }
      fs.writeFileSync(path.join(build, 'audit.json'), JSON.stringify(report, null, 1));
      // hero scale against the champion at the same beat (docs/champion_beats.json: ep005's audit at "beats")
      const champ = path.join(ROOT, 'docs/champion_beats.json');
      if (stillsArg === 'beats' && fs.existsSync(champ) && EP.id !== 'ep005') {
        const C = JSON.parse(fs.readFileSync(champ, 'utf8')), names = ['0 s', 'cold open', ...TL.lines.map(l => 'line ' + l.id)];
        report.forEach((a, i) => { const c = C[i] && C[i].hero, m = a.hero;
          if (c && (!m || m.area_pct < .7 * c.area_pct))
            console.log(`SCALE  ${names[i]}: hero ${m ? m.area_pct + '%' : 'none'} of frame vs ep005 ${c.area_pct}% (bring it up to ~${Math.round(.85 * c.area_pct)}%+)`); });
      }
      const n = report.reduce((k, a) => k + a.flags.length, 0);
      console.log(`layout audit: ${n} flag(s) in ${report.length} still(s) -> build/audit.json`);
      return;
    }
    const cuePage = await openPage(browser, port);
    const cues = await cuePage.evaluate(() => collectCues());
    fs.writeFileSync(path.join(build, 'cues.json'), JSON.stringify(cues, null, 1));
    await cuePage.close();
    const mix = mixAudio(cues);
    console.log(`audio: ${cues.length} sound cues -> ${mix}`);
    if (flag('--audio-only')) return;

    const fps = TL.fps, n = Math.ceil(Math.min(TL.duration, until || 1e9) * fps);
    const dir = path.join(build, 'frames');
    let todo = [...Array(n).keys()];
    if (redoArg) {
      const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).length : 0;
      if (have !== n) { console.error(`ERROR: --redo needs the ${n} frames of a full render in build/frames (found ${have}; the timeline changed or none were kept). Render in full.`); process.exit(1); }
      const spans = /^[\d.]+-[\d.]+$/.test(redoArg) ? [redoArg.split('-').map(Number)]
        : redoArg.split(',').map(k => { const l = TL.lines[Number(k) - 1]; if (!l) throw new Error('--redo: no line ' + k); return [l.start, l.next]; });
      todo = todo.filter(f => spans.some(([a, b]) => f / fps >= a - .5 && f / fps <= b + .5));
      console.log(`redo: ${todo.length} of ${n} frames`);
    } else { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
    const t0 = Date.now();
    let done = 0;
    let bfNote = null;
    await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
      let bf = null;
      if (process.env.CAPTURE !== 'screenshot') bf = await bfPage(port).catch(e => { bfNote = e.message; return null; });
      let page = bf ? null : await openPage(browser, port);
      if (w === 0) console.log(bf ? 'capture: begin-frame' : `capture: screenshot${bfNote ? ' (begin-frame unavailable: ' + bfNote + ')' : ''}`);
      for (let k = w; k < todo.length; k += WORKERS) { const f = todo[k], file = path.join(dir, String(f).padStart(5, '0') + '.jpg');
        if (bf) { const s0 = Date.now(); await bf.shot(f / fps, file);
          // ep016 (2-vCPU VM, Chromium v1259): begin-frame stalled at ~20 s a frame on SwiftShader. After the first
          // (warm-up) frame, a frame over 5 s drops this worker to the screenshot path for the rest of the render.
          if (k >= WORKERS && Date.now() - s0 > 5000) { console.log(`capture: begin-frame too slow (${((Date.now() - s0) / 1000).toFixed(1)}s a frame), worker ${w} -> screenshot`);
            await bf.close().catch(() => {}); bf = null; page = await openPage(browser, port); } }
        else await shot(page, f / fps, file);
        if (++done % 300 === 0) console.log(`${done}/${n} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      if (bf) await bf.close();
    }));
    if (!until) await auditSweep(browser, port);
    const out = path.join(build, 'reel.mp4');
    // the series grade (engine/make_luts.py): day LUT everywhere, the noir LUT over the noir act, then grain last
    const lut = n => path.join(ROOT, 'assets/lut', n + '.cube').replace(/\\/g, '/');
    const nl = TL.lines.filter((l, i) => EP.lines[i].noir);
    // FILM (owner 12.07.26, "what lacks"): one photographed look over the whole reel. The brightest highlights (paper
    // under the key, the noir lamp) bloom softly with a warm halation; a gentle filmic curve (no pure black or white).
    const FILM = `[g0]split[gx][gy];[gy]format=gbrp,curves=all='0/0 0.72/0 1/1',gblur=sigma=26,colorchannelmixer=rr=1:gg=0.78:bb=0.5[gh];` +
      `[gx]format=gbrp[gr];[gr][gh]blend=all_mode=screen:all_opacity=0.2,curves=master='0/0.015 0.25/0.235 0.75/0.775 1/0.985',format=yuv420p,noise=c0s=7:c0f=t[v]`;   // grain on luma (yuv), after the grade;
    const grade = nl.length
      ? `[0:v]split[a][b];[a]lut3d=file=${lut('day')}:interp=tetrahedral[d];[b]lut3d=file=${lut('noir')}:interp=tetrahedral[n];` +
        `[d][n]overlay=enable='between(t,${nl[0].start.toFixed(3)},${nl[nl.length - 1].next.toFixed(3)})'[g0];` + FILM
      : `[0:v]lut3d=file=${lut('day')}:interp=tetrahedral[g0];` + FILM;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(dir, '%05d.jpg'),
      '-i', mix, '-filter_complex', grade, '-map', '[v]', '-map', '1:a',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-tune', 'film', '-x264-params', 'aq-mode=3',
      '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', ...(until ? ['-t', String(until)] : []), '-movflags', '+faststart', out], { stdio: 'inherit' });
    // frames are kept for --redo (about 0.45 GB a reel); `rm -rf build/frames` frees them once the reel ships
    console.log(`${out}  (${todo.length} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  } finally {
    await browser.close();
    srv.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
