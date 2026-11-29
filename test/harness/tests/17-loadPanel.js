// 17. loadPanel(data), await loadPanel('name'), ProControls.panels registry.
let lastCall = null;
function onFreq(v, c) { lastCall = [v, c]; }
async function test(t) {
  const data = {
    width: 320, height: 220,
    elements: [
      { type: 'AnalogSlider', name: 'freq', x: 10, y: 10, min: 20, max: 2000, value: 440,
        events: [{ on: 'change', call: 'onFreq' }, { on: 'release', call: 'notDefinedYet' }] },
      { type: 'Dial', name: 'res', x: 80, y: 10, disabled: true },
      { type: 'Switch', name: 'mode', x: 160, y: 10, hidden: true },
      { type: 'Nonsense', name: 'bad', x: 0, y: 0 },
      { type: 'Dail', name: 'bad2', x: 0, y: 0 },
    ],
  };
  t.clearWarnings();
  const p = loadPanel(data);
  t.ok(p instanceof Panel, 'returns a Panel');
  t.ok(p.width === 320 && p.height === 220, 'size');
  t.eq(p.freq.value, 440, 'element options');
  t.ok(p.res.disabled === true && p.mode.visible === false, 'disabled and hidden');
  t.eq(p._children.length, 3, 'unknown types skipped');
  t.ok(t.warned(/type 'Nonsense'.*skipped/) && t.warned(/Did you mean 'Dial'/), 'unknown type warns with suggestion');
  p.freq._fireChange();
  t.ok(lastCall && lastCall[0] === 440 && lastCall[1] === p.freq, 'event call looked up by name');
  window.notDefinedYet = () => { lastCall = 'late'; };
  p.freq._fireRelease();
  t.eq(lastCall, 'late', 'looked up when the event fires, not at load');

  ProControls.panels['synth'] = JSON.stringify({ width: 100, height: 80, elements: [{ type: 'Dial', name: 'gain' }] });
  const q = loadPanel('synth');
  t.ok(q instanceof Panel && q.gain instanceof Dial, 'registry checked first, synchronously');
  ProControls.panels['interfaces/other.interface.json'] = { width: 90, height: 90, elements: [] };
  t.ok(loadPanel('other') instanceof Panel, 'registry by path');
  const r = await loadPanel('fixture');
  t.ok(r instanceof Panel && r.vol instanceof AnalogSlider, 'fetches interfaces/name.interface.json');
  t.clearWarnings();
  const missing = await loadPanel('missing');
  t.ok(missing === null && t.warned(/could not read interfaces\/missing\.interface\.json/), 'missing file warns, null');
}
