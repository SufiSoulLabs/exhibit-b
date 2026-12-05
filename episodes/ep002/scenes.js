// EXHIBIT B // CASE 002 — "Your HSA is a retirement account in disguise"
// Built in ep001's mould: title card + machine, pay stub, ledger strips, specimen, rubber stamp,
// noir x-ray + compounding chart, thesis card, the stub re-filed, loop to frame 0.
// v2 (2.5D): props cast from the script (no machine: nothing is being added up), hand-held parallax,
// paper lands in 3D, the limit drops into the box as coins and leaves it for the bottle; the EXHIBIT B
// mark is stamped by hand at the very end, onto the stub in its frame-0 place, so the loop closes on it.
// Rule: a number appears on screen only once the narrator has said it.
const FV = y => 4400 * (Math.pow(1.07, y) - 1) / 0.07;            // $4,400/yr at 7%: FV(30) = 415,627
const BOX = { x: 330, y: 470, w: 560 };                            // the strongbox, acts II
const BOTTLE = 'ep002_bottle', SBOX = 'ep002_strongbox';
// the strongbox takes a hit (a coin lands, the padlock snaps): a squash at its base
function strongbox(t, o = {}, hits = []) {
  const k = kick(t, hits, 14);
  return prop(SBOX, t, { ...BOX, seed: 4, foot: .995, extra: `transform-origin:50% 100%;transform:scale(${(1 + k * .012).toFixed(4)},${(1 - k * .026).toFixed(4)})`, ...o });
}
const focus = (t, t0, d, a, b) => lerp(a, b, P(t, t0, d, ease.inOut));
const stub = (file, period, hsaVal, balRow = '') => slip(docHead('PAY STUB #022', `EARNINGS STATEMENT // PERIOD ${period}`) +
  ledgerRow('GROSS PAY', '<span style="color:#9A927F">ON FILE</span>', { size: 22 }) +
  ledgerRow('FEDERAL TAX', '<span style="color:#9A927F">WITHHELD</span>', { size: 22 }) +
  ledgerRow('LINE 22 · HSA', hsaVal, { size: 22 }) + balRow +
  `<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end">${barcode(300, 46, 22)}<span style="${mono(13, C.label)}">FILE ${file}</span></div>`, { w: 560, rule: C.ink, pad: 30 });

const STUB_A = stub('022-A', '11/16 – 11/30', 'PRE-TAX');
const HOME = { x: 260, y: 650 }, MARK_AT = { x: 280, y: 385 };   // the stub's frame-0 place; the mark on it
const MARK = inkMark(MARK_AT.x, MARK_AT.y);
window.SCENES = {
  // ACT I — the title card over the evidence itself: the pay stub, line 22, already stamped (the loop).
  // Three pencil tallies on "three".
  1: { render: (t, c) => {
      const td = c.at('dodges'), t3 = c.at('three');
      const cm = camAt(t, [[0, 1.08, 540, 700], [td + .2, 1.04, 540, 720], [c.end, 1.0, 540, 700]]);
      const tally = [0, 1, 2].map(i => pencilPath(t, t3 + i * .17, 0, `M${852 + i * 26},896 L${858 + i * 26},956`, { width: 7, dur: .12 })).join('');
      return L(cm, 1, center(380, '', `<div style="${display(170, C.ink)}">LINE 22</div>`) +
          center(548, slam(t, td, -2), tag('THE TRIPLE DODGE', C.crimson, '#fff', 24)) +
          box(HOME.x, HOME.y, null, null, `transform:${turn(t, .25)}`, STUB_A + MARK) + inkLayer(t, tally)) +
        L(cm, 1.12, scrawl(70, 1050, 'legally.', t, c.at('times') + .1, { font: 'Hand2' }));
    },
    cues: c => [[c.at('dodges'), 'paper2', -6], [c.at('three'), 'pencil', -12], [c.at('three') + .17, 'pencil', -13], [c.at('three') + .34, 'pencil', -12]] },

  // the pay stub; line 22 circled; the cough syrup arrives on a dashed arrow
  2: { render: (t, c) => {
      const th = c.at('HSA'), ts = c.at('syrup'), ko = 1 - P(t, c.start, .3);
      const cm = camAt(t, [[c.start, 1.0, 540, 560], [th + .3, 1.02, 500, 640], [ts, 1.04, 560, 700], [c.end, 1.05, 580, 740]]);
      const g = P(t, c.start, .6, ease.inOut);
      return L(cm, 1, center(380, `opacity:${ko}`, `<div style="${display(170, C.ink)}">LINE 22</div>`) +
          center(548, `opacity:${ko}`, tag('THE TRIPLE DODGE', C.crimson, '#fff', 24)) +
          box(lerp(HOME.x, 100, g), lerp(HOME.y, 430, g), null, null, `transform:${turn(t, .25)}`, STUB_A + `<div style="opacity:${(1 - P(t, c.start + .3, .5)).toFixed(3)}">${MARK}</div>`) +
          inkLayer(t, circleAt(t, th + .05, 568, 706, 92, 30, { seed: 6 }) + arrowAt(t, ts - .1, 660, 790, 760, 880, -50, { dash: true }))) +
        L(cm, 1.12, scrawl(70, 1050, 'legally.', t, -9, { font: 'Hand2' }).replace('opacity:.9', `opacity:${(.9 * ko).toFixed(3)}`)) +
        L(cm, 1.05, prop(BOTTLE, t, { x: 680, y: 830, w: 300, t0: ts, seed: 5, foot: .995 }));
    },
    cues: c => [[c.start + .05, 'paper', -9], [c.at('HSA') + .05, 'pencil', -10], [c.at('syrup') - .1, 'pencil', -11], [c.at('syrup') + .25, 'click', -8]] },

  // ACT II — the triple dodge as three ledger strips, one per tax
  3: { render: (t, c) => {
      const ti = c.at('in'), tg = c.at('grows'), to = c.at('out');
      const cm = camAt(t, [[c.start, 1.0, 540, 640], [tg, 1.02, 540, 680], [to, 1.04, 540, 720], [c.end, 1.05, 540, 740]]);
      return L(cm, 1, center(420, rise(t, c.start, { d: .3 }), `<div style="${mono(22, C.label, 'font-weight:600;')}">THE TRIPLE DODGE // LINE 22</div>`) +
          strip(t, ti, 140, 520, 740, -1.2, '01 · GOES IN', 'BEFORE TAX', C.teal, c.at('before')) +
          strip(t, tg, 160, 640, 740, .8, '02 · GROWS', 'NO TAX', C.teal, c.at('without')) +
          strip(t, to, 130, 760, 740, -.6, '03 · COMES OUT', 'TAX-FREE*', C.teal, c.at('tax-free')) +
          (t >= c.at('medical') ? center(870, `opacity:${P(t, c.at('medical'), .3)}`, `<div style="${mono(15, C.label)}">* FOR QUALIFIED MEDICAL EXPENSES</div>`) : '') +
          figLine(920, 'FIG 1. IRS PUBLICATION 969', t, c.at('bills') + .1) +
          inkLayer(t, checkAt(t, c.at('before') + .2, 900, 556, { width: 6 }) + checkAt(t, c.at('without') + .2, 920, 676, { width: 6 }) + checkAt(t, c.at('tax-free') + .25, 890, 796, { width: 6 })));
    },
    cues: c => [[c.at('in') - .15, 'paper', -6], [c.at('grows') - .15, 'paper', -7], [c.at('out') - .15, 'paper', -6],
      [c.at('before') + .2, 'pencil', -12], [c.at('without') + .2, 'pencil', -12], [c.at('tax-free') + .25, 'pencil', -12]] },

  // the shelter as a specimen: the limit lands as a coin into the box; the padlock snaps
  4: { render: (t, c) => {
      const t26 = c.at('2026'), tl = c.at('$4,400'), tn = c.at('never');
      const cm = camAt(t, [[c.start, 1.0, 540, 700], [tl, 1.03, 560, 700], [tn, 1.05, 580, 760], [c.end, 1.06, 580, 760]]);
      const drops = coinTimes(tl + .25, 5, { d: .5, gap: .13 });
      return L(cm, .95, strongbox(t, { t0: c.start + .05 }, [...drops, tn + .1]) +
          specimen(300, 660, 600, 410, 'SPECIMEN 01 // THE SHELTER', t, c.start + .35)) +
        L(cm, 1, (t >= t26 ? center(410, rise(t, t26, { d: .3 }), `<div style="${mono(20, C.label, 'font-weight:600;')}">2026 LIMIT · SELF-ONLY</div>`) : '') +
          (t >= tl ? center(450, slam(t, tl, 0), `<div style="${display(150, C.ink)}">$4,400</div>`) : '') +
          figLine(612, 'FIG 2. IRS REV. PROC. 2025-19', t, tl + .4) +
          coinArc(t, tl + .25, 5, 520, 600, 600, 735, { arc: 90, d: .5, gap: .13, r: 24 })) +
        L(cm, 1.1, scrawl(56, 600, 'no expiry.', t, c.at('expires') + .05, { size: 66, rot: -8, font: 'Hand2' }));
    },
    cues: c => [[c.start + .1, 'paper', -7], [c.at('$4,400') + .75, 'coin', -7], [c.at('$4,400') + 1.01, 'coin', -10], [c.at('$4,400') + 1.27, 'coin', -9], [c.at('never') + .1, 'click', -4], [c.at('expires') + .05, 'pencil', -11]] },

  // the loss: the limit is spent every year; the shelter re-filed as a wallet
  5: { render: (t, c) => {
      const tsp = c.at('spend'), tsh = c.at('shelter'), tw = c.at('wallet');
      const cm = camAt(t, [[c.start, 1.06, 580, 760], [tsp + .3, 1.03, 520, 740], [tw, 1.06, 520, 760]]);
      const fade = 1 - P(t, tsh - .1, .2);
      return L(cm, .95, `<div style="opacity:${lerp(1, .55, P(t, tsp, .4)).toFixed(3)}">${strongbox(t, { t0: -5 })}</div>` +
          specimen(300, 660, 600, 410, 'SPECIMEN 01 // THE SHELTER', t, -5)) +
        L(cm, 1, center(410, `opacity:${fade}`, `<div style="${mono(20, C.label, 'font-weight:600;')}">2026 LIMIT · SELF-ONLY</div>`) +
          center(450, `opacity:${fade}`, `<div style="${display(150, C.ink)}">$4,400</div>`) +
          (t >= tsh ? center(470, slam(t, tsh, -5), stamp('SPENT · −$4,400 / YR', C.crimson, 32)) : '') +
          coinArc(t, tsp + .35, 5, 520, 720, 170, 900, { arc: 200, d: .6, gap: .16, r: 22 }) +
          inkLayer(t, strikeAt(t, tw - .05, 450, 1088, 750, { width: 6 }))) +
        L(cm, 1.05, prop(BOTTLE, t, { x: 40, y: 820, w: 260, t0: tsp + .1, seed: 5, foot: .995 })) +
        L(cm, 1.1, scrawl(560, 1130, 'a wallet.', t, tw - .05, { size: 70, rot: -6, font: 'Hand2' }));
    },
    cues: c => [[c.at('spend') + .95, 'coin', -9], [c.at('spend') + 1.27, 'coin', -11], [c.at('spend') + 1.59, 'coin', -10], [c.at('shelter'), 'stamp', 0], [c.at('wallet') - .05, 'pencil', -9]] },

  // ACT III — noir: the box x-rayed; the coins inside compound as the chart draws
  6: { render: (t, c) => {
      const tx = c.at('x-ray'), ty = c.at('years'), tm = c.at('$415');
      const k = P(t, ty - .1, .7, ease.inOut);
      const pg = { x: lerp(270, 60, k), y: lerp(260, 380, k), w: lerp(560, 300, k) };
      const kk = P(t, ty, tm - .45 - ty, ease.inOut);
      // the coins: one row per stack at the start (the yearly deposits), filling as the money compounds
      const coins = Math.round(4 + 64 * FV(30 * kk) / FV(30));
      const stack = (x0, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x0}" cy="${930 - i * 22}" rx="62" ry="13" fill="rgba(242,197,107,.18)" stroke="${C.gold}" stroke-width="5"/>`).join('');
      const inner = [150, 300, 450, 600].map((x, i) => stack(x, Math.min(17, Math.floor((coins + 3 - i) / 4)))).join('') +
        `<text x="400" y="470" fill="${C.gold}" font-family="Plex Mono" font-weight="600" font-size="44" letter-spacing="4" text-anchor="middle">INVESTED</text>`;
      const cw = 820, ch = 300, cx0 = 130, cy0 = 720;
      const pts = Array.from({ length: 61 }, (_, i) => [i / 2, FV(i / 2)]);
      const n = Math.max(2, Math.floor(61 * kk));
      const d = pts.slice(0, n).map((p, i) => `${i ? 'L' : 'M'}${(cx0 + p[0] / 30 * cw).toFixed(1)},${(cy0 + ch - p[1] / 440000 * ch).toFixed(1)}`).join('');
      const last = pts[n - 1], lx = cx0 + last[0] / 30 * cw, ly = cy0 + ch - last[1] / 440000 * ch;
      const chart = t < ty ? '' : `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;opacity:${P(t, ty, .4)}">
          <line x1="${cx0}" y1="${cy0 + ch}" x2="${cx0 + cw}" y2="${cy0 + ch}" stroke="#4D5D80" stroke-width="2"/>
          ${[0, 10, 20, 30].map(v => `<text x="${cx0 + v / 30 * cw}" y="${cy0 + ch + 40}" fill="#7F8CA8" font-family="Plex Mono" font-size="20" letter-spacing="3" text-anchor="middle">YR ${v}</text>`).join('')}
          <path d="${d}" fill="none" stroke="${C.gold}" stroke-width="6" stroke-linejoin="round"/>
          <circle cx="${lx}" cy="${ly}" r="9" fill="${C.coral}"/><circle cx="${lx}" cy="${ly}" r="22" fill="none" stroke="${C.coral}" stroke-width="3" opacity=".7"/></svg>`;
      const cm = camAt(t, [[c.start, 1.0, 540, 700], [ty - .1, 1.08, 540, 700], [ty + .7, 1.0, 540, 700], [tm - .1, 1.0, 540, 700], [c.end, 1.05, 660, 600]]);
      return L(cm, 1, (k < .05 ? specimen(250, 440, 600, 400, 'SPECIMEN 01 // THE SHELTER, INVESTED', t, c.start + .3, '#6C7898') : '') +
        (() => { const kx = P(t, tx, 1.1, ease.inOut), p = lerp(-9, 109, kx);
          if (kx >= 1) return '';
          const X = q => (pg.x + pg.w * q / 100).toFixed(1);
          return `<div style="position:absolute;inset:0;clip-path:polygon(${X(p + 9)}px 0,100% 0,100% 100%,${X(p - 9)}px 100%)">` +
            prop(SBOX, t, { ...pg, t0: c.start + .02, seed: 4, noir: true, foot: .995 }) + '</div>'; })() +
        xray(SBOX, t, { ...pg, t0: tx, d: 1.1, seed: 4, inner }) + chart +
        (t >= tm + .5 ? center(1095, `opacity:${P(t, tm + .5, .4)}`, `<div style="${mono(15, '#7F8CA8')}">ASSUMES $4,400/YR · 7%/YR · 30 YRS · BEFORE INFLATION</div>`) : '')) +
        L(cm, 1.08, t >= tm ? box(380, 420, 620, null, `text-align:right;white-space:nowrap;${rise(t, tm, { dy: 10, d: .3 })}`,
          `<div style="${mono(20, C.gold, 'font-weight:600;')}">30 YRS · 7% · INVESTED</div><div style="${display(150, C.cream)}margin-top:10px"><span style="color:${C.gold};font-style:italic">≈</span>${count(t, tm, .7, 0, 415000)}</div>`) : '');
    },
    cues: c => [[c.start, 'boom', 2], [c.at('x-ray') + .05, 'laser', -12], [c.at('years'), 'paper', -6], [c.at('years') + .8, 'coin', -12], [c.at('$415'), 'stamp', -6]] },

  // the verdict as the noir thesis card
  7: { render: (t, c) => {
      const ta = c.at('account'), tr = c.at('retirement'), td = c.at('disguise');
      const cm = camAt(t, [[c.start, 1.0, 540, 700], [c.end, 1.05, 540, 700]]);
      const ghost = `<img src="${PROPS}${SBOX}.png" style="position:absolute;left:520px;top:470px;width:540px;opacity:.06;filter:grayscale(1) brightness(2.4)">`;
      return L(cm, .85, ghost) +
        L(cm, 1, thesisRule(t, c.start, 500, 520) +
          center(520, rise(t, c.start, { d: .3 }), `<div style="${mono(24, C.gold, 'font-weight:600;')}">THE VERDICT // LINE 22</div>`) +
          center(600, rise(t, c.start + .1, { d: .35 }), `<div style="${display(118, C.cream)}">Spending account.</div>`) +
          center(760, rise(t, tr - .12, { d: .35 }), `<div style="${display(118, C.cream)}">Retirement account.</div>`) +
          inkLayer(t, strikeAt(t, ta + .1, 150, 662, 930, { width: 9 }))) +
        L(cm, 1.08, scrawl(520, 900, 'in disguise.', t, td, { size: 76, rot: -6, color: C.gold, font: 'Hand2' }));
    },
    cues: c => [[c.at('account') + .1, 'pencil', -9], [c.at('disguise'), 'pencil', -12]] },

  // ACT IV — the stub re-filed: the balance invested, the small bills paid out of pocket; then the loop
  8: { render: (t, c) => {
      const tb = c.at('balance'), tp = c.at('pocket'), to = c.at('otherwise');
      const cm = camAt(t, [[c.start, 1.0, 540, 600], [tb + .2, 1.04, 420, 720], [tp, 1.03, 560, 760], [to, 1.0, 540, 640]]);
      const out = 1 - P(t, to - .05, .3);
      const bal = ledgerRow('HSA BALANCE', t >= tb ? `<span style="color:${C.teal}">INVESTED</span>` : '<span style="color:#9A927F">CASH</span>', { size: 22 });
      const g = P(t, to - .05, .5, ease.inOut), ts = STAMP_T();
      const card = box(lerp(100, HOME.x, g), lerp(430, HOME.y, g), null, null, `transform:${turn(t, .25)};${rise(t, c.start - .1)}`,
        `<div style="opacity:${clamp(1 - g * 2.2).toFixed(3)}">${stub('022-B', '12/01 – 12/15', 'PRE-TAX', bal)}</div><div style="position:absolute;left:0;top:0;opacity:${g.toFixed(3)}">${STUB_A}${t >= ts ? MARK : ''}</div>`);
      const mx = HOME.x + MARK_AT.x, my = HOME.y + MARK_AT.y;
      const hand = stamper(t, ts, mx, my + 95) + dustBurst(t, ts, mx, my + 30);
      const body = inkLayer(t, circleAt(t, tb + .05, 552, 768, 100, 30, { seed: 9 })) +
        prop(BOTTLE, t, { x: 700, y: 860, w: 240, t0: c.at('small') - .05, seed: 5, foot: .995 }) +
        scrawl(560, 1140, 'out of pocket.', t, tp - .05, { size: 64, rot: -5, font: 'Hand2' });
      // the loop: the first frame again (same camera, same objects), so the end runs into the start
      const c0 = camAt(0, [[0, 1.08, 540, 700]]), back = P(t, to + .12, .35);
      const cam = { z: lerp(cm.z, c0.z, g), ax: lerp(cm.ax, c0.ax, g), ay: lerp(cm.ay, c0.ay, g), px: 0, py: 0 };
      return L(cam, 1, card) + `<div style="opacity:${out.toFixed(3)}">${L(cam, 1, body)}</div>` +
        (t < to ? '' : L(c0, 1, center(380, `opacity:${back}`, `<div style="${display(170, C.ink)}">LINE 22</div>`))) + L(cam, 1.0, hand);
    },
    cues: c => [[c.at('balance') + .05, 'pencil', -11], [c.at('small') - .05, 'click', -10], [c.at('pocket') - .05, 'pencil', -12], [c.at('otherwise') + .05, 'paper', -6]] },
};
