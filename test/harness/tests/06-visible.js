// 6. visible, show(), hide() on every control and panel, returning the control.
async function test(t) {
  const classes = Object.entries(ProControls.classes).filter(([n]) => n !== 'ModalPanel');
  for (const [n, C] of classes) {
    const c = new C({ x: 10, y: 10 });
    t.ok(c.visible === true, n + ' starts visible');
    t.ok(c.hide() === c && c.visible === false, n + ' hide() returns control');
    t.ok(c.show() === c && c.visible === true, n + ' show() returns control');
    c.visible = false;
    t.ok(c.visible === false, n + ' visible = false');
    c.destroy();
  }
  const s = new IconButton({ x: 50, y: 50, visible: false });
  let pressed = 0;
  s.on('press', () => pressed++);
  await t.frames(2);
  t.ok(s._drawnFrame !== undefined, 'hidden control counted as drawn');
  const [x, y] = t.center(s);
  await t.click(x, y);
  t.eq(pressed, 0, 'hidden control ignores clicks');
  s.show();
  await t.click(x, y);
  t.eq(pressed, 1, 'shown control responds');
  const m = new ModalPanel({ label: 'M' });
  t.ok(m.visible === false, 'modal starts closed');
  m.show(); t.ok(m.visible === true, 'modal show');
  m.hide(); t.ok(m.visible === false, 'modal hide');
}
