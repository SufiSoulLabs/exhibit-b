// mock: our opening in the reel's own composition
window.SCENES = { 1: { render: (t, c) =>
    center(400, rise(t, 0, { d: .4 }), `<div style="${display(200, C.ink)}">LINE 14</div>`) +
    center(590, slam(t, .5, -2), tag('THE COSTLIEST LINE', C.crimson, '#fff', 24)) +
    hangTag(330, 636, 120, '401(K)', 'MATCH · PAY STUB', t, .7) +
    prop('envelope', t, { x: 520, y: 690, w: 470, t0: .9, seed: 1, foot: .93 }),
  cues: () => [] }, ...Object.fromEntries([2,3,4,5,6,7,8].map(i => [i, { render: () => '', cues: () => [] }])) };
