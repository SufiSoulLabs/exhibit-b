// Crisp type for the embroidery reel: woven labels (lab_*) and captions (cap*, caps.json) -> txt/. Run from the work folder.
const { chromium } = require('playwright'), fs = require('fs');
const ROOT = require('path').resolve(__dirname, '../../..') + '/', F = ROOT + 'node_modules/@fontsource/';
const b = f => 'data:font/woff2;base64,' + fs.readFileSync(F + f).toString('base64');
const lc = fs.readdirSync(F + 'libre-caslon-text/files').filter(f => /latin-700-normal\.woff2$/.test(f) && !/latin-ext/.test(f))[0];
const ff = (n, f, w) => `@font-face{font-family:${n};src:url(${b(f)});font-weight:${w}}`;
const css = `${ff('B', 'bodoni-moda/files/bodoni-moda-latin-700-normal.woff2', 700)}${ff('C', 'libre-caslon-text/files/' + lc, 700)}${ff('M', 'ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2', 600)}
body{margin:0;background:transparent}.lab{display:inline-block;white-space:nowrap;font:600 29px/1.32 M;letter-spacing:.05em;color:#161F30;padding:13px 40px 14px;text-align:center}.lab b{font:700 58px/1.02 B;letter-spacing:0;display:block}
.cp{width:1080px;text-align:center;font:700 62px/1.2 C;padding-top:20px;white-space:nowrap}.cp span{display:inline-block;padding:0 8px 6px}`;
const L = { stmt: 'CARD STATEMENT #019', cfpb: 'CFPB EXAMPLE', t400: 'NEW TV<b>$400</b>', t25: '$25 EVERY MONTH', noif: 'NO INTEREST IF', all: 'ALL OF IT', within: 'WITHIN', left: 'LEFT UNPAID<b>$100</b>', day1: 'PURCHASE DATE<b>Day 1</b>',
  rec: 'INTEREST RECORDED<br>CFPB EXAMPLE, 25% APR', nyc: 'NOT YET CHARGED', sofar: 'CHARGED SO FAR<b>$0</b>', over: 'LEFT OVER, MONTH 12', back: 'BACK INTEREST', terms: '$400 TV, $25 A MONTH<br>25% APR, CFPB EXAMPLE', ends: 'PROMO ENDS', bal: 'PROMO BALANCE', min: 'MINIMUM DUE<b style="font-size:43px">usually not enough</b>' };
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 400 } }); await p.setContent(`<style>${css}</style><div id=x></div>`);
  const put = h => p.evaluate(h => { document.getElementById('x').innerHTML = h; return document.fonts.ready.then(() => 0); }, h);
  for (const [k, h] of Object.entries(L)) { await put(`<div class=lab>${h}</div>`); const r = await p.evaluate(() => { const r = document.querySelector('.lab').getBoundingClientRect(); return [r.width, r.height]; });
    await p.screenshot({ path: `txt/lab_${k}.png`, omitBackground: true, clip: { x: 0, y: 0, width: Math.ceil(r[0]), height: Math.ceil(r[1]) } }); }
  const tl = JSON.parse(fs.readFileSync(ROOT + 'episodes/ep019/build/timeline.json')), out = []; let i = 0;
  for (const l of tl.lines) for (const c of l.chunks) {
    await put(`<div class=cp style="font-size:${c.words.map(w => w.text).join(' ').length > 25 ? 56 : 62}px">${c.words.map(w => `<span style="${w.hl ? 'background:#F2C56B;color:#161F30' : 'color:#F8F5EE'}">${w.text}</span>`).join('')}</div>`);
    const B = await p.evaluate(() => [...document.querySelectorAll('.cp span')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    if (B.at(-1)[2] > 950 || B[0][0] < 70) console.log('WIDE', c.words.map(w => w.text).join(' '), B[0][0], B.at(-1)[2]);
    await p.screenshot({ path: `txt/cap${i}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 1080, height: 130 } });
    out.push({ i, line: l.id, start: c.start, end: c.end, w: c.words.map((w, k) => ({ t: w.start, b: B[k] })) }); i++; }
  fs.writeFileSync('caps.json', JSON.stringify(out)); await br.close();
})();
