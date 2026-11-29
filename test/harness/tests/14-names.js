// 14. lowerCamel default names; old style accepted with a one-time warning.
async function test(t) {
  t.eq(new AnalogSlider({ label: 'My Freq', x: 10, y: 10 }).name, 'myFreq', 'label My Freq');
  const a = new AnalogSlider({ x: 60, y: 10 });
  t.ok(/^analogSlider\d+$/.test(a.name), 'unlabeled slider: ' + a.name);
  t.ok(/^dial\d+$/.test(new Dial({ x: 120, y: 10 }).name), 'unlabeled dial');
  t.ok(/^vuMeter\d+$/.test(new VUMeter({ x: 200, y: 10 }).name), 'VUMeter -> vuMeter');
  t.eq(new Dial({ label: 'Cut-off (Hz)', x: 260, y: 10 }).name, 'cutOffHz', 'punctuation');
  t.eq(new Dial({ name: 'Keep_This', x: 320, y: 10 }).name, 'Keep_This', 'explicit name kept');

  const ms = new MultiSlider({ x: 10, y: 150, sliders: { 'Low Band': 0, 'High': 0 } });
  t.ok(ms.slider('lowBand') === ms.lowBand, 'child lowerCamel');
  t.clearWarnings();
  t.ok(ms.slider('LowBand') === ms.lowBand, 'old-style lookup works');
  ms.slider('LowBand');
  t.eq(t.warnings.filter(w => /'LowBand' is the old style/.test(w)).length, 1, 'old-style lookup warns once');
  const p = new Panel({ x: 300, y: 150, width: 250, height: 200 });
  const f = p.add(new AnalogSlider({ label: 'My Freq' }));
  t.ok(p.MyFreq === f, 'panel.MyFreq old style');
  p.values = { MyFreq: 0.4 };
  t.eq(f.value, 0.4, 'values accepts old style key');
  t.ok('myFreq' in p.values && !('MyFreq' in p.values), 'values reads new names');
}
