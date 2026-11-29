// 16. ProControls.background(), ProControls.draw() draws once per frame.
let drawCalls = 0, earlyDrawn = false, ctl;
function sketchDraw() {
  ProControls.background();
  if (ctl) {
    ProControls.draw();
    earlyDrawn = ctl._drawnFrame === _pcFrame();
    ProControls.draw();
  }
}
async function test(t) {
  t.ok(ProControls.background === proControlBackground, 'background alias');
  t.ok(typeof ProControls.draw === 'function', 'draw exists');
  ctl = new AnalogSlider({ x: 30, y: 30 });
  const orig = ctl.draw;
  ctl.draw = function () { drawCalls++; return orig.apply(this, arguments); };
  drawCalls = 0;
  await t.frames(5);
  t.ok(earlyDrawn, 'ProControls.draw() draws during draw()');
  t.ok(drawCalls >= 4 && drawCalls <= 6, 'drawn once per frame despite draw() twice + post hook: ' + drawCalls);
  // The control drawn inside draw() is under things drawn afterwards: check pixel.
  t.ok(typeof p5 !== 'undefined', 'p5 present');
  t.log.push('p5 ' + p5.VERSION + (typeof p5.registerAddon === 'function' ? ' (registerAddon)' : ' (registerMethod)'));
}
