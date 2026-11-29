// 12. static events on every class; unknown names warn once with a suggestion.
async function test(t) {
  for (const [n, C] of Object.entries(ProControls.classes)) {
    t.ok(C.events && typeof C.events === 'object', n + ' declares static events');
    for (const [e, d] of Object.entries(C.events)) {
      t.ok(/^[a-z][A-Za-z]*$/.test(e) && !/^on[A-Z]/.test(e), `${n}.${e} is lowerCamel without on`);
      t.ok(d.label && Array.isArray(d.args) && typeof d.help === 'string', `${n}.${e} has label, args, help`);
    }
  }
  t.clearWarnings();
  const s = new AnalogSlider({ x: 10, y: 10 });
  s.on('chnage', () => {});
  s.on('chnage', () => {});
  t.eq(t.warnings.filter(w => w.includes("ProControls: AnalogSlider has no event 'chnage'. Did you mean 'change'?")).length, 1, 'exact message, once');
  t.clearWarnings();
  new Dial({ x: 100, y: 10 }).on('onChange', () => {});
  t.ok(t.warned(/Did you mean 'change'/), "'onChange' suggests 'change'");
  t.eq(Object.keys(MessageDialog.events), ['button'], 'MessageDialog events');
  t.ok('submit' in InputDialog.events && 'button' in InputDialog.events, 'InputDialog events');
  t.eq(InputDialog.events.submit.args, ['value', 'control'], 'submit args');
  t.eq(MessageDialog.events.button.args, ['index', 'label', 'control'], 'button args');
}
