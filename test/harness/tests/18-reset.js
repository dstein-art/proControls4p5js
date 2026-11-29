// 18. ProControls.reset() is proControlReset().
async function test(t) {
  t.ok(ProControls.reset === proControlReset, 'alias');
  new AnalogSlider({ x: 10, y: 10 }); new Panel({ x: 100, y: 10 });
  t.ok(proControls().length >= 2, 'controls exist');
  ProControls.reset();
  t.eq(proControls().length, 0, 'reset clears controls');
  await t.frames(2);
  const s = new AnalogSlider({ x: 10, y: 10 });
  await t.frames(2);
  t.ok(s._drawnFrame === _pcFrame() || s._drawnFrame === _pcFrame() - 1, 'new controls still draw after reset');
}
