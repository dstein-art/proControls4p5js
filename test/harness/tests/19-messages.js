// 19. Messages read "ProControls: ..." and show once, not every frame.
async function test(t) {
  t.clearWarnings();
  const p = new Panel({ x: 10, y: 10, width: 200, height: 100 });
  p.add(new Dial({ name: 'on' }));
  p[9] = new Dial({});
  p.values = { zzz: 1 };
  new AnalogSlider({ x: 300, y: 10 }).on('chnage', () => {});
  ProControls.style = 'purple';
  loadPanel(42);
  const s = new AnalogSlider({ x: 350, y: 10 });
  s.on('change', () => { throw new Error('boom'); });
  const errs = [];
  const ce = console.error; console.error = (...a) => { errs.push(a.join(' ')); };
  s._fireChange(); s._fireChange();
  console.error = ce;
  await t.frames(10);
  const pcw = t.warnings.filter(w => w.startsWith('ProControls:'));
  t.ok(pcw.length >= 6, 'warnings emitted: ' + pcw.length);
  t.ok(t.warnings.every(w => w.startsWith('ProControls: ')), 'all start with ProControls:');
  t.ok(pcw.every(w => /[.!?)]$/.test(w.trim())), 'each ends as a sentence');
  t.eq(new Set(t.warnings).size, t.warnings.length, 'each shown once');
  t.eq(errs.filter(e => e.startsWith('ProControls:')).length, 1, 'handler error logged once');
  for (const w of pcw) t.log.push(w);
}
