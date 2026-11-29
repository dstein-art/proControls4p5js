// 10. on/off/once with several handlers; option shortcuts; property form warns once.
async function test(t) {
  const s = new AnalogSlider({ x: 40, y: 40 });
  const got = [];
  const f1 = v => got.push('f1'), f2 = v => got.push('f2');
  t.ok(s.on('change', f1) === s, 'on returns control');
  s.on('change', f2);
  s.once('change', () => got.push('once'));
  s._fireChange();
  s._fireChange();
  t.eq(got, ['f1', 'f2', 'once', 'f1', 'f2'], 'several handlers, once fires once');
  got.length = 0;
  s.off('change', f1); s._fireChange();
  t.eq(got, ['f2'], 'off(event, fn)');
  got.length = 0;
  s.off('change'); s._fireChange();
  t.eq(got, [], 'off(event)');

  const d = new Dial({ x: 150, y: 40, onChange: () => got.push('opt'), onRelease: () => got.push('optRel') });
  d._fireChange(); d._fireRelease();
  t.eq(got, ['opt', 'optRel'], 'option shortcuts call on()');

  got.length = 0;
  t.clearWarnings();
  d.onChange = () => got.push('prop');
  d.onChange = () => got.push('prop2');
  d._fireChange();
  t.ok(got.includes('prop2') && !got.includes('prop'), 'property form replaces its own handler');
  t.ok(got.includes('opt'), 'property form leaves on() handlers');
  t.eq(t.warnings.filter(w => /onChange = fn.*on\('change', fn\)/.test(w)).length, 1, 'property form warns once');

  const p = new Panel({ x: 300, y: 20, width: 200, height: 150 });
  let pc = 0;
  p.on('change', () => pc++); p.once('release', () => pc += 10);
  p.add(new Dial({ name: 'k' }));
  p.k._fireChange(); p.k._fireRelease(); p.k._fireRelease();
  t.eq(pc, 11, 'panel on/once');
}
