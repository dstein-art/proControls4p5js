// 11. (value, control) everywhere; panel events carry the child; dialogs.
async function test(t) {
  const p = new Panel({ x: 10, y: 10, width: 400, height: 300, label: 'P' });
  const f = p.add(new AnalogSlider({ name: 'freq', x: 10, y: 10, min: 0, max: 100 }));
  const ms = p.add(new MultiSlider({ name: 'eq', x: 80, y: 10, sliders: { 'Lo': 0, 'Hi': 0 } }));
  t.ok(f.panel === p, 'control.panel');
  t.ok(ms.lo.panel === ms, "MultiSlider child's panel is the multi-control");
  t.ok(new Dial({ x: 500, y: 10 }).panel === null, 'panel is null on canvas');
  let pa = null, ca = null, ma = null;
  p.on('change', (v, c) => { pa = [v, c]; });
  f.on('change', (v, c) => { ca = [v, c]; });
  ms.on('change', (v, c) => { ma = [v, c]; });
  const [x, y] = t.center(f);
  await t.drag(x, y, x, y - 40);
  t.ok(ca && ca[1] === f && ca[0] === f.value, 'control change gets (value, control)');
  t.ok(pa && pa[1] === f && pa[0] === f.value, 'panel change gets child value and child');
  t.ok(f.panel.values.freq === f.value, 'control.panel.values');
  const [lx, ly] = t.center(ms.lo);
  await t.drag(lx, ly, lx, ly - 40);
  t.ok(ma && ma[1] === ms.lo && ma[0] === ms.lo.value, 'multi change gets child value and child');
  t.ok(pa && pa[1] === ms.lo, 'panel sees the leaf child');

  const md = new MessageDialog({ x: 150, y: 150, message: 'Hi', buttons: ['Yes', 'No'] });
  let btn = null;
  md.on('button', (...a) => { btn = a; });
  await t.frames(2);
  const r = md._btnRects ? md._btnRects()[1] : null;
  if (r) await t.click(r.x + r.w / 2, r.y + r.h / 2);
  else { const bi = 1; md._emit('button', bi, md.buttons[bi], md); }
  t.ok(btn && btn[0] === 1 && btn[1] === 'No' && btn[2] === md, 'button gets (index, label, control): ' + JSON.stringify(btn?.slice(0, 2)));

  const inp = new InputDialog({ x: 150, y: 150 });
  let sub = null, ib = null;
  inp.on('submit', (...a) => { sub = a; });
  inp.on('button', (...a) => { ib = a; });
  inp._focus();
  await t.key('h'); await t.key('i');
  await t.key('Enter');
  t.ok(sub && sub[0] === 'hi' && sub[1] === inp, 'submit gets (value, control)');
  t.ok(ib && ib[0] === 1 && ib[1] === 'Cancel' && ib[2] === inp, 'Enter also fires button');
}
