const { chromium } = require('playwright'), fs = require('fs');
const ROOT = require('path').resolve(__dirname, '../../..') + '/', F = ROOT + 'node_modules/@fontsource/';
const b = f => 'data:font/woff2;base64,' + fs.readFileSync(F + f).toString('base64');
const lc = fs.readdirSync(F + 'libre-caslon-text/files').filter(f => /latin-700-normal\.woff2$/.test(f) && !/latin-ext/.test(f))[0];
const ff = (n, f, w) => `@font-face{font-family:${n};src:url(${b(f)});font-weight:${w}}`;
const css = `${ff('B', 'bodoni-moda/files/bodoni-moda-latin-700-normal.woff2', 700)}${ff('BI', 'bodoni-moda/files/bodoni-moda-latin-700-italic.woff2', 700)}${ff('C', 'libre-caslon-text/files/' + lc, 700)}${ff('M', 'ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2', 600)}
*{box-sizing:border-box}body{margin:0;background:transparent;color:#161F30;font:600 27px M;letter-spacing:.05em}.b{position:relative;display:flex;flex-direction:column;justify-content:center}
.r{display:flex;justify-content:space-between;align-items:baseline;white-space:nowrap}.n{font-family:B;font-weight:700;letter-spacing:0;line-height:1.05;white-space:nowrap}.l{border-top:3px solid #C62828;margin:10px 0}.d{border-top:2px dotted rgba(22,31,48,.45)}
.cp{width:1080px;text-align:center;font:700 62px/1.2 C;letter-spacing:0;padding-top:20px;white-space:nowrap}.cp span{display:inline-block;padding:0 8px 6px}`;
const n = (s, z, c = '#161F30') => `<span class=n style="font-size:${z}px;color:${c}">${s}</span>`;
const row = (a, v) => `<div class=r><span>${a}</span>${v}</div>`;
const ctr = h => `<div style="text-align:center;line-height:1.15;white-space:nowrap">${h}</div>`;
const T = { // name: [w, h, html, padX]
  doc1: [760, 460, `<div class=r><span>CARD STATEMENT #019</span><span>CFPB EXAMPLE</span></div><div class=l></div>${row('TV, PROMO PURCHASE', n('$400', 52))}<div class=d style="margin:9px 0"></div>${row('NO INTEREST', n('if paid in full', 52))}<div class=d style="margin:9px 0"></div>${row('PROMO PERIOD', n('12 months', 52))}<div class=d style="margin:9px 0"></div>${row('PURCHASE APR', n('25%', 52))}`, 44],
  big65: [620, 330, `<div class=n style="font-size:330px;line-height:.86;text-align:center;color:#000">$65</div>`, 0],
  tag65: [330, 64, ctr('CFPB EXAMPLE'), 10],
  t400: [190, 104, ctr(n('$400', 62)), 6], t25: [330, 60, ctr('$25 EVERY MONTH'), 6], stub: [70, 104, ctr(n('$25', 33)), 0],
  doc3: [860, 640, `<div class=r><span>CARD STATEMENT #019</span><span>SOURCE: CFPB</span></div><div class=l></div><div style="margin-top:14px">NO INTEREST IF</div><div class=n style="font-size:134px;margin-top:20px">paid in full</div><div class=d style="margin:30px 0 20px"></div><div style="margin-bottom:18px">WITHIN</div><div class=n style="font-size:104px">12 months</div>`, 54],
  all: [800, 150, `<div class=r style="color:#FFFDF6;font-size:31px"><span>ALL OF IT</span>${n('$400', 104, '#FFFDF6')}</div>`, 50],
  left: [310, 280, ctr(`<div style="font-size:25px">MONTH 12</div><div style="border-top:3px solid #C62828;margin:8px 18px"></div>${n('$100', 112)}<div style="font-size:25px">LEFT UNPAID</div>`), 6],
  back: [840, 84, `<div style="color:#FFFDF6;text-align:center;font-size:32px;letter-spacing:.3em">INTEREST</div>`, 20],
  day1: [300, 146, ctr(`${n('Day 1', 62)}<div style="font-size:25px;margin-top:6px">PURCHASE DATE</div>`), 4],
  head5: [500, 110, ctr('INTEREST RECORDED<br>CFPB EXAMPLE, 25% APR'), 16],
  nyc: [520, 104, ctr('<span style="font-size:36px;color:#FFFDF6">NOT YET CHARGED</span>'), 16],
  s0: [780, 180, `<div class=r><span>CARD STATEMENT</span><span>CFPB EXAMPLE</span></div><div class=l></div>${row('CHARGED SO FAR', n('$0', 84))}`, 46],
  n0: [800, 74, `<div class=r style="font-size:25px"><span>MONTH 12</span><span>$400 TV, $25/MO, 25% APR</span></div>`, 40],
  n65: [800, 285, `<div style="width:234px;line-height:1.35;font-size:27px">BACK INTEREST<div class=l></div><span style="font-size:24px">$400 TV<br>$25 A MONTH<br>25% APR<br>CFPB EXAMPLE</span></div>`, 40],
  few: [400, 74, ctr('<span style="font-size:27px;color:#FFFDF6">USUALLY NOT ENOUGH</span>'), 8],
  n1: [760, 104, row('LEFT OVER', n('$100', 78)), 46], n2: [780, 124, row('BACK INTEREST', n('$65', 96, '#B71C1C')), 46],
  v1: [700, 150, ctr(n('A free loan.', 112).replace('style="', 'style="font-family:BI;')), 20], v2: [800, 160, ctr(n('Interest on a timer.', 86, '#FFFDF6').replace('style="', 'style="font-family:BI;')), 16],
  doc8: [840, 430, `<div class=r><span>CARD STATEMENT #019</span><span>CFPB EXAMPLE</span></div><div class=l></div>${row('PROMO ENDS', n('Month 12', 96))}<div class=d style="margin:16px 0"></div>${row('PROMO BALANCE', n('$100', 96))}`, 50],
  zero: [250, 140, ctr(n('$0', 112, '#FFFDF6')), 4], min: [420, 130, ctr('<span style="font-size:46px">MINIMUM DUE</span>'), 10],
};
for (let i = 1; i <= 12; i++) T['m' + i] = [70, 88, ctr(n(i, 44)), 0];
const scr = (a, v, z, c) => `<div style="text-align:center;color:#F8F5EE"><div style="font-size:40px;letter-spacing:.08em">${a}</div>${n(v, z, c || '#F8F5EE')}</div>`;
for (let i = 1; i <= 12; i++) T['sc' + i] = [292, 302, scr('MONTH', i, 170), 0];
T.scday = [292, 302, scr('BACK TO', 'Day 1', 100), 0];
T.sc65 = [292, 302, scr('INTEREST', '$65', 150, '#F2C56B'), 0];
for (let v = 0; v <= 65; v++) T['c' + v] = [400, 200, `<div class=n style="font-size:180px;color:#B71C1C">$${v}</div>`, 0];

(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 700 } });
  await p.setContent(`<style>${css}</style><div id=x></div>`);
  const put = h => p.evaluate(h => { document.getElementById('x').innerHTML = h; return document.fonts.ready.then(() => 0); }, h);
  for (const [k, [w, h, html, px]] of Object.entries(T)) {
    await put(`<div class=b style="width:${w}px;height:${h}px;padding:0 ${px}px">${html}</div>`);
    const over = await p.evaluate(() => { const e = document.getElementById('x').firstChild, r = e.getBoundingClientRect();
      return e.scrollHeight > e.clientHeight + 1 || [...e.querySelectorAll('span,.n')].some(q => { const g = document.createRange(); g.selectNodeContents(q); const c = g.getBoundingClientRect(); return c.right > r.right + 1 || c.left < r.left - 1; }); });
    if (over && !/^(c|sc)\d/.test(k)) console.log('check', k);
    await p.screenshot({ path: `txt/${k}.png`, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  }
  const tl = JSON.parse(fs.readFileSync(ROOT + 'episodes/ep019/build/timeline.json')), out = [];
  let i = 0;
  for (const l of tl.lines) for (const c of l.chunks) {
    const h = c.words.map(w => `<span style="${w.hl ? `background:${l.noir ? '#F2C56B' : '#C62828'};color:${l.noir ? '#161F30' : '#F8F5EE'}` : `color:${l.noir ? '#F8F5EE' : '#161F30'}`}">${w.text}</span>`).join('');
    await put(`<div class=cp style="font-size:${c.words.map(w => w.text).join(' ').length > 25 ? 56 : 62}px">${h}</div>`);
    const B = await p.evaluate(() => [...document.querySelectorAll('#x .cp span')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    if (B.at(-1)[2] > 950 || B[0][0] < 70) console.log('WIDE', c.words.map(w => w.text).join(' '), B[0][0], B.at(-1)[2]);
    await p.screenshot({ path: `txt/cap${i}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 1080, height: 130 } });
    out.push({ i, line: l.id, start: c.start, end: c.end, w: c.words.map((w, k) => ({ t: w.start, b: B[k] })) }); i++;
  }
  fs.writeFileSync('caps.json', JSON.stringify(out));
  await br.close();
})();
