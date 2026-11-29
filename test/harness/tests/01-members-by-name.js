// 1. panel.add(ctrl) makes panel[ctrl.name] return it; clashes warn once and are not set.
async function test(t) {
  const p = new Panel({ x: 10, y: 10, width: 300, height: 200, label: 'Mix' });
  const freq = p.add(new AnalogSlider({ name: 'freq', x: 10, y: 10 }));
  const res  = p.add(new Dial({ label: 'Res', x: 80, y: 10 }));
  t.ok(p.freq === freq, 'panel.freq is the slider');
  t.ok(p.res === res, 'panel.res from label "Res"');
  t.clearWarnings();
  const clash = p.add(new Dial({ name: 'values', x: 150, y: 10 }));
  t.ok(p.values !== clash && typeof p.values === 'object', 'clash name not set');
  t.ok(t.warned(/named 'values'.*already has a member/), 'clash warns');
  const n = t.warnings.length;
  p.add(new Dial({ name: 'add', x: 200, y: 10 }));
  p.add(new Dial({ name: 'add', x: 200, y: 60 }));
  t.ok(typeof p.add === 'function', 'add still a method');
  t.ok(t.warnings.filter(w => /named 'add'/.test(w)).length === 1, 'clash warns once');
  t.ok(!Object.keys(p).includes('freq'), 'member names are not enumerable');

  const ms = new MultiSlider({ x: 350, y: 10, sliders: { 'Lo': 0, 'Mid': 0, 'Hi': 0 } });
  t.ok(ms.lo && ms.lo === ms.slider('lo'), 'MultiSlider child by name');
  t.ok(ms.hi === ms.slider('hi'), 'MultiSlider slider(name)');
  const md = new MultiDial({ x: 350, y: 250, dials: { 'A': 0, 'B': 0 } });
  t.ok(md.a === md.dial('a'), 'MultiDial child by name and dial(name)');
  p.remove(freq);
  t.ok(p.freq === undefined, 'removed child unlinked');
}
