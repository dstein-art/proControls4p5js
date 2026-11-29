// 9. change while moving, release on let go; buttons and pads fire press.
async function test(t) {
  const log = [];
  const rec = c => { for (const e of Object.keys(c.constructor.events)) c.on(e, () => log.push(c.name + ':' + e)); return c; };
  const s = rec(new AnalogSlider({ name: 's', x: 40, y: 40 }));
  const [x, y] = t.center(s);
  await t.drag(x, y, x, y - 60);
  const sl = log.filter(e => e.startsWith('s:'));
  t.ok(sl.filter(e => e === 's:change').length >= 1, 'slider change while moving');
  t.eq(sl[sl.length - 1], 's:release', 'slider release last');
  t.eq(sl.filter(e => e === 's:release').length, 1, 'one release');

  log.length = 0;
  const b = rec(new IconButton({ name: 'b', x: 200, y: 40 }));
  const [bx, by] = t.center(b);
  await t.click(bx, by);
  t.eq(log, ['b:press', 'b:release', 'b:click'], 'momentary button: press, release, click');
  log.length = 0;
  b.toggle = true;
  await t.click(bx, by);
  t.eq(log, ['b:press', 'b:change', 'b:release', 'b:click'], 'toggle: press, change, release, click');
  t.eq(b.value, true, 'toggle value');

  log.length = 0;
  const sw = rec(new Switch({ name: 'sw', x: 300, y: 40 }));
  const [sx, sy] = t.center(sw);
  await t.click(sx, sy);
  t.eq(log, ['sw:press', 'sw:change', 'sw:release'], 'switch: press, change, release');

  log.length = 0;
  const g = rec(new GridPad({ name: 'g', x: 400, y: 40, rows: 2, cols: 2, mode: 'button' }));
  await t.click(g._colX(0) + g.cellSize / 2, g._rowY(0) + g.cellSize / 2);
  t.eq(log, ['g:press', 'g:release'], 'button-mode GridPad: press then release, no change');

  log.length = 0;
  const piano = rec(new PianoPad({ name: 'pp', x: 20, y: 260, width: 300, height: 100 }));
  const [px, py] = t.center(piano);
  await t.click(px, py + 30);
  const pl = log.filter(e => e !== 'pp:hover');
  t.eq(pl, ['pp:press', 'pp:change', 'pp:change', 'pp:release'], 'PianoPad press/change/change/release');
  t.eq(piano.value?.state, 'off', 'PianoPad value after release');
}
