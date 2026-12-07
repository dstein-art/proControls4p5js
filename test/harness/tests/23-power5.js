// power5 library registration, plain-data statics, and loadPanel lib/libraries.
function loadScript(doc, src) {
  return new Promise((resolve, reject) => {
    const s = doc.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('failed to load ' + src));
    doc.head.appendChild(s);
  });
}

// Own static fields, then the parent's, so a class's own entries win.
function mergedStatic(cls, key) {
  const parts = [];
  for (let c = cls; c && c !== Function.prototype; c = Object.getPrototypeOf(c)) {
    if (Object.prototype.hasOwnProperty.call(c, key) && c[key] && typeof c[key] === 'object') parts.unshift(c[key]);
  }
  return Object.assign({}, ...parts);
}

async function test(t) {
  t.ok(Array.isArray(window.power5Libraries), 'power5Libraries is an array');
  const mine = window.power5Libraries.filter(lib => lib && lib.id === 'procontrols');
  t.eq(mine.length, 1, 'one procontrols entry');
  t.eq(mine[0].name, 'ProControls', 'name');
  t.eq(mine[0].version, ProControls.version, 'version follows ProControls.version');
  t.ok(mine[0].controls === ProControls.classes, 'controls is the live classes object');

  const frame = document.createElement('iframe');
  frame.setAttribute('title', 'power5 preload');
  document.body.appendChild(frame);
  await new Promise(resolve => { frame.onload = resolve; frame.src = 'about:blank'; });
  const doc = frame.contentDocument;
  const boot = doc.createElement('script');
  boot.textContent = 'window.power5Libraries = [{ id: "early" }];';
  doc.head.appendChild(boot);
  await loadScript(doc, '/p5.js');
  await loadScript(doc, '/ProControls.js');
  const ids = frame.contentWindow.power5Libraries.map(lib => lib.id);
  t.eq(ids, ['early', 'procontrols'], 'an earlier entry is kept');
  t.ok(frame.contentWindow.power5Libraries[1].controls === frame.contentWindow.ProControls.classes, 'iframe controls');
  frame.remove();

  for (const [name, cls] of Object.entries(ProControls.classes)) {
    const about = mergedStatic(cls, 'about');
    t.ok(typeof about.label === 'string' && about.label.length > 0, name + ' about.label');
    t.ok(typeof about.category === 'string' && about.category.length > 0, name + ' about.category');
    let ok = true;
    try {
      structuredClone({
        about,
        properties: mergedStatic(cls, 'properties'),
        events: mergedStatic(cls, 'events'),
        ports: mergedStatic(cls, 'ports'),
      });
    } catch (e) {
      ok = false;
      t.ok(false, name + ' structuredClone failed: ' + e.message);
    }
    if (ok) t.ok(true, name + ' static data clones');
  }

  t.clearWarnings();
  const panel = loadPanel({
    width: 240, height: 140,
    libraries: { procontrols: '0.10.0', synthknobs: '1.0.0' },
    elements: [
      { type: 'Dial', lib: 'procontrols', name: 'freq', x: 10, y: 10, value: 0.4 },
      { type: 'Nope', lib: 'missing', name: 'bad', x: 0, y: 0 },
      { type: 'AnalogSlider', name: 'gain', x: 90, y: 10 },
    ],
  });
  t.ok(panel instanceof Panel, 'returns a panel');
  t.ok(panel.freq instanceof Dial && panel.gain instanceof AnalogSlider, 'loaded controls appear');
  t.eq(panel._children.length, 2, 'unknown library element skipped');
  t.eq(panel.freq.value, 0.4, 'options still apply');
  t.ok(panel.freq.lib === undefined, 'lib is not a property of the control');
  t.ok(t.warned(/library 'missing'/), 'warning names the missing library');
  t.ok(t.warned(/Add its script tag to index.html/), 'warning says what to do');
  t.ok(!t.warned(/Did you mean/), 'no class suggestion when lib is set');
}
