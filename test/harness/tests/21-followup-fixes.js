// Fixes from the docs review: null values, unknown items, clones, getters, ControlStyle.
async function test(t) {
  t.eq(new Menu({ x: 10, y: 10 }).value, null, 'Menu.value starts null');
  t.eq(new MessageDialog({ x: 10, y: 60 }).value, null, 'MessageDialog.value starts null');
  t.eq(new PianoPad({ x: 10, y: 200 }).value, null, 'PianoPad.value starts null');
  t.eq(new AnalogSlider({ x: 300, y: 10, min: 2, max: 5 }).value, 2, 'slider still defaults to min');
  const lv = new ListView({ x: 300, y: 100, items: ['a', 'b'] });
  lv.value = 'b';
  t.eq(lv.value, { item: 'b', index: 1 }, 'ListView set by item');
  t.clearWarnings();
  lv.value = 'nope';
  t.eq(lv.value, { item: 'b', index: 1 }, 'unknown item leaves value');
  t.ok(t.warned(/has no item "nope"/), 'unknown item warns');
  const sw = new Switch({ x: 450, y: 10 });
  sw.value = 'MAYBE';
  t.ok(t.warned(/has no state "MAYBE"/), 'unknown switch state warns');
  const pp = new PianoPad({ x: 10, y: 300, highlightedNotes: ['C4', 'E4'] });
  t.eq(pp.highlightedNotes, ['C4', 'E4'], 'highlightedNotes getter');
  const m = new Menu({ x: 10, y: 10, disabled: true, visible: false });
  const mc = m.clone();
  t.ok(mc.disabled === true && mc.visible === false, 'clone keeps disabled and visible');
  ProControls.style = 'white';
  t.eq(window.ControlStyle, 'white', 'window.ControlStyle follows ProControls.style');
  window.ControlStyle = 'red';
  t.eq(ProControls.style, 'red', 'window.ControlStyle sets the style');
  ProControls.style = 'black';
}
