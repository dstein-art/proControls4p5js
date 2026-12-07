# ProControls for p5.js

**Hardware-inspired UI controls for p5.js sketches — drop in one script tag and go.**

Faders. Knobs. XY pads. Step-sequencer grids. VU meters. LED displays. ADSR envelopes. Piano keyboard. Modal dialogs. No event handlers to wire. No layout math. No boilerplate. Controls register themselves, draw themselves, and fire callbacks automatically. Works with p5.js 1.x and 2.x.

Current version: **0.10.0** (pre-release — the API may still change).

→ **[Live Demo](https://procontrols.org/docs/demo.html)** · **[Documentation](https://procontrols.org/docs/gettingStarted.html)** · **[Interactive Examples](https://procontrols.org/docs/example.html)**

---

## What it looks like

```js
// One script tag + three lines of code
const volume = new AnalogSlider({ x: 20, y: 20, label: 'VOL', readout: 'db' });
const cutoff  = new Dial({ x: 100, y: 20, size: 70, min: 20, max: 20000, label: 'FREQ' });
const power   = new Switch({ x: 200, y: 40, states: ['OFF', 'ON'], state: 1 });
```

Controls appear on the canvas, respond to mouse and touch, and call your `onChange` when they change — that's it. Read or set any control with `.value`.

---

## Controls

**Input** — AnalogSlider · MultiSlider · RangeSlider · Dial · MultiDial · XYPad · GridPad · PianoPad · Switch · IconButton · Selector · TagSelector · SliderSelector

**Container** — Panel · ModalPanel · Bevel · MessageDialog · InputDialog · Menu · PopupMenu

**Display** — VUMeter · VUDial · LEDMeter · ADSRDisplay · Markup · ConsolePanel · StatusPanel · TimeGraphPanel · ListView · GridView · HeatMapView

---

## Quickstart

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.3/p5.min.js"></script>
<script src="ProControls.js"></script>
```

```js
function setup() {
  createCanvas(600, 400);
  ProControls.style = 'black';  // black · stainless · white · brushed · red · blue · yellow · dimpled

  new Dial({ x: 40, y: 40, label: 'Freq', min: 20, max: 2000, value: 440,
             onChange: (value, dial) => console.log(dial.name, value) });  // 'freq' 440
}

function draw() {
  ProControls.background();  // or plain background(30)
}
```

Controls placed anywhere in `setup()` appear automatically — no `draw()` calls needed. Call `ProControls.draw()` in `draw()` if you want the controls drawn under your own artwork.

---

## Callbacks

```js
new AnalogSlider({
  x: 20, y: 20,
  min: 0, max: 1, value: 0.8,
  label: 'GAIN',
  readout: 'db',
  onChange: (value) => myFilter.gain.value = value,
});
```

Every control fires `change` while its value moves and `release` when you let go. Each handler gets `(value, control)`. Buttons and pads also fire `press`.

You can also add handlers later with `on()`. A control can have several handlers per event:

```js
const gain = new AnalogSlider({ label: 'GAIN' });
gain.on('change',  (value, control) => myFilter.gain.value = value)
    .on('release', (value) => console.log('done at', value));
gain.off('release');               // remove handlers
gain.once('change', () => {});     // runs one time
```

Value shapes: sliders and dials give a number, a Switch or Selector gives its label (`'ON'`), XYPad gives `{ x, y }`, RangeSlider gives `{ low, high }`. See [Events](https://procontrols.org/docs/advancedHelp.html#events).

---

## What's new in 0.9.0

- **`.value` on every control.** Read it or set it. A Switch or Selector gives its label, RangeSlider gives `{ low, high }`, GridPad gives the grid. See [Sliders & Dials](https://procontrols.org/docs/slidersHelp.html).
- **One event system.** `on(event, fn)`, `off()` and `once()` on every control and panel. Options like `onChange` are shortcuts for `on()`. See [Events](https://procontrols.org/docs/advancedHelp.html#events).
- **Same callback arguments everywhere.** Every handler gets `(value, control)`. Every control has `.panel`.
- **Clear event meanings.** `change` while the value moves, `release` when you let go, `press` for buttons and pads.
- **Panel members.** `panel.freq` by name, `panel[0]` by index, `panel.values` to read and write, `panel.set(name, value)`. See [Panels](https://procontrols.org/docs/panelsHelp.html#panel).
- **`visible`, `disabled`, `show()`, `hide()`** on every control and panel.
- **`destroy()`** deletes a control for good. `panel.remove(child)` only takes it out of the panel.
- **`step`** on sliders and dials, alongside `decimals`.
- **`loadPanel()`** builds a panel from an `interfaces/name.interface.json` file.
- **`ProControls` namespace.** `ProControls.style`, `.background()`, `.draw()`, `.reset()`, `.version`. The old names (`ControlStyle`, `proControlBackground()`, `proControlReset()`) still work as aliases.
- **Friendlier messages.** Warnings read "ProControls: what went wrong. What to do." and show once. A typo like `on('chnage')` suggests `'change'`.
- **p5.js 2.x** add-on API: ProControls registers with `p5.registerAddon` on 2.x and `registerMethod` on 1.x.

## Breaking changes in 0.9.0

Upgrading a 0.8 sketch? The [Upgrading to 0.9](https://procontrols.org/docs/upgrading.html) page has a checklist and before-and-after code for each change.

- **`remove()` vs `destroy()`.** `panel.remove(child)` now takes the child out of the panel without destroying it, so you can add it again. To delete a control, call `ctrl.destroy()`. `ctrl.remove()` with no argument still destroys, as an alias.
- **One event mechanism.** Use `ctrl.on('change', fn)` or the `onChange` option. The property form `ctrl.onChange = fn` is retired: it still works but warns once, and it only replaces a handler set the same way, leaving handlers added with `on()` or the options.
- **RangeSlider values** are `{ low, high }` everywhere, including `bind()` (callbacks and bound data used `lo, hi`).
- **Event meanings.** `press`, `change` and `release` now mean the same thing on every control. Some controls fire them at new times. For example a PianoPad hover is now the `hover` event (`onHover`), not `change`.
- **Callback arguments** are `(value, control)` everywhere. A Switch handler gets the label, not `(index, label)`; read `sw.state` for the index. IconButton `onClick` gets `(value, control)`. InputDialog `onButton` gets `(index, label, dialog)`; read the text as `dialog.value`. A panel's `change` handler gets the changed child's value and the child, not a snapshot of all values; use `panel.values` for those.
- **Default names are lowerCamel.** A label `'My Freq'` gives the name `myFreq`; a control with no label gets `analogSlider1`, `dial2` … Keys in `panel.values` use the new names. Lookups with the old style (`MyFreq`) still work but warn once.

---

## Panels — group controls together

```js
const strip = new Panel({ x: 20, y: 20, width: 200, height: 240, label: 'CHANNEL' });
strip.add(new Dial({ x: 20, y: 20, size: 70, label: 'Freq' }));
strip.add(new AnalogSlider({ x: 120, y: 20, width: 44, height: 180, label: 'Gain' }));

strip.on('release', (value, control) => console.log(strip.values));  // { freq: 440, gain: 0.8 }
strip.freq.value = 220;            // children by name
strip.values = { gain: 0.5 };      // set several at once (fires no events)
```

Panels clip and scroll. A panel's `change` / `release` handler hears every child: it gets the child's value and the child. Read `panel.values` for all of them. Drag the title bar to reposition. Minimize with the − button.

---

## ModalPanel — await-able dialogs

```js
const modal = new ModalPanel({ label: 'Export Settings', width: 320 });
modal.add(new Selector({ name: 'format', label: 'Format', options: ['WAV', 'MP3', 'FLAC'] }));
modal.add(new AnalogSlider({ name: 'quality', label: 'Quality', value: 90, min: 0, max: 100 }));

async function mousePressed() {
  const result = await modal.show();   // blocks until Save or Cancel
  if (result) startExport(result);     // { format: 'WAV', quality: 90 }
}
```

The canvas dims, all other controls freeze, and your code awaits the result. Works naturally with `async` p5.js event handlers — `draw()` keeps running behind the backdrop.

---

## Themes

Eight built-in themes, switchable with one line:

| `'black'` | `'stainless'` | `'white'` | `'brushed'` |
|---|---|---|---|
| `'red'` | `'blue'` | `'yellow'` | `'dimpled'` |

```js
ProControls.style = 'stainless';
```

Override individual tokens for custom looks:

```js
new AnalogSlider({ theme: { track: '#1a1a2e', cap: '#00aaff', scaleText: '#6699cc' } });
```

---

## Developer tools

```js
openConsolePanel();   // floating console overlay — captures console.log inside the sketch
openStatusPanel();    // thin bar: FPS, Δt, control count, heap usage
```

---

## Features at a glance

- Zero dependencies beyond p5.js — one `.js` file, no build step
- Touch support out of the box (iOS, Android)
- Auto-layout: omit `x`/`y` and controls arrange themselves
- Spring-back on XYPad and sliders
- One event system on every control: `on()`, `off()`, `once()`
- `.value`, `visible`, `disabled`, `show()`, `hide()`, `destroy()` on every control
- Panels with members by name (`panel.freq`), `panel.values` and `panel.set()`
- Load a whole panel from a JSON file with `loadPanel()`
- Scrollable panels with automatic scrollbars
- HeatMapView with drill-down treemap and gradient color metric
- Fully themeable per-control or globally
- MIT License

---

## Installation

**CDN / self-hosted** — download `ProControls.js` from this repo and include it after p5.js.

**npm** — coming soon.

---

## Documentation

| | |
|---|---|
| [Getting Started](https://procontrols.org/docs/gettingStarted.html) | HTML setup, script tags, first sketch |
| [Sliders & Dials](https://procontrols.org/docs/slidersHelp.html) | AnalogSlider · MultiSlider · RangeSlider · Dial · MultiDial |
| [Buttons & Pads](https://procontrols.org/docs/buttonsHelp.html) | XYPad · GridPad · PianoPad · IconButton |
| [Selectors](https://procontrols.org/docs/selectorsHelp.html) | Switch · Selector · TagSelector · SliderSelector |
| [Panels](https://procontrols.org/docs/panelsHelp.html) | Panel · ModalPanel · Bevel · MessageDialog · InputDialog |
| [Menus](https://procontrols.org/docs/menusHelp.html) | Menu · PopupMenu |
| [Displays](https://procontrols.org/docs/displaysHelp.html) | VUMeter · LEDMeter · ADSRDisplay · HeatMapView · and more |
| [Advanced Topics](https://procontrols.org/docs/advancedHelp.html) | Themes & Styles · Events · Data Binding |

**Contributing examples:** See [editingExamples.md](editingExamples.md) for the workflow to add or edit live examples.

---

## License

MIT — free for personal and commercial use. See [LICENSE](LICENSE).

Built by [David Stein](https://procontrols.org).
