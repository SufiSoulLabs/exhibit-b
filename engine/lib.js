// Exhibit B reel engine — "Tactile Swiss-Editorial Motion Essay".
// A frame is a pure function of time t (seconds): every helper returns the HTML
// for that instant, so the renderer can draw any frame, in any order.

const W = 1080, H = 1920;

// ---------- colour system (80% sunlit paper / 20% Prussian-slate noir) ----------
const C = {
  paper: '#F7F3EA', ledger: '#EFE9DC', ink: '#161F30', label: '#434E63', hair: '#D8D0BF',
  crimson: '#C62828', brass: '#8C5E08', teal: '#0B7A6E',
  noir: '#141F33', noir2: '#1E2A42', cream: '#F8F5EE', gold: '#F2C56B', coral: '#FF6B57', tealN: '#38DFC9',
};

// ---------- time, easing, randomness ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = {
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  inOut: k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  back: k => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};
const P = (t, t0, d = .45, e = ease.out) => e(clamp((t - t0) / d));
const rand = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const step12 = t => Math.floor(t * 12);          // the 12 fps "hand-drawn" clock

// ---------- motion vocabulary ----------
// boil: hand-drawn wobble that changes 12x a second
function boil(t, seed = 1, amp = 1.2) {
  const s = step12(t) * 7.3 + seed * 13.1;
  return `translate(${((rand(s) - .5) * 2 * amp).toFixed(2)}px,${((rand(s + 1) - .5) * 2 * amp).toFixed(2)}px) rotate(${((rand(s + 2) - .5) * .5 * amp).toFixed(3)}deg)`;
}
// on twos: the drawn world (props, ink, scrawls) steps 15x a second while the camera and type run on every frame.
// Code is perfectly smooth; hand-made animation is not (motionmaxxing motion.md §7, measured on 53 films).
const T2 = t => Math.floor(t * 15 + 1e-6) / 15;
// one light on one desk: a lamp up and to the left; every shadow falls along this vector
const LIGHT = { x: .55, y: 1 };
const boilFilter = t => `url(#boil${step12(t) % 4})`;   // SVG displacement for ink strokes

// drop_settle: falls from above and settles on a damped spring
function dropOffset(t, t0, h = 260) {
  const u = t - t0;
  if (u < 0) return null;
  return -h * Math.exp(-7 * u) * Math.cos(11 * u);
}
// fade + gentle rise (for type and cards; no bounce)
function rise(t, t0, { dy = 18, d = .5 } = {}) {
  const k = P(t, t0, d, ease.out);
  if (k <= 0) return 'opacity:0;';
  if (k >= 1) return '';
  return `opacity:${clamp(k * 2.2).toFixed(3)};transform:translateY(${((1 - k) * dy * 1.4).toFixed(1)}px);filter:blur(${((1 - k) * 5).toFixed(2)}px);`;
}
// ink_wipe: horizontal reveal, left -> right (or out: right edge sweeps away)
function wipe(t, t0, d = .45, out = null) {
  const k = P(t, t0, d, ease.inOut);
  if (k <= 0) return 'clip-path:inset(0 100% 0 0);';
  if (out != null && t >= out) { const o = P(t, out, d * .8, ease.inOut); return `clip-path:inset(0 0 0 ${o * 100}%);`; }
  return `clip-path:inset(-20px ${(1 - k) * 100}% -20px -20px);`;
}
// stamp_slam: heavy rubber stamp
function slam(t, t0, rot = -4) {
  const k = clamp((t - t0) / .2);
  if (k <= 0) return 'opacity:0;';
  const s = k < 1 ? lerp(1.55, .97, ease.out(k)) : 1 - .03 * Math.exp(-14 * (t - t0 - .2));
  return `opacity:${clamp(k * 4)};transform:rotate(${rot}deg) scale(${s});`;
}

// ---------- seams + camera (rules from hyperframes' motion-doctrine / cut-the-curve) ----------
// One current: ordinary scene changes travel LEFT, a reveal travels UP. The outgoing scene
// accelerates out (power4.in), the cut lands mid-motion, the incoming scene continues the same
// direction and decelerates (power4.out). Partial travel only (~230 px), never full off-screen.
const SEAM = { travel: 230, exit: .30, entry: .38 };
const SEAM_DIR = { left: [-1, 0], up: [0, -1] };
function seamOffset(t, start, next, seamIn, seamOut) {
  let dx = 0, dy = 0, op = 1;
  const o = SEAM_DIR[seamOut];
  if (o && t > next - SEAM.exit) {                      // exit: accelerate away
    const k = clamp((t - (next - SEAM.exit)) / SEAM.exit), d = SEAM.travel * Math.pow(k, 4);
    dx += o[0] * d; dy += o[1] * d; op *= 1 - k;
  }
  const n = SEAM_DIR[seamIn];
  if (n && t < start + SEAM.entry) {                    // entry: arrive mid-flight, same direction
    const k = clamp((t - start) / SEAM.entry), d = SEAM.travel * Math.pow(1 - k, 4);
    dx -= n[0] * d; dy -= n[1] * d; op *= .35 + .65 * clamp(k / .4);
  }
  return { dx, dy, op };
}
// camera with intent: a slow push across each shot (a run of lines joined by 'carry' seams),
// so no held frame is ever dead. Kept small: the illustration, not the camera, is the show.
function cameraPush(t, a, b, amount = .035) {
  return 1 + amount * ease.inOut(clamp((t - a) / (b - a)));
}

// ---------- cinema: authored camera, parallax depth, rack focus, sunlight ----------
// camAt: keyframes [t, z, ax, ay, px, py] — zoom z about anchor (ax, ay), plus a pan (px, py).
// Eased between keys (inOut), held before the first and after the last. Moves are slow and
// tied to narration beats: the camera never idles, it reframes for a reason.
function camAt(t, keys) {
  const K = keys.map(k => ({ t: k[0], z: k[1], ax: k[2], ay: k[3], px: k[4] || 0, py: k[5] || 0, e: k[6] }));
  if (t <= K[0].t) return K[0];
  for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1].t) {
    const a = K[i], b = K[i + 1], k = (a.e || ease.inOut)((t - a.t) / (b.t - a.t));   // a key may carry its own easing
    return { z: lerp(a.z, b.z, k), ax: lerp(a.ax, b.ax, k), ay: lerp(a.ay, b.ay, k), px: lerp(a.px, b.px, k), py: lerp(a.py, b.py, k) };
  }
  return K[K.length - 1];
}
// L: a layer at depth d (1 = the focal plane, <1 farther, >1 nearer) seen through the camera,
// with optional defocus blur (px) for rack focus.
function L(cam, d, html, blur = 0) {
  const z = 1 + (cam.z - 1) * d;
  // 2.5D: the camera drifts as if hand-held around the desk plane (depth .9); layers nearer the lens
  // slide further than the ones behind, so the flat cut-outs separate into depth
  const [sx, sy] = sway(NOW), q = (d - 1) * MOTION.parallax;   // the focal plane (d 1: type, documents) holds still
  return `<div style="position:absolute;inset:0;transform-origin:${cam.ax}px ${cam.ay}px;transform:translate(${(cam.px * d + sx * q).toFixed(1)}px,${(cam.py * d + sy * q).toFixed(1)}px) scale(${z.toFixed(4)});${blur ? `filter:blur(${blur.toFixed(2)}px);` : ''}">${html}</div>`;
}
// frame: a camera key that fits a box (x0,y0,x1,y1) to `fill` of the frame width (or height), centred at
// screen (540, cy). The camera magnifies the hero instead of the hero being drawn big. Use as camAt(t, [[t0, ...frame(...)]]).
function frame(x0, y0, x1, y1, { fill = .8, cy = 720, maxH = .62 } = {}) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cyb = (y0 + y1) / 2;
  // the framed box must sit in the clear band between the header's tabs (y 378) and the captions (y 1235)
  const z = Math.min(fill * W / (w * STAGE_SCALE), maxH * H / (h * STAGE_SCALE), 857 / (h * STAGE_SCALE));
  const half = h * z * STAGE_SCALE / 2;
  cy = Math.max(378 + half, Math.min(1235 - half, cy));
  const yT = 269 + (cy - 269) / STAGE_SCALE;           // undo the stage scale (origin 50% 14%)
  return [z, cx, cyb, 540 - cx, yT - cyb];
}
// a light sweep across a prop, once, at its moment: a soft bright band travels through the object's own silhouette
function sheen(name, t, t0, { x, y, w, d = .8, path = PROPS } = {}) {
  const k = (t - t0) / d; if (k <= 0 || k >= 1) return '';
  const img = `${path}${name}.png`, p = lerp(-40, 140, ease.inOut(k));
  return box(x, y, w, w, `pointer-events:none;-webkit-mask-image:url(${img});-webkit-mask-size:100% 100%;mix-blend-mode:screen;opacity:${(Math.sin(k * Math.PI) * .55).toFixed(3)};background:linear-gradient(105deg, transparent ${p - 18}%, rgba(255,236,200,.9) ${p}%, transparent ${p + 18}%)`);
}
// directional motion blur (an inline SVG filter, horizontal or vertical): code is too sharp on fast moves
let _mb = 0;
function mblur(px, axis = 'y') {
  if (px < .6) return { def: '', css: '' };
  const id = `mb${_mb++}`, sd = axis === 'x' ? `${px.toFixed(1)} 0` : `0 ${px.toFixed(1)}`;
  return { def: `<svg width="0" height="0" style="position:absolute"><filter id="${id}" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="${sd}"/></filter></svg>`, css: `filter:url(#${id});` };
}
// ---------- 2.5D motion kit ----------
// MOTION.parallax 0 turns the whole kit off (the flat v1 look). NOW is the frame time, set by renderAt.
const MOTION = { parallax: 7, tilt: 1 };   // props at d .8 / 1.15 drift ~-20 / +15 px: layers read as depth
let NOW = 0;
// hand-held drift: slow, deterministic, never jittery (all components under 0.15 Hz)
const sway = t => [9 * Math.sin(t * .61) + 5 * Math.sin(t * .93 + 1.3), 6 * Math.sin(t * .47 + .7) + 3 * Math.sin(t * .79 + 2.1)];
// a flat object turned slightly toward the drifting camera, so it reads as a thing with a front and sides
const turn = (t, k = 1) => { const [sx, sy] = sway(t); return `perspective(1100px) rotateY(${(-sx * .32 * k * MOTION.tilt).toFixed(2)}deg) rotateX(${(sy * .28 * k * MOTION.tilt).toFixed(2)}deg)`; };
// paper landing on the desk: falls in tilted back, flattens as it lands (no bounce)
function land(t, t0, { d = .42, tilt = 34, dy = -60 } = {}) {
  const k = P(t, t0, d, ease.out);
  if (k <= 0) return 'opacity:0;';
  return `opacity:${clamp(k * 2.5).toFixed(3)};transform-origin:50% 100%;transform:perspective(1400px) translateY(${((1 - k) * dy).toFixed(1)}px) rotateX(${((1 - k) * tilt).toFixed(2)}deg) ${turn(t, .5)};`;
}
// a coin: a brass disc that spins about its vertical axis (its width is the cosine of the spin)
function coinSVG(x, y, r, spin, noir = false) {
  const w = Math.max(.08, Math.abs(Math.cos(spin))), face = noir ? 'rgba(242,197,107,.25)' : '#C9A24A', edge = noir ? C.gold : '#7A5A1E';
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * w).toFixed(1)}" ry="${r}" fill="${face}" stroke="${edge}" stroke-width="3"/>` +
    (w > .4 ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * w * .62).toFixed(1)}" ry="${(r * .62).toFixed(1)}" fill="none" stroke="${edge}" stroke-width="1.5" opacity=".6"/>` : '');
}
// coins thrown along an arc from (x1,y1) to (x2,y2), one every `gap` s, each spinning in flight.
// They vanish where they land (into a slot, a box, a pocket). Returns the SVG; landings via coinTimes.
function coinArc(t, t0, n, x1, y1, x2, y2, { arc = 220, d = .55, gap = .14, r = 26, noir = false } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const u = (t - t0 - i * gap) / d;
    if (u < 0 || u >= 1) continue;
    const e = ease.inOut(u), x = lerp(x1, x2, e), y = lerp(y1, y2, u) - arc * 4 * u * (1 - u);
    out += coinSVG(x, y, r, (t - t0) * 14 + i, noir);
  }
  return out ? `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible">${out}</svg>` : '';
}
// ---------- the series signature: EXHIBIT B, inked by a hand stamp ----------
// the impression (no case number, no date: the mark is the show, not the episode). (x, y) is its centre.
function inkMark(x, y, { rot = -9, op = 1, text = 'EXHIBIT B', size = 58 } = {}) {
  return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${rot}deg);opacity:${op.toFixed(3)};mix-blend-mode:multiply;pointer-events:none">
    <div style="filter:url(#ink)"><div style="border:9px solid ${C.crimson};outline:3px solid ${C.crimson};outline-offset:8px;border-radius:8px;padding:18px 34px 16px;white-space:nowrap">
      <div style="${mono(size, C.crimson, 'font-weight:600;letter-spacing:.08em;line-height:1;')}">${text}</div></div></div></div>`;
}
// the hand stamp: drops out of the lens (accelerating, so it hits hard), squashes on contact at t0,
// holds a beat, then lifts away. Its pad's centre lands on (x, y).
function stamper(t, t0, x, y, { w = 780, rot = -9 } = {}) {
  if (t < t0 - .2 || t > t0 + .62) return '';
  let dy = 0, sc = 1, sq = 1, op = 1;
  if (t < t0) { const k = ease.in(clamp((t - (t0 - .2)) / .2)); dy = -(1 - k) * 330; sc = 1 + (1 - k) * .45; op = clamp(k * 3); }
  else if (t < t0 + .24) { const u = t - t0; sq = 1 - .1 * Math.exp(-u * 30) * Math.cos(u * 40); }
  else { const k = ease.out(clamp((t - t0 - .24) / .38)); dy = -k * 280; sc = 1 + k * .35; op = 1 - k; }
  const v = Math.abs(t < t0 ? 330 * 3 * Math.pow(clamp((t - (t0 - .2)) / .2), 2) / .2 / 30 : (t > t0 + .24 ? 280 * 3 * Math.pow(1 - clamp((t - t0 - .24) / .38), 2) / .38 / 30 : 0));
  const mb = mblur(Math.min(v * .5, 26));
  return mb.def + `<div style="position:absolute;left:${x - w / 2}px;top:${y - w * .97}px;width:${w}px;${mb.css}transform-origin:50% 97%;transform:translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)},${(sc * sq).toFixed(3)});opacity:${op.toFixed(3)};filter:drop-shadow(0 ${(30 - dy / 12).toFixed(0)}px ${(14 - dy / 30).toFixed(0)}px rgba(22,31,48,.35))">
    <img src="${PROPS}stamper.png" style="display:block;width:${w}px;filter:saturate(1.3) contrast(1.05)"></div>`;
}
// dust: the blow kicks paper dust and dry ink powder out from under the pad's rim; it wells up and drifts
function dustBurst(t, t0, x, y, { n = 130, rx = 240, ry = 66, life = 1.0 } = {}) {
  const u = t - t0; if (u < 0 || u > life + .2) return '';
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = rand(i * 3.7 + 1) * Math.PI * 2, sp = .5 + rand(i * 5.3) * .9, lf = life * (.55 + rand(i * 2.1) * .45);
    if (u > lf) continue;
    const ex = 1 - Math.exp(-u * 5), k = u / lf, r0 = .75 + rand(i * 6.7) * .45, up = 60 + rand(i * 8.3) * 260;
    const px = x + Math.cos(a) * rx * r0 + Math.cos(a) * sp * 150 * ex + 30 * Math.sin(u * 3 + i) * ex,
      py = y + Math.sin(a) * ry * r0 + Math.sin(a) * sp * 40 * ex - up * ex;
    const r = 2.5 + rand(i * 9.1) * 6, ink = rand(i * 4.4) < .18;
    out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${ink ? C.crimson : '#A8916E'}" opacity="${((1 - k) * (ink ? .6 : .85)).toFixed(3)}"/>`;
  }
  const puff = [-1, 1].map(s => { const k = clamp(u / life);
    return `<ellipse cx="${(x + s * (rx * (.9 + k * .9))).toFixed(1)}" cy="${(y - 40 * k - 10).toFixed(1)}" rx="${(90 + 160 * k).toFixed(1)}" ry="${(40 + 70 * k).toFixed(1)}" fill="#B9A27E" opacity="${(.55 * (1 - k)).toFixed(3)}" filter="url(#dustBlur)"/>`; }).join('');
  return `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none"><defs><filter id="dustBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter></defs>${puff}${out}</svg>`;
}
const coinTimes = (t0, n, { d = .55, gap = .14 } = {}) => Array.from({ length: n }, (_, i) => t0 + i * gap + d);
// sunlight: a soft window beam drifting across the paper, a few dust motes turning in it,
// and a warm lens falloff at the edges. Noir gets a cool overhead pool instead.
function sunlight(t, noir) {
  const sweep = 60 * Math.sin(t * .09);
  const motes = Array.from({ length: 22 }, (_, i) => {
    const r1 = rand(i * 3.1), r2 = rand(i * 7.7), r3 = rand(i * 1.9);
    const x = 300 + r1 * 700 + 40 * Math.sin(t * (.25 + r2 * .3) + i) + sweep, y = ((180 + r2 * 1000) - t * (6 + r3 * 10)) % 1200 + 160;
    const tw = .35 + .65 * Math.pow(Math.sin(t * (.5 + r3) + i * 2.3) * .5 + .5, 2);
    return `<div style="position:absolute;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${2 + r3 * 4}px;height:${2 + r3 * 4}px;border-radius:50%;background:${noir ? 'rgba(200,220,255,.8)' : 'rgba(170,140,95,.55)'};opacity:${(tw * (noir ? .35 : .55)).toFixed(3)};filter:blur(${(r2 * 1.4).toFixed(2)}px)"></div>`;
  }).join('');
  // daylight: late sun through venetian blinds, the slats' shadows falling across the desk, drifting
  // slowly as the light moves; the far corners sink into a warm dusk.
  const drift = 26 * Math.sin(t * .07);
  const beam = noir
    ? `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 60% 45% at 50% 30%, rgba(120,150,210,.16), rgba(120,150,210,0) 70%);mix-blend-mode:screen"></div>`
    : `<div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(60,50,98,.21), rgba(78,52,80,.18));mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 66% 44% at 55% 42%, transparent 55%, #000 100%)"></div>`;
  const beamMask = noir ? '' : `-webkit-mask-image:linear-gradient(${(114).toFixed(0)}deg, transparent 32%, #000 45%, #000 55%, transparent 68%);`;
  return `<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden">${beam}
      
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 62% at 50% 40%, rgba(0,0,0,0) 45%, ${noir ? 'rgba(6,10,20,.35)' : 'rgba(58,44,70,.26)'} 100%);mix-blend-mode:multiply"></div></div>`;
}
// a prop's mechanical "kick" when it acts (a key strike, a landing): returns 0..1, decays fast
const kick = (t, times, decay = 16) => times.reduce((m, ti) => t >= ti ? Math.max(m, Math.exp(-(t - ti) * decay)) : m, 0);

// ---------- dossier devices from the reference reel ----------
// a figure/source line: crimson mono, centred under the thing it backs
const figLine = (y, text, t, t0) => center(y, `opacity:${P(t, t0, .3)}`, `<div style="${mono(19, '#8F8A7E', 'font-weight:600;')}">${text}</div>`);   // sources in quiet grey: crimson is kept for the loss
// a ledger strip: white paper strip, crimson left edge, slightly crooked, slides in from the left
function strip(t, t0, x, y, w, rot, left, right, rightColor, tr = t0 + .35) {
  // paper motion (research 'Cinematic document aesthetics' #11): thrown onto the desk, lands, settles; no fade
  const k = P(T2(t), t0 - .2, .42, ease.out);
  if (k <= 0) return '';
  const air = 1 - k, settle = Math.sin(k * Math.PI * 2) * air * 1.6;
  return box(x, y, w, 72, `transform:translate(${(air * -60).toFixed(1)}px,${(-20 * Math.sin(k * Math.PI)).toFixed(1)}px) rotate(${(rot - 4 * air + settle).toFixed(2)}deg) scale(${(1 + .05 * air).toFixed(4)});opacity:${clamp(k * 5)};background:#FBF8F1;border-left:8px solid ${C.crimson};box-shadow:${(4 + 18 * air).toFixed(1)}px ${(6 + 26 * air).toFixed(1)}px ${(14 + 22 * air).toFixed(1)}px rgba(22,31,48,${(.13 + .05 * air).toFixed(3)});display:flex;align-items:center;justify-content:space-between;padding:0 26px;box-sizing:border-box`,
    `<span style="${mono(21, C.ink, 'font-weight:600;')}">${left}</span><span style="${mono(24, rightColor, 'font-weight:600;')}opacity:${P(t, tr, .15)}">${right}</span>`);
}
// PAPER LANDING (research #11): a sheet arrives through the air and lands on the desk: it travels in on twos, the
// shadow is long and soft while it is lifted and tightens as it lands, a small settle wobble, no fade.
// (ox, oy): the sheet's centre on the stage (the turn's origin).
function landing(t, t0, html, { dx = -40, dy = 50, rot = -5, s0 = 1.08, d = .55, ox = 540, oy = 700 } = {}) {
  // top-down desk: a dropped sheet starts nearer the lens (larger), falls a short way and settles; it never
  // enters from off frame (brand: nothing leaves the frame)
  const k = P(T2(t), t0, d, ease.out), air = 1 - k;
  if (k <= 0) return '';
  const settle = Math.sin(k * Math.PI * 2) * air * 1.4, sc = 1 + (s0 - 1) * air;
  return `<div style="position:absolute;inset:0;transform-origin:${ox}px ${oy}px;transform:translate(${(dx * air).toFixed(1)}px,${(dy * air).toFixed(1)}px) rotate(${(rot * air + settle).toFixed(2)}deg) scale(${sc.toFixed(4)});filter:drop-shadow(${(18 * air).toFixed(1)}px ${(28 * air).toFixed(1)}px ${(6 + 24 * air).toFixed(1)}px rgba(72,46,24,${(.16 * air).toFixed(3)}))">${html}</div>`;
}
// THE MASCOT (owner, 12.06.26): a bohemian plaster bust (cracked cheek, dried violets) that lives on the desk in every
// scene, never speaks and never moves on its own. It acts through light (the lamp catches its face on the dry-wit beat),
// it carries one trace of the episode (a torn slip of the evidence tucked behind its ear), and it is there for the stamp.
// EP.mascot = { name: 'mascot_bust', trace: '1.00%' }.  Lives below the captions, lower right, clear of the IG rail.
const MASCOT_BOX = { x: 640, y: 1345, w: 340 };
// points on the bust image (0..1), mirrored so he faces the evidence (up-left): the match tip, his face, his ear
const MPT = () => ({ tip: [.29, .38], face: [.41, .25], ear: [.6, .28], ...((EP.mascot || {}).pts || {}) });
// is the narrator speaking at t? (from the timeline's words: up fast, down slow)
function speakAt(t) {
  let v = 0;
  for (const ln of TL.lines) { if (t < ln.start - .2 || t > ln.end + .3) continue;
    for (const w of ln.words) { const e = w.end ?? w.start + .3; if (t < w.start - .04 || t > e + .2) continue;
      v = Math.max(v, Math.min(P(t, w.start - .04, .06), 1 - P(t, e, .2, ease.inOut)) * (.75 + .25 * rand(w.start * 13))); } }
  return v;
}
// THE TELL: he is the narrator. The burnt match between his lips catches as he talks: the ember glows with each
// phrase and a thread of smoke leaves the tip. flare = a time when it flares once (the whispered sign-off).
function mascotEmber(t, B, { noir = false, flare = null } = {}) {
  const [tx, ty] = MPT().tip, X = B.x + B.w * tx, Y = B.y + B.w * ty, sc = B.w / 340;
  if (flare == null && (EP.opening || EP.premium) && t < 3) flare = .0;   // the hook: the match catches on frame 0 (see page.html, THE HOOK)
  const fl = flare == null ? 0 : (t < flare ? 0 : Math.exp(-(t - flare) * 1.6) * P(t, flare, .08));
  const glowNow = (noir ? .22 : .1) + .85 * speakAt(t) + 1.1 * fl;
  const r = (7 + 9 * glowNow) * sc;
  const glow = `<div style="position:absolute;left:${(X - r * 3).toFixed(1)}px;top:${(Y - r * 3).toFixed(1)}px;width:${(r * 6).toFixed(1)}px;height:${(r * 6).toFixed(1)}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${clamp(glowNow).toFixed(3)};background:radial-gradient(closest-side, rgba(255,170,90,.95), rgba(255,120,50,.35) 35%, rgba(255,110,40,0) 100%)"></div>` +
    `<div style="position:absolute;left:${(X - 3 * sc).toFixed(1)}px;top:${(Y - 3 * sc).toFixed(1)}px;width:${(6 * sc).toFixed(1)}px;height:${(6 * sc).toFixed(1)}px;border-radius:50%;background:rgba(255,${Math.round(150 + 80 * clamp(glowNow))},120,${clamp(.25 + glowNow).toFixed(3)})"></div>`;
  // smoke: one puff every .1 s, its density set by how much he was speaking when it left the tip
  let smoke = '';
  for (let k = 0; k < 18; k++) {
    const tb = (Math.floor(t / .1) - k) * .1, age = t - tb;
    const I = Math.max(speakAt(tb), flare != null && tb >= flare ? Math.exp(-(tb - flare) * 1.2) : 0) + (noir ? .12 : .05);
    const op = I * (noir ? .34 : .5) * Math.pow(clamp(1 - age / 1.8), 1.5); if (op < .01) continue;
    const px = X + (Math.sin(tb * 7.1 + age * 2.2) * age * 16 + age * 8) * sc, py = Y - age * 72 * sc, pr = (3 + age * 15) * sc;
    smoke += `<div style="position:absolute;left:${(px - pr).toFixed(1)}px;top:${(py - pr).toFixed(1)}px;width:${(2 * pr).toFixed(1)}px;height:${(2 * pr).toFixed(1)}px;border-radius:50%;pointer-events:none;${noir ? 'mix-blend-mode:screen;background:rgba(205,212,228,' : 'background:rgba(118,116,124,'}${op.toFixed(3)});filter:blur(${(pr * .55).toFixed(1)}px)"></div>`;
  }
  return smoke + glow;
}
function mascotHTML(t, { noir = false, at = MASCOT_BOX, flare = null, trace = true, blur = 0, flip = false } = {}) {
  const m = EP.mascot; if (!m) return '';
  // flip: mirrored about his own centre, so he can face the evidence from the left side of the frame (trace off: it would read backwards)
  if (flip) return `<div style="position:absolute;inset:0;transform-origin:${at.x + at.w / 2}px 0;transform:scaleX(-1)">${mascotHTML(t, { noir, at, flare, trace: false, blur })}</div>`;
  if (blur) return `<div style="position:absolute;inset:0;filter:blur(${blur}px)">${mascotHTML(t, { noir, at, flare, trace })}</div>`;
  const B = at, sc = B.w / 340, [ex, ey] = MPT().ear;
  const tr = m.trace && trace ? box(B.x + B.w * (ex - .04), B.y + B.w * (ey + .04), null, null,
    `transform:rotate(14deg) scale(${sc.toFixed(3)});transform-origin:10% 50%;background:#FBF8F1;padding:5px 10px 4px;box-shadow:2px 3px 4px rgba(${noir ? '6,10,20,.6' : '72,46,24,.3'});border-top:2px solid ${C.ink};filter:${noir ? 'brightness(.55) saturate(.7)' : 'none'}`,
    typed(m.trace, 77, { size: 17 })) : '';
  // noir chiaroscuro in code (the generator lights every prop flat): the lamp is up-left and he faces it, so the back
  // of his head falls into navy shadow; cooler, harder plaster
  const img = `${PROPS}${m.name || 'mascot_bust'}.png`;
  const shade = box(B.x, B.y, B.w, B.w, `pointer-events:none;-webkit-mask-image:url(${img});-webkit-mask-size:100% 100%;mix-blend-mode:multiply;background:linear-gradient(104deg, rgba(20,31,51,0) 40%, rgba(20,31,51,${noir ? .7 : .62}) 66%, rgba(14,20,36,${noir ? .85 : .8}) 100%)`) +
    box(B.x, B.y, B.w, B.w, `pointer-events:none;-webkit-mask-image:url(${img});-webkit-mask-size:100% 100%;mix-blend-mode:multiply;background:linear-gradient(180deg, rgba(20,31,51,0) 55%, rgba(20,31,51,.45) 100%)`);
  return prop(m.name || 'mascot_bust', t, { ...B, t0: -9, seed: 9, noir, foot: .985, extra: `filter:${noir ? 'brightness(.78) saturate(.5)' : 'brightness(.88) saturate(.62)'} contrast(1.25)` }) + shade + tr + mascotEmber(t, B, { noir, flare });
}
// the lamp catches his face on the dry-wit word (drawn over the iris, so the room darkens and he is lit)
function mascotKiss(t, a, { at = MASCOT_BOX } = {}) {
  if (!EP.mascot || a == null) return '';
  const k = P(t, a - .03, .16, ease.out); if (k <= 0) return '';
  const B = at, img = `${PROPS}${EP.mascot.name || 'mascot_bust'}.png`, [fx, fy] = MPT().face;
  return box(B.x, B.y, B.w, B.w, `pointer-events:none;-webkit-mask-image:url(${img});-webkit-mask-size:100% 100%;mix-blend-mode:screen;opacity:${(.85 * k).toFixed(3)};background:radial-gradient(ellipse 34% 30% at ${(fx * 100).toFixed(0)}% ${(fy * 100).toFixed(0)}%, rgba(255,214,150,.55), rgba(255,200,130,.18) 60%, rgba(255,200,130,0) 100%)`);
}
// the reaction shot: on the dry-wit word the film cuts to him (the whole bust, never a crop), the lamp on his face
const MASCOT_CLOSE = { x: 250, y: 440, w: 600 };
// THE CABINET CARD (Victorian touch, owner 12.06.26): the end card is a Victorian cabinet-card portrait of the narrator:
// a cream mount with a double engraved rule and corner rosettes, a gilt-bevelled oval window onto a noir backdrop, the
// bust inside it. Universal (owner): nothing on it belongs to one episode. The EXHIBIT B stamp lands across the card's foot.
function cabinetCard(t, flare) {
  const X = 150, Y = 360, Wd = 780, Hd = 1100, cx = 540, cy = 860, ow = 540, oh = 700;
  const ros = (x, y) => `<g transform="translate(${x},${y})" fill="none" stroke="${C.ink}" stroke-width="1.6" opacity=".75"><circle r="9"/><circle r="3" fill="${C.ink}"/>${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M12,0 C22,-8 30,-2 26,6 C23,11 17,8 19,3"/>`).join('')}</g>`;
  const svg = `<svg width="${Wd}" height="${Hd}" style="position:absolute;left:${X}px;top:${Y}px;overflow:visible">
    <rect x="22" y="22" width="${Wd - 44}" height="${Hd - 44}" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".8"/>
    <rect x="32" y="32" width="${Wd - 64}" height="${Hd - 64}" fill="none" stroke="${C.ink}" stroke-width=".9" opacity=".6"/>
    ${ros(22, 22)}${ros(Wd - 22, 22)}${ros(22, Hd - 22)}${ros(Wd - 22, Hd - 22)}
    <ellipse cx="${cx - X}" cy="${cy - Y}" rx="${ow / 2 + 16}" ry="${oh / 2 + 16}" fill="none" stroke="${C.ink}" stroke-width="1" opacity=".45"/></svg>`;
  const card = `<div style="position:absolute;left:${X}px;top:${Y}px;width:${Wd}px;height:${Hd}px;background:linear-gradient(160deg,#F3ECDC,#E9E0CB);box-shadow:0 2px 3px rgba(72,46,24,.2),14px 24px 40px rgba(72,46,24,.22);border-radius:6px"><div style="position:absolute;inset:0;background:${RELIEF};mix-blend-mode:overlay;opacity:.6;border-radius:6px"></div></div>`;
  const B = { x: cx - 230, y: cy - 250, w: 460 };
  const oval = `<div style="position:absolute;left:${cx - ow / 2}px;top:${cy - oh / 2}px;width:${ow}px;height:${oh}px;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 4px ${C.brass},inset 0 0 0 6px rgba(255,236,190,.5),inset 0 0 60px rgba(4,8,18,.85);background:radial-gradient(ellipse 70% 60% at 42% 38%, #2A3A58, ${C.noir} 60%, #0C1424 100%)">
    <div style="position:absolute;left:${-(cx - ow / 2)}px;top:${-(cy - oh / 2)}px;width:${W}px;height:${H}px">${mascotHTML(t, { noir: true, at: B, flare, trace: false })}</div></div>`;
  const imprint = `<div style="position:absolute;left:${X}px;width:${Wd}px;top:${Y + Hd - 92}px;text-align:center;${display(34, C.ink, 'font-style:italic;')}">Case Nº ${EP.case || ''}</div>`;
  return card + svg + oval;   // universal: no case number, no episode trace (the same last page for every reel)
}
// HAZE (research #6): in noir the lamp's shaft hangs in the air: a soft diagonal shaft from up-left, its density
// drifting slowly, dust catching the light only inside it. Low-frequency light: it survives phone compression.
function haze(t) {
  const sw = 2.5 * Math.sin(t * .13), ang = 62 + sw;   // the band runs from the lamp (up-left) down to the right
  const blobs = Array.from({ length: 6 }, (_, i) => { const r1 = rand(i * 5.3), r2 = rand(i * 2.9);
    const x = 100 + r1 * 900 + 120 * Math.sin(t * (.05 + r2 * .06) + i), y = 200 + r2 * 1300 + 80 * Math.cos(t * (.04 + r1 * .05) + i * 1.7);
    return `<div style="position:absolute;left:${(x - 330).toFixed(0)}px;top:${(y - 260).toFixed(0)}px;width:660px;height:520px;border-radius:50%;background:radial-gradient(closest-side, rgba(246,232,204,.22), rgba(246,232,204,0))"></div>`; }).join('');
  const motes = Array.from({ length: 34 }, (_, i) => { const r1 = rand(i * 3.7), r2 = rand(i * 9.1), r3 = rand(i * 1.3);
    const x = r1 * 1080 + 30 * Math.sin(t * (.2 + r2 * .3) + i), y = ((r2 * 1900) - t * (5 + r3 * 9) + 1900 * 4) % 1900;
    const tw = Math.pow(Math.sin(t * (.6 + r3) + i * 2.1) * .5 + .5, 2);
    return `<div style="position:absolute;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${(2 + r3 * 3.5).toFixed(1)}px;height:${(2 + r3 * 3.5).toFixed(1)}px;border-radius:50%;background:rgba(255,240,210,.95);opacity:${(.25 + .6 * tw).toFixed(3)};filter:blur(${(r2 * 1.2).toFixed(2)}px)"></div>`; }).join('');
  return `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;-webkit-mask-image:linear-gradient(${ang.toFixed(2)}deg, transparent 24%, rgba(0,0,0,.7) 37%, #000 45%, rgba(0,0,0,.7) 54%, transparent 68%)">
    <div style="position:absolute;inset:0;-webkit-mask-image:radial-gradient(ellipse 120% 90% at 0% 0%, #000 20%, rgba(0,0,0,.35) 70%, transparent 100%)">
      <div style="position:absolute;inset:0;background:rgba(240,226,196,.17)"></div>${blobs}${motes}</div></div>`;
}
// LIGHT EVENT (research #9), one per reel at most, placed by the story (EP.light_event {line, word, kind}):
// 'headlight': a car passes outside; its light sweeps across the evidence once, left to right, and is gone.
function lightEvent(t, t0, kind = 'headlight') {
  const d = 1.5, k = (t - t0) / d;
  if (k <= 0 || k >= 1) return '';
  const x = lerp(-60, 160, ease.inOut(k)), a = Math.sin(k * Math.PI);
  return `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:${(a * .9).toFixed(3)};background:linear-gradient(104deg, rgba(255,236,200,0) ${(x - 26).toFixed(1)}%, rgba(255,226,180,.14) ${(x - 12).toFixed(1)}%, rgba(255,238,200,.42) ${x.toFixed(1)}%, rgba(255,226,180,.14) ${(x + 9).toFixed(1)}%, rgba(255,236,200,0) ${(x + 20).toFixed(1)}%)"></div>` +
    `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:${(a * .5).toFixed(3)};background:linear-gradient(104deg, rgba(0,0,0,0) ${(x - 44).toFixed(1)}%, rgba(8,12,24,.35) ${(x - 30).toFixed(1)}%, rgba(0,0,0,0) ${(x - 20).toFixed(1)}%)"></div>` +
    // anamorphic streak (research #15): the lamp's flare stretched flat across the lens, riding the beam's hot edge
    `<div style="position:absolute;left:${(x * 10.8 - 520).toFixed(1)}px;top:640px;width:1040px;height:14px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:${(a * a * .45).toFixed(3)};filter:blur(5px);background:linear-gradient(90deg, rgba(150,190,255,0), rgba(170,205,255,.55) 38%, rgba(235,244,255,.95) 50%, rgba(170,205,255,.55) 62%, rgba(150,190,255,0))"></div>`;
}
// the noir thesis card: gold kicker, big serif statement, a crimson rule on the left edge
const thesisRule = (t, t0, y, h) => box(70, y, 6, h * P(t, t0, .45, ease.out), `background:${C.crimson}`);

// a margin note: the narrator's dry aside, typeset (the owner rejected handwriting as unprofessional).
// Serif italic in ink after a short crimson rule, typed on one letter per step on twos. Signature kept from the old
// grease-pencil scrawl; font is ignored, size is the old hand size (set ~.62 of it), rot is kept small.
function scrawl(x, y, text, t, t0, { size = 72, rot = -5, color = C.ink } = {}) {
  const k = P(T2(t), t0, Math.max(.3, text.length * .035));
  if (k <= 0) return '';
  const n = Math.ceil(text.length * k), fs = Math.round(size * .62);
  const rule = `<span style="display:inline-block;width:${Math.round(fs * .9)}px;height:2px;background:${C.crimson};vertical-align:middle;margin-right:${Math.round(fs * .35)}px;transform:scaleX(${clamp(k * 3).toFixed(3)});transform-origin:0 50%"></span>`;
  return box(x, y, null, null, `transform:rotate(${(rot * .25).toFixed(2)}deg);transform-origin:0 50%;white-space:nowrap;opacity:.94`,
    `${rule}<span style="${display(fs, color === C.crimson ? C.ink : color, 'font-style:italic;')}">${text.slice(0, n)}</span>`);
}

// ---------- numbers ----------
const money = v => '$' + Math.round(v).toLocaleString('en-US');
const count = (t, t0, d, a, b, fmt = money) => fmt(lerp(a, b, P(t, t0, d, ease.out)));

// ---------- layout primitives ----------
const box = (x, y, w, h, style = '', inner = '') =>
  `<div style="position:absolute;left:${x}px;top:${y}px;${w != null ? `width:${w}px;` : ''}${h ? `height:${h}px;` : ''}${style}">${inner}</div>`;
const center = (y, style = '', inner = '') =>
  `<div style="position:absolute;left:0;right:0;top:${y}px;display:flex;justify-content:center;${style}">${inner}</div>`;

// ---------- forged paperwork (research: 'Cinematic document aesthetics' #3-4) ----------
// one invented institution, three print processes on one sheet: a crisp printed form (spot-colour labels, hairlines),
// typed fill-ins (Courier Prime, seeded per-glyph wobble, ribbon ink), and stamp ink that was already on the paper.
const BANK = { name: 'VANE & HALLOWAY TRUST CO.', form: 'FORM VH-1026' };
const INK = '#1d1a17', FORM_INK = '#3E4C61';
// typed: advance matches the form's mono grid (24px * (.6 + .095em) = 16.7px/char), so ruled boxes still land
function typed(text, seed = 1, { size = 24, color = INK } = {}) {
  return [...String(text)].map((ch, i) => {
    const r1 = rand(seed * 7.1 + i * 1.37), r2 = rand(seed * 3.3 + i * 2.11);
    // on register (owner 12.07.26: no mistakes): only the ribbon's ink density varies, never the baseline
    return ch === ' ' ? ' ' : `<span style="display:inline-block;opacity:${(.86 + .14 * r2).toFixed(2)}">${ch}</span>`;
  }).join('').replace(/^/, `<span style="display:inline-block;line-height:1;font-family:'Typed';font-size:${size}px;letter-spacing:.095em;color:${color};text-transform:uppercase;white-space:pre">`) + '</span>';
}
// guilloché: a few hypotrochoids (a point on a circle rolling inside a circle), printed in a pale tint
function guilloche(size, seed = 1, color = 'rgba(62,76,97,.16)', n = 5) {
  let paths = '';
  for (let k = 0; k < n; k++) {
    const R = 50, r = 50 * (.3 + .07 * k + .02 * (seed % 3)), d = r * (1.1 + .08 * k);
    let dpath = '';
    for (let i = 0; i <= 720; i++) { const t = i / 720 * Math.PI * 2 * 7;
      const x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t), y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);
      dpath += `${i ? 'L' : 'M'}${(50 + x * .48).toFixed(2)},${(50 + y * .48).toFixed(2)}`; }
    paths += `<path d="${dpath}" fill="none" stroke="${color}" stroke-width=".35"/>`;
  }
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block">${paths}</svg>`;
}
// a rubber stamp already on the sheet (office blue-black ink, patchy, rotated): not an event, a fact of the paper
const paperStamp = (text, { right = 196, bottom = 14, rot = -6, color = '#161F30' } = {}) =>
  `<div style="position:absolute;right:${right}px;bottom:${bottom}px;transform:rotate(${rot}deg);mix-blend-mode:multiply;opacity:.6;filter:url(#ink)"><div style="border:3px solid ${color};padding:6px 12px 5px;font-family:'Plex Mono';font-weight:600;font-size:15px;letter-spacing:.2em;color:${color}">${text}</div></div>`;

const mono = (size, color, extra = '') =>
  `font-family:'Plex Mono';font-weight:500;font-size:${size}px;letter-spacing:.16em;color:${color};text-transform:uppercase;font-variant-numeric:tabular-nums;${extra}`;
// display face: Bodoni Moda (owner, 12.07.26; was Instrument Serif). Bodoni is wider, so sizes keep their old
// layouts at DISPLAY_K; use it big only (its hairlines thin out under IG compression at small sizes)
const DISPLAY_K = .8;
const display = (size, color, extra = '') =>
  `font-family:'Display';font-size:${(size * DISPLAY_K).toFixed(1)}px;line-height:.92;color:${color};letter-spacing:-.005em;font-variant-numeric:tabular-nums;${extra}`;

function stamp(text, color, size = 30) {
  return `<span style="display:inline-block;border:5px solid ${color};outline:2px solid ${color};outline-offset:4px;${mono(size, color, 'font-weight:600;')}padding:10px 20px;border-radius:4px;opacity:.92;mix-blend-mode:multiply">${text}</span>`;
}
function tag(text, bg, fg, size = 22) {
  return `<span style="display:inline-block;background:${bg};${mono(size, fg, 'font-weight:600;')}padding:9px 16px">${text}</span>`;
}
// paper slip / ledger card
function slip(inner, { w = 640, rule = C.ink, noir = false, pad = 34 } = {}) {
  return `<div data-doc="1" style="width:${w}px;box-sizing:border-box;background:${noir ? C.noir2 : `${RELIEF} 0 0/1080px 1920px,#FBF8F1`};background-blend-mode:${noir ? 'normal' : 'overlay'};border-top:5px solid ${rule};padding:${pad}px;box-shadow:0 1px 0 rgba(22,31,48,.08),0 22px 30px -18px rgba(22,31,48,.28)">${inner}</div>`;
}
function ledgerRow(label, value, { color = C.ink, valColor = color, size = 27, line = C.hair, extra = '' } = {}) {
  return `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:18px 0;border-bottom:2px dotted ${line};${mono(size, color)}${extra}"><span>${label}</span><span style="color:${valColor};position:relative">${value}</span></div>`;
}

// ---------- archival texture (the reel's barcodes, specimen frames, document heads) ----------
function barcode(w, h, seed = 1, color = C.ink) {
  let x = 0, bars = '';
  for (let i = 0; x < w; i++) { const bw = 1 + Math.floor(rand(seed + i * .7) * 4), gap = 1 + Math.floor(rand(seed + i * 1.3) * 3);
    if (x + bw > w) break; bars += `<rect x="${x}" y="0" width="${bw}" height="${h}" fill="${color}"/>`; x += bw + gap; }
  return `<svg width="${w}" height="${h}" style="display:block">${bars}</svg>`;
}
// corner brackets around a specimen + a mono label underneath
function specimen(x, y, w, h, label, t, t0, color = '#8F8A7E') {
  const k = P(t, t0, .4); if (k <= 0) return '';
  const L = 26, c = (cx, cy, dx, dy) => `<path d="M${cx + dx * L},${cy} L${cx},${cy} L${cx},${cy + dy * L}" fill="none" stroke="${color}" stroke-width="2"/>`;
  return box(x, y, w, h + 50, `opacity:${k}`, `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0;overflow:visible">${c(0, 0, 1, 1)}${c(w, 0, -1, 1)}${c(0, h, 1, -1)}${c(w, h, -1, -1)}</svg>
    <div style="position:absolute;left:0;right:0;top:${h + 18}px;text-align:center;${mono(15, color, 'font-weight:600;')}">${label}</div>`);
}
// document head: bold mono title, small sub-line, crimson rule
const docHead = (title, sub, rule = C.crimson) => `<div style="${mono(22, C.ink, 'font-weight:600;')}">${title}</div><div style="${mono(13, C.label)}margin-top:6px">${sub}</div><div style="height:3px;background:${rule};margin:14px 0 6px"></div>`;
// a word's time in another line (for scenes that continue a previous line's state)
function wordAt(TL, id, q, nth = 0) { const ln = TL.lines.find(l => l.id === id); const w = ln.words.filter(w => w.text.toLowerCase().includes(q.toLowerCase()))[nth]; return w ? w.start : -9; }

// ---------- annotations: crisp ruled marks, not hand-drawn (owner, Dec 2026: "I don't like the hand drawn pen stuff") ----------
// The old names stay (circleAt, strikeAt, arrowAt ...) so episodes keep working; the strokes are now clean vector rules:
// thin, straight or geometric, no wobble, no boil. circleAt draws a ruled box around the word.
function roughEllipse(cx, cy, rx, ry, seed = 3) {
  const pts = [];
  for (let i = 0; i <= 44; i++) {
    const a = -Math.PI * .62 + (i / 40) * Math.PI * 2.12;      // overshoots: hand-drawn loop
    const j = 1 + (rand(seed + i * .37) - .5) * .06 + i * .0012;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
}
let _mid = 0;
function pencilPath(t, t0, d, path, { color = C.crimson, width = 7, dur = .45, len = 3000, dash = false } = {}) {
  const k = P(T2(t), t0, dur, ease.inOut);
  if (k <= 0) return '';
  if (dash) {   // the reel's dashed connector: a dashed stroke revealed along its length by a solid mask
    const id = 'dm' + (++_mid);
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="${path}" fill="none" stroke="#fff" stroke-width="${width + 6}" stroke-linecap="butt" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - k)}"/></mask>
      <path d="${path}" mask="url(#${id})" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="butt" stroke-dasharray="10 8"/>`;
  }
  const sw = Math.min(4, Math.max(2.5, width * .45));
  return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - k)}"/>`;
}
// absolute-positioned SVG layer for annotations, boiling at 12 fps
function inkLayer(t, inner) {
  return `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none">${inner}</svg>`;
}
// a ruled box around the word, drawn on clockwise from the top-left corner
const circleAt = (t, t0, cx, cy, rx, ry, o = {}) => { const x0 = cx - rx * .98, x1 = cx + rx * .98, y0 = cy - ry * .78, y1 = cy + ry * .78;
  return pencilPath(t, t0, 0, `M${x0},${y0}H${x1}V${y1}H${x0}Z`, { dur: .35, ...o, len: 2 * (x1 - x0) + 2 * (y1 - y0) + 2 }); };
const strikeAt = (t, t0, x1, y, x2, o = {}) => pencilPath(t, t0, 0, `M${x1},${y}H${x2}`, { dur: .25, ...o });
const underlineAt = (t, t0, x1, y, x2, o = {}) => pencilPath(t, t0, 0, `M${x1},${y}H${x2}`, { dur: .3, ...o });
function arrowAt(t, t0, x1, y1, x2, y2, bend = -120, o = {}) {
  const mx = (x1 + x2) / 2 + bend * .3, my = (y1 + y2) / 2 + bend;
  const a = Math.atan2(y2 - my, x2 - mx), h = o.dash ? 20 : 26;
  const head = `M${x2 - h * Math.cos(a - .45)},${y2 - h * Math.sin(a - .45)}L${x2},${y2}L${x2 - h * Math.cos(a + .45)},${y2 - h * Math.sin(a + .45)}`;
  return pencilPath(t, t0, 0, `M${x1},${y1}Q${mx},${my} ${x2},${y2}`, { dur: .5, ...o }) +
    (t >= t0 + .45 ? pencilPath(t, t0 + .45, 0, head, { dur: .12, ...o, dash: false, width: o.dash ? 5 : (o.width || 7) }) : '');
}
const checkAt = (t, t0, x, y, o = {}) => pencilPath(t, t0, 0, `M${x},${y}L${x + 16},${y + 20}L${x + 50},${y - 26}`, { dur: .25, ...o });

// ---------- hero props (gouache illustrations) ----------
const PROPS = '../assets/props/';
const RELIEF = 'url(../assets/tex/paper_relief.png)';   // paper tooth, pre-rendered once (render cost ~0)
// prop with drop_settle, 12 fps boil and a flat tabletop shadow
function prop(name, t, { x, y, w, t0 = 0, seed = 1, shadow = true, noir = false, out = null, extra = '', foot = .97 }) {
  const t2 = T2(t);
  const off = dropOffset(t2, t0);
  if (off == null) return '';
  let op = clamp((t2 - t0) * 6);
  if (out != null) op *= 1 - P(t, out, .3);
  const h = clamp(Math.abs(off) / 260), sc = w / 400;            // lift 0..1; shadow sizes scale with the prop
  // AO pool: a faint multiply ellipse where the object meets the desk (shrinks and fades as it lifts)
  const sh = shadow ? `<div style="position:absolute;left:${w * .14}px;right:${w * .14}px;top:${w * foot - w * .03}px;height:${w * .06}px;border-radius:50%;background:${noir ? 'rgba(4,10,22,.55)' : 'rgba(70,44,22,.22)'};mix-blend-mode:multiply;filter:blur(${(4 + 10 * h) * sc}px);opacity:${(1 - .7 * h).toFixed(3)};transform:scale(${(1 - .25 * h).toFixed(3)})"></div>` : '';
  // two drop-shadows that follow the cut-out's own alpha: a tight contact one and a soft cast one along the light;
  // warm umber on cream, navy in noir, never black
  const tint = noir ? '10,18,32' : '72,46,24';
  const cast = (11 + 22 * h) * sc, blur = (9 + 28 * h) * sc, a = .36 - .18 * h;
  const rim = `drop-shadow(${(-1.1 * Math.max(sc, .8)).toFixed(2)}px ${(-1.1 * Math.max(sc, .8)).toFixed(2)}px .4px ${noir ? 'rgba(242,197,107,.35)' : 'rgba(255,250,238,.85)'}) `;
  const shf = rim + (shadow ? `drop-shadow(${(LIGHT.x * 2 * sc).toFixed(1)}px ${(2 * sc).toFixed(1)}px ${(2 * sc).toFixed(1)}px rgba(${tint},${(.28 * (1 - h)).toFixed(3)})) drop-shadow(${(LIGHT.x * cast).toFixed(1)}px ${(LIGHT.y * cast).toFixed(1)}px ${blur.toFixed(1)}px rgba(${tint},${a.toFixed(3)}))` : '');
  return box(x, y, w, null, `opacity:${op};${extra}`,
    `${sh}<img src="${PROPS}${name}.png" style="display:block;width:${w}px;transform-origin:50% 90%;transform:translateY(${off}px) ${turn(t2, 1)} rotateX(${(-off / 260 * 16 * MOTION.tilt).toFixed(2)}deg);filter:saturate(1.38) contrast(1.05) ${shf}">`);
}

// x-ray cutaway: a coral laser slices across the prop; behind the cut the prop
// becomes a Prussian-slate blueprint with gold linework and an inner mechanism.
// `inner` is SVG drawn in the prop's own 0..1000 coordinate box.
function xray(name, t, { x, y, w, t0, d = 1.1, seed = 1, inner = '' }) {
  const k = P(t, t0, d, ease.inOut);
  if (k <= 0) return '';
  const slant = 9;                                        // % horizontal lean of the cut
  const p = lerp(-slant, 100 + slant, k);
  const clip = `polygon(0 0,${p + slant}% 0,${p - slant}% 100%,0 100%)`;
  const img = `${PROPS}${name}.png`;
  const mask = `-webkit-mask-image:url(${img});-webkit-mask-size:100% 100%;mask-image:url(${img});mask-size:100% 100%;`;
  const blueprint = `<div style="position:absolute;inset:0;${mask}background:${C.noir2};
      background-image:linear-gradient(rgba(242,197,107,.13) 2px,transparent 2px),linear-gradient(90deg,rgba(242,197,107,.13) 2px,transparent 2px);background-size:${w / 12}px ${w / 12}px"></div>
    <img src="${img}" style="position:absolute;inset:0;width:100%;filter:grayscale(1) contrast(1.8) brightness(1.1);mix-blend-mode:screen;opacity:.13;${mask}">
    <img src="${img}" style="position:absolute;inset:0;width:100%;filter:url(#goldEdge)">
    <svg viewBox="0 0 1000 1000" style="position:absolute;inset:0;width:100%;height:100%;${mask}">${inner}</svg>`;
  const sx = w * (p + slant) / 100, ex = w * (p - slant) / 100;
  const laser = k < 1 ? `<svg width="${w}" height="${w}" style="position:absolute;left:0;top:0;overflow:visible">
      <line x1="${sx + w * .02}" y1="${-w * .08}" x2="${ex - w * .02}" y2="${w * 1.08}" stroke="${C.coral}" stroke-width="18" opacity=".35" filter="url(#glow)"/>
      <line x1="${sx + w * .02}" y1="${-w * .08}" x2="${ex - w * .02}" y2="${w * 1.08}" stroke="#FFD9D2" stroke-width="3.5"/></svg>` : '';
  return box(x, y, w, w, '',
    `<div style="position:absolute;inset:0;clip-path:${clip}">${blueprint}</div>${laser}`);
}
// blueprint mechanism kit for x-ray interiors (0..1000 box)
function gear(cx, cy, r, teeth, rot, color = C.gold, sw = 5) {
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a = rot + (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r * 1.16;
    const a2 = rot + ((i + 1) / (teeth * 2)) * Math.PI * 2;
    d += `${i ? 'L' : 'M'}${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}L${cx + Math.cos(a2) * rr},${cy + Math.sin(a2) * rr}`;
  }
  return `<path d="${d}Z" fill="none" stroke="${color}" stroke-width="${sw}"/><circle cx="${cx}" cy="${cy}" r="${r * .3}" fill="none" stroke="${color}" stroke-width="${sw}"/><line x1="${cx - r * .3}" y1="${cy}" x2="${cx + r * .3}" y2="${cy}" stroke="${color}" stroke-width="${sw * .6}"/>`;
}

// ---------- world: backgrounds ----------
// the paper itself boils, mildly: the grid wobbles and the grain jumps 8x a second, hand-made and alive.
// The props never boil; only the ground under them breathes.
function paperWorld(t = 0, dressed = true, act = 0) {
  const k = Math.floor(t * 8), gx = Math.round(rand(k * 1.7) * 300), gy = Math.round(rand(k * 3.3) * 300);
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%, #F3F1E8 0%, #ECE9E0 45%, #DCD8CE 100%)"></div>
    <div style="position:absolute;inset:-20px;filter:url(#boil${k % 4});background-image:linear-gradient(rgba(22,31,48,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(22,31,48,.04) 1px,transparent 1px);background-size:54px 54px"></div>
    <div class="grain" style="opacity:.2;mix-blend-mode:multiply;background-position:${gx}px ${gy}px"></div>
    <div style="position:absolute;inset:0;background:${RELIEF};mix-blend-mode:overlay;opacity:.55"></div>
    ${dressed ? deskDressing(act) : ''}` + crosses('#CFC6B3');
}
// the artist's desk under the evidence: a coffee ring or two, stray ink flecks, and a still life
// (pen, ink, a dried rose) in the dead space below the captions. Static: it is the desk, not the shot.
const DESK_SETS = [   // [ring x, y, r, rot] + [still life x, y, w, rot, mirror]
  { ring: [170, 1680, 82, -8], life: [620, 1580, 400, -6, 1] },
  { ring: [905, 1700, 70, 24], life: [40, 1600, 380, 5, -1] },
  { ring: [540, 1745, 64, -30], life: [690, 1640, 330, -14, 1] },
  { ring: [210, 1720, 76, 12], life: [560, 1605, 420, 3, 1] }];
// with the mascot on the desk (lower right) the still life and the ring keep to the left half
const DESK_SETS_M = [
  { ring: [470, 1760, 62, -8], life: [20, 1610, 360, -6, 1] },
  { ring: [430, 1790, 58, 24], life: [30, 1630, 340, 5, -1] },
  { ring: [500, 1750, 60, -30], life: [10, 1640, 330, -14, 1] },
  { ring: [450, 1770, 64, 12], life: [25, 1615, 370, 3, 1] }];
function deskDressing(act = 0) {
  const SETS = (window.EP && EP.mascot) ? DESK_SETS_M : DESK_SETS;
  const D = SETS[act % SETS.length], [lx, ly, lw, lr, lm] = D.life;
  const ring = (x, y, r, rot, a) => { const R = r + 14, S = 2 * R;
    return `<svg style="position:absolute;left:${x - R}px;top:${y - R}px;overflow:visible;transform:rotate(${rot}deg)" width="${S}" height="${S}">
      <defs><filter id="cof" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".7"/></filter>
        <radialGradient id="cofw"><stop offset="0" stop-color="rgb(160,110,60)" stop-opacity="${a * .18}"/><stop offset=".86" stop-color="rgb(150,98,50)" stop-opacity="${a * .34}"/><stop offset="1" stop-color="rgb(110,64,26)" stop-opacity="${a * .9}"/></radialGradient></defs>
      <g filter="url(#cof)">
        <circle cx="${R}" cy="${R}" r="${r}" fill="url(#cofw)"/>
        <circle cx="${R}" cy="${R}" r="${r}" fill="none" stroke="rgb(98,56,22)" stroke-opacity="${a * 1.3}" stroke-width="3.2" stroke-dasharray="${r * 5.2} ${r * .25} ${r * .6} ${r * .2}"/>
        <path d="M${R + r * .55},${R - r * .78} A${r * 1.02},${r * 1.02} 0 0 1 ${R + r * 1.04},${R + r * .35}" transform="translate(${r * .16},${-r * .1})" fill="none" stroke="rgb(98,56,22)" stroke-opacity="${a * .75}" stroke-width="2.4"/>
        <ellipse cx="${R - r * .62}" cy="${R + r * .86}" rx="7" ry="10" fill="rgb(110,64,26)" fill-opacity="${a * .55}"/></g></svg>`; };
  const flecks = [[618, 1675, 4], [606, 1692, 2], [630, 1700, 1.5]].map(([x, y, r]) =>
    `<div style="position:absolute;left:${x}px;top:${y}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:rgba(22,24,34,.55)"></div>`).join('');
  return `<div style="position:absolute;inset:0;filter:blur(2.2px)">${ring(D.ring[0], D.ring[1], D.ring[2], D.ring[3], .42)}</div>${act % 4 === 0 ? flecks : ''}
    <img src="${PROPS}desk.png" style="position:absolute;left:${lx}px;top:${ly}px;width:${lw}px;opacity:.85;filter:brightness(.92) saturate(1.2) blur(3px);transform:rotate(${lr}deg) scaleX(${lm})">`;
}
function noirWorld() {
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%, ${C.noir2} 0%, ${C.noir} 70%)"></div>
    <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(120,150,200,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(120,150,200,.07) 1px,transparent 1px),linear-gradient(rgba(120,150,200,.10) 2px,transparent 2px),linear-gradient(90deg,rgba(120,150,200,.10) 2px,transparent 2px);background-size:45px 45px,45px 45px,270px 270px,270px 270px;background-position:0 0,0 0,-1px -1px,-1px -1px"></div>
    <div class="grain" style="opacity:.10;mix-blend-mode:screen"></div>` + crosses('#4D5D80');
}
// PREMIUM (owner 12.07.26: v9 is a 7, aim for 10): one key light per shot, from up-left, and a room that falls away.
// k = { x, y, r } (the pool's centre and radius in % of the frame). Replaces sunlight/haze/floor on a 'shot' line.
const SHADE = '#2F5947';   // the default shade colour: a banker's-lamp green, deep and muted
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
function keyLight(t, noir, k = {}) {
  const x = k.x ?? 38, y = k.y ?? 34, r = k.r ?? 62, br = 1 + .02 * Math.sin(t * .4);
  if (!noir) {
    // COLOUR (owner 12.13.26: "lacks a little on color"): a warm amber lamp pool, and the room falling off into the
    // episode's shade colour (EP.shade, default banker's-lamp green) instead of brown-grey. The pool keeps the
    // documents and captions on cream; the colour lives in the light and the edges, never in the type.
    const sh = hexRgb((window.EP && EP.shade) || SHADE);
    return `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;background:linear-gradient(128deg, rgba(255,214,150,.36) 0%, rgba(255,214,150,.10) 34%, rgba(255,214,150,0) 52%)"></div>` +
      `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;background:radial-gradient(ellipse ${r * 1.05}% ${r * .75}% at ${x}% ${y}%, rgba(255,212,150,.42) 0%, rgba(255,212,150,.26) 45%, rgba(255,212,150,0) 80%)"></div>` +
      `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;background:radial-gradient(ellipse ${r}% ${r * .72}% at ${x}% ${y}%, rgba(${sh},0) 42%, rgba(${sh},.34) 76%, rgba(${sh},.66) 100%)"></div>`;
  }
  return `<div style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(ellipse ${(r * .8 * br).toFixed(1)}% ${(r * .5 * br).toFixed(1)}% at ${x}% ${y}%, rgba(255,206,150,.16), rgba(255,190,120,.05) 55%, rgba(0,0,0,0) 80%)"></div>` +
    `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse ${r}% ${r * .62}% at ${x}% ${y}%, rgba(3,4,8,0) 30%, rgba(3,4,8,.55) 70%, rgba(3,4,8,.9) 100%)"></div>`;
}
// the bohemian still life (pen, ink, dried rose, keys) as a set piece beside the narrator: owner 12.07.26, it belongs
// with the bust's close-ups and the last page, not as a border on every frame. b = { x, y, w, rot, mirror, blur }
function stillLife(b, noir = false) {
  const { x, y, w, rot = -4, mirror = 1, blur = 0 } = b;
  return `<img src="${PROPS}desk.png" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg) scaleX(${mirror});filter:${noir ? 'brightness(.5) saturate(.55) contrast(1.1)' : 'brightness(.94) saturate(1.1)'}${blur ? ` blur(${blur}px)` : ''} drop-shadow(10px 16px 14px rgba(${noir ? '0,0,0,.5' : '72,46,24,.22'}))">`;
}
// LIFE_CLOSE retired 12.07.26 (owner): the still life lives at the frame edges and on the last page, not beside the bust
const LIFE_END = { x: 30, y: 1195, w: 300, rot: -4 };    // in front of the cabinet card's foot, inside IG's safe box (bottom 545 px is covered by IG's caption)
// the noir room without the blueprint grid (the grid read as an interface): warm-black, grain only
function noirRoom() {
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 40% 38%, #1A1F2B 0%, #0C0F16 55%, #06080C 100%)"></div>
    <div class="grain" style="opacity:.14;mix-blend-mode:screen"></div>`;
}
function crosses(color) {
  const pts = [[72, 236], [1008, 236], [72, 1452], [1008, 1452]];
  return pts.map(([x, y]) => `<div style="position:absolute;left:${x - 10}px;top:${y - 1}px;width:20px;height:1.5px;background:${color}"></div><div style="position:absolute;left:${x - 1}px;top:${y - 10}px;width:1.5px;height:20px;background:${color}"></div>`).join('');
}

// ---------- chrome: eyebrow + caption ----------
// header: "EXHIBIT A // CHAPTER" + chapter tabs (the folio was dropped by the owner, Dec 2026)
function eyebrow(ep, prog, act, noir, actProg = 0, t = 99) {
  const ink = noir ? '#D9D4C7' : C.ink, dim = noir ? '#6C7898' : '#A29E95', acc = noir ? C.gold : C.crimson;
  const acts = ep.acts, ch = acts[act], n = acts.length;
  const top = `<div style="display:flex;justify-content:space-between;${mono(19, ink, 'font-weight:600;')}"><span><span style="color:${noir ? C.gold : ink}">EXHIBIT ${'ABCD'[act]}</span> // ${ch.name}</span></div>`;
  const tabs = acts.map((e, i) => {
    const fill = i < act ? 1 : i === act ? actProg : 0;
    return `<div style="flex:1;margin-right:${i < n - 1 ? 14 : 0}px"><div style="${mono(15, i === act ? acc : i < act ? ink : dim, 'font-weight:600;')}margin-bottom:8px">${e.tab}</div><div style="height:3px;background:${noir ? '#33415F' : '#D5D0C4'}"><div style="height:3px;width:${fill * 100}%;background:${i < act ? ink : acc}"></div></div></div>`;
  }).join('');
  return box(63, 282, 954, null, '', top + `<div style="display:flex;margin-top:22px">${tabs}</div>`);
}
// a hanging card tag on a string (the reel's "FILE #98" device)
function hangTag(x, y, len, title, sub, t, t0, { w = 260, bg = C.noir, fg = C.cream, acc = C.gold, swing = 1 } = {}) {
  const k = P(t, t0, .5, ease.out); if (k <= 0) return '';
  const u = t - t0, rot = swing * 7 * Math.exp(-2.2 * u) * Math.cos(5.5 * u);          // settles on a damped swing
  return box(x - w / 2, y, w, null, `transform-origin:50% 0;transform:rotate(${rot.toFixed(2)}deg);opacity:${k}`,
    `<div style="margin:0 auto;width:3px;height:${len}px;background:#8C6A24"></div>
     <div style="position:relative;background:${bg};padding:30px 18px 18px;clip-path:polygon(14% 0,86% 0,100% 18%,100% 100%,0 100%,0 18%);text-align:center;box-shadow:inset 0 0 0 2px rgba(255,255,255,.12)">
       <div style="position:absolute;left:50%;top:9px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#D9C9A0;box-shadow:inset 0 0 0 3px #8C6A24"></div>
       <div style="border:2px dashed rgba(242,197,107,.55);padding:12px 6px 10px"><div style="${mono(34, fg, 'font-weight:600;')}">${title}</div><div style="${mono(14, acc, 'font-weight:600;')}margin-top:6px">${sub}</div></div></div>`);
}
const CAPTION_Y = 1262;   // the reference's caption line (~67%), above Instagram's caption/handle overlay
const STAGE_SCALE = 1.05, STAGE_ORIGIN = '14%';   // scenes sit larger, filling the frame down to the captions            // ~63% (the reel sits at ~67%; a touch higher clears Instagram's overlay)
function capWord(w, t, noir, until = 1e9, kinetic = true) {
  const wipe = w.hl ? P(t, w.start - .06, .16, ease.out) : 0, off = w.hl ? P(t, until - .05, .1) : 0;
  const ink = (typeof EP !== 'undefined' && EP.caption_style === 'ink');
  const brush = (typeof EP !== 'undefined' && EP.caption_style === 'brush');
  // 'ink' (proposal, owner 12.07.26): no box; the key word turns to Bodoni italic in crimson (gold in noir) and a thin
  // ink rule draws in under it as it is spoken. 'box' (approved): the crimson box wipes across the word.
  // 'brush' (proposal): a gouache swipe instead of a hard box: painted, dry-brushed edges, same wipe timing
  const bcol = noir ? C.gold : C.crimson, seed = (w.text.length * 7 + Math.round(w.start * 10)) % 4;
  const e = kinetic ? P(t, w.start - .08, .2, ease.out) : 1;
  const blur = (1 - e) * 3, blurCss = blur > .02 ? `filter:blur(${blur.toFixed(2)}px);` : '';
  const baseCol = noir ? C.cream : C.ink, litCol = noir ? C.noir : C.cream;
  if (!w.hl || brush || ink) {
    const pill = !w.hl ? '' : brush
      ? `<span style="position:absolute;left:-4px;right:-2px;top:2px;bottom:-4px;transform:scaleX(${wipe.toFixed(3)}) rotate(-1.2deg);transform-origin:0 50%;opacity:${(1 - off).toFixed(3)}"><svg width="100%" height="100%" viewBox="0 0 200 60" preserveAspectRatio="none" style="display:block;overflow:visible"><defs><filter id="gw${seed}" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9 .06" numOctaves="2" seed="${seed + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5 .03" numOctaves="2" seed="${seed + 9}" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.6" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></defs><path d="M4,14 C40,6 120,8 196,12 L198,48 C130,54 60,52 2,50 Z" fill="${bcol}" filter="url(#gw${seed})"/></svg></span>`
      : `<span style="position:absolute;left:14px;right:14px;bottom:4px;height:4px;border-radius:2px;background:${bcol};transform:scaleX(${wipe.toFixed(3)});transform-origin:0 50%;opacity:${(1 - off).toFixed(3)}"></span>`;
    const lit = wipe > .5 && off < .5;
    const col = brush ? (lit ? litCol : baseCol) : ink ? (lit ? bcol : baseCol) : baseCol;
    const face = ink && w.hl && lit ? "font-family:'Display';font-style:italic;font-weight:400;font-size:1.14em;letter-spacing:0;" : '';
    return `<span style="position:relative;display:inline-block;padding:0 12px;opacity:${e.toFixed(3)};transform:translateY(${((1 - e) * 16).toFixed(1)}px);${blurCss}"><span style="position:relative;z-index:1;color:${col};${face}">${w.text}</span>${pill}</span>`;
  }
  // Synchronized clip-path wipe keeps the highlight pill and lit text locked to the same edge so trailing letters never turn cream outside the box
  const clip = wipe >= .999 ? '' : `clip-path:inset(-12px ${((1 - wipe) * 100).toFixed(2)}% -12px -12px);`;
  const overlay = wipe > .001 && off < .999
    ? `<span style="position:absolute;inset:0;pointer-events:none;z-index:2;opacity:${(1 - off).toFixed(3)};${clip}"><span style="position:absolute;left:2px;right:2px;top:6px;bottom:0;border-radius:2px;background:${bcol};box-shadow:0 3px 0 rgba(0,0,0,.15)"></span><span style="position:relative;z-index:1;display:block;padding:0 12px;color:${litCol}">${w.text}</span></span>`
    : '';
  return `<span style="position:relative;display:inline-block;padding:0 12px;opacity:${e.toFixed(3)};transform:translateY(${((1 - e) * 16).toFixed(1)}px);${blurCss}"><span style="position:relative;z-index:1;color:${baseCol}">${w.text}</span>${overlay}</span>`;
}
// full: show the whole line at once (the hook on frame 0), highlight still lands on its word
function caption(tl, t, noir, full = false, solo = null) {
  const style = size => `font-family:'Caption';font-weight:700;font-size:${(size * .92).toFixed(1)}px;line-height:1.25;text-align:center;max-width:960px;letter-spacing:-.005em`;
  if (full) {
    const ln = tl.lines.find(l => t >= (l === tl.lines[0] ? 0 : l.start) && t < l.next) || tl.lines[0];
    return center(CAPTION_Y, '', `<div style="${style(68)}">${ln.chunks.flatMap(c => c.words).map(w => capWord(w, t, noir, 1e9, false)).join('')}</div>`);
  }
  let chunk = null;
  for (const ln of tl.lines) for (const c of ln.chunks) if (t >= c.start - .03 && t < c.end) chunk = c;
  if (!chunk) return '';
  const ws = solo == null ? chunk.words : chunk.words.filter(w => w.start >= solo - .06);   // the solo spot: only his word
  if (!ws.length) return '';
  return center(CAPTION_Y, `opacity:${P(t, chunk.start - .03, .12)};`, `<div style="${style(62)}">${ws.map((w, i) => capWord(w, t, noir, (ws.slice(i + 1).find(v => v.hl) || {}).start)).join('')}</div>`);
}

// shared SVG defs: boil displacement (4 seeds), laser glow, gold edge for x-ray
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
  ${[0, 1, 2, 3].map(i => `<filter id="boil${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${i * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>`).join('')}
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4.2 3.3" result="m"/><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="9" result="p"/><feColorMatrix in="p" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.1" result="q"/><feComposite in="m" in2="q" operator="arithmetic" k1="1" result="mq"/><feComposite in="SourceGraphic" in2="mq" operator="in"/><feDisplacementMap scale="3"/></filter>
  <filter id="ash" x="-5%" y="-25%" width="110%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="17" result="f"/><feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.6 0 0 0 3.05" result="holes"/><feComposite in="d" in2="holes" operator="in" result="cut"/><feColorMatrix in="f" type="matrix" values=".62 0 0 0 .07  .58 0 0 0 .07  .54 0 0 0 .07  0 0 0 0 1" result="speck"/><feComposite in="speck" in2="cut" operator="in"/></filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="goldEdge"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feComposite in="d" in2="SourceAlpha" operator="out" result="e"/><feFlood flood-color="${C.gold}"/><feComposite in2="e" operator="in"/></filter>
</defs></svg>`;

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .18  0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
(function () {
  const st = document.createElement('style');
  st.textContent = `.grain{position:absolute;inset:0;background-image:${GRAIN}}`;
  document.head.appendChild(st);
})();
