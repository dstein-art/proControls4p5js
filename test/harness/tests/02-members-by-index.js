// 2. panel[i] reads the i-th child; panel[i] = ctrl puts ctrl in that slot.
async function test(t) {
  const p = new Panel({ x: 10, y: 10, width: 300, height: 200 });
  const a = p.add(new Dial({ name: 'a' }));
  const b = p.add(new Dial({ name: 'b' }));
  const c = p.add(new Dial({ name: 'c' }));
  t.ok(p[0] === a && p[1] === b && p[2] === c, 'read by index');
  t.ok(p[3] === undefined, 'past end is undefined');
  [p[0], p[2]] = [p[2], p[0]];
  t.ok(p[0] === c && p[1] === b && p[2] === a, 'destructuring swap');
  [p[0], p[1]] = [p[1], p[0]];
  t.ok(p[0] === b && p[1] === c, 'adjacent swap');
  const d = new Dial({ name: 'd' });
  p[1] = d;
  t.ok(p[1] === d && c.panel === null && !c._destroyed, 'replaced child leaves, not destroyed');
  t.ok(!proControls().includes(c), 'old child no longer drawn');
  t.clearWarnings();
  p[5] = new Dial({ name: 'e' });
  t.ok(p[5] === undefined && p[3] === undefined, 'skip past end does nothing');
  t.ok(t.warned(/past the end/), 'skip past end warns');
  p[3] = c;
  t.ok(p[3] === c && c.panel === p, 'assign at length appends');
  t.ok('0' in p && !('9' in p), 'has trap');
  p.add(c);
  t.ok(p[3] === c, 're-adding a child keeps it');
  await t.frames(2);
}
