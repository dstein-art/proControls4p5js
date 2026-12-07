// 20. ProControls.style is the main setting; ControlStyle still works.
async function test(t) {
  t.eq(ProControls.style, ControlStyle, 'reads ControlStyle');
  ProControls.style = 'white';
  t.eq(ControlStyle, 'white', 'writes ControlStyle');
  const a = new AnalogSlider({ x: 10, y: 10 });
  t.eq(a.theme.bg, ProControlThemes.white.bg, 'controls use the style');
  ControlStyle = 'blue';
  t.eq(ProControls.style, 'blue', 'ControlStyle alias');
  t.clearWarnings();
  ProControls.style = 'nope';
  t.eq(ProControls.style, 'blue', 'unknown style ignored');
  t.ok(t.warned(/no style 'nope'/), 'unknown style warns');
  t.ok(ProControls.themes === ProControlThemes, 'themes exposed');
  t.eq(ProControls.version, '0.10.0', 'version');
  ProControls.style = 'black';
}
