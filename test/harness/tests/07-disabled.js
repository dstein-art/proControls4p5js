// 7. disabled: keeps value, dims, no input, no events; panel disables children.
async function test(t) {
  const s = new AnalogSlider({ x: 40, y: 40, value: 0.5, disabled: true });
  let ev = 0;
  s.on('change', () => ev++); s.on('press', () => ev++); s.on('release', () => ev++);
  const [x, y] = t.center(s);
  await t.drag(x, y, x, y - 60);
  t.eq(s.value, 0.5, 'disabled slider keeps value when dragged');
  t.eq(ev, 0, 'disabled slider fires nothing');
  s.value = 0.8;
  t.eq(s.value, 0.8, 'code can set a disabled control');
  s.disabled = false;
  await t.drag(x, y, x, y - 60);
  t.ok(s.value !== 0.8 && ev > 0, 'enabled again: moves and fires');

  const p = new Panel({ x: 200, y: 20, width: 300, height: 250, label: 'P' });
  const a = p.add(new Dial({ name: 'a', x: 10, y: 10 }));
  const b = p.add(new Dial({ name: 'b', x: 120, y: 10, disabled: true }));
  p.disabled = true;
  t.ok(a._isDisabled() && b._isDisabled(), 'panel disables children');
  t.ok(a.disabled === false && b.disabled === true, 'children keep own setting');
  let pe = 0; p.on('change', () => pe++); a.on('change', () => pe++);
  const [ax, ay] = t.center(a);
  await t.drag(ax, ay, ax, ay - 50);
  t.eq(pe, 0, 'child of disabled panel fires nothing');
  p.disabled = false;
  t.ok(!a._isDisabled() && b._isDisabled(), 'turning panel back on restores own settings');
  await t.drag(ax, ay, ax, ay - 50);
  t.ok(pe > 0, 'child fires after panel enabled');

  const ib = new IconButton({ x: 40, y: 300, disabled: true });
  let ip = 0; ib.on('press', () => ip++);
  const [bx, by] = t.center(ib);
  await t.click(bx, by);
  t.eq(ip, 0, 'disabled button ignores clicks');
  const inp = new InputDialog({ x: 300, y: 280 });
  inp.disabled = true;
  inp._focus();
  await t.key('a');
  t.eq(inp.value, '', 'disabled InputDialog ignores typing');
}
