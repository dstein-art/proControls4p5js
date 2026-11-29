// 13. static properties with kinds number, bool, color, select, text, angle.
async function test(t) {
  const kinds = new Set(['number', 'bool', 'color', 'select', 'text', 'angle']);
  for (const [n, C] of Object.entries(ProControls.classes)) {
    t.ok(C.properties && Object.keys(C.properties).length > 0, n + ' declares static properties');
    for (const [k, p] of Object.entries(C.properties ?? {})) {
      t.ok(kinds.has(p.kind), `${n}.${k} kind '${p.kind}'`);
      t.ok(typeof p.label === 'string' && 'def' in p, `${n}.${k} has label and def`);
      if (p.kind === 'select') t.ok(Array.isArray(p.options) && p.options.length > 0, `${n}.${k} select has options`);
    }
  }
  t.eq(AnalogSlider.properties.min, { kind: 'number', label: 'Min', def: 0 }, 'AnalogSlider.min');
  t.ok('step' in AnalogSlider.properties, 'step declared');
  // Defaults match what the constructor does.
  const s = new AnalogSlider({ x: 10, y: 10 });
  for (const k of ['min', 'max', 'step']) {
    if (AnalogSlider.properties[k].def !== null) t.eq(s[k], AnalogSlider.properties[k].def, 'AnalogSlider default ' + k);
  }
}
