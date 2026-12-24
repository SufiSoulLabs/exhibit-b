// Every time comes from a spoken word (K.at), so a new voice take moves the pictures with it.
const turn = K.line(2).start + .1;
K.scene(0, turn, root => {
  K.el(root, { src: 'assets/ground1.png' });
  const word = K.seq(root, [...Array(10)].map((_, i) => `assets/hello_0${i}.png`), { x: 120, y: 560, w: 720, read: true });
  const t0 = K.at(1, 'stitched');
  return t => { word(.1 + .9 * K.lin(K.twos(t), t0 - .5, t0 + .5)); K.camera(root, 1 + .02 * K.lin(t, 0, turn), 480, 680); };
}, { leave: { how: 'tear', d: .65 } });

K.scene(turn, TL.duration, root => {
  K.el(root, { src: 'assets/ground2.png' });
  const sheet = K.el(root, { src: 'assets/sheet.png', x: 110, y: 420, rot: -2 }), disc = K.el(root, { src: 'assets/disc.png', x: 300, y: 500, rot: 3 });
  return t => { K.drop(sheet, t, K.at(2, 'paper')); K.drop(disc, t, K.at(2, 'under')); };
});
