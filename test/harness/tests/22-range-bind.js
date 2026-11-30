// RangeSlider bind() uses low and high, matching .value.
async function test(t) {
  const data = { low: 10, high: 80 };
  const r = new RangeSlider({ x: 20, y: 20, min: 0, max: 100, valueLow: 0, valueHigh: 100 });
  r.bind(data);
  t.eq([r.valueLow, r.valueHigh], [10, 80], 'bind copies low/high into the control');
  r.value = { low: 20, high: 60 };
  r._fireChange();
  t.eq(data, { low: 20, high: 60 }, 'dragging writes low/high back');
  data.low = 5;
  t.eq(r.valueLow, 5, 'writing data.low updates the control');

  const old = { lo: 15, hi: 55 };
  t.clearWarnings();
  const r2 = new RangeSlider({ x: 120, y: 20, min: 0, max: 100 });
  r2.bind(old);
  t.ok(t.warned(/binds to low and high/), 'old lo/hi data warns');
  // Without low/high keys, the control fills them from its current value.
  t.ok('low' in old && 'high' in old, 'control writes low/high into the object');
}
