// 4. panel.set(name, value) and panel.set({ name: value }).
async function test(t) {
  const p = new Panel({ x: 10, y: 10, width: 300, height: 200 });
  p.add(new AnalogSlider({ name: 'freq', min: 0, max: 1000 }));
  p.add(new Dial({ name: 'res' }));
  let fired = 0;
  p.on('change', () => fired++);
  t.ok(p.set('freq', 500) === p, 'set returns panel');
  t.eq(p.freq.value, 500, 'set(name, value)');
  p.set({ res: 0.7, freq: 250 });
  t.eq(p.values, { freq: 250, res: 0.7 }, 'set(object)');
  t.eq(fired, 0, 'no events');
}
