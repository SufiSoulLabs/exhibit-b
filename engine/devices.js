// Exhibit B device library: reusable, parameterised scenes. An episode is a PLAN (episode.json "plan"), one entry per
// voiced line: { "line": N, "device": "<name>", "p": { ...params } }. Words in params are spoken words (c.at(word)),
// so everything lands on its word. Devices may read the previous lines' params (carry: "each scene grows out of an
// object already on screen"). Catalogue, caps and cooldowns: docs/devices.json; plan check: engine/plan_check.py.
// Loaded after lib.js; window.SCENES is built from EP.plan by buildScenes() at the end of this file.

// ---------- shared helpers ----------
// a camera of hard cuts: each shot [t, frameKey, push] holds until the next one, pushing in slowly
function shots(list, end) {
  const keys = [];
  list.forEach(([t0, f, push = .03, e], i) => {   // e: the push's easing (default ease.inOut)
    const t1 = i + 1 < list.length ? list[i + 1][0] - .0005 : end;
    const ff = [...f]; while (ff.length < 5) ff.push(0);
    keys.push(e ? [t0, ...ff, e] : [t0, ...f], [t1, f[0] * (1 + push), ...f.slice(1)]);
  });
  return keys;
}
const WIDE = [1, 540, 700, 0, 0];
const DIM = '#9A927F';
// a document (pay stub, statement, form) from data: { title, sub, rows: [[label, value, "dim"?]], file, seed }
function docHTML(d, extraRows = []) {
  const sd = d.seed ?? 22, B = { ...BANK, ...(EP.bank || {}), ...(d.bank || {}) };
  // printed form: labels and rules in the form's spot colour; the values are typed into it
  const row = ([l, v, dim], i) => ledgerRow(l, typed(v, sd + i, { color: dim ? '#8A8273' : INK }), { size: 22, color: FORM_INK, line: 'rgba(62,76,97,.28)' });
  // the issuing bank sits on its own line above the title (it used to share the title's line and collide with long titles)
  const head = `<div style="${mono(12, FORM_INK, 'font-weight:600;letter-spacing:.22em;')}margin:-6px 0 12px">${B.name}</div>` +
    `<div style="position:absolute;right:-30px;top:-34px;opacity:.55">${guilloche(170, sd)}</div>` + docHead(d.title, d.sub);
  return slip(`<div style="position:relative">${head}${d.rows.map(row).join('')}${extraRows.join('')}` +
    `<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end">${barcode(300, 46, sd, FORM_INK)}<span style="${mono(13, FORM_INK)}">${B.form} · ${d.file}</span></div>` +
    (d.stamp ? paperStamp(d.stamp, { rot: -4 - (sd % 4) }) : '') + '</div>',
    { w: 560, rule: C.ink, pad: 30 });
}
// INSERT (research #1; CUT by the owner 12.06.26, off unless a plan sets insert: true): the camera reads the sheet like evidence: a hard cut to a 3-6x crop of ONE line (its value and
// the end of its label), the sheet running off frame on both sides; the shot's push supplies the slow 1.00 -> 1.04
// an insert plays in a window between the header and the captions (the sheet runs off it; nothing touches the tabs)
// rack focus (research #7): the insert opens soft and pulls focus onto the line over a third of a second
const insertWin = (html, on, t0) => on ? `<div style="position:absolute;inset:0;clip-path:inset(392px 0 720px 0)${t0 == null ? '' : `;filter:blur(${(7 * (1 - P(NOW, t0, .34, ease.inOut))).toFixed(2)}px)`}">${html}</div>` : html;
function insertFrame(x, y, i, text) {
  const v = docValue(x, y, i, text);
  return frame(v.cx - v.rx - 150, v.cy - 40, x + 590, v.cy + 40, { fill: 1.0, cy: 720 });
}
// where a row's value sits on a document placed at (x, y): the ruled box goes around it (measured on ep002's stub)
function docValue(x, y, i, text) {
  const half = String(text).length * 16.7 / 2;
  // re-measured 12.07.26 on ep005 (rows are ~68 px apart, not 62: the old fit only held on row 3); +174 centres digits vertically
  return { cx: x + 530 - half, cy: y + 174 + 68 * i, rx: half + 24, ry: 30 };   // +31: the bank's line above the title
}
const docRows = d => d.rows.length;
// a hero prop that takes hits (a coin lands, a padlock snaps): a squash at its base
function hero(t, name, b, o = {}, hits = []) {
  const k = kick(t, hits, 14);
  return prop(name, t, { ...b, seed: 4, foot: .995, extra: `transform-origin:50% 100%;transform:scale(${(1 + k * .012).toFixed(4)},${(1 - k * .026).toFixed(4)})`, ...o });
}
const label = (text, extra = '') => `<div style="${mono(19, '#8F8A7E', 'font-weight:600;')}${extra}">${text}</div>`;
const at = (c, w, dflt = 1e9) => (w == null ? dflt : c.at(w));
// the plan entry of another line (for carry)
// the x-ray's resting layout (its object box and camera), shared so the next scene can match-cut from it
const XRAY_END = { pg: { x: 250, y: 190, w: 580 }, cam: () => frame(110, 220, 970, 1180, { fill: .95 }) };
const planOf = id => (EP.plan || []).find(e => e.line === id) || { p: {} };

// the cross-out on a verdict (owner 12.07.26 asked for alternatives to the red line):
// ink (red pencil line) | gold (a thin brass rule) | redact (a black censor bar) | void (a VOID rubber stamp)
// | type (typewriter strikeover) | burn (the match burns the words to ash, left to right)
// the burn's span: the italic display line's width, estimated (Bodoni Moda italic ~ .47 em per character), centred
const burnSpan = (text, size) => { const w = text.length * size * DISPLAY_K * .47 + 50; return [540 - w / 2, 540 + w / 2]; };
const burnClip = (t, t0, text, size) => { const [a, b] = burnSpan(text, size), k = P(t, t0, .9, ease.inOut);
  return k <= 0 ? '' : `clip-path:inset(-40px 0 -40px ${(a + (b - a) * k).toFixed(0)}px);`; };
function strikeStyle(t, t0, kind, x1, y, x2, text, ty, size) {
  const k = P(t, t0, kind === 'burn' ? .9 : .28, ease.inOut);
  if (kind === 'ink') return inkLayer(t, strikeAt(t, t0, x1, y, x2, { width: 9 }));
  if (k <= 0) return '';
  const w = x2 - x1;
  if (kind === 'gold') return box(x1, y - 2, w * k, 3, `background:${C.gold};box-shadow:0 0 6px rgba(242,197,107,.5)`, '');
  if (kind === 'redact') return box(x1 - 10, y - size * .42, (w + 20) * k, size * .78, `background:#050608;box-shadow:0 0 0 1px rgba(255,255,255,.06);filter:url(#ink)`, '');
  if (kind === 'void') { const s = 1 + .5 * (1 - P(t, t0, .1, ease.in)), o = P(t, t0, .1);
    return box(x1 + w / 2 - 170, y - 70, 340, null, `transform:rotate(-8deg) scale(${s.toFixed(3)});opacity:${(o * .92).toFixed(3)};filter:url(#ink)`,
      `<div style="border:7px solid ${C.crimson};outline:2px solid ${C.crimson};outline-offset:6px;padding:10px 0 6px;text-align:center;${mono(86, C.crimson, 'font-weight:600;letter-spacing:.24em;line-height:1;')}">VOID</div>`); }
  if (kind === 'type') { const n = Math.round(text.length * 1.15), m = Math.floor(n * P(T2(t), t0, .5));
    return center(y - size * .5, '', `<div style="font-family:'Typed';font-size:${size * .92}px;line-height:1;color:${C.cream};opacity:.92;letter-spacing:.02em">${'X'.repeat(m)}<span style="opacity:0">${'X'.repeat(n - m)}</span></div>`); }
  if (kind === 'burn') {
    // the match burns the words to ASH (owner 12.07.26: "should look like ash, not a faint line"): behind the front the
    // glyphs turn to mottled grey char with crumbled edges and holes (#ash), the last strip still glows as embers,
    // and flakes lift off the line and drift up. The cream words ahead of the front are clipped by burnClip().
    const [bx1, bx2] = burnSpan(text, size), ex = bx1 + (bx2 - bx1) * k;
    const glyphs = (st, extra = '') => center(ty, st, `<div style="${display(size, '#000', 'font-style:italic;' + extra)}">${text}</div>`);
    const ash = glyphs(`clip-path:inset(-40px ${(1080 - ex).toFixed(0)}px -40px 0);opacity:.92;filter:url(#ash)`);
    const cool = P(t, t0 + .9, .8);
    const emb = glyphs(`clip-path:inset(-40px ${(1080 - ex).toFixed(0)}px -40px ${Math.max(0, ex - 90).toFixed(0)}px);opacity:${(.95 * (1 - cool)).toFixed(3)};mix-blend-mode:screen;filter:blur(1.2px) drop-shadow(0 0 10px rgba(255,110,30,.9))`, 'color:#FF8A3A;');
    const edge = box(ex - 22, ty - size * .1, 44, size * 1.3, `mix-blend-mode:screen;background:radial-gradient(closest-side, rgba(255,190,90,.95), rgba(255,90,30,.45) 55%, rgba(0,0,0,0))`, '');
    const N = 22, fl = Array.from({ length: N }, (_, i) => {
      const h = Math.sin(i * 12.9898) * 43758.5453, r = h - Math.floor(h), r2 = (r * 7.31) % 1;
      const ts = t0 + .9 * (i + .5) / N, a = t - ts; if (a < 0 || a > 1.9) return '';
      const ember = i % 4 === 0, q = a / 1.9, x = bx1 + (bx2 - bx1) * (i + .5) / N + Math.sin(a * 3 + i) * 14 + (r - .5) * 30;
      const y = ty + size * (.25 + .5 * r2) - a * (70 + 90 * r), sz = (ember ? 3 : 4 + 5 * r) * (1 - .5 * q);
      const op = (ember ? 1 - Math.min(1, a / .6) : .8 * (1 - q)) * Math.min(1, a / .08);
      return op <= 0 ? '' : box(x, y, sz, sz * (ember ? 1 : .7), `border-radius:${ember ? 50 : 20}%;transform:rotate(${(a * 200 * (r - .5)).toFixed(0)}deg);opacity:${op.toFixed(3)};background:${ember ? '#FFB060' : r2 > .5 ? '#8E8780' : '#5E5852'};${ember ? 'box-shadow:0 0 6px #FF7A2A' : ''}`, ''); }).join('');
    return ash + (k > 0 && cool < 1 ? emb : '') + (k < 1 ? edge : '') + fl; }
  return '';
}
// number formats for a payoff that is not dollars (box_reveal number.fmt): 'pct' -> 16,378%
const NUMFMT = { pct: v => Math.round(v).toLocaleString('en-US') + '%', pct1: v => v.toFixed(1) + '%', pct2: v => v.toFixed(2) + '%', int: v => Math.round(v).toLocaleString('en-US'), x: v => Math.round(v).toLocaleString('en-US') + '×', pts: v => '−' + Math.round(v).toLocaleString('en-US') + ' PTS' };
// ---------- the devices ----------
const rollD = (c, r) => r.until ? Math.max(.3, at(c, r.until) + .05 - (at(c, r.word) + .05)) : (r.d ?? 1.1);
const DEVICES = {
  // HOOK: the evidence on the desk at frame 0 with its title; punch-in on the key row; a typeset multiplier; an aside.
  hook_document: {
    family: 'hook', render: (t, c, p) => {
      const H0 = p.at || { x: 260, y: 650 };
      const tp = at(c, p.punch), tt = at(c, p.tagWord);
      const cm = camAt(t, shots([[0, p.cam0 || [1.08, 540, 700, 0, 0], ...(EP.opening || EP.premium ? [(EP.opening || {}).push ?? .05, ease.out] : [.03])], [tp - .06, p.insert !== true ? frame(H0.x - 10, H0.y - 10, H0.x + (p.mult ? 710 : 570), H0.y + (p.mult ? 350 : 560), { fill: p.mult ? .97 : .74 }) : insertFrame(H0.x, H0.y, p.row ?? 2, p.doc.rows[p.row ?? 2][1]), .05]], c.end));
      const ho = t < tp - .06 ? 1 : 0;                      // the title leaves on the punch-in cut
      const v = docValue(H0.x, H0.y, p.row ?? 2, p.doc.rows[p.row ?? 2][1]);
      const mult = p.mult && t >= at(c, p.mult.word) ? box(H0.x + 578, v.cy - 24, null, null, slam(t, at(c, p.mult.word), 0), `<div style="${mono(34, C.crimson, 'font-weight:600;letter-spacing:.04em;')}">${p.mult.text}</div>`) : '';
      return insertWin(L(cm, 1, center(p.titleY || 380, `opacity:${ho}`, `<div style="${display(p.titleSize || 170, C.ink)}">${p.title}</div>`) +
          center(p.tagY || 548, slam(t, tt, -2) + `opacity:${ho};`, tag(p.tag, C.crimson, '#fff', 24)) +
          box(H0.x, H0.y, null, null, `transform:${turn(t, .25)}`, docHTML(p.doc)) + mult) +
        (p.aside ? L(cm, 1.04, scrawl(p.aside.x ?? H0.x + 340, p.aside.y ?? H0.y + 430, p.aside.text, t, at(c, p.aside.word) + .1, { size: 60 })) : ''), p.insert === true && !ho, tp - .06);
    },
    cues: (c, p) => [[at(c, p.tagWord), 'paper2', -6], ...(p.mult ? [0, .17, .34].map((d, i) => [at(c, p.mult.word) + d, 'click', -15 - (i % 2)]) : [])] },

  // SUMMON: the document slides to a corner, its key value gets a ruled box, the named prop arrives on a dashed connector.
  summon_prop: {
    family: 'summon', render: (t, c, p) => {
      const prev = planOf(c.id - 1).p, H0 = prev.at || { x: 260, y: 650 }, D = p.docAt || { x: 100, y: 430 };
      const doc = p.doc || prev.doc, row = p.box.row ?? prev.row ?? 2;
      const tb = at(c, p.box.word), ts = at(c, p.prop.word), ko = 1 - P(t, c.start, .3);
      const pr = { x: 630, y: 760, w: 390, ...p.prop };
      const cm = camAt(t, shots([[c.start, [1.0, 540, 600, 0, 0], .02], [tb - .04, p.insert !== true ? frame(D.x, D.y, D.x + 560, D.y + 410, { fill: .84 }) : insertFrame(D.x, D.y, row, doc.rows[row][1]), .04],
        [ts - .12, frame(Math.min(D.x, pr.x) - 10, D.y - 10, Math.max(D.x + 560, pr.x + pr.w), Math.max(D.y + 410, pr.y + pr.w), { fill: .88 }), .04]], c.end));
      const g = P(t, c.start, Math.min(.6, Math.max(.2, tb - .06 - c.start)), ease.inOut), v = docValue(D.x, D.y, row, doc.rows[row][1]);
      const ins = p.insert === true && t >= tb - .04 && t < ts - .12;
      const [ax, ay] = p.arrowTo || [100, 80];
      return insertWin(L(cm, 1, box(lerp(H0.x, D.x, g), lerp(H0.y, D.y, g), null, null, `transform:${turn(t, .25)}`, docHTML(doc)) +
          inkLayer(t, circleAt(t, tb + .05, v.cx, v.cy, v.rx, v.ry) + arrowAt(t, ts - .1, D.x + 560, v.cy + (p.arrowDy ?? 74), pr.x + ax, pr.y + ay, p.arrowCurve ?? -50, { dash: true }))) +
        (prev.aside ? L(cm, 1.04, `<div style="opacity:${ko.toFixed(3)}">${scrawl(prev.aside.x ?? H0.x + 340, prev.aside.y ?? H0.y + 430, prev.aside.text, t, -9, { size: 60 })}</div>`) : '') +
        L(cm, 1.03, prop(pr.img || pr.name, t, { ...pr, t0: ts, seed: 5, foot: .995 })), ins, tb - .04);
    },
    cues: (c, p) => [[c.start + .05, 'dossier_slide', -12], [at(c, p.box.word) + .05, 'pen_underline', -18], [at(c, p.prop.word) - .1, 'click', -14], [at(c, p.prop.word) + .25, 'click', -8]] },

  // EVIDENCE MARKS (owner 12.07.26, "does it still look like a slide?"): the numbers are marked ON the evidence, not
  // re-typed on strips. The same document stays where the last line left it (no entrance), the villain prop stays at its
  // side, each spoken figure gets a ruled box on its row, and an optional source line is typed under the sheet.
  // p: { marks: [{word, row}], fig?: {word, text}, docAt?, prop? {name,x,y,w} (defaults: the previous line's) }
  doc_marks: {
    family: 'formula', render: (t, c, p) => {
      const prev = planOf(c.id - 1).p, D = p.docAt || prev.docAt || { x: 100, y: 430 };
      const doc0 = p.doc || prev.doc || planOf(1).p.doc, pr = p.prop || prev.prop;
      // a marked figure is the evidence now: inked, not left dimmed (owner 12.07.26, v16 at 0:16)
      const doc = { ...doc0, rows: doc0.rows.map((r, i) => (p.marks || []).some(m => m.row === i) ? [r[0], r[1]] : r) };
      const H = 183 + 62 * doc.rows.length + 90;
      const cm = camAt(t, shots([[c.start, frame(Math.min(D.x, pr ? pr.x : 1e9) - 10, D.y - 10, Math.max(D.x + 560, pr ? pr.x + pr.w : 0), Math.max(D.y + H + 60, pr ? pr.y + pr.w : 0), { fill: .97 }), .04]], c.end));
      const ink = (p.marks || []).map(m => { const v = docValue(D.x, D.y, m.row, doc.rows[m.row][1]); return circleAt(t, at(c, m.word) + .05, v.cx, v.cy, v.rx, v.ry); }).join('');
      const fig = p.fig ? box(D.x + 6, D.y + H + 14, 560, null, `opacity:${P(t, at(c, p.fig.word), .3).toFixed(3)}`, `<div style="${mono(15, FORM_INK, 'letter-spacing:.2em;')}">${p.fig.text}</div>`) : '';
      return L(cm, 1, box(D.x, D.y, null, null, '', docHTML(doc)) + fig + inkLayer(t, ink)) +
        (pr ? L(cm, 1.03, prop(pr.name, t, { ...pr, t0: -9, seed: 5, foot: .995 })) : '');
    },
    cues: (c, p) => (p.marks || []).map(m => [at(c, m.word) + .05, 'pen_underline', -18]) },

  // FORMULA: the mechanism as ledger strips, one per step, each with its status; footnote and source line.
  ledger_strips: {
    family: 'formula', render: (t, c, p) => {
      const S = p.strips, X = [140, 160, 130, 150], R = [-1.2, .8, -.6, 1];
      const last = at(c, S[S.length - 1].word);
      // p.meter {name, x, y, w}: the villain object stands over the strips, which land at its foot like tickets;
      // p.y0 / p.gap / p.scale place and size the strips; p.cam: [[x0, y0, x1, y1, fill], ...] (first, then on the last strip)
      const y0 = p.y0 ?? 520, gap = p.gap ?? 120, sk = p.scale ?? 1;
      const cf = p.cam || [[120, 400, 960, 950, .93], [100, 400, 1000, 960, 1.02]];
      const cm = camAt(t, shots([[c.start, frame(cf[0][0], cf[0][1], cf[0][2], cf[0][3], { fill: cf[0][4] }), .03], [last - .08, frame(cf[1][0], cf[1][1], cf[1][2], cf[1][3], { fill: cf[1][4] }), .04]], c.end));
      const st = (s, i) => { const h = strip(t, at(c, s.word), p.w ? 540 - p.w / 2 + (X[i % 4] - 145) * .5 : X[i % 4], y0 + gap * i, p.w || 740, R[i % 4], s.label, s.status, s.color === 'crimson' ? C.crimson : C.teal, at(c, s.statusWord, at(c, s.word) + .35));
        return sk === 1 || !h ? h : `<div style="position:absolute;inset:0;transform-origin:540px ${y0 + gap * i + 36}px;transform:scale(${sk})">${h}</div>`; };
      return (p.meter ? L(cm, .95, hero(t, p.meter.img || p.meter.name, p.meter, { t0: -9 }, S.map(s => at(c, s.word) + .05))) : '') +
        L(cm, 1, (p.eyebrow ? center(420, rise(t, c.start, { d: .3 }), `<div style="${mono(22, C.label, 'font-weight:600;')}">${p.eyebrow}</div>`) : '') +
          // p.head {word, text, kicker?, y?} (ep007): the whole figure lands over the strips on its word, before they cut it up
          (p.head && p.head.kicker ? center(p.head.y ?? 392, rise(t, c.start + .2, { d: .35 }), `<div style="${mono(21, C.label, 'font-weight:600;letter-spacing:.18em;')}">${p.head.kicker}</div>`) : '') +
          (p.head && t >= at(c, p.head.word) ? center((p.head.y ?? 392) + 44, slam(t, at(c, p.head.word), 0), `<div style="${display(p.head.size || 120, C.ink)}">${p.head.text}</div>`) : '') +
          S.map(st).join('') +
          (p.footnote && t >= at(c, p.footnote.word) ? center(y0 + gap * S.length - 10, `opacity:${P(t, at(c, p.footnote.word), .3)}`, `<div style="${mono(19, C.label)}">${p.footnote.text}</div>`) : '') +
          (p.fig ? figLine(p.fig.y ?? y0 + gap * S.length + 40, p.fig.text, t, at(c, p.fig.word) + .1) : ''));
    },
    cues: (c, p) => [...(p.head ? [[at(c, p.head.word), 'click', -12]] : []), ...p.strips.map((s, i) => [at(c, s.word) - .15, 'paper', -6 - (i % 2)])] },

  // SPECIMEN: the hero object with the number that defines it; coins drop in, one light sweep, a close-up on the
  // detail word (the whole object, nothing crops), the aside.
  specimen_number: {
    family: 'specimen', render: (t, c, p) => {
      const B = p.box || { x: 330, y: 470, w: 560 };
      const tk = at(c, p.kicker?.word), tl = at(c, p.number.word), tn = at(c, p.close);
      const cm = camAt(t, shots([[c.start, frame(150, 390, 950, 1110, { fill: .92 }), .04], [tn - .05, frame(B.x - 10, B.y - 30, B.x + B.w + 10, B.y + B.w + 95, { fill: .9 }), .05]], c.end));
      const n = p.coins ?? 5, drops = n ? coinTimes(tl + .25, n, { d: .5, gap: .13 }) : [];
      const pre = t < tn - .05;
      return L(cm, .95, hero(t, p.prop, B, { t0: c.start + .05 }, [...drops, tn + .1]) +
          sheen(p.prop, t, tl + 1.0, { ...B, d: .9 }) +
          center(B.y + 618, `opacity:${pre ? P(t, c.start + .35, .4) : 0}`, label(p.label))) +
        L(cm, 1, (p.kicker && t >= tk && pre ? center(410, rise(t, tk, { d: .3 }), `<div style="${mono(20, C.label, 'font-weight:600;')}">${p.kicker.text}</div>`) : '') +
          (t >= tl && pre ? center(450, slam(t, tl, 0), `<div style="${display(150, C.ink)}">${p.number.text}</div>`) : '') +
          (p.fig && pre ? figLine(612, p.fig.text, t, tl + .4) : '') +
          (n ? coinArc(t, tl + .25, n, 520, 600, 600, B.y + 265, { arc: 90, d: .5, gap: .13, r: 24 }) : '')) +
        (p.aside ? L(cm, 1.03, scrawl(B.x + 140, B.y + 560, p.aside.text, t, at(c, p.aside.word) + .05, { size: 52, rot: -6 })) : '');
    },
    cues: (c, p) => [[c.start + .1, 'paper', -7], ...((p.coins ?? 5) ? [.75, 1.01, 1.27].map((d, i) => [at(c, p.number.word) + d, 'coin', [-7, -10, -9][i]]) : []),
      [at(c, p.close) + .1, 'click', -4], ...(p.aside ? [[at(c, p.aside.word) + .05, 'click', -14]] : [])] },

  // LOSS: the specimen's value leaves for the everyday object (coins arc out), the verdict stamp, the label struck.
  spend_loss: {
    family: 'loss', render: (t, c, p) => {
      const prev = planOf(c.id - 1).p, B = prev.box || { x: 330, y: 470, w: 560 };
      const tsp = at(c, p.spend), tsh = at(c, p.stamp.word), tw = at(c, p.strike);
      const cm = camAt(t, shots([[c.start, frame(20, 290, 960, 1180, { fill: .96 }), .06]], c.end));
      const fade = 1 - P(t, tsh - .1, .2), op = { x: 10, y: 760, w: 340, ...p.out };
      return L(cm, .95, `<div style="opacity:${lerp(1, .55, P(t, tsp, .4)).toFixed(3)}">${hero(t, prev.prop, B, { t0: -5 })}</div>` +
          center(B.y + 618, '', label(prev.label, `background:linear-gradient(${C.crimson},${C.crimson}) no-repeat 0 55%/${(100 * P(T2(t), tw - .05, .25, ease.inOut)).toFixed(1)}% 3px`))) +
        L(cm, 1, (prev.kicker ? center(410, `opacity:${fade}`, `<div style="${mono(20, C.label, 'font-weight:600;')}">${prev.kicker.text}</div>`) : '') +
          center(450, `opacity:${fade}`, `<div style="${display(150, C.ink)}">${prev.number.text}</div>`) +
          (t >= tsh ? center(470, slam(t, tsh, -5), stamp(p.stamp.text, C.crimson, 32)) : '') +
          coinArc(t, tsp + .35, 5, 520, 720, op.x + 180, op.y + 120, { arc: 200, d: .6, gap: .16, r: 24 })) +
        L(cm, 1.03, prop(op.name, t, { ...op, t0: tsp + .1, seed: 5, foot: .995 })) +
        (p.aside ? L(cm, 1.03, scrawl(B.x + 230, B.y + 640, p.aside.text, t, at(c, p.aside.word) - .05, { size: 62, rot: -6 })) : '');
    },
    cues: (c, p) => [...[.95, 1.27, 1.59].map((d, i) => [at(c, p.spend) + d, 'coin', [-9, -11, -10][i]]), [at(c, p.stamp.word), 'stamp', 0], [at(c, p.strike) - .05, 'click', -12]] },

  // X-RAY (noir): the hero cut open by the laser into an empty blueprint; the growth line draws; the number lands.
  xray_growth: {
    family: 'xray', render: (t, c, p) => {
      const g = p.growth, FV = y => g.annual * (Math.pow(1 + g.rate, y) - 1) / g.rate;
      const tx = at(c, p.xray), ty = at(c, g.word), tm = at(c, p.number.word);
      const k = P(t, ty - .1, .7, ease.inOut);
      // match cut (p.match): the specimen's object holds its exact place across the slash, and the laser cuts THAT
      const prv = planOf(c.id - 1), mB = p.match && prv.device === 'specimen_number' ? (prv.p.box || { x: 330, y: 470, w: 560 }) : null;
      const g0 = mB || p.at || { x: 220, y: 210, w: 640 }, gE = p.at || XRAY_END.pg;   // p.at: a tall object needs its own box (nothing touches the tabs)
      const pg = { x: lerp(g0.x, gE.x, k), y: lerp(g0.y, gE.y, k), w: lerp(g0.w, gE.w, k) };
      const open = mB ? frame(mB.x - 10, mB.y - 30, mB.x + mB.w + 10, mB.y + mB.w + 95, { fill: .9 }) : frame(160, 330, 920, 960, { fill: .9 });
      const kk = P(t, ty, tm - .45 - ty, ease.inOut);
      const cw = 820, ch = 190, cx0 = 130, cy0 = 930, Y = g.years, top = g.ymax || FV(Y) * 1.06;
      // one growth curve (annual/rate) by default; or explicit series [{pts:[[yr,val]], color:'gold'|'dim'}] (e.g. two payoff paths)
      const SER = g.series || [{ pts: Array.from({ length: 2 * Y + 1 }, (_, i) => [i / 2, FV(i / 2)]), color: 'gold' }];
      const y0 = g.ymin || 0, XY = q => [cx0 + q[0] / Y * cw, cy0 + ch - (q[1] - y0) / (top - y0) * ch];
      const cut = pts => pts.filter(q => q[0] <= Y * kk + 1e-9).concat(kk < 1 ? (() => { const j = pts.findIndex(q => q[0] > Y * kk); if (j < 1) return []; const a = pts[j - 1], b = pts[j], u = (Y * kk - a[0]) / (b[0] - a[0]); return [[Y * kk, lerp(a[1], b[1], u)]]; })() : []);
      const paths = SER.map(sr => { const q = cut(sr.pts); return { q: q.length > 1 ? q : sr.pts.slice(0, 2), col: sr.color === 'dim' ? '#A7B3CC' : C.gold, w: sr.color === 'dim' ? 4 : 6 }; });
      const pathD = q => q.map((v, i) => `${i ? 'L' : 'M'}${XY(v).map(z => z.toFixed(1)).join(',')}`).join('');
      const hot = paths[paths.length - 1], [lx, ly] = XY(hot.q[hot.q.length - 1]);
      const ticks = (g.ticks || [0, Y / 3, 2 * Y / 3, Y]).map(Math.round);
      const chart = t < ty ? '' : `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;opacity:${(t >= tm - .04 && (g.series || t < tm + .9) ? 0 : t >= tm ? P(t, tm + .9, .6) : P(t, ty, .4)).toFixed(3)}">
          <line x1="${cx0}" y1="${cy0 + ch}" x2="${cx0 + cw}" y2="${cy0 + ch}" stroke="#4D5D80" stroke-width="2"/>
          ${ticks.map(v => `<text x="${cx0 + v / Y * cw}" y="${cy0 + ch + 40}" fill="#7F8CA8" font-family="Plex Mono" font-size="20" letter-spacing="3" text-anchor="middle">YR ${v}</text>`).join('')}
          ${paths.map(o => `<path d="${pathD(o.q)}" fill="none" stroke="${o.col}" stroke-width="${o.w}" stroke-linejoin="round"/>`).join('')}
          <circle cx="${lx}" cy="${ly}" r="9" fill="${C.gold}"/><circle cx="${lx}" cy="${ly}" r="22" fill="none" stroke="${C.gold}" stroke-width="3" opacity=".7"/></svg>`;
      const cm = camAt(t, [...shots([[c.start, open, mB ? .02 : .06], [ty - .05, XRAY_END.cam(), .03],
        [tm - .04, frame(240, 300, 1000, 720, { fill: .92 }), .04]], Math.min(tm + .9, c.end - .75)), [Math.min(tm + 1.9, c.end - .12), ...XRAY_END.cam()]]);   // back at rest before the line ends (the next scene may match-cut)
      return L(cm, mB && t < ty ? .95 : 1,
        (() => { const kx = P(t, tx, 1.1, ease.inOut), q = lerp(-9, 109, kx);
          if (kx >= 1) return '';
          const X = r => (pg.x + pg.w * r / 100).toFixed(1);
          return `<div style="position:absolute;inset:0;clip-path:polygon(${X(q + 9)}px 0,100% 0,100% 100%,${X(q - 9)}px 100%)">` +
            prop(p.prop, t, { ...pg, t0: mB || c.afterSlash ? -9 : c.start + .02, seed: 4, noir: true, foot: .995 }) + '</div>'; })() +
        `<div style="opacity:${(1 - .72 * P(t, tm - .04, .25)).toFixed(3)}">` + xray(p.prop, t, { ...pg, t0: tx, d: 1.1, seed: 4, inner: '' }) + '</div>' + chart) +
        L(cm, 1.08, t >= tm ? box(320, 300, 620, null, `text-align:right;white-space:nowrap;${rise(t, tm, { dy: 10, d: .3 })}`,
          `<div style="${mono(20, C.gold, 'font-weight:600;')}">${p.number.kicker}</div><div style="${display(p.number.size || 150, C.cream)}margin-top:10px">${p.number.approx === false ? '' : `<span style="color:${C.gold};font-style:italic">≈</span>`}${count(t, tm, .7, 0, p.number.value)}</div>` +
          (p.number.assumes && t >= tm + .5 ? `<div style="${mono(18, '#7F8CA8')}margin-top:14px;opacity:${P(t, tm + .5, .4)}">${p.number.assumes}</div>` : '')) : '');
    },
    cues: (c, p) => [[c.start, 'boom', 2], ...(EP.premium ? [] : [[at(c, p.xray) + .05, 'laser', -12]]), [at(c, p.growth.word), 'paper', -6], [at(c, p.number.word), 'stamp', -6]] },

  // VERDICT (noir): the thesis card: gold kicker, crimson rule, the wrong name struck, the right one under it.
  verdict_card: {
    family: 'verdict', render: (t, c, p) => {
      const ta = at(c, p.strikeWord), tr = at(c, p.afterWord), td = at(c, p.aside?.word, c.end - .5);
      const dy = p.dy || 0;
      const cm = camAt(t, shots(p.plain ? [[c.start, WIDE, .03]] : [[c.start, WIDE, .04], [td - .05, frame(140, 495, 960, 1000, { fill: .96 }), .04]], c.end));   // the kicker stays in the box (never under the tabs)
      const gb = p.ghostMatch ? XRAY_END.pg : { x: 520, y: 470, w: 540 };
      const gop = p.ghostMatch ? lerp(.34, .16, P(t, c.start + .15, .6, ease.inOut)) : .16;
      const ghost = p.ghost ? `<img src="${PROPS}${p.ghost}.png" style="position:absolute;left:${gb.x}px;top:${gb.y}px;width:${gb.w}px;opacity:${gop.toFixed(3)};filter:grayscale(1) brightness(1.6)">` : '';
      // match cut from the x-ray: the ghost is seen through the x-ray's resting camera, so it holds the card's exact place
      const gcam = p.ghostMatch ? (([z, ax, ay, px, py]) => ({ z, ax, ay, px, py }))(XRAY_END.cam()) : cm;
      return L(gcam, p.ghostMatch ? 1 : .85, ghost) +
        L(cm, 1, (p.plain ? '' : thesisRule(t, c.start, 500 + dy, 520) +
          center(520 + dy, rise(t, c.start, { d: .3 }), `<div style="${mono(24, C.gold, 'font-weight:600;')}">${p.kicker}</div>`)) +
          center(600 + dy, rise(t, c.start + .1, { d: .35 }) + (p.strike === 'burn' ? burnClip(t, ta + .1, p.before, p.size || 118) : ''), `<div style="${display(p.size || 118, C.cream, 'font-style:italic;')}">${p.before}</div>`) +
          center(760 + dy, rise(t, tr - .12, { d: .35 }), `<div style="${display(p.size || 118, C.cream, 'font-style:italic;')}">${p.after}</div>`) +
          strikeStyle(t, ta + .1, p.strike || 'ink', p.strikeX?.[0] ?? 150, 662 + dy, p.strikeX?.[1] ?? 930, p.before, 600 + dy, p.size || 118)) +
        (p.aside ? L(cm, 1.08, scrawl(520, 900, p.aside.text, t, td, { size: 76, rot: -6, color: C.gold })) : '');
    },
    cues: (c, p) => [[at(c, p.strikeWord) + .1, ...(p.strike === 'burn' ? ['burn', -8] : ['click', -12])], ...(p.aside ? [[at(c, p.aside.word), 'click', -15]] : [])] },

  // FIX: the document re-filed with the new row; its value boxed; the everyday prop paid separately; the desk clears.
  refile_document: {
    family: 'fix', render: (t, c, p) => {
      const D = p.docAt || { x: 100, y: 430 }, d = p.doc;
      const tb = at(c, p.newRow.word), tpr = p.prop ? at(c, p.prop.word) : p.tuck ? at(c, p.tuck.word) : tb + .6, tcl = at(c, p.clear);
      const fDoc = frame(D.x - 10, D.y - 35, D.x + 570, D.y + 183 + 62 * (d.rows.length + 1) + 90, { fill: .84 });
      const PF = p.pullFrame || [90, 420, 990, 1220];
      const cm = camAt(t, shots([[c.start, p.tight ? fDoc : [1.0, 540, 640, 0, 0], .02], [tb - .05, p.insert !== true ? fDoc   /* the sheet's real height (rows + the new row) */ : insertFrame(D.x, D.y, d.rows.length, p.newRow.value), .04],
        [tpr - .1, frame(PF[0], PF[1], PF[2], PF[3], { fill: p.pullFill ?? .96 }), .03]], c.end));
      const out = 1 - P(t, tcl - .05, .45);
      const r = p.newRow, i = d.rows.length;
      let tuck = '';
      if (p.tuck) {
        const U = p.tuck, Wl = U.wallet, tc = at(c, U.word), tw = at(c, Wl.word);
        const k = P(T2(t), tw + .08, .45, ease.inOut);                 // slides in, on twos
        // the card is drawn UNDER the wallet and slides down behind its front: the leather hides it (a tuck, not a fade)
        const cw = Wl.w * .66, cx = Wl.x + Wl.w * .16, cy0 = Wl.y - cw * .42, cy1 = Wl.y + Wl.w * .1;   // ends with its top edge peeking from the slot
        const cyy = lerp(cy0, cy1, k), bottom = Wl.y + Wl.w * .9;
        tuck = (t >= tc ? `<div style="position:absolute;left:0;top:0;width:100%;height:${bottom.toFixed(1)}px;overflow:hidden">${prop(U.card, t, { x: cx, y: cyy, w: cw, t0: tc - .05, seed: 6, foot: .995, shadow: k < .5, extra: `transform:rotate(${lerp(-10, -2, k).toFixed(2)}deg)` })}</div>` : '') +
          hero(t, Wl.name, Wl, { t0: tw - .05 }, [tw + .5]);
      }
      const row = ledgerRow(r.label, t >= tb ? typed(r.value, 91, { color: C.teal }) : typed(r.before, 92, { color: '#8A8273' }), { size: 22, color: FORM_INK, line: 'rgba(62,76,97,.28)' });
      const v = docValue(D.x, D.y, i, r.value), pr = p.prop ? { x: 650, y: 800, w: 330, ...p.prop } : null;
      const body = landing(t, c.afterSlash ? c.start - 1 : c.start + .12, box(D.x, D.y, null, null, `transform:${turn(t, .25)}`, docHTML(d, [row])), { ox: D.x + 280, oy: D.y + 220 }) +
        inkLayer(t, circleAt(t, tb + .05, v.cx, v.cy, v.rx, v.ry)) +
        (pr ? prop(pr.img || pr.name, t, { ...pr, t0: tpr - .05, seed: 5, foot: .995 }) : '') + tuck +   // p.prop.img: the hero returns changed (ep006: the umbrella furled)
        (p.aside ? scrawl(p.aside.x ?? 520, p.aside.y ?? 1135, p.aside.text, t, at(c, p.aside.word) - .05, { size: 62, rot: -5 }) : '');
      const ins = p.insert === true && t >= tb - .05 && t < tpr - .1;
      return `<div style="opacity:${out.toFixed(3)}">${insertWin(L(cm, 1, body), ins, tb - .05)}</div>`;
    },
    cues: (c, p) => [[at(c, p.newRow.word) + .05, 'pen_underline', -18], ...(p.prop ? [[at(c, p.prop.word) - .05, 'click', -10]] : []),
      ...(p.tuck ? [[at(c, p.tuck.word) - .05, 'click', -12], [at(c, p.tuck.wallet.word) + .45, 'paper', -8]] : []), ...(p.aside ? [[at(c, p.aside.word) - .05, 'click', -15]] : []), [at(c, p.clear) + .05, 'paper', -6]] },

  // REFILE + METER (the fix in two shots): the fact sheet returns at the hook's place and size, its key row ruled and
  // the new fund typed in; on p.meter.word a cut to the villain object, whose rate wheels roll down and stop.
  // p: { doc, at, findWord, row, newRow {label, before, value, word}, meter {name, box, word, until, label, from, value, dec, suffix}, clear }
  refile_meter: {
    family: 'fix', render: (t, c, p) => {
      const H0 = p.at || { x: 260, y: 650 }, d = p.doc, M = p.meter, tm = at(c, M.word), tf = at(c, p.findWord), tb = at(c, p.newRow.word), tcl = at(c, p.clear);
      const out = 1 - P(t, tcl - .05, .45);
      if (t >= tm - .06) {
        const mp = { prop: M.name, box: M.box, enter: false, paper: true, drums: [{ word: M.word, label: M.label, from: M.from, value: M.value, dec: M.dec, suffix: M.suffix, until: M.until }] };
        return `<div style="opacity:${out.toFixed(3)}">${DEVICES.meter_run.render(t, c, mp)}</div>`;
      }
      const r = p.newRow, i = d.rows.length;
      const row = ledgerRow(r.label, t >= tb ? typed(r.value, 91, { color: C.teal }) : typed(r.before, 92, { color: '#8A8273' }), { size: 22, color: FORM_INK, line: 'rgba(62,76,97,.28)' });
      const vf = docValue(H0.x, H0.y, p.row ?? 1, d.rows[p.row ?? 1][1]), vn = docValue(H0.x, H0.y, i, r.value);
      const cm = camAt(t, shots([[c.start, frame(H0.x - 10, H0.y - 10, H0.x + 710, H0.y + 420, { fill: .97 }), .04]], c.end));
      return L(cm, 1, landing(t, c.start + .05, box(H0.x, H0.y, null, null, `transform:${turn(t, .25)}`, docHTML(d, [row])), { ox: H0.x + 280, oy: H0.y + 220 }) +
        inkLayer(t, circleAt(t, tf + .05, vf.cx, vf.cy, vf.rx, vf.ry) + circleAt(t, tb + .05, vn.cx, vn.cy, vn.rx, vn.ry)));
    },
    cues: (c, p) => [[c.start + .05, 'paper', -8], [at(c, p.findWord) + .05, 'click', -14], [at(c, p.newRow.word) + .05, 'click', -13],
      ...DEVICES.meter_run.cues(c, { drums: [{ word: p.meter.word, until: p.meter.until }] }), [at(c, p.clear) + .05, 'paper', -6]] },

  // BOX REVEAL (noir payoff without an x-ray): the evidence itself, re-lit in noir, shows the row nobody reads.
  // rows: [{label, value, word?, hot?}] (a row with a word appears on it; the hot row gets a gold rule around it);
  // number {word, value, kicker}: the payoff counts up under the document.
  box_reveal: {
    family: 'payoff', render: (t, c, p) => {
      const D = p.at || { x: 150, y: 420 }, Wd = 780, R = p.rows, tn = at(c, p.number.word);
      const hot = R.findIndex(r => r.hot), th = hot >= 0 ? at(c, R[hot].word, c.start + .5) : 1e9;
      const yB = D.y + 150 + 86 * R.length;                    // the document's foot
      const cm = camAt(t, shots([[c.start, frame(D.x - 20, D.y - 20, D.x + Wd + 20, yB + 260, { fill: .92 }), .03],
        [th - .05, p.insert !== true ? frame(D.x - 10, D.y - 10, D.x + Wd + 10, yB + 10, { fill: .97 }) : (() => { const cy = D.y + 36 + 96 + 86 * hot + 43; return frame(D.x + Wd - 470, cy - 46, D.x + Wd + 30, cy + 46, { fill: 1.0 }); })(), .04],
        [tn - .05, frame(D.x - 20, D.y - 20, D.x + Wd + 20, yB + 260, { fill: .92 }), .03]], c.end));
      const row = (r, i) => {
        const tr = at(c, r.word, -9), on = T2(t) >= tr, lit = r.hot && t >= th;
        const ring = lit ? `box-shadow:0 0 0 ${(3 * P(t, th + .05, .12)).toFixed(2)}px ${C.gold};` : '';
        // the lamp (light, not a prop): it clicks on over the hot row, a two-frame stutter, then holds
        let glow = '';
        if (r.hot && p.lamp) { const d = t - (at(c, p.lamp.word) - .05), on2 = d < 0 ? 0 : d < .07 ? 1 : d < .13 ? .25 : 1;
          if (on2) glow = `<div style="position:absolute;left:-320px;right:-320px;top:-330px;bottom:-330px;pointer-events:none;mix-blend-mode:screen;opacity:${(on2 * .95).toFixed(2)};background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,214,140,.42), rgba(255,190,110,.14) 40%, rgba(0,0,0,0) 70%)"></div>`; }
        if (p.paper) return `<div style="position:relative;display:flex;justify-content:space-between;align-items:baseline;padding:22px 14px;margin:0 -14px;border-bottom:2px dotted rgba(62,76,97,.3);opacity:${on ? 1 : 0};${lit ? `box-shadow:0 0 0 ${(3 * P(t, th + .05, .12)).toFixed(2)}px ${C.crimson};` : ''}${mono(25, r.hot ? C.ink : '#8A8273', 'font-weight:600;')}">${glow}<span>${r.label}</span><span style="color:${lit ? C.crimson : 'inherit'}">${r.value}</span></div>`;
        return `<div style="position:relative;display:flex;justify-content:space-between;align-items:baseline;padding:22px 14px;margin:0 -14px;border-bottom:2px dotted #3A4868;opacity:${on ? 1 : 0};${ring}${mono(25, r.hot ? C.cream : '#8C97B0', 'font-weight:600;')}">${glow}<span>${r.label}</span><span style="color:${lit ? C.gold : 'inherit'}">${r.value}</span></div>`;
      };
      const hc = p.paper ? FORM_INK : C.gold, head = `<div style="${mono(22, hc, 'font-weight:600;')}">${p.title}</div><div style="${mono(15, p.paper ? '#8A8273' : '#7F8CA8')}margin-top:8px">${p.sub || ''}</div><div style="height:3px;background:${p.paper ? C.ink : C.gold};margin:16px 0 4px"></div>`;
      // LAMP POOL (paper in noir, owner 12.07.26 "looks like a slide"): the sheet is lit by one warm lamp from up-left,
      // falls off to umber at its far corner, sits tilted on the dark desk with a real cast shadow and a warm spill
      // around it. Never an evenly lit white card on black.
      const pool = p.paper && c.noir, hS = 150 + 86 * R.length + 40;
      const fall = pool ? `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;background:radial-gradient(ellipse 115% 150% at 18% 0%, #FFF6E6 0%, #EEDCC0 38%, #B59878 72%, #6E5A48 100%)"></div><div class="grain" style="position:absolute;inset:0;opacity:.22;mix-blend-mode:multiply"></div>` : '';
      const doc0 = box(D.x, D.y, null, null, `transform:${turn(t, .25)}`, slip(head + R.map(row).join('') + fall, { w: Wd, noir: !p.paper, rule: p.paper ? C.ink : C.gold, pad: 36 }));
      const doc = !pool ? doc0 :
        `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 760px 520px at ${D.x + 300}px ${D.y + 140}px, rgba(255,196,130,.16), rgba(255,170,100,.05) 55%, rgba(0,0,0,0) 80%)"></div>` +
        `<div style="position:absolute;inset:0;transform-origin:${D.x + Wd / 2}px ${D.y + hS / 2}px;transform:rotate(-2.2deg)">` +
        `<div style="position:absolute;left:${D.x + 22}px;top:${D.y + 30}px;width:${Wd}px;height:${hS - 40}px;background:rgba(0,0,0,.75);filter:blur(16px)"></div>` + doc0 + '</div>';
      const num = t >= tn ? center(yB + 70, rise(t, tn, { dy: 10, d: .3 }),
        `<div style="text-align:center"><div style="${mono(20, C.gold, 'font-weight:600;')}">${p.number.kicker}</div><div style="${display(p.number.size || 140, C.cream)}margin-top:6px">${p.number.approx === false ? '' : `<span style="color:${C.gold};font-style:italic">≈</span>`}${count(t, tn, .7, 0, p.number.value, NUMFMT[p.number.fmt] || money)}</div></div>`) : '';
      const ins = p.insert === true && hot >= 0 && t >= th - .05 && t < tn - .05;
      // a slow push-in across the line (the camera breathes; a slide does not)
      const push = pool ? `transform-origin:476px ${D.y + 260}px;transform:translateX(-56px) scale(${(.78 + .04 * ease.inOut(clamp((t - c.start) / (c.end - c.start)))).toFixed(4)})` : '';   // centred on IG's safe box (x 64-888)
      return insertWin(`<div style="position:absolute;inset:0;${push}">` + L(cm, 1, doc) + L(cm, 1.06, num) + '</div>', ins, th - .05);
    },
    cues: (c, p) => [[c.start, 'boom', 2], ...(p.lamp ? [[at(c, p.lamp.word) - .06, 'click', -6]] : []), ...p.rows.filter(r => r.word).map(r => [at(c, r.word), 'click', r.hot ? -10 : -14]), [at(c, p.number.word), 'stamp', -6]] },

  // RECEIPT (number as an evidence object, not a chart): a till receipt prints from a slot, one line item per spoken
  // word; its physical length IS the number; the total lands with a slam and a ruled box. Optional stamp after.
  receipt_tally: {
    family: 'number', render: (t, c, p) => {
      const X = p.x ?? 300, Y = p.y ?? 430, Wd = p.w ?? 480, I = p.items, rowH = 54;
      const times = I.map(it => at(c, it.word)), tt = at(c, p.total.word);
      const shown = I.filter((_, i) => T2(t) >= times[i]).length;
      const feed = (i, t0) => clamp((T2(t) - t0) / .25);     // each line feeds out over .25 s, on twos
      const lenNow = 150 + I.reduce((a, _, i) => a + rowH * feed(i, times[i]), 0) + (T2(t) >= tt ? 150 * clamp((T2(t) - tt) / .3) : 0);
      const head = `<div style="text-align:center;${mono(18, C.ink, 'font-weight:600;')}">${p.header}</div><div style="text-align:center;${mono(13, C.label)}margin-top:6px">${p.sub || ''}</div><div style="border-top:2px dashed ${C.hair};margin:16px 0 8px"></div>`;
      const rows = I.slice(0, shown).map(it => `<div style="display:flex;justify-content:space-between;height:${rowH}px;align-items:center;${mono(20, C.ink)}"><span>${it.label}</span><span>${it.amount}</span></div>`).join('');
      const total = T2(t) >= tt ? `<div style="border-top:2px solid ${C.ink};margin-top:10px;padding-top:18px;display:flex;justify-content:space-between;align-items:baseline;${slam(t, tt, 0)}"><span style="${mono(20, C.ink, 'font-weight:600;')}">${p.total.label}</span><span style="${display(64, C.crimson)}">${p.total.text}</span></div>` : '';
      const zig = `<svg width="${Wd}" height="14" style="position:absolute;left:0;bottom:-13px"><path d="M0,0 ${Array.from({ length: Math.ceil(Wd / 16) }, (_, i) => `L${i * 16 + 8},12 L${i * 16 + 16},0`).join(' ')} Z" fill="#FBF8F1"/></svg>`;
      const paper = `<div style="position:absolute;left:${X}px;top:${Y}px;width:${Wd}px;height:${lenNow.toFixed(1)}px;background:#FBF8F1;box-shadow:0 2px 3px rgba(72,46,24,.18),8px 16px 26px rgba(72,46,24,.16);padding:26px 30px;box-sizing:border-box;overflow:hidden">${head}${rows}${total}</div>`;
      const slot = `<div style="position:absolute;left:${X - 40}px;top:${Y - 22}px;width:${Wd + 80}px;height:26px;border-radius:6px;background:${C.ink};box-shadow:0 6px 10px rgba(22,31,48,.25)"></div>`;
      const end = Y + Math.min(1150 - Y, 150 + rowH * I.length + 150);
      const cm = camAt(t, shots([[c.start, frame(X - 60, Y - 40, X + Wd + 60, end, { fill: .8 }), .05], [tt - .05, frame(X - 30, Y - 40, X + Wd + 30, end + 30, { fill: .95 }), .04]], c.end));
      return L(cm, 1, `<div style="position:absolute;left:0;top:${Y - 22}px;width:100%;height:${end - Y + 60}px;overflow:hidden;clip-path:inset(22px 0 -40px 0)"><div style="position:absolute;left:0;top:${22 - Y}px;width:100%">${paper}${zig.replace('position:absolute;left:0;bottom:-13px', `position:absolute;left:${X}px;top:${Y + lenNow - 1}px`)}</div></div>` + slot +
          (p.aside ? scrawl(X + 40, end + 40, p.aside.text, t, at(c, p.aside.word), { size: 56, rot: -4 }) : ''));
    },
    cues: (c, p) => [...p.items.map((it, i) => [at(c, it.word), 'click', -16 + (i % 2)]), [at(c, p.total.word), 'stamp', -8]] },

  // METER (numbers on an object, not a table): the villain object with a brass-rimmed drum counter under it. Each row
  // appears on its word and its drums roll (odometer carry) from `from` to `value`; the meter takes a small hit as a
  // row lands; a soft ratchet ticks while the drums turn. Carry-friendly: same layout line to line (seam 'carry').
  // p: { prop, box {x,y,w}, label, drums: [{word, label, value, from?, prefix?, suffix?, d? | until (word the roll lands on), hot?}], close? }
  meter_run: {
    family: 'number', render: (t, c, p) => {
      const B = p.box || { x: 300, y: 430, w: 480 }, R = p.drums, rowH = 92, PY = B.y + B.w * .98 + 30;
      const PX = 150, PW = 780, PH = 40 + rowH * Math.max(R.length, p.rows || 0);   // p.rows: reserve the card's full height when later lines add rows (no jump at the seam)
      const times = R.map(r => at(c, r.word)), last = Math.max(...times), tc = at(c, p.close);
      const cm = camAt(t, shots([[c.start, frame(PX - 20, B.y - 20, PX + PW + 20, PY + PH + 20, { fill: .9 }), .03],
        [tc - .05, frame(PX - 10, PY - 10, PX + PW + 10, PY + PH + 10, { fill: 1.0 }), .04]], c.end));
      const cell = (ch, pos, col) => {
        if (!/\d/.test(ch)) return `<span style="display:inline-block;width:22px;text-align:center;${mono(44, p.paper && p.wheel === 'black' ? (col === C.cream ? INK : C.crimson) : col, 'font-weight:600;')}">${ch}</span>`;
        const strip = Array.from({ length: 11 }, (_, k) => `<div style="height:64px;line-height:64px">${k % 10}</div>`).join('');
        // p.paper: ivory counter wheels (a real mechanical counter) instead of navy display cells
        const wheel = p.paper && p.wheel === 'black' ? 'background:linear-gradient(#000,#23201C 20%,#2E2A25 50%,#23201C 80%,#000);box-shadow:inset 0 0 0 1px rgba(140,94,8,.55),0 1px 0 rgba(255,255,255,.5)'
          : p.paper ? 'background:linear-gradient(#8E8572,#E9E2D2 18%,#FBF8F1 50%,#E9E2D2 82%,#8E8572);box-shadow:inset 0 0 0 1px rgba(29,26,23,.35),0 1px 0 rgba(255,255,255,.6)'
          : 'background:linear-gradient(#0A101C,#26324A 22%,#2E3B55 50%,#26324A 78%,#0A101C);box-shadow:inset 0 0 0 1px rgba(242,197,107,.25)';
        return `<span style="display:inline-block;position:relative;width:40px;height:64px;margin:0 2px;overflow:hidden;border-radius:3px;${wheel}">` +
          `<div style="position:absolute;left:0;right:0;top:${(-64 * pos).toFixed(1)}px;text-align:center;${mono(44, col, 'font-weight:600;')}">${strip}</div></span>`;
      };
      // odometer: digit i (from the right) turns only while every lower digit is rolling past 9
      const odo = (v, n) => { const s = String(Math.round(Math.max(0, v))).padStart(n, '0'), out = [];
        for (let i = 0; i < n; i++) { const p10 = Math.pow(10, i), base = Math.floor(v / p10) % 10, lower = v % p10;
          out.unshift(base + (i === 0 ? v % 1 : Math.max(0, lower - (p10 - 1)))); }
        return { s, pos: out }; };
      const row = (r, i) => {
        const tr = times[i]; if (T2(t) < tr && r.from == null) return '';   // a drum carried from the last line (r.from) holds its old value until its word
        const to = r.value, n = Math.max(String(Math.round(to)).length, String(Math.round(r.from ?? 0)).length, (r.dec || 0) + 1), k = P(T2(t), tr + .05, rollD(c, r), ease.inOut);
        const v = lerp(r.from ?? 0, to, k), o = odo(v, n), col = p.paper ? (p.wheel === 'black' ? (r.hot ? '#FF8A7A' : C.cream) : r.hot ? C.crimson : INK) : r.hot ? '#FF8A7A' : C.cream;
        // thousands separators sit between drums as fixed glyphs
        let html = '', j = 0;
        const lead = q => q < n - 1 && !(r.dec && q >= n - r.dec - 1) && v < Math.pow(10, n - 1 - q) - .5;
        let pad = '';   // leading blank drums go before the prefix, so the "$" sits against the first digit
        for (let q = 0; q < n; q++) { if (r.dec && q === n - r.dec) html += cell('.', 0, col); else if (!r.dec && q && (n - q) % 3 === 0 && n > 3) { if (lead(q)) pad += cell('\u00a0', 0, col); else html += cell(',', 0, col); } if (lead(q)) pad += cell(' ', 0, col).replace(/<span style="display:inline-block;width:22px/, '<span style="display:inline-block;width:40px;margin:0 2px'); else html += cell(o.s[q], o.pos[q] % 10, col); j++; }
        return `<div style="position:absolute;left:36px;right:36px;top:${24 + rowH * i}px;height:${rowH - 12}px;display:flex;justify-content:${r.label ? 'space-between' : 'center'};align-items:center;${rise(t, r.from == null ? tr : -9, { dy: 8, d: .25 })}">` +
          (r.label ? `<span style="${mono(21, p.paper ? (r.hot ? C.crimson : FORM_INK) : r.hot ? '#FF8A7A' : C.gold, 'font-weight:600;letter-spacing:.14em;')}">${r.label}</span>` : '') +
          `<span style="display:flex;align-items:center">${pad}${r.prefix ? cell(r.prefix, 0, col) : ''}${html}${r.suffix ? `<span style="${mono(30, col, 'font-weight:600;')}margin-left:8px">${r.suffix}</span>` : ''}</span></div>`;
      };
      const plate = p.paper ? `<div style="position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;background:${RELIEF} 0 0/1080px 1920px,${p.card === 'manila' ? '#D9C49A' : '#FBF8F1'};background-blend-mode:overlay;border-top:5px solid ${C.ink};` +
        `box-shadow:0 1px 0 rgba(22,31,48,.08),0 22px 30px -18px rgba(22,31,48,.28)">${R.map(row).join('')}</div>` :
        `<div style="position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;border-radius:10px;background:${C.ink};` +
        `box-shadow:inset 0 0 0 3px ${C.brass},inset 0 0 0 5px rgba(0,0,0,.4),3px 6px 6px rgba(72,46,24,.22),16px 26px 36px rgba(72,46,24,.2)">${R.map(row).join('')}</div>`;
      // p.coins {word, n}: coins leave the counter card and drop into the villain's slot on that word (each one lands as a hit)
      const Cn = p.coins, ct = Cn ? at(c, Cn.word) : 1e9, drops = Cn ? coinTimes(ct, Cn.n || 5, { d: .5, gap: .16 }) : [];
      const coins = Cn ? coinArc(t, ct, Cn.n || 5, PX + PW * .5, PY + 30, B.x + B.w * (Cn.fx ?? .5), B.y + B.w * (Cn.fy ?? .3), { arc: 160, d: .5, gap: .16, r: 22 }) : '';
      return L(cm, .95, hero(t, p.prop, B, { t0: p.enter === false ? -9 : c.start + .05 }, [...times.map(x => x + .05), ...drops]) + coins) +
        L(cm, 1, (p.enter === false ? plate : landing(t, c.start + .25, plate, { dx: 0, dy: 40, rot: 2, s0: 1.06, ox: 540, oy: PY + PH / 2 })) + (p.label ? center(B.y - 34, `opacity:${P(t, c.start + .3, .4)}`, label(p.label)) : ''));
    },
    cues: (c, p) => p.drums.filter(r => r.from == null || r.from !== r.value).flatMap(r => { const t0 = at(c, r.word) + .05, d = rollD(c, r);
      return Array.from({ length: Math.floor(d / .09) }, (_, k) => [t0 + k * .09, 'detent_click', -25 - (k % 3)]).concat([[t0 + d, 'detent_click', -15]]); })
      .concat(p.coins ? coinTimes(at(c, p.coins.word), p.coins.n || 5, { d: .5, gap: .16 }).map((x, i) => [x, 'coin', -9 - (i % 3)]) : []) },

  // DEAL (ep007): the villain deck deals the loans out as hands of four face-down cards, so the hands ARE the number
  // (story, not spreadsheet). Daylight: the deck at the top left deals p.hands hands onto the desk, one per beat, on
  // p.deal (a half hand is two cards); p.spread fans every hand open on its word; a typeset counter beside the deck
  // lands each spoken figure (the next line can carry the layout and swap the figure: count.from). Noir (p.noir):
  // hands overlap in a lamp pool on the dark desk (several loans at once); p.more deals one more hand per word,
  // p.rival lands a hand with a different back (another lender), the payoff counts up under them, p.sub types below it.
  // p: { deck? {name, x, y, w, word?}, deal?, hands, enter?, spread? {word}, count {word, label, value, from?, dec?, fmt?, hot?},
  //      noir?, more?: [{word}], rival? {word}, sub? {word, text} }
  deal_hand: {
    family: 'deal', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = (v, k) => k.fmt ? NUMFMT[k.fmt](v) : k.dec ? v.toFixed(k.dec) : Math.round(v).toLocaleString('en-US');
      const handHTML = (n, s, seed, back, w, lit = 1, fan = 1) => {
        const h = w * 1.43; let out = '';
        for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2, j = (rand(seed * 7 + i) - .5);
          const a = lerp(j * 4, q * 9 * fan, s), x = lerp(j * 4, q * w * .19 * fan, s), y = lerp(-i * 1.4, Math.abs(q) * w * .05, s);
          out += `<div style="position:absolute;left:${(-w / 2 + x).toFixed(1)}px;top:${(-h / 2 + y).toFixed(1)}px;transform-origin:50% 88%;transform:rotate(${a.toFixed(2)}deg)">${cardBack(w, back, lit)}</div>`; }
        return out; };
      const place = (cx, cy, rot, k, html, noir) => k <= 0 ? '' :
        `<div style="position:absolute;left:${cx}px;top:${cy}px;opacity:${clamp(k * 3).toFixed(3)};transform:translateY(${(-46 * (1 - k)).toFixed(1)}px) rotate(${(rot + 7 * (1 - k)).toFixed(2)}deg) scale(${(1 + .16 * (1 - k)).toFixed(4)});` +
        `filter:drop-shadow(1.5px 2px 1.5px rgba(${noir ? '6,10,20,.6' : '72,46,24,.26'})) drop-shadow(${(9 + 14 * (1 - k)).toFixed(1)}px ${(14 + 20 * (1 - k)).toFixed(1)}px ${(12 + 16 * (1 - k)).toFixed(1)}px rgba(${noir ? '4,8,18,.55' : '72,46,24,.2'}))">${html}</div>`;
      if (p.noir) {
        const S = [[430, 640, -11], [590, 600, 4], [470, 730, 9], [650, 720, -5], [560, 660, 15]];
        const times = [...Array(p.hands || 2).fill(-9), ...(p.more || []).map(m => at(c, m.word))];
        const tr = p.rival ? at(c, p.rival.word) : 1e9;
        const cm = camAt(t, shots([[c.start, frame(250, 520, 830, 1210, { fill: .86 }), .04], [tk - .05, frame(240, 520, 840, 1230, { fill: .9 }), .03]], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 620px 520px at 540px 760px, rgba(255,196,130,.2), rgba(255,170,100,.06) 55%, rgba(0,0,0,0) 80%)"></div>`;
        const hands = times.map((t0, i) => place(S[i][0], S[i][1], S[i][2], P(t2, t0, .3, ease.out), handHTML(4, .85, 11 + i, 'oxblood', 150, .92), true)).join('') +
          (p.rival ? place(S[4][0], S[4][1], S[4][2], P(t2, tr, .3, ease.out), handHTML(4, .85, 23, 'slate', 150, .92), true) : '');
        const num = t >= tk ? center(950, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(20, C.gold, 'font-weight:600;')}">${K.label}</div>` +
          `<div style="${display(K.size || 190, C.cream)}margin-top:4px">${count(t, tk, .7, 0, K.value, v => fmt(v, K))}</div></div>`) : '';
        const sub = p.sub && t >= at(c, p.sub.word) ? center(1170, `opacity:${P(t, at(c, p.sub.word), .3).toFixed(3)}`, `<div style="${mono(20, '#B9C2D6', 'font-weight:600;letter-spacing:.16em;')}">${p.sub.text}</div>`) : '';
        return L(cm, 1, pool + hands) + L(cm, 1.04, num + sub);
      }
      const D = { x: 110, y: 390, w: 300, ...(p.deck || prev.deck || {}) }, N = Math.ceil(p.hands), half = p.hands % 1 > 0;
      const td = p.enter === false ? -9 : at(c, p.deal), tEnd = p.enter === false ? -9 : Math.max(td + .6, tk + .15);
      const gap = Math.min(.16, (tEnd - td) / N);
      const ts = p.spread ? at(c, p.spread.word) : 1e9;
      const cm = camAt(t, shots([[c.start, frame(60, 380, 1020, 1170, { fill: .86 }), .03], [tk - .05, frame(60, 380, 1020, 1170, { fill: .9 }), .03]], c.end));
      const times = Array.from({ length: N }, (_, i) => td + i * gap);
      // p.cw: card width; the hands sit in two staggered rows that overlap a little, like a dealt table, not a grid of icons
      const cw = p.cw ?? 100, cols = 5, pitch = p.pitch ?? 184, rowY = p.rowY ?? [840, 1076];
      const hands = times.map((t0, i) => { const r = Math.floor(i / cols), cx = 540 + (i % cols - 2) * pitch + (r ? pitch * .15 : -pitch * .15), cy = rowY[r];
        const s = P(t2, ts + i * .03, .35, ease.inOut);
        return place(cx, cy, (rand(i + 3) - .5) * 10, P(t2, t0, .26, ease.out), handHTML(half && i === N - 1 ? 2 : 4, s, 5 + i, 'oxblood', cw, 1, p.fan ?? 1), false); }).join('');
      // the counter beside the deck: the previous line's figure holds until this line's word (count.from)
      const pk = prev.count, old = K.from != null && pk && t < tk;
      const lab = old ? pk.label : K.label, val = old ? fmt(K.from, pk) : fmt(K.value, K), hot = !old && K.hot;
      const shown = old || t >= tk;
      const CB = p.counterAt || { x: 450, y: 430 }; const counter = !shown ? '' : box(CB.x, CB.y, 540, null, 'text-align:center;' + (old ? '' : slam(t, tk, 0)),
        `<div style="${mono(21, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lab}</div><div style="${display(170, hot ? C.crimson : C.ink)}margin-top:2px">${val}</div>`);
      const tdeck = p.enter === false ? -9 : at(c, (p.deck || {}).word, td) - .12;
            return L(cm, .97, hero(t, D.name, D, { t0: tdeck }, times.map(x => x + .02))) + L(cm, 1, hands + counter);
    },
    cues: (c, p) => {
      if (p.noir) return [[c.start, 'boom', 2], ...(p.more || []).map((m, i) => [at(c, m.word) + .05, 'paper_flip_crisp', -12 - i]),
        ...(p.rival ? [[at(c, p.rival.word) + .05, 'paper_flip_crisp', -10]] : []), [at(c, p.count.word), 'stamp', -6]];
      const N = Math.ceil(p.hands), td = at(c, p.deal), tk = at(c, p.count.word);
      const gap = p.enter === false ? 0 : Math.min(.16, (Math.max(td + .6, tk + .15) - td) / N);
      return [...(p.enter === false ? [] : Array.from({ length: N }, (_, i) => [td + i * gap + .05, 'paper_flip_crisp', -15 - (i % 3)])),
        ...(p.spread ? [[at(c, p.spread.word) + .05, 'paper_flip_soft', -10]] : []), [tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
    } },

  // STACK (ep008): the villain object piles up as the number (story, not spreadsheet; the stack's height IS the count).
  // Copies of the villain prop drop onto one pile, one per beat between p.drop.word and p.drop.until (or a fixed pace),
  // each a little askew; a typeset counter beside the pile lands each spoken figure (count.from carries the last line's
  // figure until this line's word, like deal_hand); an optional sub line types under it. p.enter false: the pile is
  // already there (carried from the line before). Noir (p.noir): the pile sits in a lamp pool on the dark desk, the
  // payoff counts up under it and p.assumes prints the growth assumption in small mono (runbook: caveats on screen).
  // p: { prop, at {x (pile centre), y (pile foot)}, ew?, n, pre?, drop {word, until?}, enter?, thick?,
  //      count {word, label, value, from?, fmt?: 'pct'|'int' (default dollars), hot?, size?}, counterAt? {x,y}, sub? {word, text},
  //      noir?, assumes? }
  envelope_stack: {
    family: 'stack', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const A = p.at || { x: 330, y: 1130 }, ew = p.ew ?? 300, n = p.n, th = p.thick ?? 15, pre = p.enter === false ? n : (p.pre || 0);
      const td = p.enter === false ? -9 : at(c, p.drop.word), tu = p.enter === false ? -9 : at(c, p.drop.until, td + .9) + .1;
      const gap = Math.max(.05, (tu - td) / Math.max(1, n - pre));
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      // the pile: each copy is the same cut-out, offset up by the paper's thickness, turned a few degrees, dropped on its beat
      const pile = Array.from({ length: n }, (_, i) => {
        const t0 = i < pre ? -9 : td + (i - pre) * gap, dx = (rand(i * 5 + 2) - .5) * 26, r = (rand(i * 3 + 7) - .5) * 7;
        return prop(p.prop, t, { x: A.x - ew / 2 + dx, y: A.y - ew - i * th, w: ew, t0, seed: 4 + i, noir: !!p.noir, foot: .995, shadow: i === 0 || p.noir,
          extra: `transform-origin:50% 88%;transform:rotate(${r.toFixed(2)}deg)` });
      }).join('');
      const top = A.y - ew * .8 - (n - 1) * th;                 // the pile's highest edge
      if (p.noir) {
        // one slow push across the whole line (the camera breathes; it does not cut on the number)
        const cm = camAt(t, shots([[c.start, frame(A.x - ew / 2 - 60, top - 100, A.x + ew / 2 + 60, A.y + 310, { fill: .92 }), .07]], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 680px 720px at ${A.x}px ${A.y - 60}px, rgba(255,196,130,.24), rgba(255,170,100,.06) 55%, rgba(0,0,0,0) 80%)"></div>`;
        const num = t >= tk ? center(A.y + (p.numDy ?? 40), rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;')}">${K.label}</div>` +
          `<div style="${display(K.size || 170, C.cream)}margin-top:4px">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(20, '#9AA6BE')}margin-top:12px;opacity:${P(t, tk + .5, .4).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + pile) + L(cm, 1.04, num);
      }
      const CB = p.counterAt || { x: 500, y: 520 };
      const cm = camAt(t, shots([[c.start, frame(60, 380, 1020, 1170, { fill: .88 }), .03], [tk - .05, frame(60, 380, 1020, 1170, { fill: .92 }), .03]], c.end));
      const pk = prev.count, old = K.from != null && pk && t < tk;
      const lab = old ? pk.label : K.label, val = old ? (NUMFMT[pk.fmt] || money)(K.from) : fmt(K.value), hot = !old && K.hot;
      const counter = !(old || t >= tk) ? '' : box(CB.x, CB.y, 520, null, 'text-align:center;' + (old ? '' : slam(t, tk, 0)),
        `<div style="${mono(25, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lab}</div><div style="${display(K.size || 170, hot ? C.crimson : C.ink)}margin-top:2px">${val}</div>`);
      const S = p.sub, ts = S ? at(c, S.word) : 1e9;
      const sub = S && t >= ts ? box(CB.x, CB.y + 250, 520, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(25, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}">${S.text}</div>`) : '';
      return L(cm, .97, pile) + L(cm, 1, counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) out.unshift([c.start, 'boom', 2]);
      if (p.enter === false) return out;
      const pre = p.pre || 0, td = at(c, p.drop.word), tu = at(c, p.drop.until, td + .9) + .1, gap = Math.max(.05, (tu - td) / Math.max(1, p.n - pre));
      return [...Array.from({ length: p.n - pre }, (_, i) => [td + i * gap + .05, i % 2 ? 'paper_flip_soft' : 'paper_flip_crisp', -16 - (i % 3)]), ...out];
    } },

  // DRIP (ep009): numbers as a glass filling. The villain tap drips on its beats; each drop falls (gravity, on twos)
  // from the spout into a glass whose water rises (the water is the glass cut-out's own silhouette, filled from
  // below to the level: it can never spill outside the glass); a typeset counter beside lands each figure
  // (count.from carries the last line's figure), an optional sub line types under it; enter:false carries the scene.
  // Noir: no tap; a row of filled glasses in a lamp pool (one per year), each topping up on its beat, the payoff
  // counts up under them, `assumes` prints the growth assumption in small mono.
  // p: { tap {name,x,y,w,spout:[fx,fy]}, glass {name,x,y,w,base,rim}, drops {word, until, n}, level [from, to],
  //      count {word,label,value,from,fmt,hot,size}, counterAt, sub {word,text}, enter, noir, n, gw, assumes, numDy }
  drip_glass: {
    family: 'fill', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const G = p.glass, gb = G.base ?? .1, gr = G.rim ?? .9;          // water band, as fractions of the glass's height from its foot
      const ink = 'rgba(52,62,70,.75)';
      // water in one glass at fill k (0..1 of the band), masked by the glass's own alpha
      const water = (g, k, noir) => {
        if (k <= 0) return '';
        const lv = (gb + (gr - gb) * k) * 100, b0 = gb * 100;
        const col = noir ? '128,176,192' : '92,128,138', top = noir ? 'rgba(242,197,107,.55)' : 'rgba(250,246,236,.85)';
        return `<div style="position:absolute;left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.w}px;transform-origin:50% 90%;transform:${turn(t2, 1)};` +
          `-webkit-mask-image:url('${PROPS}${G.name}.png');-webkit-mask-size:100% 100%;mask-image:url('${PROPS}${G.name}.png');mask-size:100% 100%;` +
          `background:linear-gradient(to top, rgba(${col},0) 0%, rgba(${col},0) ${b0}%, rgba(${col},.62) ${b0}%, rgba(${col},.44) ${(lv - 1.2).toFixed(2)}%, ${top} ${(lv - 1.2).toFixed(2)}%, ${top} ${lv.toFixed(2)}%, rgba(0,0,0,0) ${lv.toFixed(2)}%);mix-blend-mode:multiply"></div>`;
      };
      if (p.noir) {
        const n = p.n || 10, gw = p.gw ?? 170, A = p.at || { x: 540, y: 980 };
        const td = at(c, p.drops.word), tu = at(c, p.drops.until, td + .9) + .1, gap = Math.max(.05, (tu - td) / n);
        const cols = Math.ceil(n / 2), sp = gw * 1.02;
        const cells = Array.from({ length: n }, (_, i) => {
          const r = i < cols ? 0 : 1, j = r ? i - cols : i, s = r ? 1 : .9;
          const w = gw * s, x = A.x - (cols * sp * s) / 2 + j * sp * s + (r ? 0 : sp * .5 * s * 0) , y = A.y - w - (r ? 0 : gw * .55);
          return { x, y, w, i, r };
        }).sort((a, b) => a.r - b.r);
        const glasses = cells.map(g => {
          const t0 = td + g.i * gap, k = c.afterSlash && t < c.start + .05 ? 0 : P(t2, t0, .35, ease.out);
          return prop(G.name, t, { x: g.x, y: g.y, w: g.w, t0: -9, seed: 4 + g.i, noir: true, foot: .995 }) + water(g, .78 * k, true);
        }).join('');
        const top = A.y - gw * 1.6;
        const cm = camAt(t, shots([[c.start, frame(A.x - cols * sp / 2 - 60, top - 90, A.x + cols * sp / 2 + 60, A.y + 330, { fill: .92 }), .07]], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 720px 640px at ${A.x}px ${A.y - 120}px, rgba(255,196,130,.24), rgba(255,170,100,.06) 55%, rgba(0,0,0,0) 80%)"></div>`;
        const num = t >= tk ? center(A.y + (p.numDy ?? 40), rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;')}">${K.label}</div>` +
          `<div style="${display(K.size || 170, C.cream)}margin-top:4px">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(20, '#9AA6BE')}margin-top:12px;opacity:${P(t, tk + .5, .4).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + glasses) + L(cm, 1.04, num);
      }
      const T = p.tap, sp = T.spout || [.2, .8], sx = T.x + T.w * sp[0], sy = T.y + T.w * sp[1];
      const lv0 = (p.level || [0, 1])[0], lv1 = (p.level || [0, 1])[1];
      const n = p.drops ? p.drops.n : 0, td = p.drops ? at(c, p.drops.word) : 1e9, tu = p.drops ? at(c, p.drops.until, td + 1.2) + .1 : 1e9;
      const gap = n ? Math.max(.12, (tu - td) / n) : 1, FALL = .32;
      const surf = k => G.y + G.w * (1 - (gb + (gr - gb) * k));            // the water's surface y at fill k
      const landed = Array.from({ length: n }, (_, i) => td + i * gap + FALL);
      const nl = landed.filter(x => t2 >= x).length, k = n ? lerp(lv0, lv1, nl / n) : lv1;
      // the drops: teardrops in the tap's ink, falling with gravity, a ring where each one lands
      const drops = Array.from({ length: n }, (_, i) => {
        const t0 = td + i * gap, u = (t2 - t0) / FALL;
        if (u < 0 || u > 1.6) return '';
        if (u <= 1) {
          const y = lerp(sy, surf(k), u * u), s = 1 + .35 * u;
          return `<svg style="position:absolute;left:${(sx - 11).toFixed(1)}px;top:${(y - 30 * s).toFixed(1)}px" width="22" height="${(32 * s).toFixed(0)}" viewBox="0 0 22 32" preserveAspectRatio="none"><path d="M11 1 C11 1 20 15 20 21 A9 9 0 0 1 2 21 C2 15 11 1 11 1Z" fill="rgba(150,184,190,.9)" stroke="${ink}" stroke-width="1.6"/><path d="M7 21 A4 4 0 0 0 10 26" stroke="rgba(255,255,255,.8)" stroke-width="1.6" fill="none"/></svg>`;
        }
        const r = (u - 1) / .6, rw = 30 + 70 * r;
        return `<div style="position:absolute;left:${(sx - rw / 2).toFixed(1)}px;top:${(surf(k) - rw * .12).toFixed(1)}px;width:${rw.toFixed(1)}px;height:${(rw * .24).toFixed(1)}px;border-radius:50%;border:2px solid rgba(250,246,236,${(.85 * (1 - r)).toFixed(3)})"></div>`;
      }).join('');
      // a bead swelling at the spout between drops (it reads as a running tap even between beats)
      const bead = n && t2 >= td - .6 && t2 < tu + 1 ? (() => { const ph = ((t2 - td + 1) % gap) / gap, r = 4 + 6 * ph;
        return `<div style="position:absolute;left:${(sx - r).toFixed(1)}px;top:${(sy - 2).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2.3 * r).toFixed(1)}px;border-radius:50% 50% 50% 50% / 40% 40% 60% 60%;background:rgba(150,184,190,.9);border:1.5px solid ${ink}"></div>`; })() : '';
      const enter = p.enter !== false;
      const tapH = prop(T.name, t, { ...T, t0: enter ? -9 : -9, seed: 5, foot: .995 });
      const glassH = prop(G.name, t, { ...G, t0: enter && p.glassWord ? at(c, p.glassWord) - .05 : -9, seed: 6, foot: .995 });
      const showWater = !(enter && p.glassWord) || t2 >= at(c, p.glassWord) + .3;
      const CB = p.counterAt || { x: 500, y: 520 };
      const pk = prev.count, old = K.from != null && pk && t < tk;
      const lab = old ? pk.label : K.label, val = old ? (NUMFMT[pk.fmt] || money)(K.from) : fmt(K.value), hot = !old && K.hot;
      const counter = !(old || t >= tk) ? '' : box(CB.x, CB.y, 520, null, 'text-align:center;' + (old ? '' : slam(t, tk, 0)),
        `<div style="${mono(25, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lab}</div><div style="${display(K.size || 170, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const S = p.sub, ts = S ? at(c, S.word) : 1e9;
      const sub = S && t >= ts ? box(CB.x, CB.y + 250, 520, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(25, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}">${S.text}</div>`) : '';
      const F = p.frame || [60, 380, 1020, 1170];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .88 }), .03], [tk - .05, frame(...F, { fill: .92 }), .03]], c.end));
      return L(cm, .97, glassH + (showWater ? water(G, k, false) : '') + drops + bead + tapH) + L(cm, 1, counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) {
        const n = p.n || 10, td = at(c, p.drops.word), tu = at(c, p.drops.until, td + .9) + .1, gap = Math.max(.05, (tu - td) / n);
        return [[c.start, 'boom', 2], ...Array.from({ length: n }, (_, i) => [td + i * gap, 'drip', -20 - (i % 3)]), ...out];
      }
      if (!p.drops) return out;
      const n = p.drops.n, td = at(c, p.drops.word), tu = at(c, p.drops.until, td + 1.2) + .1, gap = Math.max(.12, (tu - td) / n);
      return [...(p.glassWord && p.enter !== false ? [[at(c, p.glassWord) - .05, 'click', -12]] : []), ...Array.from({ length: n }, (_, i) => [td + i * gap + .32, 'drip', -12 - (i % 3)]), ...out];
    } },
  // PRICE TAG (ep010): numbers on a kraft tag hung from the villain prop on red twine. The prop drops on its word; the
  // tag hangs from a pivot on it (fx, fy of the prop's width) and each figure is typed onto the tag on its word, the
  // tag swinging on a damped pendulum as it lands (a physical beat per number, no slide). enter:false carries the prop
  // and the last line's tag, which flips over (squeeze through its edge) to new figures on this line's first row word.
  // A typeset counter beside lands the result (count.from carries), an optional sub line types under it.
  // p: { parcel {name,word?,x,y,w}, tag {fx,fy,len,w}, rows [{word,label,value}], count {word,label,value,from,fmt,hot,size},
  //      counterAt, sub {word,text}, enter, frame [x0,y0,x1,y1] }
  price_tag: {
    family: 'tag', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.parcel, G = p.tag || {}, enter = p.enter !== false;
      const tp = enter ? at(c, B.word, c.start) - .05 : -9;
      const rows = p.rows || [], tr = rows.map(r => at(c, r.word));
      const old = !enter && prev.rows ? prev.rows : null, tf = p.flipWord ? at(c, p.flipWord) : rows.length ? tr[0] : 1e9;   // the flip: on flipWord, else the first figure
      const px = B.x + B.w * (G.fx ?? .9), py = B.y + B.w * (G.fy ?? .55), len = G.len ?? 70, tw = G.w ?? 330, th = tw * .7;
      // the swing: a damped pendulum kicked on each landing (and once as the tag drops in with the parcel)
      const kicks = [...(enter ? [tp + .35] : []), ...(old && p.flipWord ? [tf + .16] : []), ...tr.map(x => x + .02)];
      const ang = -3 + kicks.reduce((a, te, i) => { const u = t2 - te; return u < 0 ? a : a + (i % 2 ? -1 : 1) * 7 * Math.exp(-2.4 * u) * Math.sin(7 * u); }, 0);
      const flipK = old ? P(t, tf - .16, .32, ease.inOut) : 1, sq = old ? Math.abs(Math.cos(Math.PI * flipK)) : 1;
      const face = old && flipK < .5 ? old.map(r => ({ ...r, on: -9 })) : rows.map((r, i) => ({ ...r, on: old ? Math.max(tr[i], tf) : tr[i] }));
      const ink = '#2A2621';
      const rowH = face.map(r => `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;${t < r.on ? 'opacity:0;' : r.on > 0 ? rise(t, r.on, { dy: 8, d: .28 }) : ''}">` +   // a row not yet landed keeps its place (no jump)
        `<span style="${mono(17, '#5B4A36', 'font-weight:600;letter-spacing:.16em;')}">${r.label}</span>` +
        `<span style="${display(r.size || 62, ink)}line-height:1;white-space:nowrap">${r.count != null && r.on > 0 ? count(t, r.on, .5, 0, r.count) : r.value}</span></div>`).join('');   // r.count: the figure rolls up as it lands
      // the tag: kraft card with clipped top corners, a reinforced eyelet, a ruled border, a little wear
      const tag = `<div style="position:absolute;left:${(-tw / 2).toFixed(1)}px;top:${len}px;width:${tw}px;height:${th.toFixed(1)}px;transform:scaleX(${sq.toFixed(3)});` +
        `clip-path:polygon(16% 0,84% 0,100% 18%,100% 100%,0 100%,0 18%);background:radial-gradient(ellipse at 30% 25%,#D9BF93,#C4A472 70%,#B8956A);` +
        `box-shadow:inset 0 0 18px rgba(90,60,30,.35)">` +
        `<div style="position:absolute;left:50%;top:14px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#EADBC0;box-shadow:inset 0 0 0 5px #C9AE82,inset 0 0 0 6px rgba(70,46,24,.5)"></div>` +
        `<div style="position:absolute;left:14px;right:14px;top:50px;bottom:14px;border-top:1.5px solid rgba(70,46,24,.45);padding:2px 8px 0">${rowH}</div></div>`;
      const twine = `<div style="position:absolute;left:-1.5px;top:0;width:3px;height:${len + 27}px;background:linear-gradient(#9E2B25,#7E1F1B);border-radius:2px"></div>`;
      const tagOp = enter ? clamp((t2 - tp - .3) * 5) : 1;
      const hang = tagOp <= 0 ? '' : `<div style="position:absolute;left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;width:0;height:0;opacity:${tagOp.toFixed(3)};transform-origin:0 0;transform:rotate(${ang.toFixed(2)}deg);` +
        `filter:drop-shadow(${(LIGHT.x * 16).toFixed(1)}px 16px 14px rgba(72,46,24,.28))">${twine}${tag}</div>`;
      const parcel = prop(B.name, t, { ...B, t0: tp, seed: 5, foot: .995 });
      const CB = p.counterAt || { x: 500, y: 420 };
      const pk = prev.count, oc = K.from != null && pk && t < tk;
      const lab = oc ? pk.label : K.label, val = oc ? (NUMFMT[pk.fmt] || money)(K.from) : fmt(K.value), hot = !oc && K.hot;
      const counter = !(oc || t >= tk) ? '' : box(CB.x, CB.y, 520, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
        `<div style="${mono(25, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lab}</div><div style="${display(K.size || 170, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const S = p.sub, ts = S ? at(c, S.word) : 1e9;
      const sub = S && t >= ts ? box(CB.x, CB.y + 250, 520, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(25, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}">${S.text}</div>`) : '';
      const F = p.frame || [60, 380, 1020, 1170];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .88 }), .03], [tk - .05, frame(...F, { fill: .92 }), .03]], c.end));
      return L(cm, .97, parcel + hang) + L(cm, 1, counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.enter !== false && p.parcel.word) out.push([at(c, p.parcel.word) + .1, 'cardboard_tap', -10]);
      if (p.enter === false && p.rows && p.rows.length) out.push([at(c, p.flipWord || p.rows[0].word) - .16, 'paper_flip_soft', -14]);
      (p.rows || []).forEach((r, i) => { if (!(p.enter === false && i > 0 && r.word === p.rows[0].word)) out.push([at(c, r.word) + .02, 'paper_tick', -14]); });
      return out;
    } },

  // SCALE TAGS (ep015): numbers weighed on the villain object. Two kraft tags on red twine hang from points on the prop
  // (a balance's two pans, a ledger's two hooks): each tag's figure is typed on its word and the tag swings on a damped
  // pendulum as it lands, the prop squashes on each landing; the heavy side's figure is crimson (tag.hot). A typeset
  // counter beside lands a third figure (count.from carries the last line's; fmt from NUMFMT); an optional sub line.
  // enter:false carries the prop and both tags already filled (a tag's rows may be replaced: tags[i].rows).
  // p: { prop {name,x,y,w}, tags [{fx, fy, len?, w?, rows [{label, value, word, size?}], hot?}], count? {word,label,value,from,fmt,hot,size},
  //      counterAt {x,y}, sub? {word,text}, enter, frame [x0,y0,x1,y1] }
  scale_tags: {
    family: 'weigh', render: (t, c, p) => {
      const t2 = T2(t), prev = planOf(c.id - 1).p, enter = p.enter !== false;
      const back = k => { for (let i = c.id - 1; i > 0; i--) { const q = planOf(i); if (q.device !== 'scale_tags') break; if (q.p[k]) return q.p[k]; } return null; };   // carried lines read the tags of the line that set them
      const B = p.prop || back('prop'), TG = p.tags || back('tags') || [];
      const ink = '#2A2621', K = p.count;
      const hits = (p.hits || []).map(w => at(c, w) + .02), landings = [...hits];   // p.hits: words that knock the scale (the tags swing, the prop squashes)
      const tags = TG.map((G, gi) => {
        const rows = G.rows || [], carried = !enter && !(p.tags && p.tags[gi] && p.tags[gi].fresh);
        const tr = rows.map(r => carried ? -9 : at(c, r.word));
        tr.forEach(x => x > 0 && landings.push(x));
        const px = B.x + B.w * G.fx, py = B.y + B.w * G.fy, len = G.len ?? 60, tw = G.w ?? 250, th = tw * .62;
        const kicks = [...hits, ...tr.filter(x => x > 0).map(x => x + .02)].sort((x, y) => x - y);
        const ang = (G.rest ?? 0) + kicks.reduce((a, te, i) => { const u = t2 - te; return u < 0 ? a : a + (i % 2 ? -1 : 1) * (G.swing ?? 6) * Math.exp(-2.4 * u) * Math.sin(7 * u); }, 0);
        const rowH = rows.map((r, i) => `<div style="text-align:center;margin-top:6px;${t < tr[i] ? 'opacity:0;' : tr[i] > 0 ? rise(t, tr[i], { dy: 8, d: .28 }) : ''}">` +
          `<div style="${mono(G.labelSize || 18, "#5B4A36", "font-weight:600;letter-spacing:.14em;")}">${r.label}</div>` +
          `<div style="${display(r.size || 54, G.hot ? C.crimson : ink)}line-height:1;white-space:nowrap;margin-top:2px">${r.value}</div></div>`).join('');
        const tag = `<div style="position:absolute;left:${(-tw / 2).toFixed(1)}px;top:${len}px;width:${tw}px;height:${th.toFixed(1)}px;` +
          `clip-path:polygon(16% 0,84% 0,100% 20%,100% 100%,0 100%,0 20%);background:radial-gradient(ellipse at 30% 25%,#D9BF93,#C4A472 70%,#B8956A);box-shadow:inset 0 0 18px rgba(90,60,30,.35)">` +
          `<div style="position:absolute;left:50%;top:10px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#EADBC0;box-shadow:inset 0 0 0 4px #C9AE82,inset 0 0 0 5px rgba(70,46,24,.5)"></div>` +
          `<div style="position:absolute;left:12px;right:12px;top:40px;bottom:10px;border-top:1.5px solid rgba(70,46,24,.45)">${rowH}</div></div>`;
        const twine = `<div style="position:absolute;left:-1.5px;top:0;width:3px;height:${len + 21}px;background:linear-gradient(#9E2B25,#7E1F1B);border-radius:2px"></div>`;
        const tIn = carried ? -9 : Math.min(...tr) - .12, op = carried ? 1 : clamp((t2 - tIn) * 6);   // a tag drops in with its first figure (an empty tag reads as a blank card)
        return op <= 0 ? '' : `<div style="position:absolute;left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;width:0;height:0;opacity:${op.toFixed(3)};transform-origin:0 0;transform:rotate(${ang.toFixed(2)}deg);` +
          `filter:drop-shadow(${(LIGHT.x * 14).toFixed(1)}px 14px 12px rgba(72,46,24,.28))">${twine}${tag}</div>`;
      }).join('');
      const scale = hero(t, B.name, B, { t0: enter ? c.start + .05 : -9 }, landings.map(x => x + .02));
      let counter = '', sub = '';
      if (K) {
        const tk = at(c, K.word), fmt = v => (NUMFMT[K.fmt] || money)(v), CB = p.counterAt || { x: 520, y: 380 };
        const pk = prev.count, oc = K.from != null && pk && t < tk;
        const lab = oc ? pk.label : K.label, val = oc ? (NUMFMT[pk.fmt] || money)(K.from) : fmt(K.value), hot = !oc && K.hot;
        counter = !(oc || t >= tk) ? '' : box(CB.x, CB.y, 500, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
          `<div style="${mono(24, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lab}</div><div style="${display(K.size || 150, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${K.approx && !oc ? `<span style="color:${C.brass};font-style:italic">≈</span>` : ''}${val}</div>`);
        const S = p.sub, ts = S ? at(c, S.word) : 1e9;
        sub = S && t >= ts ? box(CB.x, CB.y + (K.size || 150) + 60, 500, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}">${S.text}</div>`) : '';
      }
      const F = p.frame || [60, 330, 1020, 1200];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .9 }), .03]], c.end));
      return L(cm, .97, scale + tags) + L(cm, 1, counter + sub);
    },
    cues: (c, p) => {
      const out = [], enter = p.enter !== false;
      (p.tags || []).forEach(G => (G.rows || []).forEach(r => { if (enter || G.fresh) out.push([at(c, r.word) + .02, 'paper_tick', -14]); }));
      (p.hits || []).forEach(w => out.push([at(c, w) + .02, 'click', -16]));
      if (p.count) out.push([at(c, p.count.word), p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]);
      return out;
    } },

  // SHARE LINE (ep011): a number as a share OF the villain object. A ruled crimson line is drawn across the prop at the
  // share's height on its word (left to right, with end ticks); the part above it takes a fine crimson hatch masked by
  // the prop's own silhouette (it can never spill off the object), and two small typeset labels name the parts. A
  // typeset counter beside lands the figure (count.from carries); an optional sub line types under it; enter:false
  // carries the prop and the line already drawn. Noir: the object in a lamp pool, already x-rayed to an empty
  // blueprint when the slash lands, the share line in gold over it, the payoff counts up under it, `assumes` in mono.
  // p: { prop {name,word?,x,y,w}, body [y0,y1] (the object's top and bottom as fractions of its square), split {word, frac,
  //      top, bottom} (frac of the body from the top), count {word,label,value,from,fmt,hot,size}, counterAt, sub {word,text},
  //      enter, frame [x0,y0,x1,y1], noir, assumes, numDy }
  share_line: {
    family: 'share', render: (t, c, p) => {
      const K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false, S = p.split || {};
      const [b0, b1] = p.body || [.2, .95];
      const tl = enter || p.noir ? at(c, S.word, c.start) : -9;           // carried: the line is already drawn
      const ly = B.y + B.w * (b0 + (b1 - b0) * (S.frac ?? .22));            // the line's height on the object
      const noir = !!p.noir, col = noir ? C.gold : C.crimson, k = noir && c.afterSlash && tl < c.start + .1 ? 1 : P(T2(t), tl, .4, ease.inOut);
      const x0 = B.x + B.w * .03, x1 = B.x + B.w + 24, xe = lerp(x0, x1, k);
      const img = `${PROPS}${B.name}.png`, mask = `-webkit-mask-image:url('${img}');-webkit-mask-size:100% 100%;mask-image:url('${img}');mask-size:100% 100%;`;
      // the hatch above the line, inside the silhouette only; it fills in behind the rule as it is drawn
      const hatch = k <= 0 ? '' : `<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;height:${B.w}px;transform-origin:50% 90%;transform:${turn(T2(t), 1)};${mask}` +
        `clip-path:inset(0 ${(100 * (1 - (xe - B.x) / B.w)).toFixed(2)}% ${(100 * (1 - (ly - B.y) / B.w)).toFixed(2)}% 0);` +
        `background:repeating-linear-gradient(-45deg, rgba(${noir ? '242,197,107' : '150,22,22'},${noir ? .7 : .62}) 0 ${noir ? 5 : 4}px, transparent ${noir ? 5 : 4}px 13px);mix-blend-mode:${noir ? 'screen' : 'multiply'}"></div>`;
      const tick = x => `<div style="position:absolute;left:${(x - 1.5).toFixed(1)}px;top:${(ly - 16).toFixed(1)}px;width:3px;height:32px;background:${col}"></div>`;
      const rule = k <= 0 ? '' : `<div style="position:absolute;left:${x0}px;top:${(ly - 2).toFixed(1)}px;width:${(xe - x0).toFixed(1)}px;height:4px;background:${col};${noir ? 'box-shadow:0 0 8px rgba(242,197,107,.55)' : ''}"></div>` +
        tick(x0) + (k >= 1 ? tick(x1) : '');
      const lab = (txt, y, o) => `<div style="position:absolute;left:${x1 + 14}px;top:${y.toFixed(1)}px;white-space:nowrap;opacity:${o.toFixed(3)};${mono(noir ? 32 : 27, noir ? C.gold : C.crimson, 'font-weight:600;letter-spacing:.16em;')}">${txt}</div>`;
      const lo = P(t, tl + .35, .3), labels = S.top && lo > 0 ? lab(S.top, ly - 46, lo) + (S.bottom ? lab(S.bottom, ly + 14, lo * (noir ? .8 : .7)).replace(noir ? C.gold : C.crimson, noir ? '#A7B3CC' : C.label) : '') : '';
      if (noir) {
        const A = p.frame || [B.x - 60, B.y + B.w * b0 - 120, B.x + B.w + 220, B.y + B.w + 330];
        // p.cut {word}: a cut in to the object and the number once the payoff has landed (no frozen hold)
        const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, A2 = p.cut && p.cut.frame || [B.x + B.w * .05, B.y + B.w * b0 - 70, B.x + B.w * .95 + 60, B.y + B.w + 300];
        const cm = camAt(t, shots([[c.start, frame(...A, { fill: .92 }), .07], ...(p.cut ? [[tc, frame(...A2, { fill: .95 }), .04]] : [])], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 700px 620px at ${B.x + B.w / 2}px ${B.y + B.w * .7}px, rgba(255,196,130,.22), rgba(255,170,100,.06) 55%, rgba(0,0,0,0) 80%)"></div>`;
        // the blueprint keeps the object's own drawing faintly inside (staves, hoops): it reads as the object, not a blob
        const ghost = `<img src="${img}" style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;opacity:.34;mix-blend-mode:screen;filter:grayscale(1) contrast(1.6) brightness(1.05)">`;
        const obj = prop(B.name, t, { ...B, t0: -9, seed: 4, noir: true, foot: .995 }) + xray(B.name, t, { ...B, t0: c.start - 3, d: .1, seed: 4 }) + ghost;
        const ny = B.y + B.w + (p.numDy ?? 20);
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;')}">${K.label}</div>` +
          `<div style="${display(K.size || 170, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(20, '#9AA6BE')}margin-top:12px;opacity:${P(t, tk + .5, .4).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + obj + hatch + rule + labels) + L(cm, 1.04, num);
      }
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;             // no word: the prop was carried in (oneTake.carry)
      const obj = hero(t, B.name, B, { t0: tp }, [tl + .4]);                 // the object takes the line like a hit
      const CB = p.counterAt || { x: 500, y: 420 };
      const pk = prev.count, oc = K.from != null && pk && t < tk;
      const lb = oc ? pk.label : K.label, val = oc ? (NUMFMT[pk.fmt] || money)(K.from) : fmt(K.value), hot = !oc && K.hot;
      const counter = !(oc || t >= tk) ? '' : box(CB.x, CB.y, 520, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
        `<div style="${mono(25, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.18em;')}">${lb}</div><div style="${display(K.size || 170, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const SB = p.sub, ts = SB ? at(c, SB.word) : 1e9;
      const sub = SB && t >= ts ? box(CB.x, CB.y + 250, 520, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(25, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}">${SB.text}</div>`) : '';
      const F = p.frame || [60, 380, 1020, 1170];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .88 }), .03], [tk - .05, frame(...F, { fill: .92 }), .03]], c.end));
      return L(cm, .97, obj + hatch + rule + labels) + L(cm, 1, counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) return [[c.start, 'boom', 2], ...out, ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      if (p.enter !== false) { if (p.prop.word) out.push([at(c, p.prop.word) - .05, 'click', -12]); if (p.split) out.push([at(c, p.split.word) + .05, 'pen_underline', -16]); }
      return out;
    } },

  // SPREAD BARS (ep012): two ruled Swiss-editorial vertical columns beside the villain prop, comparing two rates or
  // ten-year outcomes (story, not spreadsheet). Daylight: villain prop at hero scale on the left (takes a hit as each
  // bar lands); a Bodoni counter above (count.from carries); two architectural columns rise from an engraved baseline
  // on their words (a crimson sliver vs an ink/brass column). enter:false carries the prop and columns and draws a
  // crimson dimension bracket between them (p.bracket {word, text}). Noir (p.noir): warm lamp pool on dark desk,
  // hero prop on the left, two gold/cream columns on the right, payoff counts up beneath in giant Bodoni + `assumes`.
  spread_bars: {
    family: 'spread', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false, noir = !!p.noir;
      const bars = p.bars || [];
      const BA = p.barsAt || (noir ? { x: 540, y: 420, w: 380, h: 350 } : { x: 530, y: 690, w: 380, h: 350 });
      const baseY = BA.y + BA.h, maxH = BA.h - 72, colW = 108;
      const xs = [BA.x + BA.w * .24 - colW / 2, BA.x + BA.w * .76 - colW / 2];
      const bTimes = bars.map((b, i) => !enter ? -9 : b.word ? at(c, b.word) : (noir && c.afterSlash ? c.start - 1 : c.start + .15 + i * .2));
      const bH = bars.map((b, i) => {
        const k = !enter ? 1 : (noir && c.afterSlash && !b.word ? 1 : P(t2, bTimes[i], .55, ease.out));
        const target = Math.max(b.minH ?? 8, maxH * clamp(b.frac ?? .5));
        return Math.max(0, target * k);
      });
      const baseCol = noir ? C.gold : C.ink, labCol = noir ? '#9AA6BE' : C.label, valCol = noir ? C.cream : C.ink;
      const baseLine = `<div style="position:absolute;left:${BA.x}px;top:${baseY}px;width:${BA.w}px;height:3px;background:${baseCol}"></div>`;
      const colsHTML = bars.map((b, i) => {
        const h = bH[i], x = xs[i], topY = baseY - h, tb = bTimes[i];
        const op = !enter || (noir && c.afterSlash && !b.word) ? 1 : clamp((t - tb + .05) * 6);
        const fill = b.hot
          ? (noir ? `background:${C.coral};box-shadow:0 0 12px rgba(255,107,87,.55)` : `background:${C.crimson}`)
          : (noir ? `background:repeating-linear-gradient(-45deg,rgba(20,31,51,.18) 0 2px,transparent 2px 9px),linear-gradient(to top,#9E7428,#F2C56B);box-shadow:0 0 18px rgba(242,197,107,.24);border-top:4px solid #FFF4D4`
                  : `background:repeating-linear-gradient(-45deg,rgba(247,243,234,.09) 0 2px,transparent 2px 9px),${C.ink};border-top:5px solid ${C.brass};box-shadow:4px 8px 16px rgba(22,31,48,.2)`);
        const tv = b.valWord ? at(c, b.valWord) : tb;
        const vOp = !enter || (noir && c.afterSlash && !b.valWord && !b.word) ? 1 : P(t, tv, .25);
        const val = `<div style="position:absolute;left:${x - 24}px;top:${(topY - 46).toFixed(1)}px;width:${colW + 48}px;text-align:center;opacity:${vOp.toFixed(3)};white-space:nowrap;${mono(28, b.hot ? (noir ? C.coral : C.crimson) : valCol, 'font-weight:600;')}">${b.val}</div>`;
        const lbl = `<div style="position:absolute;left:${x - 26}px;top:${baseY + 14}px;width:${colW + 52}px;text-align:center;white-space:nowrap;${mono(21, b.hot ? (noir ? C.coral : C.crimson) : labCol, 'font-weight:600;letter-spacing:.12em;')}">${b.label}</div>` +
          (b.rate ? `<div style="position:absolute;left:${x - 26}px;top:${baseY + 42}px;width:${colW + 52}px;text-align:center;white-space:nowrap;${mono(18, labCol, 'letter-spacing:.1em;')}">${b.rate}</div>` : '');
        const rect = h > .5 ? `<div style="position:absolute;left:${x}px;top:${topY.toFixed(1)}px;width:${colW}px;height:${h.toFixed(1)}px;opacity:${op.toFixed(3)};${fill}"></div>` : '';
        return rect + val + lbl;
      }).join('');
      let brk = '';
      if (p.bracket && bars.length >= 2) {
        const tbr = at(c, p.bracket.word), kb = P(t2, tbr, .42, ease.inOut);
        if (kb > 0) {
          const y0 = baseY - bH[0], y1 = baseY - bH[1], yc = lerp(y0, y1, kb), xm = BA.x + BA.w * .5;
          brk = `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;pointer-events:none">` +
            `<line x1="${(xs[0] + colW + 4).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${xm.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="${C.crimson}" stroke-width="2.5" stroke-dasharray="5 5"/>` +
            `<line x1="${xm.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${xm.toFixed(1)}" y2="${yc.toFixed(1)}" stroke="${C.crimson}" stroke-width="3"/>` +
            (kb > .92 ? `<line x1="${xm.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(xs[1] - 4).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${C.crimson}" stroke-width="2.5" stroke-dasharray="5 5"/>` +
              `<circle cx="${xm.toFixed(1)}" cy="${y1.toFixed(1)}" r="5" fill="${C.crimson}"/>` : '') + `</svg>`;
        }
      }
      if (noir) {
        const A = p.frame || [60, 360, 1000, 1180];
        const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, A2 = (p.cut && p.cut.frame) || [80, 390, 980, 1170];
        const cm = camAt(t, shots([[c.start, frame(...A, { fill: .93 }), .06], ...(p.cut ? [[tc, frame(...A2, { fill: .96 }), .04]] : [])], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 760px 640px at 460px 640px, rgba(255,196,130,.22), rgba(255,170,100,.06) 55%, rgba(0,0,0,0) 80%)"></div>`;
        const obj = hero(t, B.name, B, { t0: c.afterSlash ? -9 : c.start + .02, noir: true }, bTimes.filter(x => x > 0));
        const ny = baseY + (p.numDy ?? 96);
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(23, C.gold, 'font-weight:600;')}">${K.label}</div>` +
          `<div style="${display(K.size || 175, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(19, '#9AA6BE')}margin-top:12px;opacity:${P(t, tk + .45, .35).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + obj + baseLine + colsHTML) + L(cm, 1.04, num);
      }
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      const hits = [...bTimes.filter(x => x > 0), ...(p.bracket ? [at(c, p.bracket.word)] : [])];
      const obj = hero(t, B.name, B, { t0: tp }, hits);
      const CB = p.counterAt || { x: 470, y: 390 };
      const pk = prev.count, oc = K.from != null && pk && t < tk;
      const lb = oc ? pk.label : K.label, hot = !oc && K.hot;
      const val = oc ? (NUMFMT[pk.fmt] || money)(K.from) : (K.roll ? count(t, tk, .65, 0, K.value, fmt) : fmt(K.value));
      const counter = !(oc || t >= tk) ? '' : box(CB.x, CB.y, 460, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
        `<div style="${mono(23, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.16em;')}">${lb}</div><div style="${display(K.size || 152, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const SB = p.sub, ts = SB ? at(c, SB.word) : 1e9;
      const sub = SB && t >= ts ? box(CB.x, baseY + 76, 460, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(21, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}">${SB.text}</div>`) : '';
      const F = p.frame || [60, 380, 1000, 1170];
      const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, F2 = (p.cut && p.cut.frame) || F;
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .89 }), .04], ...(p.cut ? [[tc, frame(...F2, { fill: .93 }), .04]] : []), [tk - .05, frame(...F, { fill: .94 }), .03]], c.end));
      return L(cm, .97, obj) + L(cm, 1, baseLine + colsHTML + brk + counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) return [[c.start, 'boom', 2], ...(p.bars || []).filter(b => b.word).map(b => [at(c, b.word), 'click', -14]), ...out, ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      if (p.enter !== false) { (p.bars || []).filter(b => b.word).forEach(b => out.push([at(c, b.word), 'click', -14])); }
      if (p.bracket) out.push([at(c, p.bracket.word), 'pen_underline', -15]);
      return out;
    } },

  // ODDS BOARD (ep013): a 10x10 Swiss archival specimen grid beside the villain prop, turning a statistical share into
  // a physical field of 100 funds (story, not spreadsheet). Daylight mode 'miss': cells sweep to crimson on board.word
  // (e.g. 93/100 trailed) while a Bodoni counter slams above and the hero prop takes a hit. Daylight enter:false mode
  // 'vanish': 63 cells ghost out into faint dashed outlines (liquidated/merged) leaving only the survivors solid, so
  // the second beat transforms visually with no static plateau. Noir (p.noir): warm lamp pool, hero prop x-rayed to an
  // empty blueprint (with faint internal drawing kept), two ruled comparison rows beside it, giant payoff counter + assumes.
  odds_board: {
    family: 'odds', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word), prev = planOf(c.id - 1).p;
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false, noir = !!p.noir;
      if (noir) {
        const A = p.frame || [50, 350, 1000, 1200];
        const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, A2 = (p.cut && p.cut.frame) || [70, 380, 980, 1185];
        const cm = camAt(t, shots([[c.start, frame(...A, { fill: .93 }), .06], ...(p.cut ? [[tc, frame(...A2, { fill: .96 }), .04]] : [])], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 760px 640px at ${B.x + B.w * .55}px ${B.y + B.w * .55}px, rgba(255,196,130,.28), rgba(255,170,100,.08) 55%, rgba(0,0,0,0) 80%)"></div>`;
        // villain keeps its real gouache look in noir under the warm lamp pool (brand.md: no gold-line re-draws)
        const hits = [...(p.rows || []).filter(r => r.word).map(r => at(c, r.word)), tk];
        const obj = hero(t, B.name, B, { t0: -9, noir: true }, hits);
        const rows = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : (c.afterSlash ? c.start - 1 : c.start + .12 + i * .18);
          const op = c.afterSlash && !r.word ? 1 : P(t, tr, .28);
          const col = r.hot ? C.coral : C.cream, kcol = r.hot ? C.coral : C.gold;
          return op <= 0 ? '' : `<div style="padding:14px 0;border-bottom:1.5px solid rgba(242,197,107,.24);opacity:${op.toFixed(3)}">` +
            `<div style="${mono(24, kcol, 'font-weight:600;letter-spacing:.14em;')}white-space:nowrap">${r.label}</div>` +
            `<div style="${display(62, col)}margin-top:4px;white-space:nowrap">${r.value}</div></div>`;
        }).join('');
        const RA = p.rowsAt || { x: 575, y: 430, w: 380 };
        const panel = rows ? box(RA.x, RA.y, RA.w, null, '', rows) : '';
        const ny = p.numY ?? 905;
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.16em;')}">${K.label}</div>` +
          `<div style="${display(K.size || 168, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(24, '#9AA6BE', 'letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .45, .35).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + obj + panel) + L(cm, 1.04, num);
      }
      const GD = p.board || {}, tg = GD.word ? at(c, GD.word) : c.start + .15;
      const GA = p.boardAt || { x: 545, y: 660, w: 404, h: 404 };
      const mode = GD.mode || 'miss', countN = GD.n ?? 93;
      const preVanish = mode === 'vanish' && t < tg && prev.board;
      const sweep = P(t2, tg, .75, ease.out);
      const pad = 16, gap = 6, cell = (GA.w - pad * 2 - gap * 9) / 10;
      const cells = Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10), col = i % 10;
        const cx = pad + col * (cell + gap), cy = pad + r * (cell + gap);
        let st;
        if (preVanish) {
          const hit = i < (prev.board.n ?? 93);
          st = hit
            ? `background:${C.crimson};border:1.5px solid #961A1A`
            : `background:#EFE8D8;border:1.5px solid rgba(22,31,48,.32)`;
        } else if (mode === 'vanish') {
          const goneIdx = 99 - i;
          const gone = goneIdx < (100 - countN) && sweep > (goneIdx / Math.max(1, 100 - countN));
          st = gone
            ? `background:rgba(22,31,48,.04);border:1.5px dashed rgba(22,31,48,.36);opacity:.72`
            : `background:${C.ink};border:1.5px solid ${C.ink};box-shadow:inset 0 0 0 2px rgba(242,197,107,.28)`;
        } else {
          const hit = i < countN && sweep > (i / Math.max(1, countN));
          st = hit
            ? `background:${C.crimson};border:1.5px solid #961A1A`
            : `background:#EFE8D8;border:1.5px solid rgba(22,31,48,.32)`;
        }
        return `<div style="position:absolute;left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px;width:${cell.toFixed(1)}px;height:${cell.toFixed(1)}px;border-radius:2px;${st}"></div>`;
      }).join('');
      const headTxt = preVanish ? prev.board.title : GD.title;
      const bHead = headTxt ? `<div style="position:absolute;left:${GA.x}px;top:${GA.y - 34}px;width:${GA.w}px;text-align:center;${mono(24, C.label, 'font-weight:600;letter-spacing:.14em;')}white-space:nowrap">${headTxt}</div>` : '';
      const card = `<div style="position:absolute;left:${GA.x}px;top:${GA.y}px;width:${GA.w}px;height:${GA.h}px;background:#F7F2E7;border:2px solid rgba(22,31,48,.36);box-shadow:6px 10px 20px rgba(22,31,48,.14)">${cells}</div>`;
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      const obj = hero(t, B.name, B, { t0: tp }, [tg + .15, tk]);
      const CB = p.counterAt || { x: 495, y: 380 };
      const pk = prev.count, oc = K.from != null && pk && t < tk;
      const lb = oc ? pk.label : K.label, hot = !oc && K.hot;
      const val = oc ? (NUMFMT[pk.fmt] || money)(K.from) : (K.roll ? count(t, tk, .65, K.from ?? 0, K.value, fmt) : fmt(K.value));
      const counter = !(oc || t >= tk) ? '' : box(CB.x, CB.y, 460, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
        `<div style="${mono(24, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.15em;')}white-space:nowrap">${lb}</div><div style="${display(K.size || 144, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const SB = p.sub, ts = SB ? at(c, SB.word) : 1e9;
      const sub = SB && t >= ts ? box(GA.x - 10, GA.y + GA.h + 18, GA.w + 20, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.05em;')}white-space:nowrap">${SB.text}</div>`) : '';
      const F = p.frame || [40, 360, 1005, 1175];
      const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, F2 = (p.cut && p.cut.frame) || [55, 375, 990, 1160];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .90 }), .04], ...(p.cut ? [[tc, frame(...F2, { fill: .94 }), .04]] : []), [tk - .05, frame(...F, { fill: .94 }), .03]], c.end));
      return L(cm, .97, obj) + L(cm, 1, bHead + card + counter + sub);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...out, ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      if (p.board && p.board.word) out.push([at(c, p.board.word), 'paper_tick', -12]);
      if (p.cut) out.push([at(c, p.cut.word) - .05, 'click', -16]);
      return out;
    } },
  // a vesting schedule as an object (ep014): a 4x12 month ledger card (one row a year) beside the villain prop.
  // mode 'lock': on board.word months 1..lock sweep to crimson-hatched "held" cells and the cliff month gets a ruled
  // box; mode 'fill' (enter:false): the held months fill brass one by one (vesting without a cliff), then on
  // board.take they empty into dashed ghosts (taken back). A Bodoni counter lands the figure (count.from carries).
  // mode 'clause': a plan's clause typed on a slip above the prop, a ruled box on its key words, a margin note.
  // noir: the villain in its own gouache under the lamp pool, ruled rows beside it, the payoff counts up beneath.
  vest_grid: {
    family: 'schedule', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = K ? at(c, K.word) : 1e9, prev = planOf(c.id - 1).p;
      const fmt = v => (K && NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false;
      if (p.noir) {
        const A = p.frame || [50, 350, 1000, 1200];
        const cm = camAt(t, shots([[c.start, frame(...A, { fill: .93 }), .06]], c.end));
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 760px 640px at ${B.x + B.w * .55}px ${B.y + B.w * .55}px, rgba(255,196,130,.28), rgba(255,170,100,.08) 55%, rgba(0,0,0,0) 80%)"></div>`;
        const hits = [...(p.rows || []).filter(r => r.word).map(r => at(c, r.word)), tk];
        const obj = hero(t, B.name, B, { t0: -9, noir: true }, hits);
        const rows = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : (c.afterSlash ? c.start - 1 : c.start + .12 + i * .18);
          const op = c.afterSlash && !r.word ? 1 : P(t, tr, .28);
          const col = r.hot ? C.coral : C.cream, kcol = r.hot ? C.coral : C.gold;
          return op <= 0 ? '' : `<div style="padding:14px 0;border-bottom:1.5px solid rgba(242,197,107,.24);opacity:${op.toFixed(3)}">` +
            `<div style="${mono(24, kcol, 'font-weight:600;letter-spacing:.14em;')}white-space:nowrap">${r.label}</div>` +
            `<div style="${display(56, col)}margin-top:4px;white-space:nowrap">${r.value}</div></div>`;
        }).join('');
        const RA = p.rowsAt || { x: 575, y: 430, w: 380 };
        const panel = rows ? box(RA.x, RA.y, RA.w, null, '', rows) : '';
        const ny = p.numY ?? 905;
        const num = K && t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.16em;')}">${K.label}</div>` +
          `<div style="${display(K.size || 168, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(24, '#9AA6BE', 'letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .45, .35).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, pool + obj + panel) + L(cm, 1.04, num);
      }
      const GD = p.board || {}, mode = GD.mode || 'lock', lockN = GD.lock ?? 11, cliff = GD.cliff ?? 12;
      const F = p.frame || [40, 360, 1005, 1210];
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      if (mode === 'clause') {
        const CL = p.clause, tcl = at(c, CL.word), tbx = at(c, CL.box), tn = CL.note ? at(c, CL.note.word) : 1e9;
        const SA = p.slipAt || { x: 110, y: 400, w: 860 };
        const drop = P(t2, tcl, .5, ease.out), dz = 1 + .06 * (1 - drop);
        const slipHtml = t < tcl ? '' : box(SA.x, SA.y, SA.w, null, `transform:scale(${dz.toFixed(3)}) rotate(-1.2deg);transform-origin:50% 50%;opacity:${Math.min(1, drop * 1.6).toFixed(3)};filter:drop-shadow(${(4 + 8 * (1 - drop)).toFixed(1)}px ${(8 + 14 * (1 - drop)).toFixed(1)}px ${(10 + 12 * (1 - drop)).toFixed(1)}px rgba(22,31,48,.18))`,
          `<div style="background:#F7F2E7;border:2px solid rgba(22,31,48,.3);padding:26px 34px 24px">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.14em;')}white-space:nowrap">${CL.head}</div>` +
          `<div style="border-top:1.5px solid rgba(22,31,48,.3);margin:14px 0 16px"></div>` +
          `<div style="${display(CL.size || 64, C.ink, 'font-style:italic;')}white-space:nowrap;line-height:1.22">${CL.pre}<span style="position:relative;display:inline-block">${CL.key}` +
          (t >= tbx ? `<span style="position:absolute;left:-10px;right:-6px;top:2px;bottom:-10px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * P(t, tbx, .3, ease.inOut)).toFixed(1)}% 0 0)"></span>` : '') +
          `</span>${CL.post || ''}</div>` +
          (CL.small ? `<div style="${mono(24, '#8A8273', 'letter-spacing:.04em;')}margin-top:22px;white-space:nowrap">${CL.small}</div>` : '') + '</div>');
        const note = CL.note && t >= tn ? box(CL.note.x ?? 560, CL.note.y ?? 700, 420, null, `opacity:${P(t, tn, .3).toFixed(3)};transform:translateY(${(8 * (1 - P(t, tn, .3))).toFixed(1)}px)`,
          `<div style="display:flex;align-items:center;gap:14px"><div style="width:44px;height:3px;background:${C.crimson}"></div><div style="${display(48, C.crimson, 'font-style:italic;')}white-space:nowrap">${CL.note.text}</div></div>`) : '';
        const tsp = CL.spring ? at(c, CL.spring) : 1e9;
        const obj = hero(t, B.name, B, { t0: tp }, [tsp]);
        const cm = camAt(t, shots([[c.start, frame(...F, { fill: .9 }), .04], ...(CL.spring ? [[tsp - .05, frame(...F, { fill: .94 }), .03]] : [])], c.end));
        return L(cm, .97, obj) + L(cm, 1, slipHtml + note);
      }
      const tg = GD.word ? at(c, GD.word) : c.start + .15, tm = GD.mark ? at(c, GD.mark) : 1e9, tt = GD.take ? at(c, GD.take) : 1e9;
      const GA = p.boardAt || { x: 80, y: 880, w: 920 };
      const pad = 16, gap = 8, lab = 78, cell = (GA.w - pad * 2 - lab - gap * 11) / 12, GH = pad * 2 + cell * 4 + gap * 3;
      const sweep = P(t2, tg, mode === 'fill' ? 1.1 : .7, ease.out), drain = P(t2, tt, .6, ease.inOut);
      const prevLocked = mode === 'fill';
      const HELD = `background:repeating-linear-gradient(45deg,rgba(198,40,40,.55) 0 3px,rgba(198,40,40,0) 3px 9px),#F3E9DC;border:1.5px solid rgba(150,26,26,.75)`;
      const EMPTY = `background:#EFE8D8;border:1.5px solid rgba(22,31,48,.30)`;
      const VEST = `background:${C.brass};border:1.5px solid #6E4906;box-shadow:inset 0 0 0 2px rgba(255,236,190,.25)`;
      const GHOST = `background:rgba(22,31,48,.03);border:1.5px dashed rgba(150,26,26,.65)`;
      const cells = Array.from({ length: 48 }, (_, i) => {
        const r = Math.floor(i / 12), col = i % 12;
        const cx = pad + lab + col * (cell + gap), cy = pad + r * (cell + gap);
        let st = EMPTY;
        if (i < lockN) {
          if (mode === 'lock') st = sweep > i / lockN ? HELD : EMPTY;
          else if (mode === 'fill') st = tt < 1e9 && drain > (lockN - 1 - i) / lockN ? GHOST : sweep > i / lockN ? VEST : HELD;
          else if (mode === 'ghost') st = GHOST;
        }
        return `<div style="position:absolute;left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px;width:${cell.toFixed(1)}px;height:${cell.toFixed(1)}px;border-radius:2px;${st}"></div>`;
      }).join('');
      const yl = [0, 1, 2, 3].map(r => `<div style="position:absolute;left:${pad}px;top:${(pad + r * (cell + gap) + cell / 2 - 14).toFixed(1)}px;${mono(24, C.label, 'font-weight:600;letter-spacing:.08em;')}">YR ${r + 1}</div>`).join('');
      // the cliff month: a ruled crimson box, drawn on the sweep's end (lock) or already there (carried)
      const ci = cliff - 1, ccx = pad + lab + (ci % 12) * (cell + gap), ccy = pad + Math.floor(ci / 12) * (cell + gap);
      const kb = mode === 'lock' ? P(t, tg + .55, .3, ease.inOut) : 1;
      const cbox = kb <= 0 ? '' : `<div style="position:absolute;left:${(ccx - 7).toFixed(1)}px;top:${(ccy - 7).toFixed(1)}px;width:${(cell + 14).toFixed(1)}px;height:${(cell + 14).toFixed(1)}px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * kb).toFixed(1)}% 0 0)"></div>`;
      // a month marker: a ruled underline under one held month on GD.mark
      const mi = (GD.markMonth ?? lockN) - 1, mcx = pad + lab + (mi % 12) * (cell + gap), mcy = pad + Math.floor(mi / 12) * (cell + gap) + cell + 5;
      const mk = P(t, tm, .25, ease.inOut), mline = tm < 1e9 && mk > 0 ? `<div style="position:absolute;left:${mcx.toFixed(1)}px;top:${mcy.toFixed(1)}px;width:${(cell * mk).toFixed(1)}px;height:3px;background:${C.crimson}"></div>` : '';
      const head = `<div style="position:absolute;left:${GA.x}px;top:${GA.y - 40}px;width:${GA.w}px;display:flex;justify-content:space-between;${mono(24, C.label, 'font-weight:600;letter-spacing:.14em;')}white-space:nowrap"><span>${GD.title || 'VESTING · 48 MONTHS'}</span>` +
        `<span style="color:${C.crimson};opacity:${kb.toFixed(3)}">${GD.cliffLabel || 'CLIFF'}</span></div>`;
      const card = `<div style="position:absolute;left:${GA.x}px;top:${GA.y}px;width:${GA.w}px;height:${GH.toFixed(1)}px;background:#F7F2E7;border:2px solid rgba(22,31,48,.36);box-shadow:6px 10px 20px rgba(22,31,48,.14)">${yl}${cells}${cbox}${mline}</div>`;
      const obj = hero(t, B.name, B, { t0: tp }, [tg + .15, tk, tt]);
      const CB = p.counterAt || { x: 520, y: 470 };
      const pk = prev.count, oc = K && K.from != null && pk && t < tk;
      const lb = oc ? pk.label : K && K.label, hot = !oc && K && K.hot;
      const val = !K ? '' : oc ? (NUMFMT[pk.fmt] || money)(K.from) : (K.roll ? count(t, tk, .65, K.from ?? 0, K.value, fmt) : fmt(K.value));
      const counter = !K || !(oc || t >= tk) ? '' : box(CB.x, CB.y, 460, null, 'text-align:center;' + (oc ? '' : slam(t, tk, 0)),
        `<div style="${mono(24, hot ? C.crimson : C.label, 'font-weight:600;letter-spacing:.15em;')}white-space:nowrap">${lb}</div><div style="${display(K.size || 144, hot ? C.crimson : C.ink)}margin-top:2px;white-space:nowrap">${val}</div>`);
      const SB = p.sub, ts = SB ? at(c, SB.word) : 1e9;
      const sub = SB && t >= ts ? box(GA.x, GA.y + GH + 16, GA.w, null, `text-align:center;opacity:${P(t, ts, .3).toFixed(3)}`, `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.05em;')}white-space:nowrap">${SB.text}</div>`) : '';
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .90 }), .04], ...(tk < 1e9 ? [[tk - .05, frame(...F, { fill: .93 }), .03]] : [])], c.end));
      return L(cm, .97, obj) + L(cm, 1, head + card + counter + sub);
    },
    cues: (c, p) => {
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...(p.count ? [[at(c, p.count.word), 'click', -12]] : [])];
      const out = [];
      if (p.count) out.push([at(c, p.count.word), p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]);
      const GD = p.board || {};
      if (GD.mode === 'clause' && p.clause) {
        out.push([at(c, p.clause.word), 'paper', -9], [at(c, p.clause.box), 'click', -14]);
        if (p.clause.spring) out.push([at(c, p.clause.spring), 'stamp', -6]);
        if (p.clause.note) out.push([at(c, p.clause.note.word), 'click', -15]);
        return out;
      }
      if (GD.word) out.push([at(c, GD.word), 'paper_tick', -12]);
      if (GD.mark) out.push([at(c, GD.mark), 'click', -15]);
      if (GD.take) out.push([at(c, GD.take), 'stamp', -9]);
      return out;
    } },

  // SHUTTER FRAME (ep016): centered darkroom snapshot print beneath the villain camera (no progress bar, inside
  // x 64-888, <= 5 text elements). Daylight mode 'crop': camera centered above fires a motivated warm shutter flash
  // and tilts (-12 deg) on proof.snap.word, dropping a cream-bordered archival snapshot print onto the desk (40%
  // big Bodoni + mono limit); on proof.outside.word a dashed due-date slip slides out beneath it (cropped outside);
  // on count.word a brass specimen seal (30% OF FICO) stamps onto the corner. Daylight enter:false mode 'drop':
  // camera swings (+12 deg) as a crimson header rule (OVER 30%) locks across the print on proof.thresh.word, giant
  // crimson -45 PTS slams onto the print on count.word, and PAID IN FULL · STILL SCORED stamps at foot on
  // proof.stamp.word. Noir (p.noir): real gouache camera in a warm overhead lamp pool + soft haze shaft beside a
  // tilted cream-to-umber evidence slip with cast shadow and ruled box on the higher tier, giant cream payoff below.
  shutter_frame: {
    family: 'shutter', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word);
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false;
      if (p.noir) {
        const A = p.frame || [75, 345, 900, 1170];
        const bw = p.box && p.box.word;
        const tBox = bw ? at(c, bw) : 1e9;
        const shotKeys = [[c.start, frame(...A, { fill: .93 }), .05],
          ...(bw ? [[tBox - .05, frame(85, 360, 890, 1155, { fill: .95 }), .04]] : []),
          ...(p.cut ? [[at(c, p.cut.word) - .05, frame(...(p.cut.frame || [95, 375, 880, 1145]), { fill: .96 }), .04]] : [])]
          .sort((a, b) => a[0] - b[0]);
        const cm = camAt(t, shots(shotKeys, c.end));
        // Soft overhead lamp haze shaft + warm radial lamp pool (brand.md: haze in every noir scene)
        const haze = `<div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(122deg, rgba(255,214,154,.16) 0%, rgba(255,200,130,.08) 32%, rgba(0,0,0,0) 64%)"></div>`;
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 780px 660px at 380px 560px, rgba(255,198,132,.30), rgba(255,168,96,.10) 52%, rgba(0,0,0,0) 80%)"></div>`;
        const hits = [...(p.rows || []).filter(r => r.word).map(r => at(c, r.word)), tBox, tk].filter(x => x < 1e8);
        const obj = hero(t, B.name, B, { t0: -9, noir: true }, hits);
        // Tilted cream-to-umber evidence slip sitting in the lamp pool with real cast shadow (ep005 34.52s pattern)
        const SA = p.slipAt || { x: 120, y: 540, w: 735 };
        const rowsHtml = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : (c.afterSlash ? c.start - 1 : c.start + .12 + i * .18);
          const op = c.afterSlash && !r.word ? 1 : P(t, tr, .26);
          const vCol = r.hot ? '#B71C1C' : C.ink, lCol = r.hot ? '#8C1D1D' : FORM_INK;
          const bK = r.hot && bw ? P(t, tBox, .28, ease.inOut) : 0;
          const valBox = bK > 0 ? `<span style="position:absolute;left:-12px;right:-12px;top:-6px;bottom:-6px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * bK).toFixed(1)}% 0 0)"></span>` : '';
          return `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:18px 0;border-bottom:1.5px dotted rgba(22,31,48,.28);opacity:${op.toFixed(3)}">` +
            `<span style="${mono(24, lCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${r.label}</span>` +
            `<span style="position:relative;display:inline-block;${mono(29, vCol, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${r.value}${valBox}</span></div>`;
        }).join('');
        const slipCard = box(SA.x, SA.y, SA.w, null,
          `transform:rotate(-2.1deg);`,
          `<div data-doc="1" style="background:radial-gradient(ellipse 115% 120% at 18% 12%, #FAF4E6 0%, #EFE5D0 52%, #C4B49A 100%);border-top:5px solid ${C.ink};padding:24px 30px 22px;box-shadow:18px 28px 44px rgba(4,6,14,.74), 0 2px 6px rgba(0,0,0,.35)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap;margin-bottom:6px">${p.slipHead || '30-YR FIXED MORTGAGE · $250,000'}</div>` + rowsHtml + `</div>`);
        const ny = p.numY ?? 885;
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.14em;')}">${K.label}</div>` +
          `<div style="${display(K.size || 174, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, K.from ?? 0, K.value, fmt)}</div>` +
          (p.assumes ? `<div style="${mono(24, '#D5DFEE', 'font-weight:600;letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .35, .3).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, haze + pool + obj + slipCard) + L(cm, 1.04, num);
      }
      // DAYLIGHT: centered hero camera above a physical darkroom snapshot print (all inside x 64-888, zero progress bars)
      const PR = p.proof || {}, mode = PR.mode || 'crop';
      const PA = p.proofAt || { x: 195, y: 735, w: 640 };
      const tSnap = PR.snap && PR.snap.word ? at(c, PR.snap.word) : c.start + .15;
      const tOut = PR.outside && PR.outside.word ? at(c, PR.outside.word) : 1e9;
      const tThresh = PR.thresh && PR.thresh.word ? at(c, PR.thresh.word) : c.start + .15;
      const tStamp = PR.stamp && PR.stamp.word ? at(c, PR.stamp.word) : 1e9;
      // Camera performs physically: subtle living breath + damped spring recoil on snap, over-30%, and -45 PTS
      const recoil = (t0, amp) => { const u = t2 - t0; return u >= 0 && u < 1.1 ? amp * Math.exp(-4.6 * u) * Math.sin(13 * u) : 0; };
      const deg = Math.sin(t2 * 1.9) * 1.1 + (mode === 'crop'
        ? recoil(tSnap, -12) + recoil(tk, 5)
        : recoil(tThresh, 7) + recoil(tk, -13) + recoil(tStamp, 5));
      const hits = mode === 'crop' ? [tSnap, tOut, tk] : [tThresh, tk, tStamp];
      const kk = kick(t, hits.filter(x => x < 1e8), 16);
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      const obj = prop(B.name, t, { ...B, t0: tp, seed: 4, foot: .86,
        extra: `transform-origin:50% 84%;transform:rotate(${deg.toFixed(2)}deg) scale(${(1 + kk * .026).toFixed(4)},${(1 - kk * .042).toFixed(4)})` });
      // Motivated warm tungsten shutter flash blooms across lens + desk on 'snaps' AND on '-45 PTS' (0.36 s pulse)
      const mkFlash = (t0, hot) => {
        const age = t - t0;
        if (age < 0 || age > .36) return '';
        const k = Math.sin(age / .36 * Math.PI), lx = B.x + B.w * .66, ly = B.y + B.w * .54;
        const glow = hot ? 'rgba(255,220,178,.92), rgba(232,124,96,.42) 42%' : 'rgba(255,250,232,.96), rgba(255,214,142,.46) 44%';
        return `<div style="position:absolute;left:${(lx - B.w * .95).toFixed(1)}px;top:${(ly - B.w * .95).toFixed(1)}px;width:${(B.w * 1.9).toFixed(1)}px;height:${(B.w * 1.9).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(k * .82).toFixed(3)};background:radial-gradient(closest-side, ${glow}, rgba(255,190,110,0) 100%)"></div>` +
          `<div style="position:absolute;left:${(lx - B.w * .26).toFixed(1)}px;top:${(ly - B.w * .26).toFixed(1)}px;width:${(B.w * .52).toFixed(1)}px;height:${(B.w * .52).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(k * .95).toFixed(3)};background:radial-gradient(closest-side, #FFFDF6, rgba(255,232,176,.55) 48%, rgba(255,210,130,0) 100%)"></div>`;
      };
      const flash = mode === 'crop' ? mkFlash(tSnap, false) : mkFlash(tk, true);
      // Physical darkroom snapshot print card ejecting and settling smoothly onto the desk beneath camera
      const dropK = mode === 'crop' ? P(t, tSnap, .42, ease.out) : 1;
      const dropOp = mode === 'crop' ? P(t, tSnap, .16) : 1;
      const threshK = mode === 'drop' ? P(t, tThresh, .32, ease.out) : 0;
      const stampK = mode === 'drop' ? P(t, tStamp, .26) : 0;
      const outK = mode === 'crop' ? P(t, tOut, .38, ease.out) : 1;
      // Corner viewfinder brackets (crimson)
      const bLen = 22, bCol = C.crimson;
      const corner = (pos, b1, b2) => `<div style="position:absolute;${pos};width:${bLen}px;height:${bLen}px;${b1}:4px solid ${bCol};${b2}:4px solid ${bCol}"></div>`;
      const brackets = `<div style="position:absolute;inset:-4px;pointer-events:none">` +
        corner('left:0;top:0', 'border-left', 'border-top') + corner('right:0;top:0', 'border-right', 'border-top') +
        corner('left:0;bottom:0', 'border-left', 'border-bottom') + corner('right:0;bottom:0', 'border-right', 'border-bottom') + `</div>`;
      // Main figure inside the print: 40% in crop (and drop before '45'), then slams crimson -45 PTS on '45'
      const showHit = mode === 'drop' && t >= tk;
      const bigVal = showHit ? fmt(K.value) : (PR.bigVal || '40%');
      const bigCol = showHit ? C.crimson : C.ink;
      const headText = mode === 'drop' && threshK > .2 ? (PR.threshHead || 'OVER 30% LIMIT') : (PR.f1Head || 'CLOSING DATE · SNAPSHOT');
      const footText = mode === 'drop' && stampK > .05 ? ((PR.stamp && PR.stamp.text) || 'PAID IN FULL · STILL SCORED') : (PR.f1Sub || '$4,000 OF $10,000 LIMIT');
      const footCol = mode === 'drop' && stampK > .05 ? C.crimson : FORM_INK;
      const printRot = mode === 'drop' ? lerp(-1.2, 1.0, threshK) : lerp(-5.0, -1.2, dropK);
      const air = 1 - dropK;
      const printInner = `<div style="position:relative;background:#FBF7EE;border:2px solid ${showHit || threshK > .2 ? 'rgba(198,40,40,.65)' : 'rgba(22,31,48,.32)'};padding:24px 28px 22px;text-align:center;box-shadow:${(4 + 18 * air).toFixed(1)}px ${(10 + 26 * air).toFixed(1)}px ${(18 + 22 * air).toFixed(1)}px rgba(22,31,48,${(.20 + .10 * air).toFixed(3)})">${brackets}` +
        `<div style="${mono(24, C.crimson, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${headText}</div>` +
        `<div style="${display(showHit ? 132 : 154, bigCol)}line-height:1.05;margin:${showHit ? '16px 0 14px' : '8px 0 6px'};white-space:nowrap;${showHit ? slam(t, tk, 0) : ''}">${bigVal}</div>` +
        `<div style="padding-top:12px;border-top:1.5px solid ${mode === 'drop' && stampK > .05 ? C.crimson : 'rgba(22,31,48,.22)'};${mono(24, footCol, 'font-weight:600;letter-spacing:.1em;')}white-space:nowrap">${footText}</div></div>`;
      const printHtml = dropOp > 0 ? box(PA.x, PA.y, PA.w, null,
        `transform:translateY(${(-105 * air).toFixed(1)}px) rotate(${printRot.toFixed(2)}deg) scale(${lerp(.84, 1, dropK).toFixed(3)});opacity:${dropOp.toFixed(3)}`, printInner) : '';
      // Cropped-outside due-date slip tucked tightly beneath the print on proof.outside.word
      const outSlip = outK > 0 ? box(PA.x + 28, PA.y + 290, PA.w - 56, null,
        `transform:translateY(${(-28 * (1 - outK)).toFixed(1)}px) rotate(.8deg);opacity:${outK.toFixed(3)};background:#F2ECE0;border:2px dashed rgba(22,31,48,.52);padding:11px 20px;display:flex;justify-content:space-between;align-items:baseline`,
        `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.f2Head || '+21D DUE DATE · $0'}</span>` +
        `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.f2Tag || 'OUTSIDE FRAME'}</span>`) : '';
      // Brass specimen seal on top-right corner of the print (30% OF FICO): stamps in on Line 4, smoothly slides off on Line 5 '-45 PTS'
      const tagOutK = mode === 'drop' ? P(t, tk, .26, ease.inOut) : 0;
      const showTag = (mode === 'crop' && t >= tk) || (mode === 'drop' && tagOutK < 1);
      const tagHtml = showTag ? box(PA.x + PA.w - 248, PA.y - 30, 264, null,
        `transform:translate(${(38 * tagOutK).toFixed(1)}px,${(-10 * tagOutK).toFixed(1)}px) rotate(${(3 + 4 * tagOutK).toFixed(2)}deg);opacity:${(1 - tagOutK).toFixed(3)};background:#F6EDD8;border:3px solid ${C.brass};padding:8px 14px;text-align:center;box-shadow:3px 6px 14px rgba(22,31,48,.18);${mode === 'crop' ? slam(t, tk, 3) : ''}`,
        `<div style="${mono(24, C.brass, 'font-weight:600;letter-spacing:.1em;')}white-space:nowrap">${PR.tagText || '30% OF FICO'}</div>`) : '';
      const F = p.frame || [125, 275, 905, 1085];
      const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, F2 = (p.cut && p.cut.frame) || [145, 290, 885, 1070];
      const shotKeys = [[c.start, frame(...F, { fill: .90 }), .04], [tk - .05, frame(...F, { fill: .93 }), .03], ...(p.cut ? [[tc, frame(...F2, { fill: .95 }), .04]] : [])].sort((a, b) => a[0] - b[0]);
      const cm = camAt(t, shots(shotKeys, c.end));
      return L(cm, .97, obj + flash) + L(cm, 1, outSlip + printHtml + tagHtml);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...(p.box && p.box.word ? [[at(c, p.box.word), 'pen_underline', -16]] : []), ...out, ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      const PR = p.proof || {};
      if (PR.snap && PR.snap.word) out.push([at(c, PR.snap.word), 'click', -8]);
      if (PR.outside && PR.outside.word) out.push([at(c, PR.outside.word), 'paper2', -12]);
      if (PR.thresh && PR.thresh.word) out.push([at(c, PR.thresh.word), 'pen_underline', -14]);
      if (PR.stamp && PR.stamp.word) out.push([at(c, PR.stamp.word), 'stamp', -10]);
      return out;
    } },

  // POLICY LOCK (ep017): centered archival policy-reserve card beneath the villain padlock (zero progress bars, inside
  // x 64-888, all figures >= 24 px canvas). Daylight mode 'clamp': padlock tilts (-15 deg) with brass glint on
  // lock.clamp.word, dropping a cream reserve ledger card onto the desk ($1,550/YR with crimson ruled box on
  // lock.box.word); on lock.drain.word padlock swings (+14 deg), reveals YR 1-2 STATUTORY MIN $0, slides the NAIC
  // Model 808 statutory slip beneath, and stamps a brass LOCKED SURPLUS seal. Daylight enter:false mode 'vault':
  // padlock swings (+15 deg) as giant crimson $31,000 slams onto the card on count.word (brass seal exits smoothly),
  // then on lock.loan.word padlock recoils (-14 deg) as a Policy Loan slip drops beneath, and lock.stamp.word stamps
  // BORROW YOUR OWN CASH at the foot. Noir (p.noir): real gouache padlock in a warm overhead lamp pool + soft haze
  // shaft beside a tilted cream-to-umber DEATH CLAIM slip with cast shadow and crimson ruled box, giant cream $0 below.
  policy_lock: {
    family: 'lock', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word);
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false;
      const recoil = (t0, amp) => { const u = t2 - t0; return u >= 0 && u < 1.1 ? amp * Math.exp(-4.4 * u) * Math.sin(13 * u) : 0; };
      if (p.noir) {
        const A = p.frame || [75, 345, 900, 1170];
        const bw = p.box && p.box.word;
        const tBox = bw ? at(c, bw) : 1e9;
        const shotKeys = [[c.start, frame(...A, { fill: .93 }), .05],
          ...(bw ? [[tBox - .05, frame(85, 360, 890, 1155, { fill: .95 }), .04]] : []),
          ...(p.cut ? [[at(c, p.cut.word) - .05, frame(...(p.cut.frame || [95, 375, 880, 1145]), { fill: .96 }), .04]] : [])]
          .sort((a, b) => a[0] - b[0]);
        const cm = camAt(t, shots(shotKeys, c.end));
        const haze = `<div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(112deg, rgba(255,216,158,.22) 0%, rgba(255,196,126,.10) 24%, rgba(4,6,14,.22) 52%, rgba(4,6,14,.62) 100%)"></div>`;
        const pool = `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 580px 500px at 265px 525px, rgba(255,198,132,.32), rgba(255,168,96,.10) 44%, rgba(4,6,14,0) 74%)"></div>`;
        const rowHits = (p.rows || []).filter(r => r.word).map(r => at(c, r.word));
        const hits = [...rowHits, tBox, tk].filter(x => x < 1e8);
        const keptK = rowHits[0] ? P(t, rowHits[0], .38, ease.out) : 0;
        const nDeg = Math.sin(t2 * 1.6) * .9 - 10 * keptK + (rowHits[0] ? recoil(rowHits[0], -14) : 0) + recoil(tk, 11);
        const nDrop = 8 * keptK;
        const kk = kick(t, hits, 16);
        const obj = prop(B.name, t, { ...B, t0: -9, seed: 4, noir: true, foot: .90,
          extra: `transform-origin:50% 86%;transform:translateY(${nDrop.toFixed(1)}px) rotate(${nDeg.toFixed(2)}deg) scale(${(1 + kk * .028).toFixed(4)},${(1 - kk * .044).toFixed(4)})` });
        const nGlintAge = rowHits[0] ? t - rowHits[0] : -1;
        const nGlint = nGlintAge >= 0 && nGlintAge <= .36 ? `<div style="position:absolute;left:${(B.x + B.w * .14).toFixed(1)}px;top:${(B.y + B.w * .14).toFixed(1)}px;width:${(B.w * .72).toFixed(1)}px;height:${(B.w * .72).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(Math.sin(nGlintAge / .36 * Math.PI) * .54).toFixed(3)};background:radial-gradient(closest-side, rgba(255,236,192,.9), rgba(242,197,107,.32) 48%, rgba(242,197,107,0) 100%)"></div>` : '';
        const SA = p.slipAt || { x: 120, y: 560, w: 735 };
        const rowsHtml = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : (c.afterSlash ? c.start - 1 : c.start + .12 + i * .18);
          const op = c.afterSlash && !r.word ? 1 : P(t, tr, .26);
          const vCol = r.hot ? '#B71C1C' : C.ink, lCol = r.hot ? '#8C1D1D' : FORM_INK;
          const bK = r.hot && bw ? P(t, tBox, .28, ease.inOut) : 0;
          const valBox = bK > 0 ? `<span style="position:absolute;left:-14px;right:-14px;top:-6px;bottom:-6px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * bK).toFixed(1)}% 0 0)"></span>` : '';
          return `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:18px 0;border-bottom:1.5px dotted rgba(22,31,48,.28);opacity:${op.toFixed(3)}">` +
            `<span style="${mono(24, lCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${r.label}</span>` +
            `<span style="position:relative;display:inline-block;${mono(29, vCol, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${r.value}${valBox}</span></div>`;
        }).join('');
        const slipCard = box(SA.x, SA.y, SA.w, null, `transform:rotate(-2.0deg);`,
          `<div data-doc="1" style="background:radial-gradient(ellipse 115% 120% at 18% 12%, #FAF4E6 0%, #EFE5D0 52%, #C4B49A 100%);border-top:5px solid ${C.ink};padding:24px 30px 22px;box-shadow:18px 28px 44px rgba(4,6,14,.74), 0 2px 6px rgba(0,0,0,.35)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap;margin-bottom:6px">${p.slipHead || 'DEATH CLAIM // SETTLEMENT'}</div>` + rowsHtml + `</div>`);
        const ny = p.numY ?? 885;
        const valStr = K.text != null ? K.text : count(t, tk, .7, K.from ?? 0, K.value, fmt);
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.14em;')}">${K.label}</div>` +
          `<div style="${display(K.size || 174, C.cream)}margin-top:4px;white-space:nowrap">${valStr}</div>` +
          (p.assumes ? `<div style="${mono(24, '#D5DFEE', 'font-weight:600;letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .35, .3).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return L(cm, 1, haze + pool + obj + nGlint + slipCard) + L(cm, 1.04, num);
      }
      const LK = p.lock || {}, mode = LK.mode || 'clamp';
      const CA = p.cardAt || { x: 185, y: 730, w: 660 };
      const tClamp = LK.clamp && LK.clamp.word ? at(c, LK.clamp.word) : c.start + .15;
      const tCard = LK.cardWord ? at(c, LK.cardWord) : tClamp - .24;
      const tBox = LK.box && LK.box.word ? at(c, LK.box.word) : 1e9;
      const tDrain = LK.drain && LK.drain.word ? at(c, LK.drain.word) : 1e9;
      const tLoan = LK.loan && LK.loan.word ? at(c, LK.loan.word) : 1e9;
      const tStamp = LK.stamp && LK.stamp.word ? at(c, LK.stamp.word) : 1e9;
      const vaultLean = mode === 'vault' ? (lerp(0, -8.5, P(t, tk, .34, ease.out)) + lerp(0, 16.5, P(t, tLoan, .32, ease.out)) + lerp(0, -8, P(t, tStamp, .28, ease.out))) : lerp(0, 5.5, P(t, tDrain, .34, ease.out));
      const deg = Math.sin(t2 * 1.8) * 1.1 + vaultLean + (mode === 'clamp'
        ? recoil(tClamp, -16) + recoil(tBox, 7) + recoil(tDrain, 15)
        : recoil(tk, 16) + recoil(tLoan, -18) + recoil(tStamp, 11));
      const hits = mode === 'clamp' ? [tClamp, tBox, tDrain, tk] : [tk, tLoan, tStamp];
      const kk = kick(t, hits.filter(x => x < 1e8), 16);
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      // Two-state padlock performance: stays open until tClamp ("locks"), then clamps shut onto the reserve card
      const isOpen = mode === 'clamp' && B.openName && t < tClamp;
      const objName = isOpen ? B.openName : B.name;
      const snapKick = mode === 'clamp' && t >= tClamp && t < tClamp + .24 ? Math.sin((t - tClamp) / .24 * Math.PI) : 0;
      const clampDrop = mode === 'clamp' ? lerp(0, 10, P(t, tClamp, .14, ease.out)) : (mode === 'vault' ? lerp(10, 16, P(t, tk, .26, ease.out)) : 0);
      const obj = prop(objName, t, { ...B, t0: tp, seed: 4, foot: .88,
        extra: `transform-origin:50% 82%;transform:translateY(${(clampDrop + snapKick * 10).toFixed(1)}px) rotate(${deg.toFixed(2)}deg) scale(${(1 + kk * .030 + snapKick * .045).toFixed(4)},${(1 - kk * .048 - snapKick * .06).toFixed(4)})` });
      // Subtle warm brass metallic glint on clamp, vault roll, and loan strain
      const glintT = mode === 'clamp' ? tClamp : (t >= tLoan ? tLoan : tk);
      const gAge = t - glintT;
      const glint = gAge >= 0 && gAge <= .34 ? `<div style="position:absolute;left:${(B.x + B.w * .18).toFixed(1)}px;top:${(B.y + B.w * .18).toFixed(1)}px;width:${(B.w * .64).toFixed(1)}px;height:${(B.w * .64).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(Math.sin(gAge / .34 * Math.PI) * .64).toFixed(3)};background:radial-gradient(closest-side, rgba(255,244,210,.94), rgba(242,197,107,.38) 48%, rgba(242,197,107,0) 100%)"></div>` : '';
      const dropK = mode === 'clamp' ? P(t, tCard, .34, ease.out) : 1;
      const dropOp = mode === 'clamp' ? P(t, tCard, .14) : 1;
      const drainK = mode === 'clamp' ? P(t, tDrain, .35, ease.out) : 1;
      const boxK = mode === 'clamp' ? P(t, tBox, .32, ease.inOut) : P(t, tk + .45, .32, ease.inOut);
      const loanK = mode === 'vault' ? P(t, tLoan, .38, ease.out) : 0;
      const stampK = mode === 'vault' ? P(t, tStamp, .26) : 0;
      const showVault = mode === 'vault' && t >= tk;
      const bigVal = showVault ? count(t, tk, .62, K.from ?? 1550, K.value, fmt) : (LK.bigVal || '$1,550/YR');
      const bigCol = showVault ? C.crimson : C.ink;
      const headText = showVault ? (LK.vaultHead || '20-YR EXTRA OVER TERM') : (LK.head || 'POLICY RESERVE // NAIC EXAMPLE');
      const headCol = showVault ? C.crimson : FORM_INK;
      const footLeft = mode === 'vault' && stampK > .05 ? (LK.stampText || 'BORROW YOUR OWN CASH')
        : showVault ? (LK.vaultSub || '20 YR × $1,550/YR GAP')
        : (LK.subLeft ?? '');
      const footRight = mode === 'vault' && stampK > .05 ? '' : showVault ? '' : (LK.subRight ?? '');
      const hasFoot = Boolean(footLeft || footRight);
      const footOp = mode === 'clamp' ? drainK : 1;
      const footCol = (mode === 'vault' && stampK > .05) ? C.crimson : FORM_INK;
      const cardRot = mode === 'vault' ? lerp(-1.1, 1.4, P(t, tk, .36, ease.out)) - lerp(0, 2.2, loanK) : lerp(-4.5, -1.1, dropK);
      const air = 1 - dropK;
      const ruleBox = boxK > 0 ? `<span style="position:absolute;left:-18px;right:-18px;top:-6px;bottom:-14px;border:3.5px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * boxK).toFixed(1)}% 0 0)"></span>` : '';
      const footHtml = hasFoot ? `<div style="padding-top:14px;margin-top:8px;border-top:1.5px solid ${mode === 'vault' && stampK > .05 ? C.crimson : 'rgba(22,31,48,.24)'};display:flex;justify-content:${footRight ? 'space-between' : 'center'};align-items:baseline;opacity:${footOp.toFixed(3)}">` +
        `<span style="${mono(24, footCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${footLeft}</span>` +
        (footRight ? `<span style="${mono(28, C.crimson, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${footRight}</span>` : '') + `</div>` : '';
      const cardInner = `<div data-doc="1" style="position:relative;background:#FBF7EE;border:2px solid ${showVault ? 'rgba(198,40,40,.65)' : 'rgba(22,31,48,.34)'};border-top:5px solid ${showVault ? C.crimson : C.ink};padding:24px 30px ${hasFoot ? 22 : 28}px;text-align:center;box-shadow:${(4 + 18 * air).toFixed(1)}px ${(14 + 26 * air).toFixed(1)}px ${(26 + 22 * air).toFixed(1)}px rgba(14,20,34,${(.28 + .10 * air).toFixed(3)}), 0 4px 10px rgba(14,20,34,.18)">` +
        `<div style="${mono(24, headCol, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${headText}</div>` +
        `<div style="margin:${showVault ? '18px 0 18px' : '16px 0 14px'}"><span style="position:relative;display:inline-block;${display(showVault ? 142 : 128, bigCol)}line-height:1.05;white-space:nowrap;${showVault ? slam(t, tk, 0) : ''}">${bigVal}${ruleBox}</span></div>` +
        footHtml + `</div>`;
      const cardHtml = dropOp > 0 ? box(CA.x, CA.y, CA.w, null,
        `transform:translateY(${(-95 * air).toFixed(1)}px) rotate(${cardRot.toFixed(2)}deg) scale(${lerp(.86, 1, dropK).toFixed(3)});opacity:${dropOp.toFixed(3)}`, cardInner) : '';
      // Bottom secondary slip: statutory nonforfeiture slip in clamp, retracts cleanly on vault count before Policy Loan arrives
      const tagOutK = mode === 'vault' ? P(t, tk, .26, ease.inOut) : 0;
      const showLaw = (mode === 'clamp' && drainK > 0) || (mode === 'vault' && tagOutK < 1);
      const slipY = hasFoot ? CA.y + 306 : CA.y + 246;
      const lawSlip = showLaw ? box(CA.x + 24, slipY, CA.w - 48, null,
        `transform:translateY(${(-26 * (1 - drainK) - 22 * tagOutK).toFixed(1)}px) rotate(.8deg);opacity:${(drainK * (1 - tagOutK)).toFixed(3)};background:#F2ECE0;border:2px dashed rgba(22,31,48,.52);padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:0 12px 24px rgba(14,20,34,.24), inset 0 8px 12px -8px rgba(14,20,34,.36)`,
        `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${LK.lawLeft || 'NAIC MODEL 808'}</span>` +
        `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${LK.lawRight || '3 FULL YEARS MIN'}</span>`) : '';
      const loanSlip = loanK > 0 ? box(CA.x + 20, CA.y + 312, CA.w - 40, null,
        `transform:translateY(${(-28 * (1 - loanK)).toFixed(1)}px) rotate(-1.3deg);opacity:${loanK.toFixed(3)};background:#F7EEE4;border:2.5px solid ${C.crimson};padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:6px 14px 26px rgba(14,20,34,.26), inset 0 8px 12px -8px rgba(14,20,34,.34)`,
        `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${LK.loanLeft || 'POLICY LOAN'}</span>` +
        `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${LK.loanRight || 'CHARGES INTEREST'}</span>`) : '';
      // Brass seal on top-right corner of card: stamps in on drain, slides off cleanly on vault count
      const showTag = (mode === 'clamp' && t >= tDrain) || (mode === 'vault' && tagOutK < 1);
      const tagHtml = showTag ? box(CA.x + CA.w - 256, CA.y - 30, 272, null,
        `transform:translate(${(38 * tagOutK).toFixed(1)}px,${(-10 * tagOutK).toFixed(1)}px) rotate(${(3 + 4 * tagOutK).toFixed(2)}deg);opacity:${(1 - tagOutK).toFixed(3)};background:#F6EDD8;border:3px solid ${C.brass};padding:8px 14px;text-align:center;box-shadow:4px 10px 18px rgba(14,20,34,.26);${mode === 'clamp' ? slam(t, tDrain, 3) : ''}`,
        `<div style="${mono(24, C.brass, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${LK.tagText || 'LOCKED SURPLUS'}</div>`) : '';
      const F = p.frame || [125, 270, 905, 1095];
      const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, F2 = (p.cut && p.cut.frame) || [145, 285, 885, 1080];
      const shotKeys = [[c.start, frame(...F, { fill: mode === 'vault' ? .93 : .90 }), .04], [tk - .05, frame(...F, { fill: mode === 'vault' ? .97 : .93 }), .04], ...(p.cut ? [[tc, frame(...F2, { fill: .99 }), .05]] : [])].sort((a, b) => a[0] - b[0]);
      const cm = camAt(t, shots(shotKeys, c.end));
      return L(cm, .97, obj + glint) + L(cm, 1, lawSlip + loanSlip + cardHtml + tagHtml);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word), out = [[tk, p.count.hot ? 'stamp' : 'click', p.count.hot ? -8 : -12]];
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...(p.box && p.box.word ? [[at(c, p.box.word), 'pen_underline', -16]] : []), ...out, ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      const LK = p.lock || {};
      if (LK.clamp && LK.clamp.word) out.push([at(c, LK.clamp.word), 'click', -8]);
      if (LK.box && LK.box.word) out.push([at(c, LK.box.word), 'pen_underline', -15]);
      if (LK.drain && LK.drain.word) out.push([at(c, LK.drain.word), 'paper2', -12]);
      if (LK.loan && LK.loan.word) out.push([at(c, LK.loan.word), 'paper2', -10]);
      if (LK.stamp && LK.stamp.word) out.push([at(c, LK.stamp.word), 'stamp', -10]);
      return out;
    } },

  // INTEREST FUNNEL (ep018): centered archival principal ledger beneath the villain brass funnel (inside x 64-888,
  // all figures >= 24 px canvas). Daylight mode 'pour': funnel tilts (-16 deg) with brass glint and staggered
  // ink droplets pouring from its spout on pour.tip.word into the ledger card ($30,000 -> $31,800 on count.word,
  // crimson ruled box on pour.box.word, brass NEW PRINCIPAL seal, 34 CFR 685.202 statutory slip on pour.law.word).
  // Daylight enter:false mode 'compound': camera shifts on count.word as funnel swings (+16 deg) and rolls crimson
  // $598 extra interest on interest, drops a monthly-bill jump slip ($333 -> $353, +$20/MO) on pour.bill.word,
  // and stamps INTEREST ON INTEREST on pour.stamp.word. Noir (p.noir): real gouache funnel in warm overhead lamp pool
  // and haze shaft beside tilted cream-to-umber 10-yr repayment slip ($41,767 vs $42,365 boxed), giant cream $598 below.
  interest_funnel: {
    family: 'pour', render: (t, c, p) => {
      const t2 = T2(t), K = p.count, tk = at(c, K.word);
      const fmt = v => (NUMFMT[K.fmt] || money)(v);
      const B = p.prop, enter = p.enter !== false;
      const recoil = (t0, amp) => { const u = t2 - t0; return u >= 0 && u < 1.1 ? amp * Math.exp(-4.4 * u) * Math.sin(13 * u) : 0; };
      if (p.noir) {
        const A = p.frame || [68, 285, 900, 1170];
        const bw = p.box && p.box.word;
        const tBox = bw ? at(c, bw) : 1e9;
        const shotKeys = [[c.start, frame(...A, { fill: .93 }), .05],
          ...(bw ? [[tBox - .05, frame(A[0] + 8, A[1] + 15, A[2] - 8, A[3] - 10, { fill: .95 }), .04]] : []),
          ...(p.cut ? [[at(c, p.cut.word) - .05, frame(...(p.cut.frame || [85, 315, 885, 1155]), { fill: .96 }), .04]] : [])]
          .sort((a, b) => a[0] - b[0]);
        const cm = camAt(t, shots(shotKeys, c.end));
        const haze = `<div style="position:absolute;inset:-60px;pointer-events:none;background:linear-gradient(112deg, rgba(255,216,158,.22) 0%, rgba(255,196,126,.10) 24%, rgba(4,6,14,.22) 52%, rgba(4,6,14,.62) 100%)"></div>`;
        const pcx = B.x + B.w * .50, pcy = B.y + B.w * .65;
        const pool = `<div style="position:absolute;left:${(pcx - 650).toFixed(0)}px;top:${(pcy - 580).toFixed(0)}px;width:1300px;height:1160px;pointer-events:none;background:radial-gradient(ellipse 580px 500px at 650px 580px, rgba(255,198,132,.32), rgba(255,168,96,.10) 44%, rgba(4,6,14,0) 74%)"></div>`;
        const rowHits = (p.rows || []).filter(r => r.word).map(r => at(c, r.word));
        const hits = [...rowHits, tBox, tk].filter(x => x < 1e8);
        const joinK = rowHits[0] ? P(t, rowHits[0], .38, ease.out) : 0;
        const nDeg = Math.sin(t2 * 1.6) * .9 - 12 * joinK + (rowHits[0] ? recoil(rowHits[0], -14) : 0) + recoil(tk, 10);
        const nDrop = 6 * joinK;
        const kk = kick(t, hits, 16);
        const obj = prop(B.name, t, { ...B, t0: -9, seed: 4, noir: true, foot: .98,
          extra: `transform-origin:50% 82%;transform:translateY(${nDrop.toFixed(1)}px) rotate(${nDeg.toFixed(2)}deg) scale(${(1 + kk * .028).toFixed(4)},${(1 - kk * .044).toFixed(4)})` })
          .replace(/<div style="position:absolute;left:[^"]*border-radius:50%[^<]*<\/div>/, '');
        const nGlintAge = rowHits[0] ? t - rowHits[0] : -1;
        const nGlint = nGlintAge >= 0 && nGlintAge <= .36 ? `<div style="position:absolute;left:${(B.x + B.w * .14).toFixed(1)}px;top:${(B.y + B.w * .14).toFixed(1)}px;width:${(B.w * .72).toFixed(1)}px;height:${(B.w * .72).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(Math.sin(nGlintAge / .36 * Math.PI) * .54).toFixed(3)};background:radial-gradient(closest-side, rgba(255,236,192,.9), rgba(242,197,107,.32) 48%, rgba(242,197,107,0) 100%)"></div>` : '';
        const SA = p.slipAt || { x: 115, y: 560, w: 735 };
        const rowsHtml = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : (c.afterSlash ? c.start - 1 : c.start + .12 + i * .18);
          const op = c.afterSlash && !r.word ? 1 : P(t, tr, .26);
          const vCol = r.hot ? '#B71C1C' : C.ink, lCol = r.hot ? '#8C1D1D' : FORM_INK;
          const bK = r.hot && bw ? P(t, tBox, .28, ease.inOut) : 0;
          const valBox = bK > 0 ? `<span style="position:absolute;left:-14px;right:-14px;top:-6px;bottom:-6px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * bK).toFixed(1)}% 0 0)"></span>` : '';
          return `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:18px 0;border-bottom:1.5px dotted rgba(22,31,48,.28);opacity:${op.toFixed(3)}">` +
            `<span style="${mono(24, lCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${r.label}</span>` +
            `<span style="position:relative;display:inline-block;${mono(29, vCol, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${r.value}${valBox}</span></div>`;
        }).join('');
        const slipCard = box(SA.x, SA.y, SA.w, null, `transform:rotate(-2.0deg);`,
          `<div data-doc="1" style="background:radial-gradient(ellipse 115% 120% at 18% 12%, #FAF4E6 0%, #EFE5D0 52%, #C4B49A 100%);border-top:5px solid ${C.ink};padding:24px 30px 22px;box-shadow:18px 28px 44px rgba(4,6,14,.74), 0 2px 6px rgba(0,0,0,.35)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap;margin-bottom:6px">${p.slipHead || '10-YR TOTAL REPAID // FSA EXAMPLE'}</div>` + rowsHtml + `</div>`);
        const ny = p.numY ?? 885;
        const valStr = K.text != null ? K.text : count(t, tk, .7, K.from ?? 0, K.value, fmt);
        const num = t >= tk ? center(ny, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center"><div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.14em;')}">${K.label}</div>` +
          `<div style="${display(K.size || 174, C.cream)}margin-top:4px;white-space:nowrap">${valStr}</div>` +
          (p.assumes ? `<div style="${mono(24, '#D5DFEE', 'font-weight:600;letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .35, .3).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return haze + L(cm, 1, pool + obj + nGlint + slipCard) + L(cm, 1.04, num);
      }
      const PR = p.pour || {}, mode = PR.mode || 'pour';
      const CA = p.cardAt || { x: 155, y: 635, w: 660 };
      const tTip = PR.tip && PR.tip.word ? at(c, PR.tip.word) : c.start + .15;
      const tLaw = PR.law && PR.law.word ? at(c, PR.law.word) : 1e9;
      const tBox = PR.box && PR.box.word ? at(c, PR.box.word) : 1e9;
      const tBill = PR.bill && PR.bill.word ? at(c, PR.bill.word) : 1e9;
      const tStamp = PR.stamp && PR.stamp.word ? at(c, PR.stamp.word) : 1e9;
      const tipLean = mode === 'pour'
        ? lerp(0, -16, P(t, tTip, .28, ease.out)) * (1 - .45 * P(t, tBox, .4, ease.inOut))
        : lerp(-8.8, -11.5, P(t, c.start, Math.max(.2, tk - c.start), ease.inOut)) + lerp(0, 25.5, P(t, tk, .34, ease.out)) + lerp(0, -11, P(t, tBill, .32, ease.out)) + lerp(0, 7, P(t, tStamp, .28, ease.out));
      const deg = Math.sin(t2 * 1.7) * 1.0 + tipLean + (mode === 'pour'
        ? recoil(tTip, -13) + recoil(tk, 8) + recoil(tBox, -6)
        : recoil(tk, 16) + recoil(tBill, -15) + recoil(tStamp, 10));
      const hits = mode === 'pour' ? [tTip, tk, tBox] : [tk, tBill, tStamp];
      const kk = kick(t, hits.filter(x => x < 1e8), 16);
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      const obj = prop(B.name, t, { ...B, t0: tp, seed: 4, foot: .98,
        extra: `transform-origin:50% 82%;transform:rotate(${deg.toFixed(2)}deg) scale(${(1 + kk * .028).toFixed(4)},${(1 - kk * .045).toFixed(4)})` })
        .replace(/<div style="position:absolute;left:[^"]*border-radius:50%[^<]*<\/div>/, '');
      const glintT = mode === 'pour' ? tTip : (t >= tBill ? tBill : tk);
      const gAge = t - glintT;
      const glint = gAge >= 0 && gAge <= .34 ? `<div style="position:absolute;left:${(B.x + B.w * .18).toFixed(1)}px;top:${(B.y + B.w * .18).toFixed(1)}px;width:${(B.w * .64).toFixed(1)}px;height:${(B.w * .64).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(Math.sin(gAge / .34 * Math.PI) * .62).toFixed(3)};background:radial-gradient(closest-side, rgba(255,244,210,.94), rgba(242,197,107,.38) 48%, rgba(242,197,107,0) 100%)"></div>` : '';
      // Staggered brass/crimson droplets falling on twos from rotated funnel spout into ledger top
      const pourStart = mode === 'pour' ? tTip : tk;
      const rad = deg * Math.PI / 180, dx0 = -0.013 * B.w, dy0 = 0.17 * B.w;
      const sx = B.x + B.w * .50 + dx0 * Math.cos(rad) - dy0 * Math.sin(rad);
      const sy0 = B.y + B.w * .82 + dx0 * Math.sin(rad) + dy0 * Math.cos(rad), sy1 = CA.y + 4;
      let drops = '';
      for (let i = 0; i < 5; i++) {
        const u = (t2 - pourStart - i * .11) / .38;
        if (u < 0 || u > 1.35) continue;
        if (u <= 1) {
          const y = lerp(sy0, sy1, u * u), r = 7.5 - 1.5 * u, col = i % 2 === 0 ? C.crimson : C.brass;
          drops += `<ellipse cx="${(sx + (i - 2) * 3.5).toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * .78).toFixed(1)}" ry="${(r * 1.25).toFixed(1)}" fill="${col}" opacity=".9"/>`;
        } else {
          const k = (u - 1) / .35;
          drops += `<ellipse cx="${(sx + (i - 2) * 3.5).toFixed(1)}" cy="${sy1.toFixed(1)}" rx="${(8 + 20 * k).toFixed(1)}" ry="${(2.5 + 5 * k).toFixed(1)}" fill="none" stroke="${C.crimson}" stroke-width="2" opacity="${(.65 * (1 - k)).toFixed(3)}"/>`;
        }
      }
      const dropLayer = drops ? `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none">${drops}</svg>` : '';
      const F = p.frame || [115, 220, 895, 1080];
      const tc = p.cut ? at(c, p.cut.word) - .05 : 1e9, F2 = (p.cut && p.cut.frame) || [125, 285, 885, 1110];
      const fBase = frame(...F, { fill: mode === 'compound' ? .93 : .90 });
      const fCont = [fBase[0] * 1.04, ...fBase.slice(1)];
      const fCut = p.cut ? frame(...F2, { fill: .99 }) : null;
      const shotKeys = mode === 'compound'
        ? [[c.start, fCont, .015], ...(p.cut ? [[tc, [Math.max(fCut[0], fCont[0] * 1.02), ...fCut.slice(1)], .05]] : [[tk - .05, [fBase[0] * 1.06, ...fBase.slice(1)], .04]])]
        : [[c.start, fBase, .04], [tk - .05, frame(...F, { fill: .93 }), .04], ...(p.cut ? [[tc, fCut, .05]] : [])].sort((a, b) => a[0] - b[0]);
      const cm = camAt(t, shots(shotKeys, c.end));
      if (mode === 'pour') {
        const lawK = P(t, tLaw, .34, ease.out), boxK = P(t, tBox, .32, ease.inOut);
        const bigVal = count(t, tk, .65, K.from ?? 30000, K.value, fmt);
        const bigCol = t >= tk ? C.crimson : C.ink;
        const headText = PR.head || 'PRINCIPAL BALANCE // FSA EXAMPLE';
        const footLeft = PR.subLeft || 'UNPAID INTEREST ADDED', footRight = PR.subRight || '+$1,800';
        const footOp = clamp(.35 + .65 * P(t, tTip, .3));
        const cardRot = lerp(-3.0, -1.0, P(t, c.start, .35));
        const ruleBox = boxK > 0 ? `<span style="position:absolute;left:-18px;right:-18px;top:-6px;bottom:-14px;border:3.5px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * boxK).toFixed(1)}% 0 0)"></span>` : '';
        const footHtml = `<div style="padding-top:14px;margin-top:8px;border-top:1.5px solid rgba(22,31,48,.24);display:flex;justify-content:space-between;align-items:baseline;opacity:${footOp.toFixed(3)}">` +
          `<span style="${mono(24, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${footLeft}</span>` +
          `<span style="${mono(26, C.crimson, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${footRight}</span></div>`;
        const cardInner = `<div data-doc="1" style="position:relative;background:#FBF7EE;border:2px solid rgba(22,31,48,.34);border-top:5px solid ${C.ink};padding:24px 30px 22px;text-align:center;box-shadow:4px 14px 26px rgba(14,20,34,.26), 0 4px 10px rgba(14,20,34,.18)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${headText}</div>` +
          `<div style="margin:16px 0 14px"><span style="position:relative;display:inline-block;${display(134, bigCol)}line-height:1.05;white-space:nowrap">${bigVal}${ruleBox}</span></div>` +
          footHtml + `</div>`;
        const cardHtml = box(CA.x, CA.y, CA.w, null, `transform:rotate(${cardRot.toFixed(2)}deg);`, cardInner);
        const lawSlip = lawK > 0 ? box(CA.x + 24, CA.y + 306, CA.w - 48, null,
          `transform:translateY(${(-26 * (1 - lawK)).toFixed(1)}px) rotate(.8deg);opacity:${lawK.toFixed(3)};background:#F2ECE0;border:2px dashed rgba(22,31,48,.52);padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:0 12px 24px rgba(14,20,34,.24), inset 0 8px 12px -8px rgba(14,20,34,.36)`,
          `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.lawLeft || '34 CFR 685.202'}</span>` +
          `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.lawRight || 'CAPITALIZED AT END'}</span>`) : '';
        const tagHtml = t >= tBox ? box(CA.x + CA.w - 256, CA.y - 30, 272, null,
          `transform:rotate(3deg);background:#F6EDD8;border:3px solid ${C.brass};padding:8px 14px;text-align:center;box-shadow:4px 10px 18px rgba(14,20,34,.26);${slam(t, tBox, 3)}`,
          `<div style="${mono(24, C.brass, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.tagText || 'NEW PRINCIPAL'}</div>`) : '';
        return L(cm, .97, obj + glint) + L(cm, 1, lawSlip + cardHtml + tagHtml + dropLayer);
      }
      const prevPR = (planOf(c.id - 1).p || {}).pour || {};
      const baseOut = P(t, tk, .12, ease.out);
      const billK = P(t, tBill, .38, ease.out), stampK = P(t, tStamp, .26), compBoxK = P(t, tk + .45, .32, ease.inOut);
      let baseGroup = '';
      if (baseOut < 1) {
        const pRule = `<span style="position:absolute;left:-18px;right:-18px;top:-6px;bottom:-14px;border:3.5px solid ${C.crimson};clip-path:inset(0 0% 0 0)"></span>`;
        const pFoot = `<div style="padding-top:14px;margin-top:8px;border-top:1.5px solid rgba(22,31,48,.24);display:flex;justify-content:space-between;align-items:baseline">` +
          `<span style="${mono(24, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${prevPR.subLeft || 'UNPAID INTEREST ADDED'}</span>` +
          `<span style="${mono(26, C.crimson, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${prevPR.subRight || '+$1,800'}</span></div>`;
        const pInner = `<div ${t < tk ? 'data-doc="1"' : ''} style="position:relative;background:#FBF7EE;border:2px solid rgba(22,31,48,.34);border-top:5px solid ${C.ink};padding:24px 30px 22px;text-align:center;box-shadow:4px 14px 26px rgba(14,20,34,.26), 0 4px 10px rgba(14,20,34,.18)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${prevPR.head || 'PRINCIPAL BALANCE // FSA EXAMPLE'}</div>` +
          `<div style="margin:16px 0 14px"><span style="position:relative;display:inline-block;${display(134, C.crimson)}line-height:1.05;white-space:nowrap">${fmt(31800)}${pRule}</span></div>` +
          pFoot + `</div>`;
        const pCard = box(CA.x, CA.y, CA.w, null, `transform:rotate(-1.00deg);`, pInner);
        const pLaw = box(CA.x + 24, CA.y + 306, CA.w - 48, null,
          `transform:translateY(${(-54 * baseOut).toFixed(1)}px) rotate(.8deg);background:#F2ECE0;border:2px dashed rgba(22,31,48,.52);padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:0 12px 24px rgba(14,20,34,.24), inset 0 8px 12px -8px rgba(14,20,34,.36)`,
          `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${prevPR.lawLeft || '34 CFR 685.202'}</span>` +
          `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${prevPR.lawRight || 'CAPITALIZED AT END'}</span>`);
        const pTag = box(CA.x + CA.w - 256, CA.y - 30, 272, null,
          `transform:translateY(${(48 * baseOut).toFixed(1)}px) rotate(3.00deg);background:#F6EDD8;border:3px solid ${C.brass};padding:8px 14px;text-align:center;box-shadow:4px 10px 18px rgba(14,20,34,.26)`,
          `<div style="${mono(24, C.brass, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${prevPR.tagText || PR.tagText || 'NEW PRINCIPAL'}</div>`);
        baseGroup = `<div style="position:absolute;inset:0;opacity:${(1 - baseOut).toFixed(3)}">${pLaw + pCard + pTag}</div>`;
      }
      const billSlip = billK > 0 ? box(CA.x + 20, CA.y + 312, CA.w - 40, null,
        `transform:translateY(${(-28 * (1 - billK)).toFixed(1)}px) rotate(-1.2deg);opacity:${billK.toFixed(3)};background:#F7EEE4;border:2.5px solid ${C.crimson};padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:6px 14px 26px rgba(14,20,34,.26), inset 0 8px 12px -8px rgba(14,20,34,.34)`,
        `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.billLeft || 'MONTHLY: $333 -> $353'}</span>` +
        `<span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${PR.billRight || '+$20/MO'}</span>`) : '';
      let compCard = '';
      if (t >= tk) {
        const dk = P(t, tk, .34, ease.out);
        const compVal = count(t, tk, .72, K.from ?? 0, K.value, fmt);
        const compHead = PR.compHead || '10-YR STANDARD · FSA EXAMPLE';
        const compFoot = stampK > .05 ? (PR.stampText || 'INTEREST ON INTEREST') : (PR.compSub || 'NEW PRINCIPAL: $31,800');
        const compFootCol = stampK > .05 ? C.crimson : FORM_INK;
        const compRot = lerp(-0.4, 1.2, dk) - lerp(0, 2.0, billK);
        const compRule = compBoxK > 0 ? `<span style="position:absolute;left:-18px;right:-18px;top:-6px;bottom:-14px;border:3.5px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * compBoxK).toFixed(1)}% 0 0)"></span>` : '';
        const cFootHtml = `<div style="padding-top:14px;margin-top:8px;border-top:1.5px solid ${stampK > .05 ? C.crimson : 'rgba(22,31,48,.24)'};display:flex;justify-content:center;align-items:baseline">` +
          `<span style="${mono(24, compFootCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${compFoot}</span></div>`;
        const compInner = `<div data-doc="1" style="position:relative;transform:rotate(${compRot.toFixed(2)}deg);background:#FBF7EE;border:2px solid rgba(198,40,40,.65);border-top:5px solid ${C.crimson};padding:24px 30px 22px;text-align:center;box-shadow:8px 18px 34px rgba(14,20,34,.32), 0 4px 10px rgba(14,20,34,.20)">` +
          `<div style="${mono(24, C.crimson, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${compHead}</div>` +
          `<div style="margin:18px 0 18px"><span style="position:relative;display:inline-block;${display(142, C.crimson)}line-height:1.05;white-space:nowrap">${compVal}${compRule}</span></div>` +
          cFootHtml + `</div>`;
        const dropCss = `transform-origin:50% 100%;transform:perspective(1400px) translateY(${((1 - dk) * -52).toFixed(1)}px) rotateX(${((1 - dk) * 24).toFixed(2)}deg) ${turn(t, .5)};`;
        compCard = box(CA.x, CA.y, CA.w, null, dropCss, compInner);
      }
      return L(cm, .97, obj + glint) + L(cm, 1, baseGroup + billSlip + compCard + dropLayer);
    },
    cues: (c, p) => {
      const tk = at(c, p.count.word);
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...(p.box && p.box.word ? [[at(c, p.box.word), 'pen_underline', -16]] : []), [tk, 'stamp', -8], ...(p.cut ? [[at(c, p.cut.word) - .05, 'click', -16]] : [])];
      const PR = p.pour || {}, mode = PR.mode || 'pour', out = [];
      if (mode === 'pour') {
        if (PR.tip && PR.tip.word) out.push([at(c, PR.tip.word), 'click', -8], [at(c, PR.tip.word) + .38, 'coin', -14], [at(c, PR.tip.word) + .50, 'coin', -15]);
        out.push([tk, 'click', -12]);
        if (PR.law && PR.law.word && PR.law.word !== p.count.word) out.push([at(c, PR.law.word), 'paper2', -12]);
        if (PR.box && PR.box.word) out.push([at(c, PR.box.word), 'pen_underline', -15]);
      } else {
        out.push([tk, 'paper', -10], [tk, 'click', -10], [tk + .20, 'click', -16], [tk + .40, 'click', -16]);
        if (PR.bill && PR.bill.word) out.push([at(c, PR.bill.word), 'paper2', -10]);
        if (PR.stamp && PR.stamp.word) out.push([at(c, PR.stamp.word), 'stamp', -8]);
      }
      return out;
    } },
  // ep019: the villain TV runs the meter on its own screen. Daylight 'back': the set switches on, the month rolls back
  // from 12 to the purchase day; 'tally': the screen counts the interest recorded each month (not charged) while a
  // 12-cell month strip fills; noir: the screen shows the year's worth landing. Screen rect in the prop's own box: p.screen.
  tv_meter: {
    family: 'screen', render: (t, c, p) => {
      const t2 = T2(t), B = p.prop, enter = p.enter !== false, mode = p.mode || 'back';
      const S = p.screen || { x: .112, y: .366, w: .372, h: .385, r: .05 };
      const sw = B.w * S.w, sh = B.w * S.h;
      const recoil = (t0, amp) => { const u = t2 - t0; return u >= 0 && u < 1.1 ? amp * Math.exp(-4.4 * u) * Math.sin(13 * u) : 0; };
      const fl = v => '$' + Math.floor(v + 1e-6).toLocaleString('en-US');
      // the CFPB example's recorded interest: each month on the balance still owed ($400 falling $25 a month, 25% APR)
      const cum = m => { let s = 0; for (let i = 0; i < m; i++) s += (400 - 25 * i) * .25 / 12; return s * 65 / 65.625; };
      const glass = (inner, tOn, noir = false) => {
        if (t < tOn) return '';
        const k = P(t, tOn, .26, ease.out), flick = .9 + .1 * Math.sin(t2 * 47);
        const scan = `repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 2px, rgba(0,0,0,0) 2px 5px)`;
        const bg = noir ? 'radial-gradient(ellipse 80% 75% at 46% 44%, #3A4A3E 0%, #1A231E 60%, #0B100D 100%)'
          : 'radial-gradient(ellipse 80% 75% at 46% 44%, #42564A 0%, #1F2B25 62%, #111813 100%)';
        return `<div style="position:absolute;left:${(B.w * S.x).toFixed(1)}px;top:${(B.w * S.y).toFixed(1)}px;width:${sw.toFixed(1)}px;height:${sh.toFixed(1)}px;border-radius:${(B.w * S.r).toFixed(1)}px;overflow:hidden;background:${bg};opacity:${(k * flick).toFixed(3)};box-shadow:inset 0 0 ${(sw * .12).toFixed(0)}px rgba(0,0,0,.7)">` +
          `<div style="position:absolute;inset:0;transform:scaleY(${Math.max(.02, k).toFixed(3)});display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${inner}</div>` +
          `<div style="position:absolute;inset:0;background:${scan};pointer-events:none"></div>` +
          `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 60% 40% at 30% 22%, rgba(255,255,255,.16), rgba(255,255,255,0) 70%);pointer-events:none"></div></div>`;
      };
      const ph = (size, col = '#DDF3E2') => `font-family:'JetBrains Mono',monospace;font-weight:600;font-size:${size.toFixed(0)}px;line-height:1;color:${col};text-shadow:0 0 ${(size * .22).toFixed(0)}px rgba(170,240,190,.55);white-space:nowrap;`;
      const tvWith = (html, o) => prop(B.name, t, o).replace(/<img src="([^"]+)" style="display:block;width:([\d.]+)px;transform-origin:50% 90%;transform:([^;"]*);filter:([^"]*)">/,
        (m, src, w, tr, f) => `<div style="position:relative;width:${w}px;transform-origin:50% 90%;transform:${tr}"><img src="${src}" style="display:block;width:100%;filter:${f}">${html}</div>`)
        .replace(/<div style="position:absolute;left:[^"]*border-radius:50%[^<]*<\/div>/, '');
      if (p.noir) {
        const A = p.frame || [80, 220, 900, 1150];
        const bw = p.box && p.box.word, tBox = bw ? at(c, bw) : 1e9, K = p.count, tk = at(c, K.word);
        const cm = camAt(t, shots([[c.start, frame(...A, { fill: .93 }), .05], ...(p.cut ? [[at(c, p.cut.word) - .05, frame(...p.cut.frame, { fill: .96 }), .04]] : [])].sort((a, b) => a[0] - b[0]), c.end));
        const haze = `<div style="position:absolute;inset:-60px;pointer-events:none;background:linear-gradient(112deg, rgba(255,216,158,.20) 0%, rgba(255,196,126,.08) 24%, rgba(4,6,14,.22) 52%, rgba(4,6,14,.62) 100%)"></div>`;
        const pcx = B.x + B.w * .5, pcy = B.y + B.w * .55;
        const pool = `<div style="position:absolute;left:${(pcx - 600).toFixed(0)}px;top:${(pcy - 520).toFixed(0)}px;width:1200px;height:1040px;pointer-events:none;background:radial-gradient(ellipse 520px 440px at 600px 520px, rgba(170,230,190,.16), rgba(255,168,96,.08) 46%, rgba(4,6,14,0) 74%)"></div>`;
        const rowHits = (p.rows || []).filter(r => r.word).map(r => at(c, r.word));
        const kk = kick(t, [...rowHits, tk].filter(x => x < 1e8), 16);
        const deg = Math.sin(t2 * 1.5) * .8 + recoil(tk, 9);
        const scr = glass(t >= tk ? `<div style="${ph(sw * .12, '#BFE6C9')}letter-spacing:.1em">12 MONTHS</div><div style="${ph(sw * .40, C.gold)}margin-top:${(sw * .05).toFixed(0)}px">${count(t, tk, .6, 0, K.value, fl)}</div>`
          : `<div style="${ph(sw * .13, '#BFE6C9')}letter-spacing:.1em">MONTH</div><div style="${ph(sw * .40)}margin-top:${(sw * .05).toFixed(0)}px">12</div>`, c.start - 1, true);
        const obj = tvWith(scr, { ...B, t0: -9, seed: 4, noir: true, foot: .98, extra: `transform-origin:50% 85%;transform:rotate(${deg.toFixed(2)}deg) scale(${(1 + kk * .02).toFixed(4)},${(1 - kk * .034).toFixed(4)})` });
        const SA = p.slipAt || { x: 120, y: 700, w: 730 };
        const rowsHtml = (p.rows || []).map((r, i) => {
          const tr = r.word ? at(c, r.word) : c.start + .12 + i * .18, op = P(t, tr, .26);
          const vCol = r.hot ? '#B71C1C' : C.ink, lCol = r.hot ? '#8C1D1D' : FORM_INK;
          const bK = r.hot && bw ? P(t, tBox, .28, ease.inOut) : 0;
          const valBox = bK > 0 ? `<span style="position:absolute;left:-14px;right:-14px;top:-6px;bottom:-6px;border:3px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * bK).toFixed(1)}% 0 0)"></span>` : '';
          return `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:18px 0;border-bottom:1.5px dotted rgba(22,31,48,.28);opacity:${op.toFixed(3)}">` +
            `<span style="${mono(24, lCol, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${r.label}</span>` +
            `<span style="position:relative;display:inline-block;${mono(30, vCol, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${r.value}${valBox}</span></div>`;
        }).join('');
        const slipCard = box(SA.x, SA.y, SA.w, null, `transform:rotate(-1.6deg);`,
          `<div data-doc="1" style="background:radial-gradient(ellipse 115% 120% at 18% 12%, #FAF4E6 0%, #EFE5D0 52%, #C4B49A 100%);border-top:5px solid ${C.ink};padding:22px 30px 20px;box-shadow:18px 28px 44px rgba(4,6,14,.74), 0 2px 6px rgba(0,0,0,.35)">` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap;margin-bottom:6px">${p.slipHead}</div>` + rowsHtml + `</div>`);
        const num = t >= tk ? center(p.numY ?? 1030, rise(t, tk, { dy: 10, d: .3 }), `<div style="text-align:center">` +
          (K.label ? `<div style="${mono(24, C.gold, 'font-weight:600;letter-spacing:.14em;')}">${K.label}</div><div style="${display(K.size || 170, C.cream)}margin-top:4px;white-space:nowrap">${count(t, tk, .7, 0, K.value, fl)}</div>` : '') +
          (p.assumes ? `<div style="${mono(24, '#D5DFEE', 'font-weight:600;letter-spacing:.08em;')}margin-top:12px;opacity:${P(t, tk + .35, .3).toFixed(3)}">${p.assumes}</div>` : '') + '</div>') : '';
        return haze + L(cm, 1, pool + obj + slipCard) + L(cm, 1.04, num);
      }
      const CA = p.cardAt || { x: 150, y: 720, w: 680 };
      const F = p.frame || [110, 200, 900, 1090];
      const cm = camAt(t, shots([[c.start, frame(...F, { fill: .92 }), .04], ...(p.cut ? [[at(c, p.cut.word) - .05, frame(...p.cut.frame, { fill: .96 }), .04]] : [])].sort((a, b) => a[0] - b[0]), c.end));
      const tp = enter && B.word ? at(c, B.word) - .05 : -9;
      let scr = '', deg = Math.sin(t2 * 1.7) * .9, hits = [], card = '';
      const head = (txt, col = FORM_INK) => `<div style="${mono(24, col, 'font-weight:600;letter-spacing:.12em;')}white-space:nowrap">${txt}</div>`;
      const shell = (inner, rot) => box(CA.x, CA.y, CA.w, null, `transform:rotate(${rot.toFixed(2)}deg);`,
        `<div data-doc="1" style="position:relative;background:#FBF7EE;border:2px solid rgba(22,31,48,.34);border-top:5px solid ${C.ink};padding:22px 30px 20px;text-align:center;box-shadow:4px 14px 26px rgba(14,20,34,.26), 0 4px 10px rgba(14,20,34,.18)">${inner}</div>`);
      if (mode === 'back') {
        const tOn = at(c, p.on.word), tBack = at(c, p.back.word), tDay = at(c, p.day.word), tLeft = at(c, p.left.word);
        const roll = P(t, tBack, Math.max(.3, tDay - tBack - .1), ease.inOut), m = Math.round(lerp(12, 1, roll));
        scr = glass(t < tDay ? `<div style="${ph(sw * .13, '#BFE6C9')}letter-spacing:.1em">MONTH</div><div style="${ph(sw * .44)}margin-top:${(sw * .05).toFixed(0)}px">${m}</div>`
          : `<div style="${ph(sw * .12, '#BFE6C9')}letter-spacing:.1em">BACK TO</div><div style="${ph(sw * .21)}margin-top:${(sw * .06).toFixed(0)}px;${slam(t, tDay, 0)}">DAY 1</div>`, tOn);
        deg += lerp(0, -9, P(t, tBack, .3, ease.out)) * (1 - P(t, tDay, .4, ease.inOut)) + recoil(tOn, 6) + recoil(tDay, -8);
        hits = [tOn, tDay];
        const leftK = P(t, tLeft, .3), boxK = P(t, tDay, .32, ease.inOut), lawK = P(t, tBack, .34, ease.out);
        const rule = boxK > 0 ? `<span style="position:absolute;left:-18px;right:-18px;top:-6px;bottom:-12px;border:3.5px solid ${C.crimson};clip-path:inset(0 ${(100 - 100 * boxK).toFixed(1)}% 0 0)"></span>` : '';
        card = shell(head(p.head) +
          `<div style="margin:14px 0 8px;opacity:${leftK.toFixed(3)}"><span style="position:relative;display:inline-block;${display(126, C.ink)}line-height:1.05;white-space:nowrap">${p.left.value}${rule}</span></div>` +
          `<div style="${mono(24, FORM_INK, 'font-weight:600;letter-spacing:.08em;')}opacity:${leftK.toFixed(3)}">${p.left.label}</div>`, lerp(-2.6, -1.0, leftK)).replace('transform:rotate(', `opacity:${leftK.toFixed(3)};transform:translateY(${(-24 * (1 - leftK)).toFixed(1)}px) rotate(`) +
          (lawK > 0 ? box(CA.x + 24, CA.y + (p.lawDy ?? 250), CA.w - 48, null,
            `transform:translateY(${(-26 * (1 - lawK)).toFixed(1)}px) rotate(.8deg);opacity:${lawK.toFixed(3)};background:#F2ECE0;border:2px dashed rgba(22,31,48,.52);padding:12px 20px;display:flex;justify-content:space-between;align-items:baseline;box-shadow:0 12px 24px rgba(14,20,34,.24)`,
            `<span style="${mono(23, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${p.law[0]}</span><span style="${mono(23, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${p.law[1]}</span>`) : '');
      } else {
        const t0 = at(c, p.run.from), t1 = at(c, p.run.to), tSt = p.stamp ? at(c, p.stamp.word) : 1e9;
        const k = P(t, t0, Math.max(.4, t1 - t0), x => x), m = Math.min(12, Math.floor(k * 12 + 1e-6) + (t >= t0 ? 1 : 0));
        const mm = t >= t1 ? 12 : Math.max(1, m);
        scr = glass(`<div style="${ph(sw * .12, '#BFE6C9')}letter-spacing:.1em">MONTH ${mm}</div><div style="${ph(sw * .36)}margin-top:${(sw * .06).toFixed(0)}px">${fl(t >= t1 ? 65 : cum(mm))}</div>` +
          `<div style="${ph(sw * .10, '#BFE6C9')}margin-top:${(sw * .06).toFixed(0)}px;letter-spacing:.08em">RECORDED</div>`, -9);
        const mStep = Math.floor(k * 12);
        deg += recoil(t0 + mStep * Math.max(.4, t1 - t0) / 12, 2.5) + recoil(tSt, -10);
        hits = [tSt];
        const cells = Array.from({ length: 12 }, (_, i) => {
          const on = t >= t0 + i * Math.max(.4, t1 - t0) / 12;
          return `<div style="flex:1;height:58px;border:2px solid ${on ? C.crimson : 'rgba(22,31,48,.3)'};background:${on ? 'rgba(198,40,40,.16)' : 'transparent'};display:flex;align-items:center;justify-content:center;${mono(22, on ? C.crimson : '#8A8273', 'font-weight:600;')}">${i + 1}</div>`;
        }).join('');
        const stK = P(t, tSt, .22);
        card = shell(head(p.head) + `<div style="display:flex;gap:7px;margin:18px 0 16px">${cells}</div>` +
          `<div style="padding-top:12px;border-top:1.5px solid rgba(22,31,48,.24);display:flex;justify-content:space-between;align-items:baseline">` +
          `<span style="${mono(24, C.ink, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${p.foot[0]}</span><span style="${mono(28, C.crimson, 'font-weight:600;letter-spacing:.06em;')}white-space:nowrap">${p.foot[1]}</span></div>`, -1.0) +
          (stK > 0 ? box(CA.x + CA.w - 300, CA.y - 34, 300, null, `transform:rotate(4deg);background:#F6EDD8;border:3px solid ${C.crimson};padding:8px 14px;text-align:center;box-shadow:4px 10px 18px rgba(14,20,34,.26);${slam(t, tSt, 4)}`,
            `<div style="${mono(24, C.crimson, 'font-weight:600;letter-spacing:.08em;')}white-space:nowrap">${p.stamp.text}</div>`) : '');
      }
      const kk = kick(t, hits.filter(x => x < 1e8), 16);
      const obj = tvWith(scr, { ...B, t0: tp, seed: 4, foot: .98, extra: `transform-origin:50% 85%;transform:rotate(${deg.toFixed(2)}deg) scale(${(1 + kk * .02).toFixed(4)},${(1 - kk * .034).toFixed(4)})` });
      return L(cm, .97, obj) + L(cm, 1, card);
    },
    cues: (c, p) => {
      if (p.noir) return [[c.start, 'boom', 2], ...(p.rows || []).filter(r => r.word).map(r => [at(c, r.word), 'click', -14]), ...(p.box && p.box.word ? [[at(c, p.box.word), 'pen_underline', -16]] : []), [at(c, p.count.word), 'stamp', -8]];
      if ((p.mode || 'back') === 'back') return [[at(c, p.on.word), 'mechanical_click', -10], [at(c, p.back.word), 'detent_click', -12], [at(c, p.day.word), 'stamp', -10], [at(c, p.back.word), 'paper2', -14]];
      const t0 = at(c, p.run.from), t1 = at(c, p.run.to), d = Math.max(.4, t1 - t0) / 12;
      return [...Array.from({ length: 12 }, (_, i) => [t0 + i * d, 'paper_tick', -18]), ...(p.stamp ? [[at(c, p.stamp.word), 'stamp', -9]] : [])];
    } },
};

// a face-down playing card, typeset in code (no generator numerals), matched to the deck prop's back: a cream card,
// a ruled border and a fine diamond lattice in one ink, a guilloché rosette at the centre, a little wear.
// back: 'oxblood' (the deck) | 'slate' (another dealer's deck)
const CARD_BACK = { oxblood: '134,36,38', slate: '44,86,94' };
const GUIL_URI = {};
function cardBack(w, back = 'oxblood', lit = 1) {
  const ink = CARD_BACK[back] || CARD_BACK.oxblood, h = w * 1.43, pd = w * .08;
  if (!GUIL_URI[back]) GUIL_URI[back] = `url('data:image/svg+xml;utf8,${encodeURIComponent(guilloche(100, 3, `rgba(${ink},.9)`, 4).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g, '%27')}')`;   // single quotes: it sits inside a style="" attribute
  const lat = `repeating-linear-gradient(56deg,rgba(${ink},.55) 0 1.2px,transparent 1.2px ${(w * .085).toFixed(1)}px),repeating-linear-gradient(-56deg,rgba(${ink},.55) 0 1.2px,transparent 1.2px ${(w * .085).toFixed(1)}px)`;
  return `<div style="position:relative;width:${w}px;height:${h.toFixed(1)}px;border-radius:${(w * .08).toFixed(1)}px;background:radial-gradient(ellipse at 30% 20%,#F6EEDD,#E8DCC4);box-shadow:inset 0 0 0 1px rgba(70,46,24,.35),inset 0 0 ${(w * .06).toFixed(1)}px rgba(120,90,50,.25);filter:brightness(${lit})">` +
    `<div style="position:absolute;left:${pd}px;top:${pd}px;right:${pd}px;bottom:${pd}px;border-radius:${(w * .03).toFixed(1)}px;` +
    `background:radial-gradient(circle at 50% 50%,#F2E8D5 ${(w * .2).toFixed(0)}px,transparent ${(w * .21).toFixed(0)}px),${GUIL_URI[back]} center/${(w * .4).toFixed(0)}px no-repeat,${lat};background-blend-mode:normal;` +
    `box-shadow:inset 0 0 0 ${(w * .02).toFixed(1)}px rgb(${ink}),inset 0 0 0 ${(w * .045).toFixed(1)}px #F0E6D2,inset 0 0 0 ${(w * .055).toFixed(1)}px rgba(${ink},.8)"></div></div>`;
}

// SCENES from the plan
function buildScenes(plan) {
  const S = {};
  for (const e of plan) {
    const dv = DEVICES[e.device];
    if (!dv) throw new Error(`unknown device "${e.device}" (line ${e.line})`);
    S[e.line] = { render: (t, c) => dv.render(t, { ...c, id: e.line }, e.p), cues: c => dv.cues({ ...c, id: e.line }, e.p) };
  }
  return S;
}
if (window.EP && EP.plan) window.SCENES = buildScenes(EP.plan);
