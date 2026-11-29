// 3. panel.values is readable and writable; writing fires no change events.
async function test(t) {
  const p = new Panel({ x: 10, y: 10, width: 400, height: 250 });
  p.add(new AnalogSlider({ name: 'freq', min: 20, max: 2000, value: 100 }));
  p.add(new Dial({ name: 'res', value: 0.2 }));
  p.add(new Switch({ name: 'mode', states: ['lp', 'hp'] }));
  p.add(new MultiSlider({ name: 'eq', sliders: { 'Lo': 0, 'Hi': 0 } }));
  p.add(new Bevel({ y: 50 }));
  let fired = 0;
  p.on('change', () => fired++);
  for (const c of p._children) c.on('change', () => fired++);
  const v = p.values;
  t.eq(Object.keys(v), ['freq', 'res', 'mode', 'eq'], 'values keys (displays left out)');
  t.eq(v.freq, 100, 'freq value');
  t.eq(v.mode, 'lp', 'switch value is label');
  p.values = { freq: 440 };
  t.eq(p.values.freq, 440, 'freq written');
  t.eq(p.values.res, 0.2, 'res untouched');
  p.values = { mode: 'hp', eq: { lo: 0.9 } };
  t.eq(p.values.mode, 'hp', 'switch written by label');
  t.eq(p.eq.lo.value, 0.9, 'nested values written');
  t.eq(fired, 0, 'no change events');
  t.clearWarnings();
  p.values = { nope: 1 };
  t.ok(t.warned(/nope/), 'unknown name warns');
  const ms = new MultiSlider({ x: 420, y: 10, sliders: { 'X': 0, 'Y': 0 } });
  ms.values = { x: 0.3 };
  t.eq(ms.values.x, 0.3, 'MultiSlider values still writable');
}
