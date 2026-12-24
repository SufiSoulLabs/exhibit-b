// node render.cjs <project> still 0,1.5,3 | frames <workers> | audit      (kit.py calls this)
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const [, , proj, mode, arg] = process.argv, P = path.resolve(proj), B = path.join(P, 'build'), HERE = __dirname;
const REEL = JSON.parse(fs.readFileSync(path.join(P, 'reel.json'))), TL = JSON.parse(fs.readFileSync(path.join(B, 'timeline.json')));
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const inside = (root, u) => { const f = path.resolve(root, '.' + u); return f.startsWith(root + path.sep) ? f : null; };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/project/') ? inside(P, u.slice(8)) : inside(HERE, u);
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
async function open(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/page.html`); await page.addScriptTag({ content: `const REEL=${JSON.stringify(REEL)},TL=${JSON.stringify(TL)};` });
  for (const f of REEL.fonts || []) await page.addStyleTag({ url: `/node_modules/@fontsource/${f}` }).catch(() => errs.push(`font not found: ${f} (npm install @fontsource/${f.split('/')[0]})`));
  await page.addScriptTag({ path: path.join(P, 'scenes.js') }); if (errs.length) throw new Error(errs.join('\n'));
  await page.evaluate(async T => { for (let t = 0; t < T; t += .5) await renderAt(t); await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }, TL.duration);
  if (errs.length) throw new Error(errs.join('\n')); return page; }
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port, browser = await chromium.launch(), N = Math.round(TL.duration * 30);
  if (mode === 'frames') { const n = +arg || 3; let done = 0;
    await Promise.all([...Array(n)].map(async (_, w) => { const page = await open(browser, port), a = Math.floor(N * w / n), b = Math.floor(N * (w + 1) / n);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-tune', 'film', '-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', `${B}/part${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = a; f < b; f++) { await page.evaluate(t => renderAt(t), f / 30); const s = await page.screenshot({ type: 'jpeg', quality: 97 }); if (!ff.stdin.write(s)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 90 === 0) console.log(`${done}/${N}`); }
      ff.stdin.end(); if (await new Promise(r => ff.on('close', r))) throw new Error('ffmpeg failed'); }));
  } else { const page = await open(browser, port), ts = mode === 'still' ? arg.split(',').map(Number) : [...Array(Math.floor(TL.duration * 2))].map((_, i) => i / 2), seen = {};
    for (const t of ts) { await page.evaluate(t => renderAt(t), t); if (mode === 'still') await page.screenshot({ path: `${B}/still_${t}.png` });
      for (const m of await page.evaluate(() => audit())) (seen[m.replace(/\(.*?;/, '(')] ||= [m, []])[1].push(t); }
    for (const [m, at] of Object.values(seen)) console.log(`LAYOUT at ${at.slice(0, 6).join(', ')}${at.length > 6 ? '…' : ''} s: ${m}`); fs.writeFileSync(`${B}/layout.json`, JSON.stringify(Object.values(seen))); }
  await browser.close(); srv.close();
})().catch(e => { console.error(e.message); process.exit(1); });
