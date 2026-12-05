// EXHIBIT B // CASE 001 — "Your 401(k) match is part of your salary"
// v9: rebuilt toward the reference: noir thesis card, specimen + source line, ledger strips, slash cut, loop.
// v7: authored camera per scene (camAt + parallax layers L + rack focus), props without boil.
// v6: built in the channel reel's own mould — serif title + crimson tag + hanging tag,
// small saturated-but-muted specimen props on the floor, archival document cards with
// barcodes, dashed connector arrows, grease pencil. One scene per narration line.
// Rule: a number appears on screen only once the narrator has said it.
const FV = y => 1050 * (Math.pow(1.07, y) - 1) / 0.07;           // $1,050/yr at 7%
const M1 = { x: 565, y: 720, w: 380 };                             // adding machine, acts I–II (on the floor)
const M4 = { x: 270, y: 610, w: 540 };                             // adding machine, centre stage (lines 4–5)
const ROLL = m => ({ x: m.x + m.w * .58, y: m.y + m.w * .05 });   // where the paper tape leaves the roll

// ---- the adding machine's paper tape: each entry prints at the roll and pushes the tape up ----
const ENTRY_H = 64;
function tape(t, m, entries, { tearAt = 1e9, strike = null } = {}) {
  const r = ROLL(m), w = 196;
  const live = entries.filter(e => t >= e.t);
  if (!live.length) return '';
  const n = live.length, last = live[n - 1];
  const feed = n - 1 + P(t, last.t, .16, ease.out);                 // tape advances as a line prints
  const len = 20 + feed * ENTRY_H + 30;
  const fall = t >= tearAt ? t - tearAt : 0;
  const tornY = -(120 * fall + 1300 * fall * fall), tornR = -14 * Math.min(fall * 2, 1);
  const zig = Array.from({ length: 13 }, (_, i) => `${(i / 12) * 100}% ${i % 2 ? 0 : 10}px`).join(',');
  const rows = live.map((e, i) => {
    const y = len - 40 - (n - 1 - i) * ENTRY_H - (1 - P(t, last.t, .16, ease.out)) * (i === n - 1 ? 0 : 0);
    const ink = P(t, e.t + .05, .12);
    return `<div style="position:absolute;left:0;right:0;top:${y - ENTRY_H + 10}px;text-align:center;opacity:${ink}">
        <div style="${mono(15, C.label, 'font-weight:600;letter-spacing:.12em;')}">${e.label}</div>
        <div style="${mono(27, e.color || C.ink, 'font-weight:600;letter-spacing:.02em;')}margin-top:4px">${e.value}</div></div>`;
  }).join('');
  let ink = '';
  if (strike && t >= strike.t) {
    const i = live.indexOf(entries[strike.i]); if (i >= 0) {
      const y = len - 40 - (n - 1 - i) * ENTRY_H - 12;
      ink = `<svg width="${w}" height="${len}" style="position:absolute;left:0;top:0;overflow:visible;filter:${boilFilter(t)}">${pencilPath(t, strike.t, 0, `M18,${y + 3} Q${w / 2},${y - 8} ${w - 14},${y - 1}`, { width: 7, dur: .25 })}</svg>`; }
  }
  return box(r.x - w / 2, r.y - len, w, len, `transform:translateY(${tornY}px) rotate(${tornR}deg);transform-origin:50% 100%;opacity:${1 - clamp(fall * 1.6)}`,
    `<div style="position:absolute;inset:0;background:#FBF8EE;clip-path:polygon(${zig},100% 100%,0 100%);box-shadow:0 0 0 1px rgba(22,31,48,.06)"></div>
     <div style="position:absolute;left:10px;right:10px;top:14px;bottom:0;background-image:linear-gradient(rgba(22,31,48,.05) 1px,transparent 1px);background-size:100% ${ENTRY_H}px"></div>${rows}${ink}`);
}
// the machine physically reacts to each key strike: a quick squash at its base
function machine(t, m, o = {}, strikes = []) {
  const k = kick(t, strikes);
  return prop('adder', t, { ...m, seed: 7, foot: .99, extra: `transform-origin:50% 100%;transform:scale(${(1 + k * .01).toFixed(4)},${(1 - k * .022).toFixed(4)})`, ...o });
}
// rack focus: blur that eases from a to b over [t0, t0+d]
const focus = (t, t0, d, a, b) => lerp(a, b, P(t, t0, d, ease.inOut));

window.SCENES = {
  // ACT I — title card, as the reel opens: big serif word, crimson tag, a tag on a string, the specimen.
  1: { render: (t, c) => {
      const te = c.at('expensive');
      const cm = camAt(t, [[0, 1.1, 540, 640], [te + .2, 1.05, 540, 620], [2.9, 1.0, 540, 560]]);
      return L(cm, .8, machine(t, M1, { t0: -5 })) +
        L(cm, 1, center(400, '', `<div style="${display(200, C.ink)}">LINE 14</div>`) +
          center(592, slam(t, te + .1, -2), tag('THE COSTLIEST LINE', C.crimson, '#fff', 24))) +
        L(cm, 1, scrawl(70, 1075, 'they call it a perk.', t, 2.0, { font: 'Hand2' }));
    },
    cues: c => [[c.at('expensive') + .1, 'paper2', -6]] },

  // the pay stub as an archival record; the match field circled, an arrow to the machine
  2: { render: (t, c) => {
      const tm = c.at('match'), tb = c.at('bonus'), ko = 1 - P(t, c.start, .3);
      const card = slip(docHead('PAY STUB #014', 'EARNINGS STATEMENT // PERIOD 11/16 – 11/30') +
          ledgerRow('GROSS PAY', '<span style="color:#9A927F">ON FILE</span>', { size: 22 }) +
          ledgerRow('401(K) STATUS', 'ACTIVE', { size: 22 }) +
          ledgerRow('LINE 14 · MATCH', t >= tb ? `<span style="color:${C.crimson}">"BONUS"</span>` : '—', { size: 22 }) +
          `<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end">${barcode(300, 46, 14)}<span style="${mono(13, C.label)}">FILE 014-B</span></div>`, { w: 560, rule: C.ink, pad: 30 });
      const cm = camAt(t, [[c.start, 1.0, 540, 560], [tm + .3, 1.02, 500, 640], [tb - .1, 1.04, 520, 730], [c.end, 1.05, 520, 760]]);
      return L(cm, .8, machine(t, M1, { t0: -5 }), focus(t, tm, .8, 0, 3.5)) +
        L(cm, 1, center(400, `opacity:${ko}`, `<div style="${display(200, C.ink)}">LINE 14</div>`) +
          center(592, `opacity:${ko}`, tag('THE COSTLIEST LINE', C.crimson, '#fff', 24)) +
          box(100, 430, null, null, wipe(t, tm - .1), card) +
          inkLayer(t, circleAt(t, tb - .05, 580, 714, 82, 30, { seed: 6 }) + arrowAt(t, tb + .08, 666, 722, 790, 760, -50, { dash: true }))) +
        L(cm, 1.15, hangTag(330, 640, 120, '401(K)', 'MATCH · PAY STUB', t, -5, { swing: 0 }).replace('opacity:1', `opacity:${ko}`));
    },
    cues: c => [[c.at('match') - .1, 'paper2', -3], [c.at('bonus') - .05, 'pencil', -4], [c.at('bonus') + .1, 'pencil', -8]] },

  // ACT II — the formula, as the reel's twin comparison cards; the jar arrives as the second specimen
  3: { render: (t, c) => {
      const t50 = c.at('50¢'), td = c.at('dollar'), t6 = c.at('6%');
      const cardL = slip(`<div style="${mono(14, C.label, 'font-weight:600;')}text-align:center">YOU SAVE</div>
          <div style="${display(120, C.ink)}text-align:center;margin-top:8px;opacity:${P(t, td - .05, .2)}">$1</div>
          <div style="${mono(13, C.label)}text-align:center;margin-top:8px">PRE-TAX // 401(K)</div>`, { w: 400, rule: C.crimson, pad: 26 });
      const cardR = slip(`<div style="${mono(14, C.label, 'font-weight:600;')}text-align:center">EMPLOYER ADDS</div>
          <div style="${display(120, C.teal)}text-align:center;margin-top:8px;opacity:${P(t, t50 - .05, .2)}">50¢</div>
          <div style="text-align:center;margin-top:8px"><span style="background:${C.teal};${mono(13, '#fff', 'font-weight:600;')}padding:4px 10px">THE MATCH</span></div>`, { w: 400, rule: C.teal, pad: 26 });
      const cm = camAt(t, [[c.start, 1.1, 540, 540], [t50 + .3, 1.1, 540, 560], [td + .2, 1.1, 560, 860], [t6 - .2, 1.0, 540, 700]]);
      const jarIn = kick(t, [t50 + .7], 9);   // the match "lands": the jar takes the weight
      return L(cm, 1, box(80, 420, null, null, rise(t, c.start - .3), cardL) + box(560, 420, null, null, rise(t, c.start - .2), cardR) +
          inkLayer(t, arrowAt(t, t50 + .25, 870, 610, 720, 890, 80, { dash: true })), focus(t, td, .5, 0, 1.6) * (1 - P(t, t6 - .2, .3))) +
        L(cm, .9, prop('jar', t, { x: 375, y: 812, w: 330, t0: c.start + .15, seed: 9, foot: .995,
          extra: `transform-origin:50% 100%;transform:scale(${1 + jarIn * .012},${1 - jarIn * .02})` }), focus(t, c.start, .5, 2.5, 0)) +
        L(cm, .9, specimen(345, 800, 390, 345, 'SPECIMEN 01 // EMPLOYER MATCH JAR', t, c.start + .3, C.label)) +
        L(cm, 1, figLine(668, 'FIG 1. VANGUARD // COMMON MATCH: 50% ON 6%', t, t6 + .3)) +
        L(cm, 1, scrawl(110, 930, 'capped at 6%', t, t6, { size: 64, rot: -6, font: 'Hand2' }));
    },
    cues: c => [[c.start + .2, 'paper', -6], [c.at('50¢'), 'coin', -8], [c.at('dollar'), 'click', -6], [c.at('50¢') + .25, 'pencil', -6], [c.at('6%'), 'pencil', -4]] },

  // the machine centre stage: its tape prints the numbers as they are said
  4: { render: (t, c) => {
      const E = [{ t: c.at('$70'), label: 'SALARY', value: '70,000.00' }, { t: c.at('$2,100'), label: 'EMPLOYER MATCH', value: '+2,100.00', color: C.teal }];
      const cm = camAt(t, [[c.start, 1.0, 540, 800], [E[0].t + .2, 1.04, 600, 800], [E[1].t + .3, 1.08, 610, 800]]);
      return L(cm, 1, tape(t, M4, E) + machine(t, M4, { t0: -5 }, E.map(e => e.t)));
    },
    cues: c => [[c.at('$70'), 'click', -2], [c.at('$70') + .08, 'click', -8], [c.at('$2,100'), 'click', -2], [c.at('$2,100') + .08, 'click', -8]] },

  5: { render: (t, c) => {
      const T = c.TL, t3 = c.at('3%'), th = c.at('half'), ta = c.at('arrives');
      const E = [{ t: -2, label: 'SALARY', value: '70,000.00' }, { t: -1, label: 'EMPLOYER MATCH', value: '+2,100.00', color: C.teal },
        { t: t3, label: 'YOU SAVE', value: '3% ONLY', color: C.crimson }, { t: th, label: 'MATCH PAID', value: '+1,050.00', color: C.crimson }];
      const cm = camAt(t, [[c.start, 1.08, 610, 800], [th, 1.1, 610, 820], [ta, 1.1, 610, 820], [ta + .35, 1.03, 600, 800], [c.end, 1.0, 540, 800]]);
      return L(cm, 1, tape(t, M4, E, { tearAt: ta, strike: { i: 1, t: th + .25 } }) + machine(t, M4, { t0: -5 }, [t3, th])) +
        L(cm, 1.12, t >= ta + .4 ? center(470, slam(t, ta + .4, -5), stamp('UNCLAIMED · −$1,050 / YR', C.crimson, 30)) : '');
    },
    cues: c => [[c.at('3%'), 'click', -2], [c.at('half'), 'click', -2], [c.at('half') + .25, 'pencil', -2], [c.at('arrives'), 'tear', 0], [c.at('arrives') + .4, 'stamp', 0]] },

  // ACT III — noir: the jar as a specimen, x-rayed: the missing half of the match
  6: { render: (t, c) => {
      const tx = c.at('x-ray'), ty = c.at('years'), t99 = c.at('$99');
      const k = P(t, ty - .1, .7, ease.inOut);
      const pg = { x: lerp(220, 40, k), y: lerp(400, 420, k), w: lerp(640, 300, k) };
      const stack = (x0, half) => Array.from({ length: 24 }, (_, i) => {
        const y = 948 - i * 29, missing = y < 590;
        return `<ellipse cx="${x0 + 74}" cy="${y}" rx="70" ry="14" fill="${missing ? 'none' : 'rgba(242,197,107,.16)'}" stroke="${missing ? C.coral : C.gold}" stroke-width="4" ${missing ? 'stroke-dasharray="9 7"' : ''}/>`; }).join('');
      const inner = `${stack(272)}${stack(426)}${stack(580)}
        <line x1="250" y1="590" x2="750" y2="590" stroke="${C.coral}" stroke-width="3" stroke-dasharray="6 6"/>
        <text x="500" y="420" fill="${C.coral}" font-family="Plex Mono" font-weight="600" font-size="46" letter-spacing="4" text-anchor="middle">MISSING HALF</text>`;
      const cw = 820, ch = 300, cx0 = 130, cy0 = 720;
      const pts = Array.from({ length: 61 }, (_, i) => [i / 2, FV(i / 2)]);
      // the line lands, a beat of stillness, then the number
      const kk = P(t, ty, t99 - .45 - ty, ease.inOut), n = Math.max(2, Math.floor(61 * kk));
      const d = pts.slice(0, n).map((p, i) => `${i ? 'L' : 'M'}${(cx0 + p[0] / 30 * cw).toFixed(1)},${(cy0 + ch - p[1] / 105000 * ch).toFixed(1)}`).join('');
      const last = pts[n - 1], lx = cx0 + last[0] / 30 * cw, ly = cy0 + ch - last[1] / 105000 * ch;
      const chart = t < ty ? '' : `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;opacity:${P(t, ty, .4)}">
          <line x1="${cx0}" y1="${cy0 + ch}" x2="${cx0 + cw}" y2="${cy0 + ch}" stroke="#4D5D80" stroke-width="2"/>
          ${[0, 10, 20, 30].map(v => `<text x="${cx0 + v / 30 * cw}" y="${cy0 + ch + 40}" fill="#7F8CA8" font-family="Plex Mono" font-size="20" letter-spacing="3" text-anchor="middle">YR ${v}</text>`).join('')}
          <path d="${d}" fill="none" stroke="${C.gold}" stroke-width="6" stroke-linejoin="round"/>
          <circle cx="${lx}" cy="${ly}" r="9" fill="${C.coral}"/><circle cx="${lx}" cy="${ly}" r="22" fill="none" stroke="${C.coral}" stroke-width="3" opacity=".7"/></svg>`;
      const cm = camAt(t, [[c.start, 1.0, 540, 700], [ty - .1, 1.1, 540, 720], [ty + .7, 1.0, 540, 700], [t99 - .1, 1.0, 540, 700], [c.end, 1.06, 690, 560]]);
      return L(cm, 1, (k < .05 ? specimen(290, 390, 500, 660, 'SPECIMEN 02 // THE MISSING HALF', t, c.start + .3, '#6C7898') : '') +
        // the scan wipes the dressed jar away as it passes: decoration is soft tissue, only the glass shows
        (() => { const kx = P(t, tx, 1.1, ease.inOut), p = lerp(-9, 109, kx);
          if (kx >= 1) return '';
          const X = q => (pg.x + pg.w * q / 100).toFixed(1);
          return `<div style="position:absolute;inset:0;clip-path:polygon(${X(p + 9)}px 0,100% 0,100% 100%,${X(p - 9)}px 100%)">` +
            prop('jar', t, { ...pg, t0: c.start + .02, seed: 2, noir: true, foot: .995 }) + '</div>'; })() +
        xray('jar_plain', t, { ...pg, t0: tx, d: 1.1, seed: 2, inner }) +
        chart) + L(cm, 1.08, 
        (t >= t99 ? box(380, 420, 620, null, `text-align:right;white-space:nowrap;${rise(t, t99, { dy: 10, d: .3 })}`,
          `<div style="${mono(20, C.gold, 'font-weight:600;')}">30 YRS · 7% · THE MISSING HALF</div><div style="${display(150, C.cream)}margin-top:10px"><span style="color:${C.gold};font-style:italic">≈</span>${count(t, t99, .7, 0, 99000)}</div>`) : ''));
    },
    cues: c => [[c.start, 'boom', 2], [c.at('x-ray') - .05, 'slide', -8], [c.at('x-ray') + .55, 'paper2', -10], [c.at('years'), 'paper', -6], [c.at('$99'), 'stamp', -6]] },

  // ACT IV — the re-filing card (the reel's "NOT AN ARCHIVE / A LIVING DRAFT" device), then the fix
  // the verdict as the reference's noir thesis card: kicker, serif statement, crimson rule, ghost specimen
  7: { render: (t, c) => {
      const tb = c.at('bonus'), ts = c.at('salary'), tc = c.at('claim');
      const cm = camAt(t, [[c.start, 1.0, 540, 700], [c.end, 1.05, 540, 700]]);
      const ghost = `<img src="${PROPS}jar.png" style="position:absolute;left:560px;top:520px;width:500px;opacity:.06;filter:grayscale(1) brightness(2.4)">`;
      return L(cm, .85, ghost) +
        L(cm, 1, thesisRule(t, c.start, 500, 520) +
          center(520, rise(t, c.start, { d: .3 }), `<div style="${mono(24, C.gold, 'font-weight:600;')}">THE VERDICT // LINE 14</div>`) +
          center(590, rise(t, c.start + .1, { d: .35 }), `<div style="${display(150, C.cream)}">Never a bonus.</div>`) +
          center(760, rise(t, ts - .12, { d: .35 }), `<div style="${display(150, C.cream)}">Your salary.</div>`) +
          inkLayer(t, strikeAt(t, tb + .1, 170, 668, 910, { width: 9 })));
    },
    cues: c => [[c.at('bonus') + .1, 'pencil', -2], [c.at('claim'), 'click', -10]] },

  // the ending: the pay stub comes back (the reference's bookend: the opening document, re-filed).
  // The match line is circled, its "BONUS" struck and re-written by hand; then "Otherwise…" clears
  // the desk to the opening frame, so the reel runs into its own start.
  8: { render: (t, c) => {
      const tf = c.at('formula'), tc = c.at('cent'), to = c.at('otherwise');
      const cm = camAt(t, [[c.start, 1.0, 540, 600], [tc, 1.05, 330, 700], [to, 1.0, 540, 640]]);
      const out = 1 - P(t, to - .05, .3);
      const card = slip(docHead('PAY STUB #014', 'EARNINGS STATEMENT // PERIOD 12/01 – 12/15') +
          ledgerRow('GROSS PAY', '<span style="color:#9A927F">ON FILE</span>', { size: 22 }) +
          ledgerRow('401(K) STATUS', 'ACTIVE', { size: 22 }) +
          ledgerRow('LINE 14 · MATCH', `<span style="color:${C.crimson}">"BONUS"</span>`, { size: 22 }) +
          `<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end">${barcode(300, 46, 14)}<span style="${mono(13, C.label)}">FILE 014-C</span></div>`, { w: 560, rule: C.ink, pad: 30 });
      const body = box(100, 430, null, null, rise(t, c.start - .1), card) +
        inkLayer(t, circleAt(t, tf - .05, 580, 714, 82, 30, { seed: 9 }) + strikeAt(t, tc - .1, 518, 714, 644, { width: 7 })) +
        scrawl(690, 630, 'all of it.', t, tc + .05, { size: 70, rot: -7, font: 'Hand2' });
      // the loop: the first frame again (same camera, same objects), so the end runs into the start
      const c0 = camAt(0, [[0, 1.1, 540, 640]]), back = P(t, to + .12, .35);
      return L(c0, .8, machine(t, M1, { t0: -5 })) +
        `<div style="opacity:${out.toFixed(3)}">${L(cm, 1, body)}</div>` +
        (t < to ? '' : L(c0, 1, center(400, `opacity:${back}`, `<div style="${display(200, C.ink)}">LINE 14</div>`)));
    },
    cues: c => [[c.at('formula') - .05, 'pencil', -11], [c.at('cent') - .1, 'pencil', -9], [c.at('otherwise') + .05, 'paper', -6]] },
};
