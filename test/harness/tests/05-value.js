// 5. Every control has value get/set; RangeSlider uses { low, high } everywhere.
async function test(t) {
  const r = new RangeSlider({ x: 20, y: 20, min: 0, max: 100, valueLow: 20, valueHigh: 80 });
  t.eq(r.value, { low: 20, high: 80 }, 'RangeSlider value shape');
  r.value = { low: 10, high: 90 };
  t.eq([r.valueLow, r.valueHigh], [10, 90], 'RangeSlider value setter');
  let got = null;
  r.on('change', v => { got = v; });
  const [cx, cy] = t.center(r);
  const b = r._bounds();
  await t.drag(cx, b.y + b.h * 0.85, cx, b.y + b.h * 0.6);
  await t.drag(b.x + b.w * 0.85, cy, b.x + b.w * 0.6, cy);
  t.eq(got && Object.keys(got), ['low', 'high'], 'callback gets { low, high }');
  t.clearWarnings();
  t.eq(got.lo, got.low, 'old .lo still reads');
  t.ok(t.warned(/value\.lo is now value\.low/), 'old .lo warns');
  t.clearWarnings();
  const r2 = new RangeSlider({ x: 520, y: 200 });
  r2.value = r.value;
  t.ok(!t.warned(/RangeSlider/), 'copying a value does not warn');

  const cases = [
    [new AnalogSlider({ x: 200, y: 20 }), 0.25],
    [new Dial({ x: 260, y: 20 }), 0.75],
    [new Switch({ x: 340, y: 20, states: ['a', 'b', 'c'] }), 'c'],
    [new Selector({ x: 200, y: 200, options: ['x', 'y'] }), 'y'],
    [new XYPad({ x: 400, y: 200 }), { x: 0.2, y: 0.8 }],
    [new TagSelector({ x: 20, y: 300, options: ['a', 'b', 'c'] }), ['b']],
    [new IconButton({ x: 500, y: 20, toggle: true }), true],
    [new InputDialog({ x: 20, y: 150 }), 'hello'],
  ];
  for (const [c, v] of cases) {
    c.value = v;
    t.eq(c.value, v, c.constructor.name + '.value round-trips');
  }
  const ss = new SliderSelector({ x: 400, y: 20, options: ['lo', 'mid', 'hi'] });
  ss.value = 2;
  t.eq(ss.value, 'hi', 'SliderSelector value set by index');
}
