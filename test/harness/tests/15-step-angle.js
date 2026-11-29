// 15. step alongside decimals; angles follow angleMode (read each time).
async function test(t) {
  const s = new AnalogSlider({ x: 20, y: 20, min: 0, max: 10, step: 0.5 });
  s.value = 3.3;
  t.eq(s.value, 3.5, 'value snaps to step');
  t.eq(s.decimals, 1, 'decimals follow step');
  const s2 = new AnalogSlider({ x: 80, y: 20, min: 0, max: 100, step: 5 });
  let seen = [];
  s2.on('change', v => seen.push(v));
  const [x, y] = t.center(s2);
  await t.drag(x, y, x, y - 37);
  t.ok(seen.length > 0 && seen.every(v => v % 5 === 0), 'dragged values on step: ' + seen.slice(0, 5));
  const d = new Dial({ x: 160, y: 20, step: 0.25 });
  d.value = 0.6;
  t.eq(d.value, 0.5, 'Dial step');
  const r = new RangeSlider({ x: 260, y: 20, min: 0, max: 10, step: 2 });
  r.value = { low: 1.1, high: 6.9 };
  t.eq(r.value, { low: 2, high: 6 }, 'RangeSlider step');
  const ms = new MultiSlider({ x: 320, y: 20, sliders: { 'A': 0 }, step: 0.1 });
  ms.a.value = 0.33;
  t.eq(ms.a.value, 0.3, 'MultiSlider passes step to children');

  // Drawing doesn't leak RADIANS into the sketch, in either mode.
  angleMode(DEGREES);
  await t.frames(3);
  t.ok(_pcIsDegrees(), 'sketch stays in DEGREES after controls draw');
  angleMode(RADIANS);
  await t.frames(2);
  t.ok(!_pcIsDegrees(), 'sketch stays in RADIANS');
  // An angle-kind property in a file is degrees, converted to the current mode.
  class Spinner extends Dial {
    static properties = { ...Dial.properties, start: { kind: 'angle', label: 'Start', def: 0 } };
    constructor(opts = {}) { super(opts); this.start = opts.start ?? 0; }
  }
  _pcGuard(Spinner);
  ProControls.classes.Spinner = Spinner;
  angleMode(DEGREES);
  const pd = loadPanel({ width: 100, height: 100, elements: [{ type: 'Spinner', name: 'sp', start: 90 }] });
  t.eq(pd.sp.start, 90, 'angle stays degrees in DEGREES mode');
  angleMode(RADIANS);
  const pr = loadPanel({ width: 100, height: 100, elements: [{ type: 'Spinner', name: 'sp', start: 90 }] });
  t.ok(Math.abs(pr.sp.start - Math.PI / 2) < 1e-9, 'angle becomes radians in RADIANS mode');
  delete ProControls.classes.Spinner;
}
