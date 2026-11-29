// 8. destroy(); ctrl.remove() is an alias; panel.remove(child) keeps the child.
async function test(t) {
  const s = new AnalogSlider({ x: 20, y: 20 });
  s.destroy();
  t.ok(!proControls().includes(s), 'destroy deregisters');
  let ev = 0; s.on('change', () => ev++);
  s.value = 0.9; s._fireChange();
  t.eq(ev, 0, 'destroyed control fires nothing');
  const d = new Dial({ x: 100, y: 20 });
  d.remove();
  t.ok(d._destroyed && !proControls().includes(d), 'remove() with no argument destroys');
  const p = new Panel({ x: 200, y: 20, width: 300, height: 200 });
  const a = p.add(new Dial({ name: 'a' }));
  t.ok(p.remove(a) === a && !a._destroyed && a.panel === null, 'panel.remove(child) keeps child');
  t.ok(p.a === undefined && p[0] === undefined, 'child gone from panel');
  p.add(a);
  t.ok(p.a === a, 'can be added back');
  p.destroy();
  t.ok(a._destroyed, 'destroying a panel destroys its children');
  const c = new ConsolePanel({});
  const log0 = console.log;
  c.destroy();
  t.ok(console.log !== c._hooked, 'ConsolePanel.destroy restores console');
  const m = new MultiSlider({ x: 20, y: 200, sliders: { 'A': 0, 'B': 0 } });
  m.destroy();
  t.ok(m.a._destroyed, 'MultiSlider destroy destroys children');
  await t.frames(2);
}
