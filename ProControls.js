// ProControls.js — GUI controls for p5.js (1.x and 2.x)
// Copyright © David Stein 2026
// Version 0.10.0 — last updated: 2026-12-06
//
// Quick reference
//   ProControls.style = 'black';           // look (ControlStyle still works)
//   const vol = new AnalogSlider({ label: 'Vol' });     // name: 'vol'
//   vol.on('change', (value, control) => { … });      // also release, press …
//   vol.value = 0.5;  vol.hide();  vol.disabled = true;  vol.destroy();
//   panel.add(vol);  panel.vol;  panel[0];  panel.values = { vol: 1 };
//   const ui = await loadPanel('mixer');   // interfaces/mixer.interface.json
//   ProControls.background();  ProControls.draw();  ProControls.reset();

// q5 compatibility: Define print() as a console.log wrapper
// p5.js defines print, but q5 doesn't (and browser's native print opens dialog, not console)
// Save the native print in case it's needed, then override both window.print and global print
const _nativePrintFn = window.print;
const print = function(...args) {
  // If called with no args, it's probably trying to open the print dialog (native behavior)
  if (args.length === 0) _nativePrintFn();
  // Otherwise, log to console like p5.js does
  else console.log(...args);
};
window.print = print;

// Set ProControls.style before creating controls to choose a built-in look.
// Per-control overrides still work via opts.theme. ControlStyle = '…' is an
// alias that keeps working.
//   ProControls.style = 'black';     // dark electronic (default)
//   ProControls.style = 'stainless'; // polished chrome/steel
//   ProControls.style = 'white';     // Swiss/Braun minimalist
//   ProControls.style = 'brushed';   // brushed aluminum
//   ProControls.style = 'red';       // deep red studio console
//   ProControls.style = 'blue';      // deep navy broadcast
//   ProControls.style = 'dimpled';   // grey metal with a dimpled texture
//   ProControls.style = 'yellow';    // warm amber/golden

let ControlStyle = 'black';

const ProControlThemes = {
  black: {
    bg:              '#1a1a1a',
    panel:           '#2a2a2a',
    panelStroke:     '#111111',
    track:           '#0d0d0d',
    trackStroke:     '#000000',
    capBody:         '#888888',
    capHighlight:    '#bbbbbb',
    capShadow:       '#555555',
    capIndicator:    '#00ccff',
    scaleText:       '#666666',
    scaleTick:       '#444444',
    label:           '#aaaaaa',
    readout:         '#cccccc',
    readoutBg:       '#111111',
    tooltip:         '#eeeeee',
    tooltipBg:       '#000000cc',
    hoverGlow:       '#00ccff44',
    disabledOverlay: '#00000088',
    font:            null,
  },
  stainless: {
    bg:              '#b8bec4',
    panel:           '#cdd3d9',
    panelStroke:     '#8a9097',
    track:           '#8a9097',
    trackStroke:     '#6b7177',
    capBody:         '#c0c6cc',
    capHighlight:    '#f0f4f8',
    capShadow:       '#7a8088',
    capIndicator:    '#005fa3',
    scaleText:       '#445566',
    scaleTick:       '#8a9097',
    label:           '#334455',
    readout:         '#112233',
    readoutBg:       '#b0b8c0cc',
    tooltip:         '#112233',
    tooltipBg:       '#f0f4f8dd',
    hoverGlow:       '#005fa333',
    disabledOverlay: '#cdd3d988',
    font:            null,
  },
  white: {
    bg:              '#e8e8e8',
    panel:           '#f5f5f5',
    panelStroke:     '#d0d0d0',
    track:           '#d8d8d8',
    trackStroke:     '#c0c0c0',
    capBody:         '#e0e0e0',
    capHighlight:    '#ffffff',
    capShadow:       '#b8b8b8',
    capIndicator:    '#cc2200',
    scaleText:       '#666666',
    scaleTick:       '#c0c0c0',
    label:           '#222222',
    readout:         '#111111',
    readoutBg:       '#e8e8e8',
    tooltip:         '#ffffff',
    tooltipBg:       '#000000cc',
    hoverGlow:       '#cc220022',
    disabledOverlay: '#f5f5f588',
    font:            null,
  },
  brushed: {
    bg:              '#8e9099',
    panel:           '#a0a8b0',
    panelStroke:     '#6a7078',
    track:           '#707880',
    trackStroke:     '#505860',
    capBody:         '#9aa2aa',
    capHighlight:    '#d0d8e0',
    capShadow:       '#606870',
    capIndicator:    '#ff8800',
    scaleText:       '#3a4048',
    scaleTick:       '#6a7078',
    label:           '#202830',
    readout:         '#101820',
    readoutBg:       '#8090a088',
    tooltip:         '#101820',
    tooltipBg:       '#d0d8e0dd',
    hoverGlow:       '#ff880033',
    disabledOverlay: '#00000044',
    font:            null,
  },
  red: {
    bg:              '#cc0000',
    panel:           '#990000',
    panelStroke:     '#660000',
    track:           '#550000',
    trackStroke:     '#330000',
    capBody:         '#cc4444',
    capHighlight:    '#ff8888',
    capShadow:       '#882222',
    capIndicator:    '#ffdd00',
    scaleText:       '#ff9999',
    scaleTick:       '#cc3333',
    label:           '#ffdddd',
    readout:         '#ffffff',
    readoutBg:       '#66000099',
    tooltip:         '#ffffff',
    tooltipBg:       '#000000cc',
    hoverGlow:       '#ffdd0044',
    disabledOverlay: '#00000066',
    font:            null,
  },
  blue: {
    bg:              '#0000cc',
    panel:           '#000099',
    panelStroke:     '#000066',
    track:           '#000055',
    trackStroke:     '#000033',
    capBody:         '#3344cc',
    capHighlight:    '#7788ff',
    capShadow:       '#112288',
    capIndicator:    '#ffdd00',
    scaleText:       '#99aaff',
    scaleTick:       '#4455cc',
    label:           '#ddeeff',
    readout:         '#ffffff',
    readoutBg:       '#00006699',
    tooltip:         '#ffffff',
    tooltipBg:       '#000000cc',
    hoverGlow:       '#ffdd0044',
    disabledOverlay: '#00000066',
    font:            null,
  },
  dimpled: {
    bg:              '#8e9099',
    panel:           '#a0a8b0',
    panelStroke:     '#6a7078',
    track:           '#707880',
    trackStroke:     '#505860',
    capBody:         '#9aa2aa',
    capHighlight:    '#d0d8e0',
    capShadow:       '#606870',
    capIndicator:    '#0088cc',
    scaleText:       '#3a4048',
    scaleTick:       '#6a7078',
    label:           '#202830',
    readout:         '#101820',
    readoutBg:       '#aab2ba',
    tooltip:         '#101820',
    tooltipBg:       '#d0d8e0dd',
    hoverGlow:       '#0088cc33',
    disabledOverlay: '#00000044',
    font:            null,
  },
  yellow: {
    bg:              '#e0d000',
    panel:           '#c0a800',
    panelStroke:     '#907800',
    track:           '#665500',
    trackStroke:     '#443300',
    capBody:         '#ddc840',
    capHighlight:    '#fff8aa',
    capShadow:       '#998800',
    capIndicator:    '#cc0000',
    scaleText:       '#332200',
    scaleTick:       '#775500',
    label:           '#110800',
    readout:         '#110800',
    readoutBg:       '#887700aa',
    tooltip:         '#110800',
    tooltipBg:       '#ffeeaadd',
    hoverGlow:       '#cc000033',
    disabledOverlay: '#00000055',
    font:            null,
  },
};

function proControlBackground() {
  const theme = ProControlThemes[ControlStyle] ?? ProControlThemes.black;
  background(theme.bg);
  if (ControlStyle === 'brushed')   _drawBrushedOverlay(theme);
  if (ControlStyle === 'stainless') _drawStainlessOverlay(theme);
  if (ControlStyle === 'dimpled')   _drawDimpledOverlay(theme);
}

function _drawBrushedOverlay(theme) {
  const gc  = drawingContext;
  const h   = height;
  const w   = width;
  const bc  = color(theme.bg);
  const br  = red(bc), bg_ = green(bc), bb = blue(bc);

  gc.save();
  for (let y = 0; y < h; y++) {
    // Three overlapping frequencies: fine grain, visible strokes, slow bands
    const v = Math.sin(y * 11.3) * Math.sin(y * 17.7 + 1.2) * 0.50
            + Math.sin(y *  2.8 + 0.4)                       * 0.35
            + Math.sin(y *  0.15)                             * 0.15;

    // Horizontal sheen band — simulates the directional reflection of brushed metal
    const sheen = Math.max(0, 1 - Math.abs(y / h - 0.38) * 3.5) * 10;

    const d = v * 18 + sheen;
    gc.fillStyle = `rgb(${(br + d) | 0},${(bg_ + d) | 0},${(bb + d) | 0})`;
    gc.fillRect(0, y, w, 1);
  }
  gc.restore();
}

function _drawDimpledOverlay(theme) {
  const gc      = drawingContext;
  const spacing = 12;
  const r       = 2.5;

  gc.save();
  let row = 0;
  for (let gy = spacing / 2; gy < height; gy += spacing) {
    const xOffset = (row % 2 === 1) ? spacing / 2 : 0;
    for (let gx = spacing / 2 + xOffset; gx < width + spacing; gx += spacing) {
      // Outer dark depression
      gc.beginPath();
      gc.arc(gx, gy, r, 0, Math.PI * 2);
      gc.fillStyle = 'rgba(0,0,0,0.18)';
      gc.fill();
      // Inner specular highlight — light catching the rim
      gc.beginPath();
      gc.arc(gx - 0.6, gy - 0.6, r * 0.5, 0, Math.PI * 2);
      gc.fillStyle = 'rgba(255,255,255,0.20)';
      gc.fill();
    }
    row++;
  }
  gc.restore();
}

function _drawStainlessOverlay(theme) {
  const gc  = drawingContext;
  const h   = height;
  const w   = width;
  const bc  = color(theme.bg);
  const br  = red(bc), bg_ = green(bc), bb = blue(bc);

  gc.save();

  // Build a vertical gradient via per-row fillRect.
  // The profile has three zones that mimic a curved reflective surface:
  //   top edge   → slightly dark (shadow)
  //   upper band → bright specular highlight (the "reflection" of a light source)
  //   center     → base color
  //   lower band → secondary softer highlight
  //   bottom     → slightly dark again
  for (let y = 0; y < h; y++) {
    const t = y / h;  // 0 at top, 1 at bottom

    // Primary specular band — sharp bright streak near the top third
    const spec1 = Math.exp(-Math.pow((t - 0.22) / 0.07, 2)) * 52;
    // Secondary softer reflection toward the bottom
    const spec2 = Math.exp(-Math.pow((t - 0.72) / 0.14, 2)) * 18;
    // Overall darkening at very top and bottom edges (curved-surface shadow)
    const edge  = -Math.pow(Math.abs(t - 0.5) * 1.9, 3) * 20;
    // Very subtle vertical banding (tiny surface irregularities)
    const micro = Math.sin(t * h * 0.9) * 1.2;

    const d = spec1 + spec2 + edge + micro;
    gc.fillStyle = `rgb(${(br+d)|0},${(bg_+d)|0},${(bb+d)|0})`;
    gc.fillRect(0, y, w, 1);
  }

  // Thin pure-white specular line at the peak of the highlight band
  gc.fillStyle = 'rgba(255,255,255,0.45)';
  gc.fillRect(0, Math.round(h * 0.19), w, 1);

  gc.restore();
}

// ─── Messages ────────────────────────────────────────────────────────────────
// Every warning reads "ProControls: what went wrong. What to do." and is shown
// once, however many frames repeat the mistake.

const _pcShown = new Set();

function _pcWarn(msg, key = msg) {
  if (_pcShown.has(key)) return;
  _pcShown.add(key);
  console.warn('ProControls: ' + msg);
}

function _pcError(msg, key = msg, err) {
  if (_pcShown.has(key)) return;
  _pcShown.add(key);
  if (err) console.error('ProControls: ' + msg, err);
  else console.error('ProControls: ' + msg);
}

// Short name for a control in messages: "AnalogSlider 'vol'".
function _pcWho(c) {
  const cn = c?.constructor?.name ?? 'control';
  return c?.name ? `${cn} '${c.name}'` : cn;
}

// Closest candidate within two edits, for "Did you mean …?" hints.
function _pcSuggest(word, candidates) {
  const lower = String(word).toLowerCase().replace(/^on(?=[a-z])/, '');
  let best = null, bestD = 3;
  for (const c of candidates) {
    const cl = c.toLowerCase();
    if (cl === lower) return c;
    const d = _pcEditDistance(lower, cl);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

function _pcEditDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// ─── Names ───────────────────────────────────────────────────────────────────
// Default names are lowerCamel: a label "My Freq" gives myFreq, and a control
// with no label gives analogSlider1, dial2 … The old style (MyFreq,
// AnalogSlider1) is kept as _legacyName so lookups can still accept it.

function _pcLowerFirstWord(w) {
  const run = (w.match(/^[A-Z]+/) ?? [''])[0];
  if (!run) return w;
  if (run.length === w.length) return w.toLowerCase();               // VCF  → vcf
  if (run.length === 1) return w[0].toLowerCase() + w.slice(1);       // Freq → freq
  return run.slice(0, -1).toLowerCase() + w.slice(run.length - 1);    // VUMeter → vuMeter
}

function _pcLowerCamel(s) {
  const words = String(s).split(/[^a-zA-Z0-9]+/).filter(Boolean);
  return words.map((w, i) => i === 0 ? _pcLowerFirstWord(w) : w[0].toUpperCase() + w.slice(1)).join('');
}

// ─── Angles ──────────────────────────────────────────────────────────────────
// Angles a control takes or reports in code follow p5's angleMode, read each
// time. Saved interface files always use degrees.

let _pcP5 = null;   // the running p5 instance, captured by the pre-draw hook

function _pcInstance() {
  return _pcP5 ?? (typeof p5 !== 'undefined' ? p5.instance : null) ?? null;
}

function _pcIsDegrees() {
  const inst = _pcInstance();
  const mode = inst?._angleMode;
  return mode === 'degrees' || (typeof DEGREES !== 'undefined' && mode === DEGREES);
}

function _pcRadToMode(rad) { return _pcIsDegrees() ? rad * 180 / Math.PI : rad; }
function _pcModeToRad(a)   { return _pcIsDegrees() ? a * Math.PI / 180 : a; }

// ─── Step ────────────────────────────────────────────────────────────────────

function _pcStepDecimals(step) {
  const s = String(step);
  if (s.includes('e-')) return Number(s.split('e-')[1]);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

function _pcSnap(v, step, min, max) {
  if (!(step > 0) || typeof v !== 'number' || !isFinite(v)) return v;
  const base = isFinite(min) ? min : 0;
  let s = base + Math.round((v - base) / step) * step;
  if (isFinite(min)) s = Math.max(min, s);
  if (isFinite(max)) s = Math.min(max, s);
  return Number(s.toFixed(_pcStepDecimals(step)));
}

// ─── Auto-wiring registry ─────────────────────────────────────────────────────
// Controls self-register on construction. The p5 hooks dispatch events to
// every registered control so the sketch needs no event boilerplate.

const _proControlRegistry    = [];
const _proControlNameCounters = {};   // per-class counter for default names
let   _proControlWired      = false;
let   _proControlWasPressed = false;
const _analogWheelQ     = [];
let   _activeModal       = null;

// Touch tracking — populated by native listeners, injected into p5 globals each frame
let _proTouchActive = false;
let _proTouchX      = 0;
let _proTouchY      = 0;

// ── Auto-layout ──────────────────────────────────────────────────────────────
// Tracks the cursor position for controls created without explicit x/y.
// Portrait controls (h > w) advance the cursor rightward.
// Landscape controls (w >= h) advance the cursor downward.
// When the cursor would overflow the canvas bottom, a new column starts 20px
// to the right of the rightmost edge reached so far.
const _autoLayout = { nextX: 20, nextY: 20, rightEdge: 20 };

function _autoNext(w, h, panelAutoLayout, panelWidth, panelHeight) {
  const GAP    = 8;
  const layout = panelAutoLayout || _autoLayout;
  const startY = panelAutoLayout ? 8 : 20;
  const maxW = panelAutoLayout ? panelWidth : (typeof width !== 'undefined' ? width : 800);
  const maxH = panelAutoLayout ? panelHeight : (typeof height !== 'undefined' ? height : 600);

  if (layout.nextY + h > maxH - GAP) {
    // Overflow — start new column
    layout.nextX = layout.rightEdge + GAP;
    layout.nextY = startY;
  }

  const x = layout.nextX;
  const y = layout.nextY;

  layout.rightEdge = Math.max(layout.rightEdge, x + w);

  if (h > w) {
    // Portrait: place next control to the right
    layout.nextX = x + w + GAP;
    layout.nextY = y;
  } else {
    // Landscape / square: place next control below
    layout.nextX = x;
    layout.nextY = y + h + GAP;
  }

  return { x, y };
}

// Clear all registrations — call at the top of buildControls() when rebuilding.
// ProControls.reset() is the same function.
function proControlReset() {
  _proControlRegistry.length = 0;
  _proControlWasPressed = false;
  _proTouchActive = false;
  _activeModal = null;
  Object.assign(_autoLayout, { nextX: 20, nextY: 20, rightEdge: 20 });
}

// The frame number used to tell whether a control was already drawn this frame.
function _pcFrame() {
  const inst = _pcInstance();
  if (inst && typeof inst.frameCount === 'number') return inst.frameCount;
  return typeof frameCount === 'number' ? frameCount : 0;
}

// Draw one control the way the library does: skip it when hidden or
// destroyed, and dim it when disabled.
function _pcRender(c) {
  if (c._destroyed || !c.visible) { c._drawnFrame = _pcFrame(); return; }
  c.draw();
}

// ProControls.draw(): draw every control not yet drawn this frame. The
// post-draw hook calls it, and GameObjects calls it between its world and the
// sketch's drawOnTop(). Calling it twice in one frame draws nothing twice.
function _pcDrawAll() {
  const f = _pcFrame();
  for (const c of [..._proControlRegistry]) {
    if (c._drawnFrame !== f && c !== _globalStatusPanel) _pcRender(c);
  }
  if (_activeModal && _activeModal._drawnFrame !== f) _pcRender(_activeModal);
  if (_globalStatusPanel && _globalStatusPanel._drawnFrame !== f) _pcRender(_globalStatusPanel);
}

// p5 lifecycle hooks only cover pre/post draw, not input events, so a single
// pre-draw hook turns p5's mouse state into press / move / release / wheel.

function _proControlPreHook() {
  // p5 1.x calls hooks with this === window in global mode.
  const inst = (this && this !== globalThis && typeof this === 'object' && 'frameCount' in this) ? this : p5.instance;
  if (inst) _pcP5 = inst;

  // One-time canvas setup
  if (!_proControlWired) {
    _proControlWired = true;
    const canvas = inst?.canvas ?? document.querySelector('canvas');
    if (canvas) {
      canvas.style.touchAction = 'none';
      // Wheel has no p5 global for delta, so queue it via native listener
      canvas.addEventListener('wheel', e => {
        _analogWheelQ.push(e);
        e.preventDefault();
      }, { passive: false });

      // Native touch → sketch-coordinate tracking.
      // p5's touch→mouseX/mouseY mapping is unreliable on iOS Safari, so we
      // track touches ourselves and inject into p5 globals each frame.
      const p5inst = inst;
      const _touchPos = (touch) => {
        const rect = canvas.getBoundingClientRect();
        const sx = (canvas.scrollWidth  || rect.width)  / (p5inst?.width  || rect.width)  || 1;
        const sy = (canvas.scrollHeight || rect.height) / (p5inst?.height || rect.height) || 1;
        return {
          x: (touch.clientX - rect.left) / sx,
          y: (touch.clientY - rect.top)  / sy,
        };
      };
      canvas.addEventListener('touchstart', e => {
        if (e.touches.length > 0) {
          const p = _touchPos(e.touches[0]);
          _proTouchX = p.x; _proTouchY = p.y; _proTouchActive = true;
        }
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchmove', e => {
        if (e.touches.length > 0) {
          const p = _touchPos(e.touches[0]);
          _proTouchX = p.x; _proTouchY = p.y;
        }
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchend', e => {
        _proTouchActive = false;
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchcancel', () => { _proTouchActive = false; });
    }
  }

  // Inject touch state into p5 globals so all control code sees touch as mouse
  if (_proTouchActive) {
    try { this.mouseX = _proTouchX; this.mouseY = _proTouchY; } catch (_) {}
    try { window.mouseX = _proTouchX; window.mouseY = _proTouchY; } catch (_) {}
  }

  // Resolve auto-placement for any controls still pending, in creation order.
  // This runs after all setup() constructors have finished so width/height are final.
  for (const c of _proControlRegistry) {
    if (c._autoPlacePending) c._resolveAutoPlace();
  }

  const targets = _activeModal ? [_activeModal] : [..._proControlRegistry];

  // Dispatch hover / drag (safe to call every frame — uses current mouseX/mouseY)
  for (const c of targets) c.mouseMoved();

  // Detect press / release edge transitions — union of touch and mouse state
  const down = _proTouchActive || mouseIsPressed;
  if (down && !_proControlWasPressed) {
    for (const c of targets) c.mousePressed();
  } else if (!down && _proControlWasPressed) {
    for (const c of targets) c.mouseReleased();
  }
  _proControlWasPressed = down;

  // Advance spring-back animations (always — so panels don't freeze mid-spring)
  for (const c of [..._proControlRegistry]) c._tickSpring();

  // Drain wheel queue
  for (const e of _analogWheelQ) {
    for (const c of targets) c.mouseWheel(e);
  }
  _analogWheelQ.length = 0;
}

// p5 2.x add-on API first, then p5 1.x registerMethod.
if (typeof p5 !== 'undefined' && typeof p5.registerAddon === 'function') {
  p5.registerAddon(function (_p5, _fn, lifecycles) {
    lifecycles.predraw  = function () { _proControlPreHook.call(this); };
    lifecycles.postdraw = function () { _pcDrawAll.call(this); };
  });
} else if (typeof p5 !== 'undefined' && p5.prototype && typeof p5.prototype.registerMethod === 'function') {
  p5.prototype.registerMethod('pre',  _proControlPreHook);
  p5.prototype.registerMethod('post', _pcDrawAll);
} else {
  _pcWarn('p5.js was not found, so controls will not draw or respond. Load p5.js in a <script> tag before ProControls.js.');
}

// ─── Events ──────────────────────────────────────────────────────────────────
// on(event, fn) / off(event, [fn]) / once(event, fn), several handlers per
// event. Event names have no "on" and are lowerCamel. Options such as
// { onChange: fn } are shortcuts that call on().

// Events that also reach the control's panel, carrying the original
// (value, control) so panel.on('change', fn) learns which child moved.
const _PC_BUBBLING = new Set(['change', 'release', 'press']);

// The retired property form: ctrl.onChange = fn still works, with a warning.
const _PC_PROPERTY_EVENTS = {
  onChange: 'change', onRelease: 'release', onPress: 'press', onClick: 'click',
  onButton: 'button', onSubmit: 'submit', onSelect: 'select',
  onChangeX: 'changeX', onChangeY: 'changeY', onHover: 'hover',
};

const _PC_VALUE_ARGS = ['value', 'control'];

// Shared event declarations.
const _PC_EV = {
  change:  { label: 'While it moves', args: _PC_VALUE_ARGS, help: 'Fires every time the value changes while the person moves the control.' },
  release: { label: 'When let go',    args: _PC_VALUE_ARGS, help: 'Fires once when the person lets go of the control.' },
  press:   { label: 'When pressed',   args: _PC_VALUE_ARGS, help: 'Fires when the person presses the control.' },
};
const _PC_EV_MOVING  = { change: _PC_EV.change, release: _PC_EV.release };
const _PC_EV_BUTTON  = {
  press:   _PC_EV.press,
  change:  { label: 'When the value changes', args: _PC_VALUE_ARGS, help: 'Fires with the new value when a press changes it.' },
  release: _PC_EV.release,
};

// Shared property declarations.
const _PC_P_RANGE = {
  min:   { kind: 'number', label: 'Min',   def: 0 },
  max:   { kind: 'number', label: 'Max',   def: 1 },
  value: { kind: 'number', label: 'Value', def: 0 },
  step:  { kind: 'number', label: 'Step',  def: 0, help: 'Snap to multiples of this; 0 means no snapping.' },
  scale: { kind: 'select', label: 'Scale', def: 'linear', options: ['linear', 'log'], help: 'log needs min above 0.' },
};
const _PC_P_SPRING = {
  springBack:     { kind: 'bool',   label: 'Spring back',     def: false },
  springDuration: { kind: 'number', label: 'Spring seconds',  def: 1 },
  springDefault:  { kind: 'number', label: 'Spring to',       def: null, help: 'Value it returns to; defaults to the starting value.' },
};
const _PC_P_READOUT = {
  readout:     { kind: 'select', label: 'Readout',      def: 'raw', options: ['raw', 'percent', 'db'] },
  decimals:    { kind: 'number', label: 'Decimals',     def: 2 },
  showReadout: { kind: 'bool',   label: 'Show readout', def: true },
};
const _PC_P_SIZE = (w, h) => ({
  width:  { kind: 'number', label: 'Width',  def: w, min: 0, max: 4000, step: 1, help: 'Width in pixels.' },
  height: { kind: 'number', label: 'Height', def: h, min: 0, max: 4000, step: 1, help: 'Height in pixels.' },
});
const _PC_P_WINDOW = {
  movable:     { kind: 'bool', label: 'Movable',     def: true, help: 'The title bar drags the panel.' },
  resizable:   { kind: 'bool', label: 'Resizable',   def: false, help: 'A grip in the corner changes the size.' },
  minimizable: { kind: 'bool', label: 'Minimizable', def: true, help: 'The title bar can collapse the panel.' },
  minimized:   { kind: 'bool', label: 'Minimized',   def: false, help: 'Start collapsed.' },
};

// Palette card for power5.cc. The value is plain data (power5 copies it
// with structuredClone). extra may set tags (search words) and place: false.
function _pcAbout(label, icon, category, help, docs, size, extra) {
  return Object.assign({ label, icon, category, help, docs, size }, extra || {});
}

// ─── Base ────────────────────────────────────────────────────────────────────

class ProControl {
  // Events this class fires, keyed by event name. on() warns about any other name.
  static events = _PC_EV_MOVING;

  // Options this class accepts, for interface designers such as power5.cc.
  // Kinds: number, bool, color, select (with options), text, angle.
  // text with list: true is a list of words; text with json: true holds JSON.
  static properties = {
    name:     { kind: 'text',   label: 'Name',     def: '',    help: 'How code finds the control: panel.name, panel.values.name.' },
    label:    { kind: 'text',   label: 'Label',    def: '' },
    x:        { kind: 'number', label: 'X',        def: 20 },
    y:        { kind: 'number', label: 'Y',        def: 20 },
    disabled: { kind: 'bool',   label: 'Disabled', def: false },
    visible:  { kind: 'bool',   label: 'Visible',  def: true },
  };

  constructor(opts = {}) {
    // x/y: if neither is provided, auto-placement resolves lazily on first
    // access (after the subclass constructor sets the final width/height).
    if (opts.x === undefined && opts.y === undefined) {
      this._x = 0; this._y = 0;
      this._autoPlacePending = true;
    } else {
      this._x = opts.x ?? 20; this._y = opts.y ?? 20;
      this._autoPlacePending = false;
    }
    this._handlers     = {};
    this._propHandlers = {};
    this._parentPanel  = null;
    this.min      = opts.min      ?? 0;
    this.max      = opts.max      ?? 1;
    this.step     = opts.step     ?? 0;
    const v0 = opts.value !== undefined ? opts.value : this.min;
    this._value   = typeof v0 === 'number' ? Math.max(this.min, Math.min(this.max, v0)) : v0;
    this.label    = opts.label    ?? '';

    // name: explicit > lowerCamel label > lowerCamel class name + counter
    const legacyLabel = this.label.replace(/[^a-zA-Z0-9]/g, '');
    if (opts.name !== undefined) {
      this.name = opts.name;
    } else if (legacyLabel) {
      this.name = _pcLowerCamel(this.label);
      this._legacyName = legacyLabel;
    } else {
      const cn = this.constructor.name;
      _proControlNameCounters[cn] = (_proControlNameCounters[cn] ?? 0) + 1;
      this.name = _pcLowerFirstWord(cn) + _proControlNameCounters[cn];
      this._legacyName = cn + _proControlNameCounters[cn];
    }
    this.disabled = opts.disabled ?? false;
    this._visible = opts.visible !== false;
    this.scale    = opts.scale    ?? 'linear'; // 'linear' | 'log' (log requires min > 0)
    const base    = ProControlThemes[ControlStyle] ?? ProControlThemes.black;
    this.theme    = Object.assign({}, base, opts.theme ?? {});
    this._hovered = false;
    this._active  = false;

    this.springBack     = opts.springBack     ?? false;
    this.springDuration = opts.springDuration ?? 1.0;
    this._springActive  = false;
    this._springStartMs = 0;
    this._springFrom    = null;
    this._springDefault  = opts.springDefault ?? this._value; // subclasses may override
    this._lastPressTime  = -9999;

    this._takeHandlers(opts);
    _proControlRegistry.push(this);
  }

  // { onChange: fn, onRelease: fn, … } → on('change', fn), on('release', fn) …
  _takeHandlers(opts) {
    for (const key of Object.keys(opts)) {
      if (!/^on[A-Z]/.test(key) || typeof opts[key] !== 'function') continue;
      this.on(key[2].toLowerCase() + key.slice(3), opts[key]);
    }
  }

  _setPropHandler(event, fn) {
    const old = this._propHandlers[event];
    if (old) this.off(event, old);
    this._propHandlers[event] = typeof fn === 'function' ? fn : null;
    if (typeof fn === 'function') this.on(event, fn);
  }

  // ── value ───────────────────────────────────────────────────────────────
  get value()  { return this._value; }
  set value(v) { this._value = this.step > 0 ? _pcSnap(v, this.step, this.min, this.max) : v; }

  // The panel (or MultiSlider / MultiDial / ModalPanel) holding this control, or null.
  get panel() { return this._parentPanel ?? null; }

  // ── visible / disabled ──────────────────────────────────────────────────
  get visible()  { return this._visible !== false; }
  set visible(v) {
    this._visible = !!v;
    if (!v) { this._hovered = false; this._active = false; }
  }
  show() { this.visible = true;  return this; }
  hide() { this.visible = false; return this; }

  // A control's own setting. A disabled panel makes its children act disabled
  // without changing this, so they come back as they were.
  get disabled()  { return !!this._disabled; }
  set disabled(v) {
    this._disabled = !!v;
    if (v) { this._hovered = false; }
  }

  _ancestorDisabled() {
    for (let p = this._parentPanel; p; p = p._parentPanel) if (p._disabled) return true;
    return false;
  }
  _isDisabled() { return !!this._disabled || this._ancestorDisabled(); }

  // ── events ──────────────────────────────────────────────────────────────
  on(event, fn) {
    if (typeof fn !== 'function') {
      _pcWarn(`${_pcWho(this)}.on('${event}', …) needs a function as its second argument. Pass the function itself, as in on('${event}', myFunction), without ().`,
        `on-fn:${this.constructor.name}:${event}`);
      return this;
    }
    this._checkEvent(event);
    (this._handlers[event] ??= []).push({ fn, once: false });
    return this;
  }

  once(event, fn) {
    if (typeof fn !== 'function') return this.on(event, fn);
    this._checkEvent(event);
    (this._handlers[event] ??= []).push({ fn, once: true });
    return this;
  }

  off(event, fn) {
    if (event === undefined) { this._handlers = {}; this._propHandlers = {}; return this; }
    const list = this._handlers[event];
    if (!list) return this;
    if (fn === undefined) {
      delete this._handlers[event];
      delete this._propHandlers[event];
    } else {
      this._handlers[event] = list.filter(h => h.fn !== fn);
      if (this._propHandlers[event] === fn) this._propHandlers[event] = null;
    }
    return this;
  }

  _checkEvent(event) {
    const events = this.constructor.events ?? {};
    if (event in events) return;
    const cn = this.constructor.name;
    const names = Object.keys(events);
    const guess = _pcSuggest(event, names);
    if (guess) {
      _pcWarn(`${cn} has no event '${event}'. Did you mean '${guess}'?`, `event:${cn}:${event}`);
    } else if (names.length) {
      _pcWarn(`${cn} has no event '${event}'. Its events are ${names.map(n => `'${n}'`).join(', ')}.`, `event:${cn}:${event}`);
    } else {
      _pcWarn(`${cn} has no event '${event}'. ${cn} only displays, so it fires no events.`, `event:${cn}:${event}`);
    }
  }

  // Fire an event on this control. Disabled and destroyed controls fire nothing.
  _emit(event, ...args) {
    if (this._destroyed || this._isDisabled()) return;
    if (event === 'change') this._updateBoundData();
    this._deliver(event, args);
  }

  _deliver(event, args) {
    const list = this._handlers[event];
    if (list && list.length) {
      for (const h of [...list]) {
        if (h.once) this._handlers[event] = this._handlers[event].filter(x => x !== h);
        try {
          h.fn.apply(this, args);
        } catch (err) {
          _pcError(`the '${event}' handler on ${_pcWho(this)} threw an error: ${err?.message ?? err}. Check that function; it is shown once here.`,
            `throw:${event}:${h.fn}`, err);
        }
      }
    }
    const p = this._parentPanel;
    if (p && _PC_BUBBLING.has(event)) p._childEvent(event, args);
  }

  // An event from a child: same arguments, so the handler sees the child.
  _childEvent(event, args) {
    if (this._destroyed) return;
    if (event === 'change') this._updateBoundData();
    this._deliver(event, args);
  }

  _fireChange()  { this._emit('change',  this.value, this); }
  _fireRelease() { this._emit('release', this.value, this); }
  _firePress()   { this._emit('press',   this.value, this); }

  // ── lifetime ────────────────────────────────────────────────────────────
  // destroy(): deregister the control and stop drawing it for good.
  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    const i = _proControlRegistry.indexOf(this);
    if (i !== -1) _proControlRegistry.splice(i, 1);
    if (this._parentPanel && this._parentPanel._removeChild) this._parentPanel._removeChild(this);
    if (_activeModal === this) _activeModal = null;
    this._hovered = false;
    this._active  = false;
  }

  // remove() with no argument is the same as destroy(). Panel.remove(child)
  // takes a child out of a panel instead.
  remove(child) {
    if (child === undefined) return this.destroy();
    _pcWarn(`${this.constructor.name}.remove(child) only works on a panel. Call child.destroy() to delete a control, or panel.remove(child) to take it out of its panel.`,
      `remove-arg:${this.constructor.name}`);
  }

  // Deregister without destroying — used when a panel adopts a control.
  _detach() {
    const i = _proControlRegistry.indexOf(this);
    if (i !== -1) _proControlRegistry.splice(i, 1);
  }

  // ── placement ───────────────────────────────────────────────────────────
  get x() { if (this._autoPlacePending) this._resolveAutoPlace(); return this._x; }
  set x(v) { this._autoPlacePending = false; this._x = v; }
  get y() { if (this._autoPlacePending) this._resolveAutoPlace(); return this._y; }
  set y(v) { this._autoPlacePending = false; this._y = v; }

  _resolveAutoPlace() {
    // Check if this control is being added to a panel
    if (this._parentPanel && this._parentPanel._autoLayout) {
      const panelIntWidth = this._parentPanel.width - 16;   // account for padding
      const panelIntHeight = this._parentPanel.height - 20;  // account for title bar and padding
      const { x, y } = _autoNext(this.width, this.height, this._parentPanel._autoLayout, panelIntWidth, panelIntHeight);
      this._x = this._parentPanel.x + x;
      this._y = this._parentPanel.y + this._parentPanel._titleH + y;
    } else {
      // Use global canvas auto-layout
      const { x, y } = _autoNext(this.width, this.height);
      this._x = x;
      this._y = y;
    }
    this._autoPlacePending = false;
  }

  // Set position after instantiation (backwards compatibility with p5 controls)
  position(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  _isDoubleClick() {
    const now = millis();
    const dt  = now - this._lastPressTime;
    this._lastPressTime = now;
    if (dt < 350) { this._lastPressTime = -9999; return true; }
    return false;
  }

  // Map value (or v) to [0,1]
  _norm(v = this.value) {
    if (this.scale === 'log') {
      return Math.log(v / this.min) / Math.log(this.max / this.min);
    }
    return (v - this.min) / (this.max - this.min);
  }

  // Map n in [0,1] to [min,max], snapped to step when one is set
  _fromNorm(n) {
    n = constrain(n, 0, 1);
    const v = this.scale === 'log'
      ? this.min * Math.pow(this.max / this.min, n)
      : this.min + n * (this.max - this.min);
    return this.step > 0 ? _pcSnap(v, this.step, this.min, this.max) : v;
  }

  _cloneOpts() {
    return {
      x:              this.x,
      y:              this.y,
      min:            this.min,
      max:            this.max,
      step:           this.step || undefined,
      value:          this.value,
      label:          this.label,
      name:           this.name,
      disabled:       this.disabled,
      visible:        this.visible,
      scale:          this.scale,
      theme:          Object.assign({}, this.theme),
      springBack:     this.springBack,
      springDuration: this.springDuration,
      springDefault:  this._springDefault,
    };
  }

  // A copy with the same options and the same event handlers.
  clone() {
    const opts = this._cloneOpts();
    for (const k of Object.keys(opts)) if (/^on[A-Z]/.test(k)) delete opts[k];
    opts.disabled ??= this.disabled;
    opts.visible  ??= this.visible;
    const copy = new this.constructor(opts);
    _pcCopyHandlers(this, copy);
    return copy;
  }

  // ⚠️ EXPERIMENTAL: bind(dataObj, fieldName)
  // Two-way data binding with reactive updates.
  // - Single-data controls: bind(obj, 'fieldName') required
  // - Multi-data controls: bind(obj) with auto field matching
  // This API is experimental and subject to change.
  bind(dataObj, fieldName) {
    // Store binding metadata even if dataObj is null
    this._boundData = dataObj;
    this._boundField = fieldName;

    if (fieldName === undefined) {
      const fields = this._getBindingFields();
      if (fields && typeof fields === 'object') {
        this._boundFields = fields; // {fieldName: controlProperty}
      } else if (!fields) {
        // null/undefined → single-field control
        this._boundField = this._getPrimaryProperty();
      }
      // fields === true → dynamic multi-field; _initSync override handles it
    }

    // Bi-directional init on the raw object BEFORE the Proxy is installed.
    // Data key present  → copy into control (silent, no onChange).
    // Data key missing  → copy control value into data object.
    if (dataObj) this._initSync(dataObj);

    // Wrap data object in Proxy for reactive updates
    this._setupReactiveBinding();

    return this;
  }

  _setupReactiveBinding() {
    if (!this._boundData) return;
    const self    = this;
    const dataObj = this._boundData;

    // Install a getter/setter on the original object so writes to the user's
    // variable (e.g. myData.volume = 0.5) are intercepted without requiring
    // them to hold a proxy reference.
    const makeReactive = (field, onSet) => {
      let _val = dataObj[field];
      Object.defineProperty(dataObj, field, {
        get()  { return _val; },
        set(v) { _val = v; if (!self._syncingToData) onSet(v); },
        configurable: true,
        enumerable:   true,
      });
    };

    if (this._boundField) {
      const pp = this._getPrimaryProperty();
      makeReactive(this._boundField, v => {
        if (self[pp] !== undefined) self[pp] = v;
      });
    } else if (this._boundFields) {
      for (const [field, controlProp] of Object.entries(this._boundFields)) {
        const cp = controlProp;
        makeReactive(field, v => {
          if (typeof self[cp] !== 'function') self[cp] = v;
        });
      }
    }
  }

  _getBindingFields() {
    // Override in subclasses that support auto field matching (multi-data controls)
    return null;
  }

  _initSync(dataObj) {
    if (this._boundField) {
      const field = this._boundField;
      const pp    = this._getPrimaryProperty();
      if (dataObj[field] !== undefined) {
        this[pp] = dataObj[field];         // data → control
      } else {
        const v = this[pp];
        if (v !== undefined) dataObj[field] = v;  // control → data
      }
    } else if (this._boundFields) {
      for (const [field, controlProp] of Object.entries(this._boundFields)) {
        if (dataObj[field] !== undefined) {
          if (typeof this[controlProp] !== 'function') this[controlProp] = dataObj[field];
        } else {
          const v = this[controlProp];
          if (typeof v !== 'function' && v !== undefined) dataObj[field] = v;
        }
      }
    }
  }

  _getPrimaryProperty() {
    // Override in subclasses where 'value' is not the primary bindable property
    return 'value';
  }

  _updateBoundData() {
    if (!this._boundData || this._syncingToData) return;
    this._syncingToData = true;
    if (this._boundField) {
      const v = this[this._getPrimaryProperty()];
      if (v !== undefined) this._boundData[this._boundField] = v;
    } else if (this._boundFields) {
      for (const [field, prop] of Object.entries(this._boundFields)) {
        const v = this[prop];
        if (typeof v !== 'function' && v !== undefined) this._boundData[field] = v;
      }
    }
    this._syncingToData = false;
  }

  _drawPanel(x, y, w, h, r = 4) {
    push();
    fill(this.theme.panel);
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    rect(x, y, w, h, r);
    pop();
  }

  _drawLabel(cx, y, txt = this.label) {
    if (!txt) return;
    push();
    noStroke();
    fill(this.theme.label);
    textSize(10);
    textAlign(CENTER, TOP);
    if (this.theme.font) textFont(this.theme.font);
    text(txt, cx, y);
    pop();
  }

  // `decimals` applies to every readout format when the caller sets it
  // explicitly. When it is left at its default, each format keeps its own
  // historical precision (dB 1dp, percent 1dp / 0dp for RangeSlider).
  _readoutDecimals(fallback) {
    return this._decimalsSet ? this.decimals : fallback;
  }

  // step without decimals: show as many decimals as the step has.
  _applyStepDecimals(opts) {
    if (this.step > 0 && opts.decimals === undefined) this.decimals = _pcStepDecimals(this.step);
  }

  _drawReadout(cx, y, txt) {
    push();
    const pad = 4;
    textSize(9);
    if (this.theme.font) textFont(this.theme.font);
    const w = textWidth(txt) + pad * 2;
    noStroke();
    fill(this.theme.readoutBg);
    rect(cx - w / 2, y, w, 11, 2);
    fill(this.theme.readout);
    textAlign(CENTER, TOP);
    text(txt, cx, y + 1);
    pop();
  }

  _drawTooltip(cx, y, txt) {
    push();
    textSize(10);
    if (this.theme.font) textFont(this.theme.font);
    const pad = 6;
    const tw  = textWidth(txt) + pad * 2;
    const th  = 18;
    fill(this.theme.tooltipBg);
    noStroke();
    rect(cx - tw / 2, y - th - 4, tw, th, 3);
    fill(this.theme.tooltip);
    textAlign(CENTER, CENTER);
    text(txt, cx, y - th / 2 - 4);
    pop();
  }

  // Dim the control. Inside a disabled panel the panel dims everything once.
  _drawDisabled(x, y, w, h) {
    this._overlayDrawn = true;
    if (this._ancestorDisabled()) return;
    push();
    noStroke();
    fill(this.theme.disabledOverlay);
    rect(x, y, w, h, 4);
    pop();
  }

  // Area dimmed for a disabled control that has no overlay of its own.
  _bounds() {
    const w = this.width ?? this.size ?? 0;
    const h = this._panelH ? this._panelH() : (this.height ?? this.size ?? 0);
    return { x: this.x, y: this.y, w, h };
  }

  // Called at the top of every concrete draw() so the post-draw hook and
  // ProControls.draw() don't render the control a second time this frame.
  _markDrawn() { this._drawnFrame = _pcFrame(); }

  // ── Spring-back ───────────────────────────────────────────────────────────
  // Continuously animates value back to _springDefault after release.
  // Subclasses with non-value state (XYPad, Switch, Rotary) override these.

  _startSpring() {
    if (!this.springBack || this._springDefault === null) return;
    this._springActive  = true;
    this._springStartMs = millis();
    this._springFrom    = this.value;
  }

  _cancelSpring() {
    this._springActive = false;
  }

  _tickSpring() {
    if (!this._springActive) return;
    const t    = Math.min((millis() - this._springStartMs) / 1000 / this.springDuration, 1);
    const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out
    this.value = lerp(this._springFrom, this._springDefault, ease);
    this._fireChange();
    if (t >= 1) {
      this.value         = this._springDefault;
      this._springActive = false;
    }
  }

  // Return mouse coordinates normalized to panel-local space.
  // When a control is inside a Panel, globalThis._panelOffset holds the panel's
  // screen-space origin. Subtracting it converts screen-space mouseX/mouseY into
  // the same coordinate space as this.x / this.y (panel-relative), so all
  // hit-detection helpers can compare against geometry without extra adjustments.
  _mx() { const o = globalThis._panelOffset; return o ? mouseX - o.x : mouseX; }
  _my() { const o = globalThis._panelOffset; return o ? mouseY - o.y : mouseY; }

  // Returns true if no higher-z windowed control (registered later, drawn on top)
  // also has a title bar covering (mx, my). Used to give drag priority to the topmost window.
  _isTopWindowAt(mx, my) {
    const myIdx = _proControlRegistry.indexOf(this);
    return !_proControlRegistry.slice(myIdx + 1).some(c =>
      c._visible !== false && c.movable && c._titleH > 0 &&
      mx >= c.x && mx <= c.x + c.width &&
      my >= c.y && my < c.y + c._titleH
    );
  }

  // Subclasses override these
  draw()          {}
  mousePressed()  {}
  mouseReleased() {}
  mouseMoved()    {}
  mouseWheel(_e)  {}
}

function _pcCopyHandlers(from, to) {
  for (const [event, list] of Object.entries(from._handlers)) {
    to._handlers[event] = list.map(h => ({ ...h }));
  }
  Object.assign(to._propHandlers, from._propHandlers);
}

// ctrl.onChange = fn (and onRelease, onClick, …): the retired property form.
for (const [prop, event] of Object.entries(_PC_PROPERTY_EVENTS)) {
  Object.defineProperty(ProControl.prototype, prop, {
    configurable: true,
    get() { return this._propHandlers?.[event] ?? null; },
    set(fn) {
      _pcWarn(`setting control.${prop} = fn is being retired. Use control.on('${event}', fn) instead.`, `prop:${prop}`);
      this._setPropHandler(event, fn);
    },
  });
}

// Every class gets the same gatekeeping around its own draw and input methods:
// hidden and destroyed controls neither draw nor respond, disabled controls
// draw dimmed and ignore the mouse, and a disabled control with no overlay of
// its own is dimmed here.
function _pcGuard(cls) {
  const proto = cls.prototype;
  const own = name => Object.prototype.hasOwnProperty.call(proto, name);

  if (own('draw')) {
    const draw = proto.draw;
    proto.draw = function () {
      if (this._destroyed || !this.visible) { this._drawnFrame = _pcFrame(); return; }
      const outer = !this._inDraw;
      // Controls draw in radians; the sketch's own angleMode is put back after.
      const sketchMode = outer ? _pcInstance()?._angleMode : undefined;
      if (outer) {
        this._inDraw = true;
        this._overlayDrawn = false;
        if (sketchMode && sketchMode !== RADIANS) angleMode(RADIANS);
      }
      try {
        return draw.apply(this, arguments);
      } finally {
        if (outer) {
          this._inDraw = false;
          if (!this._overlayDrawn && this._isDisabled() && !this._ancestorDisabled()) {
            const b = this._bounds();
            if (b && b.w > 0 && b.h > 0) this._drawDisabled(b.x, b.y, b.w, b.h);
          }
          if (sketchMode && sketchMode !== RADIANS) angleMode(sketchMode);
        }
      }
    };
  }
  for (const name of ['mousePressed', 'mouseWheel']) {
    if (!own(name)) continue;
    const fn = proto[name];
    proto[name] = function () {
      if (this._destroyed || !this.visible || this._isDisabled()) return;
      return fn.apply(this, arguments);
    };
  }
  if (own('mouseMoved')) {
    const fn = proto.mouseMoved;
    proto.mouseMoved = function () {
      if (this._destroyed || !this.visible) return;
      if (this._isDisabled()) { this._hovered = false; return; }
      return fn.apply(this, arguments);
    };
  }
  if (own('mouseReleased')) {
    // Still runs while disabled so a drag in progress ends; _emit stays quiet.
    const fn = proto.mouseReleased;
    proto.mouseReleased = function () {
      if (this._destroyed || !this.visible) return;
      return fn.apply(this, arguments);
    };
  }
}

// ─── Containers: members by name ─────────────────────────────────────────────
// panel.add(ctrl) makes panel[ctrl.name] return it; MultiSlider and MultiDial
// do the same for their children. A name that clashes with a member of the
// container warns once and is not set.

function _pcLinkName(container, child) {
  const keys = container._nameKeys ??= new Map();
  const name = child.name;
  const cn = container.constructor.name;
  if (typeof name === 'string' && name && !/^\d+$/.test(name)) {
    if (keys.has(name)) {
      if (keys.get(name) !== child) {
        _pcWarn(`two controls in this ${cn} are named '${name}', so ${cn.toLowerCase()}.${name} only finds the first. Give each control its own name.`,
          `dupname:${cn}:${name}`);
      }
    } else if (name in container) {
      _pcWarn(`a control named '${name}' can't be reached as ${cn.toLowerCase()}.${name}, because ${cn} already has a member called '${name}'. Give the control another name, such as name: '${name}Control'.`,
        `clash:${cn}:${name}`);
    } else {
      keys.set(name, child);
      Object.defineProperty(container, name, { configurable: true, enumerable: false, get() { return child; } });
    }
  }
  const legacy = child._legacyName;
  if (legacy && legacy !== name && !/^\d+$/.test(legacy) && !keys.has(legacy) && !(legacy in container)) {
    keys.set(legacy, child);
    Object.defineProperty(container, legacy, {
      configurable: true, enumerable: false,
      get() {
        _pcWarnLegacyName(legacy, child.name);
        return child;
      },
    });
  }
}

function _pcUnlinkName(container, child) {
  const keys = container._nameKeys;
  if (!keys) return;
  for (const [k, c] of [...keys]) {
    if (c !== child) continue;
    keys.delete(k);
    delete container[k];
  }
}

function _pcWarnLegacyName(oldName, newName) {
  _pcWarn(`'${oldName}' is the old style of name. Use '${newName}' instead; default names are now lowerCamel.`, `legacy:${oldName}`);
}

// Find a child by name, accepting the old style of name with a warning.
function _pcFindChild(children, name) {
  const hit = children.find(c => c.name === name);
  if (hit) return hit;
  const old = children.find(c => c._legacyName === name && c.name !== name);
  if (old) _pcWarnLegacyName(name, old.name);
  return old ?? null;
}

// container.values = { name: value }: change only the names listed, quietly.
function _pcSetValues(container, obj) {
  const cn = container.constructor.name;
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    _pcWarn(`${cn.toLowerCase()}.values needs an object of names and values, such as { freq: 440 }. Pass an object.`, `values-type:${cn}`);
    return;
  }
  for (const [name, v] of Object.entries(obj)) {
    const child = _pcFindChild(container._children, name);
    if (!child) {
      const names = container._children.map(c => c.name).filter(Boolean);
      _pcWarn(`this ${cn} has no control named '${name}', so that value was skipped. Its names are ${names.map(n => `'${n}'`).join(', ') || '(none yet)'}.`,
        `values-missing:${cn}:${name}`);
      continue;
    }
    child.value = v;
  }
}

// Controls whose value belongs in panel.values.
function _pcHasValue(c) {
  return c.constructor.inValues !== false;
}

// ─── Slider ──────────────────────────────────────────────────────────────────

class AnalogSlider extends ProControl {
  static about = _pcAbout('Fader', '▮', 'Sliders & Dials',
    'A vertical fader. Drag the cap, or scroll the wheel, to change one number.',
    'https://procontrols.org/docs/slidersHelp.html#slider',
    { width: 56, height: 180 }, { tags: ['slider', 'fader', 'volume'] });
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    ..._PC_P_RANGE,
    ..._PC_P_READOUT,
    horizontal: { kind: 'bool',   label: 'Horizontal', def: false },
    style:      { kind: 'select', label: 'Style',      def: 'knob', options: ['knob', 'wheel', 'button'] },
    showScale:  { kind: 'bool',   label: 'Show scale', def: true },
    showFader:  { kind: 'bool',   label: 'Show fader', def: true },
    ..._PC_P_SIZE(null, null),
    ..._PC_P_SPRING,
  };

  constructor(opts = {}) {
    super(opts);
    this.readout     = opts.readout     ?? 'raw';  // 'raw' | 'percent' | 'db'
    this.showReadout = opts.showReadout ?? true;   // false → hide value box, shrink panel
    this.decimals    = opts.decimals    ?? 2;
    this._decimalsSet = opts.decimals !== undefined;
    this._applyStepDecimals(opts);
    this.horizontal  = opts.horizontal  ?? false;
    this.style       = opts.style ?? 'knob';       // 'knob' | 'wheel' | 'button'

    // internal
    this._capH      = this.style === 'button' ? 20 : 24;
    this._trackPad  = this._capH / 2 + 2;
    this._dragStart = null;

    if (this.horizontal) {
      this.showScale = opts.showScale ?? false;
      this.showFader = opts.showFader ?? true;
      this.width     = opts.width  ?? 180;
      this.height    = opts.height ?? (this.showReadout ? 44 : 32);
    } else {
      const isSpecial = this.style !== 'knob';
      this.showScale = opts.showScale ?? !isSpecial;
      this.showFader = opts.showFader ?? true;
      this.height    = opts.height ?? (this.showReadout ? 180 : 166);
      if (opts.width !== undefined) {
        this.width = opts.width;
      } else if (this.style === 'wheel') {
        this.width = 50;
      } else if (this.showScale) {
        // Auto-size width so scale labels fit inside the panel.
        const charPx   = 4;
        const txtOff   = 12;
        const rPad     = 4;
        const maxChars = Math.max(
          (this.min).toFixed(1).length,
          (this.max).toFixed(1).length
        );
        this.width = Math.max(44, Math.ceil((txtOff + maxChars * charPx + rPad) * 2));
      } else {
        this.width = 40;
      }
    }
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      readout:     this.readout,
      showReadout: this.showReadout,
      decimals:   this._decimalsSet ? this.decimals : undefined,
      horizontal: this.horizontal,
      style:      this.style,
      showScale:  this.showScale,
      showFader:  this.showFader,
      width:      this.width,
      height:     this.height,
    };
  }

  // ── geometry helpers ──────────────────────────────────────────────────────

  _trackX()  { return this.x + this.width / 2; }
  _trackTop()    { return this.y + this._trackPad; }
  _trackBottom() { return this.y + this.height - this._trackPad; }
  _trackLen()    { return this._trackBottom() - this._trackTop(); }

  // y-pixel for current value (0 = bottom, 1 = top)
  _capY() {
    return this._trackBottom() - this._norm() * this._trackLen();
  }

  // horizontal geometry
  _hTrackY()    { return this.y + this.height / 2; }
  _hTrackLeft() { return this.x + this._trackPad; }
  _hTrackRight(){ return this.x + this.width - this._trackPad; }
  _hTrackLen()  { return this._hTrackRight() - this._hTrackLeft(); }
  _hCapX()      { return this._hTrackLeft() + this._norm() * this._hTrackLen(); }

  // ── readout formatting ────────────────────────────────────────────────────

  _formatReadout() {
    const v = this.value;
    switch (this.readout) {
      case 'percent':
        return nf(this._norm() * 100, 1, this._readoutDecimals(1)) + '%';
      case 'db': {
        if (v <= this.min) return '-∞';
        const db = 20 * Math.log10(v / this.max);
        return nf(db, 1, this._readoutDecimals(1)) + ' dB';
      }
      default:
        return nf(v, 1, this.decimals);
    }
  }

  // ── drawing ───────────────────────────────────────────────────────────────

  draw() {
    this._markDrawn();
    if (this.horizontal) { this._drawHorizontal(); } else { this._drawVertical(); }
  }

  _drawVertical() {
    if (this.style === 'wheel')  { this._drawWheel();        return; }
    if (this.style === 'button') { this._drawButtonSlider(); return; }
    const cx = this._trackX();
    const { x, y, width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push();
      noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    const trackW = 6;
    const trackX = cx - trackW / 2;
    push();
    fill(this.theme.track);
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(trackX, this._trackTop(), trackW, this._trackLen(), 2);
    pop();

    if (this.showScale) this._drawScale(cx, trackW);
    if (this.showFader) this._drawCap(cx, this._capY());

    if (this.showReadout) this._drawReadout(cx, y + h - 12, this._formatReadout());
    this._drawLabel(cx, y + 2);

    if (this._active) this._drawTooltip(cx, this._capY(), this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawWheel() {
    const { x, y, width: w, height: h } = this;
    const cx   = this._trackX();
    const capY = this._capY();

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    const slotPad = 8;
    const slotX   = x + slotPad;
    const slotW   = w - slotPad * 2;
    const slotTop = this._trackTop();
    const slotH   = this._trackLen();
    const gc      = drawingContext;

    // Wheel body — clipped to slot
    gc.save();
    gc.beginPath();
    gc.rect(slotX, slotTop, slotW, slotH);
    gc.clip();

    const grad = gc.createLinearGradient(slotX, 0, slotX + slotW, 0);
    grad.addColorStop(0,    this.theme.capShadow);
    grad.addColorStop(0.18, this.theme.capBody);
    grad.addColorStop(0.42, this.theme.capHighlight);
    grad.addColorStop(0.58, this.theme.capHighlight);
    grad.addColorStop(0.82, this.theme.capBody);
    grad.addColorStop(1,    this.theme.capShadow);
    gc.fillStyle = grad;
    gc.fillRect(slotX, slotTop, slotW, slotH);

    // Horizontal ribs scrolling with position
    const ribSpacing = 8;
    const ribOffset  = ((capY - slotTop) % ribSpacing + ribSpacing) % ribSpacing;
    gc.lineWidth = 1;
    for (let ry = slotTop + ribOffset; ry < slotTop + slotH; ry += ribSpacing) {
      gc.beginPath(); gc.moveTo(slotX, ry); gc.lineTo(slotX + slotW, ry);
      gc.strokeStyle = 'rgba(0,0,0,0.22)'; gc.stroke();
      gc.beginPath(); gc.moveTo(slotX, ry + 1); gc.lineTo(slotX + slotW, ry + 1);
      gc.strokeStyle = 'rgba(255,255,255,0.16)'; gc.stroke();
    }

    // Accent ridge at current position
    gc.beginPath(); gc.moveTo(slotX, capY); gc.lineTo(slotX + slotW, capY);
    gc.strokeStyle = this.theme.capIndicator;
    gc.lineWidth   = 2;
    gc.globalAlpha = 0.9;
    gc.stroke();
    gc.globalAlpha = 1;

    gc.restore();

    // Overlays — slot border, rim lines, center notches
    gc.save();
    gc.strokeStyle = this.theme.trackStroke;
    gc.lineWidth   = 1;
    gc.strokeRect(slotX, slotTop, slotW, slotH);

    gc.strokeStyle = 'rgba(255,255,255,0.30)';
    gc.beginPath(); gc.moveTo(slotX + 1.5, slotTop + 2); gc.lineTo(slotX + 1.5, slotTop + slotH - 2); gc.stroke();
    gc.strokeStyle = 'rgba(0,0,0,0.22)';
    gc.beginPath(); gc.moveTo(slotX + slotW - 1.5, slotTop + 2); gc.lineTo(slotX + slotW - 1.5, slotTop + slotH - 2); gc.stroke();

    const midY = slotTop + slotH / 2;
    gc.strokeStyle = this.theme.capIndicator;
    gc.lineWidth   = 1.5;
    gc.beginPath(); gc.moveTo(x + 3, midY); gc.lineTo(slotX - 1, midY); gc.stroke();
    gc.beginPath(); gc.moveTo(slotX + slotW + 1, midY); gc.lineTo(x + w - 3, midY); gc.stroke();

    gc.restore();

    if (this.showReadout) this._drawReadout(cx, y + h - 12, this._formatReadout());
    this._drawLabel(cx, y + 2);
    if (this._active) this._drawTooltip(cx, capY, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawButtonSlider() {
    const { x, y, width: w, height: h } = this;
    const cx   = this._trackX();
    const capY = this._capY();

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    // Thin 4px track groove
    const trackW = 4;
    push();
    fill(this.theme.track);
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(cx - trackW / 2, this._trackTop(), trackW, this._trackLen(), 2);
    pop();

    // Circular cap
    if (this.showFader) {
      const r  = this._capH / 2;   // 10px radius
      const gc = drawingContext;
      gc.save();

      const grad = gc.createRadialGradient(
        cx - r * 0.3, capY - r * 0.35, 0,
        cx, capY, r
      );
      grad.addColorStop(0,    this.theme.capHighlight);
      grad.addColorStop(0.55, this.theme.capBody);
      grad.addColorStop(1,    this.theme.capShadow);

      gc.beginPath();
      gc.arc(cx, capY, r, 0, Math.PI * 2);
      gc.fillStyle = grad;
      gc.fill();
      gc.strokeStyle = this.theme.panelStroke;
      gc.lineWidth   = 1;
      gc.stroke();

      gc.beginPath();
      gc.arc(cx, capY, 2.5, 0, Math.PI * 2);
      gc.fillStyle = this.theme.capIndicator;
      gc.fill();

      gc.restore();
    }

    if (this.showReadout) this._drawReadout(cx, y + h - 12, this._formatReadout());
    this._drawLabel(cx, y + 2);
    if (this._active) this._drawTooltip(cx, capY, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawHWheel() {
    const { x, y, width: w, height: h } = this;
    const capX = this._hCapX();

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    const slotPad  = 8;
    const slotY    = y + slotPad;
    const slotH    = h - slotPad * 2;
    const slotLeft = this._hTrackLeft();
    const slotW    = this._hTrackLen();
    const gc       = drawingContext;

    gc.save();
    gc.beginPath();
    gc.rect(slotLeft, slotY, slotW, slotH);
    gc.clip();

    // Gradient runs top-to-bottom (perpendicular to travel)
    const grad = gc.createLinearGradient(0, slotY, 0, slotY + slotH);
    grad.addColorStop(0,    this.theme.capShadow);
    grad.addColorStop(0.18, this.theme.capBody);
    grad.addColorStop(0.42, this.theme.capHighlight);
    grad.addColorStop(0.58, this.theme.capHighlight);
    grad.addColorStop(0.82, this.theme.capBody);
    grad.addColorStop(1,    this.theme.capShadow);
    gc.fillStyle = grad;
    gc.fillRect(slotLeft, slotY, slotW, slotH);

    // Vertical ribs scrolling with position
    const ribSpacing = 8;
    const ribOffset  = ((capX - slotLeft) % ribSpacing + ribSpacing) % ribSpacing;
    gc.lineWidth = 1;
    for (let rx = slotLeft + ribOffset; rx < slotLeft + slotW; rx += ribSpacing) {
      gc.beginPath(); gc.moveTo(rx, slotY); gc.lineTo(rx, slotY + slotH);
      gc.strokeStyle = 'rgba(0,0,0,0.22)'; gc.stroke();
      gc.beginPath(); gc.moveTo(rx + 1, slotY); gc.lineTo(rx + 1, slotY + slotH);
      gc.strokeStyle = 'rgba(255,255,255,0.16)'; gc.stroke();
    }

    // Accent ridge at current position
    gc.beginPath(); gc.moveTo(capX, slotY); gc.lineTo(capX, slotY + slotH);
    gc.strokeStyle = this.theme.capIndicator;
    gc.lineWidth   = 2;
    gc.globalAlpha = 0.9;
    gc.stroke();
    gc.globalAlpha = 1;

    gc.restore();

    // Slot border, rim highlights, center notches
    gc.save();
    gc.strokeStyle = this.theme.trackStroke;
    gc.lineWidth   = 1;
    gc.strokeRect(slotLeft, slotY, slotW, slotH);

    gc.strokeStyle = 'rgba(255,255,255,0.30)';
    gc.beginPath(); gc.moveTo(slotLeft + 2, slotY + 1.5); gc.lineTo(slotLeft + slotW - 2, slotY + 1.5); gc.stroke();
    gc.strokeStyle = 'rgba(0,0,0,0.22)';
    gc.beginPath(); gc.moveTo(slotLeft + 2, slotY + slotH - 1.5); gc.lineTo(slotLeft + slotW - 2, slotY + slotH - 1.5); gc.stroke();

    const midX = slotLeft + slotW / 2;
    gc.strokeStyle = this.theme.capIndicator;
    gc.lineWidth   = 1.5;
    gc.beginPath(); gc.moveTo(midX, y + 3);          gc.lineTo(midX, slotY - 1);          gc.stroke();
    gc.beginPath(); gc.moveTo(midX, slotY + slotH + 1); gc.lineTo(midX, y + h - 3);       gc.stroke();

    gc.restore();

    if (this.label) {
      push(); noStroke(); fill(this.theme.label); textSize(9); textAlign(LEFT, TOP);
      if (this.theme.font) textFont(this.theme.font);
      text(this.label, x + 4, y + 2);
      pop();
    }
    if (this.showReadout) this._drawReadout(x + w - 22, y + h - 13, this._formatReadout());
    if (this._active) this._drawTooltip(capX, y - 2, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawHButtonSlider() {
    const { x, y, width: w, height: h } = this;
    const ty   = this._hTrackY();
    const capX = this._hCapX();

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    // Thin 4px track groove
    const trackH = 4;
    push();
    fill(this.theme.track);
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(this._hTrackLeft(), ty - trackH / 2, this._hTrackLen(), trackH, 2);
    pop();

    // Circular cap
    if (this.showFader) {
      const r  = this._capH / 2;
      const gc = drawingContext;
      gc.save();

      const grad = gc.createRadialGradient(
        capX - r * 0.3, ty - r * 0.35, 0,
        capX, ty, r
      );
      grad.addColorStop(0,    this.theme.capHighlight);
      grad.addColorStop(0.55, this.theme.capBody);
      grad.addColorStop(1,    this.theme.capShadow);

      gc.beginPath();
      gc.arc(capX, ty, r, 0, Math.PI * 2);
      gc.fillStyle = grad;
      gc.fill();
      gc.strokeStyle = this.theme.panelStroke;
      gc.lineWidth   = 1;
      gc.stroke();

      gc.beginPath();
      gc.arc(capX, ty, 2.5, 0, Math.PI * 2);
      gc.fillStyle = this.theme.capIndicator;
      gc.fill();

      gc.restore();
    }

    if (this.label) {
      push(); noStroke(); fill(this.theme.label); textSize(9); textAlign(LEFT, TOP);
      if (this.theme.font) textFont(this.theme.font);
      text(this.label, x + 4, y + 2);
      pop();
    }
    if (this.showReadout) this._drawReadout(x + w - 22, y + h - 13, this._formatReadout());
    if (this._active) this._drawTooltip(capX, y - 2, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawHorizontal() {
    if (this.style === 'wheel')  { this._drawHWheel();        return; }
    if (this.style === 'button') { this._drawHButtonSlider(); return; }
    const ty = this._hTrackY();
    const { x, y, width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push();
      noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    const trackH = 6;
    push();
    fill(this.theme.track);
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(this._hTrackLeft(), ty - trackH / 2, this._hTrackLen(), trackH, 2);
    pop();

    if (this.showScale) this._drawHScale(ty, trackH);

    const capX = this._hCapX();
    if (this.showFader) this._drawHCap(capX, ty);

    // label top-left, readout bottom-right
    if (this.label) {
      push();
      noStroke();
      fill(this.theme.label);
      textSize(9);
      textAlign(LEFT, TOP);
      if (this.theme.font) textFont(this.theme.font);
      text(this.label, x + 4, y + 2);
      pop();
    }
    if (this.showReadout) this._drawReadout(x + w - 22, y + h - 13, this._formatReadout());

    if (this._active) this._drawTooltip(capX, y - 2, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawHCap(cx, cy) {
    const capW = this._capH;
    const capH = this.height - 10;
    const capX = cx - capW / 2;
    const capY = cy - capH / 2;

    push();
    noStroke();
    for (let i = 0; i < capW; i++) {
      const t   = i / capW;
      const col = lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t);
      fill(col);
      rect(capX + i, capY, 1, capH);
    }
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    noFill();
    rect(capX, capY, capW, capH, 3);
    stroke(this.theme.capIndicator);
    strokeWeight(1.5);
    line(cx, capY + 4, cx, capY + capH - 4);
    pop();
  }

  _drawHScale(ty, trackH) {
    const steps   = 5;
    const tickLen = 4;
    push();
    stroke(this.theme.scaleTick);
    strokeWeight(1);
    fill(this.theme.scaleText);
    textSize(7);
    textAlign(CENTER, TOP);
    if (this.theme.font) textFont(this.theme.font);
    for (let i = 0; i <= steps; i++) {
      const n  = i / steps;
      const tx = this._hTrackLeft() + n * this._hTrackLen();
      const by = ty + trackH / 2 + 2;
      line(tx, by, tx, by + tickLen);
      noStroke();
      text(nf(this._fromNorm(n), 1, 1), tx, by + tickLen + 1);
      stroke(this.theme.scaleTick);
    }
    pop();
  }

  _drawScale(cx, trackW) {
    const steps  = 5;
    const tickLen = 5;
    push();
    stroke(this.theme.scaleTick);
    strokeWeight(1);
    fill(this.theme.scaleText);
    textSize(7);
    textAlign(LEFT, CENTER);
    if (this.theme.font) textFont(this.theme.font);
    for (let i = 0; i <= steps; i++) {
      const n  = i / steps;
      const ty = this._trackBottom() - n * this._trackLen();
      const tx = cx + trackW / 2 + 2;
      line(tx, ty, tx + tickLen, ty);
      const label = nf(this._fromNorm(n), 1, 1);
      noStroke();
      text(label, tx + tickLen + 2, ty);
      stroke(this.theme.scaleTick);
    }
    pop();
  }

  _drawCap(cx, cy) {
    const capW  = this.width - 8;
    const capH  = this._capH;
    const capX  = cx - capW / 2;
    const capY  = cy - capH / 2;
    const r     = 3;

    push();
    // brushed-aluminum body gradient via stepped horizontal lines
    noStroke();
    for (let i = 0; i < capH; i++) {
      const t   = i / capH;
      const col = lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t);
      fill(col);
      rect(capX, capY + i, capW, 1);
    }
    // border
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    noFill();
    rect(capX, capY, capW, capH, r);

    // center indicator line
    stroke(this.theme.capIndicator);
    strokeWeight(1.5);
    line(capX + 4, cy, capX + capW - 4, cy);
    pop();
  }

  // ── input ─────────────────────────────────────────────────────────────────

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _capHit(mx, my) {
    if (this.style === 'wheel') {
      if (this.horizontal) {
        return mx >= this._hTrackLeft() && mx <= this._hTrackRight() &&
               my >= this.y && my <= this.y + this.height;
      }
      return mx >= this.x && mx <= this.x + this.width &&
             my >= this._trackTop() && my <= this._trackBottom();
    }
    if (this.horizontal) {
      const cx = this._hCapX();
      return abs(mx - cx) <= this._capH / 2 &&
             my >= this.y && my <= this.y + this.height;
    }
    const cy = this._capY();
    return abs(my - cy) <= this._capH / 2 &&
           mx >= this.x && mx <= this.x + this.width;
  }

  mousePressed() {
    if (this._isDisabled()) return;
    const mx = this._mx(), my = this._my();
    if (this._capHit(mx, my)) {
      if (this._isDoubleClick()) {
        this._cancelSpring();
        this.value = this._springDefault;
        this._fireChange();
        this._fireRelease();
        return;
      }
      this._cancelSpring();
      this._active    = true;
      this._dragStart = this.horizontal
        ? { mx: mouseX, value: this.value }
        : { my: mouseY, value: this.value };
    } else if (this.style !== 'wheel' && this._containsPoint(mx, my)) {
      // Rail click: jump knob to click position, then begin drag from there
      this._cancelSpring();
      const norm = this.horizontal
        ? constrain((mx - this._hTrackLeft()) / this._hTrackLen(), 0, 1)
        : constrain((this._trackBottom() - my) / this._trackLen(), 0, 1);
      this.value      = this._fromNorm(norm);
      this._fireChange();
      this._active    = true;
      this._dragStart = this.horizontal
        ? { mx: mouseX, value: this.value }
        : { my: mouseY, value: this.value };
    }
  }

  mouseReleased() {
    if (this._active) {
      this._active    = false;
      this._dragStart = null;
      this._fireRelease();
      this._startSpring();
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());

    if (this._active && this._dragStart) {
      let normDelta;
      if (this.horizontal) {
        normDelta = (mouseX - this._dragStart.mx) / this._hTrackLen();
      } else {
        normDelta = (this._dragStart.my - mouseY) / this._trackLen();
      }
      const startNorm = this._norm(this._dragStart.value);
      const prev      = this.value;
      this.value      = this._fromNorm(startNorm + normDelta);
      if (this.value !== prev) {
        this._fireChange();
      }
    }
  }

  mouseWheel(e) {
    if (this._isDisabled() || !this._hovered) return;
    const delta   = e.deltaY ?? e.delta ?? 0;
    const prev    = this.value;
    const newNorm = constrain(this._norm() - delta * 0.001, 0, 1);
    this.value    = this._wheelStep(prev, this._fromNorm(newNorm), -delta);
    if (this.value !== prev) {
      this._fireChange();
    }
    return false; // prevent page scroll
  }
}

// RangeSlider values are { low, high }; the old { lo, hi } still works, with a warning.
function _pcRangeValue(v) {
  const own = k => Object.prototype.propertyIsEnumerable.call(v, k);
  if (own('lo') || own('hi')) {
    _pcWarn("RangeSlider values are now { low, high }, not { lo, hi }. Rename lo to low and hi to high.", 'range-lohi');
    return { low: v.low ?? v.lo, high: v.high ?? v.hi };
  }
  return { low: v.low, high: v.high };
}

// { low, high } for callbacks and .value. Reading the old .lo / .hi still
// works, with a one-time warning.
const _PC_RANGE_OLD = {
  lo: { get() { _pcWarn("RangeSlider values are now { low, high }, so value.lo is now value.low. Rename lo to low.", 'range-lohi-read'); return this.low; } },
  hi: { get() { _pcWarn("RangeSlider values are now { low, high }, so value.hi is now value.high. Rename hi to high.", 'range-lohi-read'); return this.high; } },
};
function _pcRangeOut(low, high) {
  return Object.defineProperties({ low, high }, _PC_RANGE_OLD);
}

// Index of v in a list for a value setter; warns once when v isn't in it.
function _pcIndexOrWarn(ctrl, list, v, what) {
  const i = _pcIndexIn(list, v);
  if (i === null) {
    _pcWarn(`${_pcWho(ctrl)} has no ${what} ${JSON.stringify(v)}, so its value was not changed. Use one of its ${what}s or an index from 0 to ${(list?.length ?? 1) - 1}.`,
      `badvalue:${ctrl.name}:${String(v)}`);
  }
  return i;
}

// Index of v in a list of labels: a label, or a whole-number index. null if neither.
function _pcIndexIn(list, v) {
  if (v === undefined || v === null || !Array.isArray(list)) return null;
  const i = list.indexOf(v);
  if (i !== -1) return i;
  if (Number.isInteger(v) && v >= 0 && v < list.length) return v;
  return null;
}

// With step set, a small wheel movement still moves at least one step.
ProControl.prototype._wheelStep = function (prev, next, dir) {
  if (!(this.step > 0) || next !== prev || !dir) return next;
  return _pcSnap(prev + Math.sign(dir) * this.step, this.step, this.min, this.max);
};

// ─── Dial ────────────────────────────────────────────────────────────────────

class Dial extends ProControl {
  static about = _pcAbout('Dial', '◉', 'Sliders & Dials',
    'A knob. Drag up and down to turn it through its range.',
    'https://procontrols.org/docs/slidersHelp.html#dial',
    { width: 70, height: 96 }, { tags: ['knob', 'dial'] });
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    ..._PC_P_RANGE,
    ..._PC_P_READOUT,
    size:      { kind: 'number', label: 'Size',       def: 70 },
    style:     { kind: 'select', label: 'Style',      def: 'classic', options: ['classic', 'rubber', 'grooved', 'pointer'] },
    showScale: { kind: 'bool',   label: 'Show scale', def: false },
    showKnob:  { kind: 'bool',   label: 'Show knob',  def: true },
    ..._PC_P_SPRING,
  };

  constructor(opts = {}) {
    super(opts);
    this.size        = opts.size        ?? 70;
    this.readout     = opts.readout     ?? 'raw';
    this.showReadout = opts.showReadout ?? true;  // false → hide value box, shrink panel
    this.decimals    = opts.decimals    ?? 2;
    this._decimalsSet = opts.decimals !== undefined;
    this._applyStepDecimals(opts);
    this.showScale   = opts.showScale   ?? false;
    this.showKnob    = opts.showKnob    ?? true;
    this.style = opts.style ?? opts.dialStyle ?? 'classic'; // 'classic' | 'rubber' | 'grooved' | 'pointer'

    this.width  = this.size;
    // +26 leaves room for the label band and the readout box; without the
    // readout only the label band is reserved — and with no label either,
    // the panel is just the dial itself.
    this.height = this.size + (this.showReadout ? 26 : (this.label ? 15 : 0));

    this._startAngle = 3 * Math.PI / 4;  // 7:30 o'clock (min)
    this._sweepAngle = 3 * Math.PI / 2;  // 270° clockwise sweep
    this._dragStart  = null;
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      size:        this.size,
      readout:     this.readout,
      showReadout: this.showReadout,
      decimals:  this._decimalsSet ? this.decimals : undefined,
      showScale: this.showScale,
      showKnob:  this.showKnob,
      style:     this.style,
    };
  }

  // When showScale is true, the dial circle itself is drawn smaller to leave room for scale text
  _getDialSize() {
    return this.showScale ? this.size * 0.70 : this.size;
  }

  _cx()     { return this.x + this.size / 2; }
  _cy()     { return this.y + this.size / 2; }
  _arcR()   { return this._getDialSize() * 0.36; }
  _knobR()  { return this._arcR() - 6; }
  _panelH() { return this.height; }

  _valueAngle() {
    return this._startAngle + this._norm() * this._sweepAngle;
  }

  _formatReadout() {
    const v = this.value;
    switch (this.readout) {
      case 'percent':
        return nf(this._norm() * 100, 1, this._readoutDecimals(1)) + '%';
      case 'db': {
        if (v <= this.min) return '-∞';
        const db = 20 * Math.log10(v / this.max);
        return nf(db, 1, this._readoutDecimals(1)) + ' dB';
      }
      default:
        return nf(v, 1, this.decimals);
    }
  }

  draw() {
    this._markDrawn();
    const cx = this._cx();
    const cy = this._cy();
    const { x, y, size: s } = this;
    const ph = this._panelH();

    this._drawPanel(x, y, s, ph);

    if (this._hovered && !this._isDisabled()) {
      push();
      noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, s, ph, 4);
      pop();
    }

    if (this.showScale) this._drawDialScale(cx, cy);
    this._drawArcTrack(cx, cy);
    this._drawExtra(cx, cy);  // hook called between arc and knob
    if (this.showKnob) {
      switch (this.style) {
        case 'rubber':  this._drawRubberKnob(cx, cy);  break;
        case 'grooved': this._drawGroovedKnob(cx, cy); break;
        case 'pointer': this._drawPointerKnob(cx, cy); break;
        default:        this._drawKnob(cx, cy);
      }
    }

    this._drawLabel(cx, y + s + 2);
    if (this.showReadout) this._drawReadout(cx, y + ph - 13, this._formatReadout());

    if (this._active) this._drawTooltip(cx, y + 4, this._formatReadout());
    if (this._isDisabled()) this._drawDisabled(x, y, s, ph);
  }

  _drawExtra(_cx, _cy) {}  // no-op; subclasses draw between arc track and knob

  _drawArcTrack(cx, cy) {
    const r   = this._arcR();
    const end = this._startAngle + this._sweepAngle;
    push();
    angleMode(RADIANS);
    noFill();
    strokeCap(ROUND);
    stroke(this.theme.track);
    strokeWeight(4);
    arc(cx, cy, r * 2, r * 2, this._startAngle, end, OPEN);
    stroke(this.theme.capIndicator);
    strokeWeight(3);
    arc(cx, cy, r * 2, r * 2, this._startAngle, this._valueAngle(), OPEN);
    pop();
  }

  _drawKnob(cx, cy) {
    const r = this._knobR();
    push();
    noStroke();
    for (let i = 0; i < r * 2; i++) {
      const t   = i / (r * 2);
      const col = lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t);
      fill(col);
      const hw = Math.sqrt(Math.max(0, r * r - (i - r) * (i - r)));
      rect(cx - hw, cy - r + i, hw * 2, 1);
    }
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    noFill();
    ellipse(cx, cy, r * 2, r * 2);
    const a  = this._valueAngle();
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    stroke(this.theme.capIndicator);
    strokeWeight(2);
    line(cx + ca * (r * 0.35), cy + sa * (r * 0.35),
         cx + ca * (r * 0.82), cy + sa * (r * 0.82));
    pop();
  }

  // Rubber-rimmed knob: dark tactile ring around a metallic centre
  _drawRubberKnob(cx, cy) {
    const kr = this._knobR();
    const rr = kr + 4;  // rubber outer radius (fills gap to arc track)
    const a  = this._valueAngle();

    push();
    angleMode(RADIANS);
    // Dark rubber ring
    const rubberCol = lerpColor(color(this.theme.panelStroke), color(0, 0, 0), 0.72);
    noStroke();
    fill(rubberCol);
    ellipse(cx, cy, rr * 2, rr * 2);

    // Grip bumps — small rectangles at regular intervals around the rim
    const nBumps = 18;
    const bumpCol = lerpColor(rubberCol, color(0, 0, 0), 0.55);
    fill(bumpCol);
    for (let i = 0; i < nBumps; i++) {
      const ba  = (i / nBumps) * Math.PI * 2;
      const bca = Math.cos(ba), bsa = Math.sin(ba);
      const bx  = cx + bca * (rr - 2);
      const by  = cy + bsa * (rr - 2);
      push();
      translate(bx, by);
      rotate(ba);
      noStroke();
      fill(bumpCol);
      rect(-1.5, -3, 3, 6, 1);
      pop();
    }

    // Inner metallic knob
    noStroke();
    const ir = kr - 2;
    for (let i = 0; i < ir * 2; i++) {
      const t   = i / (ir * 2);
      const col = lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t);
      fill(col);
      const hw = Math.sqrt(Math.max(0, ir * ir - (i - ir) * (i - ir)));
      rect(cx - hw, cy - ir + i, hw * 2, 1);
    }
    stroke(lerpColor(color(this.theme.panelStroke), color(0, 0, 0), 0.4));
    strokeWeight(1);
    noFill();
    ellipse(cx, cy, ir * 2, ir * 2);

    // Indicator
    stroke(this.theme.capIndicator);
    strokeWeight(2);
    line(cx + Math.cos(a) * ir * 0.32, cy + Math.sin(a) * ir * 0.32,
         cx + Math.cos(a) * ir * 0.84, cy + Math.sin(a) * ir * 0.84);
    pop();
  }

  // Grooved/knurled knob: machined radial grooves over a gradient sphere
  _drawGroovedKnob(cx, cy) {
    const kr = this._knobR();
    const a  = this._valueAngle();

    push();
    // Base gradient sphere
    noStroke();
    for (let i = 0; i < kr * 2; i++) {
      const t   = i / (kr * 2);
      fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t));
      const hw = Math.sqrt(Math.max(0, kr * kr - (i - kr) * (i - kr)));
      rect(cx - hw, cy - kr + i, hw * 2, 1);
    }

    // Radial grooves — alternating shadow/highlight lines clipped to knob circle
    const gc = drawingContext;
    gc.save();
    gc.beginPath();
    gc.arc(cx, cy, kr, 0, Math.PI * 2);
    gc.clip();
    const nG = 26;
    for (let i = 0; i < nG; i++) {
      const ga  = (i / nG) * Math.PI * 2 + a;  // Rotate grooves with dial value
      const gr  = kr * 0.42; // grooves start at this radius from center
      gc.beginPath();
      gc.moveTo(cx + Math.cos(ga) * gr, cy + Math.sin(ga) * gr);
      gc.lineTo(cx + Math.cos(ga) * kr, cy + Math.sin(ga) * kr);
      gc.strokeStyle = i % 2 === 0 ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.20)';
      gc.lineWidth = 1.6;
      gc.stroke();
    }
    gc.restore();

    // Smooth centre hub drawn over groove area
    const hr = kr * 0.48;
    noStroke();
    for (let i = 0; i < hr * 2; i++) {
      const t   = i / (hr * 2);
      fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t * 0.65 + 0.18));
      const hw = Math.sqrt(Math.max(0, hr * hr - (i - hr) * (i - hr)));
      rect(cx - hw, cy - hr + i, hw * 2, 1);
    }

    // Knob border
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    noFill();
    ellipse(cx, cy, kr * 2, kr * 2);

    // Indicator line through grooves
    stroke(this.theme.capIndicator);
    strokeWeight(2);
    line(cx + Math.cos(a) * hr * 0.3, cy + Math.sin(a) * hr * 0.3,
         cx + Math.cos(a) * kr * 0.88, cy + Math.sin(a) * kr * 0.88);
    pop();
  }

  // Pointer/needle knob: no sphere — a large tapered pointer sweeps the arc
  _drawPointerKnob(cx, cy) {
    const kr  = this._knobR();
    const a   = this._valueAngle();
    const ca  = Math.cos(a), sa = Math.sin(a);
    // Perpendicular axis for pointer width
    const pca = Math.cos(a + Math.PI / 2), psa = Math.sin(a + Math.PI / 2);

    const tipX  = cx + ca * (kr * 0.92);
    const tipY  = cy + sa * (kr * 0.92);
    const baseX = cx - ca * (kr * 0.38);
    const baseY = cy - sa * (kr * 0.38);

    push();
    // Pointer body — tapered quadrilateral
    const tipW  = 1.5;
    const baseW = 5.5;
    fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), 0.32));
    stroke(this.theme.panelStroke);
    strokeWeight(0.75);
    beginShape();
    vertex(tipX  + pca * tipW,  tipY  + psa * tipW);
    vertex(tipX  - pca * tipW,  tipY  - psa * tipW);
    vertex(baseX - pca * baseW, baseY - psa * baseW);
    vertex(baseX + pca * baseW, baseY + psa * baseW);
    endShape(CLOSE);

    // Highlight sheen along one edge of the pointer
    stroke(lerpColor(color(this.theme.capHighlight), color(this.theme.panel), 0.28));
    strokeWeight(0.75);
    noFill();
    line(tipX + pca * 0.6,         tipY  + psa * 0.6,
         baseX + pca * (baseW * 0.35), baseY + psa * (baseW * 0.35));

    // Indicator accent on pointer tip
    noStroke();
    fill(this.theme.capIndicator);
    const dotR = 2.5;
    ellipse(tipX - ca * 4, tipY - sa * 4, dotR * 2, dotR * 2);

    // Centre pivot — layered discs
    noStroke();
    fill(lerpColor(color(this.theme.capShadow), color(0, 0, 0), 0.4));
    ellipse(cx, cy, 12, 12);
    fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), 0.25));
    ellipse(cx, cy, 8, 8);
    fill(this.theme.capIndicator);
    ellipse(cx, cy, 4, 4);
    pop();
  }

  _drawDialScale(cx, cy) {
    const steps = 5;
    const r     = this._arcR();
    push();
    stroke(this.theme.scaleTick);
    strokeWeight(1);
    fill(this.theme.scaleText);
    textSize(7);
    textAlign(CENTER, CENTER);
    if (this.theme.font) textFont(this.theme.font);
    for (let i = 0; i <= steps; i++) {
      const n  = i / steps;
      const a  = this._startAngle + n * this._sweepAngle;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      line(cx + ca * (r + 2), cy + sa * (r + 2),
           cx + ca * (r + 5), cy + sa * (r + 5));
      noStroke();
      text(nf(this._fromNorm(n), 1, this.decimals), cx + ca * (r + 10), cy + sa * (r + 10));
      stroke(this.theme.scaleTick);
    }
    pop();
  }

  _containsPoint(mx, my) {
    const dx = mx - this._cx();
    const dy = my - this._cy();
    return dx * dx + dy * dy <= (this._arcR() + 8) ** 2;
  }

  mousePressed() {
    if (this._isDisabled()) return;
    if (this._containsPoint(this._mx(), this._my())) {
      if (this._isDoubleClick()) {
        this._cancelSpring();
        this.value = this._springDefault;
        this._fireChange();
        this._fireRelease();
        return;
      }
      this._cancelSpring();
      this._active    = true;
      this._dragStart = { my: mouseY, value: this.value };
    }
  }

  mouseReleased() {
    if (this._active) {
      this._active    = false;
      this._dragStart = null;
      this._fireRelease();
      this._startSpring();
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
    if (this._active && this._dragStart) {
      const dy        = this._dragStart.my - mouseY;
      const normDelta = dy / 150;
      const startNorm = this._norm(this._dragStart.value);
      const prev      = this.value;
      this.value      = this._fromNorm(startNorm + normDelta);
      if (this.value !== prev) {
        this._fireChange();
      }
    }
  }

  mouseWheel(e) {
    if (this._isDisabled() || !this._hovered) return;
    const prev    = this.value;
    const delta   = e.deltaY ?? e.delta ?? 0;
    const newNorm = constrain(this._norm() - delta * 0.001, 0, 1);
    this.value    = this._wheelStep(prev, this._fromNorm(newNorm), -delta);
    if (this.value !== prev) {
      this._fireChange();
    }
    return false;
  }
}

// ─── Switch ───────────────────────────────────────────────────────────────────
// A toggle or multi-position switch. value is the current state's label (set
// it with a label or an index); state is the index. Events: press, change
// (value, control) when the state moves, release on let go.

class Switch extends ProControl {
  static about = _pcAbout('Switch', '⏻', 'Selectors',
    'A two-state rocker, or a column of states. Its value is the current label.',
    'https://procontrols.org/docs/selectorsHelp.html#switch',
    { width: 48, height: 70 }, { tags: ['toggle', 'on', 'off'] });
  static events = _PC_EV_BUTTON;
  static properties = {
    ...ProControl.properties,
    states: { kind: 'text',   label: 'States', def: ['OFF', 'ON'], list: true },
    state:  { kind: 'number', label: 'State',  def: 0, help: 'Index into states.' },
    ..._PC_P_SIZE(48, 70),
    ..._PC_P_SPRING,
  };

  constructor(opts = {}) {
    super(opts);
    // states: array of labels, e.g. ['OFF','ON'] or ['A','B','C']
    this.states   = opts.states   ?? ['OFF', 'ON'];
    this.state    = opts.state    ?? _pcIndexIn(this.states, opts.value) ?? 0;  // index into states[]
    this.width    = opts.width    ?? 48;
    this.height   = opts.height   ?? (this.states.length > 2 ? this.states.length * 26 + 20 : 70);
    this._springDefault = opts.springDefault ?? this.state; // spring / reset target
  }

  // value is the current state's label; set it with a label or an index.
  get value()  { return this.states?.[this.state] ?? this.state; }
  set value(v) { const i = _pcIndexOrWarn(this, this.states, v, 'state'); if (i !== null) this.state = i; }

  _getPrimaryProperty() { return 'state'; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      states: [...this.states],
      state:  this.state,
      width:  this.width,
      height: this.height,
    };
  }

  _panelW() { return this.width; }
  _panelH() { return this.height + (this.label ? 14 : 0); }

  draw() {
    this._markDrawn();
    const { x, y, width: w } = this;
    const ph = this._panelH();
    const n  = this.states.length;

    this._drawPanel(x, y, w, ph);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow);
      rect(x, y, w, ph, 4); pop();
    }

    if (n === 2) {
      this._drawToggle(x, y, w, this.height);
    } else {
      this._drawSelector(x, y, w, this.height, n);
    }

    this._drawLabel(x + w / 2, y + this.height + 2);
    if (this._isDisabled()) this._drawDisabled(x, y, w, ph);
  }

  // Two-state toggle: a rocker / illuminated button
  _drawToggle(x, y, w, h) {
    const on  = this.state === 1;
    const mid = y + h / 2;
    const pad = 6;
    const slotH = (h / 2) - pad - 2;

    push();
    // Off slot (top)
    const offActive = !on;
    fill(offActive ? color(this.theme.capIndicator) : this.theme.track);
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    rect(x + pad, y + pad, w - pad * 2, slotH, 3);

    // On slot (bottom)
    const onActive = on;
    fill(onActive ? color(this.theme.capIndicator) : this.theme.track);
    rect(x + pad, mid + 2, w - pad * 2, slotH, 3);

    // Glow on the active slot
    if (onActive || offActive) {
      const gc = drawingContext;
      gc.shadowBlur  = 10;
      gc.shadowColor = this.theme.capIndicator;
      fill(this.theme.capIndicator);
      noStroke();
      const gy = onActive ? mid + 2 : y + pad;
      rect(x + pad, gy, w - pad * 2, slotH, 3);
      gc.shadowBlur = 0;
    }

    // Labels
    noStroke();
    textSize(9);
    textAlign(CENTER, CENTER);
    fill(offActive ? this.theme.readoutBg : this.theme.scaleText);
    text(this.states[0], x + w / 2, y + pad + slotH / 2);
    fill(onActive ? this.theme.readoutBg : this.theme.scaleText);
    text(this.states[1], x + w / 2, mid + 2 + slotH / 2);
    pop();
  }

  // N-state selector: vertical stack of labeled buttons
  _drawSelector(x, y, w, h, n) {
    const itemH = h / n;
    const pad   = 4;

    push();
    for (let i = 0; i < n; i++) {
      const iy      = y + i * itemH;
      const active  = this.state === i;

      fill(active ? color(this.theme.capIndicator) : this.theme.track);
      stroke(this.theme.panelStroke);
      strokeWeight(1);
      rect(x + pad, iy + pad, w - pad * 2, itemH - pad * 2 - 1, 3);

      if (active) {
        const gc = drawingContext;
        gc.shadowBlur  = 8;
        gc.shadowColor = this.theme.capIndicator;
        fill(this.theme.capIndicator);
        noStroke();
        rect(x + pad, iy + pad, w - pad * 2, itemH - pad * 2 - 1, 3);
        gc.shadowBlur = 0;
      }

      noStroke();
      textSize(9);
      textAlign(CENTER, CENTER);
      fill(active ? this.theme.readoutBg : this.theme.scaleText);
      text(this.states[i], x + w / 2, iy + itemH / 2);
    }
    pop();
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _slotAt(mx, my) {
    if (!this._containsPoint(mx, my)) return -1;
    const n    = this.states.length;
    const slot = Math.floor((my - this.y) / (this.height / n));
    return slot < n ? slot : -1;
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
  }

  mousePressed() {
    if (this._isDisabled()) return;
    const mx = this._mx(), my = this._my();
    const slot = this._slotAt(mx, my);
    if (slot < 0) {
      // Label area: double-click resets to initial state
      const inLabel = this.label &&
                      mx >= this.x && mx <= this.x + this.width &&
                      my >  this.y + this.height &&
                      my <= this.y + this._panelH();
      if (inLabel && this._isDoubleClick()) {
        this._cancelSpring();
        this.state = this._springDefault;
        this._fireChange();
        this._fireRelease();
      }
      return;
    }
    const prev = this.state;
    this._cancelSpring();
    if (this._isDoubleClick()) {
      this.state = this._springDefault;
    } else if (this.states.length === 2) {
      this.state = this.state === 0 ? 1 : 0;
    } else {
      this.state = slot;
    }
    this._active = true;
    this._firePress();
    if (this.state !== prev) this._fireChange();
  }

  mouseReleased() {
    if (this._active) {
      this._active = false;
      this._fireRelease();
      this._startSpring();
    }
  }

  // Spring for discrete state: snap back after springDuration seconds
  _startSpring() {
    if (!this.springBack) return;
    this._springActive  = true;
    this._springStartMs = millis();
  }

  _tickSpring() {
    if (!this._springActive) return;
    if ((millis() - this._springStartMs) / 1000 >= this.springDuration) {
      const prev = this.state;
      this.state = this._springDefault;
      this._springActive = false;
      if (this.state !== prev) {
        this._fireChange();
      }
    }
  }

  mouseWheel(_e)  {}
}

// ─── Export (global scope for p5 sketches) ───────────────────────────────────
Object.defineProperty(window, 'ControlStyle', { get: () => ControlStyle, set: v => { ControlStyle = v; }, configurable: true });
window.ProControlThemes      = ProControlThemes;
window.proControlBackground  = proControlBackground;
window.proControlReset       = proControlReset;
window.proControls         = function() { return [..._proControlRegistry]; };
window.proControlFullReset = function() { proControlReset(); _proControlWired = false; _pcP5 = null; for (const k in _proControlNameCounters) delete _proControlNameCounters[k]; };
window.resetAutoLayout     = function() { Object.assign(_autoLayout, { nextX: 20, nextY: 20, rightEdge: 20 }); };
window.ProControl     = ProControl;
window.AnalogSlider      = AnalogSlider;
window.Switch            = Switch;
window.AnalogSwitch      = Switch;        // backward-compat alias
window.Dial              = Dial;



// ─── Shared utility ──────────────────────────────────────────────────────────
// Draw a raised-bevel panel around a group of controls (used by Multi- classes).
function _drawBevelGroup(theme, x, y, w, h) {
  const pad = 6;
  const bx = x - pad, by = y - pad;
  const bw = w + pad * 2, bh = h + pad * 2;
  const r  = 8;
  const hi = lerpColor(color(theme.panel), color(theme.capHighlight), 0.50);
  const sh = lerpColor(color(theme.panel), color(theme.panelStroke),  0.65);

  push();
  // Group background
  fill(lerpColor(color(theme.panel), color(theme.track), 0.18));
  stroke(theme.panelStroke);
  strokeWeight(1);
  rect(bx, by, bw, bh, r);
  // Top + left inner highlight
  stroke(hi);
  strokeWeight(1.5);
  noFill();
  line(bx + 3, by + bh - 3, bx + 3, by + 3);
  line(bx + 3, by + 3, bx + bw - 3, by + 3);
  // Bottom + right inner shadow
  stroke(sh);
  line(bx + bw - 3, by + 3, bx + bw - 3, by + bh - 3);
  line(bx + bw - 3, by + bh - 3, bx + 3, by + bh - 3);
  pop();
}

// Draws a bevelled title bar using the theme's cap colors — shared by Panel,
// MessageDialog, and any future control with a title bar.
// Handles clipping, gradient fill, bevel edge lines, separator, and label text.
// The caller is responsible for any additional overlays (e.g. toggle button).
function _drawBevelTitleBar(theme, x, y, w, titleH, minimized, labelText) {
  const gc = drawingContext;

  // Clip to title bar shape
  gc.save();
  gc.beginPath();
  if (minimized) {
    gc.roundRect
      ? gc.roundRect(x + 1, y + 1, w - 2, titleH - 2, 3)
      : gc.rect(x + 1, y + 1, w - 2, titleH - 2);
  } else {
    gc.roundRect
      ? gc.roundRect(x + 1, y + 1, w - 2, titleH - 1, [3, 3, 0, 0])
      : gc.rect(x + 1, y + 1, w - 2, titleH - 1);
  }
  gc.clip();

  // Base fill — accent color, matching a selected Switch option
  gc.fillStyle = theme.capIndicator;
  gc.fillRect(x, y, w, titleH);

  // Bevel gradient overlay: light at top, subtle shadow at bottom
  const grad = gc.createLinearGradient(x, y, x, y + titleH);
  grad.addColorStop(0,   'rgba(255,255,255,0.28)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.07)');
  grad.addColorStop(1,   'rgba(0,0,0,0.18)');
  gc.fillStyle = grad;
  gc.fillRect(x, y, w, titleH);

  // Top specular highlight
  gc.strokeStyle = 'rgba(255,255,255,0.40)';
  gc.lineWidth   = 1;
  gc.beginPath();
  gc.moveTo(x + 2, y + 1.5);
  gc.lineTo(x + w - 2, y + 1.5);
  gc.stroke();

  // Bottom shadow line
  gc.strokeStyle = 'rgba(0,0,0,0.22)';
  gc.beginPath();
  gc.moveTo(x + 2, y + titleH - 1.5);
  gc.lineTo(x + w - 2, y + titleH - 1.5);
  gc.stroke();

  gc.restore();

  // Separator below bar (only when expanded)
  if (!minimized) {
    push();
    stroke(theme.panelStroke);
    strokeWeight(1);
    line(x, y + titleH, x + w, y + titleH);
    pop();
  }

  // Label text
  if (labelText) {
    push();
    noStroke();
    fill(theme.readoutBg);
    textSize(10);
    textAlign(CENTER, CENTER);
    if (theme.font) textFont(theme.font);
    text(labelText, x + w / 2, y + titleH / 2);
    pop();
  }
}

// Shared word-wrap for dialog message areas.  Call inside push/pop with the
// desired textSize already set so textWidth() measures correctly.
function _dialogWrapText(str, maxW) {
  if (!str) return [];
  const lines = [];
  for (const para of str.split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (!line || textWidth(test) <= maxW) {
        line = test;
      } else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

// ─── VUMeter ─────────────────────────────────────────────────────────────────
// Extends Slider: draws the full fader, then overlays a segmented LED column.
// The LED column reflects `this.value` directly; drive it from audio analysis.

class VUMeter extends AnalogSlider {
  static inValues = false;   // a display: not part of panel.values
  static about = _pcAbout('VU meter', '▌', 'Displays',
    'A segmented level meter. Set its value from your own audio level; it does not read the microphone.',
    'https://procontrols.org/docs/displaysHelp.html#vumeter',
    { width: 40, height: 180 }, { tags: ['meter', 'level', 'vu'] });
  static properties = {
    ...AnalogSlider.properties,
    readout:    { ...AnalogSlider.properties.readout, def: 'db' },
    showScale:  { ...AnalogSlider.properties.showScale, def: false },
    segCount:   { kind: 'number', label: 'Segments',    def: 20 },
    colorLow:   { kind: 'color',  label: 'Low color',   def: '#00cc44' },
    colorMid:   { kind: 'color',  label: 'Mid color',   def: '#cccc00' },
    colorHigh:  { kind: 'color',  label: 'High color',  def: '#cc2200' },
    meterWidth: { kind: 'number', label: 'Meter width', def: 8 },
  };

  constructor(opts = {}) {
    super(Object.assign({
      readout: 'db',
      showScale: false,
      min: 0,
      max: 1,
    }, opts));

    this.segCount    = opts.segCount ?? 20;
    this.colorLow    = opts.colorLow    ?? '#00cc44';
    this.colorMid    = opts.colorMid    ?? '#cccc00';
    this.colorHigh   = opts.colorHigh   ?? '#cc2200';
    this.meterWidth  = opts.meterWidth  ?? 8;
    this._peak       = 0;
    this._peakHold   = 0; // frames
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      segCount:   this.segCount,
      colorLow:   this.colorLow,
      colorMid:   this.colorMid,
      colorHigh:  this.colorHigh,
      meterWidth: this.meterWidth,
    };
  }

  draw() {
    super.draw();
    this._drawVU();
  }

  _drawVU() {
    const cx     = this._trackX() - this.meterWidth - 4; // left of track
    const top    = this._trackTop();
    const bot    = this._trackBottom();
    const len    = bot - top;
    const segH   = (len / this.segCount) - 1;
    const lit    = Math.round(this._norm() * this.segCount);

    // peak hold
    if (this._norm() >= this._peak) {
      this._peak    = this._norm();
      this._peakHold = 45;
    } else {
      this._peakHold--;
      if (this._peakHold <= 0) this._peak = max(this._peak - 0.005, 0);
    }

    push();
    noStroke();
    for (let i = 0; i < this.segCount; i++) {
      const segY  = bot - (i + 1) * (segH + 1);
      const segN  = i / this.segCount;
      let col;
      if (segN < 0.6)      col = this.colorLow;
      else if (segN < 0.85) col = this.colorMid;
      else                  col = this.colorHigh;

      fill(i < lit ? col : color(col + '33'));
      rect(cx, segY, this.meterWidth, segH, 1);
    }

    // peak indicator
    const peakSeg = Math.round(this._peak * this.segCount);
    if (peakSeg > 0) {
      const peakY = bot - peakSeg * (segH + 1);
      const pN    = (peakSeg - 1) / this.segCount;
      let pcol    = pN < 0.6 ? this.colorLow : pN < 0.85 ? this.colorMid : this.colorHigh;
      fill(pcol);
      rect(cx, peakY, this.meterWidth, segH, 1);
    }
    pop();
  }
}

// ─── XYPad ───────────────────────────────────────────────────────────────────
// Extends ProControl directly — no fader involved.
// value is { x, y }; valueX / valueY read and write one axis. Fires change
// with { x, y }, plus changeX / changeY with the one axis that moved.

class XYPad extends ProControl {
  static about = _pcAbout('XY pad', '✛', 'Buttons & Pads',
    'A square pad. Its value is { x, y }, each axis with its own range.',
    'https://procontrols.org/docs/buttonsHelp.html#xypad',
    { width: 160, height: 160 }, { tags: ['pad', 'joystick', 'xy'] });
  static ports = { out: 'bundle' };
  static events = {
    ..._PC_EV_MOVING,
    changeX: { label: 'While X moves', args: _PC_VALUE_ARGS, help: 'Fires with the new x value when the x position changes.' },
    changeY: { label: 'While Y moves', args: _PC_VALUE_ARGS, help: 'Fires with the new y value when the y position changes.' },
  };
  static properties = {
    ...ProControl.properties,
    minX:   { kind: 'number', label: 'Min X',   def: 0 },
    maxX:   { kind: 'number', label: 'Max X',   def: 1 },
    minY:   { kind: 'number', label: 'Min Y',   def: 0 },
    maxY:   { kind: 'number', label: 'Max Y',   def: 1 },
    valueX: { kind: 'number', label: 'Value X', def: 0.5 },
    valueY: { kind: 'number', label: 'Value Y', def: 0.5 },
    scaleX: { kind: 'select', label: 'Scale X', def: 'linear', options: ['linear', 'log'] },
    scaleY: { kind: 'select', label: 'Scale Y', def: 'linear', options: ['linear', 'log'] },
    crosshairColor: { kind: 'color', label: 'Crosshair color', def: null },
    ..._PC_P_SIZE(160, 160),
    springBack:     _PC_P_SPRING.springBack,
    springDuration: _PC_P_SPRING.springDuration,
    springDefaultX: { kind: 'number', label: 'Spring to X', def: null },
    springDefaultY: { kind: 'number', label: 'Spring to Y', def: null },
  };

  constructor(opts = {}) {
    super(opts);
    this.width  = opts.width  ?? 160;
    this.height = opts.height ?? 160;
    this.minX   = opts.minX  ?? this.min;
    this.maxX   = opts.maxX  ?? this.max;
    this.minY   = opts.minY  ?? this.min;
    this.maxY   = opts.maxY  ?? this.max;
    this._valueX = opts.valueX ?? opts.value?.x ?? (this.minX + this.maxX) / 2;
    this._valueY = opts.valueY ?? opts.value?.y ?? (this.minY + this.maxY) / 2;
    this.scaleX    = opts.scaleX    ?? 'linear'; // 'linear' | 'log' (log requires minX > 0)
    this.scaleY    = opts.scaleY    ?? 'linear'; // 'linear' | 'log' (log requires minY > 0)
    this.crosshairColor = opts.crosshairColor ?? this.theme.capIndicator;
    this._pad = 10;
    this._springDefaultX = opts.springDefaultX ?? (this.minX + this.maxX) / 2;
    this._springDefaultY = opts.springDefaultY ?? (this.minY + this.maxY) / 2;
  }

  _getBindingFields() { return {x: '_valueX', y: '_valueY'}; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      width:           this.width,
      height:          this.height,
      minX:            this.minX,
      maxX:            this.maxX,
      minY:            this.minY,
      maxY:            this.maxY,
      valueX:          this._valueX,
      valueY:          this._valueY,
      scaleX:          this.scaleX,
      scaleY:          this.scaleY,
      crosshairColor:  this.crosshairColor,
      springDefaultX:  this._springDefaultX,
      springDefaultY:  this._springDefaultY,
    };
  }

  get value()  { return { x: this._valueX, y: this._valueY }; }
  set value(v) {
    if (!v || typeof v !== 'object') return;
    if (v.x !== undefined) this._valueX = Math.min(Math.max(v.x, this.minX), this.maxX);
    if (v.y !== undefined) this._valueY = Math.min(Math.max(v.y, this.minY), this.maxY);
  }

  get valueX() { return this._valueX; }
  set valueX(v) {
    this._valueX = Math.min(Math.max(v, this.minX), this.maxX);
    this._startSpring();
  }

  get valueY() { return this._valueY; }
  set valueY(v) {
    this._valueY = Math.min(Math.max(v, this.minY), this.maxY);
    this._startSpring();
  }

  _normX() {
    if (this.scaleX === 'log') return Math.log(this.valueX / this.minX) / Math.log(this.maxX / this.minX);
    return (this.valueX - this.minX) / (this.maxX - this.minX);
  }

  _normY() {
    if (this.scaleY === 'log') return Math.log(this.valueY / this.minY) / Math.log(this.maxY / this.minY);
    return (this.valueY - this.minY) / (this.maxY - this.minY);
  }

  _innerX() { return this.x + this._pad; }
  _innerY() { return this.y + this._pad; }
  _innerW() { return this.width  - this._pad * 2; }
  _innerH() { return this.height - this._pad * 2; }

  _dotX() { return this._innerX() + this._normX() * this._innerW(); }
  _dotY() { return this._innerY() + (1 - this._normY()) * this._innerH(); }

  draw() {
    this._markDrawn();
    const { x, y, width: w, height: h } = this;
    this._drawPanel(x, y, w, h);

    if (ControlStyle === 'dimpled') {
      const gc = drawingContext;
      const spacing = 7;
      const r = 1.4;
      gc.save();
      gc.beginPath();
      gc.roundRect(x, y, w, h, 4);
      gc.clip();
      let row = 0;
      for (let gy = spacing / 2; gy < y + h; gy += spacing) {
        const xOff = (row % 2 === 1) ? spacing / 2 : 0;
        for (let gx = x + spacing / 2 + xOff; gx < x + w + spacing; gx += spacing) {
          gc.beginPath();
          gc.arc(gx, gy, r, 0, Math.PI * 2);
          gc.fillStyle = 'rgba(0,0,0,0.18)';
          gc.fill();
          gc.beginPath();
          gc.arc(gx - 0.6, gy - 0.6, r * 0.5, 0, Math.PI * 2);
          gc.fillStyle = 'rgba(255,255,255,0.20)';
          gc.fill();
        }
        row++;
      }
      gc.restore();
    }

    if (this._hovered && !this._isDisabled()) {
      push();
      noStroke();
      fill(this.theme.hoverGlow);
      rect(x, y, w, h, 4);
      pop();
    }

    // grid lines
    push();
    stroke(this.theme.scaleTick);
    strokeWeight(1);
    const gx = this._dotX();
    const gy = this._dotY();
    line(this._innerX(), gy, this._innerX() + this._innerW(), gy);
    line(gx, this._innerY(), gx, this._innerY() + this._innerH());
    pop();

    // dot
    push();
    noStroke();
    fill(this.crosshairColor);
    ellipse(gx, gy, 10, 10);
    fill(this.theme.panel);
    ellipse(gx, gy, 4, 4);
    pop();

    // readouts
    const rx = nf(this.valueX, 1, 2);
    const ry = nf(this.valueY, 1, 2);
    this._drawReadout(x + w / 2, y + h - 14, rx + '  /  ' + ry);
    this._drawLabel(x + w / 2, y + 3);

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  mousePressed() {
    if (this._isDisabled()) return;
    if (this._containsPoint(this._mx(), this._my())) {
      if (this._isDoubleClick()) {
        this._cancelSpring();
        this._valueX = this._springDefaultX;
        this._valueY = this._springDefaultY;
        this._fireChange();
        this._emit('changeX', this._valueX, this);
        this._emit('changeY', this._valueY, this);
        this._fireRelease();
        return;
      }
      this._cancelSpring();
      this._active = true;
      this._updateXY(this._mx(), this._my());
    }
  }

  mouseReleased() {
    if (this._active) {
      this._active = false;
      this._fireRelease();
      this._startSpring();
    }
  }

  _startSpring() {
    if (!this.springBack) return;
    this._springActive  = true;
    this._springStartMs = millis();
    this._springFromX   = this.valueX;
    this._springFromY   = this.valueY;
  }

  _tickSpring() {
    if (!this._springActive) return;
    const t    = Math.min((millis() - this._springStartMs) / 1000 / this.springDuration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    this._valueX = lerp(this._springFromX, this._springDefaultX, ease);
    this._valueY = lerp(this._springFromY, this._springDefaultY, ease);
    this._fireChange();
    this._emit('changeX', this._valueX, this);
    this._emit('changeY', this._valueY, this);
    if (t >= 1) {
      this._valueX = this._springDefaultX;
      this._valueY = this._springDefaultY;
      this._springActive = false;
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
    if (this._active) this._updateXY(this._mx(), this._my());
  }

  _updateXY(mx, my) {
    const nx = constrain((mx - this._innerX()) / this._innerW(), 0, 1);
    const ny = constrain(1 - (my - this._innerY()) / this._innerH(), 0, 1);
    const prevX = this._valueX;
    const prevY = this._valueY;
    this._valueX = this.scaleX === 'log'
      ? this.minX * Math.pow(this.maxX / this.minX, nx)
      : this.minX + nx * (this.maxX - this.minX);
    this._valueY = this.scaleY === 'log'
      ? this.minY * Math.pow(this.maxY / this.minY, ny)
      : this.minY + ny * (this.maxY - this.minY);
    if (this._valueX !== prevX) this._emit('changeX', this._valueX, this);
    if (this._valueY !== prevY) this._emit('changeY', this._valueY, this);
    if (this._valueX !== prevX || this._valueY !== prevY) {
      this._fireChange();
    }
  }
}

// ─── VUDial ──────────────────────────────────────────────────────────────────
// Extends Dial: replaces the filled arc with a segmented LED ring.
// Drive it from audio analysis by setting `this.value`.

class VUDial extends Dial {
  static inValues = false;   // a display: not part of panel.values
  static about = _pcAbout('VU dial', '◔', 'Displays',
    'A round level meter with colored segments. Drive it by setting its value.',
    'https://procontrols.org/docs/displaysHelp.html#vudial',
    { width: 70, height: 96 }, { tags: ['meter', 'dial', 'vu'] });
  static properties = {
    ...Dial.properties,
    readout:   { ...Dial.properties.readout, def: 'db' },
    segCount:  { kind: 'number', label: 'Segments',   def: 24 },
    colorLow:  { kind: 'color',  label: 'Low color',  def: '#00cc44' },
    colorMid:  { kind: 'color',  label: 'Mid color',  def: '#cccc00' },
    colorHigh: { kind: 'color',  label: 'High color', def: '#cc2200' },
  };

  constructor(opts = {}) {
    super(Object.assign({
      readout: 'db',
      showScale: false,
      min: 0,
      max: 1,
    }, opts));

    this.segCount  = opts.segCount  ?? 24;
    this.colorLow  = opts.colorLow  ?? '#00cc44';
    this.colorMid  = opts.colorMid  ?? '#cccc00';
    this.colorHigh = opts.colorHigh ?? '#cc2200';
    this._peak     = 0;
    this._peakHold = 0;
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      segCount:  this.segCount,
      colorLow:  this.colorLow,
      colorMid:  this.colorMid,
      colorHigh: this.colorHigh,
    };
  }

  // background track only — LED ring handles the lit portion
  _drawArcTrack(cx, cy) {
    const r   = this._arcR();
    const end = this._startAngle + this._sweepAngle;
    push();
    angleMode(RADIANS);
    noFill();
    strokeCap(ROUND);
    stroke(this.theme.track);
    strokeWeight(4);
    arc(cx, cy, r * 2, r * 2, this._startAngle, end, OPEN);
    pop();
  }

  _drawExtra(cx, cy) {
    const r          = this._arcR();
    const totalAngle = this._sweepAngle;
    const gapAngle   = 0.025;
    const segAngle   = (totalAngle / this.segCount) - gapAngle;
    const lit        = Math.round(this._norm() * this.segCount);

    // peak hold
    if (this._norm() >= this._peak) {
      this._peak     = this._norm();
      this._peakHold = 45;
    } else {
      this._peakHold--;
      if (this._peakHold <= 0) this._peak = max(this._peak - 0.005, 0);
    }

    push();
    angleMode(RADIANS);
    noFill();
    strokeWeight(3);
    strokeCap(SQUARE);
    for (let i = 0; i < this.segCount; i++) {
      const segN     = i / this.segCount;
      const segStart = this._startAngle + i * (totalAngle / this.segCount) + gapAngle / 2;
      const segEnd   = segStart + segAngle;
      let col;
      if (segN < 0.6)       col = this.colorLow;
      else if (segN < 0.85) col = this.colorMid;
      else                  col = this.colorHigh;
      stroke(i < lit ? col : color(col + '33'));
      arc(cx, cy, r * 2, r * 2, segStart, segEnd, OPEN);
    }

    // peak indicator segment
    const peakSeg = Math.round(this._peak * this.segCount);
    if (peakSeg > 0 && peakSeg <= this.segCount) {
      const pi_    = peakSeg - 1;
      const pN     = pi_ / this.segCount;
      const pcol   = pN < 0.6 ? this.colorLow : pN < 0.85 ? this.colorMid : this.colorHigh;
      const pStart = this._startAngle + pi_ * (totalAngle / this.segCount) + gapAngle / 2;
      stroke(pcol);
      arc(cx, cy, r * 2, r * 2, pStart, pStart + segAngle, OPEN);
    }
    pop();
  }
}

// ─── LEDMeter ────────────────────────────────────────────────────────────────
// Classic 7-segment numeric display. Set `value` each frame to drive it.
// Segments are drawn as beveled hexagons with a canvas shadow glow.

const _LED_SEGS = {
  //        a  b  c  d  e  f  g
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

class LEDMeter extends ProControl {
  static inValues = false;   // a display: not part of panel.values
  static about = _pcAbout('LED meter', '8', 'Displays',
    'A seven-segment number. It shows its value as digits, a percent, or decibels.',
    'https://procontrols.org/docs/displaysHelp.html#ledmeter',
    { width: 106, height: 46 }, { tags: ['led', 'digits', 'readout'] });
  static events = {};
  static properties = {
    ...ProControl.properties,
    min:      _PC_P_RANGE.min,
    max:      _PC_P_RANGE.max,
    value:    _PC_P_RANGE.value,
    digits:   { kind: 'number', label: 'Digits',    def: 5 },
    decimals: { kind: 'number', label: 'Decimals',  def: 2 },
    readout:  _PC_P_READOUT.readout,
    digitW:   { kind: 'number', label: 'Digit width',  def: 14 },
    digitH:   { kind: 'number', label: 'Digit height', def: 26 },
    digitGap: { kind: 'number', label: 'Digit gap',    def: 4 },
    ledColor: { kind: 'color',  label: 'LED color',    def: null },
  };

  constructor(opts = {}) {
    super(opts);
    this.digits    = opts.digits    ?? 5;
    this.decimals  = opts.decimals  ?? 2;
    this.readout   = opts.readout   ?? 'raw';
    this.digitW    = opts.digitW    ?? 14;
    this.digitH    = opts.digitH    ?? 26;
    this.digitGap  = opts.digitGap  ?? 4;
    this.ledColor  = opts.ledColor  ?? null;  // null = theme.capIndicator
    this._pad      = 10;
    this._segT     = Math.max(2, Math.round(this.digitH / 9));
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      digits:   this.digits,
      decimals: this.decimals,
      readout:  this.readout,
      digitW:   this.digitW,
      digitH:   this.digitH,
      digitGap: this.digitGap,
      ledColor: this.ledColor,
    };
  }

  _panelW() {
    return this._pad * 2 + this.digits * this.digitW + (this.digits - 1) * this.digitGap;
  }

  _panelH() {
    return this._pad * 2 + this.digitH + (this.label ? 14 : 0);
  }

  _formatValue() {
    switch (this.readout) {
      case 'percent':
        return nf(this._norm() * 100, 1, this.decimals);
      case 'db': {
        if (this.value <= this.min) return nf(-99, 1, this.decimals);
        return nf(20 * Math.log10(this.value / this.max), 1, this.decimals);
      }
      default:
        return nf(this.value, 1, this.decimals);
    }
  }

  draw() {
    this._markDrawn();
    const { x, y } = this;
    const pw = this._panelW();
    const ph = this._panelH();

    this._drawPanel(x, y, pw, ph);

    const onColor  = this.ledColor ?? this.theme.capIndicator;
    const offColor = this._dimColor(onColor);
    const chars    = this._parseStr(this._formatValue());

    // right-align within digit slots; overflow → all dashes
    let slots;
    if (chars.length > this.digits) {
      slots = Array(this.digits).fill({ char: '-', dot: false });
    } else {
      slots = Array(this.digits).fill(null);
      const offset = this.digits - chars.length;
      for (let i = 0; i < chars.length; i++) slots[offset + i] = chars[i];
    }

    push();
    noStroke();
    for (let i = 0; i < this.digits; i++) {
      const dx = x + this._pad + i * (this.digitW + this.digitGap);
      const dy = y + this._pad;
      const s  = slots[i] ?? { char: ' ', dot: false };
      this._drawDigit(dx, dy, s.char, s.dot, onColor, offColor);
    }
    drawingContext.shadowBlur = 0;  // ensure glow is cleared after last digit
    pop();

    if (this.label) this._drawLabel(x + pw / 2, y + ph - 13);
    if (this._isDisabled()) this._drawDisabled(x, y, pw, ph);
  }

  _dimColor(hexStr) {
    return lerpColor(color(this.theme.panel), color(hexStr), 0.18);
  }

  _parseStr(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '.') {
        if (out.length > 0) out[out.length - 1].dot = true;
      } else {
        out.push({ char: str[i], dot: false });
      }
    }
    return out;
  }

  _drawDigit(x, y, ch, dot, onColor, offColor) {
    const w    = this.digitW;
    const h    = this.digitH;
    const t    = this._segT;
    const bv   = Math.max(1, t >> 1);
    const half = Math.floor(h / 2);
    const vLen = half - t - 2;
    const hW   = w - t * 2 - 2;
    const segs = _LED_SEGS[ch] ?? _LED_SEGS[' '];
    const gc   = drawingContext;

    const drawH = (on, sx, sy, sw) => {
      gc.shadowBlur   = on ? 8 : 0;
      gc.shadowColor  = onColor;
      fill(on ? onColor : offColor);
      beginShape();
      vertex(sx + bv,      sy);
      vertex(sx + sw - bv, sy);
      vertex(sx + sw,      sy + t / 2);
      vertex(sx + sw - bv, sy + t);
      vertex(sx + bv,      sy + t);
      vertex(sx,           sy + t / 2);
      endShape(CLOSE);
    };

    const drawV = (on, sx, sy, sh) => {
      gc.shadowBlur  = on ? 8 : 0;
      gc.shadowColor = onColor;
      fill(on ? onColor : offColor);
      beginShape();
      vertex(sx + t / 2, sy);
      vertex(sx + t,     sy + bv);
      vertex(sx + t,     sy + sh - bv);
      vertex(sx + t / 2, sy + sh);
      vertex(sx,         sy + sh - bv);
      vertex(sx,         sy + bv);
      endShape(CLOSE);
    };

    drawH(segs[0], x + t + 1,  y,              hW);   // a — top
    drawV(segs[1], x + w - t,  y + t + 1,      vLen); // b — top-right
    drawV(segs[2], x + w - t,  y + half + 1,   vLen); // c — bottom-right
    drawH(segs[3], x + t + 1,  y + h - t,      hW);   // d — bottom
    drawV(segs[4], x,           y + half + 1,   vLen); // e — bottom-left
    drawV(segs[5], x,           y + t + 1,      vLen); // f — top-left
    drawH(segs[6], x + t + 1,  y + half - bv,  hW);   // g — middle

    if (dot) {
      const ds = t * 1.4;
      gc.shadowBlur  = 8;
      gc.shadowColor = onColor;
      fill(onColor);
      ellipse(x + w + this.digitGap / 2, y + h - ds / 2, ds, ds);
    }
  }
}

// ─── ADSRDisplay ─────────────────────────────────────────────────────────────
// ADSR envelope graph drawn inside a beveled panel.
// Attack / Decay / Release are relative time values; Sustain is amplitude 0–1.
// Set any property at any time; the graph redraws each frame automatically.
//
// With editable: true, double-click the panel to show drag knobs on the
// envelope points (attack peak, decay/sustain corner, release start).
// Double-click again to hide them. Dragging a knob updates attack / decay /
// sustain / release and fires change / release like other controls.

class ADSRDisplay extends ProControl {
  static inValues = false;   // left out of panel.values (read .attack etc. instead)
  static about = _pcAbout('ADSR', '∿', 'Displays',
    'An attack-decay-sustain-release envelope. Its value is { attack, decay, sustain, release }.',
    'https://procontrols.org/docs/displaysHelp.html#adsr',
    { width: 220, height: 120 }, { tags: ['envelope', 'adsr'] });
  static ports = { out: 'bundle' };
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    attack:        { kind: 'number', label: 'Attack (s)',  def: 0.1 },
    decay:         { kind: 'number', label: 'Decay (s)',   def: 0.2 },
    sustain:       { kind: 'number', label: 'Sustain',     def: 0.7 },
    release:       { kind: 'number', label: 'Release (s)', def: 0.3 },
    editable:      { kind: 'bool',   label: 'Editable',    def: false,
      help: 'When true, double-click the display to show knobs you can drag.' },
    ..._PC_P_SIZE(220, 120),
    envelopeColor: { kind: 'color',  label: 'Envelope color', def: null },
  };

  constructor(opts = {}) {
    super(opts);
    this.attack        = opts.attack        ?? 0.1;
    this.decay         = opts.decay         ?? 0.2;
    this.sustain       = opts.sustain       ?? 0.7;   // amplitude 0–1
    this.release       = opts.release       ?? 0.3;
    this.width         = opts.width         ?? 220;
    this.height        = opts.height        ?? 120;
    this.envelopeColor = opts.envelopeColor ?? null;  // null → theme.capIndicator
    this.editable      = opts.editable      ?? false;
    this._editing      = false;   // knobs visible after a double-click
    this._dragKnob     = null;    // 'attack' | 'decay' | 'release' while dragging
    this._hoverKnob    = null;
    this._holdFrac     = 0.30;    // visual sustain-hold share of the plot width
    this._knobR        = 6;
  }

  // { attack, decay, sustain, release } — used by change / release events
  get value() {
    return {
      attack:  this.attack,
      decay:   this.decay,
      sustain: this.sustain,
      release: this.release,
    };
  }
  set value(v) {
    if (!v || typeof v !== 'object') return;
    if (v.attack  != null) this.attack  = v.attack;
    if (v.decay   != null) this.decay   = v.decay;
    if (v.sustain != null) this.sustain = v.sustain;
    if (v.release != null) this.release = v.release;
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      attack:        this.attack,
      decay:         this.decay,
      sustain:       this.sustain,
      release:       this.release,
      editable:      this.editable,
      width:         this.width,
      height:        this.height,
      envelopeColor: this.envelopeColor,
    };
  }

  // Geometry for the envelope plot and its corner points. Knobs sit on
  // pts[1] (attack peak), pts[2] (decay / sustain), pts[3] (release start).
  _layout() {
    const pad    = 8;
    const labelH = this.label ? 14 : 0;
    const tickH  = 14;
    const plotW  = this.width  - pad * 2;
    const plotH  = this.height - pad * 2 - tickH - labelH;
    const px     = this.x + pad;
    const py     = this.y + pad;

    const A = Math.max(0.001, this.attack);
    const D = Math.max(0.001, this.decay);
    const S = constrain(this.sustain, 0, 1);
    const R = Math.max(0.001, this.release);
    const totalADR = A + D + R;

    const holdFrac = constrain(this._holdFrac, 0.12, 0.55);
    const aDRW   = plotW * (1 - holdFrac);
    const sHoldW = plotW - aDRW;
    const ax = (A / totalADR) * aDRW;
    const dx = (D / totalADR) * aDRW;
    const rx = (R / totalADR) * aDRW;

    const bot  = py + plotH;
    const top  = py;
    const susY = py + (1 - S) * plotH;

    const pts = [
      [px,                         bot],
      [px + ax,                    top],
      [px + ax + dx,               susY],
      [px + ax + dx + sHoldW,      susY],
      [px + ax + dx + sHoldW + rx, bot],
    ];

    return { pad, labelH, tickH, plotW, plotH, px, py, A, D, S, R, totalADR,
             holdFrac, aDRW, sHoldW, ax, dx, rx, bot, top, susY, pts };
  }

  _knobs(L = this._layout()) {
    return [
      { id: 'attack',  x: L.pts[1][0], y: L.pts[1][1] },
      { id: 'decay',   x: L.pts[2][0], y: L.pts[2][1] },
      { id: 'release', x: L.pts[3][0], y: L.pts[3][1] },
    ];
  }

  _hitKnob(mx, my, L = this._layout()) {
    const hitR = this._knobR + 4;
    let best = null, bestD = hitR * hitR;
    for (const k of this._knobs(L)) {
      const d = (mx - k.x) ** 2 + (my - k.y) ** 2;
      if (d <= bestD) { bestD = d; best = k.id; }
    }
    return best;
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  // Pull A/D/R from the two ADR-region boundaries (u1, u2 in 0..1 of aDRW),
  // keeping the overall A+D+R sum so the shape stays the same size.
  _setADRFromBounds(u1, u2, totalADR) {
    const minU = 0.04;
    u1 = constrain(u1, minU, 1 - 2 * minU);
    u2 = constrain(u2, u1 + minU, 1 - minU);
    this.attack  = Math.max(0.001, u1 * totalADR);
    this.decay   = Math.max(0.001, (u2 - u1) * totalADR);
    this.release = Math.max(0.001, (1 - u2) * totalADR);
  }

  _dragTo(mx, my) {
    const L = this._layout();
    const totalADR = L.totalADR;
    const u1 = L.ax / L.aDRW;
    const u2 = (L.ax + L.dx) / L.aDRW;

    if (this._dragKnob === 'attack') {
      // Move the attack peak; keep the decay/release split of what remains.
      const rest = Math.max(0.001, 1 - u1);
      const dShare = (u2 - u1) / rest;
      const newU1 = (mx - L.px) / L.aDRW;
      const newU2 = newU1 + Math.max(0.04, (1 - newU1) * dShare);
      this._setADRFromBounds(newU1, newU2, totalADR);
    } else if (this._dragKnob === 'decay') {
      const newU2 = (mx - L.px) / L.aDRW;
      this._setADRFromBounds(u1, newU2, totalADR);
      this.sustain = constrain(1 - (my - L.py) / L.plotH, 0, 1);
    } else if (this._dragKnob === 'release') {
      // Horizontal: stretch the sustain-hold band (visual only).
      // Vertical: sustain level. A / D / R times stay as they are.
      const decayEndX = L.px + L.ax + L.dx;
      this._holdFrac = constrain((mx - decayEndX) / L.plotW, 0.12, 0.55);
      this.sustain = constrain(1 - (my - L.py) / L.plotH, 0, 1);
    }
    this._fireChange();
  }

  draw() {
    this._markDrawn();
    const { x, y } = this;
    const pw = this.width;
    const ph = this.height;
    this._drawPanel(x, y, pw, ph);

    const L = this._layout();
    const { px, py, plotH, ax, dx, rx, sHoldW, top, bot, pts, tickH } = L;
    const lineC = this.envelopeColor ?? this.theme.capIndicator;

    const gc  = drawingContext;
    const col = color(lineC);
    gc.save();

    // Gradient fill under the curve
    gc.beginPath();
    gc.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) gc.lineTo(pts[i][0], pts[i][1]);
    gc.closePath();
    const grad = gc.createLinearGradient(px, top, px, bot);
    grad.addColorStop(0, `rgba(${red(col)},${green(col)},${blue(col)},0.30)`);
    grad.addColorStop(1, `rgba(${red(col)},${green(col)},${blue(col)},0.04)`);
    gc.fillStyle = grad;
    gc.fill();

    // Envelope line with glow
    gc.beginPath();
    gc.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) gc.lineTo(pts[i][0], pts[i][1]);
    gc.shadowBlur  = 5;
    gc.shadowColor = lineC;
    gc.strokeStyle = lineC;
    gc.lineWidth   = 1.5;
    gc.lineJoin    = 'round';
    gc.stroke();
    gc.shadowBlur  = 0;

    // Dashed section dividers at A / A+D / A+D+S boundaries
    gc.setLineDash([2, 3]);
    gc.strokeStyle = this.theme.scaleTick;
    gc.lineWidth   = 1;
    for (const dvx of [px + ax, px + ax + dx, px + ax + dx + sHoldW]) {
      gc.beginPath(); gc.moveTo(dvx, top); gc.lineTo(dvx, bot); gc.stroke();
    }
    gc.setLineDash([]);
    gc.restore();

    // A / D / S / R labels centred in each section
    const tickY = py + plotH + 2;
    push();
    textSize(8);
    textFont(this.theme.font || 'sans-serif');
    textAlign(CENTER, TOP);
    fill(this.theme.scaleText);
    noStroke();
    text('A', px + ax / 2,                    tickY);
    text('D', px + ax + dx / 2,               tickY);
    text('S', px + ax + dx + sHoldW / 2,      tickY);
    text('R', px + ax + dx + sHoldW + rx / 2, tickY);
    pop();

    // Edit knobs on the envelope corners
    if (this.editable && this._editing && !this._isDisabled()) {
      for (const k of this._knobs(L)) {
        const hot = k.id === this._dragKnob || k.id === this._hoverKnob;
        const r   = hot ? this._knobR + 2 : this._knobR;
        push();
        noStroke();
        fill(lineC);
        ellipse(k.x, k.y, r * 2, r * 2);
        fill(this.theme.panel);
        ellipse(k.x, k.y, r * 0.7, r * 0.7);
        if (hot) {
          noFill();
          stroke(lineC);
          strokeWeight(1);
          ellipse(k.x, k.y, r * 2 + 4, r * 2 + 4);
        }
        pop();
      }
      if (this._dragKnob) {
        const v = this.value;
        const tip = `A ${nf(v.attack, 1, 2)}  D ${nf(v.decay, 1, 2)}  S ${nf(v.sustain, 1, 2)}  R ${nf(v.release, 1, 2)}`;
        this._drawTooltip(x + pw / 2, y + 4, tip);
      }
    }

    if (this.label) this._drawLabel(x + pw / 2, y + ph - L.labelH + 1);
    if (this._isDisabled()) this._drawDisabled(x, y, pw, ph);
  }

  mousePressed() {
    if (!this.editable || this._isDisabled()) return;
    if (!this._containsPoint(this._mx(), this._my())) return;

    if (this._isDoubleClick()) {
      this._editing  = !this._editing;
      this._dragKnob = null;
      this._active   = false;
      return;
    }

    if (!this._editing) return;

    const hit = this._hitKnob(this._mx(), this._my());
    if (!hit) return;
    this._dragKnob = hit;
    this._active   = true;
    this._firePress();
    this._dragTo(this._mx(), this._my());
  }

  mouseReleased() {
    if (this._active || this._dragKnob) {
      this._active   = false;
      this._dragKnob = null;
      this._fireRelease();
    }
  }

  mouseMoved() {
    if (!this.editable || this._isDisabled()) {
      this._hovered = false;
      this._hoverKnob = null;
      return;
    }
    const mx = this._mx(), my = this._my();
    this._hovered = this._containsPoint(mx, my);

    if (this._dragKnob) {
      this._dragTo(mx, my);
      this._hoverKnob = this._dragKnob;
      return;
    }
    this._hoverKnob = this._editing ? this._hitKnob(mx, my) : null;
  }
}

// ─── LFO ─────────────────────────────────────────────────────────────────────
// Low-frequency oscillator. A visual modulation source: it draws a live scope
// of its waveform with a playhead riding the current phase, and each frame it
// advances that phase from millis() (time-based, so it stays phase-accurate even
// when the frame rate dips), updates this.value (−depth…+depth), fires change,
// and drives any modulate() targets.
//
// The on-screen scope refreshes at frame rate (~60fps) — that's just the picture.
// For SOUND, call connectAudio(audioParam, {depth}) to wire a native Web Audio
// OscillatorNode straight into the target param: the modulation then runs in the
// audio thread, sample-accurate, with zero per-frame JS and no 60/sec cap.
//
//   lfo = new LFO({ label: 'Tremolo', rate: 5, depth: 0.5, waveform: 'sine' });
//   lfo.modulate(dial, 'value', { min: 200, max: 2000 });   // drive a control
//   lfo.connectAudio(osc.output.gain, { depth: 0.5 });      // drive audio param
//
// waveform: 'sine' | 'triangle' | 'saw' | 'square'
class LFO extends ProControl {
  static about = _pcAbout('LFO', '~', 'Displays',
    'A low-frequency oscillator. It draws its wave and outputs one number from −depth to +depth.',
    'https://procontrols.org/docs/advancedHelp.html#lfo',
    { width: 220, height: 120 }, { tags: ['lfo', 'oscillator', 'modulate'] });
  static events = {
    change: { label: 'Every frame', args: _PC_VALUE_ARGS, help: 'Fires every frame while running, with the output from -depth to +depth.' },
  };
  static properties = {
    ...ProControl.properties,
    rate:      { kind: 'number', label: 'Rate (Hz)', def: 1 },
    depth:     { kind: 'number', label: 'Depth',     def: 1 },
    waveform:  { kind: 'select', label: 'Waveform',  def: 'sine', options: ['sine', 'triangle', 'saw', 'square'] },
    running:   { kind: 'bool',   label: 'Running',   def: true },
    phase:     { kind: 'number', label: 'Phase',     def: 0, help: 'Starting point in the cycle, 0 to 1.' },
    ..._PC_P_SIZE(220, 120),
    waveColor: { kind: 'color',  label: 'Wave color', def: null },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: -1, max: 1, value: 0 }, opts));
    this.rate      = opts.rate      ?? 1;        // Hz
    this.depth     = opts.depth     ?? 1;        // 0..1, scales output amplitude
    this.waveform  = opts.waveform  ?? 'sine';   // sine|triangle|saw|square
    this.running   = opts.running   ?? true;
    this.width     = opts.width     ?? 220;
    this.height    = opts.height    ?? 120;
    this.waveColor = opts.waveColor ?? null;     // null → theme.capIndicator
    this._phase    = opts.phase     ?? 0;        // 0..1
    this._lastMs   = millis();
    this._targets  = [];                          // {control, prop, min, max}
    this._audio    = null;                         // {ctx, osc, gain, param, scale}
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      rate:      this.rate,
      depth:     this.depth,
      waveform:  this.waveform,
      running:   this.running,
      width:     this.width,
      height:    this.height,
      waveColor: this.waveColor,
    };
  }

  // One cycle of the current waveform. p in [0,1) → [-1,1]. All shapes are
  // phase-aligned to the sine (start at 0, rising) so switching waveform mid-run
  // doesn't jump the output.
  _wave(p) {
    p = ((p % 1) + 1) % 1;
    switch (this.waveform) {
      case 'triangle': return 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);
      case 'saw':      return 2 * p - 1;
      case 'square':   return p < 0.5 ? 1 : -1;
      default:         return Math.sin(p * TWO_PI);
    }
  }

  // Drive a property of another control from the LFO output.
  //   lfo.modulate(dial);                              // dial.value over dial's min/max
  //   lfo.modulate(dial, 'value', { min: 200, max: 2000 });
  modulate(control, prop = 'value', range = {}) {
    this._targets.push({
      control,
      prop,
      min: range.min ?? control.min ?? 0,
      max: range.max ?? control.max ?? 1,
    });
    return this;
  }

  start() { this.running = true; this._lastMs = millis(); return this; }
  stop()  { this.running = false; return this; }

  setRate(hz) {
    this.rate = hz;
    if (this._audio) this._audio.osc.frequency.setTargetAtTime(hz, this._audio.ctx.currentTime, 0.005);
    return this;
  }

  setDepth(d) {
    this.depth = d;
    if (this._audio) this._audio.gain.gain.setTargetAtTime(d * this._audio.scale, this._audio.ctx.currentTime, 0.01);
    return this;
  }

  setWaveform(w) {
    this.waveform = w;
    if (this._audio) this._audio.osc.type = (w === 'saw') ? 'sawtooth' : w;
    return this;
  }

  // Wire a native Web Audio LFO into an AudioParam. Runs in the audio thread,
  // sample-accurate — the visual scope above is just a meter. The oscillator's
  // signal is SUMMED onto the param, so set the param's base/center value first
  // (e.g. osc.amp(0.5)) or pass { center }.
  //   depth: modulation amount in the param's own units (±depth around center).
  connectAudio(audioParam, opts = {}) {
    this.disconnectAudio();
    const ctx = (typeof getAudioContext === 'function')
      ? getAudioContext()
      : (audioParam.context || (typeof p5 !== 'undefined' && p5.prototype.getAudioContext && p5.prototype.getAudioContext()));
    if (!ctx) { _pcWarn("LFO.connectAudio found no AudioContext, so nothing is connected. Load p5.sound, or pass an AudioParam from your own AudioContext.", 'lfo-noctx'); return this; }
    const scale  = opts.depth  ?? 1;
    const center = opts.center;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type            = (this.waveform === 'saw') ? 'sawtooth' : this.waveform;
    osc.frequency.value = this.rate;
    gain.gain.value     = scale * this.depth;   // scale = full-depth units; this.depth trims it
    if (center !== undefined) audioParam.value = center;
    osc.connect(gain).connect(audioParam);
    osc.start();
    this._audio = { ctx, osc, gain, param: audioParam, scale };
    return this;
  }

  disconnectAudio() {
    if (!this._audio) return this;
    try { this._audio.osc.stop(); } catch (e) { /* already stopped */ }
    this._audio.osc.disconnect();
    this._audio.gain.disconnect();
    this._audio = null;
    return this;
  }

  // Phase engine — runs every frame via the global registry tick.
  _tickSpring() {
    super._tickSpring();
    const now = millis();
    const dt  = (now - this._lastMs) / 1000;
    this._lastMs = now;
    if (!this.running || this._isDisabled()) return;

    this._phase = (this._phase + this.rate * dt) % 1;
    const out   = this._wave(this._phase) * this.depth;   // −depth..+depth
    this.value  = out;
    this._fireChange();

    for (const t of this._targets) {
      const n = (out + 1) / 2;                             // −1..1 → 0..1
      t.control[t.prop] = t.min + n * (t.max - t.min);
    }
  }

  draw() {
    this._markDrawn();
    const { x, y } = this;
    const pw = this.width;
    const ph = this.height;
    this._drawPanel(x, y, pw, ph);

    const pad    = 8;
    const labelH = this.label ? 14 : 0;
    const plotW  = pw - pad * 2;
    const plotH  = ph - pad * 2 - labelH;
    const px     = x + pad;
    const py     = y + pad;
    const midY   = py + plotH / 2;
    const amp    = (plotH / 2) * 0.9;
    const lineC  = this.waveColor ?? this.theme.capIndicator;

    const gc = drawingContext;
    gc.save();

    // Zero line
    gc.beginPath();
    gc.moveTo(px, midY);
    gc.lineTo(px + plotW, midY);
    gc.strokeStyle = this.theme.scaleTick;
    gc.lineWidth   = 1;
    gc.setLineDash([2, 3]);
    gc.stroke();
    gc.setLineDash([]);

    // One cycle of the waveform across the full width, scaled by depth
    const steps = Math.max(2, Math.floor(plotW));
    gc.beginPath();
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const sx   = px + frac * plotW;
      const sy   = midY - this._wave(frac) * this.depth * amp;
      if (i === 0) gc.moveTo(sx, sy); else gc.lineTo(sx, sy);
    }
    gc.shadowBlur  = 5;
    gc.shadowColor = lineC;
    gc.strokeStyle = lineC;
    gc.lineWidth   = 1.5;
    gc.lineJoin    = 'round';
    gc.stroke();
    gc.shadowBlur  = 0;

    // Playhead — vertical line + dot at the current phase
    const hx = px + (((this._phase % 1) + 1) % 1) * plotW;
    const hy = midY - this._wave(this._phase) * this.depth * amp;
    gc.strokeStyle = this.theme.scaleTick;
    gc.lineWidth   = 1;
    gc.beginPath();
    gc.moveTo(hx, py);
    gc.lineTo(hx, py + plotH);
    gc.stroke();
    gc.fillStyle = lineC;
    gc.beginPath();
    gc.arc(hx, hy, 3, 0, TWO_PI);
    gc.fill();
    gc.restore();

    // Rate / waveform readout, top-left
    push();
    textSize(8);
    textFont(this.theme.font || 'sans-serif');
    textAlign(LEFT, TOP);
    fill(this.theme.scaleText);
    noStroke();
    text(`${this.rate.toFixed(2)} Hz  ${this.waveform}${this.running ? '' : '  (paused)'}`, px + 2, py + 2);
    pop();

    if (this.label) this._drawLabel(x + pw / 2, y + ph - labelH + 1);
    if (this._isDisabled()) this._drawDisabled(x, y, pw, ph);
  }
}

// ─── Selector ────────────────────────────────────────────────────────────────
// Mechanical drum-style selector. Drag up/down on the control (or use the
// scroll wheel) to cycle through options. A gear wheel on the right rotates
// as you scroll. Only the selected option is fully visible at rest; adjacent
// options peek in at the drum edges during a drag.
// value is the selected option (set it with the option or its index); state is
// its index. Events: change (value, control) while it moves, release on let go.

class Selector extends ProControl {
  static about = _pcAbout('Selector', '▸', 'Selectors',
    'Steps through a list of options. Its value is the selected label.',
    'https://procontrols.org/docs/selectorsHelp.html#selector',
    { width: 140, height: 40 }, { tags: ['options', 'choice'] });
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    options: { kind: 'text',   label: 'Options', def: ['A', 'B', 'C'], list: true },
    state:   { kind: 'number', label: 'State',   def: 0, help: 'Index into options.' },
    style:   { kind: 'select', label: 'Style',   def: 'arrow', options: ['arrow', 'rotary'] },
    ..._PC_P_SIZE(140, 40),
    ..._PC_P_SPRING,
  };

  constructor(opts = {}) {
    super(opts);
    this.options       = opts.options       ?? ['A', 'B', 'C'];
    this.state         = opts.state         ?? _pcIndexIn(this.options, opts.value) ?? 0;
    this.style = opts.style ?? opts.selectorStyle ?? 'arrow'; // 'arrow' | 'rotary'
    this.width         = opts.width         ?? 140;
    this.height        = opts.height        ?? 40;

    // rotary-specific
    this._gearAngle    = 0;
    this._drumOffset   = 0;
    this._dragY        = null;
    this._stateAtDrag  = 0;
    this._angleAtDrag  = 0;

    // arrow-specific
    this._slideOffset  = 0;    // px; eases to 0 after each state change
    this._slideDir     = 1;    // direction of last change (+1 / -1)
    this._prevState    = null; // outgoing option index while animating
    this._arrowHover   = null; // 'left' | 'right' | null

    this._springDefault = opts.springDefault ?? this.state;
  }

  // value is the selected option; set it with an option or an index.
  get value()  { return this.options?.[this.state] ?? this.state; }
  set value(v) { const i = _pcIndexOrWarn(this, this.options, v, 'option'); if (i !== null) this.state = i; }

  _getPrimaryProperty() { return 'state'; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      options: [...this.options],
      state:   this.state,
      style:   this.style,
      width:   this.width,
      height:  this.height,
    };
  }

  // ── geometry ───────────────────────────────────────────────────────────────

  _teethW()   { return Math.max(14, Math.round(this.height * 0.28)); }
  _dispW()    { return this.width - this._teethW() - 9; }
  _panelH()   { return this.height + (this.label ? 16 : 4); }
  _spacing()  { return Math.round((this.height - 4) * 0.62); }
  _pxPerStep(){ return this._spacing(); }
  _arrowW()   { return 28; }

  // ── drawing ────────────────────────────────────────────────────────────────

  draw() {
    this._markDrawn();
    if (this.style === 'arrow') {
      this._drawArrow();
    } else {
      this._drawRotaryFrame();
    }
  }

  _drawRotaryFrame() {
    // Ease drum offset toward 0 when not actively dragging (click animation)
    if (!this._active && this._drumOffset !== 0) {
      this._drumOffset = Math.abs(this._drumOffset) > 0.4
        ? lerp(this._drumOffset, 0, 0.28)
        : 0;
    }

    const { x, y } = this;
    const panelH = this._panelH();
    const dispW  = this._dispW();
    const tw     = this._teethW();
    const tx     = x + dispW + 7;

    this._drawPanel(x, y, this.width, panelH);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow);
      rect(x, y, this.width, panelH, 4); pop();
    }

    this._drawDrum(x + 3, y + 2, dispW, this.height - 4);
    this._drawTeeth(tx, y + 2, tw, this.height - 4);

    if (this.label) this._drawLabel(x + this.width / 2, y + panelH - 14);
    if (this._isDisabled()) this._drawDisabled(x, y, this.width, panelH);
  }

  _drawArrow() {
    // Ease slide animation
    if (Math.abs(this._slideOffset) > 0.5) {
      this._slideOffset = lerp(this._slideOffset, 0, 0.14);
    } else {
      this._slideOffset = 0;
      this._prevState   = null;
    }

    const { x, y } = this;
    const ph   = this._panelH();
    const aw   = this._arrowW();
    const cy   = y + this.height / 2;
    const dispX = x + aw;
    const dispW = this.width - aw * 2;
    const cx   = dispX + dispW / 2;
    const gc   = drawingContext;

    this._drawPanel(x, y, this.width, ph);

    // Display window background
    push();
    noStroke();
    fill(this.theme.track);
    rect(dispX, y + 2, dispW, this.height - 4, 2);
    pop();

    // Arrow zone hover glow
    const lHit = this._arrowHover === 'left'  && !this._isDisabled();
    const rHit = this._arrowHover === 'right' && !this._isDisabled();
    if (lHit) {
      push(); noStroke(); fill(this.theme.hoverGlow);
      rect(x, y, aw, this.height, 4); pop();
    }
    if (rHit) {
      push(); noStroke(); fill(this.theme.hoverGlow);
      rect(x + this.width - aw, y, aw, this.height, 4); pop();
    }

    // Separators between arrow zones and display
    push();
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    line(dispX,        y + 4, dispX,        y + this.height - 4);
    line(dispX + dispW, y + 4, dispX + dispW, y + this.height - 4);
    pop();

    // Left arrow ◀
    const as = 5;
    push(); noStroke();
    fill(lHit ? this.theme.capIndicator : this.theme.scaleText);
    const lax = x + aw / 2;
    beginShape();
    vertex(lax - as, cy);
    vertex(lax + as, cy - as);
    vertex(lax + as, cy + as);
    endShape(CLOSE);
    pop();

    // Right arrow ▶
    push(); noStroke();
    fill(rHit ? this.theme.capIndicator : this.theme.scaleText);
    const rax = x + this.width - aw / 2;
    beginShape();
    vertex(rax + as, cy);
    vertex(rax - as, cy - as);
    vertex(rax - as, cy + as);
    endShape(CLOSE);
    pop();

    // Selected option text — clipped to display zone with slide offset
    gc.save();
    gc.beginPath();
    gc.rect(dispX, y, dispW, this.height);
    gc.clip();
    push();
    noStroke();
    const rdC = color(this.theme.readout);
    fill(red(rdC), green(rdC), blue(rdC));
    textSize(13);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    if (this.theme.font) textFont(this.theme.font);
    text(this.options[this.state], cx + this._slideOffset, cy);
    if (this._prevState !== null) {
      text(this.options[this._prevState], cx + this._slideOffset + this._slideDir * dispW, cy);
    }
    pop();
    gc.restore();

    // Progress indicator — one segment per option, lit segment = current state
    const n        = this.options.length;
    const segGap   = 2;
    const segH     = 3;
    const segAreaW = dispW - 8;
    const segW     = Math.max(2, (segAreaW - (n - 1) * segGap) / n);
    const segY     = y + this.height - segH - 4;
    const litC     = color(this.theme.readout);
    push();
    noStroke();
    for (let i = 0; i < n; i++) {
      const sx = dispX + 4 + i * (segW + segGap);
      fill(i === this.state
        ? litC
        : color(red(litC), green(litC), blue(litC), 65));
      rect(sx, segY, segW, segH, 1);
    }
    pop();

    if (this.label) this._drawLabel(x + this.width / 2, y + ph - 14);
    if (this._isDisabled()) this._drawDisabled(x, y, this.width, ph);
  }

  _drawDrum(dx, dy, dw, dh) {
    const n   = this.options.length;
    const cx  = dx + dw / 2;
    const cy  = dy + dh / 2;
    const off = this._drumOffset;
    const gc  = drawingContext;

    // ── clipped region ───────────────────────────────────────────────────────
    gc.save();
    gc.beginPath();
    if (gc.roundRect) gc.roundRect(dx, dy, dw, dh, 2);
    else              gc.rect(dx, dy, dw, dh);
    gc.clip();

    // Dark drum background
    const bgC = color(this.theme.track);
    const br  = red(bgC) | 0, bgG = green(bgC) | 0, bb = blue(bgC) | 0;
    gc.fillStyle = `rgb(${br},${bgG},${bb})`;
    gc.fillRect(dx, dy, dw, dh);

    // Items: prev / current / next.
    // Spacing < dh keeps adjacent items within (or just outside) the window at all
    // times, so they scroll into view immediately when the drum starts moving.
    const spacing = Math.round(dh * 0.62);
    const rdC = color(this.theme.readout);
    const rr  = red(rdC) | 0, rg = green(rdC) | 0, rb = blue(rdC) | 0;
    gc.textAlign    = 'center';
    gc.textBaseline = 'middle';
    for (let di = -1; di <= 1; di++) {
      const idx = ((this.state + di) % n + n) % n;
      const iy  = cy + di * spacing + off;
      if (iy < dy - spacing || iy > dy + dh + spacing) continue;
      if (di === 0) {
        gc.fillStyle = `rgba(${rr},${rg},${rb},1)`;
        gc.font      = 'bold 13px sans-serif';
      } else {
        gc.fillStyle = `rgba(${rr},${rg},${rb},0.35)`;
        gc.font      = '10px sans-serif';
      }
      gc.fillText(this.options[idx], cx, iy);
    }

    // Top/bottom gradient fade — simulates curved drum surface
    const fadH = dh * 0.38;
    const topG = gc.createLinearGradient(0, dy, 0, dy + fadH);
    topG.addColorStop(0, `rgba(${br},${bgG},${bb},1)`);
    topG.addColorStop(1, `rgba(${br},${bgG},${bb},0)`);
    gc.fillStyle = topG;
    gc.fillRect(dx, dy, dw, fadH);

    const botG = gc.createLinearGradient(0, dy + dh - fadH, 0, dy + dh);
    botG.addColorStop(0, `rgba(${br},${bgG},${bb},0)`);
    botG.addColorStop(1, `rgba(${br},${bgG},${bb},1)`);
    gc.fillStyle = botG;
    gc.fillRect(dx, dy + dh - fadH, dw, fadH);

    gc.restore();
    // ── end clip ─────────────────────────────────────────────────────────────

    // Window frame
    push();
    noFill();
    stroke(this.theme.trackStroke);
    strokeWeight(1.5);
    rect(dx, dy, dw, dh, 2);

    // Selection-zone bracket lines flanking the current item
    const lh = dh * 0.27;
    stroke(this.theme.capIndicator);
    strokeWeight(0.75);
    line(dx + 4, cy - lh, dx + dw - 4, cy - lh);
    line(dx + 4, cy + lh, dx + dw - 4, cy + lh);
    pop();
  }

  _drawTeeth(tx, ty, tw, th) {
    const gc = drawingContext;
    const n  = this.options.length;

    gc.save();
    gc.beginPath();
    gc.rect(tx, ty, tw, th);
    gc.clip();

    // Background — slightly darker than the panel
    const bgC = color(this.theme.panel);
    const br  = Math.max(0, (red(bgC)   | 0) - 12);
    const bg_ = Math.max(0, (green(bgC) | 0) - 12);
    const bb  = Math.max(0, (blue(bgC)  | 0) - 12);
    gc.fillStyle = `rgb(${br},${bg_},${bb})`;
    gc.fillRect(tx, ty, tw, th);

    // Segments — one per option, current state lit
    const segGap   = 2;
    const segAreaH = th - 2;
    const segH     = Math.max(1, (segAreaH - (n - 1) * segGap) / n);
    const litC     = color(this.theme.capIndicator);
    const lr = red(litC) | 0, lg = green(litC) | 0, lb = blue(litC) | 0;
    for (let i = 0; i < n; i++) {
      const sy = ty + 1 + i * (segH + segGap);
      gc.fillStyle = i === (n - 1 - this.state)
        ? `rgb(${lr},${lg},${lb})`
        : `rgba(${lr},${lg},${lb},0.22)`;
      if (gc.roundRect) {
        gc.beginPath();
        gc.roundRect(tx + 2, sy, tw - 4, segH, 1);
        gc.fill();
      } else {
        gc.fillRect(tx + 2, sy, tw - 4, segH);
      }
    }

    // Left shadow — drum curves away from viewer
    const lG = gc.createLinearGradient(tx, 0, tx + tw * 0.55, 0);
    lG.addColorStop(0, 'rgba(0,0,0,0.42)');
    lG.addColorStop(1, 'rgba(0,0,0,0)');
    gc.fillStyle = lG;
    gc.fillRect(tx, ty, tw, th);

    // Right rim highlight — edge catches the light
    const rG = gc.createLinearGradient(tx + tw * 0.55, 0, tx + tw, 0);
    rG.addColorStop(0, 'rgba(255,255,255,0)');
    rG.addColorStop(1, 'rgba(255,255,255,0.14)');
    gc.fillStyle = rG;
    gc.fillRect(tx, ty, tw, th);

    gc.restore();

    // Border
    push();
    noFill();
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(tx, ty, tw, th, 2);
    pop();
  }

  // ── hit-testing ────────────────────────────────────────────────────────────

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this._panelH();
  }

  _inTeeth(mx, my) {
    const tx = this.x + this._dispW() + 7;
    const tw = this._teethW();
    return mx >= tx && mx <= tx + tw &&
           my >= this.y + 2 && my <= this.y + this.height - 2;
  }

  // Returns 'left' | 'right' | 'center' | null for the arrow style
  _arrowZone(mx, my) {
    if (mx < this.x || mx > this.x + this.width ||
        my < this.y || my > this.y + this.height) return null;
    const aw = this._arrowW();
    if (mx < this.x + aw)                return 'left';
    if (mx > this.x + this.width - aw)  return 'right';
    return 'center';
  }

  // ── input ──────────────────────────────────────────────────────────────────

  _resetToDefault() {
    this._cancelSpring();
    this.state        = this._springDefault;
    this._slideOffset = 0;
    this._prevState   = null;
    this._dragY       = null;
    this._active      = false;
    this._fireChange();
    this._fireRelease();
  }

  mousePressed() {
    if (this._isDisabled()) return;
    const mx = this._mx(), my = this._my();
    const inBody  = mx >= this.x && mx <= this.x + this.width &&
                    my >= this.y && my <= this.y + this.height;
    const inLabel = this.label &&
                    mx >= this.x && mx <= this.x + this.width &&
                    my >  this.y + this.height &&
                    my <= this.y + this._panelH();
    if (!inBody && !inLabel) return;

    // Label: double-click resets; single click records time only
    if (inLabel) {
      if (this._isDoubleClick()) this._resetToDefault();
      return;
    }

    if (this.style === 'arrow') {
      const zone = this._arrowZone(mx, my);
      if (!zone) return;
      if (zone === 'center') {
        // Center display: double-click resets; single click does nothing
        if (this._isDoubleClick()) this._resetToDefault();
        return;
      }
      // Arrow buttons: advance state only — rapid double-clicks are intentional
      this._cancelSpring();
      const n     = this.options.length;
      const dispW = this.width - this._arrowW() * 2;
      const dir   = zone === 'left' ? -1 : 1;
      const prevState   = this.state;
      this.state        = (this.state + dir + n) % n;
      this._prevState   = prevState;
      this._slideDir    = dir;
      this._slideOffset = -dir * dispW;
      this._active      = true;
      this._fireChange();
    } else {
      if (this._inTeeth(mx, my)) {
        // Gear wheel: normal drag interaction only — rapid double-clicks intentional
        this._cancelSpring();
        this._active        = true;
        this._dragY         = mouseY;
        this._stateAtDrag   = this.state;
        this._angleAtDrag   = this._gearAngle;
        this._drumOffset    = 0;
        this._teethPress    = true;
        this._teethPressBot = my >= this.y + this.height / 2;
      } else {
        // Drum display: double-click resets
        if (this._isDoubleClick()) { this._resetToDefault(); return; }
        this._cancelSpring();
        this._active        = true;
        this._dragY         = mouseY;
        this._stateAtDrag   = this.state;
        this._angleAtDrag   = this._gearAngle;
        this._drumOffset    = 0;
        this._teethPress    = false;
        this._teethPressBot = my >= this.y + this.height / 2;
      }
    }
  }

  mouseReleased() {
    if (!this._active) return;
    if (this.style === 'arrow') {
      this._active = false;
      this._fireRelease();
      this._startSpring();
    } else {
      if (this._dragY !== null) {
        const pxPerStep = this._pxPerStep();
        const n         = this.options.length;
        const dy        = this._dragY - mouseY;

        let newState;
        if (this._teethPress && Math.abs(dy) < pxPerStep * 0.3) {
          const dir = this._teethPressBot ? -1 : 1;
          newState = (this.state + dir + n) % n;
          this._drumOffset = dir * this._spacing();
          this._gearAngle += dir * (Math.PI * 2) / 14;
        } else {
          newState = ((this._stateAtDrag + Math.round(dy / pxPerStep)) % n + n) % n;
          this._drumOffset = 0;
        }

        if (newState !== this.state) {
          this.state = newState;
          this._fireChange();
        }
      }
      this._active     = false;
      this._dragY      = null;
      this._teethPress = false;
      this._fireRelease();
      this._startSpring();
    }
  }

  // Spring for discrete state: snap back after springDuration seconds
  _startSpring() {
    if (!this.springBack) return;
    this._springActive  = true;
    this._springStartMs = millis();
  }

  _tickSpring() {
    if (!this._springActive) return;
    if ((millis() - this._springStartMs) / 1000 >= this.springDuration) {
      const prev = this.state;
      this.state = this._springDefault;
      this._springActive = false;
      if (this.state !== prev) {
        this._fireChange();
      }
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
    if (this.style === 'arrow') {
      this._arrowHover = this._arrowZone(this._mx(), this._my());
      return;
    }
    if (!this._active || this._dragY === null) return;

    const dy        = this._dragY - mouseY;
    const pxPerStep = this._pxPerStep();
    const teeth     = 14;
    const n         = this.options.length;

    const steps      = Math.trunc(dy / pxPerStep);
    this._drumOffset = -(dy - steps * pxPerStep);

    const newState = ((this._stateAtDrag + steps) % n + n) % n;
    if (newState !== this.state) {
      this.state = newState;
      this._fireChange();
    }

    this._gearAngle = this._angleAtDrag + (dy / pxPerStep) * ((Math.PI * 2) / teeth);
  }

  mouseWheel(e) {
    if (this._isDisabled() || !this._hovered) return;
    const dir = e.delta > 0 ? -1 : 1;
    const n   = this.options.length;
    const prev = this.state;
    this.state = (this.state + dir + n) % n;
    if (this.state === prev) return;
    if (this.style === 'arrow') {
      this._prevState   = prev;
      this._slideDir    = dir;
      this._slideOffset = -dir * (this.width - this._arrowW() * 2);
    } else {
      this._gearAngle += dir * ((Math.PI * 2) / 14);
    }
    this._fireChange();
  }
}

window.VUMeter        = VUMeter;
window.XYPad          = XYPad;
window.VUDial         = VUDial;
window.LEDMeter       = LEDMeter;
window.ADSRDisplay    = ADSRDisplay;
window.LFO            = LFO;
window.Selector       = Selector;

// ─── MultiSlider ──────────────────────────────────────────────────────────────
// A row of AnalogSliders that behaves like a small panel: multi.kick is the
// slider named kick, multi.values reads and writes them all, and
// multi.on('change', (value, slider) => …) hears every slider.
//
// `sliders` is an object whose keys are slider names and values are defaults:
//   sliders: { kick: 0.9, snare: 0.7, bass: 0.8 }
//
// For per-slider option overrides, pass an object instead of a number:
//   sliders: { kick: 0.9, bass: { value: 0.5, min: -20, max: 20, readout: 'db' } }
//
// Handlers get the slider that moved, and its value:
//   onChange: (value, slider) => console.log(slider.name, value)  // 'kick' 0.9

class MultiSlider extends ProControl {
  static about = _pcAbout('Multi slider', '▥', 'Sliders & Dials',
    'Several faders in a row. Its value is { name: number } for each slider.',
    'https://procontrols.org/docs/slidersHelp.html#multislider',
    { width: 176, height: 180 }, { tags: ['faders', 'bank'] });
  static ports = { out: 'bundle' };
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    sliders:    { kind: 'text', label: 'Sliders', def: { 1: 0.5, 2: 0.5, 3: 0.5 }, json: true, help: 'Slider names and starting values, e.g. { "kick": 0.9 }.' },
    horizontal: { kind: 'bool', label: 'Horizontal', def: false },
    gap:        { kind: 'number', label: 'Gap', def: 4 },
    ..._PC_P_RANGE,
    ..._PC_P_READOUT,
    style:      AnalogSlider.properties.style,
    showScale:  AnalogSlider.properties.showScale,
    ..._PC_P_SIZE(null, null),
    springBack:     _PC_P_SPRING.springBack,
    springDuration: _PC_P_SPRING.springDuration,
  };

  constructor(opts = {}) {
    super({ x: opts.x, y: opts.y, label: opts.label ?? '', theme: opts.theme, name: opts.name,
            disabled: opts.disabled, visible: opts.visible });
    this._takeHandlers(opts);

    this.horizontal = opts.horizontal ?? false;

    const sliders = opts.sliders ?? { '1': 0.5, '2': 0.5, '3': 0.5 };
    const keys    = Object.keys(sliders);
    const gap     = opts.gap ?? 4;

    this._names    = keys.map(k => k.replace(/[^a-zA-Z0-9]/g, ''));
    this._children = [];

    // Shared defaults applied to every child slider
    const base = {
      horizontal:     this.horizontal,
      showReadout:    opts.showReadout    ?? true,
      height:         opts.height         ?? (this.horizontal
                        ? ((opts.showReadout ?? true) ? 44 : 32)
                        : ((opts.showReadout ?? true) ? 180 : 166)),
      width:          opts.width,         // undefined → AnalogSlider auto-sizes
      min:            opts.min            ?? 0,
      max:            opts.max            ?? 1,
      readout:        opts.readout        ?? 'raw',
      decimals:       opts.decimals,   // undefined → per-format default precision
      scale:          opts.scale          ?? 'linear',
      step:           opts.step,
      showScale:      opts.showScale      ?? !this.horizontal,
      springBack:     opts.springBack     ?? false,
      springDuration: opts.springDuration ?? 1.0,
      style:          opts.style          ?? 'knob',
      theme:          opts.theme          ?? {},
    };

    // Build children relative to (0,0) — resolved position applied after
    let curX = 0, curY = 0;
    for (const name of keys) {
      const raw   = sliders[name];
      const isObj = (typeof raw === 'object' && raw !== null);
      const val   = isObj ? (raw.value ?? base.min) : raw;
      const over  = isObj ? raw : {};

      const s = new AnalogSlider({
        ...base,
        ...over,
        x:         this.horizontal ? 0    : curX,
        y:         this.horizontal ? curY : 0,
        value:     val,
        label:     name,
      });
      s._detach(); // managed by MultiSlider, not the global registry
      s._parentPanel = this;
      this._children.push(s);
      _pcLinkName(this, s);
      if (this.horizontal) {
        curY += s.height + gap;
      } else {
        curX += s.width + gap;
      }
    }

    // If explicit x/y was provided, offset children immediately.
    // If auto-placement is pending, leave children at (0,0) — the pre-hook
    // calls _resolveAutoPlace() in creation order before the first draw.
    if (!this._autoPlacePending) {
      for (const s of this._children) { s.x += this._x; s.y += this._y; }
    }
  }

  _getBindingFields() { return true; }

  _initSync(dataObj) {
    for (const child of this._children) {
      if (dataObj[child.name] !== undefined) {
        child.value = dataObj[child.name];   // data → control
      } else {
        dataObj[child.name] = child.value;   // control → data
      }
    }
  }

  _setupReactiveBinding() {
    if (!this._boundData) return;
    const self    = this;
    const dataObj = this._boundData;
    for (const child of this._children) {
      const c = child;
      let _val = dataObj[c.name];
      Object.defineProperty(dataObj, c.name, {
        get()  { return _val; },
        set(v) { _val = v; if (!self._syncingToData) c.value = v; },
        configurable: true,
        enumerable:   true,
      });
    }
  }

  _updateBoundData() {
    if (!this._boundData || this._syncingToData) return;
    this._syncingToData = true;
    Object.assign(this._boundData, this._values());
    this._syncingToData = false;
  }

  _cloneOpts() {
    const slidersMap = {};
    this._children.forEach(s => {
      slidersMap[s.name] = {
        name:          s.name,
        label:         s.label,
        value:         s.value,
        min:           s.min,
        max:           s.max,
        readout:       s.readout,
        showReadout:   s.showReadout,
        decimals:      s._decimalsSet ? s.decimals : undefined,
        scale:         s.scale,
        showScale:     s.showScale,
        showFader:     s.showFader,
        springBack:    s.springBack,
        springDuration: s.springDuration,
        style:         s.style,
        height:        s.height,
        width:         s.width,
      };
    });
    const a = this._children[0], b = this._children[1];
    const gap = (a && b)
      ? (this.horizontal ? b.y - (a.y + a.height) : b.x - (a.x + a.width))
      : 4;
    return {
      x:          this._x,
      y:          this._y,
      label:      this.label,
      name:       this.name,
      theme:      Object.assign({}, this.theme),
      horizontal: this.horizontal,
      disabled:   this.disabled,
      visible:    this.visible,
      gap:        gap,
      sliders:    slidersMap,
    };
  }

  _resolveAutoPlace() {
    const bb = this._bb();
    if (!bb) return;
    const { x, y } = _autoNext(bb.w, bb.h);
    this._x = x; this._y = y;
    this._autoPlacePending = false;
    for (const s of this._children) { s.x += x; s.y += y; }
  }

  // ── Public API ────────────────────────────────────────────────────────────

  _values() {
    const v = {};
    this._children.forEach(c => { v[c.name] = c.value; });
    return v;
  }

  get values() { return this._values(); }
  set values(obj) { _pcSetValues(this, obj); }

  // value is the same as values: { name: value } for every slider.
  get value()  { return this._values(); }
  set value(v) { if (v && typeof v === 'object') _pcSetValues(this, v); }

  slider(name) {
    return _pcFindChild(this._children, name);
  }

  _bounds() { return this._bb(); }

  // ── Rendering ─────────────────────────────────────────────────────────────

  _bb() {
    if (!this._children.length) return null;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const s of this._children) {
      x1 = Math.min(x1, s.x);      y1 = Math.min(y1, s.y);
      x2 = Math.max(x2, s.x + s.width); y2 = Math.max(y2, s.y + s.height);
    }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  mouseMoved()    { for (const s of this._children) s.mouseMoved(); }
  mousePressed()  { for (const s of this._children) s.mousePressed(); }
  mouseReleased() { for (const s of this._children) s.mouseReleased(); }
  mouseWheel(e)   { for (const s of this._children) s.mouseWheel(e); }
  _tickSpring()   { for (const s of this._children) s._tickSpring(); }

  draw() {
    this._markDrawn();
    const bb = this._bb();
    if (bb) _drawBevelGroup(this.theme, bb.x, bb.y, bb.w, bb.h);
    for (const s of this._children) s.draw();
  }

  destroy() {
    super.destroy();
    for (const s of this._children) s._destroyed = true;
  }
}

window.MultiSlider = MultiSlider;

// ─── MultiDial ────────────────────────────────────────────────────────────────
// A row of Dials that behaves like a small panel: multi.freq is the dial
// named freq, multi.values reads and writes them all, and
// multi.on('change', (value, dial) => …) hears every dial.
//
// `dials` is an object whose keys are dial names and values are defaults:
//   dials: { freq: 440, q: 0.7, gain: 0 }
//
// For per-dial option overrides, pass an object instead of a number:
//   dials: { freq: { value: 440, min: 20, max: 20000 }, gain: 0 }
//
// Handlers get the dial that moved, and its value:
//   onChange: (value, dial) => console.log(dial.name, value)  // 'freq' 440

class MultiDial extends ProControl {
  static about = _pcAbout('Multi dial', '◎', 'Sliders & Dials',
    'Several knobs in a row. Its value is { name: number } for each dial.',
    'https://procontrols.org/docs/slidersHelp.html#multidial',
    { width: 218, height: 96 }, { tags: ['knobs', 'bank'] });
  static ports = { out: 'bundle' };
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    dials:      { kind: 'text', label: 'Dials', def: { 1: 0.5, 2: 0.5, 3: 0.5 }, json: true, help: 'Dial names and starting values, e.g. { "freq": 440 }.' },
    horizontal: { kind: 'bool', label: 'Horizontal', def: true },
    gap:        { kind: 'number', label: 'Gap', def: 4 },
    ..._PC_P_RANGE,
    ..._PC_P_READOUT,
    size:       Dial.properties.size,
    style:      Dial.properties.style,
    showScale:  Dial.properties.showScale,
    showKnob:   Dial.properties.showKnob,
    springBack:     _PC_P_SPRING.springBack,
    springDuration: _PC_P_SPRING.springDuration,
  };

  constructor(opts = {}) {
    super({ x: opts.x, y: opts.y, label: opts.label ?? '', theme: opts.theme, name: opts.name,
            disabled: opts.disabled, visible: opts.visible });
    this._takeHandlers(opts);

    this.horizontal = opts.horizontal ?? true; // true = row, false = column

    const dials = opts.dials ?? { '1': 0.5, '2': 0.5, '3': 0.5 };
    const keys  = Object.keys(dials);
    const gap   = opts.gap ?? 4;

    this._names    = keys.map(k => k.replace(/[^a-zA-Z0-9]/g, ''));
    this._children = [];

    const base = {
      size:           opts.size           ?? 70,
      min:            opts.min            ?? 0,
      max:            opts.max            ?? 1,
      readout:        opts.readout        ?? 'raw',
      showReadout:    opts.showReadout    ?? true,
      decimals:       opts.decimals,   // undefined → per-format default precision
      scale:          opts.scale          ?? 'linear',
      step:           opts.step,
      showScale:      opts.showScale      ?? false,
      showKnob:       opts.showKnob       ?? true,
      style:          opts.style ?? opts.dialStyle ?? 'classic',
      springBack:     opts.springBack     ?? false,
      springDuration: opts.springDuration ?? 1.0,
      theme:          opts.theme          ?? {},
    };

    // Build children relative to (0,0) — resolved position applied after
    let curX = 0, curY = 0;
    for (const name of keys) {
      const raw   = dials[name];
      const isObj = (typeof raw === 'object' && raw !== null);
      const val   = isObj ? (raw.value ?? base.min) : raw;
      const over  = isObj ? raw : {};

      const d = new Dial({
        ...base,
        ...over,
        x:         this.horizontal ? curX : 0,
        y:         this.horizontal ? 0    : curY,
        value:     val,
        label:     name,
      });
      d._detach(); // managed by MultiDial, not the global registry
      d._parentPanel = this;
      this._children.push(d);
      _pcLinkName(this, d);
      if (this.horizontal) {
        curX += d.size + gap;
      } else {
        curY += d._panelH() + gap;
      }
    }

    // If explicit x/y was provided, offset children immediately.
    // If auto-placement is pending, leave children at (0,0) — the pre-hook
    // calls _resolveAutoPlace() in creation order before the first draw.
    if (!this._autoPlacePending) {
      for (const d of this._children) { d.x += this._x; d.y += this._y; }
    }
  }

  _getBindingFields() { return true; }

  _initSync(dataObj) {
    for (const child of this._children) {
      if (dataObj[child.name] !== undefined) {
        child.value = dataObj[child.name];   // data → control
      } else {
        dataObj[child.name] = child.value;   // control → data
      }
    }
  }

  _setupReactiveBinding() {
    if (!this._boundData) return;
    const self    = this;
    const dataObj = this._boundData;
    for (const child of this._children) {
      const c = child;
      let _val = dataObj[c.name];
      Object.defineProperty(dataObj, c.name, {
        get()  { return _val; },
        set(v) { _val = v; if (!self._syncingToData) c.value = v; },
        configurable: true,
        enumerable:   true,
      });
    }
  }

  _updateBoundData() {
    if (!this._boundData || this._syncingToData) return;
    this._syncingToData = true;
    Object.assign(this._boundData, this._values());
    this._syncingToData = false;
  }

  _cloneOpts() {
    const dialsMap = {};
    this._children.forEach(d => {
      dialsMap[d.name] = {
        name:          d.name,
        label:         d.label,
        value:         d.value,
        min:           d.min,
        max:           d.max,
        readout:       d.readout,
        showReadout:   d.showReadout,
        decimals:      d._decimalsSet ? d.decimals : undefined,
        scale:         d.scale,
        showScale:     d.showScale,
        showKnob:      d.showKnob,
        style:         d.style,
        size:          d.size,
      };
    });
    const a = this._children[0], b = this._children[1];
    const gap = (a && b)
      ? (this.horizontal ? b.x - (a.x + a.width) : b.y - (a.y + a._panelH()))
      : 4;
    return {
      x:          this._x,
      y:          this._y,
      label:      this.label,
      name:       this.name,
      theme:      Object.assign({}, this.theme),
      horizontal: this.horizontal,
      disabled:   this.disabled,
      visible:    this.visible,
      gap:        gap,
      dials:      dialsMap,
    };
  }

  _resolveAutoPlace() {
    const bb = this._bb();
    if (!bb) return;
    const { x, y } = _autoNext(bb.w, bb.h);
    this._x = x; this._y = y;
    this._autoPlacePending = false;
    for (const d of this._children) { d.x += x; d.y += y; }
  }

  // ── Public API ────────────────────────────────────────────────────────────

  _values() {
    const v = {};
    this._children.forEach(c => { v[c.name] = c.value; });
    return v;
  }

  get values() { return this._values(); }
  set values(obj) { _pcSetValues(this, obj); }

  // value is the same as values: { name: value } for every dial.
  get value()  { return this._values(); }
  set value(v) { if (v && typeof v === 'object') _pcSetValues(this, v); }

  dial(name) {
    return _pcFindChild(this._children, name);
  }

  _bounds() { return this._bb(); }

  // ── Rendering ─────────────────────────────────────────────────────────────

  _bb() {
    if (!this._children.length) return null;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const d of this._children) {
      x1 = Math.min(x1, d.x);          y1 = Math.min(y1, d.y);
      x2 = Math.max(x2, d.x + d.size); y2 = Math.max(y2, d.y + d._panelH());
    }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  mouseMoved()    { for (const d of this._children) d.mouseMoved(); }
  mousePressed()  { for (const d of this._children) d.mousePressed(); }
  mouseReleased() { for (const d of this._children) d.mouseReleased(); }
  mouseWheel(e)   { for (const d of this._children) d.mouseWheel(e); }
  _tickSpring()   { for (const d of this._children) d._tickSpring(); }

  draw() {
    this._markDrawn();
    const bb = this._bb();
    if (bb) _drawBevelGroup(this.theme, bb.x, bb.y, bb.w, bb.h);
    for (const d of this._children) d.draw();
  }

  destroy() {
    super.destroy();
    for (const d of this._children) d._destroyed = true;
  }
}

window.MultiDial = MultiDial;

// ─── GridPad ──────────────────────────────────────────────────────────────────
// A 2-D grid of cells in several modes:
//   'toggle'  — click to flip each cell 0 ↔ 1
//   'percent' — hold left/right click to raise/lower a 0–1 value per cell;
//               double-click snaps to 0 or 1
//   'radio'   — exactly one cell is on at a time; clicking a cell selects it
//               and deselects all others; clicking the active cell deselects it
//   'button'  — momentary: a cell is lit only while held (press / release)
//   'colorselect' — clicking a cell steps it through the options colors
//
// Options:
//   rows, cols        grid dimensions
//   mode              'toggle' (default) | 'percent' | 'radio' | 'button' | 'colorselect'
//   cellSize          pixel size of each cell (default 20)
//   cellGap           gap between cells (default 2)
//   hGroup / vGroup   draw a bevel separator every N cols/rows (0 = none)
//   groupGap          extra px at each group boundary (default 4)
//   values            initial [[row][col]] 2-D array
//   rate              percent change per frame while held (default 0.02)
//   Events: press when a cell is pressed, change (value, control) when cell
//   values change, release on let go. lastCell is { r, c, value, state }.

class GridPad extends ProControl {
  static about = _pcAbout('Grid pad', '▦', 'Buttons & Pads',
    'A grid of cells: toggles, a step sequencer, or a color picker. Its value is the grid, row by row.',
    'https://procontrols.org/docs/buttonsHelp.html#gridpad',
    { width: 98, height: 102 }, { tags: ['grid', 'sequencer', 'pads'] });
  static ports = { out: 'list' };
  static events = _PC_EV_BUTTON;
  static properties = {
    ...ProControl.properties,
    rows:     { kind: 'number', label: 'Rows',      def: 4 },
    cols:     { kind: 'number', label: 'Columns',   def: 4 },
    mode:     { kind: 'select', label: 'Mode',      def: 'toggle', options: ['toggle', 'radio', 'button', 'percent', 'colorselect'] },
    cellSize: { kind: 'number', label: 'Cell size', def: 20 },
    cellGap:  { kind: 'number', label: 'Cell gap',  def: 2 },
    hGroup:   { kind: 'number', label: 'Group every N columns', def: 0 },
    vGroup:   { kind: 'number', label: 'Group every N rows',    def: 0 },
    groupGap: { kind: 'number', label: 'Group gap', def: 4 },
    rate:     { kind: 'number', label: 'Fill rate', def: 0.02, help: 'percent mode: how fast a held cell fills, per frame.' },
    options:  { kind: 'text',   label: 'Colors',    def: [], json: true, help: 'colorselect mode: colors, or { color, value } objects.' },
    values:   { kind: 'text',   label: 'Values',    def: null, json: true, help: 'Starting grid, rows of numbers.' },
  };

  constructor(opts = {}) {
    super(opts);
    this.rows     = opts.rows     ?? 4;
    this.cols     = opts.cols     ?? 4;
    this.mode     = opts.mode     ?? 'toggle';
    this.cellSize = opts.cellSize ?? 20;
    this.cellGap  = opts.cellGap  ?? 2;
    this.hGroup   = opts.hGroup   ?? 0;
    this.vGroup   = opts.vGroup   ?? 0;
    this.groupGap = opts.groupGap ?? 4;
    this._rate    = opts.rate     ?? 0.02;
    this._pad     = 6;

    // Normalize options for 'colorselect' mode.
    // Accepts string[] or {color,value?}[] — value defaults to the color string.
    this._options = (opts.options ?? []).map(o =>
      (typeof o === 'string') ? { color: o, value: o }
                              : { color: o.color, value: o.value ?? o.color }
    );

    const iv = opts.values;
    this._vals = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => {
        const raw = iv?.[r]?.[c] ?? 0;
        if (this.mode === 'colorselect') {
          // Accept a numeric index directly, or match by semantic value/color.
          if (typeof raw === 'number') return constrain(Math.round(raw), 0, Math.max(0, this._options.length - 1));
          const idx = this._options.findIndex(o => o.value === raw || o.color === raw);
          return idx >= 0 ? idx : 0;
        }
        return raw;
      })
    );
    this._initVals = this._vals.map(row => [...row]);

    this._activeCell  = null;
    this._dir         = 1;
    this._lastCell    = null;
    this._pressedCell = null;  // button mode only
    this.lastCell     = null;  // public: { r, c, value, state } of the most recently pressed or released cell

    this._highlights = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));

    if (!GridPad._ctxBlocked) {
      GridPad._ctxBlocked = true;
      if (typeof document !== 'undefined') {
        document.addEventListener('contextmenu', e => {
          if (e.target?.tagName === 'CANVAS') e.preventDefault();
        });
      }
    }
  }

  _getPrimaryProperty() { return 'values'; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      rows:     this.rows,
      cols:     this.cols,
      mode:     this.mode,
      cellSize: this.cellSize,
      cellGap:  this.cellGap,
      hGroup:   this.hGroup,
      vGroup:   this.vGroup,
      groupGap: this.groupGap,
      rate:     this._rate,
      options:  this._options.map(o => ({...o})),
      values:   this._vals.map(row => [...row]),
    };
  }

  // ── geometry ─────────────────────────────────────────────────────────────────

  _colX(c) {
    const gs = this.hGroup ? Math.floor(c / this.hGroup) * this.groupGap : 0;
    return this.x + this._pad + c * (this.cellSize + this.cellGap) + gs;
  }

  _rowY(r) {
    const gs = this.vGroup ? Math.floor(r / this.vGroup) * this.groupGap : 0;
    return this.y + this._pad + r * (this.cellSize + this.cellGap) + gs;
  }

  _totalW() {
    const gs = this.hGroup ? Math.floor((this.cols - 1) / this.hGroup) * this.groupGap : 0;
    return this._pad * 2 + this.cols * this.cellSize + (this.cols - 1) * this.cellGap + gs;
  }

  _totalH() {
    const gs = this.vGroup ? Math.floor((this.rows - 1) / this.vGroup) * this.groupGap : 0;
    return this._pad * 2 + this.rows * this.cellSize + (this.rows - 1) * this.cellGap + gs + (this.label ? 16 : 4);
  }

  _cellAt(mx, my) {
    for (let r = 0; r < this.rows; r++) {
      const cy = this._rowY(r);
      if (my < cy || my > cy + this.cellSize) continue;
      for (let c = 0; c < this.cols; c++) {
        const cx = this._colX(c);
        if (mx >= cx && mx <= cx + this.cellSize) return { r, c };
      }
    }
    return null;
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this._totalW() &&
           my >= this.y && my <= this.y + this._totalH();
  }

  // ── public API ────────────────────────────────────────────────────────────────

  get values() {
    if (this.mode === 'colorselect') {
      return this._vals.map(row => row.map(idx => this._options[idx]?.value ?? null));
    }
    return this._vals.map(row => [...row]);
  }
  set values(grid) {
    if (!Array.isArray(grid)) return;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const v = grid[r]?.[c];
        if (v === undefined) continue;
        if (this.mode === 'colorselect' && typeof v !== 'number') {
          const i = this._options.findIndex(o => o.value === v || o.color === v);
          if (i >= 0) this._vals[r][c] = i;
        } else {
          this.setValue(r, c, v);
        }
      }
    }
  }

  // value is the whole grid, the same as values.
  get value()  { return this._vals ? this.values : null; }
  set value(v) { this.values = v; }

  getValue(r, c) {
    if (this.mode === 'colorselect') return this._options[this._vals[r]?.[c]]?.value ?? null;
    return this._vals[r]?.[c] ?? 0;
  }

  setValue(r, c, v) {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
    if (this.mode === 'colorselect') {
      this._vals[r][c] = constrain(Math.round(v), 0, Math.max(0, this._options.length - 1));
    } else if (this.mode === 'toggle' || this.mode === 'radio') {
      if (this.mode === 'radio' && v) {
        for (let rr = 0; rr < this.rows; rr++)
          for (let cc = 0; cc < this.cols; cc++)
            this._vals[rr][cc] = 0;
      }
      this._vals[r][c] = v ? 1 : 0;
    } else {
      this._vals[r][c] = constrain(v, 0, 1);
    }
  }

  highlightCell(r, c, on) {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
    this._highlights[r][c] = on;
  }

  highlightRow(r, on) {
    if (r < 0 || r >= this.rows) return;
    for (let c = 0; c < this.cols; c++) this._highlights[r][c] = on;
  }

  highlightCol(c, on) {
    if (c < 0 || c >= this.cols) return;
    for (let r = 0; r < this.rows; r++) this._highlights[r][c] = on;
  }

  // ── drawing ───────────────────────────────────────────────────────────────────

  draw() {
    this._markDrawn();
    const w = this._totalW();
    const h = this._totalH();
    this._drawPanel(this.x, this.y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow);
      rect(this.x, this.y, w, h, 4); pop();
    }

    const litC = color(this.theme.capIndicator);
    const dimC = color(this.theme.track);

    // Pass 1: cell fills
    push();
    noStroke();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.mode === 'button') {
          const pressed = this._pressedCell?.r === r && this._pressedCell?.c === c;
          fill(pressed ? litC : dimC);
        } else if (this.mode === 'colorselect') {
          const optColor = this._options[this._vals[r][c]]?.color;
          fill(optColor ? color(optColor) : dimC);
        } else {
          const val = this._vals[r][c];
          fill((this.mode === 'toggle' || this.mode === 'radio') ? (val ? litC : dimC) : lerpColor(dimC, litC, val));
        }
        rect(this._colX(c), this._rowY(r), this.cellSize, this.cellSize, 2);
      }
    }
    pop();

    // Pass 2: per-cell bevel (raised normally, sunken when button is pressed)
    const gc = drawingContext;
    gc.save();
    gc.lineWidth = 1;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cx = this._colX(c);
        const cy = this._rowY(r);
        const cs = this.cellSize;
        const pressed = this.mode === 'button' &&
                        this._pressedCell?.r === r && this._pressedCell?.c === c;

        // Top + left inner edge
        gc.strokeStyle = pressed ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.42)';
        gc.beginPath();
        gc.moveTo(cx + 1.5, cy + cs - 1.5);
        gc.lineTo(cx + 1.5, cy + 1.5);
        gc.lineTo(cx + cs - 1.5, cy + 1.5);
        gc.stroke();

        // Bottom + right inner edge
        gc.strokeStyle = pressed ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.38)';
        gc.beginPath();
        gc.moveTo(cx + 1.5, cy + cs - 1.5);
        gc.lineTo(cx + cs - 1.5, cy + cs - 1.5);
        gc.lineTo(cx + cs - 1.5, cy + 1.5);
        gc.stroke();
      }
    }
    gc.restore();

    // Pass 3: highlight outlines
    if (this._highlights.some(row => row.some(v => v))) {
      push();
      noFill();
      stroke(this.theme.capIndicator);
      strokeWeight(2);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this._highlights[r][c]) {
            rect(this._colX(c) + 1, this._rowY(r) + 1, this.cellSize - 2, this.cellSize - 2, 2);
          }
        }
      }
      pop();
    }

    this._drawGroupLines();

    if (this.label) this._drawLabel(this.x + w / 2, this.y + h - 13);
    if (this._isDisabled()) this._drawDisabled(this.x, this.y, w, h);
  }

  _drawGroupLines() {
    if (!this.hGroup && !this.vGroup) return;
    const hiC  = lerpColor(color(this.theme.panel), color(this.theme.capHighlight), 0.5);
    const shC  = lerpColor(color(this.theme.panel), color(this.theme.panelStroke),  0.65);
    const half = Math.round(this.groupGap / 2);
    push();
    strokeWeight(1);
    noFill();
    if (this.hGroup) {
      const top = this._rowY(0);
      const bot = this._rowY(this.rows - 1) + this.cellSize;
      for (let g = 1; g * this.hGroup < this.cols; g++) {
        const lx = this._colX(g * this.hGroup) - half - 1;
        stroke(hiC); line(lx,     top, lx,     bot);
        stroke(shC); line(lx + 1, top, lx + 1, bot);
      }
    }
    if (this.vGroup) {
      const lft = this._colX(0);
      const rgt = this._colX(this.cols - 1) + this.cellSize;
      for (let g = 1; g * this.vGroup < this.rows; g++) {
        const ly = this._rowY(g * this.vGroup) - half - 1;
        stroke(hiC); line(lft, ly,     rgt, ly);
        stroke(shC); line(lft, ly + 1, rgt, ly + 1);
      }
    }
    pop();
  }

  // lastCell: the cell most recently pressed or released, with its value and
  // state ('change', 'on', 'off' or 'reset').
  _setLastCell(r, c, state) {
    this.lastCell = {
      r, c,
      value: (r !== null && c !== null) ? this.getValue(r, c) : null,
      state,
    };
  }

  // ── input ─────────────────────────────────────────────────────────────────────
  // press on mouse down (with change when a cell's value changes), change
  // while a percent cell fills, release on mouse up. Handlers get
  // (values, pad); pad.lastCell says which cell.

  mousePressed() {
    if (this._isDisabled() || !this._containsPoint(this._mx(), this._my())) return;
    const cell = this._cellAt(this._mx(), this._my());
    if (!cell) {
      // Label area: double-click resets all cells to initial values
      if (this.label && this._my() >= this.y + this._totalH() - 16 && this._isDoubleClick()) {
        this._vals = this._initVals.map(row => [...row]);
        this._setLastCell(null, null, 'reset');
        this._active = true;
        this._firePress();
        this._fireChange();
      }
      return;
    }
    const { r, c } = cell;
    this._active = true;

    if (this.mode === 'toggle') {
      this._vals[r][c] = this._vals[r][c] ? 0 : 1;
      this._setLastCell(r, c, 'change');
      this._firePress();
      this._fireChange();
      return;
    }

    if (this.mode === 'radio') {
      const wasOn = !!this._vals[r][c];
      for (let rr = 0; rr < this.rows; rr++)
        for (let cc = 0; cc < this.cols; cc++)
          this._vals[rr][cc] = 0;
      this._vals[r][c] = wasOn ? 0 : 1;
      this._setLastCell(r, c, 'change');
      this._firePress();
      this._fireChange();
      return;
    }

    if (this.mode === 'colorselect') {
      const n = this._options.length;
      if (n > 0) {
        const dir = (mouseButton === RIGHT) ? -1 : 1;
        this._vals[r][c] = ((this._vals[r][c] + dir) % n + n) % n;
        this._setLastCell(r, c, 'change');
        this._firePress();
        this._fireChange();
      } else {
        this._setLastCell(r, c, 'change');
        this._firePress();
      }
      return;
    }

    if (this.mode === 'button') {
      this._pressedCell = { r, c };
      this._setLastCell(r, c, 'on');
      this._firePress();
      return;
    }

    // percent mode
    this._dir        = (mouseButton === RIGHT) ? -1 : 1;
    this._activeCell = { r, c };
    this._setLastCell(r, c, 'change');
    this._firePress();

    const now = millis();
    if (this._lastCell?.r === r && this._lastCell?.c === c &&
        now - this._lastCell.t < 350) {
      // Use the value captured at first-click time so the hold effect
      // accumulating between clicks doesn't interfere with snap direction.
      const v0 = this._lastCell.v0;
      this._vals[r][c] = v0 <= 0 ? 1 : v0 >= 1 ? 0 : v0 >= 0.5 ? 1 : 0;
      this._setLastCell(r, c, 'change');
      this._fireChange();
      this._lastCell = null; this._activeCell = null;
      return;
    }
    this._lastCell = { r, c, t: now, v0: this._vals[r][c] };
  }

  mouseReleased() {
    if (!this._active) return;
    this._active = false;
    if (this.mode === 'button') {
      const pc = this._pressedCell;
      this._pressedCell = null;
      if (pc) this._setLastCell(pc.r, pc.c, 'off');
    }
    this._activeCell = null;
    this._fireRelease();
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
  }

  _tickSpring() {
    super._tickSpring();
    if (!this._active || !this._activeCell || this.mode !== 'percent') return;
    const { r, c } = this._activeCell;
    const prev = this._vals[r][c];
    this._vals[r][c] = constrain(prev + this._rate * this._dir, 0, 1);
    if (this._vals[r][c] === prev) return;
    this._setLastCell(r, c, 'change');
    this._fireChange();
  }
}

GridPad._ctxBlocked = false;
window.GridPad = GridPad;

// ─── TagSelector ─────────────────────────────────────────────────────────────
// Multi-select chip panel. Each string in opts.words is shown as a rounded
// pill; clicking toggles selection. Double-click the label to reset to the
// initial selection.
// value is the array of selected words. Events: press, change (value, control)
// and release. tags.lastChange is { added, removed }: one is non-null during a
// toggle; both are null on a label double-click reset.

class TagSelector extends ProControl {
  static about = _pcAbout('Tags', '#', 'Selectors',
    'A wrap of words you can turn on and off. Its value is the list of selected words.',
    'https://procontrols.org/docs/selectorsHelp.html#tagSelector',
    { width: 200, height: 64 }, { tags: ['tags', 'pills', 'multi'] });
  static ports = { out: 'list' };
  static events = _PC_EV_BUTTON;
  static properties = {
    ...ProControl.properties,
    words:    { kind: 'text', label: 'Words',    def: ['Tag 1', 'Tag 2', 'Tag 3'], list: true },
    selected: { kind: 'text', label: 'Selected', def: [], list: true },
    ..._PC_P_SIZE(200, null),
  };

  constructor(opts = {}) {
    super(opts);
    this.words     = opts.words    ?? ['Tag 1', 'Tag 2', 'Tag 3'];
    const sel      = opts.selected ?? (Array.isArray(opts.value) ? opts.value : []);
    this._selected = new Set(sel);
    this._initSel  = new Set(sel);
    this.lastChange = { added: null, removed: null };  // the word the last press added or removed
    this.width     = opts.width    ?? 200;
    this._fixedH   = opts.height   ?? null;

    this._pillH    = 20;
    this._padX     = 8;
    this._gap      = 5;
    this._rowGap   = 6;
    this._inPad    = 8;
    this._labelH   = this.label ? 14 : 0;
    this._sbW      = 5;   // scrollbar width

    this._layout      = [];
    this._layoutDirty = true;
    this._hoveredWord = null;
    this._scrollY     = 0;
    this._contentH    = 0;
    this._maxScrollY  = 0;
    this.height       = this._fixedH ?? 0;

    this._sbDragging        = false;
    this._sbDragStartY      = 0;
    this._sbDragStartScroll = 0;
    this._sbThumbHov        = false;

    this._buildLayout();
  }

  _getPrimaryProperty() { return 'selected'; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      words:    [...this.words],
      selected: [...this._selected],
      width:    this.width,
      height:   this._fixedH ?? undefined,
    };
  }

  get selected() { return [...this._selected]; }
  set selected(arr) { this._selected = new Set(arr); }

  // value is the list of selected words, the same as selected.
  get value()  { return this._selected ? [...this._selected] : []; }
  set value(v) { if (Array.isArray(v)) this._selected = new Set(v); }

  _buildLayout() {
    this._layoutDirty = false;
    this._layout = [];

    // Reserve scrollbar gutter when height is fixed so pills never overlap it
    const sbGutter  = this._fixedH !== null ? this._sbW + 3 : 0;
    const rightEdge = this.width - this._inPad - sbGutter;

    let curX = this._inPad;
    let curY = this._inPad;

    push();
    textSize(9);
    if (this.theme.font) textFont(this.theme.font);

    for (const word of this.words) {
      const pw = textWidth(word) + this._padX * 2;
      if (curX > this._inPad && curX + pw > rightEdge) {
        curX  = this._inPad;
        curY += this._pillH + this._rowGap;
      }
      this._layout.push({ word, rx: curX, ry: curY, w: pw, h: this._pillH });
      curX += pw + this._gap;
    }
    pop();

    const bottom = this._layout.length > 0
      ? Math.max(...this._layout.map(p => p.ry + p.h))
      : 0;
    this._contentH = bottom + this._inPad;

    if (this._fixedH === null) {
      this.height      = this._contentH + this._labelH;
      this._maxScrollY = 0;
    } else {
      this.height      = this._fixedH;
      this._maxScrollY = Math.max(0, this._contentH - (this._fixedH - this._labelH));
    }

    this._scrollY = constrain(this._scrollY, 0, this._maxScrollY);
  }

  _panelH() { return this.height; }

  _sbGeom() {
    const { x, y, width: w, height: h } = this;
    const trackX = x + w - this._sbW - 2;
    const trackY = y + 3;
    const trackH = h - this._labelH - 6;
    const thumbH = Math.max(14, trackH * trackH / this._contentH);
    const thumbY = this._maxScrollY > 0
      ? trackY + (this._scrollY / this._maxScrollY) * (trackH - thumbH)
      : trackY;
    return { trackX, trackY, trackH, thumbH, thumbY };
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _pillAt(mx, my) {
    const visTop = this.y + 1;
    const visBot = this.y + this.height - this._labelH - 1;
    for (const pill of this._layout) {
      const px = this.x + pill.rx;
      const py = this.y + pill.ry - this._scrollY;
      if (py + pill.h < visTop || py > visBot) continue;
      if (mx >= px && mx <= px + pill.w && my >= py && my <= py + pill.h) {
        return pill.word;
      }
    }
    return null;
  }

  draw() {
    this._markDrawn();
    if (this._layoutDirty) this._buildLayout();

    const { x, y, width: w, height: h } = this;
    const scrollable = this._maxScrollY > 0;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow); rect(x, y, w, h, 4); pop();
    }

    // Clip pill content to interior (above label)
    const gc = drawingContext;
    gc.save();
    gc.beginPath();
    gc.rect(x + 1, y + 1, w - 2, h - this._labelH - 1);
    gc.clip();

    for (const pill of this._layout) {
      const px  = x + pill.rx;
      const py  = y + pill.ry - this._scrollY;
      const sel = this._selected.has(pill.word);
      const hov = this._hoveredWord === pill.word && !this._isDisabled();
      const pr  = 5;

      push();
      noStroke();
      textSize(9);
      if (this.theme.font) textFont(this.theme.font);

      if (sel) {
        const ic = color(this.theme.capIndicator);
        fill(red(ic), green(ic), blue(ic), hov ? 72 : 48);
        rect(px, py, pill.w, pill.h, pr);
        stroke(this.theme.capIndicator);
        strokeWeight(1.5);
        noFill();
        rect(px, py, pill.w, pill.h, pr);
        noStroke();
        fill(this.theme.capIndicator);
      } else {
        fill(this.theme.bg);
        stroke(hov ? this.theme.capIndicator : this.theme.panelStroke);
        strokeWeight(1);
        rect(px, py, pill.w, pill.h, pr);
        noStroke();
        fill(this.theme.label);
      }

      textAlign(CENTER, CENTER);
      text(pill.word, px + pill.w / 2, py + pill.h / 2 + 0.5);
      pop();
    }

    gc.restore();

    // Scrollbar
    if (scrollable) {
      const { trackX, trackY, trackH, thumbH, thumbY } = this._sbGeom();
      const thumbActive = this._sbDragging || this._sbThumbHov;
      push();
      noStroke();
      fill(this.theme.track);
      rect(trackX, trackY, this._sbW, trackH, 2);
      fill(lerpColor(color(this.theme.panelStroke), color(this.theme.capIndicator), thumbActive ? 0.65 : 0.35));
      rect(trackX, thumbY, this._sbW, thumbH, 2);
      pop();
    }

    if (this.label) this._drawLabel(x + w / 2, y + h - this._labelH + 2);
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  mousePressed() {
    if (this._isDisabled()) return;
    const mx = this._mx(), my = this._my();

    // Scrollbar interaction takes priority
    if (this._maxScrollY > 0) {
      const { trackX, trackY, trackH, thumbH, thumbY } = this._sbGeom();
      if (mx >= trackX && mx <= trackX + this._sbW &&
          my >= trackY && my <= trackY + trackH) {
        if (my >= thumbY && my <= thumbY + thumbH) {
          this._sbDragging        = true;
          this._sbDragStartY      = mouseY;
          this._sbDragStartScroll = this._scrollY;
        } else {
          // Click on track — jump scroll so thumb centres on click
          const ratio = (my - trackY - thumbH / 2) / (trackH - thumbH);
          this._scrollY = constrain(ratio * this._maxScrollY, 0, this._maxScrollY);
        }
        return;
      }
    }

    const word = this._pillAt(mx, my);
    if (word) {
      let added = null, removed = null;
      if (this._selected.has(word)) {
        this._selected.delete(word);
        removed = word;
      } else {
        this._selected.add(word);
        added = word;
      }
      this.lastChange = { added, removed };
      this._active = true;
      this._firePress();
      this._fireChange();
      return;
    }

    if (this.label) {
      const inLabel = mx >= this.x && mx <= this.x + this.width &&
                      my >  this.y + this.height - this._labelH &&
                      my <= this.y + this.height;
      if (inLabel && this._isDoubleClick()) {
        this._selected = new Set(this._initSel);
        this.lastChange = { added: null, removed: null };
        this._active = true;
        this._firePress();
        this._fireChange();
      }
    }
  }

  mouseReleased() {
    this._sbDragging = false;
    if (this._active) {
      this._active = false;
      this._fireRelease();
    }
  }

  mouseWheel(e) {
    if (!this._hovered || this._maxScrollY <= 0) return;
    const delta = e.deltaY ?? e.delta ?? 0;
    this._scrollY = constrain(this._scrollY + delta * 0.4, 0, this._maxScrollY);
    return false;
  }

  mouseMoved() {
    this._hovered = this._containsPoint(this._mx(), this._my());

    if (this._sbDragging) {
      const { trackH, thumbH } = this._sbGeom();
      const dy = mouseY - this._sbDragStartY;
      this._scrollY = constrain(
        this._sbDragStartScroll + dy / (trackH - thumbH) * this._maxScrollY,
        0, this._maxScrollY
      );
      this._hoveredWord = null;
      return;
    }

    if (this._maxScrollY > 0) {
      const { trackX, thumbY, thumbH } = this._sbGeom();
      const mx = this._mx(), my = this._my();
      this._sbThumbHov = mx >= trackX && mx <= trackX + this._sbW &&
                         my >= thumbY  && my <= thumbY + thumbH;
    } else {
      this._sbThumbHov = false;
    }

    this._hoveredWord = this._pillAt(this._mx(), this._my());
  }
}

window.TagSelector = TagSelector;

// ─── SliderSelector ──────────────────────────────────────────────────────────
// A vertical fader that snaps to discrete string options.
// opts: x, y, options[], state (index), width, height, label, theme
// value is the selected option (set it with the option or its index);
// state is its index. Events: change while it moves, release on let go.

class SliderSelector extends ProControl {
  static about = _pcAbout('Slider selector', '↕', 'Selectors',
    'A fader that snaps to named options. Its value is the selected label.',
    'https://procontrols.org/docs/selectorsHelp.html#sliderSelector',
    { width: 80, height: 90 }, { tags: ['options', 'fader'] });
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    options: { kind: 'text',   label: 'Options', def: ['A', 'B', 'C'], list: true },
    state:   { kind: 'number', label: 'State',   def: 0, help: 'Index into options.' },
    style:   { kind: 'select', label: 'Style',   def: 'knob', options: ['knob', 'button'] },
    ..._PC_P_SIZE(null, null),
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0 }, opts));
    this.options       = opts.options ?? ['A', 'B', 'C'];
    this.state         = constrain(opts.state ?? _pcIndexIn(this.options, opts.value) ?? 0, 0, Math.max(0, this.options.length - 1));
    this._defaultState = this.state;
    this.style         = opts.style ?? 'knob';  // 'knob' | 'button'

    this._capH     = this.style === 'button' ? 20 : 24;
    this._trackPad = this._capH / 2 + (this.label ? 10 : 2);  // extra top room for label
    this._trackCX  = 18;                   // x-offset of track center within panel

    const n           = this.options.length;
    const tickSpacing = 22;
    const trackLen    = Math.max(0, n - 1) * tickSpacing;

    const charPx   = 5.5;
    const maxChars = n > 0 ? Math.max(...this.options.map(s => s.length)) : 4;
    const labelW   = Math.ceil(maxChars * charPx) + 4;
    const tickEnd  = this._trackCX + 3 + 2 + 5 + 2;  // = 30

    this.height = opts.height ?? Math.max(80, trackLen + this._trackPad * 2);
    this.width  = opts.width  ?? Math.max(50, tickEnd + labelW + 4);
  }

  _getPrimaryProperty() { return 'state'; }

  _cloneOpts() {
    const o = super._cloneOpts();
    delete o.value;
    return {
      ...o,
      options: [...this.options],
      state:   this._defaultState,   // clone resets to same default
      style:   this.style,
      width:   this.width,
      height:  this.height,
    };
  }

  // value is the selected option; set it with an option or an index.
  get value() { return this.options ? (this.options[this.state] ?? null) : null; }
  set value(v) {
    const i = _pcIndexOrWarn(this, this.options, v, 'option');
    if (i !== null) this.state = i;
  }

  _trackTop()    { return this.y + this._trackPad; }
  _trackBottom() { return this.y + this.height - this._trackPad; }
  _trackLen()    { return this._trackBottom() - this._trackTop(); }

  _tickY(i) {
    const n = this.options.length;
    if (n <= 1) return (this._trackTop() + this._trackBottom()) / 2;
    return this._trackTop() + (i / (n - 1)) * this._trackLen();
  }

  _capY() { return this._tickY(this.state); }

  _nearestTick(py) {
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < this.options.length; i++) {
      const d = Math.abs(py - this._tickY(i));
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _capHit(mx, my) {
    const cy = this._capY();
    const cx = this.x + this._trackCX;
    if (this.style === 'button') {
      return dist(mx, my, cx, cy) <= this._capH / 2;
    }
    const capW = this._trackCX * 2 - 8;
    return abs(my - cy) <= this._capH / 2 &&
           mx >= cx - capW / 2 && mx <= cx + capW / 2;
  }

  draw() {
    this._markDrawn();
    if (this.options.length === 0) return;
    const { x, y, width: w, height: h } = this;
    const cx = x + this._trackCX;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow); rect(x, y, w, h, 4); pop();
    }

    // Track groove
    const trackW = 6;
    push();
    fill(this.theme.track);
    stroke(this.theme.trackStroke);
    strokeWeight(1);
    rect(cx - trackW / 2, this._trackTop(), trackW, this._trackLen(), 2);
    pop();

    // Tick marks and option labels
    const tickX   = cx + trackW / 2 + 2;
    const tickLen = 5;
    push();
    textSize(9);
    textAlign(LEFT, CENTER);
    if (this.theme.font) textFont(this.theme.font);
    for (let i = 0; i < this.options.length; i++) {
      const ty         = this._tickY(i);
      const isSelected = i === this.state;
      strokeWeight(isSelected ? 1.5 : 1);
      stroke(isSelected ? this.theme.capIndicator : this.theme.scaleTick);
      line(tickX, ty, tickX + tickLen, ty);
      noStroke();
      fill(isSelected ? this.theme.capIndicator : this.theme.scaleText);
      text(this.options[i], tickX + tickLen + 2, ty);
    }
    pop();

    // Slider cap
    if (this.style === 'button') {
      this._drawSSButtonCap(cx, this._capY());
    } else {
      this._drawSSCap(cx, this._capY());
    }

    this._drawLabel(x + this.width / 2, y + 2);

    if (this._active) {
      this._drawTooltip(cx, this._capY(), this.options[this.state] ?? '');
    }
    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawSSCap(cx, cy) {
    const capW = this._trackCX * 2 - 8;
    const capH = this._capH;
    const capX = cx - capW / 2;
    const capY = cy - capH / 2;

    push();
    noStroke();
    for (let i = 0; i < capH; i++) {
      const t   = i / capH;
      const col = lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), t);
      fill(col);
      rect(capX, capY + i, capW, 1);
    }
    stroke(this.theme.panelStroke);
    strokeWeight(1);
    noFill();
    rect(capX, capY, capW, capH, 3);
    stroke(this.theme.capIndicator);
    strokeWeight(1.5);
    line(capX + 4, cy, capX + capW - 4, cy);
    pop();
  }

  _drawSSButtonCap(cx, cy) {
    const r  = this._capH / 2;
    const gc = drawingContext;
    gc.save();
    const grad = gc.createRadialGradient(
      cx - r * 0.3, cy - r * 0.35, 0,
      cx, cy, r
    );
    grad.addColorStop(0,    this.theme.capHighlight);
    grad.addColorStop(0.55, this.theme.capBody);
    grad.addColorStop(1,    this.theme.capShadow);
    gc.beginPath();
    gc.arc(cx, cy, r, 0, Math.PI * 2);
    gc.fillStyle = grad;
    gc.fill();
    gc.strokeStyle = this.theme.panelStroke;
    gc.lineWidth   = 1;
    gc.stroke();
    gc.beginPath();
    gc.arc(cx, cy, 2.5, 0, Math.PI * 2);
    gc.fillStyle = this.theme.capIndicator;
    gc.fill();
    gc.restore();
  }

  mousePressed() {
    if (this._isDisabled()) return;
    if (this._capHit(this._mx(), this._my())) {
      if (this._isDoubleClick()) {
        this._active = false;
        if (this.state !== this._defaultState) {
          this.state = this._defaultState;
          this._fireChange();
          this._fireRelease();
        }
        return;
      }
      this._active = true;
    }
  }

  mouseReleased() {
    if (this._active) {
      this._active = false;
      this._fireRelease();
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
    if (this._active) {
      const nearest = this._nearestTick(this._my());
      if (nearest !== this.state) {
        this.state = nearest;
        this._fireChange();
      }
    }
  }

  mouseWheel(e) {
    if (this._isDisabled() || !this._hovered) return;
    const delta = e.deltaY ?? e.delta ?? 0;
    const dir   = delta > 0 ? 1 : -1;
    const next  = constrain(this.state + dir, 0, this.options.length - 1);
    if (next !== this.state) {
      this.state = next;
      this._fireChange();
    }
  }
}

window.SliderSelector = SliderSelector;

// ─── RangeSlider ─────────────────────────────────────────────────────────────
// A two-handle slider that defines a low/high range.
// opts: x, y, width, height, min, max, valueLow, valueHigh, label,
//       readout ('raw'|'percent'|'db'), showReadout, decimals, horizontal,
//       showScale, showFader, step, theme
// value is { low, high }. Events: change (value, control) while a handle
// moves, release on let go.

class RangeSlider extends ProControl {
  static about = _pcAbout('Range slider', '↔', 'Sliders & Dials',
    'Two caps on one track. Its value is { low, high }.',
    'https://procontrols.org/docs/slidersHelp.html#rangeslider',
    { width: 50, height: 180 }, { tags: ['range', 'low', 'high'] });
  static ports = { out: 'bundle' };
  static events = _PC_EV_MOVING;
  static properties = {
    ...ProControl.properties,
    min:       _PC_P_RANGE.min,
    max:       _PC_P_RANGE.max,
    valueLow:  { kind: 'number', label: 'Low',  def: 0 },
    valueHigh: { kind: 'number', label: 'High', def: 1 },
    step:      _PC_P_RANGE.step,
    scale:     _PC_P_RANGE.scale,
    ..._PC_P_READOUT,
    horizontal: AnalogSlider.properties.horizontal,
    style:      { kind: 'select', label: 'Style', def: 'knob', options: ['knob', 'button'] },
    showScale:  AnalogSlider.properties.showScale,
    showFader:  AnalogSlider.properties.showFader,
    ..._PC_P_SIZE(null, null),
  };

  constructor(opts = {}) {
    super(opts);

    this.readout     = opts.readout     ?? 'raw';
    this.showReadout = opts.showReadout ?? true;  // false → hide value box, shrink panel
    this.decimals   = opts.decimals   ?? 2;
    this._decimalsSet = opts.decimals !== undefined;
    this._applyStepDecimals(opts);
    this.horizontal = opts.horizontal ?? false;
    this.showFader  = opts.showFader  ?? true;
    this.style      = opts.style      ?? 'knob';   // 'knob' | 'button'

    const v0 = (opts.value && typeof opts.value === 'object') ? _pcRangeValue(opts.value) : {};
    this.valueLow  = opts.valueLow  ?? v0.low  ?? this.min;
    this.valueHigh = opts.valueHigh ?? v0.high ?? this.max;

    this._capH     = this.style === 'button' ? 20 : 24;
    this._trackPad = this._capH / 2 + 2;
    this._dragging  = null;   // 'low' | 'high'
    this._dragStart = null;
    this._defaultLow  = this.valueLow;
    this._defaultHigh = this.valueHigh;

    if (this.horizontal) {
      this.width     = opts.width     ?? 180;
      this.height    = opts.height    ?? (this.showReadout ? 44 : 32);
      this.showScale = opts.showScale ?? false;
    } else {
      this.height    = opts.height    ?? (this.showReadout ? 180 : 166);
      this.width     = opts.width     ?? 50;
      this.showScale = opts.showScale ?? true;
    }
  }

  // value is { low, high }, the same shape everywhere.
  get value()  { return _pcRangeOut(this.valueLow, this.valueHigh); }
  set value(v) {
    if (!v || typeof v !== 'object') return;
    const { low, high } = _pcRangeValue(v);
    if (low  !== undefined) this.valueLow  = this.step > 0 ? _pcSnap(low,  this.step, this.min, this.max) : low;
    if (high !== undefined) this.valueHigh = this.step > 0 ? _pcSnap(high, this.step, this.min, this.max) : high;
  }

  _getBindingFields() { return { low: 'valueLow', high: 'valueHigh' }; }

  bind(dataObj, fieldName) {
    if (dataObj && fieldName === undefined && !('low' in dataObj) && ('lo' in dataObj || 'hi' in dataObj)) {
      _pcWarn("RangeSlider now binds to low and high, not lo and hi. Rename the fields in your data object to low and high.", 'range-bind-lohi');
    }
    return super.bind(dataObj, fieldName);
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      readout:     this.readout,
      showReadout: this.showReadout,
      decimals:   this._decimalsSet ? this.decimals : undefined,
      horizontal: this.horizontal,
      showFader:  this.showFader,
      style:      this.style,
      valueLow:   this.valueLow,
      valueHigh:  this.valueHigh,
      width:      this.width,
      height:     this.height,
    };
  }

  // ── geometry ───────────────────────────────────────────────────────────────

  _trackX()      { return this.x + this.width / 2; }
  _trackTop()    { return this.y + this._trackPad; }
  _trackBottom() { return this.y + this.height - this._trackPad; }
  _trackLen()    { return this._trackBottom() - this._trackTop(); }
  _normLow()     { return this._norm(this.valueLow); }
  _normHigh()    { return this._norm(this.valueHigh); }
  _lowY()        { return this._trackBottom() - this._normLow()  * this._trackLen(); }
  _highY()       { return this._trackBottom() - this._normHigh() * this._trackLen(); }

  _hTrackY()     { return this.y + this.height / 2; }
  _hTrackLeft()  { return this.x + this._trackPad; }
  _hTrackRight() { return this.x + this.width - this._trackPad; }
  _hTrackLen()   { return this._hTrackRight() - this._hTrackLeft(); }
  _lowX()        { return this._hTrackLeft() + this._normLow()  * this._hTrackLen(); }
  _highX()       { return this._hTrackLeft() + this._normHigh() * this._hTrackLen(); }

  // ── formatting ─────────────────────────────────────────────────────────────

  _fmt(v) {
    switch (this.readout) {
      case 'percent': return nf(this._norm(v) * 100, 1, this._readoutDecimals(0)) + '%';
      case 'db':
        if (v <= this.min) return '-∞';
        return nf(20 * Math.log10(v / this.max), 1, this._readoutDecimals(1)) + ' dB';
      default: return nf(v, 1, this.decimals);
    }
  }

  // ── drawing ────────────────────────────────────────────────────────────────

  draw() {
    this._markDrawn();
    if (this.horizontal) this._drawH(); else this._drawV();
  }

  _drawCapV(cx, cy) {
    const capW = this.width - 8;
    const capH = this._capH;
    const capX = cx - capW / 2;
    const capY = cy - capH / 2;
    push();
    noStroke();
    for (let i = 0; i < capH; i++) {
      fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), i / capH));
      rect(capX, capY + i, capW, 1);
    }
    stroke(this.theme.panelStroke); strokeWeight(1); noFill();
    rect(capX, capY, capW, capH, 3);
    stroke(this.theme.capIndicator); strokeWeight(1.5);
    line(capX + 4, cy, capX + capW - 4, cy);
    pop();
  }

  _drawCapH(cx, cy) {
    const capW = this._capH;
    const capH = this.height - 10;
    const capX = cx - capW / 2;
    const capY = cy - capH / 2;
    push();
    noStroke();
    for (let i = 0; i < capW; i++) {
      fill(lerpColor(color(this.theme.capHighlight), color(this.theme.capShadow), i / capW));
      rect(capX + i, capY, 1, capH);
    }
    stroke(this.theme.panelStroke); strokeWeight(1); noFill();
    rect(capX, capY, capW, capH, 3);
    stroke(this.theme.capIndicator); strokeWeight(1.5);
    line(cx, capY + 4, cx, capY + capH - 4);
    pop();
  }

  _drawCapButton(cx, cy) {
    const r  = this._capH / 2;
    const gc = drawingContext;
    gc.save();
    const grad = gc.createRadialGradient(
      cx - r * 0.3, cy - r * 0.35, 0,
      cx, cy, r
    );
    grad.addColorStop(0,    this.theme.capHighlight);
    grad.addColorStop(0.55, this.theme.capBody);
    grad.addColorStop(1,    this.theme.capShadow);
    gc.beginPath();
    gc.arc(cx, cy, r, 0, Math.PI * 2);
    gc.fillStyle = grad;
    gc.fill();
    gc.strokeStyle = this.theme.panelStroke;
    gc.lineWidth   = 1;
    gc.stroke();
    gc.beginPath();
    gc.arc(cx, cy, 2.5, 0, Math.PI * 2);
    gc.fillStyle = this.theme.capIndicator;
    gc.fill();
    gc.restore();
  }

  _drawV() {
    const cx = this._trackX();
    const { x, y, width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow); rect(x, y, w, h, 4); pop();
    }

    const trackW = this.style === 'button' ? 4 : 6;
    push();
    fill(this.theme.track); stroke(this.theme.trackStroke); strokeWeight(1);
    rect(cx - trackW / 2, this._trackTop(), trackW, this._trackLen(), 2);
    pop();

    // Range fill between the two caps
    const lowY  = this._lowY();
    const highY = this._highY();
    const gc    = drawingContext;
    gc.save();
    gc.fillStyle   = this.theme.capIndicator;
    gc.globalAlpha = 0.30;
    gc.fillRect(cx - trackW / 2 + 1, highY, trackW - 2, lowY - highY);
    gc.restore();

    if (this.showScale) {
      const steps = 5; const tickLen = 5;
      push();
      stroke(this.theme.scaleTick); strokeWeight(1);
      fill(this.theme.scaleText); textSize(7); textAlign(LEFT, CENTER);
      if (this.theme.font) textFont(this.theme.font);
      for (let i = 0; i <= steps; i++) {
        const n  = i / steps;
        const ty = this._trackBottom() - n * this._trackLen();
        const tx = cx + trackW / 2 + 2;
        line(tx, ty, tx + tickLen, ty);
        noStroke();
        text(nf(this._fromNorm(n), 1, 1), tx + tickLen + 2, ty);
        stroke(this.theme.scaleTick);
      }
      pop();
    }

    if (this.showFader) {
      const drawCap = this.style === 'button'
        ? (x, y) => this._drawCapButton(x, y)
        : (x, y) => this._drawCapV(x, y);
      drawCap(cx, lowY);
      drawCap(cx, highY);
    }

    const readoutTxt = this._fmt(this.valueLow) + ' – ' + this._fmt(this.valueHigh);
    if (this.showReadout) this._drawReadout(cx, y + h - 12, readoutTxt);
    this._drawLabel(cx, y + 2);

    if (this._dragging === 'low')  this._drawTooltip(cx, lowY,  this._fmt(this.valueLow));
    if (this._dragging === 'high') this._drawTooltip(cx, highY, this._fmt(this.valueHigh));

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawH() {
    const ty = this._hTrackY();
    const { x, y, width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    if (this._hovered && !this._isDisabled()) {
      push(); noStroke(); fill(this.theme.hoverGlow); rect(x, y, w, h, 4); pop();
    }

    const trackH = this.style === 'button' ? 4 : 6;
    push();
    fill(this.theme.track); stroke(this.theme.trackStroke); strokeWeight(1);
    rect(this._hTrackLeft(), ty - trackH / 2, this._hTrackLen(), trackH, 2);
    pop();

    // Range fill
    const lowX  = this._lowX();
    const highX = this._highX();
    const gc    = drawingContext;
    gc.save();
    gc.fillStyle   = this.theme.capIndicator;
    gc.globalAlpha = 0.30;
    gc.fillRect(lowX, ty - trackH / 2 + 1, highX - lowX, trackH - 2);
    gc.restore();

    if (this.showScale) {
      const steps = 5; const tickLen = 4;
      push();
      stroke(this.theme.scaleTick); strokeWeight(1);
      fill(this.theme.scaleText); textSize(7); textAlign(CENTER, TOP);
      if (this.theme.font) textFont(this.theme.font);
      for (let i = 0; i <= steps; i++) {
        const n  = i / steps;
        const tx = this._hTrackLeft() + n * this._hTrackLen();
        const by = ty + trackH / 2 + 2;
        line(tx, by, tx, by + tickLen);
        noStroke();
        text(nf(this._fromNorm(n), 1, 1), tx, by + tickLen + 1);
        stroke(this.theme.scaleTick);
      }
      pop();
    }

    if (this.showFader) {
      const drawCap = this.style === 'button'
        ? (x, y) => this._drawCapButton(x, y)
        : (x, y) => this._drawCapH(x, y);
      drawCap(lowX, ty);
      drawCap(highX, ty);
    }

    if (this.label) {
      push(); noStroke(); fill(this.theme.label); textSize(9); textAlign(LEFT, TOP);
      if (this.theme.font) textFont(this.theme.font);
      text(this.label, x + 4, y + 2);
      pop();
    }
    const readoutTxt = this._fmt(this.valueLow) + ' – ' + this._fmt(this.valueHigh);
    if (this.showReadout) this._drawReadout(x + w / 2, y + h - 13, readoutTxt);

    if (this._dragging === 'low')  this._drawTooltip(lowX,  y - 2, this._fmt(this.valueLow));
    if (this._dragging === 'high') this._drawTooltip(highX, y - 2, this._fmt(this.valueHigh));

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  // ── input ──────────────────────────────────────────────────────────────────

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _whichCap(mx, my) {
    if (this.horizontal) {
      const lowX  = this._lowX();
      const highX = this._highX();
      const hitL  = abs(mx - lowX)  <= this._capH / 2 && my >= this.y && my <= this.y + this.height;
      const hitH  = abs(mx - highX) <= this._capH / 2 && my >= this.y && my <= this.y + this.height;
      if (hitL && hitH) return mx <= (lowX + highX) / 2 ? 'low' : 'high';
      if (hitH) return 'high';
      if (hitL) return 'low';
    } else {
      const lowY  = this._lowY();
      const highY = this._highY();
      const hitL  = abs(my - lowY)  <= this._capH / 2 && mx >= this.x && mx <= this.x + this.width;
      const hitH  = abs(my - highY) <= this._capH / 2 && mx >= this.x && mx <= this.x + this.width;
      if (hitL && hitH) return my >= (lowY + highY) / 2 ? 'low' : 'high';
      if (hitH) return 'high';
      if (hitL) return 'low';
    }
    return null;
  }

  mousePressed() {
    if (this._isDisabled()) return;
    const cap = this._whichCap(this._mx(), this._my());
    if (!cap) return;
    if (this._isDoubleClick()) {
      if (cap === 'low') this.valueLow  = this._defaultLow;
      else               this.valueHigh = this._defaultHigh;
      this._fireChange();
      this._fireRelease();
      return;
    }
    this._dragging  = cap;
    this._dragStart = this.horizontal
      ? { pos: mouseX, valueLow: this.valueLow, valueHigh: this.valueHigh }
      : { pos: mouseY, valueLow: this.valueLow, valueHigh: this.valueHigh };
  }

  mouseReleased() {
    if (this._dragging) {
      this._dragging  = null;
      this._dragStart = null;
      this._fireRelease();
    }
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
    if (!this._dragging || !this._dragStart) return;

    if (this.horizontal) {
      const delta = (mouseX - this._dragStart.pos) / this._hTrackLen();
      const n0L   = this._norm(this._dragStart.valueLow);
      const n0H   = this._norm(this._dragStart.valueHigh);
      if (this._dragging === 'low') {
        this.valueLow  = this._fromNorm(constrain(n0L + delta, 0, this._normHigh()));
      } else {
        this.valueHigh = this._fromNorm(constrain(n0H + delta, this._normLow(), 1));
      }
    } else {
      const delta = (this._dragStart.pos - mouseY) / this._trackLen();
      const n0L   = this._norm(this._dragStart.valueLow);
      const n0H   = this._norm(this._dragStart.valueHigh);
      if (this._dragging === 'low') {
        this.valueLow  = this._fromNorm(constrain(n0L + delta, 0, this._normHigh()));
      } else {
        this.valueHigh = this._fromNorm(constrain(n0H + delta, this._normLow(), 1));
      }
    }
    this._fireChange();
  }

  mouseWheel(e) {
    if (this._isDisabled() || !this._hovered) return;
    const delta = (e.deltaY ?? e.delta ?? 0) * 0.001;
    const mx = this._mx(), my = this._my();
    if (this.horizontal) {
      const lowX  = this._lowX();
      const highX = this._highX();
      if (abs(mx - lowX) <= abs(mx - highX)) {
        this.valueLow  = this._fromNorm(constrain(this._normLow()  + delta, 0, this._normHigh()));
      } else {
        this.valueHigh = this._fromNorm(constrain(this._normHigh() + delta, this._normLow(), 1));
      }
    } else {
      const lowY  = this._lowY();
      const highY = this._highY();
      if (abs(my - lowY) <= abs(my - highY)) {
        this.valueLow  = this._fromNorm(constrain(this._normLow()  - delta, 0, this._normHigh()));
      } else {
        this.valueHigh = this._fromNorm(constrain(this._normHigh() - delta, this._normLow(), 1));
      }
    }
    this._fireChange();
    return false;
  }
}

window.RangeSlider = RangeSlider;

// ─── Panel ───────────────────────────────────────────────────────────────────
// Container that hosts ProControls positioned relative to the panel's
// top-left. Clips content, draws scrollbars when children extend beyond the
// panel bounds.
//
//   panel.add(ctrl)        adopt a control; panel[ctrl.name] then returns it
//   panel[i]               the i-th child; panel[i] = ctrl puts ctrl in slot i
//   panel.values           { name: value } for every child; writable
//   panel.set(name, value) or panel.set({ name: value }), the same as writing values
//   panel.remove(child)    take a child out without destroying it
//   panel.on('change', (value, child) => …)   hears every child

const _PC_INDEX = /^(0|[1-9]\d*)$/;

// panel[i] and panel[i] = ctrl need to catch any index, including ones past
// the end, so a Panel is wrapped in a Proxy.
const _pcPanelTraps = {
  get(target, key, receiver) {
    if (typeof key === 'string' && _PC_INDEX.test(key)) return target._children[+key];
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    if (typeof key === 'string' && _PC_INDEX.test(key)) { receiver._setSlot(+key, value); return true; }
    return Reflect.set(target, key, value, receiver);
  },
  has(target, key) {
    if (typeof key === 'string' && _PC_INDEX.test(key)) return +key < target._children.length;
    return Reflect.has(target, key);
  },
};

class Panel extends ProControl {
  static inValues = false;   // a nested panel's values stay in that panel
  static about = _pcAbout('Panel', '▢', 'Panels',
    'A window that holds other controls. Its value is { name: value } for each child.',
    'https://procontrols.org/docs/panelsHelp.html#panel',
    { width: 300, height: 200 }, { tags: ['window', 'group'] });
  static ports = { out: 'bundle' };
  static events = {
    change:  { label: 'When a control moves', args: _PC_VALUE_ARGS, help: 'Fires when any control in the panel changes, with that control\'s value and the control.' },
    release: { label: 'When a control is let go', args: _PC_VALUE_ARGS, help: 'Fires when the person lets go of any control in the panel.' },
    press:   { label: 'When a control is pressed', args: _PC_VALUE_ARGS, help: 'Fires when the person presses a button or pad in the panel.' },
  };
  static properties = {
    ...ProControl.properties,
    ..._PC_P_SIZE(300, 200),
    ..._PC_P_WINDOW,
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0 }, opts));
    this.width      = opts.width  ?? 300;
    this.height     = opts.height ?? 200;
    this._visible    = opts.visible    !== false;
    this._minimized  = opts.minimized  ?? false;
    this.minimizable = opts.minimizable !== false;
    this.movable     = opts.movable     !== false;
    this.resizable   = opts.resizable   ?? false;
    this._children  = [];
    this._scrollX   = 0;
    this._scrollY   = 0;
    this._sbW          = 8;    // scrollbar thickness px
    this._btnSz        = 10;   // minimize toggle button size px
    this._gripSz       = 12;   // resize grip hit area px
    this._dragSB       = null; // 'v' | 'h' | null
    this._dragSBRef    = null;
    this._draggingPanel = false;
    this._dragPanelOff  = null; // {dx, dy} offset from panel origin at drag start
    this._resizing      = false;
    this._gripHovered   = false;
    this._initX        = this.x;       // store initial state for double-click reset
    this._initY        = this.y;
    this._initW        = this.width;
    this._initH        = this.height;
    this._initMinimized = this._minimized;
    this._autoLayout   = { nextX: 8, nextY: 8, rightEdge: 8 };  // panel-specific auto-placement

    const proxy = new Proxy(this, _pcPanelTraps);
    const i = _proControlRegistry.indexOf(this);
    if (i !== -1) _proControlRegistry[i] = proxy;
    return proxy;
  }

  _cloneOpts() {
    return {
      x:            this._x,
      y:            this._y,
      label:        this.label,
      name:         this.name,
      theme:        Object.assign({}, this.theme),
      width:        this.width,
      height:       this.height,
      visible:      this._visible,
      disabled:     this.disabled,
      minimized:    this._minimized,
      minimizable:  this.minimizable,
      movable:      this.movable,
      resizable:    this.resizable,
    };
  }

  clone() {
    const opts = this._cloneOpts();
    const cw = typeof width !== 'undefined' ? width : 800;
    const ch = typeof height !== 'undefined' ? height : 600;
    let nx = this._x + this.width;
    let ny = this._y;
    if (nx + this.width > cw - 25) {
      nx = 10;
      ny = this._y + this.height;
      if (ny + this.height > ch - 25) {
        nx = this._x + 15;
        ny = this._y + 15;
      }
    }
    opts.x = nx;
    opts.y = ny;
    const newPanel = new Panel(opts);
    _pcCopyHandlers(this, newPanel);
    // Copy children with same relative positions (x, y are relative to panel)
    for (const child of this._children) {
      const childCopy = child.clone();
      newPanel.add(childCopy);
    }
    return newPanel;
  }

  get visible()    { return this._visible; }
  set visible(v)   {
    this._visible = !!v;
    if (!this._visible) {
      for (const c of this._children) { c._hovered = false; c._active = false; }
    }
  }

  get minimized()  { return this._minimized; }
  set minimized(v) {
    this._minimized = !!v;
    if (this._minimized) {
      for (const c of this._children) { c._hovered = false; c._active = false; }
    }
  }

  get scrollX()  { return this._scrollX; }
  set scrollX(v) { this._scrollX = constrain(v, 0, this._maxScrollX()); }
  get scrollY()  { return this._scrollY; }
  set scrollY(v) { this._scrollY = constrain(v, 0, this._maxScrollY()); }

  // Title bar is present only when label is set.
  get _titleH() { return this.label ? 20 : 0; }

  // Bounding box of the minimize/maximize toggle button (right side of title bar).
  _btnRect() {
    const titleH = this._titleH;
    if (!titleH) return null;
    const bx = this.x + this.width - this._btnSz - 5;
    const by = this.y + (titleH - this._btnSz) / 2;
    return { bx, by, bsz: this._btnSz };
  }

  _hitBtn(mx, my) {
    const r = this._btnRect();
    if (!r) return false;
    return mx >= r.bx && mx <= r.bx + r.bsz && my >= r.by && my <= r.by + r.bsz;
  }

  _bounds() { return { x: this.x, y: this.y, w: this.width, h: this._drawnH() }; }

  // ── Children ────────────────────────────────────────────────────────────────

  // Take a control off the canvas (or out of another panel) and adopt it.
  add(control) {
    if (!(control instanceof ProControl)) {
      _pcWarn(`panel.add() needs a ProControls control, such as new AnalogSlider({ … }). Pass the control itself.`, 'add-type');
      return control;
    }
    if (control._destroyed) {
      _pcWarn(`${_pcWho(control)} was destroyed, so it can't be added to a panel. Make a new control instead.`, `add-destroyed:${control.name}`);
      return control;
    }
    if (control === this || this._isInside(control)) {
      _pcWarn(`a panel can't be added to itself or to a panel inside it. Add it to a different panel.`, 'add-self');
      return control;
    }
    this._adopt(control, this._children.length);
    return control;
  }

  _isInside(control) {
    for (let p = this._parentPanel; p; p = p._parentPanel) if (p === control) return true;
    return false;
  }

  _adopt(control, index) {
    if (control._parentPanel === this) return;
    if (control._parentPanel) control._parentPanel._removeChild(control);
    control._detach();
    control._parentPanel = this;
    this._children.splice(index, 0, control);
    _pcLinkName(this, control);
    if (this._boundData) this._bindChild(control);
  }

  // Take a child out without destroying it. It stops drawing until it is
  // added to a panel again. remove() with no child destroys the panel.
  remove(child) {
    if (child === undefined) return this.destroy();
    if (!this._children.includes(child)) {
      _pcWarn(`panel.remove() was given a control that isn't in this panel, so nothing changed. Check which panel holds it with control.panel.`, 'remove-missing');
      return child;
    }
    this._removeChild(child);
    return child;
  }

  _removeChild(child) {
    const i = this._children.indexOf(child);
    if (i === -1) return;
    this._children.splice(i, 1);
    _pcUnlinkName(this, child);
    child._parentPanel = null;
    child._hovered = false;
    child._active  = false;
  }

  // panel[i] = ctrl. A new control replaces the child in slot i, which leaves
  // the panel without being destroyed. A control already in the panel swaps
  // places with the child in slot i, so [p[0], p[1]] = [p[1], p[0]] works.
  _setSlot(i, control) {
    const n = this._children.length;
    if (!(control instanceof ProControl)) {
      _pcWarn(`panel[${i}] can only hold a ProControls control. Assign a control, such as panel[${i}] = new Dial({ … }).`, 'slot-type');
      return;
    }
    if (i > n) {
      _pcWarn(`panel[${i}] is past the end of this panel, which has ${n} control${n === 1 ? '' : 's'}, so nothing changed. Use panel[${n}] = control or panel.add(control) to add one at the end.`,
        `slot-past:${i}:${n}`);
      return;
    }
    if (i === n) { this.add(control); return; }
    const old = this._children[i];
    if (old === control) return;
    const at = this._children.indexOf(control);
    if (at !== -1) {
      this._children[at] = old;
      this._children[i]  = control;
      return;
    }
    if (control._destroyed || control === this || this._isInside(control)) { this.add(control); return; }
    this._removeChild(old);
    this._adopt(control, i);
  }

  // Destroying a panel destroys everything in it.
  destroy() {
    for (const c of [...this._children]) { c._parentPanel = null; c.destroy(); }
    this._children = [];
    super.destroy();
  }

  bind(dataObj) {
    this._boundData = dataObj;
    for (const child of this._children) this._bindChild(child);
    return this;
  }

  _bindChild(child) {
    const dataObj = this._boundData;
    if (!dataObj) return;
    // Multi-data controls handle their own field mapping
    if (child._getBindingFields()) {
      child.bind(dataObj);
    } else {
      // Single-data control: write to dataObj[child.name]
      child._boundData  = dataObj;
      child._boundField = child.name;
      child._initSync(dataObj);
      child._setupReactiveBinding();
    }
  }

  // ── Values ──────────────────────────────────────────────────────────────────

  // { name: value } for every child that has a value. Writing changes only
  // the names listed, and fires no change events.
  get values() { return this._data(); }
  set values(obj) { _pcSetValues(this, obj); }

  get value()  { return this._data(); }
  set value(v) { if (v && typeof v === 'object') _pcSetValues(this, v); }

  // panel.set('freq', 440) or panel.set({ freq: 440 }): the same as writing values.
  set(name, value) {
    if (name && typeof name === 'object') _pcSetValues(this, name);
    else _pcSetValues(this, { [name]: value });
    return this;
  }

  _data() {
    const result = {};
    for (const c of this._children) {
      if (!_pcHasValue(c)) continue;
      const v = c.value;
      if (v === undefined) continue;
      result[c.name] = v;
    }
    return result;
  }

  // ── Content / scroll geometry ───────────────────────────────────────────────
  _contentW() {
    let m = 0;
    for (const c of this._children) m = Math.max(m, c.x + (c.width ?? c.size ?? 50));
    return m;
  }
  _contentH() {
    let m = 0;
    for (const c of this._children) m = Math.max(m, c.y + (c.height ?? c.size ?? 50));
    return m;
  }

  _bodyH()  { return this.height - this._titleH; }
  _needsV() { return this._contentH() > this._bodyH(); }
  _needsH() { return this._contentW() > this.width;    }
  _viewW()  { return this.width    - (this._needsV() ? this._sbW : 0); }
  _viewH()  { return this._bodyH() - (this._needsH() ? this._sbW : 0); }
  _maxScrollX() { return Math.max(0, this._contentW() - this._viewW()); }
  _maxScrollY() { return Math.max(0, this._contentH() - this._viewH()); }

  // Drawn height changes when minimized — only the title bar is shown.
  _drawnH() { return (this._minimized && this._titleH) ? this._titleH : this.height; }

  _inBounds(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this._drawnH();
  }
  _inResizeHandle(mx, my) {
    if (!this.resizable || this._minimized) return false;
    const rh = this._drawnH();
    return mx >= this.x + this.width - this._gripSz && mx <= this.x + this.width &&
           my >= this.y + rh - this._gripSz       && my <= this.y + rh;
  }
  _inViewport(mx, my) {
    if (this._minimized) return false;
    return mx >= this.x && mx <= this.x + this._viewW() &&
           my >= this.y + this._titleH && my <= this.y + this._titleH + this._viewH();
  }

  // Store panel screen-space origin so children's _mx()/_my() can normalize
  // mouseX/mouseY into panel-local space (matching this.x / this.y geometry).
  // Includes scroll so a scrolled child at local x=10 maps correctly.
  _withOffsetMouse(fn) {
    const prev = globalThis._panelOffset;
    globalThis._panelOffset = {
      x: this.x - this._scrollX,
      y: this.y + this._titleH - this._scrollY,
    };
    try { fn(); } finally { globalThis._panelOffset = prev; }
  }

  // ── Event handlers ──────────────────────────────────────────────────────────
  mouseMoved() {
    if (!this._visible) return;

    // Resize — stretch width/height to follow mouse
    if (this._resizing) {
      this.width  = Math.max(60, mouseX - this.x);
      this.height = Math.max(this._titleH + 40, mouseY - this.y);
      const canvas = document.querySelector('canvas');
      if (canvas) canvas.style.cursor = 'nwse-resize';
      return;
    }

    // Panel drag — move origin to follow mouse
    if (this._draggingPanel && this._dragPanelOff) {
      this.x = mouseX - this._dragPanelOff.dx;
      this.y = mouseY - this._dragPanelOff.dy;
      return;
    }

    if (this._dragSB === 'v' && this._dragSBRef) {
      const dy    = mouseY - this._dragSBRef.my;
      const vh    = this._viewH();
      const cH    = this._contentH();
      const tH    = Math.max(20, (vh / cH) * vh);
      const range = vh - tH;
      if (range > 0) this._scrollY = constrain(this._dragSBRef.scrollY + dy * (this._maxScrollY() / range), 0, this._maxScrollY());
      return;
    }
    if (this._dragSB === 'h' && this._dragSBRef) {
      const dx    = mouseX - this._dragSBRef.mx;
      const vw    = this._viewW();
      const cW    = this._contentW();
      const tW    = Math.max(20, (vw / cW) * vw);
      const range = vw - tW;
      if (range > 0) this._scrollX = constrain(this._dragSBRef.scrollX + dx * (this._maxScrollX() / range), 0, this._maxScrollX());
      return;
    }

    if (this._inViewport(mouseX, mouseY)) {
      this._withOffsetMouse(() => { for (const c of this._children) c.mouseMoved(); });
    } else {
      this._withOffsetMouse(() => {
        for (const c of this._children) {
          if (c._hovered) { c._hovered = false; c.mouseMoved(); }
        }
      });
    }

    // Resize cursor — only update on enter/leave to avoid stomping other controls' cursors
    if (this.resizable && !this._minimized) {
      const wasGrip = this._gripHovered;
      this._gripHovered = this._inResizeHandle(mouseX, mouseY);
      if (this._gripHovered !== wasGrip) {
        const canvas = document.querySelector('canvas');
        if (canvas) canvas.style.cursor = this._gripHovered ? 'nwse-resize' : '';
      }
    }
  }

  mousePressed() {
    if (!this._visible || !this._inBounds(mouseX, mouseY)) return;

    // Title bar interactions — double-click to reset, or minimize/drag
    if (this._titleH > 0 && mouseY < this.y + this._titleH) {
      // Double-click on title bar resets to initial position, size, and minimized state
      if (this._isDoubleClick() && (this.movable || this.resizable || this.minimizable)) {
        this.x = this._initX;
        this.y = this._initY;
        this.width = this._initW;
        this.height = this._initH;
        this.minimized = this._initMinimized;
        return;
      }

      // Minimize/maximize toggle button
      if (this.minimizable && this._hitBtn(mouseX, mouseY)) {
        this.minimized = !this._minimized;
        return;
      }

      // Title bar drag — grab anywhere else on the bar to move the panel.
      // Only claim if no higher-z windowed control also covers this spot.
      if (this.movable && this._isTopWindowAt(mouseX, mouseY)) {
        this._draggingPanel = true;
        this._dragPanelOff  = { dx: mouseX - this.x, dy: mouseY - this.y };
        return;
      }
    }

    if (this._minimized) return;

    // Resize grip — takes priority over scrollbar drag in the corner
    if (this._inResizeHandle(mouseX, mouseY)) {
      this._resizing = true;
      return;
    }

    if (this._needsV() && mouseX >= this.x + this._viewW()) {
      this._dragSB    = 'v';
      this._dragSBRef = { my: mouseY, scrollY: this._scrollY };
      return;
    }
    if (this._needsH() && mouseY >= this.y + this._titleH + this._viewH()) {
      this._dragSB    = 'h';
      this._dragSBRef = { mx: mouseX, scrollX: this._scrollX };
      return;
    }
    if (this._inViewport(mouseX, mouseY)) {
      this._withOffsetMouse(() => { for (const c of this._children) c.mousePressed(); });
    }
  }

  mouseReleased() {
    if (!this._visible) return;
    if (this._resizing) {
      this._resizing    = false;
      this._gripHovered = false;
      const canvas = document.querySelector('canvas');
      if (canvas) canvas.style.cursor = '';
    }
    this._draggingPanel = false;
    this._dragPanelOff  = null;
    this._dragSB    = null;
    this._dragSBRef = null;
    if (!this._minimized) {
      this._withOffsetMouse(() => { for (const c of this._children) c.mouseReleased(); });
    }
  }

  mouseWheel(e) {
    if (!this._visible || this._minimized || !this._inBounds(mouseX, mouseY)) return;

    if (this._children.some(c => c._hovered)) {
      this._withOffsetMouse(() => { for (const c of this._children) c.mouseWheel(e); });
      return false;
    }

    const dy = e.deltaY ?? e.delta ?? 0;
    const dx = e.deltaX ?? 0;
    if (this._needsV()) this._scrollY = constrain(this._scrollY + dy * 0.4, 0, this._maxScrollY());
    if (this._needsH()) this._scrollX = constrain(this._scrollX + dx * 0.4, 0, this._maxScrollX());
    return false;
  }

  _tickSpring() {
    for (const c of this._children) c._tickSpring();
  }

  // ── Drawing ─────────────────────────────────────────────────────────────────
  draw() {
    if (!this._visible) return;

    const gc       = drawingContext;
    const { x, y, width, theme } = this;
    const titleH   = this._titleH;
    const drawnH   = this._drawnH();
    const contentY = y + titleH;

    // Outer border — shrinks to just titleH when minimized
    push();
    fill(theme.panel);
    stroke(theme.panelStroke);
    strokeWeight(1);
    rect(x, y, width, drawnH, 4);
    pop();

    // Title bar (only when label is set)
    if (titleH > 0) {
      _drawBevelTitleBar(theme, x, y, width, titleH, this._minimized, this.label);
      if (this.minimizable) this._drawToggleBtn();
    }

    if (this._minimized) return;

    // Clip content viewport and draw children
    const needsV  = this._needsV();
    const needsH  = this._needsH();
    const viewW   = this._viewW();
    const viewH   = this._viewH();

    gc.save();
    gc.beginPath();
    gc.rect(x + 1, contentY + 1, viewW - 2, viewH - 2);
    gc.clip();

    gc.save();
    gc.translate(x - this._scrollX, contentY - this._scrollY);
    for (const c of this._children) c.draw();
    gc.restore();

    gc.restore();

    if (needsV) this._drawVScrollBar(viewW, viewH, contentY);
    if (needsH) this._drawHScrollBar(viewW, viewH, contentY);
    if (this.resizable) this._drawResizeHandle();
  }

  _drawResizeHandle() {
    const { x, y, width, theme } = this;
    const rh  = this._drawnH();
    const hov = this._inResizeHandle(mouseX, mouseY) || this._resizing;
    const col = hov
      ? theme.capHighlight
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.9);
    push();
    noStroke();
    fill(col);
    // Six dots in a triangular grid at the bottom-right corner
    const cx = x + width, cy = y + rh;
    const d = 1.8, sp = 4;
    ellipse(cx - 3,        cy - 3,        d, d);
    ellipse(cx - 3 - sp,   cy - 3,        d, d);
    ellipse(cx - 3,        cy - 3 - sp,   d, d);
    ellipse(cx - 3 - sp*2, cy - 3,        d, d);
    ellipse(cx - 3 - sp,   cy - 3 - sp,   d, d);
    ellipse(cx - 3,        cy - 3 - sp*2, d, d);
    pop();
  }

  _drawToggleBtn() {
    const r = this._btnRect();
    if (!r) return;
    const { bx, by, bsz } = r;
    const hovered = mouseX >= bx && mouseX <= bx + bsz &&
                    mouseY >= by && mouseY <= by + bsz;
    const { theme } = this;

    push();
    // Button background
    noStroke();
    fill(hovered
      ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.5)
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.6));
    rect(bx, by, bsz, bsz, 2);

    // Icon: "–" when expanded, "+" when minimized
    stroke(theme.label);
    strokeWeight(1.5);
    noFill();
    const cx = bx + bsz / 2;
    const cy = by + bsz / 2;
    const arm = bsz * 0.28;
    line(cx - arm, cy, cx + arm, cy);           // horizontal bar (both states)
    if (this._minimized) line(cx, cy - arm, cx, cy + arm); // vertical bar (+ when minimized)
    pop();
  }

  _drawVScrollBar(viewW, viewH, contentY) {
    const { x, theme } = this;
    const cH   = this._contentH();
    const tH   = Math.max(20, (viewH / cH) * viewH);
    const maxS = this._maxScrollY();
    const ty   = contentY + (maxS > 0 ? (this._scrollY / maxS) * (viewH - tH) : 0);
    push();
    noStroke();
    fill(lerpColor(color(theme.panel), color(theme.track), 0.4));
    rect(x + viewW, contentY, this._sbW, viewH, 2);
    fill(lerpColor(color(theme.capBody), color(theme.capHighlight), 0.3));
    rect(x + viewW + 1, ty, this._sbW - 2, tH, 2);
    pop();
  }

  _drawHScrollBar(viewW, viewH, contentY) {
    const { x, theme } = this;
    const cW   = this._contentW();
    const tW   = Math.max(20, (viewW / cW) * viewW);
    const maxS = this._maxScrollX();
    const tx   = x + (maxS > 0 ? (this._scrollX / maxS) * (viewW - tW) : 0);
    push();
    noStroke();
    fill(lerpColor(color(theme.panel), color(theme.track), 0.4));
    rect(x, contentY + viewH, viewW, this._sbW, 2);
    fill(lerpColor(color(theme.capBody), color(theme.capHighlight), 0.3));
    rect(tx, contentY + viewH + 1, tW, this._sbW - 2, 2);
    pop();
  }
}

window.Panel = Panel;

// ─── Bevel ───────────────────────────────────────────────────────────────────
// Decorative separator line.  Pass x for a vertical bevel, y for horizontal.
// Values can be pixels (number) or percent strings ('50%') — percentages are
// resolved against the canvas or the parent Panel's content area.

class Bevel extends ProControl {
  static inValues = false;
  static about = _pcAbout('Bevel', '┄', 'Panels',
    'A decorative line across a panel. Set x for a vertical line, y for a horizontal one, as pixels or a percent.',
    'https://procontrols.org/docs/panelsHelp.html#bevel',
    { width: 200, height: 120 }, { tags: ['line', 'divider', 'rule'] });
  static events = {};
  static properties = {
    label: ProControl.properties.label,
    name:  ProControl.properties.name,
    x:     { kind: 'text', label: 'X (vertical line)',   def: null, help: 'Pixels, or a percent such as "50%". Leave empty for no vertical line.' },
    y:     { kind: 'text', label: 'Y (horizontal line)', def: null, help: 'Pixels, or a percent such as "50%". Leave empty for no horizontal line.' },
    style: { kind: 'select', label: 'Style', def: 'thin', options: ['thin', 'deep', 'color'] },
    visible: ProControl.properties.visible,
  };

  constructor(opts = {}) {
    // Suppress auto-placement entirely — Bevel is a pure cosmetic element.
    super(Object.assign({ min: 0, max: 1, value: 0,
                          x: opts.x !== undefined ? (typeof opts.x === 'number' ? opts.x : 0) : 0,
                          y: opts.y !== undefined ? (typeof opts.y === 'number' ? opts.y : 0) : 0 },
                        opts));
    this._bx   = opts.x !== undefined ? opts.x : null; // null = no vertical bevel
    this._by   = opts.y !== undefined ? opts.y : null; // null = no horizontal bevel
    this.style = opts.style ?? 'thin'; // 'thin' | 'deep' | 'color'
    this.width  = 0;
    this.height = 0;
    this._parentPanel = null; // set by Panel.add()
    this._autoLayout   = { nextX: 8, nextY: 8, rightEdge: 8 };  // panel-specific auto-placement
  }

  _cloneOpts() {
    return {
      x:     this._bx,
      y:     this._by,
      style: this.style,
      label: this.label,
      theme: Object.assign({}, this.theme),
    };
  }

  // Resolve a px-or-percent value against a total dimension.
  _resolvePos(val, total) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string' && val.trim().endsWith('%')) {
      return total * (parseFloat(val) / 100);
    }
    return +val;
  }

  draw() {
    this._markDrawn();
    const containerW = this._parentPanel ? this._parentPanel._viewW() : width;
    const containerH = this._parentPanel ? this._parentPanel._viewH() : height;

    const bx = this._resolvePos(this._bx, containerW);
    const by = this._resolvePos(this._by, containerH);

    push();
    strokeWeight(1);
    noFill();

    if (this.style === 'color') {
      const c = color(this.theme.capIndicator);
      const r = red(c), g = green(c), b = blue(c);
      if (bx !== null) {
        stroke(r, g, b, 180); line(bx,     0, bx,     containerH);
        stroke(r, g, b,  60); line(bx + 1, 0, bx + 1, containerH);
      }
      if (by !== null) {
        stroke(r, g, b, 180); line(0, by,     containerW, by);
        stroke(r, g, b,  60); line(0, by + 1, containerW, by + 1);
      }
    } else if (this.style === 'deep') {
      if (bx !== null) {
        stroke(0, 0, 0, 90);      line(bx,     0, bx,     containerH);
        stroke(0, 0, 0, 60);      line(bx + 1, 0, bx + 1, containerH);
        stroke(255, 255, 255, 30); line(bx + 2, 0, bx + 2, containerH);
        stroke(255, 255, 255, 12); line(bx + 3, 0, bx + 3, containerH);
      }
      if (by !== null) {
        stroke(0, 0, 0, 90);      line(0, by,     containerW, by);
        stroke(0, 0, 0, 60);      line(0, by + 1, containerW, by + 1);
        stroke(255, 255, 255, 30); line(0, by + 2, containerW, by + 2);
        stroke(255, 255, 255, 12); line(0, by + 3, containerW, by + 3);
      }
    } else {
      if (bx !== null) {
        stroke(0, 0, 0, 60);      line(bx,     0, bx,     containerH);
        stroke(255, 255, 255, 30); line(bx + 1, 0, bx + 1, containerH);
      }
      if (by !== null) {
        stroke(0, 0, 0, 60);      line(0, by,     containerW, by);
        stroke(255, 255, 255, 30); line(0, by + 1, containerW, by + 1);
      }
    }

    // Label — rounded badge centered on the line
    if (this.label) {
      textSize(9);
      textStyle(NORMAL);
      if (this.theme.font) textFont(this.theme.font);
      textAlign(CENTER, CENTER);

      const pad     = 6;
      const rh      = 14;
      const radius  = rh / 2;
      const lineOff = this.style === 'deep' ? 1.5 : 0.5; // visual centre of bevel

      if (by !== null) {
        const cx  = containerW / 2;
        const mid = by + lineOff;
        const tw  = textWidth(this.label);
        const rw  = tw + pad * 2;
        fill(this.theme.panel);
        stroke(this.theme.panelStroke);
        strokeWeight(1);
        rect(cx - rw / 2, mid - rh / 2, rw, rh, radius);
        noStroke();
        fill(this.theme.scaleText);
        text(this.label, cx, mid);
      }

      if (bx !== null) {
        const cy  = containerH / 2;
        const mid = bx + lineOff;
        push();
        translate(mid, cy);
        rotate(-HALF_PI);
        const tw = textWidth(this.label);
        const rw = tw + pad * 2;
        fill(this.theme.panel);
        stroke(this.theme.panelStroke);
        strokeWeight(1);
        rect(-rw / 2, -rh / 2, rw, rh, radius);
        noStroke();
        fill(this.theme.scaleText);
        text(this.label, 0, 0);
        pop();
      }
    }

    pop();
  }

  // Bevel has no interaction
  mouseMoved()   {}
  mousePressed() {}
  mouseReleased(){}
  mouseDragged() {}
  mouseWheel()   {}
}

window.Bevel = Bevel;

// ─── MessageDialog ───────────────────────────────────────────────────────────
// A movable dialog that displays a formatted message and optional action buttons.
// opts: x, y, message, buttons[], label, width, movable, theme,
//       onButton(index, label, dialog)
// value is the label of the button that was clicked, or null before then.

class MessageDialog extends ProControl {
  static inValues = false;
  static about = _pcAbout('Message', '!', 'Panels',
    'A small dialog with a message and buttons. Open it from code; it is not placed on an interface.',
    'https://procontrols.org/docs/panelsHelp.html#messageDialog',
    { width: 220, height: 100 }, { tags: ['dialog', 'alert'], place: false });
  static events = {
    button:  { label: 'When a button is clicked', args: ['index', 'label', 'control'], help: 'Fires with the button index (0 is the first), its label, and the dialog.' },
  };
  static properties = {
    ...ProControl.properties,
    message: { kind: 'text', label: 'Message', def: 'Message' },
    buttons: { kind: 'text', label: 'Buttons', def: ['OK'], list: true },
    movable: { kind: 'bool', label: 'Movable', def: true },
    width:   { kind: 'number', label: 'Width',  def: 220, min: 80, max: 2000, step: 1, help: 'Width in pixels. Grows to fit the buttons.' },
    height:  { kind: 'number', label: 'Height', def: 100, min: 40, max: 2000, step: 1, help: 'Starting height. The dialog refits its text on the first draw.' },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: null }, opts));
    this.message  = opts.message  ?? 'Message';
    this.buttons  = opts.buttons  ?? ['OK'];
    this.movable  = opts.movable  !== false;

    this._padX      = 14;
    this._padY      = 10;
    this._lineH     = 15;
    this._textSz    = 11;
    this._btnH      = 22;
    this._btnPadX   = 12;
    this._btnGap    = 6;
    this._btnRowH   = this.buttons.length > 0 ? this._btnH + this._padY + 8 : 0;

    this._draggingPanel = false;
    this._dragPanelOff  = null;
    this._hoveredBtn    = -1;
    this._wrappedLines  = [];
    this._layoutDirty   = true;

    // Estimate button row width at construction; height resolved on first draw
    const charPx    = 6.5;
    const btnWidths = this.buttons.map(b => Math.ceil(b.length * charPx) + this._btnPadX * 2);
    const btnRowW   = btnWidths.length > 0
      ? btnWidths.reduce((a, b) => a + b, 0) + (btnWidths.length - 1) * this._btnGap + this._padX * 2
      : 0;
    this.width  = opts.width ?? Math.max(220, btnRowW);
    this.height = opts.height ?? 100;  // updated on first draw
  }

  _cloneOpts() {
    return {
      x:        this._x,
      y:        this._y,
      label:    this.label,
      theme:    Object.assign({}, this.theme),
      message:  this.message,
      buttons:  [...this.buttons],
      movable:  this.movable,
      width:    this.width,
    };
  }

  get _titleH() { return this.label ? 20 : 0; }

  _buildLayout() {
    this._layoutDirty = false;
    const contentW = this.width - this._padX * 2;
    push();
    textSize(this._textSz);
    if (this.theme.font) textFont(this.theme.font);
    this._wrappedLines = _dialogWrapText(this.message, contentW);
    pop();
    const textH = this._wrappedLines.length * this._lineH;
    this.height = this._titleH + this._padY + textH + this._padY + this._btnRowH;
  }

  _btnRects() {
    if (!this.buttons.length) return [];
    push();
    textSize(10);
    if (this.theme.font) textFont(this.theme.font);
    const widths = this.buttons.map(b => textWidth(b) + this._btnPadX * 2);
    pop();
    const totalW = widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * this._btnGap;
    const rowY   = this.y + this.height - this._btnRowH + 8;
    let bx       = this.x + (this.width - totalW) / 2;
    return widths.map((w, i) => {
      const r = { x: bx, y: rowY, w, h: this._btnH, label: this.buttons[i] };
      bx += w + this._btnGap;
      return r;
    });
  }

  _inBounds(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _hitBtnIndex(mx, my) {
    const rects = this._btnRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
    }
    return -1;
  }

  draw() {
    this._markDrawn();
    if (this._layoutDirty) this._buildLayout();

    const gc              = drawingContext;
    const { x, y, width: w, height: h, theme } = this;
    const titleH          = this._titleH;

    // Outer panel
    push();
    fill(theme.panel);
    stroke(theme.panelStroke);
    strokeWeight(1);
    rect(x, y, w, h, 4);
    pop();

    // Title bar
    if (titleH > 0) {
      _drawBevelTitleBar(theme, x, y, w, titleH, false, this.label);
    }

    // Message text
    push();
    noStroke();
    fill(theme.label);
    textSize(this._textSz);
    textAlign(LEFT, TOP);
    if (theme.font) textFont(theme.font);
    const textStartY = y + titleH + this._padY;
    for (let i = 0; i < this._wrappedLines.length; i++) {
      text(this._wrappedLines[i], x + this._padX, textStartY + i * this._lineH);
    }
    pop();

    // Button row separator line
    if (this.buttons.length > 0) {
      push();
      stroke(theme.panelStroke);
      strokeWeight(1);
      line(x, y + h - this._btnRowH, x + w, y + h - this._btnRowH);
      pop();
    }

    // Buttons
    if (this.buttons.length > 0) {
      const rects = this._btnRects();
      push();
      textSize(10);
      textAlign(CENTER, CENTER);
      if (theme.font) textFont(theme.font);
      for (let i = 0; i < rects.length; i++) {
        const r   = rects[i];
        const hov = i === this._hoveredBtn;
        fill(hov
          ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.4)
          : lerpColor(color(theme.panel), color(theme.panelStroke), 0.25));
        stroke(theme.panelStroke);
        strokeWeight(1);
        rect(r.x, r.y, r.w, r.h, 3);
        noStroke();
        fill(hov ? theme.capHighlight : theme.label);
        text(r.label, r.x + r.w / 2, r.y + r.h / 2);
      }
      pop();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  mousePressed() {
    if (!this._inBounds(mouseX, mouseY)) return;

    // Title bar drag start
    if (this.movable && this._titleH > 0 && mouseY < this.y + this._titleH && this._isTopWindowAt(mouseX, mouseY)) {
      this._draggingPanel = true;
      this._dragPanelOff  = { dx: mouseX - this.x, dy: mouseY - this.y };
      return;
    }

    // Button click
    const bi = this._hitBtnIndex(mouseX, mouseY);
    if (bi !== -1) {
      this._value = this.buttons[bi];
      this._emit('button', bi, this.buttons[bi], this);
      this.destroy();
    }
  }

  mouseReleased() {
    this._draggingPanel = false;
    this._dragPanelOff  = null;
  }

  mouseMoved() {
    if (this._draggingPanel && this._dragPanelOff) {
      this.x = mouseX - this._dragPanelOff.dx;
      this.y = mouseY - this._dragPanelOff.dy;
      return;
    }
    this._hoveredBtn = this._inBounds(mouseX, mouseY)
      ? this._hitBtnIndex(mouseX, mouseY)
      : -1;
  }
}

window.MessageDialog = MessageDialog;

// ─── InputDialog ─────────────────────────────────────────────────────────────
// Like MessageDialog but adds a single-line text input between the message and
// the buttons.  Keyboard events are captured via a document listener while the
// field is focused; the listener is removed on blur or remove().
// opts: x, y, message, buttons[], label, inputValue, inputPlaceholder, width,
//       movable, theme, onButton(index, label, dialog), onSubmit(value, dialog)
// value is the text in the field, the same as inputValue.

class InputDialog extends ProControl {
  static inValues = false;
  static about = _pcAbout('Input dialog', '?', 'Panels',
    'A dialog with a text field. Its value is the text. Open it from code; it is not placed on an interface.',
    'https://procontrols.org/docs/panelsHelp.html#inputDialog',
    { width: 220, height: 100 }, { tags: ['dialog', 'prompt', 'text'], place: false });
  static events = {
    button:  MessageDialog.events.button,
    submit:  { label: 'When submitted', args: _PC_VALUE_ARGS, help: 'Fires with the text when the person presses Enter or clicks the last button.' },
    change:  { label: 'While typing',   args: _PC_VALUE_ARGS, help: 'Fires with the text each time the person types or deletes.' },
    release: { label: 'When let go',    args: _PC_VALUE_ARGS, help: 'Fires when the person lets go of the mouse after pressing on the dialog.' },
  };
  static properties = {
    ...MessageDialog.properties,
    message:          { kind: 'text', label: 'Message',     def: 'Enter a value:' },
    buttons:          { kind: 'text', label: 'Buttons',     def: ['OK', 'Cancel'], list: true },
    inputValue:       { kind: 'text', label: 'Text',        def: '' },
    inputPlaceholder: { kind: 'text', label: 'Placeholder', def: '' },
    height:           { kind: 'number', label: 'Height', def: 100, min: 40, max: 2000, step: 1, help: 'Starting height. The dialog refits its text on the first draw.' },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0 }, opts));
    this.message          = opts.message          ?? 'Enter a value:';
    this.buttons          = opts.buttons          ?? ['OK', 'Cancel'];
    this.movable          = opts.movable          !== false;
    this.inputValue       = opts.inputValue       ?? '';
    this.inputPlaceholder = opts.inputPlaceholder ?? '';

    this._padX        = 14;
    this._padY        = 10;
    this._lineH       = 15;
    this._textSz      = 11;
    this._inputH      = 26;
    this._btnH        = 22;
    this._btnPadX     = 12;
    this._btnGap      = 6;
    this._btnRowH     = this.buttons.length > 0 ? this._btnH + this._padY + 8 : 0;

    this._draggingPanel = false;
    this._dragPanelOff  = null;
    this._hoveredBtn    = -1;
    this._inputFocused  = false;
    this._cursorPos     = this.inputValue.length;
    this._cursorMs      = 0;
    this._textScrollX   = 0;
    this._wrappedLines  = [];
    this._layoutDirty   = true;

    const charPx    = 6.5;
    const btnWidths = this.buttons.map(b => Math.ceil(b.length * charPx) + this._btnPadX * 2);
    const btnRowW   = btnWidths.length > 0
      ? btnWidths.reduce((a, b) => a + b, 0) + (btnWidths.length - 1) * this._btnGap + this._padX * 2
      : 0;
    this.width  = opts.width ?? Math.max(220, btnRowW);
    this.height = opts.height ?? 100;

    this._initX = this.x;      // store initial position for double-click reset
    this._initY = this.y;
    this._initW = this.width;
    this._initH = this.height;

    this._keyHandler = (e) => this._handleKey(e);
  }

  _cloneOpts() {
    return {
      x:                 this._x,
      y:                 this._y,
      label:             this.label,
      theme:             Object.assign({}, this.theme),
      message:           this.message,
      buttons:           [...this.buttons],
      movable:           this.movable,
      inputValue:        this.inputValue,
      inputPlaceholder:  this.inputPlaceholder,
      width:             this.width,
    };
  }

  get _titleH() { return this.label ? 20 : 0; }

  _buildLayout() {
    this._layoutDirty = false;
    push();
    textSize(this._textSz);
    if (this.theme.font) textFont(this.theme.font);
    this._wrappedLines = _dialogWrapText(this.message, this.width - this._padX * 2);
    pop();
    const textH  = this._wrappedLines.length * this._lineH;
    const msgGap = textH > 0 ? this._padY : 0;
    this.height  = this._titleH + this._padY + textH + msgGap
                 + this._inputH + this._padY + this._btnRowH;
  }

  _inputRect() {
    const textH  = this._wrappedLines.length * this._lineH;
    const msgGap = textH > 0 ? this._padY : 0;
    const iy     = this.y + this._titleH + this._padY + textH + msgGap;
    return { x: this.x + this._padX, y: iy, w: this.width - this._padX * 2, h: this._inputH };
  }

  _btnRects() {
    if (!this.buttons.length) return [];
    push();
    textSize(10);
    if (this.theme.font) textFont(this.theme.font);
    const widths = this.buttons.map(b => textWidth(b) + this._btnPadX * 2);
    pop();
    const totalW = widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * this._btnGap;
    const rowY   = this.y + this.height - this._btnRowH + 8;
    let bx       = this.x + (this.width - totalW) / 2;
    return widths.map((w, i) => {
      const r = { x: bx, y: rowY, w, h: this._btnH, label: this.buttons[i] };
      bx += w + this._btnGap;
      return r;
    });
  }

  _inBounds(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this.height;
  }

  _hitBtnIndex(mx, my) {
    const rects = this._btnRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
    }
    return -1;
  }

  get value()  { return this.inputValue; }
  set value(v) { this.inputValue = String(v ?? ''); this._cursorPos = this.inputValue.length; }

  _handleKey(e) {
    if (!this._inputFocused || this._destroyed || !this.visible || this._isDisabled()) return;
    const v   = this.inputValue;
    const pos = this._cursorPos;

    if (e.key === 'Enter') {
      const val  = this.inputValue;
      const last = this.buttons.length - 1;
      this._emit('submit', val, this);
      if (last >= 0) this._emit('button', last, this.buttons[last], this);
      this.destroy();
      e.preventDefault();
      return;
    } else if (e.key === 'Backspace') {
      if (pos > 0) { this.inputValue = v.slice(0, pos - 1) + v.slice(pos); this._cursorPos = pos - 1; }
    } else if (e.key === 'Delete') {
      if (pos < v.length) this.inputValue = v.slice(0, pos) + v.slice(pos + 1);
    } else if (e.key === 'ArrowLeft')  { this._cursorPos = Math.max(0, pos - 1); }
    else if (e.key === 'ArrowRight')   { this._cursorPos = Math.min(v.length, pos + 1); }
    else if (e.key === 'Home')         { this._cursorPos = 0; }
    else if (e.key === 'End')          { this._cursorPos = v.length; }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      this.inputValue = v.slice(0, pos) + e.key + v.slice(pos);
      this._cursorPos = pos + 1;
    } else { return; }

    this._cursorMs = millis();
    e.preventDefault();
    if (this.inputValue !== v) this._fireChange();
  }

  _focus() {
    if (this._inputFocused) return;
    this._inputFocused = true;
    this._cursorMs     = millis();
    document.addEventListener('keydown', this._keyHandler);
  }

  _blur() {
    if (!this._inputFocused) return;
    this._inputFocused = false;
    document.removeEventListener('keydown', this._keyHandler);
  }

  destroy() {
    super.destroy();
    this._blur();
  }

  draw() {
    this._markDrawn();
    if (this._layoutDirty) this._buildLayout();

    const gc = drawingContext;
    const { x, y, width: w, height: h, theme } = this;
    const titleH = this._titleH;

    // Outer panel
    push();
    fill(theme.panel);
    stroke(theme.panelStroke);
    strokeWeight(1);
    rect(x, y, w, h, 4);
    pop();

    // Title bar
    if (titleH > 0) _drawBevelTitleBar(theme, x, y, w, titleH, false, this.label);

    // Message text
    if (this._wrappedLines.length > 0) {
      push();
      noStroke();
      fill(theme.label);
      textSize(this._textSz);
      textAlign(LEFT, TOP);
      if (theme.font) textFont(theme.font);
      const ty = y + titleH + this._padY;
      for (let i = 0; i < this._wrappedLines.length; i++) {
        text(this._wrappedLines[i], x + this._padX, ty + i * this._lineH);
      }
      pop();
    }

    // Input box background
    const ir      = this._inputRect();
    const focused = this._inputFocused;
    push();
    fill(focused ? lerpColor(color(theme.track), color(theme.panel), 0.4) : theme.track);
    stroke(focused ? theme.capIndicator : theme.panelStroke);
    strokeWeight(focused ? 1.5 : 1);
    rect(ir.x, ir.y, ir.w, ir.h, 3);
    pop();

    // Text + cursor, clipped to box interior
    const innerPad = 6;
    const maxW     = ir.w - innerPad * 2;

    push();
    textSize(11);
    if (theme.font) textFont(theme.font);
    const toCursor = textWidth(this.inputValue.slice(0, this._cursorPos));
    pop();

    if (toCursor - this._textScrollX > maxW) this._textScrollX = toCursor - maxW;
    if (toCursor < this._textScrollX)        this._textScrollX = toCursor;
    this._textScrollX = Math.max(0, this._textScrollX);

    gc.save();
    gc.beginPath();
    gc.rect(ir.x + 2, ir.y + 2, ir.w - 4, ir.h - 4);
    gc.clip();

    push();
    noStroke();
    textSize(11);
    textAlign(LEFT, CENTER);
    if (theme.font) textFont(theme.font);
    if (this.inputValue) {
      fill(theme.readout);
      text(this.inputValue, ir.x + innerPad - this._textScrollX, ir.y + ir.h / 2);
    } else if (this.inputPlaceholder && !focused) {
      fill(theme.scaleText);
      text(this.inputPlaceholder, ir.x + innerPad, ir.y + ir.h / 2);
    }
    if (focused && (millis() - this._cursorMs) % 1000 < 500) {
      const cx = ir.x + innerPad + toCursor - this._textScrollX;
      stroke(theme.capIndicator);
      strokeWeight(1.5);
      line(cx, ir.y + 5, cx, ir.y + ir.h - 5);
    }
    pop();

    gc.restore();

    // Button row separator + buttons
    if (this.buttons.length > 0) {
      push();
      stroke(theme.panelStroke);
      strokeWeight(1);
      line(x, y + h - this._btnRowH, x + w, y + h - this._btnRowH);
      pop();

      const rects = this._btnRects();
      push();
      textSize(10);
      textAlign(CENTER, CENTER);
      if (theme.font) textFont(theme.font);
      for (let i = 0; i < rects.length; i++) {
        const r   = rects[i];
        const hov = i === this._hoveredBtn;
        fill(hov
          ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.4)
          : lerpColor(color(theme.panel), color(theme.panelStroke), 0.25));
        stroke(theme.panelStroke);
        strokeWeight(1);
        rect(r.x, r.y, r.w, r.h, 3);
        noStroke();
        fill(hov ? theme.capHighlight : theme.label);
        text(r.label, r.x + r.w / 2, r.y + r.h / 2);
      }
      pop();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  mousePressed() {
    if (!this._inBounds(mouseX, mouseY)) { this._blur(); return; }
    this._pressedHere = true;

    // Title bar interactions — double-click to reset, or drag
    if (this._titleH > 0 && mouseY < this.y + this._titleH) {
      // Double-click on title bar resets to initial position and size
      if (this._isDoubleClick() && this.movable) {
        this.x = this._initX;
        this.y = this._initY;
        this.width = this._initW;
        this.height = this._initH;
        return;
      }

      // Title bar drag
      if (this.movable && this._isTopWindowAt(mouseX, mouseY)) {
        this._blur();
        this._draggingPanel = true;
        this._dragPanelOff  = { dx: mouseX - this.x, dy: mouseY - this.y };
        return;
      }
    }

    // Input field click — focus and position cursor
    const ir = this._inputRect();
    if (mouseX >= ir.x && mouseX <= ir.x + ir.w && mouseY >= ir.y && mouseY <= ir.y + ir.h) {
      this._focus();
      push();
      textSize(11);
      if (this.theme.font) textFont(this.theme.font);
      const clickX = mouseX - ir.x - 6 + this._textScrollX;
      let best = 0, bestDist = Math.abs(clickX);
      for (let i = 1; i <= this.inputValue.length; i++) {
        const d = Math.abs(textWidth(this.inputValue.slice(0, i)) - clickX);
        if (d < bestDist) { bestDist = d; best = i; }
      }
      this._cursorPos = best;
      pop();
      return;
    }

    this._blur();

    // Button click
    const bi = this._hitBtnIndex(mouseX, mouseY);
    if (bi !== -1) {
      const val = this.inputValue;
      if (bi === this.buttons.length - 1) this._emit('submit', val, this);
      this._emit('button', bi, this.buttons[bi], this);
      this.destroy();
    }
  }

  mouseReleased() {
    this._draggingPanel = false;
    this._dragPanelOff  = null;
    if (this._pressedHere) {
      this._pressedHere = false;
      this._fireRelease();
    }
  }

  mouseMoved() {
    if (this._draggingPanel && this._dragPanelOff) {
      this.x = mouseX - this._dragPanelOff.dx;
      this.y = mouseY - this._dragPanelOff.dy;
      return;
    }
    this._hoveredBtn = this._inBounds(mouseX, mouseY)
      ? this._hitBtnIndex(mouseX, mouseY)
      : -1;
  }
}

window.InputDialog = InputDialog;

// ─── IconButton ───────────────────────────────────────────────────────────────
// A square push-button or toggle that renders a Material Symbols icon.
// Requires in <head>:
//   <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined&display=block" rel="stylesheet">
// opts: x, y, icon (ligature string), size, label (inside button below icon),
//       toggle, state, iconSize, disabled, theme
// Events: press on mouse down (a toggle flips first, then change fires with
// the new state), release on mouse up, click when let go over the button.

class IconButton extends ProControl {
  static about = _pcAbout('Icon button', '●', 'Buttons & Pads',
    'A square button with a Material icon. A momentary button sends a press; turn on Toggle to keep an on/off value.',
    'https://procontrols.org/docs/buttonsHelp.html#iconButton',
    { width: 44, height: 44 }, { tags: ['button', 'icon'] });
  static ports = { out: 'trigger' };
  static events = {
    press:   { label: 'When pressed', args: _PC_VALUE_ARGS, help: 'Fires when the person presses the button. A toggle has already flipped.' },
    change:  { label: 'When toggled', args: _PC_VALUE_ARGS, help: 'Toggle buttons only: fires with the new state (true or false) when pressed.' },
    release: _PC_EV.release,
    click:   { label: 'When clicked', args: _PC_VALUE_ARGS, help: 'Fires when the person lets go over the button, completing a click.' },
  };
  static properties = {
    ...ProControl.properties,
    icon:     { kind: 'text',   label: 'Icon',      def: 'star', help: 'A Material Symbols name, such as play_arrow.' },
    size:     { kind: 'number', label: 'Size',      def: 44 },
    toggle:   { kind: 'bool',   label: 'Toggle',    def: false },
    state:    { kind: 'bool',   label: 'On',        def: false },
    iconSize: { kind: 'number', label: 'Icon size', def: null },
  };

  constructor(opts = {}) {
    super(opts);
    this.icon    = opts.icon    ?? 'star';
    this.size    = opts.size    ?? 44;
    this.toggle  = opts.toggle  ?? false;
    this.state   = opts.state   ?? (typeof opts.value === 'boolean' ? opts.value : false);
    this._iconSz = opts.iconSize ?? Math.round(this.size * 0.58);
    this.width   = this.size;
    this.height  = this.size;
  }

  // value is the toggle state (true / false); a momentary button is false.
  get value()  { return !!this.state; }
  set value(v) { this.state = !!v; }

  _getPrimaryProperty() { return 'state'; }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      icon:     this.icon,
      size:     this.size,
      toggle:   this.toggle,
      state:    this.state,
      iconSize: this._iconSz,
    };
  }

  _containsPoint(mx, my) {
    return mx >= this.x && mx <= this.x + this.size &&
           my >= this.y && my <= this.y + this.size;
  }

  draw() {
    this._markDrawn();
    const { x, y, theme } = this;
    const sz   = this.size;
    const cx   = x + sz / 2;
    const cy   = y + sz / 2;
    const on   = this.toggle && this.state;
    const pr   = this._active;
    const r    = 5;
    const pad  = 3;  // inset from panel edge to button face
    const bx   = x + pad, by = y + pad;
    const bw   = sz - pad * 2, bh = sz - pad * 2;

    // Panel background
    this._drawPanel(x, y, sz, sz);

    // ── Button face ──────────────────────────────────────────────────────────
    const gc = drawingContext;
    gc.save();
    gc.beginPath();
    if (gc.roundRect) gc.roundRect(bx, by, bw, bh, r); else gc.rect(bx, by, bw, bh);
    gc.clip();

    // Base fill: capIndicator when on, capBody otherwise
    gc.fillStyle = on ? theme.capIndicator : theme.capBody;
    gc.fillRect(bx, by, bw, bh);

    // Hover tint
    if (this._hovered && !pr && !on && !this._isDisabled()) {
      gc.fillStyle = 'rgba(255,255,255,0.10)';
      gc.fillRect(bx, by, bw, bh);
    }

    // Gradient overlay (top-light → bottom-dark when raised; reversed when pressed)
    const grad = gc.createLinearGradient(bx, by, bx, by + bh);
    if (pr) {
      grad.addColorStop(0,   'rgba(0,0,0,0.20)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0.06)');
      grad.addColorStop(1,   'rgba(255,255,255,0.12)');
    } else {
      grad.addColorStop(0,   'rgba(255,255,255,0.30)');
      grad.addColorStop(0.4, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1,   'rgba(0,0,0,0.22)');
    }
    gc.fillStyle = grad;
    gc.fillRect(bx, by, bw, bh);
    gc.restore();

    // ── Bevel edges ──────────────────────────────────────────────────────────
    gc.save();
    gc.lineWidth = 1;
    // Top + left
    gc.strokeStyle = pr ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.55)';
    gc.beginPath();
    gc.moveTo(bx + 1.5, by + bh - 1.5);
    gc.lineTo(bx + 1.5, by + 1.5);
    gc.lineTo(bx + bw - 1.5, by + 1.5);
    gc.stroke();
    // Bottom + right
    gc.strokeStyle = pr ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.40)';
    gc.beginPath();
    gc.moveTo(bx + 1.5, by + bh - 1.5);
    gc.lineTo(bx + bw - 1.5, by + bh - 1.5);
    gc.lineTo(bx + bw - 1.5, by + 1.5);
    gc.stroke();
    // Outer border
    gc.strokeStyle = theme.panelStroke;
    gc.beginPath();
    if (gc.roundRect) gc.roundRect(bx, by, bw, bh, r); else gc.rect(bx, by, bw, bh);
    gc.stroke();
    gc.restore();

    // ── Icon + label inside ───────────────────────────────────────────────────
    const hasLabel = !!(this.label);
    const labelSz  = 9;
    const shift    = pr ? 1 : 0;  // press-down shift
    // Icon vertical centre: raised when label shares space
    const iconCY = hasLabel ? cy - 5 + shift : cy + shift;

    gc.save();
    gc.font         = `${this._iconSz}px 'Material Symbols Outlined'`;
    gc.textAlign    = 'center';
    gc.textBaseline = 'middle';
    gc.fillStyle    = on          ? theme.readoutBg
                    : pr         ? theme.capHighlight
                    : this._hovered ? theme.label
                    :                 theme.scaleText;
    gc.fillText(this.icon, cx, iconCY);
    gc.restore();

    if (hasLabel) {
      push();
      noStroke();
      fill(on ? theme.readoutBg : pr ? theme.capHighlight : theme.scaleText);
      textSize(labelSz);
      textAlign(CENTER, TOP);
      if (theme.font) textFont(theme.font);
      text(this.label, cx, iconCY + this._iconSz * 0.50 + shift);
      pop();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, sz, sz);
  }

  mousePressed() {
    if (this._isDisabled()) return;
    if (this._containsPoint(this._mx(), this._my())) {
      this._active = true;
      if (this.toggle) this.state = !this.state;
      this._firePress();
      if (this.toggle) this._fireChange();
    }
  }

  mouseReleased() {
    if (!this._active) return;
    this._active = false;
    this._fireRelease();
    if (this._containsPoint(this._mx(), this._my())) this._emit('click', this.value, this);
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hovered = this._containsPoint(this._mx(), this._my());
  }
}

window.IconButton = IconButton;

// ─── Menu ─────────────────────────────────────────────────────────────────────
// A horizontal bar (top) or vertical bar (left) menu with optional submenus.
// items: array where each entry is either a string (leaf) or an array of strings
//   (submenu) where the first string is the top-level label and the rest are
//   the submenu items.
// opts: x, y, orientation ('top'|'bottom'|'left'|'right'), items, width
// value is the last choice, { label, path }, or null before the first one.
// Choosing an item fires press and change; letting go fires release.

class Menu extends ProControl {
  static inValues = false;
  static about = _pcAbout('Menu', '☰', 'Menus',
    'A menu bar. Choosing an item sends { label, path }.',
    'https://procontrols.org/docs/menusHelp.html#menu',
    { width: 280, height: 28 }, { tags: ['menubar', 'menu'] });
  static ports = { out: 'bundle' };
  static events = {
    press:   { label: 'When an item is pressed', args: _PC_VALUE_ARGS, help: 'Fires when the person picks an item, with { label, path }.' },
    change:  { label: 'When an item is chosen',  args: _PC_VALUE_ARGS, help: 'Fires with { label, path } for the chosen item.' },
    release: _PC_EV.release,
  };
  static properties = {
    ...ProControl.properties,
    items:       { kind: 'text',   label: 'Items', def: ['File', 'Edit', 'View'], json: true, help: 'Labels; a list such as ["File", "Open", "Save"] makes a submenu.' },
    orientation: { kind: 'select', label: 'Orientation', def: 'top', options: ['top', 'bottom', 'left', 'right', 'popup'] },
    width:       { kind: 'number', label: 'Width', def: null },
  };

  constructor(opts = {}) {
    super(Object.assign({ value: null }, opts));
    this.items       = opts.items       ?? ['File', 'Edit', 'View'];
    this.orientation = opts.orientation ?? 'top';

    this._barH      = 28;   // row height for each item / bar height
    this._itemPadX  = 12;   // label horizontal inset
    this._subItemH  = 24;   // submenu row height
    this._fontSize  = 11;

    this._openIdx     = -1; // index of top-level item whose submenu is open
    this._hoverIdx    = -1;
    this._hoverSubIdx = -1;

    this._layoutDirty  = true;
    this._itemRects    = [];
    this._subCache     = null;
    this._subCacheFor  = -1;

    this._explicitW = opts.width  != null ? opts.width  : null;
  }

  get x() { if (this._autoPlacePending) this._resolveAutoPlace(); return this._x; }
  set x(v) { this._autoPlacePending = false; this._x = v; this._layoutDirty = true; }
  get y() { if (this._autoPlacePending) this._resolveAutoPlace(); return this._y; }
  set y(v) { this._autoPlacePending = false; this._y = v; this._layoutDirty = true; }

  _cloneOpts() {
    return {
      x:           this._x,
      y:           this._y,
      label:       this.label,
      theme:       Object.assign({}, this.theme),
      items:       this.items.map(i => Array.isArray(i) ? [...i] : i),
      orientation: this.orientation,
      width:       this._explicitW,
    };
  }

  // ── Helpers ──────────────────────────────────────────────────────────────
  _parsed(i) {
    const it = this.items[i];
    return Array.isArray(it)
      ? { label: it[0], sub: it.slice(1) }
      : { label: it,    sub: null };
  }

  _isHoriz() { return this.orientation === 'top' || this.orientation === 'bottom'; }

  // ── Layout ───────────────────────────────────────────────────────────────
  _buildLayout() {
    this._layoutDirty = false;
    this._itemRects   = [];
    this._subCache    = null;
    this._subCacheFor = -1;

    push();
    textSize(this._fontSize);
    if (this.theme.font) textFont(this.theme.font);

    if (this._isHoriz()) {
      // 'bottom' auto-sticks to the canvas bottom edge
      const by = this.orientation === 'bottom' ? height - this._barH : this.y;
      let ix = this.x;
      for (let i = 0; i < this.items.length; i++) {
        const { label, sub } = this._parsed(i);
        const w = Math.ceil(textWidth(label)) + this._itemPadX * 2 + (sub ? 14 : 0);
        this._itemRects.push({ x: ix, y: by, w, h: this._barH });
        ix += w;
      }
      this.width  = this._explicitW ?? (ix - this.x);
      this.height = this._barH;
    } else {
      // left / right — find widest label first
      let maxW = 60;
      for (let i = 0; i < this.items.length; i++) {
        const { label, sub } = this._parsed(i);
        const w = Math.ceil(textWidth(label)) + this._itemPadX * 2 + (sub ? 14 : 0);
        if (w > maxW) maxW = w;
      }
      const barW = this._explicitW ?? maxW;
      // 'right' auto-sticks to the canvas right edge; 'popup' uses x as-is
      const bx = this.orientation === 'right' ? width - barW : this.x;
      let iy = this.y;
      for (let i = 0; i < this.items.length; i++) {
        this._itemRects.push({ x: bx, y: iy, w: barW, h: this._barH });
        iy += this._barH;
      }
      this.width  = barW;
      this.height = iy - this.y;
    }
    pop();
  }

  _buildSubRects(idx) {
    if (this._subCacheFor === idx && this._subCache) return this._subCache;
    const { sub } = this._parsed(idx);
    if (!sub || !sub.length) return [];
    const ir = this._itemRects[idx];

    push();
    textSize(this._fontSize);
    if (this.theme.font) textFont(this.theme.font);
    let maxW = 80;
    for (const s of sub) {
      const w = Math.ceil(textWidth(s)) + this._itemPadX * 2;
      if (w > maxW) maxW = w;
    }
    pop();

    const sh = sub.length * this._subItemH;
    let sx, sy;
    switch (this.orientation) {
      case 'top':    sx = ir.x;          sy = ir.y + ir.h;      break;
      case 'bottom': sx = ir.x;          sy = ir.y - sh;        break;
      case 'left':   sx = ir.x + ir.w;   sy = ir.y;             break;
      case 'right':  sx = ir.x - maxW;   sy = ir.y;             break;
      case 'popup': {
        const onLeft = ir.x + ir.w / 2 < width / 2;
        sx = onLeft ? ir.x + ir.w : ir.x - maxW;
        sy = ir.y;
        break;
      }
      default:       sx = ir.x;          sy = ir.y + ir.h;
    }

    this._subCache    = sub.map((s, j) => ({
      x: sx, y: sy + j * this._subItemH, w: maxW, h: this._subItemH, label: s,
    }));
    this._subCacheFor = idx;
    return this._subCache;
  }

  // ── Hit testing ──────────────────────────────────────────────────────────
  _hitItem(mx, my) {
    for (let i = 0; i < this._itemRects.length; i++) {
      const r = this._itemRects[i];
      if (mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h) return i;
    }
    return -1;
  }

  _hitSub(mx, my) {
    if (this._openIdx < 0) return -1;
    const subs = this._buildSubRects(this._openIdx);
    for (let j = 0; j < subs.length; j++) {
      const r = subs[j];
      if (mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h) return j;
    }
    return -1;
  }

  // ── Events ───────────────────────────────────────────────────────────────
  mousePressed() {
    if (this._isDisabled() || this._layoutDirty) return;

    const i = this._hitItem(mouseX, mouseY);
    if (i >= 0) {
      const { label, sub } = this._parsed(i);
      if (sub && sub.length) {
        this._openIdx    = this._openIdx === i ? -1 : i;
        this._subCache   = null;
        this._subCacheFor = -1;
      } else {
        this._choose(label, [label]);
        this._openIdx = -1;
      }
      this._pressedHere = true;
      return;
    }

    if (this._openIdx >= 0) {
      const j = this._hitSub(mouseX, mouseY);
      if (j >= 0) {
        const parent = this._parsed(this._openIdx);
        const subLabel = parent.sub[j];
        this._pressedHere = true;
        this._choose(subLabel, [parent.label, subLabel]);
        this._openIdx    = -1;
        this._subCache   = null;
        this._subCacheFor = -1;
        return;
      }
      // Click outside menu — close submenu
      this._openIdx    = -1;
      this._subCache   = null;
      this._subCacheFor = -1;
    }
  }

  _choose(label, path) {
    this._value = { label, path };
    this._firePress();
    this._fireChange();
  }

  mouseReleased() {
    if (!this._pressedHere) return;
    this._pressedHere = false;
    this._fireRelease();
  }

  mouseMoved() {
    if (this._isDisabled()) return;
    this._hoverIdx    = this._hitItem(mouseX, mouseY);
    this._hoverSubIdx = this._hitSub(mouseX, mouseY);
  }

  mouseDragged() { this.mouseMoved(); }

  // ── Draw ─────────────────────────────────────────────────────────────────
  draw() {
    this._markDrawn();
    const { theme } = this;
    const gc = drawingContext;

    if (this._layoutDirty) this._buildLayout();

    // Use actual item rect origin — 'right'/'bottom' auto-position away from this.x/y
    const bx    = this._itemRects.length ? this._itemRects[0].x : this.x;
    const by    = this._itemRects.length ? this._itemRects[0].y : this.y;
    const horiz = this._isHoriz();
    const barW  = this.width;
    const barH  = horiz ? this._barH : this.height;

    // ── Bar background ────────────────────────────────────────────────────
    gc.save();
    gc.beginPath();
    if (gc.roundRect) gc.roundRect(bx, by, barW, barH, 3); else gc.rect(bx, by, barW, barH);
    gc.clip();
    gc.fillStyle = theme.capBody;
    gc.fillRect(bx, by, barW, barH);
    gc.restore();

    // Border
    push();
    noFill(); stroke(theme.panelStroke); strokeWeight(1);
    rect(bx, by, barW, barH, 3);

    // Item separators
    const sepC = lerpColor(color(theme.capBody), color(theme.panelStroke), 0.45);
    stroke(sepC); strokeWeight(1);
    for (let i = 1; i < this._itemRects.length; i++) {
      const ir = this._itemRects[i];
      if (horiz) {
        line(ir.x, by + 5, ir.x, by + this._barH - 5);
      } else {
        line(bx + 5, ir.y, bx + barW - 5, ir.y);
      }
    }
    pop();

    // ── Top-level items ──────────────────────────────────────────────────
    push();
    textSize(this._fontSize);
    if (theme.font) textFont(theme.font);
    noStroke();

    const arrows = { top: '▾', bottom: '▴', left: '▸', right: '◂' };

    // For 'popup', determine submenu direction once from the first item rect
    const popupOnLeft = this.orientation === 'popup' && this._itemRects.length
      ? this._itemRects[0].x + this._itemRects[0].w / 2 < width / 2
      : true;

    for (let i = 0; i < this.items.length; i++) {
      const { label, sub } = this._parsed(i);
      const ir = this._itemRects[i];
      const active = this._hoverIdx === i || this._openIdx === i;

      if (active) {
        fill(theme.capIndicator);
        rect(ir.x + 1, ir.y + 1, ir.w - 2, ir.h - 2, 2);
      }

      fill(active ? theme.readoutBg : theme.scaleText);
      textAlign(LEFT, CENTER);

      // Arrow goes on the left for 'right' orientation and for 'popup' on the right half
      const arrowOnLeft = this.orientation === 'right' ||
                          (this.orientation === 'popup' && !popupOnLeft);
      const labelX = (arrowOnLeft && sub) ? ir.x + 16 : ir.x + this._itemPadX;
      text(label, labelX, ir.y + ir.h / 2);

      if (sub) {
        if (arrowOnLeft) {
          textAlign(LEFT, CENTER);
          text('◂', ir.x + 4, ir.y + ir.h / 2);
        } else {
          const arrow = this.orientation === 'popup' ? '▸' : (arrows[this.orientation] ?? '▸');
          textAlign(RIGHT, CENTER);
          text(arrow, ir.x + ir.w - 5, ir.y + ir.h / 2);
        }
      }
    }
    pop();

    // ── Open submenu ─────────────────────────────────────────────────────
    if (this._openIdx >= 0) {
      const subs = this._buildSubRects(this._openIdx);
      if (subs.length) {
        const sx = subs[0].x;
        const sy = subs[0].y;
        const sw = subs[0].w;
        const sh = subs.length * this._subItemH;

        // Drop shadow + background
        gc.save();
        gc.shadowColor   = 'rgba(0,0,0,0.28)';
        gc.shadowBlur    = 10;
        gc.shadowOffsetX = 1;
        gc.shadowOffsetY = 3;
        gc.fillStyle     = theme.panel;
        gc.beginPath();
        if (gc.roundRect) gc.roundRect(sx, sy, sw, sh, 4); else gc.rect(sx, sy, sw, sh);
        gc.fill();
        gc.restore();

        // Border + row separators
        push();
        noFill(); stroke(theme.panelStroke); strokeWeight(1);
        rect(sx, sy, sw, sh, 4);
        stroke(lerpColor(color(theme.panel), color(theme.panelStroke), 0.35));
        for (let j = 1; j < subs.length; j++) {
          line(sx + 4, subs[j].y, sx + sw - 4, subs[j].y);
        }
        pop();

        // Sub-item labels
        push();
        textSize(this._fontSize);
        if (theme.font) textFont(theme.font);
        textAlign(LEFT, CENTER);
        noStroke();

        for (let j = 0; j < subs.length; j++) {
          const sr = subs[j];
          const hov = this._hoverSubIdx === j;
          if (hov) {
            fill(theme.capIndicator);
            rect(sr.x + 2, sr.y + 1, sr.w - 4, sr.h - 2, 2);
          }
          fill(hov ? theme.readoutBg : theme.scaleText);
          text(sr.label, sr.x + this._itemPadX, sr.y + sr.h / 2);
        }
        pop();
      }
    }

    if (this._isDisabled()) this._drawDisabled(bx, by, barW, barH);
  }
}

window.Menu = Menu;

// ─── PopupMenu ───────────────────────────────────────────────────────────────
// Convenience wrapper: a Menu pre-configured with orientation:'popup'.
class PopupMenu extends Menu {
  static about = _pcAbout('Popup menu', '▾', 'Menus',
    'A floating menu opened from code at a point. It is not placed on an interface.',
    'https://procontrols.org/docs/menusHelp.html#popupMenu',
    { width: 160, height: 96 }, { tags: ['context', 'menu'], place: false });
  constructor(opts = {}) {
    super(Object.assign({ orientation: 'popup' }, opts));
  }
}
window.PopupMenu = PopupMenu;

// ─── Markup ──────────────────────────────────────────────────────────────────
// Display panel that renders text with basic Wiki Markup syntax.
// Scroll with the mouse wheel when content overflows the panel.
//
// Supported syntax:
//   = Heading 1 =    == Heading 2 ==    === Heading 3 ===
//   '''bold'''    ''italic''    '''''bold italic'''''
//   [[url|display text]]  or  [[url]]
//   * Bullet item    ** Sub-bullet
//   # Numbered item  ## Sub-numbered
//   : Indented block
//   ----  (horizontal rule)
//   (blank line = paragraph gap)
//
// Options:
//   x, y, width, height, text, fontSize, padding, lineSpacing, theme

class Markup extends ProControl {
  static inValues = false;
  static about = _pcAbout('Markup', '¶', 'Displays',
    'A scrolling panel of wiki-style text: headings, bold, lists, and links.',
    'https://procontrols.org/docs/displaysHelp.html#markup',
    { width: 280, height: 200 }, { tags: ['text', 'markdown', 'help'] });
  static events = {
    click: { label: 'When clicked', args: ['href', 'control'], help: 'Fires with a link\'s address when one is clicked (instead of opening it), or null for a click elsewhere.' },
  };
  static properties = {
    ...ProControl.properties,
    text:        { kind: 'text',   label: 'Text', def: '', help: 'Wiki-style markup: = Heading =, \'\'\'bold\'\'\', [[url|link]].' },
    ..._PC_P_SIZE(280, 200),
    fontSize:    { kind: 'number', label: 'Font size',    def: 12 },
    padding:     { kind: 'number', label: 'Padding',      def: 10 },
    lineSpacing: { kind: 'number', label: 'Line spacing', def: 1.5 },
  };

  constructor(opts = {}) {
    super(opts);
    this.width       = opts.width       ?? 280;
    this.height      = opts.height      ?? 200;
    this.fontSize    = opts.fontSize    ?? 12;
    this.padding     = opts.padding     ?? 10;
    this.lineSpacing = opts.lineSpacing ?? 1.5;
    this._scrollY    = 0;
    this._contentH   = 0;
    this._hovered    = false;
    this._blocks     = [];
    this._links      = [];
    this._popupHref  = null;
    this.text = opts.text ?? '= Markup =\nWiki-formatted text panel.\n* Bold: \'\'\'bold\'\'\'\n* Italic: \'\'italic\'\'\n* Links: [[https://example.com|Label]]';
  }

  // value is the markup text, the same as text.
  get value()  { return this._text; }
  set value(v) { this.text = v ?? ''; }

  get text()  { return this._text; }
  set text(v) {
    this._text    = String(v);
    this._blocks  = this._parse(this._text);
    this._scrollY = 0;
  }

  get scrollY()  { return this._scrollY; }
  set scrollY(v) {
    const max = Math.max(0, this._contentH - (this.height - this.padding * 2));
    this._scrollY = constrain(v, 0, max);
  }

  _cloneOpts() {
    return {
      ...super._cloneOpts(),
      width:       this.width,
      height:      this.height,
      fontSize:    this.fontSize,
      padding:     this.padding,
      lineSpacing: this.lineSpacing,
      text:        this._text,
    };
  }

  _parse(src) {
    const blocks = [];
    let numIdx = 0, num2Idx = 0;

    for (const raw of src.split('\n')) {
      let m;

      if (/^\s*-{4,}\s*$/.test(raw)) {
        numIdx = 0; num2Idx = 0;
        blocks.push({ type: 'rule' });
        continue;
      }

      if ((m = raw.match(/^\s*(={1,6})\s*(.*?)\s*\1\s*$/))) {
        numIdx = 0; num2Idx = 0;
        const lvl = m[1].length;
        blocks.push({
          type: lvl === 1 ? 'h1' : lvl === 2 ? 'h2' : 'h3',
          tokens: this._inline(m[2])
        });
        continue;
      }

      if ((m = raw.match(/^\s*\*{2}\s+(.*)/))) {
        numIdx = 0; num2Idx = 0;
        blocks.push({ type: 'bullet2', tokens: this._inline(m[1]) });
        continue;
      }

      if ((m = raw.match(/^\s*\*\s+(.*)/))) {
        numIdx = 0; num2Idx = 0;
        blocks.push({ type: 'bullet', tokens: this._inline(m[1]) });
        continue;
      }

      if ((m = raw.match(/^\s*#{2}\s+(.*)/))) {
        blocks.push({ type: 'num2', n: ++num2Idx, tokens: this._inline(m[1]) });
        continue;
      }

      if ((m = raw.match(/^\s*#\s+(.*)/))) {
        num2Idx = 0;
        blocks.push({ type: 'num', n: ++numIdx, tokens: this._inline(m[1]) });
        continue;
      }

      if ((m = raw.match(/^\s*:\s*(.*)/))) {
        numIdx = 0; num2Idx = 0;
        blocks.push({ type: 'indent', tokens: this._inline(m[1]) });
        continue;
      }

      if (raw.trim() === '') {
        numIdx = 0; num2Idx = 0;
        blocks.push({ type: 'spacer' });
        continue;
      }

      blocks.push({ type: 'p', tokens: this._inline(raw) });
    }

    return blocks;
  }

  _inline(text) {
    const toks = [];
    let s = text;

    while (s.length > 0) {
      let m;

      if ((m = s.match(/^'{5}(.*?)'{5}([\s\S]*)$/))) {
        toks.push({ text: m[1], bold: true, italic: true });
        s = m[2];
        continue;
      }

      if ((m = s.match(/^'{3}(.*?)'{3}([\s\S]*)$/))) {
        toks.push({ text: m[1], bold: true });
        s = m[2];
        continue;
      }

      if ((m = s.match(/^'{2}(.*?)'{2}([\s\S]*)$/))) {
        toks.push({ text: m[1], italic: true });
        s = m[2];
        continue;
      }

      if ((m = s.match(/^\[\[([^\]|]+)\|([^\]]*)\]\]([\s\S]*)$/))) {
        toks.push({ text: m[2], link: true, href: m[1] });
        s = m[3];
        continue;
      }

      if ((m = s.match(/^\[\[([^\]]*)\]\]([\s\S]*)$/))) {
        toks.push({ text: m[1], link: true, href: m[1] });
        s = m[2];
        continue;
      }

      const n = s.search(/'{2}|\[\[/);
      if (n > 0) {
        toks.push({ text: s.slice(0, n) });
        s = s.slice(n);
      } else {
        toks.push({ text: s });
        break;
      }
    }

    return toks;
  }

  _font(bold, italic, size) {
    const fam = this.theme.font ?? 'system-ui, Arial, sans-serif';
    return `${bold ? 'bold ' : ''}${italic ? 'italic ' : ''}${size}px ${fam}`;
  }

  _wrap(tokens, maxW, gc, size) {
    const lines = [];
    let cur = [], x = 0;
    const flush = () => {
      if (cur.length) {
        lines.push(cur);
        cur = [];
        x = 0;
      }
    };

    for (const tok of tokens) {
      gc.font = this._font(tok.bold, tok.italic, size);
      for (const part of tok.text.split(/(\s+)/)) {
        if (!part) continue;
        const pw = gc.measureText(part).width;
        if (x + pw > maxW && x > 0 && part.trim()) flush();
        cur.push({ text: part, bold: tok.bold, italic: tok.italic, link: tok.link, href: tok.href, x, w: pw });
        x += pw;
      }
    }

    flush();
    return lines;
  }

  _openLink(href) {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  _isValidUrl(href) {
    if (href.startsWith('/')) return true;
    try {
      const u = new URL(href);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  draw() {
    this._markDrawn();
    const { x, y, padding: pad, fontSize: fs, lineSpacing: ls } = this;
    const pw = this.width, ph = this.height;
    const lh = fs * ls;

    this._drawPanel(x, y, pw, ph);

    const gc  = drawingContext;
    const txt = this.theme.readout;
    const dim = this.theme.scaleText;
    const acc = this.theme.capIndicator;
    const maxW = pw - pad * 2;

    this._links = [];

    gc.save();
    gc.beginPath();
    gc.rect(x + 1, y + 1, pw - 2, ph - 2);
    gc.clip();
    gc.textBaseline = 'top';
    gc.textAlign    = 'left';

    let cy = y + pad - this._scrollY;

    for (const b of this._blocks) {
      if (b.type === 'spacer') {
        cy += lh * 0.6;
        continue;
      }

      if (b.type === 'rule') {
        if (cy > y + pad - 2 && cy < y + ph) {
          gc.save();
          gc.strokeStyle = dim;
          gc.lineWidth = 1;
          gc.globalAlpha = 0.45;
          gc.beginPath();
          gc.moveTo(x + pad, cy + 6);
          gc.lineTo(x + pw - pad, cy + 6);
          gc.stroke();
          gc.restore();
        }
        cy += 14;
        continue;
      }

      if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
        const sz  = b.type === 'h1' ? fs * 1.8 : b.type === 'h2' ? fs * 1.4 : fs * 1.15;
        const slh = sz * ls;
        if (b.type !== 'h3') cy += slh * 0.2;
        const lines = this._wrap(b.tokens, maxW, gc, sz);
        for (let li = 0; li < lines.length; li++) {
          if (cy + slh > y + pad && cy < y + ph) {
            for (const seg of lines[li]) {
              gc.font = this._font(true, seg.italic, sz);
              gc.fillStyle = seg.link ? acc : txt;
              gc.fillText(seg.text, x + pad + seg.x, cy);
              if (seg.link && seg.href) {
                this._links.push({ x: x + pad + seg.x, y: cy, w: seg.w, h: slh, href: seg.href });
                gc.fillRect(x + pad + seg.x, cy + sz - 1, seg.w, 1);
              }
            }
            if (b.type === 'h1' && li === lines.length - 1) {
              gc.save();
              gc.strokeStyle = dim;
              gc.lineWidth = 1;
              gc.globalAlpha = 0.3;
              gc.beginPath();
              gc.moveTo(x + pad, cy + slh * 0.92);
              gc.lineTo(x + pw - pad, cy + slh * 0.92);
              gc.stroke();
              gc.restore();
            }
          }
          cy += slh;
        }
        cy += slh * 0.1;
        continue;
      }

      if (b.type === 'bullet' || b.type === 'bullet2') {
        const sub   = b.type === 'bullet2';
        const indX  = x + pad + (sub ? 14 : 0);
        const textX = indX + 10;
        const lines = this._wrap(b.tokens, x + pw - pad - textX, gc, fs);
        for (let li = 0; li < lines.length; li++) {
          if (cy + lh > y + pad && cy < y + ph) {
            if (li === 0) {
              gc.fillStyle = acc;
              gc.beginPath();
              gc.arc(indX + 3, cy + lh * 0.48, sub ? 1.5 : 2.5, 0, Math.PI * 2);
              gc.fill();
            }
            for (const seg of lines[li]) {
              gc.font = this._font(seg.bold, seg.italic, fs);
              gc.fillStyle = seg.link ? acc : txt;
              gc.fillText(seg.text, textX + seg.x, cy);
              if (seg.link && seg.href) {
                this._links.push({ x: textX + seg.x, y: cy, w: seg.w, h: lh, href: seg.href });
                gc.fillRect(textX + seg.x, cy + fs - 1, seg.w, 1);
              }
            }
          }
          cy += lh;
        }
        continue;
      }

      if (b.type === 'num' || b.type === 'num2') {
        const sub   = b.type === 'num2';
        const indX  = x + pad + (sub ? 18 : 0);
        const textX = indX + 16;
        const lines = this._wrap(b.tokens, x + pw - pad - textX, gc, fs);
        for (let li = 0; li < lines.length; li++) {
          if (cy + lh > y + pad && cy < y + ph) {
            if (li === 0) {
              gc.font = this._font(false, false, fs - 1);
              gc.fillStyle = acc;
              gc.textAlign = 'right';
              gc.fillText(`${b.n}.`, indX + 14, cy + 1);
              gc.textAlign = 'left';
            }
            for (const seg of lines[li]) {
              gc.font = this._font(seg.bold, seg.italic, fs);
              gc.fillStyle = seg.link ? acc : txt;
              gc.fillText(seg.text, textX + seg.x, cy);
              if (seg.link && seg.href) {
                this._links.push({ x: textX + seg.x, y: cy, w: seg.w, h: lh, href: seg.href });
                gc.fillRect(textX + seg.x, cy + fs - 1, seg.w, 1);
              }
            }
          }
          cy += lh;
        }
        continue;
      }

      if (b.type === 'indent') {
        const textX = x + pad + 14;
        const lines = this._wrap(b.tokens, pw - pad * 2 - 14, gc, fs);
        for (const segs of lines) {
          if (cy + lh > y + pad && cy < y + ph) {
            gc.save();
            gc.fillStyle = dim;
            gc.globalAlpha = 0.4;
            gc.fillRect(x + pad + 2, cy + 2, 2, lh - 4);
            gc.globalAlpha = 1;
            for (const seg of segs) {
              gc.font = this._font(seg.bold, seg.italic, fs);
              gc.fillStyle = seg.link ? acc : dim;
              gc.fillText(seg.text, textX + seg.x, cy);
              if (seg.link && seg.href) {
                this._links.push({ x: textX + seg.x, y: cy, w: seg.w, h: lh, href: seg.href });
                gc.fillRect(textX + seg.x, cy + fs - 1, seg.w, 1);
              }
            }
            gc.restore();
          }
          cy += lh;
        }
        continue;
      }

      const lines = this._wrap(b.tokens, maxW, gc, fs);
      for (const segs of lines) {
        if (cy + lh > y + pad && cy < y + ph) {
          for (const seg of segs) {
            gc.font = this._font(seg.bold, seg.italic, fs);
            gc.fillStyle = seg.link ? acc : txt;
            gc.fillText(seg.text, x + pad + seg.x, cy);
            if (seg.link && seg.href) {
              this._links.push({ x: x + pad + seg.x, y: cy, w: seg.w, h: lh, href: seg.href });
              gc.fillRect(x + pad + seg.x, cy + fs - 1, seg.w, 1);
            }
          }
        }
        cy += lh;
      }
    }

    this._contentH = cy + this._scrollY - (y + pad);
    gc.restore();

    const maxScroll = Math.max(0, this._contentH - (ph - pad * 2));
    if (maxScroll > 0) {
      const trackH = ph - pad * 2;
      const thumbH = Math.max(trackH * (ph - pad * 2) / this._contentH, 16);
      const thumbY = y + pad + (this._scrollY / maxScroll) * (trackH - thumbH);
      push();
      noStroke();
      fill(lerpColor(color(this.theme.panel), color(this.theme.scaleText), 0.25));
      rect(x + pw - 4, y + pad, 3, trackH, 1);
      fill(this.theme.scaleText);
      rect(x + pw - 4, thumbY, 3, thumbH, 1);
      pop();
    }

    if (this._popupHref) {
      const popPad = 6;
      const popH   = 22;
      const popY   = y + ph - popH - 4;
      const arrow  = '↗ ';

      gc.save();
      gc.font = `11px ${this.theme.font ?? 'monospace, sans-serif'}`;
      const arrowW = gc.measureText(arrow).width;

      const maxUrlW = pw - pad * 2 - arrowW - popPad * 2;
      let url = this._popupHref;
      while (url.length > 1 && gc.measureText(url).width > maxUrlW)
        url = url.slice(0, -1);
      if (url !== this._popupHref) url = url.slice(0, -1) + '…';

      const boxW = Math.min(arrowW + gc.measureText(url).width + popPad * 2, pw - pad * 2);
      const popX = x + pad;

      gc.fillStyle = this.theme.tooltipBg;
      gc.beginPath();
      if (gc.roundRect) gc.roundRect(popX, popY, boxW, popH, 3);
      else gc.rect(popX, popY, boxW, popH);
      gc.fill();

      gc.textBaseline = 'middle';
      gc.textAlign    = 'left';
      gc.fillStyle    = acc;
      gc.fillText(arrow, popX + popPad, popY + popH / 2);
      gc.fillStyle    = this.theme.tooltip;
      gc.fillText(url, popX + popPad + arrowW, popY + popH / 2);
      gc.restore();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, pw, ph);
  }

  mouseMoved() {
    const wasHovered = this._hovered;
    const mx = this._mx(), my = this._my();
    this._hovered = mx >= this.x && mx <= this.x + this.width &&
                    my >= this.y && my <= this.y + this.height;

    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    if (this._hovered) {
      let overLink = false;
      for (const lnk of this._links) {
        if (mx >= lnk.x && mx <= lnk.x + lnk.w &&
            my >= lnk.y && my <= lnk.y + lnk.h) {
          overLink = true;
          break;
        }
      }
      canvas.style.cursor = overLink ? 'pointer' : '';
    } else if (wasHovered) {
      canvas.style.cursor = '';
    }
  }

  mousePressed() {
    if (!this._hovered) {
      this._popupHref = null;
      return;
    }
    const mx = this._mx(), my = this._my();
    for (const lnk of this._links) {
      if (mx >= lnk.x && mx <= lnk.x + lnk.w &&
          my >= lnk.y && my <= lnk.y + lnk.h) {
        if (this._handlers.click?.length) {
          this._popupHref = lnk.href;
          this._emit('click', lnk.href, this);
        } else if (this._isValidUrl(lnk.href)) {
          this._openLink(lnk.href);
        }
        return;
      }
    }

    this._popupHref = null;
    this._emit('click', null, this);
  }

  mouseWheel(e) {
    if (!this._hovered) return;
    const maxScroll = Math.max(0, this._contentH - (this.height - this.padding * 2));
    if (maxScroll <= 0) return;
    this._scrollY = constrain(this._scrollY + (e.deltaY ?? e.delta ?? 0) * 0.4, 0, maxScroll);
    return false;
  }
}

window.Markup = Markup;

// ─── ConsolePanel ─────────────────────────────────────────────────────────────
// Intercepts console.log/warn/error/info, window errors, and unhandled promise
// rejections, displaying them as a scrollable, color-coded log panel.
//
// opts: x, y, width, height, label, movable, resizable, minimizable,
//       maxMessages, timestamps, intercept[], theme

// Draws a small LED indicator on the left side of a title bar.
// brightness is 0–1; call with (millis() - _ledLastFlash) / fadeMs each frame.
function _drawTitleLED(x, y, titleH, brightness) {
  const cx = x + 11;
  const cy = y + titleH / 2;
  const r  = 3;
  push();
  noStroke();
  const b = Math.max(0, Math.min(1, brightness));
  // Body: dark green → bright green
  fill(Math.round(b * 20), Math.round(40 + b * 215), Math.round(b * 100));
  if (b > 0.05) {
    drawingContext.shadowBlur  = 7 * b;
    drawingContext.shadowColor = `rgba(0,255,120,${b * 0.9})`;
  }
  ellipse(cx, cy, r * 2, r * 2);
  drawingContext.shadowBlur = 0;
  // Specular highlight
  fill(255, 255, 255, b > 0.15 ? b * 110 : 30);
  ellipse(cx - 0.6, cy - 0.9, r * 0.9, r * 0.9);
  pop();
}

// ─── StatusPanel ──────────────────────────────────────────────────────────────
// Thin horizontal bar pinned to the bottom of the canvas showing live
// performance metrics. Use openStatusPanel() / closeStatusPanel() to manage it.
// Metrics: FPS, average deltaTime (red when lagging), ProControl count, JS heap.
//
// opts: height(24), width(canvas width), visible, theme

class StatusPanel extends ProControl {
  static inValues = false;
  static about = _pcAbout('Status bar', '▬', 'Displays',
    'A thin bar of frame rate, frame time, and how many controls are on the canvas.',
    'https://procontrols.org/docs/displaysHelp.html#statusPanel',
    { width: 400, height: 24 }, { tags: ['fps', 'status', 'bar'] });
  static events = {};
  static properties = {
    ...ProControl.properties,
    width:  { kind: 'number', label: 'Width',  def: null, help: 'Defaults to the canvas width.' },
    height: { kind: 'number', label: 'Height', def: 24 },
  };

  constructor(opts = {}) {
    const h = opts.height ?? 24;
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.height      = h;
    this.width       = opts.width ?? (typeof width !== 'undefined' ? width : 400);
    this._visible    = opts.visible !== false;
    this._autoBottom = opts.x === undefined && opts.y === undefined;

    this._dtHistory = [];
    this._dtMax     = 90;
    this._dtAvg     = 1000 / 60;
    this._fps       = 0;
    this._memory    = null;
    this._hasMemory = typeof performance !== 'undefined' && !!performance.memory;

    // Smoothed metrics using exponential moving average (α = 1/60)
    this._fpsSmoothed = 0;
    this._dtSmoothed = 1000 / 60;
    this._memorySmoothed = 0;
    this._ctrlCountSmoothed = 0;

    // Custom fields added by user
    this._customFields = {}; // { label: { value, smoothed } }
  }

  get visible()  { return this._visible; }
  set visible(v) { this._visible = !!v; }

  addField(label, initialValue = 0) {
    if (!this._customFields[label]) {
      this._customFields[label] = { value: initialValue, smoothed: initialValue };
    }
    return this;
  }

  setField(label, value) {
    if (this._customFields[label]) {
      this._customFields[label].value = value;
    }
    return this;
  }

  getField(label) {
    return this._customFields[label]?.smoothed ?? 0;
  }

  _resolveAutoPos() {
    const cvH = typeof height !== 'undefined' ? height : 400;
    const cvW = typeof width  !== 'undefined' ? width  : 400;
    this._x = 0;
    this._y = cvH - this.height;
    this.width = cvW;
  }

  _updateMetrics() {
    const α = 1 / 60; // EMA smoothing factor

    if (typeof deltaTime !== 'undefined' && deltaTime > 0) {
      this._dtHistory.push(deltaTime);
      if (this._dtHistory.length > this._dtMax) this._dtHistory.shift();
      const sum = this._dtHistory.reduce((a, b) => a + b, 0);
      this._dtAvg = sum / this._dtHistory.length;
    }
    this._dtSmoothed = this._dtAvg * α + this._dtSmoothed * (1 - α);

    if (typeof frameRate === 'function') {
      this._fps = frameRate();
      this._fpsSmoothed = this._fps * α + this._fpsSmoothed * (1 - α);
    }

    if (this._hasMemory) {
      this._memory = performance.memory.usedJSHeapSize / 1048576;
      this._memorySmoothed = this._memory * α + this._memorySmoothed * (1 - α);
    }

    // Count controls and smooth the count
    let ctrlCount = 0;
    const _countAll = (list) => {
      ctrlCount += list.length;
      for (const c of list) { if (c._children?.length) _countAll(c._children); }
    };
    _countAll(_proControlRegistry);
    this._ctrlCountSmoothed = ctrlCount * α + this._ctrlCountSmoothed * (1 - α);

    // Smooth custom fields
    for (const label in this._customFields) {
      const field = this._customFields[label];
      field.smoothed = field.value * α + field.smoothed * (1 - α);
    }
  }

  draw() {
    if (!this._visible) { this._markDrawn(); return; }
    this._markDrawn();
    if (this._autoBottom) this._resolveAutoPos();
    this._updateMetrics();

    const x = this._x, y = this._y, w = this.width, h = this.height;
    const gc = drawingContext;
    gc.save();

    // Gray background
    gc.fillStyle = '#b8bcc0';
    gc.fillRect(x, y, w, h);

    // Sunken bevel — top edge only, left/right/bottom are flat
    gc.lineWidth = 1;
    gc.strokeStyle = '#505356';
    gc.beginPath();
    gc.moveTo(x, y + 0.5); gc.lineTo(x + w, y + 0.5);
    gc.stroke();
    gc.strokeStyle = '#8a8d90';
    gc.beginPath();
    gc.moveTo(x, y + 2.5); gc.lineTo(x + w, y + 2.5);
    gc.stroke();

    // Metrics — dark text for contrast on gray
    const fs = 11;
    gc.textBaseline = 'middle';
    const textY = y + h / 2;
    const expectedDt = 1000 / 60;
    const dtWarn = this._dtSmoothed > expectedDt + 0.3;

    const metrics = [
      { label: 'FPS',      value: this._fpsSmoothed.toFixed(1) },
      { label: 'Δt',  value: this._dtSmoothed.toFixed(2) + ' ms', warn: dtWarn },
      { label: 'Controls', value: Math.round(this._ctrlCountSmoothed) },
    ];
    if (this._memory !== null) {
      metrics.push({ label: 'Heap', value: this._memorySmoothed.toFixed(1) + ' MB' });
    }
    // Add custom fields
    for (const label in this._customFields) {
      const field = this._customFields[label];
      metrics.push({ label, value: String(field.smoothed) });
    }

    let cx = x + 12;
    for (const m of metrics) {
      gc.textAlign = 'left';
      gc.fillStyle = '#505458';
      gc.font = `${fs}px 'Courier New', Courier, monospace`;
      gc.fillText(m.label + ' ', cx, textY);
      cx += gc.measureText(m.label + ' ').width;
      gc.fillStyle = m.warn ? '#cc1111' : '#111315';
      gc.font = `bold ${fs}px 'Courier New', Courier, monospace`;
      gc.fillText(m.value, cx, textY);
      cx += gc.measureText(m.value).width + 20;
    }

    gc.restore();
  }

  // Non-interactive
  mouseMoved()    {}
  mousePressed()  {}
  mouseDragged()  {}
  mouseReleased() {}
  mouseWheel()    {}
}

window.StatusPanel = StatusPanel;

// ── Global StatusPanel helpers ─────────────────────────────────────────────────

let _globalStatusPanel = null;

window.openStatusPanel = function(opts = {}) {
  if (!_globalStatusPanel) {
    _globalStatusPanel = new StatusPanel(opts);
  } else {
    _globalStatusPanel.visible = true;
  }
  return _globalStatusPanel;
};

window.closeStatusPanel = function() {
  if (_globalStatusPanel) _globalStatusPanel.visible = false;
};

// ─── ModalPanel ───────────────────────────────────────────────────────────────
// A modal dialog. show() opens it and returns the modal, which can be awaited:
// it resolves with a values object when Save is clicked, or null on Cancel.
// Usage (requires async function):
//   async function mousePressed() {
//     const result = await modal.show();
//     if (result) console.log(result);
//   }

class ModalPanel extends ProControl {
  static inValues = false;
  static about = _pcAbout('Modal', '▣', 'Panels',
    'A dialog you fill with controls, then open from code. It is not placed on an interface.',
    'https://procontrols.org/docs/panelsHelp.html#modalPanel',
    { width: 380, height: 240 }, { tags: ['dialog', 'modal'], place: false });
  static ports = { out: 'bundle' };
  static events = {
    button:  { label: 'When a button is clicked', args: ['index', 'label', 'control'], help: 'Fires with 0 for Save or 1 for Cancel, the button label, and the panel.' },
    submit:  { label: 'When saved', args: _PC_VALUE_ARGS, help: 'Fires when Save is clicked, with { name: value } for every control in the panel.' },
    change:  Panel.events.change,
    release: Panel.events.release,
    press:   Panel.events.press,
  };
  static properties = {
    label: ProControl.properties.label,
    name:  ProControl.properties.name,
    width: { kind: 'number', label: 'Width', def: 380 },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.label     = opts.label ?? '';
    this.width     = opts.width ?? 380;
    this._children = [];
    this._active   = false;
    this._resolve  = null;
    this._result   = Promise.resolve(null);
    this._titleH   = 28;
    this._padX     = 14;
    this._padY     = 10;
    this._btnH     = 34;
    this._gap      = 10;
    this._saveHov   = false;
    this._cancelHov = false;
    this._detach();  // not in registry — driven by _activeModal
  }

  get isOpen() { return this._active; }

  // visible means open: show() opens the modal, hide() closes it as Cancel would.
  get visible()  { return this._active; }
  set visible(v) { if (v) this.show(); else this.hide(); }

  add(control) {
    if (!(control instanceof ProControl)) return control;
    if (control._parentPanel && control._parentPanel !== this) control._parentPanel._removeChild(control);
    control._detach();
    control._parentPanel = this;
    this._children.push(control);
    _pcLinkName(this, control);
    return control;
  }

  remove(child) {
    if (child === undefined) return this.destroy();
    this._removeChild(child);
    return child;
  }

  _removeChild(child) {
    const i = this._children.indexOf(child);
    if (i === -1) return;
    this._children.splice(i, 1);
    _pcUnlinkName(this, child);
    child._parentPanel = null;
  }

  get values()  { return this._collectValues(); }
  set values(v) { _pcSetValues(this, v); }
  get value()   { return this._collectValues(); }
  set value(v)  { if (v && typeof v === 'object') _pcSetValues(this, v); }

  // Open the modal and return it. The modal can be awaited: await modal.show()
  // gives { name: value } when Save is clicked, or null on Cancel.
  show(opts = {}) {
    if (this._active) return this;
    if (opts.label  !== undefined) this.label  = opts.label;
    if (opts.width  !== undefined) this.width  = opts.width;
    if (opts.x      !== undefined) { this.x = opts.x; }
    if (opts.y      !== undefined) { this.y = opts.y; }
    this._active = true;
    _activeModal = this;
    this._placeChildren();
    this._result = new Promise(resolve => { this._resolve = resolve; });
    return this;
  }

  hide() {
    if (this._active) this._close(null);
    return this;
  }

  then(onSaved, onFailed) { return this._result.then(onSaved, onFailed); }
  catch(onFailed)         { return this._result.catch(onFailed); }
  finally(onDone)         { return this._result.finally(onDone); }

  _close(values) {
    this._active = false;
    _activeModal = null;
    const res = this._resolve;
    this._resolve = null;
    if (res) res(values);
  }

  destroy() {
    this.hide();
    for (const c of [...this._children]) { c._parentPanel = null; c.destroy(); }
    this._children = [];
    super.destroy();
  }

  _totalContentH() {
    let h = 0;
    for (const c of this._children) {
      h += (c.height ?? 40) + this._gap;
    }
    return h;
  }

  _totalH() {
    return this._titleH + this._padY + this._totalContentH() + this._padY + this._btnH + this._padY;
  }

  _panelRect() {
    const cvW = typeof width  !== 'undefined' ? width  : 400;
    const cvH = typeof height !== 'undefined' ? height : 400;
    const w = this.width;
    const h = this._totalH();
    const x = Math.round((cvW - w) / 2);
    const y = Math.round((cvH - h) / 2);
    return { x, y, w, h };
  }

  _placeChildren() {
    const { x, y, w } = this._panelRect();
    const innerW = w - this._padX * 2;
    let cy = y + this._titleH + this._padY;
    for (const c of this._children) {
      c.x = x + this._padX;   // setter clears _autoPlacePending
      c.y = cy;
      if (c.width !== undefined) c.width = innerW;
      cy += (c.height ?? 40) + this._gap;
    }
  }

  _btnRects() {
    const { x, y, w, h } = this._panelRect();
    const btnW  = Math.round((w - this._padX * 2 - this._gap) / 2);
    const btnY  = y + h - this._btnH - this._padY;
    const saveX   = x + this._padX;
    const cancelX = saveX + btnW + this._gap;
    return {
      save:   { x: saveX,   y: btnY, w: btnW, h: this._btnH },
      cancel: { x: cancelX, y: btnY, w: btnW, h: this._btnH },
    };
  }

  _inRect(mx, my, r) {
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }

  _collectValues() {
    const result = {};
    for (const c of this._children) {
      if (!_pcHasValue(c)) continue;
      const v = c.value;
      if (v !== undefined) result[c.name] = v;
    }
    return result;
  }

  draw() {
    if (!this._active) return;
    const gc  = drawingContext;
    const cvW = typeof width  !== 'undefined' ? width  : 400;
    const cvH = typeof height !== 'undefined' ? height : 400;

    // Semi-transparent backdrop
    gc.save();
    gc.fillStyle = 'rgba(0,0,0,0.45)';
    gc.fillRect(0, 0, cvW, cvH);

    const { x, y, w, h } = this._panelRect();

    // Drop shadow
    gc.shadowColor   = 'rgba(0,0,0,0.4)';
    gc.shadowBlur    = 18;
    gc.shadowOffsetY = 6;

    // Panel background
    gc.fillStyle = '#e8eaec';
    gc.beginPath();
    gc.roundRect(x, y, w, h, 6);
    gc.fill();
    gc.shadowColor = 'transparent';
    gc.shadowBlur  = 0;
    gc.shadowOffsetY = 0;

    // Title bar
    gc.fillStyle = '#505356';
    gc.beginPath();
    gc.roundRect(x, y, w, this._titleH, [6, 6, 0, 0]);
    gc.fill();
    gc.fillStyle = '#ffffff';
    gc.font = 'bold 13px "Helvetica Neue", sans-serif';
    gc.textAlign    = 'center';
    gc.textBaseline = 'middle';
    gc.fillText(this.label, x + w / 2, y + this._titleH / 2);

    // Border
    gc.strokeStyle = '#9ea3a8';
    gc.lineWidth   = 1;
    gc.beginPath();
    gc.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 6);
    gc.stroke();

    gc.restore();

    // Draw child controls
    for (const c of this._children) c.draw();

    // Save / Cancel buttons
    const btns = this._btnRects();
    this._drawBtn(btns.save,   'Save',   this._saveHov,   '#3d8b3d', '#2e6b2e');
    this._drawBtn(btns.cancel, 'Cancel', this._cancelHov, '#7a7d82', '#5a5d62');
  }

  _drawBtn(r, label, hovered, fill, fillHov) {
    const gc = drawingContext;
    gc.save();
    gc.fillStyle = hovered ? fillHov : fill;
    gc.beginPath();
    gc.roundRect(r.x, r.y, r.w, r.h, 4);
    gc.fill();
    gc.fillStyle    = '#ffffff';
    gc.font         = 'bold 13px "Helvetica Neue", sans-serif';
    gc.textAlign    = 'center';
    gc.textBaseline = 'middle';
    gc.fillText(label, r.x + r.w / 2, r.y + r.h / 2);
    gc.restore();
  }

  mouseMoved() {
    if (!this._active) return;
    const mx = typeof mouseX !== 'undefined' ? mouseX : 0;
    const my = typeof mouseY !== 'undefined' ? mouseY : 0;
    const btns = this._btnRects();
    this._saveHov   = this._inRect(mx, my, btns.save);
    this._cancelHov = this._inRect(mx, my, btns.cancel);
    for (const c of this._children) c.mouseMoved();
  }

  mousePressed() {
    if (!this._active) return;
    for (const c of this._children) c.mousePressed();
  }

  mouseReleased() {
    if (!this._active) return;
    const mx = typeof mouseX !== 'undefined' ? mouseX : 0;
    const my = typeof mouseY !== 'undefined' ? mouseY : 0;
    const btns = this._btnRects();
    if (this._inRect(mx, my, btns.save)) {
      const values = this._collectValues();
      this._emit('button', 0, 'Save', this);
      this._emit('submit', values, this);
      this._close(values);
      return;
    }
    if (this._inRect(mx, my, btns.cancel)) {
      this._emit('button', 1, 'Cancel', this);
      this._close(null);
      return;
    }
    for (const c of this._children) c.mouseReleased();
  }

  mouseWheel(e) {
    if (!this._active) return;
    for (const c of this._children) c.mouseWheel(e);
  }
}

window.ModalPanel = ModalPanel;

// ─── ConsolePanel ─────────────────────────────────────────────────────────────

class ConsolePanel extends ProControl {
  static inValues = false;
  static about = _pcAbout('Console', '>', 'Displays',
    'A panel that copies console messages. It can also catch errors from the page.',
    'https://procontrols.org/docs/displaysHelp.html#consolePanel',
    { width: 400, height: 90 }, { tags: ['log', 'console', 'errors'] });
  static events = {};
  static properties = {
    ...ProControl.properties,
    label:       { ...ProControl.properties.label, def: 'Console' },
    width:       { kind: 'number', label: 'Width',  def: null, help: 'Defaults to the canvas width.' },
    height:      { kind: 'number', label: 'Height', def: 90 },
    ..._PC_P_WINDOW,
    resizable:   { ..._PC_P_WINDOW.resizable, def: true },
    maxMessages: { kind: 'number', label: 'Max messages', def: 100, min: 1, max: 5000, step: 1, help: 'Older lines are dropped after this many.' },
    timestamps:  { kind: 'bool',   label: 'Timestamps',   def: true, help: 'Show the time on each line.' },
    intercept:   { kind: 'text',   label: 'Console methods', def: ['log', 'warn', 'error', 'info'], list: true,
      help: 'Which console methods to copy into the panel.' },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.width       = opts.width       ?? (typeof width !== 'undefined' ? width : 400);
    this.height      = opts.height      ?? 90;
    this.label       = opts.label       ?? 'Console';
    this._autoBottom = opts.x === undefined && opts.y === undefined;
    this._visible    = opts.visible     !== false;
    this.movable     = opts.movable     !== false;
    this.resizable   = opts.resizable   !== false;
    this.minimizable = opts.minimizable !== false;
    this._minimized  = opts.minimized   ?? false;
    this._maxMsgs    = opts.maxMessages ?? 100;
    this._showTime   = opts.timestamps  !== false;

    this._msgs          = [];   // { type, text, time, count, lines, lineCount }
    this._scrollY       = 0;
    this._contentH      = 0;
    this._layoutDirty   = true;
    this._lastWidth     = this.width;
    this._pendingBottom = false;
    this._ledLastFlash  = -Infinity;

    this._rowH   = 13;
    this._padX   = 6;
    this._padY   = 4;
    this._sbW    = 6;
    this._gripSz = 12;
    this._btnSz  = 10;

    this._paused        = false;
    this._displayMsgs   = null;    // frozen snapshot shown when paused; null = live
    this._clrHov        = false;
    this._pauseHov      = false;
    this._dragSB        = false;
    this._dragSBRef     = null;
    this._draggingPanel = false;
    this._dragPanelOff  = null;
    this._resizing      = false;
    this._gripHovered   = false;
    this._initX         = this.x;      // store initial position for double-click reset
    this._initY         = this.y;
    this._initW         = this.width;
    this._initH         = this.height;

    // Intercept console methods
    this._originals = {};
    const methods = opts.intercept ?? ['log', 'warn', 'error', 'info'];
    for (const m of methods) {
      this._originals[m] = console[m].bind(console);
      console[m] = (...args) => { this._originals[m](...args); this._addMsg(m, args); };
    }

    // Catch uncaught errors and unhandled rejections
    this._onErr = e => this._addMsg('error', [`${e.message}  (${e.filename}:${e.lineno})`]);
    this._onRej = e => this._addMsg('error', [`Unhandled rejection: ${e.reason}`]);
    window.addEventListener('error', this._onErr);
    window.addEventListener('unhandledrejection', this._onRej);
  }

  _cloneOpts() {
    return {
      x:            this._x,
      y:            this._y,
      label:        this.label,
      theme:        Object.assign({}, this.theme),
      width:        this.width,
      height:       this.height,
      visible:      this._visible,
      minimized:    this._minimized,
      minimizable:  this.minimizable,
      movable:      this.movable,
      resizable:    this.resizable,
      maxMessages:  this._maxMsgs,
      timestamps:   this._showTime,
      intercept:    Object.keys(this._originals),
    };
  }

  // ── Public API ────────────────────────────────────────────────────────────

  clear() {
    this._msgs         = [];
    this._displayMsgs  = null;
    this._paused       = false;
    this._scrollY      = 0;
    this._contentH     = 0;
    this._layoutDirty  = true;
  }

  get visible()    { return this._visible; }
  set visible(v)   { this._visible = !!v; }
  get minimized()  { return this._minimized; }
  set minimized(v) { this._minimized = !!v; }

  get messages() { return [...this._msgs]; }

  destroy() {
    super.destroy();
    for (const [m, fn] of Object.entries(this._originals)) console[m] = fn;
    window.removeEventListener('error', this._onErr);
    window.removeEventListener('unhandledrejection', this._onRej);
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  _addMsg(type, args) {
    const text = args.map(a => {
      if (a === null)      return 'null';
      if (a === undefined) return 'undefined';
      if (a instanceof Error) return a.stack ?? String(a);
      if (typeof a === 'object') { try { return JSON.stringify(a); } catch { return String(a); } }
      return String(a);
    }).join(' ');

    const d    = new Date();
    const time = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;

    // Collapse consecutive identical messages — update count and timestamp
    const last = this._msgs.length > 0 ? this._msgs[this._msgs.length - 1] : null;
    if (last && last.text === text && last.type === type) {
      last.count++;
      last.time  = time;
      last.lines = null;   // invalidate so prefix re-renders with new count/time
      if (!this._paused) {
        this._layoutDirty   = true;
        this._pendingBottom = true;
      } else {
        // _displayMsgs is a shallow copy — if the last display entry is this same
        // object, the count is still visible so re-layout to show the new count.
        const dispLast = this._displayMsgs?.[this._displayMsgs.length - 1];
        if (dispLast === last) this._layoutDirty = true;
      }
      this._ledLastFlash = millis();
      return;
    }

    this._msgs.push({ type, text, time, count: 1, lines: null, lineCount: 1 });
    if (this._msgs.length > this._maxMsgs) this._msgs.shift();
    if (!this._paused) {
      this._layoutDirty   = true;
      this._pendingBottom = true;
    }
    this._ledLastFlash  = millis();
  }

  // ── Geometry ──────────────────────────────────────────────────────────────

  get _titleH()  { return 20; }
  _drawnH()      { return this._minimized ? this._titleH : this.height; }
  _bodyH()       { return this.height - this._titleH; }
  _needsScroll() { return this._contentH > this._bodyH(); }
  _maxScrollY()  { return Math.max(0, this._contentH - this._bodyH()); }

  _inBounds(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this._drawnH();
  }

  // Minimize toggle button — right side of title bar
  _btnRect() {
    const bx = this.x + this.width - this._btnSz - 5;
    const by = this.y + (this._titleH - this._btnSz) / 2;
    return { bx, by, bsz: this._btnSz };
  }

  _hitBtn(mx, my) {
    if (!this.minimizable) return false;
    const { bx, by, bsz } = this._btnRect();
    return mx >= bx && mx <= bx + bsz && my >= by && my <= by + bsz;
  }

  // CLR button — left of the minimize toggle button
  _clrBtnRect() {
    const bw = 24, bh = 14;
    const rightX = this.minimizable
      ? this.x + this.width - this._btnSz - 5 - 4 - bw
      : this.x + this.width - bw - 5;
    return { x: rightX, y: this.y + (this._titleH - bh) / 2, w: bw, h: bh };
  }

  _inClrBtn(mx, my) {
    const r = this._clrBtnRect();
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }

  // Pause/go button — left of CLR button
  _pauseBtnRect() {
    const clrR = this._clrBtnRect();
    const bw = 22, bh = 14;
    return { x: clrR.x - 4 - bw, y: clrR.y, w: bw, h: bh };
  }

  _inPauseBtn(mx, my) {
    const r = this._pauseBtnRect();
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }

  _inResizeHandle(mx, my) {
    if (!this.resizable || this._minimized) return false;
    return mx >= this.x + this.width  - this._gripSz && mx <= this.x + this.width &&
           my >= this.y + this.height - this._gripSz && my <= this.y + this.height;
  }

  // ── Layout ────────────────────────────────────────────────────────────────

  _buildLayout() {
    this._layoutDirty = false;
    const msgs    = this._displayMsgs ?? this._msgs;
    const sbExtra = this._needsScroll() ? this._sbW : 0;
    const availW  = this.width - this._padX * 2 - sbExtra;
    textSize(9);
    if (this.theme.font) textFont(this.theme.font);

    if (this._lastWidth !== this.width) {
      for (const m of msgs) m.lines = null;
      this._lastWidth = this.width;
    }

    let h = this._padY;
    for (const m of msgs) {
      if (!m.lines) {
        const countSuffix = m.count > 1 ? ` ×${m.count}` : '';
        const prefix = this._showTime ? `[${m.time}${countSuffix}] ` : (m.count > 1 ? `×${m.count} ` : '');
        m.lines     = _dialogWrapText(prefix + m.text, availW);
        m.lineCount = m.lines.length || 1;
      }
      h += m.lineCount * this._rowH;
    }
    this._contentH = h + this._padY;

    // Re-run if scrollbar appearance changed (affects available width)
    const needsNow = this._contentH > this._bodyH();
    if (needsNow !== this._hadScroll) {
      this._hadScroll = needsNow;
      for (const m of this._msgs) m.lines = null;
      this._buildLayout();
      return;
    }

    if (this._pendingBottom) {
      this._pendingBottom = false;
      this._scrollY = this._maxScrollY();
    }
  }

  _typeCol(type) {
    switch (type) {
      case 'error': return '#dd3333';
      case 'warn':  return '#cc8800';
      case 'info':  return this.theme.capIndicator;
      default:      return this.theme.label;
    }
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  _resolveAutoBottom() {
    const cvH     = typeof height !== 'undefined' ? height : 400;
    const cvW     = typeof width  !== 'undefined' ? width  : 400;
    const statusH = _globalStatusPanel?._visible ? _globalStatusPanel.height : 0;
    this._x   = 0;
    this._y   = cvH - this.height - statusH;
    this.width = cvW;
    this._initX = this._x;
    this._initY = this._y;
  }

  draw() {
    if (!this._visible) { this._markDrawn(); return; }
    this._markDrawn();
    if (this._autoBottom) this._resolveAutoBottom();
    const { x, y, width, theme } = this;
    const drawnH   = this._drawnH();
    const contentY = y + this._titleH;

    push();
    fill(theme.panel);
    stroke(theme.panelStroke);
    strokeWeight(1);
    rect(x, y, width, drawnH, 4);
    pop();

    _drawBevelTitleBar(theme, x, y, width, this._titleH, this._minimized, this.label);
    _drawTitleLED(x, y, this._titleH, 1 - (millis() - this._ledLastFlash) / 400);
    this._drawClrBtn();
    this._drawPauseBtn();
    if (this.minimizable) this._drawToggleBtn();

    if (this._minimized) return;

    push();
    textSize(9);
    if (this.theme.font) textFont(this.theme.font);
    if (this._layoutDirty) this._buildLayout();

    const bodyH = this._bodyH();
    const gc    = drawingContext;
    gc.save();
    gc.beginPath();
    gc.rect(x + 1, contentY + 1, width - 2, bodyH - 2);
    gc.clip();

    textAlign(LEFT, TOP);
    noStroke();
    let curY = contentY + this._padY - this._scrollY;
    const renderMsgs = this._displayMsgs ?? this._msgs;
    for (const m of renderMsgs) {
      if (!m.lines) continue;
      fill(this._typeCol(m.type));
      for (const line of m.lines) {
        if (curY + this._rowH > contentY && curY < contentY + bodyH) {
          text(line, x + this._padX, curY);
        }
        curY += this._rowH;
      }
    }
    gc.restore();
    pop();

    if (this._needsScroll()) this._drawScrollBar(contentY, bodyH);
    if (this.resizable) this._drawResizeGrip();
  }

  _drawToggleBtn() {
    const { bx, by, bsz } = this._btnRect();
    const hovered = mouseX >= bx && mouseX <= bx + bsz && mouseY >= by && mouseY <= by + bsz;
    const { theme } = this;
    push();
    noStroke();
    fill(hovered
      ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.5)
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.6));
    rect(bx, by, bsz, bsz, 2);
    stroke(theme.label);
    strokeWeight(1.5);
    noFill();
    const cx = bx + bsz / 2, cy = by + bsz / 2, arm = bsz * 0.28;
    line(cx - arm, cy, cx + arm, cy);
    if (this._minimized) line(cx, cy - arm, cx, cy + arm);
    pop();
  }

  _drawClrBtn() {
    const r = this._clrBtnRect();
    const { theme } = this;
    push();
    noStroke();
    fill(this._clrHov
      ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.5)
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.7));
    rect(r.x, r.y, r.w, r.h, 2);
    fill(theme.label);
    textSize(8);
    textAlign(CENTER, CENTER);
    if (this.theme.font) textFont(this.theme.font);
    text('CLR', r.x + r.w / 2, r.y + r.h / 2);
    pop();
  }

  _drawPauseBtn() {
    const r = this._pauseBtnRect();
    const { theme } = this;
    push();
    noStroke();
    fill(this._pauseHov
      ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.5)
      : this._paused
        ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.3)
        : lerpColor(color(theme.panel), color(theme.panelStroke), 0.7));
    rect(r.x, r.y, r.w, r.h, 2);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (this._paused) {
      // Play triangle
      fill(theme.capHighlight);
      noStroke();
      triangle(cx - 3.5, cy - 4.5, cx - 3.5, cy + 4.5, cx + 4.5, cy);
    } else {
      // Pause: two vertical bars
      fill(theme.label);
      noStroke();
      rect(cx - 4.5, cy - 3.5, 3, 7);
      rect(cx + 1.5, cy - 3.5, 3, 7);
    }
    pop();
  }

  _drawScrollBar(contentY, bodyH) {
    const { x, width, theme } = this;
    const sbX  = x + width - this._sbW;
    const tH   = Math.max(16, (bodyH / this._contentH) * bodyH);
    const maxS = this._maxScrollY();
    const ty   = contentY + (maxS > 0 ? (this._scrollY / maxS) * (bodyH - tH) : 0);
    push();
    noStroke();
    fill(lerpColor(color(theme.panel), color(theme.track), 0.4));
    rect(sbX, contentY, this._sbW, bodyH, 2);
    fill(lerpColor(color(theme.capBody), color(theme.capHighlight), 0.3));
    rect(sbX + 1, ty, this._sbW - 2, tH, 2);
    pop();
  }

  _drawResizeGrip() {
    const { x, y, width, height, theme } = this;
    const hov = this._inResizeHandle(mouseX, mouseY) || this._resizing;
    const col = hov
      ? theme.capHighlight
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.9);
    push();
    noStroke();
    fill(col);
    const cx = x + width, cy = y + height;
    const d = 1.8, sp = 4;
    ellipse(cx - 3,      cy - 3,      d, d);
    ellipse(cx - 3 - sp, cy - 3,      d, d);
    ellipse(cx - 3,      cy - 3 - sp, d, d);
    ellipse(cx - 3-sp*2, cy - 3,      d, d);
    ellipse(cx - 3 - sp, cy - 3 - sp, d, d);
    ellipse(cx - 3,      cy - 3-sp*2, d, d);
    pop();
  }

  // ── Events ────────────────────────────────────────────────────────────────

  mouseMoved() {
    if (!this._visible) return;

    if (this._resizing) {
      this.width  = Math.max(100, mouseX - this.x);
      this.height = Math.max(60,  mouseY - this.y);
      this._layoutDirty = true;
      const cv = document.querySelector('canvas');
      if (cv) cv.style.cursor = 'nwse-resize';
      return;
    }

    if (this._draggingPanel) {
      this._autoBottom = false;
      this.x = mouseX - this._dragPanelOff.dx;
      this.y = mouseY - this._dragPanelOff.dy;
      return;
    }

    if (this._dragSB) {
      const bodyH = this._bodyH();
      const tH    = Math.max(16, (bodyH / this._contentH) * bodyH);
      const range = bodyH - tH;
      if (range > 0) {
        const dy = mouseY - this._dragSBRef.my;
        this._scrollY = constrain(this._dragSBRef.scrollY + dy * (this._maxScrollY() / range), 0, this._maxScrollY());
      }
      return;
    }

    this._clrHov   = this._inClrBtn(mouseX, mouseY);
    this._pauseHov = this._inPauseBtn(mouseX, mouseY);

    if (this.resizable && !this._minimized) {
      const was = this._gripHovered;
      this._gripHovered = this._inResizeHandle(mouseX, mouseY);
      if (this._gripHovered !== was) {
        const cv = document.querySelector('canvas');
        if (cv) cv.style.cursor = this._gripHovered ? 'nwse-resize' : '';
      }
    }
  }

  mousePressed() {
    if (!this._inBounds(mouseX, mouseY)) return;

    // Title bar interactions — double-click to reset, or drag/minimize
    if (mouseY < this.y + this._titleH) {
      // Double-click on title bar resets to initial position, size, and minimized state
      if (this._isDoubleClick() && (this.movable || this.resizable || this.minimizable)) {
        this.x = this._initX;
        this.y = this._initY;
        this.width = this._initW;
        this.height = this._initH;
        this._minimized = this._initMinimized;
        return;
      }

      // Clear button
      if (this._inClrBtn(mouseX, mouseY)) { this.clear(); return; }

      // Pause / go button
      if (this._inPauseBtn(mouseX, mouseY)) {
        this._paused = !this._paused;
        if (this._paused) {
          this._displayMsgs = [...this._msgs];
          this._layoutDirty = true;
        } else {
          this._displayMsgs  = null;
          this._layoutDirty  = true;
          this._pendingBottom = true;
        }
        return;
      }

      // Minimize toggle
      if (this._hitBtn(mouseX, mouseY)) {
        this._minimized = !this._minimized;
        return;
      }

      // Title bar drag
      if (this.movable && this._isTopWindowAt(mouseX, mouseY)) {
        this._draggingPanel = true;
        this._dragPanelOff  = { dx: mouseX - this.x, dy: mouseY - this.y };
        return;
      }
    }

    if (this._minimized) return;

    if (this._inResizeHandle(mouseX, mouseY)) { this._resizing = true; return; }

    if (this._needsScroll() && mouseX >= this.x + this.width - this._sbW) {
      this._dragSB    = true;
      this._dragSBRef = { my: mouseY, scrollY: this._scrollY };
    }
  }

  mouseReleased() {
    if (this._resizing) {
      this._resizing = this._gripHovered = false;
      const cv = document.querySelector('canvas');
      if (cv) cv.style.cursor = '';
    }
    this._draggingPanel = false;
    this._dragPanelOff  = null;
    this._dragSB        = false;
    this._dragSBRef     = null;
  }

  mouseWheel(e) {
    if (this._minimized || !this._inBounds(mouseX, mouseY)) return;
    const dy = e.deltaY ?? e.delta ?? 0;
    this._scrollY = constrain(this._scrollY + dy * 0.4, 0, this._maxScrollY());
    return false;
  }
}

window.ConsolePanel = ConsolePanel;

// ── Global ConsolePanel helpers ───────────────────────────────────────────────
// openConsolePanel(opts) — creates the panel on first call (accepting any
// ConsolePanel constructor options), then shows it on every subsequent call.
// closeConsolePanel()    — hides the panel without destroying it or its data.
// The panel object itself is accessible via the returned reference if needed.

let _globalConsolePanel = null;

window.openConsolePanel = function(opts = {}) {
  if (!_globalConsolePanel) {
    _globalConsolePanel = new ConsolePanel(opts);
  } else {
    _globalConsolePanel.visible = true;
  }
  return _globalConsolePanel;
};

window.closeConsolePanel = function() {
  if (_globalConsolePanel) _globalConsolePanel.visible = false;
};

// ─── TimeGraphPanel ───────────────────────────────────────────────────────────
// Scrolling time-series line graph. Push a number for a single variable, or
// an object {key:value, ...} to graph multiple named variables simultaneously.
// To supply a custom timestamp (in seconds), include a 'time' field:
//   push({ time: 5.2, value: 42 })          — single-variable at t=5.2s
//   push({ time: 5.2, key1: 42, key2: 99 }) — multi-variable at t=5.2s
//
// opts: x, y, width, height, label, movable, resizable, minimizable,
//       maxSamples, min, max, lineWidth, grid, legend, theme

function _fmtNum(v) {
  const a = Math.abs(v);
  if (a === 0)      return '0';
  if (a >= 10000)   return (v / 1000).toFixed(0) + 'k';
  if (a >= 1000)    return (v / 1000).toFixed(1) + 'k';
  if (a >= 100)     return v.toFixed(0);
  if (a >= 10)      return v.toFixed(1);
  if (a >= 1)       return v.toFixed(2);
  if (a >= 0.01)    return v.toFixed(3);
  return v.toPrecision(2);
}

function _fmtTime(s) {
  if (s < 60) return (s < 10 ? s.toFixed(1) : s.toFixed(0)) + 's';
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return m + ':' + String(sec).padStart(2, '0');
}

class TimeGraphPanel extends ProControl {
  static inValues = false;
  static about = _pcAbout('Time graph', '↗', 'Displays',
    'A scrolling chart. Push numbers, or { name: number }, and it draws one line per name.',
    'https://procontrols.org/docs/displaysHelp.html#timeGraphPanel',
    { width: 360, height: 200 }, { tags: ['graph', 'plot', 'chart'] });
  static events = {};
  static properties = {
    ...ProControl.properties,
    label:       { ...ProControl.properties.label, def: 'Time Graph' },
    ..._PC_P_SIZE(360, 200),
    ..._PC_P_WINDOW,
    resizable:   { ..._PC_P_WINDOW.resizable, def: true },
    min:         { kind: 'number', label: 'Y min', def: null, help: 'Leave empty to fit the data.' },
    max:         { kind: 'number', label: 'Y max', def: null, help: 'Leave empty to fit the data.' },
    maxSamples:  { kind: 'number', label: 'Samples kept', def: 200 },
    autoAdjustY: { kind: 'bool',   label: 'Auto-adjust Y', def: true },
    lineWidth:   { kind: 'number', label: 'Line width', def: 1.5 },
    grid:        { kind: 'bool',   label: 'Grid',   def: true },
    legend:      { kind: 'bool',   label: 'Legend', def: true },
    axisLabels:  { kind: 'bool',   label: 'Axis labels', def: true },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0 }, opts));
    this.width       = opts.width       ?? 360;
    this.height      = opts.height      ?? 200;
    this.label       = opts.label       ?? 'Time Graph';
    this._visible    = opts.visible     !== false;
    this.movable     = opts.movable     !== false;
    this.resizable   = opts.resizable   !== false;
    this.minimizable = opts.minimizable !== false;
    this._minimized  = opts.minimized   ?? false;

    this._maxSamples  = opts.maxSamples  ?? 200;
    this._yMin        = opts.min !== undefined ? opts.min : null;
    this._yMax        = opts.max !== undefined ? opts.max : null;
    this._autoAdjustY = opts.autoAdjustY !== false;
    this._lineWidth   = opts.lineWidth  ?? 1.5;
    this._showGrid    = opts.grid       !== false;
    this._showLegend  = opts.legend     !== false;
    this._axisLabels  = opts.axisLabels !== false;

    this._data     = [];
    this._keys     = [];
    this._isObj    = false;
    this._colorMap = {};

    this._palette = [
      '#00ccff', '#ff6644', '#44ee88', '#ffcc00',
      '#ff44cc', '#88aaff', '#ff8844', '#00ffcc',
    ];

    this._btnSz  = 10;
    this._gripSz = 12;

    this._resizing      = false;
    this._gripHovered   = false;
    this._draggingPanel = false;
    this._dragPanelOff  = null;

    this._startTime   = null;
    this._times       = [];
    this._hoverFrac   = null;
    this._hoverMouseX = null;
    this._ledLastFlash = -Infinity;
  }

  _cloneOpts() {
    return {
      x:            this._x,
      y:            this._y,
      label:        this.label,
      theme:        Object.assign({}, this.theme),
      width:        this.width,
      height:       this.height,
      visible:      this._visible,
      minimized:    this._minimized,
      minimizable:  this.minimizable,
      movable:      this.movable,
      resizable:    this.resizable,
      maxSamples:   this._maxSamples,
      min:          this._yMin,
      max:          this._yMax,
      autoAdjustY:  this._autoAdjustY,
      lineWidth:    this._lineWidth,
      grid:         this._showGrid,
      legend:       this._showLegend,
      axisLabels:   this._axisLabels,
    };
  }

  // ── Public API ────────────────────────────────────────────────────────────

  push(value) {
    let ts, payload;

    if (typeof value === 'object' && value !== null && 'time' in value) {
      ts = value.time;
      const { time, ...rest } = value;
      const restKeys = Object.keys(rest);
      // {time, value} with a numeric value → scalar mode (no legend label)
      payload = (restKeys.length === 1 && restKeys[0] === 'value' && typeof rest.value === 'number')
        ? rest.value
        : rest;
    } else {
      if (this._startTime === null) this._startTime = Date.now();
      ts = (Date.now() - this._startTime) / 1000;
      payload = value;
    }

    if (typeof payload === 'object' && payload !== null) {
      if (!this._isObj) { this._data = []; this._keys = []; this._colorMap = {}; }
      this._isObj = true;
      for (const k of Object.keys(payload)) {
        if (!this._colorMap[k]) {
          this._colorMap[k] = this._palette[this._keys.length % this._palette.length];
          this._keys.push(k);
        }
      }
    } else {
      if (this._isObj) { this._data = []; this._keys = []; this._colorMap = {}; }
      this._isObj = false;
      if (!this._colorMap['value']) {
        this._colorMap['value'] = this._palette[0];
        this._keys = ['value'];
      }
    }

    this._data.push(payload);
    this._times.push(ts);
    if (this._data.length  > this._maxSamples) this._data.shift();
    if (this._times.length > this._maxSamples) this._times.shift();
    this._ledLastFlash = millis();
  }

  clear() {
    this._data = []; this._keys = []; this._colorMap = {}; this._isObj = false;
    this._times = []; this._startTime = null; this._hoverFrac = null; this._hoverMouseX = null;
  }

  get visible()       { return this._visible; }
  set visible(v)      { this._visible = !!v; }
  get minimized()     { return this._minimized; }
  set minimized(v)    { this._minimized = !!v; }
  get autoAdjustY()   { return this._autoAdjustY; }
  set autoAdjustY(v)  { this._autoAdjustY = !!v; }
  get data()          { return [...this._data]; }

  // ── Geometry ──────────────────────────────────────────────────────────────

  get _titleH() { return 20; }
  _drawnH()     { return this._minimized ? this._titleH : this.height; }

  _inBounds(mx, my) {
    return mx >= this.x && mx <= this.x + this.width &&
           my >= this.y && my <= this.y + this._drawnH();
  }

  _btnRect() {
    const bx = this.x + this.width - this._btnSz - 5;
    const by = this.y + (this._titleH - this._btnSz) / 2;
    return { bx, by, bsz: this._btnSz };
  }

  _hitBtn(mx, my) {
    if (!this.minimizable) return false;
    const { bx, by, bsz } = this._btnRect();
    return mx >= bx && mx <= bx + bsz && my >= by && my <= by + bsz;
  }

  _inResizeHandle(mx, my) {
    if (!this.resizable || this._minimized) return false;
    return mx >= this.x + this.width  - this._gripSz && mx <= this.x + this.width &&
           my >= this.y + this.height - this._gripSz && my <= this.y + this.height;
  }

  // Plot area: left margin for Y labels, bottom margin for X time labels
  _plotRect() {
    const labW = this._axisLabels ? 32 : 4, xLabH = 14;
    return {
      px: this.x + labW,
      py: this.y + this._titleH + 4,
      pw: this.width  - labW - 5,
      ph: this.height - this._titleH - 6 - xLabH,
    };
  }

  // Returns { perKey: bool, ranges: {key: {lo,hi}} }
  // perKey=true when autoAdjustY is on and multiple variables are present —
  // each variable is normalised independently so all fit the plot height.
  _computeRanges() {
    const keyRange = key => {
      let lo = Infinity, hi = -Infinity;
      for (const d of this._data) {
        const v = this._isObj ? d[key] : d;
        if (typeof v === 'number') { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      }
      if (!isFinite(lo)) { lo = 0; hi = 1; }
      if (lo === hi)      { lo -= 0.5; hi += 0.5; }
      return { lo, hi };
    };

    if (!this._autoAdjustY) {
      const r = { lo: this._yMin ?? 0, hi: this._yMax ?? 1 };
      const ranges = {};
      for (const k of this._keys) ranges[k] = r;
      return { perKey: false, ranges };
    }

    if (this._isObj && this._keys.length > 1) {
      const ranges = {};
      for (const k of this._keys) ranges[k] = keyRange(k);
      return { perKey: true, ranges };
    }

    // Single variable — shared range
    const key = this._isObj ? this._keys[0] : 'value';
    const r = this._keys.length ? keyRange(key) : { lo: 0, hi: 1 };
    const ranges = {};
    for (const k of this._keys) ranges[k] = r;
    return { perKey: false, ranges };
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  draw() {
    if (!this._visible) { this._markDrawn(); return; }
    this._markDrawn();
    const { x, y, width, theme } = this;

    push();
    fill(theme.panel); stroke(theme.panelStroke); strokeWeight(1);
    rect(x, y, width, this._drawnH(), 4);
    pop();

    _drawBevelTitleBar(theme, x, y, width, this._titleH, this._minimized, this.label);
    _drawTitleLED(x, y, this._titleH, 1 - (millis() - this._ledLastFlash) / 400);
    if (this.minimizable) this._drawToggleBtn();
    if (this._minimized) return;

    const { px, py, pw, ph }    = this._plotRect();
    const { perKey, ranges }    = this._computeRanges();

    const gc = drawingContext;
    gc.save();
    gc.beginPath();
    gc.rect(px, py, pw, ph);
    gc.clip();

    // Slightly darkened plot background
    push();
    noStroke();
    fill(lerpColor(color(theme.panel), color('#000000'), 0.12));
    rect(px, py, pw, ph);
    pop();

    if (this._showGrid)         this._drawGrid(px, py, pw, ph);
    if (this._data.length >= 2) this._drawLines(px, py, pw, ph, ranges);
    if (this._hoverFrac !== null && this._data.length >= 2)
      this._drawHoverOverlay(px, py, pw, ph, ranges);

    gc.restore();

    if (this._axisLabels) this._drawYAxis(px, py, pw, ph, ranges, perKey);
    this._drawXAxis(px, py, pw, ph);
    if (this._showLegend && this._keys.length > 1) this._drawLegend(px, py, pw, ph);
    if (this._hoverFrac !== null && this._data.length >= 2)
      this._drawHoverTooltip(px, py, pw, ph);
    if (this.resizable) this._drawResizeGrip();
  }

  _drawGrid(px, py, pw, ph) {
    const { theme } = this;
    push();
    strokeWeight(0.5);
    stroke(lerpColor(color(theme.panel), color(theme.panelStroke), 0.5));
    noFill();
    for (let i = 1; i < 4; i++) {
      const sy = py + ph * (1 - i / 4);
      line(px, sy, px + pw, sy);
    }
    pop();
  }

  _drawLines(px, py, pw, ph, ranges) {
    const n  = this._data.length;
    const t0 = this._times[0]     ?? 0;
    const t1 = this._times[n - 1] ?? 0;
    const tSpan = t1 - t0;
    const xOf = i => tSpan > 0
      ? px + ((this._times[i] - t0) / tSpan) * pw
      : px + (i / (n - 1)) * pw;

    for (const key of this._keys) {
      const { lo, hi } = ranges[key];
      push();
      stroke(this._colorMap[key]);
      strokeWeight(this._lineWidth);
      noFill();
      beginShape();
      let open = false;
      for (let i = 0; i < n; i++) {
        const d = this._data[i];
        const v = this._isObj ? d[key] : d;
        if (typeof v !== 'number') {
          if (open) { endShape(); open = false; }
          continue;
        }
        const sy = constrain(py + ph - ((v - lo) / (hi - lo)) * ph, py - 1, py + ph + 1);
        vertex(xOf(i), sy);
        open = true;
      }
      if (open) endShape();
      pop();
    }
  }

  _drawYAxis(px, py, pw, ph, ranges, perKey) {
    const { theme } = this;
    push();
    textSize(8);
    if (theme.font) textFont(theme.font);
    textAlign(RIGHT, CENTER);
    noStroke();
    fill(theme.label);
    if (perKey) {
      // Normalised per-variable mode — Y axis shows percentage ticks
      const PCT = ['0%', '25%', '50%', '75%', '100%'];
      for (let i = 0; i <= 4; i++) {
        const sy = py + ph - (i / 4) * ph;
        text(PCT[i], px - 3, sy);
      }
    } else {
      const firstKey = this._keys[0] ?? 'value';
      const { lo, hi } = ranges[firstKey] ?? { lo: 0, hi: 1 };
      for (let i = 0; i <= 4; i++) {
        const t  = i / 4;
        const sy = py + ph - t * ph;
        text(_fmtNum(lo + t * (hi - lo)), px - 3, sy);
      }
    }
    strokeWeight(0.5);
    stroke(lerpColor(color(theme.panel), color(theme.panelStroke), 0.7));
    line(px, py, px, py + ph);
    pop();
  }

  _drawXAxis(px, py, pw, ph) {
    const n = this._times.length;
    if (n < 2) return;
    const t0 = this._times[0];
    const t1 = this._times[n - 1];
    const span = t1 - t0;
    if (span <= 0) return;

    const { theme } = this;
    const axisY = py + ph;

    // Compute a nice tick interval targeting ~4 ticks
    const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
    const raw = span / 4;
    const interval = steps.find(s => s >= raw) ?? steps[steps.length - 1];
    const firstTick = Math.ceil(t0 / interval) * interval;

    push();
    textSize(7);
    if (theme.font) textFont(theme.font);
    const axisCol = lerpColor(color(theme.panel), color(theme.panelStroke), 0.7);
    strokeWeight(0.5);
    stroke(axisCol);
    line(px, axisY, px + pw, axisY);

    for (let t = firstTick; t <= t1 + interval * 0.01; t += interval) {
      if (t < t0) continue;
      const tx = px + ((t - t0) / span) * pw;
      if (tx > px + pw + 1) break;
      stroke(axisCol); strokeWeight(0.5);
      line(tx, axisY, tx, axisY + 3);
      noStroke();
      fill(theme.label);
      textAlign(CENTER, TOP);
      text(_fmtTime(t), tx, axisY + 4);
    }
    pop();
  }

  _timeToFrac(t) {
    const n = this._times.length;
    if (n === 0) return 0;
    if (t <= this._times[0])     return 0;
    if (t >= this._times[n - 1]) return n - 1;
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (this._times[mid] <= t) lo = mid; else hi = mid;
    }
    const span = this._times[hi] - this._times[lo];
    return span > 0 ? lo + (t - this._times[lo]) / span : lo;
  }

  _drawLegend(px, py, pw, ph) {
    const { theme } = this;
    const swSz = 6, gap = 3, rowH = 10, padX = 5, padY = 3;
    push();
    textSize(8);
    if (theme.font) textFont(theme.font);
    noStroke();

    let maxLW = 0;
    for (const k of this._keys) maxLW = Math.max(maxLW, textWidth(k));
    const bgW = swSz + gap + maxLW + padX * 2;
    const bgH = this._keys.length * rowH + padY * 2;
    const lx  = px + pw - 2;
    const ly  = py + 2;

    const pc = color(theme.panel);
    fill(red(pc), green(pc), blue(pc), 200);
    rect(lx - bgW, ly, bgW, bgH, 2);

    textAlign(LEFT, TOP);
    for (let i = 0; i < this._keys.length; i++) {
      const k  = this._keys[i];
      const ry = ly + padY + i * rowH;
      fill(this._colorMap[k]);
      rect(lx - bgW + padX, ry + 1, swSz, swSz - 2, 1);
      fill(theme.label);
      text(k, lx - bgW + padX + swSz + gap, ry);
    }
    pop();
  }

  _getHoverInfo(frac) {
    const i0 = Math.floor(frac);
    const i1 = Math.min(i0 + 1, this._data.length - 1);
    const t  = frac - i0;
    const t0 = this._times[i0] ?? 0;
    const t1 = this._times[i1] ?? t0;
    const hoverTime = t0 + (t1 - t0) * t;
    const values = {};
    for (const key of this._keys) {
      const v0 = this._isObj ? (this._data[i0]?.[key] ?? null) : this._data[i0];
      const v1 = this._isObj ? (this._data[i1]?.[key] ?? null) : this._data[i1];
      if (typeof v0 === 'number' && typeof v1 === 'number') values[key] = v0 + (v1 - v0) * t;
      else if (typeof v0 === 'number')                       values[key] = v0;
      else                                                   values[key] = null;
    }
    return { hoverTime, values };
  }

  _drawHoverOverlay(px, py, pw, ph, ranges) {
    const sx = this._hoverMouseX;
    if (sx === null) return;
    const { values } = this._getHoverInfo(this._hoverFrac);
    push();
    strokeWeight(1);
    stroke(255, 255, 255, 70);
    line(sx, py, sx, py + ph);
    for (const key of this._keys) {
      const v = values[key];
      if (v === null) continue;
      const { lo, hi } = ranges[key];
      const sy = constrain(py + ph - ((v - lo) / (hi - lo)) * ph, py, py + ph);
      noStroke();
      fill(this._colorMap[key]);
      ellipse(sx, sy, 6, 6);
      noFill();
      stroke(255, 255, 255, 150);
      strokeWeight(1);
      ellipse(sx, sy, 9, 9);
    }
    pop();
  }

  _drawHoverTooltip(px, py, pw, ph) {
    const sx = this._hoverMouseX;
    if (sx === null) return;
    const { theme } = this;
    const { hoverTime, values } = this._getHoverInfo(this._hoverFrac);

    const timeStr = hoverTime.toFixed(1) + 's';
    const lines   = this._keys.length === 1
      ? [timeStr + (values[this._keys[0]] !== null ? '  ' + _fmtNum(values[this._keys[0]]) : '')]
      : [timeStr, ...this._keys.filter(k => values[k] !== null)
                               .map(k => k + ': ' + _fmtNum(values[k]))];

    push();
    textSize(9);
    if (theme.font) textFont(theme.font);
    const padX = 5, padY = 4, rowH = 11;
    let maxW = 0;
    for (const l of lines) maxW = Math.max(maxW, textWidth(l));
    const bw = maxW + padX * 2;
    const bh = lines.length * rowH + padY * 2;

    const MARGIN = 6;
    let tx = sx + MARGIN;
    if (tx + bw > px + pw) tx = sx - MARGIN - bw;
    const ty = py + MARGIN;

    const pc = color(theme.panel);
    fill(red(pc), green(pc), blue(pc), 235);
    stroke(theme.panelStroke);
    strokeWeight(0.5);
    rect(tx, ty, bw, bh, 3);

    noStroke();
    textAlign(LEFT, TOP);
    const visibleKeys = this._keys.filter(k => values[k] !== null);
    for (let i = 0; i < lines.length; i++) {
      if (i === 0) {
        fill(theme.capHighlight ?? theme.label);
      } else {
        const key = visibleKeys[i - 1];
        fill(key ? this._colorMap[key] : theme.label);
      }
      text(lines[i], tx + padX, ty + padY + i * rowH);
    }
    pop();
  }

  _drawToggleBtn() {
    const { bx, by, bsz } = this._btnRect();
    const hov = mouseX >= bx && mouseX <= bx + bsz && mouseY >= by && mouseY <= by + bsz;
    const { theme } = this;
    push();
    noStroke();
    fill(hov
      ? lerpColor(color(theme.capBody), color(theme.capHighlight), 0.5)
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.6));
    rect(bx, by, bsz, bsz, 2);
    stroke(theme.label); strokeWeight(1.5); noFill();
    const cx = bx + bsz / 2, cy = by + bsz / 2, arm = bsz * 0.28;
    line(cx - arm, cy, cx + arm, cy);
    if (this._minimized) line(cx, cy - arm, cx, cy + arm);
    pop();
  }

  _drawResizeGrip() {
    const { x, y, width, height, theme } = this;
    const hov = this._inResizeHandle(mouseX, mouseY) || this._resizing;
    const col = hov
      ? theme.capHighlight
      : lerpColor(color(theme.panel), color(theme.panelStroke), 0.9);
    push();
    noStroke(); fill(col);
    const cx = x + width, cy = y + height;
    const d = 1.8, sp = 4;
    ellipse(cx-3,       cy-3,       d, d);
    ellipse(cx-3-sp,    cy-3,       d, d);
    ellipse(cx-3,       cy-3-sp,    d, d);
    ellipse(cx-3-sp*2,  cy-3,       d, d);
    ellipse(cx-3-sp,    cy-3-sp,    d, d);
    ellipse(cx-3,       cy-3-sp*2,  d, d);
    pop();
  }

  // ── Events ────────────────────────────────────────────────────────────────

  mouseMoved() {
    if (!this._visible) return;

    if (this._resizing) {
      this.width  = Math.max(120, mouseX - this.x);
      this.height = Math.max(80,  mouseY - this.y);
      const cv = document.querySelector('canvas');
      if (cv) cv.style.cursor = 'nwse-resize';
      return;
    }

    if (this._draggingPanel) {
      this.x = mouseX - this._dragPanelOff.dx;
      this.y = mouseY - this._dragPanelOff.dy;
      return;
    }

    if (this.resizable && !this._minimized) {
      const was = this._gripHovered;
      this._gripHovered = this._inResizeHandle(mouseX, mouseY);
      if (this._gripHovered !== was) {
        const cv = document.querySelector('canvas');
        if (cv) cv.style.cursor = this._gripHovered ? 'nwse-resize' : '';
      }
    }

    if (!this._minimized && this._data.length >= 2) {
      const { px, py, pw, ph } = this._plotRect();
      if (mouseX >= px && mouseX <= px + pw && mouseY >= py && mouseY <= py + ph) {
        this._hoverMouseX = mouseX;
        const n    = this._times.length;
        const t0   = this._times[0]     ?? 0;
        const t1   = this._times[n - 1] ?? 0;
        const span = t1 - t0;
        if (span > 0) {
          const hoverTime = t0 + ((mouseX - px) / pw) * span;
          this._hoverFrac = this._timeToFrac(hoverTime);
        } else {
          this._hoverFrac = (mouseX - px) / pw * (this._data.length - 1);
        }
      } else {
        this._hoverFrac = null;
        this._hoverMouseX = null;
      }
    } else {
      this._hoverFrac = null;
      this._hoverMouseX = null;
    }
  }

  mousePressed() {
    if (!this._inBounds(mouseX, mouseY)) return;
    if (this._hitBtn(mouseX, mouseY)) { this._minimized = !this._minimized; return; }
    if (this.movable && mouseY < this.y + this._titleH && this._isTopWindowAt(mouseX, mouseY)) {
      this._draggingPanel = true;
      this._dragPanelOff  = { dx: mouseX - this.x, dy: mouseY - this.y };
      return;
    }
    if (this._minimized) return;
    if (this._inResizeHandle(mouseX, mouseY)) this._resizing = true;
  }

  mouseReleased() {
    if (this._resizing) {
      this._resizing = this._gripHovered = false;
      const cv = document.querySelector('canvas');
      if (cv) cv.style.cursor = '';
    }
    this._draggingPanel = false;
    this._dragPanelOff  = null;
  }
}

window.TimeGraphPanel = TimeGraphPanel;
// ListView - scrollable list of strings with row selection
class ListView extends ProControl {
  static inValues = false;
  static about = _pcAbout('List', '☰', 'Displays',
    'A scrolling list. Its value is { item, index } for the selected row.',
    'https://procontrols.org/docs/displaysHelp.html#listView',
    { width: 280, height: 200 }, { tags: ['list', 'rows'] });
  static ports = { out: 'bundle' };
  static events = {
    press:   { label: 'When a row is pressed', args: _PC_VALUE_ARGS, help: 'Fires with { item, index } when the person presses a row.' },
    change:  { label: 'When the selection changes', args: _PC_VALUE_ARGS, help: 'Fires with { item, index } when a different row is selected.' },
    select:  { label: 'When a row is clicked', args: _PC_VALUE_ARGS, help: 'Fires with { item, index } on every row click, even the same row again.' },
    release: _PC_EV.release,
  };
  static properties = {
    ...ProControl.properties,
    ..._PC_P_SIZE(280, 200),
    items:    { kind: 'text',   label: 'Items', def: [], list: true },
    fontSize: { kind: 'number', label: 'Font size', def: 12 },
    padding:  { kind: 'number', label: 'Padding',   def: 8 },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.width       = opts.width       ?? 280;
    this.height      = opts.height      ?? 200;
    this.fontSize    = opts.fontSize    ?? 12;
    this.padding     = opts.padding     ?? 8;
    this._rowH       = this.fontSize * 1.6;
    this._scrollY    = 0;
    this._contentH   = 0;
    this._selectedIdx = -1;
    this._hoverIdx   = -1;
    this._hovered    = false;
    this._items      = [];
    this.items       = opts.items ?? [];
  }

  _cloneOpts() {
    return {
      x:        this._x,
      y:        this._y,
      label:    this.label,
      theme:    Object.assign({}, this.theme),
      width:    this.width,
      height:   this.height,
      fontSize: this.fontSize,
      padding:  this.padding,
      items:    [...this._items],
    };
  }

  get items()  { return this._items; }
  set items(v) {
    this._items  = Array.isArray(v) ? v : [];
    this._contentH = this._items.length * this._rowH;
    this._scrollY  = 0;
    this._selectedIdx = -1;
  }

  get scrollY()  { return this._scrollY; }
  set scrollY(v) {
    const max = Math.max(0, this._contentH - (this.height - this.padding));
    this._scrollY = constrain(v, 0, max);
  }

  get selectedIdx()  { return this._selectedIdx; }
  set selectedIdx(i) {
    i = constrain(i, -1, this._items.length - 1);
    this._selectedIdx = i;
    if (i >= 0) {
      const rowY = i * this._rowH;
      const visH = this.height - this.padding;
      if (rowY < this._scrollY) this._scrollY = rowY;
      if (rowY + this._rowH > this._scrollY + visH) {
        this._scrollY = rowY + this._rowH - visH;
      }
    }
  }

  draw() {
    this._markDrawn();
    const { x, y, padding, fontSize: fs } = this;
    const { width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    const gc = drawingContext;
    const txt = this.theme.readout;
    const acc = this.theme.capIndicator;
    const pan = this.theme.panel;

    gc.save();
    gc.beginPath();
    gc.rect(x + 1, y + 1, w - 2, h - 2);
    gc.clip();
    gc.textBaseline = 'top';
    gc.textAlign    = 'left';
    gc.font = this.theme.font ? `${fs}px ${this.theme.font}` : `${fs}px system-ui, Arial, sans-serif`;

    let cy = y + padding / 2 - this._scrollY;

    const gap = (this._rowH - fs) / 2;

    for (let i = 0; i < this._items.length; i++) {
      const itemY = cy + i * this._rowH;
      if (itemY + this._rowH < y + 1 || itemY > y + h - 1) continue;

      if (i === this._selectedIdx) {
        gc.fillStyle = lerpColor(color(pan), color(acc), 0.18);
        gc.fillRect(x + 1, itemY - gap / 2, w - 2, this._rowH);
      } else if (i === this._hoverIdx) {
        gc.fillStyle = lerpColor(color(pan), color(acc), 0.08);
        gc.fillRect(x + 1, itemY - gap / 2, w - 2, this._rowH);
      }

      gc.fillStyle = txt;
      gc.fillText(this._items[i], x + padding, itemY);
    }

    gc.restore();

    const maxScroll = Math.max(0, this._contentH - (h - padding));
    if (maxScroll > 0) {
      const sbW = 4, sbX = x + w - sbW;
      const trackH = h - padding;
      const thumbH = Math.max(trackH * (h - padding) / this._contentH, 16);
      const thumbY = y + padding / 2 + (this._scrollY / maxScroll) * (trackH - thumbH);

      push();
      noStroke();
      fill(lerpColor(color(this.theme.panel), color(this.theme.track), 0.4));
      rect(sbX, y + padding / 2, sbW, trackH, 1);
      fill(this.theme.capIndicator);
      rect(sbX, thumbY, sbW, thumbH, 1);
      pop();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  mouseMoved() {
    const wasHovered = this._hovered;
    const mx = this._mx(), my = this._my();
    this._hovered = mx >= this.x && mx <= this.x + this.width &&
                    my >= this.y && my <= this.y + this.height;

    if (this._hovered) {
      const i = Math.floor((my - this.y - this.padding / 2 + this._scrollY) / this._rowH);
      this._hoverIdx = i >= 0 && i < this._items.length ? i : -1;
    } else {
      this._hoverIdx = -1;
    }
  }

  mousePressed() {
    if (!this._hovered) return;
    const my = this._my();
    const i = Math.floor((my - this.y - this.padding / 2 + this._scrollY) / this._rowH);
    if (i >= 0 && i < this._items.length) this._selectRow(i);
  }

  // value is the selected row, { item, index }, or null. Set it with a row
  // index or an item.
  get value() {
    const i = this._selectedIdx;
    return i >= 0 && i < this._items.length ? { item: this._items[i], index: i } : null;
  }
  set value(v) {
    if (v === null || v === undefined) { this._selectedIdx = -1; return; }
    const i = _pcIndexOrWarn(this, this._items, typeof v === 'object' && 'index' in v ? v.index : v, 'item');
    if (i !== null) this._selectedIdx = i;
  }

  _selectRow(i) {
    const changed = i !== this._selectedIdx;
    this._selectedIdx = i;
    this._pressedHere = true;
    this._firePress();
    if (changed) this._fireChange();
    this._emit('select', this.value, this);
  }

  mouseReleased() {
    this._dragVSB = false;
    this._dragHSB = false;
    if (!this._pressedHere) return;
    this._pressedHere = false;
    this._fireRelease();
  }

  mouseWheel(e) {
    if (!this._hovered) return;
    const maxScroll = Math.max(0, this._contentH - (this.height - this.padding));
    if (maxScroll <= 0) return;
    this._scrollY = constrain(this._scrollY + (e.deltaY ?? e.delta ?? 0) * 0.4, 0, maxScroll);
    return false;
  }
}

// GridView - scrollable table with static header and column auto-sizing
class GridView extends ProControl {
  static inValues = false;
  static about = _pcAbout('Table', '⊞', 'Displays',
    'A table of objects. Its value is { item, index } for the selected row.',
    'https://procontrols.org/docs/displaysHelp.html#gridView',
    { width: 400, height: 220 }, { tags: ['table', 'grid', 'columns'] });
  static ports = { out: 'bundle' };
  static events = ListView.events;
  static properties = {
    ...ProControl.properties,
    ..._PC_P_SIZE(400, 220),
    items:    { kind: 'text',   label: 'Rows', def: [], json: true, help: 'A list of objects; their keys become the columns.' },
    fontSize: { kind: 'number', label: 'Font size', def: 12 },
    padding:  { kind: 'number', label: 'Padding',   def: 8 },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.width       = opts.width       ?? 400;
    this.height      = opts.height      ?? 220;
    this.fontSize    = opts.fontSize    ?? 12;
    this.padding     = opts.padding     ?? 8;
    this._headerH    = this.fontSize * 1.8;
    this._rowH       = this.fontSize * 1.6;
    this._scrollY    = 0;
    this._scrollX    = 0;
    this._contentH   = 0;
    this._selectedIdx = -1;
    this._hoverIdx   = -1;
    this._hovered    = false;
    this._items      = [];
    this._keys       = [];
    this._colWidths  = null;
    this._totalW     = 0;
    this._dragVSB    = false;
    this._dragHSB    = false;
    this._dragRef    = null;
    this.items       = opts.items ?? [];
  }

  _cloneOpts() {
    return {
      x:        this._x,
      y:        this._y,
      label:    this.label,
      theme:    Object.assign({}, this.theme),
      width:    this.width,
      height:   this.height,
      fontSize: this.fontSize,
      padding:  this.padding,
      items:    this._items.map(row => ({...row})),
    };
  }

  get items()  { return this._items; }
  set items(v) {
    this._items  = Array.isArray(v) ? v : [];
    this._keys   = this._items.length > 0 ? Object.keys(this._items[0]) : [];
    this._colWidths = null;
    this._contentH  = this._items.length * this._rowH;
    this._scrollX   = 0;
    this._scrollY   = 0;
    this._selectedIdx = -1;
  }

  get scrollY()  { return this._scrollY; }
  set scrollY(v) {
    const max = Math.max(0, this._contentH - (this.height - this._headerH - this.padding));
    this._scrollY = constrain(v, 0, max);
  }

  get scrollX()  { return this._scrollX; }
  set scrollX(v) {
    const max = Math.max(0, this._totalW - (this.width - this.padding));
    this._scrollX = constrain(v, 0, max);
  }

  get selectedIdx()  { return this._selectedIdx; }
  set selectedIdx(i) {
    i = constrain(i, -1, this._items.length - 1);
    this._selectedIdx = i;
    if (i >= 0) {
      const rowY = i * this._rowH;
      const visH = this.height - this._headerH - this.padding;
      if (rowY < this._scrollY) this._scrollY = rowY;
      if (rowY + this._rowH > this._scrollY + visH) {
        this._scrollY = rowY + this._rowH - visH;
      }
    }
  }

  _computeCols(gc) {
    if (this._colWidths !== null || this._items.length === 0) return;

    this._colWidths = [];
    const boldFont = `bold ${this.fontSize}px ${this.theme.font ?? 'system-ui, Arial, sans-serif'}`;
    const normalFont = `${this.fontSize}px ${this.theme.font ?? 'system-ui, Arial, sans-serif'}`;

    for (const key of this._keys) {
      gc.font = boldFont;
      let w = gc.measureText(String(key)).width;

      gc.font = normalFont;
      for (const item of this._items) {
        const val = String(item[key] ?? '');
        w = Math.max(w, gc.measureText(val).width);
      }

      this._colWidths.push(w + this.padding * 2);
    }

    this._totalW = this._colWidths.reduce((a, b) => a + b, 0);
  }

  _drawCells(gc, rowY, item, isHeader, rowH, startX, endX) {
    const boldFont = `bold ${this.fontSize}px ${this.theme.font ?? 'system-ui, Arial, sans-serif'}`;
    const normalFont = `${this.fontSize}px ${this.theme.font ?? 'system-ui, Arial, sans-serif'}`;

    gc.textBaseline = 'top';
    gc.textAlign = 'left';

    let cellX = startX;
    for (let i = 0; i < this._keys.length; i++) {
      const colW = this._colWidths[i];
      const cellRight = cellX + colW;

      if (cellRight < startX || cellX > endX) {
        cellX += colW;
        continue;
      }

      gc.save();
      gc.beginPath();
      gc.rect(cellX, rowY, colW, rowH);
      gc.clip();

      gc.font = isHeader ? boldFont : normalFont;
      gc.fillStyle = isHeader ? this.theme.label : this.theme.readout;
      const val = isHeader ? this._keys[i] : String(item[this._keys[i]] ?? '');
      gc.fillText(val, cellX + this.padding, rowY);

      if (!isHeader && i < this._keys.length - 1) {
        gc.strokeStyle = lerpColor(color(this.theme.panel), color(this.theme.panelStroke), 0.3);
        gc.lineWidth = 1;
        gc.beginPath();
        gc.moveTo(cellRight, rowY);
        gc.lineTo(cellRight, rowY + rowH);
        gc.stroke();
      }

      gc.restore();
      cellX += colW;
    }
  }

  draw() {
    this._markDrawn();
    const { x, y, padding, fontSize: fs } = this;
    const { width: w, height: h } = this;

    this._drawPanel(x, y, w, h);
    this._computeCols(drawingContext);

    const gc = drawingContext;
    const pan = this.theme.panel;
    const stroke = this.theme.panelStroke;
    const acc = this.theme.capIndicator;

    const bodyY = y + 1 + this._headerH;
    const bodyH = h - 2 - this._headerH;
    const maxW = w - 2;
    const maxScrollX = Math.max(0, this._totalW - maxW);
    const maxScrollY = Math.max(0, this._contentH - (bodyH - padding));

    // Clamp scrolls
    this._scrollX = constrain(this._scrollX, 0, maxScrollX);
    this._scrollY = constrain(this._scrollY, 0, maxScrollY);

    // Draw header
    gc.save();
    gc.beginPath();
    gc.rect(x + 1, y + 1, w - 2, h - 2);
    gc.clip();

    const headerBg = lerpColor(color(pan), color(stroke), 0.55);
    gc.fillStyle = headerBg;
    gc.fillRect(x + 1, y + 1, w - 2, this._headerH);

    this._drawCells(gc, y + 1, null, true, this._headerH, x + 1 - this._scrollX, x + w - 1 - this._scrollX);

    gc.strokeStyle = lerpColor(color(stroke), color(pan), 0.5);
    gc.lineWidth = 1;
    gc.beginPath();
    gc.moveTo(x + 1, y + 1 + this._headerH);
    gc.lineTo(x + w - 1, y + 1 + this._headerH);
    gc.stroke();

    // Draw rows
    gc.beginPath();
    gc.rect(x + 1, bodyY, w - 2, bodyH - 1);
    gc.clip();

    let cy = bodyY + padding / 2 - this._scrollY;
    const gap = (this._rowH - fs) / 2;

    for (let i = 0; i < this._items.length; i++) {
      const rowY = cy + i * this._rowH;
      if (rowY + this._rowH < bodyY || rowY > y + h - 1) continue;

      if (i === this._selectedIdx) {
        gc.fillStyle = lerpColor(color(pan), color(acc), 0.18);
        gc.fillRect(x + 1, rowY - gap / 2, w - 2, this._rowH);
      } else if (i === this._hoverIdx) {
        gc.fillStyle = lerpColor(color(pan), color(acc), 0.08);
        gc.fillRect(x + 1, rowY - gap / 2, w - 2, this._rowH);
      }

      this._drawCells(gc, rowY, this._items[i], false, this._rowH, x + 1 - this._scrollX, x + w - 1 - this._scrollX);
    }

    gc.restore();

    // Vertical scrollbar
    const sbW = 4;
    if (maxScrollY > 0) {
      const sbX = x + w - sbW - 1;
      const trackH = bodyH - (maxScrollX > 0 ? sbW : 0);
      const thumbH = Math.max(trackH * bodyH / this._contentH, 16);
      const thumbY = bodyY + (this._scrollY / maxScrollY) * (trackH - thumbH);

      push();
      noStroke();
      fill(lerpColor(color(this.theme.panel), color(this.theme.track), 0.4));
      rect(sbX, bodyY, sbW, trackH, 1);
      fill(this.theme.capIndicator);
      rect(sbX, thumbY, sbW, thumbH, 1);
      pop();
    }

    // Horizontal scrollbar
    if (maxScrollX > 0) {
      const sbY = y + h - sbW - 1;
      const trackW = w - padding - (maxScrollY > 0 ? sbW : 0);
      const thumbW = Math.max(trackW * w / this._totalW, 16);
      const thumbX = x + padding / 2 + (this._scrollX / maxScrollX) * (trackW - thumbW);

      push();
      noStroke();
      fill(lerpColor(color(this.theme.panel), color(this.theme.track), 0.4));
      rect(x + padding / 2, sbY, trackW, sbW, 1);
      fill(this.theme.capIndicator);
      rect(thumbX, sbY, thumbW, sbW, 1);
      pop();
    }

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  mouseMoved() {
    const wasHovered = this._hovered;
    const mx = this._mx(), my = this._my();
    this._hovered = mx >= this.x && mx <= this.x + this.width &&
                    my >= this.y && my <= this.y + this.height;

    const bodyY = this.y + 1 + this._headerH;
    const bodyH = this.height - 2 - this._headerH;

    if (this._dragVSB) {
      const dy = mouseY - this._dragRef.my;
      const maxScroll = Math.max(0, this._contentH - (bodyH - this.padding));
      if (maxScroll > 0) {
        const trackH = bodyH - (this._totalW > this.width - this.padding ? 4 : 0);
        this._scrollY = this._dragRef.sy + (dy / trackH) * maxScroll;
      }
    } else if (this._dragHSB) {
      const dx = mouseX - this._dragRef.mx;
      const maxScroll = Math.max(0, this._totalW - (this.width - this.padding));
      if (maxScroll > 0) {
        const trackW = this.width - this.padding - (this._contentH > bodyH - this.padding ? 4 : 0);
        this._scrollX = this._dragRef.sx + (dx / trackW) * maxScroll;
      }
    } else if (this._hovered && my >= bodyY && my < this.y + this.height) {
      const i = Math.floor((my - bodyY - this.padding / 2 + this._scrollY) / this._rowH);
      this._hoverIdx = i >= 0 && i < this._items.length ? i : -1;
    } else {
      this._hoverIdx = -1;
    }
  }

  mousePressed() {
    if (!this._hovered) return;
    const mx = this._mx(), my = this._my();

    const bodyY = this.y + 1 + this._headerH;
    const bodyH = this.height - 2 - this._headerH;
    const maxScrollY = Math.max(0, this._contentH - (bodyH - this.padding));
    const maxScrollX = Math.max(0, this._totalW - (this.width - this.padding));

    // Check horizontal scrollbar
    if (maxScrollX > 0) {
      const sbY = this.y + this.height - 5;
      const trackW = this.width - this.padding - (maxScrollY > 0 ? 4 : 0);
      const thumbW = Math.max(trackW * this.width / this._totalW, 16);
      const thumbX = this.x + this.padding / 2 + (this._scrollX / maxScrollX) * (trackW - thumbW);

      if (my >= sbY && my < this.y + this.height && mx >= thumbX && mx < thumbX + thumbW) {
        this._dragHSB = true;
        this._dragRef = { mx: mouseX, sx: this._scrollX };
        return;
      }
    }

    // Check vertical scrollbar
    if (maxScrollY > 0) {
      const sbX = this.x + this.width - 5;
      const trackH = bodyH - (maxScrollX > 0 ? 4 : 0);
      const thumbH = Math.max(trackH * bodyH / this._contentH, 16);
      const thumbY = bodyY + (this._scrollY / maxScrollY) * (trackH - thumbH);

      if (mx >= sbX && mx < this.x + this.width && my >= thumbY && my < thumbY + thumbH) {
        this._dragVSB = true;
        this._dragRef = { my: mouseY, sy: this._scrollY };
        return;
      }
    }

    // Check row click
    if (my >= bodyY) {
      const i = Math.floor((my - bodyY - this.padding / 2 + this._scrollY) / this._rowH);
      if (i >= 0 && i < this._items.length) this._selectRow(i);
    }
  }

  // value is the selected row, { item, index }, or null. Set it with a row
  // index or an item.
  get value() {
    const i = this._selectedIdx;
    return i >= 0 && i < this._items.length ? { item: this._items[i], index: i } : null;
  }
  set value(v) {
    if (v === null || v === undefined) { this._selectedIdx = -1; return; }
    const i = _pcIndexOrWarn(this, this._items, typeof v === 'object' && 'index' in v ? v.index : v, 'item');
    if (i !== null) this._selectedIdx = i;
  }

  _selectRow(i) {
    const changed = i !== this._selectedIdx;
    this._selectedIdx = i;
    this._pressedHere = true;
    this._firePress();
    if (changed) this._fireChange();
    this._emit('select', this.value, this);
  }

  mouseReleased() {
    this._dragVSB = false;
    this._dragHSB = false;
    if (!this._pressedHere) return;
    this._pressedHere = false;
    this._fireRelease();
  }

  mouseWheel(e) {
    if (!this._hovered) return;
    const bodyH = this.height - 2 - this._headerH;
    const maxScroll = Math.max(0, this._contentH - (bodyH - this.padding));
    if (maxScroll <= 0) return;
    this._scrollY = constrain(this._scrollY + (e.deltaY ?? e.delta ?? 0) * 0.4, 0, maxScroll);
    return false;
  }
}

// HeatMapView - multidimensional heatmap with drill-down navigation
class HeatMapView extends ProControl {
  static inValues = false;
  static about = _pcAbout('Heat map', '▩', 'Displays',
    'Blocks sized and colored from fields in your rows. Click a block to drill down. Its value is { path, value, items }.',
    'https://procontrols.org/docs/displaysHelp.html#heatMapView',
    { width: 400, height: 280 }, { tags: ['treemap', 'heatmap'] });
  static ports = { out: 'bundle' };
  static events = {
    press:   { label: 'When a cell is pressed', args: _PC_VALUE_ARGS, help: 'Fires with { path, value, items } when the person presses a cell at the deepest level.' },
    change:  { label: 'When the selection changes', args: _PC_VALUE_ARGS, help: 'Fires with { path, value, items } when a different cell is selected.' },
    select:  { label: 'When a cell is clicked', args: _PC_VALUE_ARGS, help: 'Fires with { path, value, items } on every cell click at the deepest level.' },
    release: _PC_EV.release,
  };
  static properties = {
    ...ProControl.properties,
    ..._PC_P_SIZE(400, 280),
    items:       { kind: 'text',   label: 'Rows', def: [], json: true },
    fields:      { kind: 'text',   label: 'Drill-down fields', def: [], list: true },
    areaMetric:  { kind: 'text',   label: 'Area field',  def: null },
    colorMetric: { kind: 'text',   label: 'Color field', def: null },
    colorRange:  { kind: 'text',   label: 'Color range', def: null, list: true, help: 'Colors from low to high, such as red gray green.' },
    fontSize:    { kind: 'number', label: 'Font size', def: 12 },
    padding:     { kind: 'number', label: 'Padding',   def: 8 },
  };

  constructor(opts = {}) {
    super(Object.assign({ min: 0, max: 1, value: 0, x: 0, y: 0 }, opts));
    this.width       = opts.width       ?? 400;
    this.height      = opts.height      ?? 280;
    this.fontSize    = opts.fontSize    ?? 12;
    this.padding     = opts.padding     ?? 8;
    this.fields      = opts.fields      ?? [];
    this.areaMetric  = opts.areaMetric  ?? opts.valueField ?? null;  // backwards compat
    this.colorMetric = opts.colorMetric ?? null;
    this.colorRange  = opts.colorRange  ?? null;  // e.g. ['red','gray','green']

    this._items      = [];
    this._drillPath  = [];  // [{field, value}, ...]
    this._cells      = [];  // [{label, value, colorValue, t, colorT, rawItems}, ...]
    this._crumbs     = [];  // [{label, x, w, depth}, ...]
    this._selectedIdx = -1;
    this._hoverIdx   = -1;
    this._hovered    = false;
    this._breadcrumbH = this.fontSize * 1.8;

    this.items = opts.items ?? [];
  }

  _cloneOpts() {
    return {
      x:           this._x,
      y:           this._y,
      label:       this.label,
      theme:       Object.assign({}, this.theme),
      width:       this.width,
      height:      this.height,
      fontSize:    this.fontSize,
      padding:     this.padding,
      fields:      [...this.fields],
      areaMetric:  this.areaMetric,
      colorMetric: this.colorMetric,
      colorRange:  this.colorRange ? [...this.colorRange] : null,
      items:       this._items.map(row => ({...row})),
    };
  }

  get items()  { return this._items; }
  set items(v) {
    this._items   = Array.isArray(v) ? v : [];
    this._drillPath = [];
    this._rebuild();
  }

  _currentField() {
    return this.fields[this._drillPath.length] ?? null;
  }

  _isAtLeaf() {
    return this._drillPath.length >= this.fields.length - 1;
  }

  _rebuild() {
    if (this._items.length === 0 || !this._currentField()) {
      this._cells = [];
      return;
    }

    let filtered = this._items;
    for (const step of this._drillPath) {
      filtered = filtered.filter(row => row[step.field] === step.value);
    }

    const field = this._currentField();
    const grouped = {};
    const groupedColor = {};
    const rawItemsMap = {};

    for (const row of filtered) {
      const key = row[field];
      if (!grouped[key]) {
        grouped[key] = 0;
        groupedColor[key] = 0;
        rawItemsMap[key] = [];
      }
      grouped[key] += row[this.areaMetric] ?? 0;
      if (this.colorMetric) groupedColor[key] += row[this.colorMetric] ?? 0;
      rawItemsMap[key].push(row);
    }

    const values = Object.values(grouped);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;

    // Compute colorT: 0..1 mapped across min..max of colorMetric, or 0.5 if no colorMetric
    let colorMin = 0, colorMax = 1;
    if (this.colorMetric) {
      const colorValues = Object.values(groupedColor);
      colorMin = Math.min(...colorValues);
      colorMax = Math.max(...colorValues);
    }
    const colorRange = colorMax - colorMin || 1;

    const cells = Object.keys(grouped)
      .sort()
      .map(label => ({
        label,
        value:      grouped[label],
        colorValue: this.colorMetric ? groupedColor[label] : null,
        t:          (grouped[label] - minVal) / range,
        colorT:     this.colorMetric ? (groupedColor[label] - colorMin) / colorRange : null,
        rawItems:   rawItemsMap[label],
      }));

    // Compute treemap layout with squarification
    this._computeTreemapLayout(cells);
    this._cells = cells;
    this._selectedIdx = -1;
  }

  _computeTreemapLayout(cells) {
    const gridY = this.y + this.padding + this._breadcrumbH;
    const gridH = this.height - this.padding * 2 - this._breadcrumbH;
    const gridW = this.width - this.padding * 2;
    const gridX = this.x + this.padding;

    const totalValue = cells.reduce((sum, cell) => sum + cell.value, 0);
    if (totalValue === 0 || cells.length === 0) return;

    // Sort cells by value descending (largest first)
    const sortedCells = cells.slice().sort((a, b) => b.value - a.value);

    // Map sorted cells back to original indices
    const layoutData = sortedCells.map((cell, idx) => ({
      ...cell,
      originalIdx: cells.indexOf(cell)
    }));

    this._sliceDiceLayout(layoutData, gridX, gridY, gridW, gridH, totalValue);

    // Update original cells with layout data
    for (const layoutCell of layoutData) {
      const originalCell = cells[layoutCell.originalIdx];
      originalCell.x = layoutCell.x;
      originalCell.y = layoutCell.y;
      originalCell.w = layoutCell.w;
      originalCell.h = layoutCell.h;
    }
  }

  _sliceDiceLayout(cells, x, y, w, h, totalValue) {
    if (cells.length === 0 || w <= 0 || h <= 0) return;

    // Take the first (largest) cell
    const cell = cells[0];
    const cellValue = cell.value;
    const cellProportion = cellValue / totalValue;

    if (cells.length === 1) {
      // Last cell takes all remaining space
      cell.x = x;
      cell.y = y;
      cell.w = w;
      cell.h = h;
      return;
    }

    // Decide orientation based on which dimension is larger
    if (w >= h) {
      // Width is larger: slice vertically (take a vertical strip)
      const cellWidth = cellProportion * w;
      cell.x = x;
      cell.y = y;
      cell.w = cellWidth;
      cell.h = h;

      // Recurse on remaining width
      const remainingValue = totalValue - cellValue;
      this._sliceDiceLayout(cells.slice(1), x + cellWidth, y, w - cellWidth, h, remainingValue);
    } else {
      // Height is larger: slice horizontally (take a horizontal strip)
      const cellHeight = cellProportion * h;
      cell.x = x;
      cell.y = y;
      cell.w = w;
      cell.h = cellHeight;

      // Recurse on remaining height
      const remainingValue = totalValue - cellValue;
      this._sliceDiceLayout(cells.slice(1), x, y + cellHeight, w, h - cellHeight, remainingValue);
    }
  }

  _formatValue(v) {
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return Math.round(v).toString();
  }

  _hitCell(mx, my) {
    for (let i = 0; i < this._cells.length; i++) {
      const cell = this._cells[i];
      if (mx >= cell.x && mx <= cell.x + cell.w &&
          my >= cell.y && my <= cell.y + cell.h) {
        return i;
      }
    }
    return -1;
  }

  _hitCrumb(mx, my) {
    const crumbY = this.y + this.padding;
    if (mx < this.x || mx > this.x + this.width || my < crumbY || my > crumbY + this._breadcrumbH) {
      return -1;
    }

    for (const crumb of this._crumbs) {
      if (mx >= crumb.x && mx <= crumb.x + crumb.w) {
        return crumb.depth;
      }
    }
    return -1;
  }

  _drillDown(idx) {
    if (idx < 0 || idx >= this._cells.length) return;
    const field = this._currentField();
    if (!field) return;

    this._drillPath.push({ field, value: this._cells[idx].label });
    this._rebuild();
  }

  _drillUp() {
    if (this._drillPath.length > 0) {
      this._drillPath.pop();
      this._rebuild();
    }
  }

  draw() {
    this._markDrawn();
    const { x, y, padding, fontSize: fs } = this;
    const { width: w, height: h } = this;

    this._drawPanel(x, y, w, h);

    const gc = drawingContext;
    gc.save();

    // Breadcrumb
    this._drawBreadcrumb(gc);

    // Heat cells
    this._drawCells(gc);

    gc.restore();

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _drawBreadcrumb(gc) {
    const y = this.y + this.padding;
    let x = this.x + this.padding;
    const h = this._breadcrumbH;
    const maxX = this.x + this.width - this.padding;

    gc.font = this.theme.font ? `${this.fontSize}px ${this.theme.font}` : `${this.fontSize}px system-ui, Arial, sans-serif`;
    gc.textBaseline = 'middle';
    gc.textAlign = 'left';
    gc.fillStyle = this.theme.readout;

    this._crumbs = [];

    // "All" crumb
    const allText = 'All';
    const allMetrics = gc.measureText(allText);
    const allW = allMetrics.width + 8;

    gc.fillStyle = this._drillPath.length === 0 ? this.theme.capIndicator : this.theme.readout;
    gc.fillText(allText, x + 4, y + h / 2);

    this._crumbs.push({ label: 'All', x, w: allW, depth: 0 });
    x += allW + 4;

    // Pre-calculate all path crumbs with widths
    const pathCrumbs = [];
    for (let i = 0; i < this._drillPath.length; i++) {
      const sep = ' › ';
      const sepW = gc.measureText(sep).width;
      const label = this._drillPath[i].value;
      const metrics = gc.measureText(label);
      const labelW = metrics.width + 8;
      pathCrumbs.push({ label, labelW, sepW, depth: i + 1, index: i });
    }

    // Check if all crumbs fit
    let totalWidth = x;
    for (const crumb of pathCrumbs) {
      totalWidth += crumb.sepW + crumb.labelW + 4;
    }

    let startIdx = 0;
    if (totalWidth > maxX && pathCrumbs.length > 0) {
      // Need truncation - find last crumb that fits with ellipsis
      const ellipsisText = ' › ... › ';
      const ellipsisW = gc.measureText(ellipsisText).width;

      // Start from the end and work backwards to find what fits
      let fitWidth = x + ellipsisW;
      for (let i = pathCrumbs.length - 1; i >= 0; i--) {
        const crumbW = pathCrumbs[i].sepW + pathCrumbs[i].labelW + 4;
        if (fitWidth + crumbW <= maxX) {
          startIdx = i + 1;
          break;
        }
      }

      // Draw ellipsis
      gc.fillStyle = this.theme.readout;
      gc.fillText(ellipsisText, x, y + h / 2);
      this._crumbs.push({ label: '...', x, w: ellipsisW, depth: startIdx });
      x += ellipsisW;
    }

    // Draw remaining path crumbs
    for (let i = startIdx; i < pathCrumbs.length; i++) {
      const crumb = pathCrumbs[i];
      const sep = ' › ';

      gc.fillStyle = this.theme.readout;
      gc.fillText(sep, x, y + h / 2);
      x += crumb.sepW;

      gc.fillStyle = i === pathCrumbs.length - 1 ? this.theme.capIndicator : this.theme.readout;
      gc.fillText(crumb.label, x + 4, y + h / 2);

      this._crumbs.push({ label: crumb.label, x, w: crumb.labelW, depth: crumb.depth });
      x += crumb.labelW + 4;

      if (x > maxX) break;
    }

    // Draw selected cell crumb (if one is selected at leaf level)
    if (this._isAtLeaf() && this._selectedIdx >= 0 && this._selectedIdx < this._cells.length) {
      const selectedCell = this._cells[this._selectedIdx];
      const sep = ' › ';
      const sepW = gc.measureText(sep).width;

      gc.fillStyle = this.theme.readout;
      gc.fillText(sep, x, y + h / 2);
      x += sepW;

      const selectedLabel = `${selectedCell.label} (${this._formatValue(selectedCell.value)})`;
      const selectedMetrics = gc.measureText(selectedLabel);
      const selectedW = selectedMetrics.width + 8;

      gc.fillStyle = this.theme.capIndicator;
      gc.fillText(selectedLabel, x + 4, y + h / 2);

      this._crumbs.push({ label: selectedLabel, x, w: selectedW, depth: -1 });
    }
  }

  _parseCSSColor(str) {
    const named = {
      red:[255,0,0], green:[0,128,0], blue:[0,0,255],
      gray:[128,128,128], grey:[128,128,128], white:[255,255,255], black:[0,0,0],
      yellow:[255,255,0], orange:[255,165,0], purple:[128,0,128],
      cyan:[0,255,255], magenta:[255,0,255], lime:[0,255,0],
    };
    const s = str.trim().toLowerCase();
    if (named[s]) return named[s];
    let m = s.match(/^#([0-9a-f]{6})$/);
    if (m) return [parseInt(m[1].slice(0,2),16), parseInt(m[1].slice(2,4),16), parseInt(m[1].slice(4,6),16)];
    m = s.match(/^#([0-9a-f]{3})$/);
    if (m) return [parseInt(m[1][0]+m[1][0],16), parseInt(m[1][1]+m[1][1],16), parseInt(m[1][2]+m[1][2],16)];
    m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (m) return [+m[1], +m[2], +m[3]];
    return [128,128,128];
  }

  _colorFromGradient(t) {
    const stops = this.colorRange ?? ['red', 'gray', 'green'];
    if (stops.length === 1) return stops[0];
    const segments = stops.length - 1;
    const scaled   = t * segments;
    const seg      = Math.min(Math.floor(scaled), segments - 1);
    const segT     = scaled - seg;
    const [r0,g0,b0] = this._parseCSSColor(stops[seg]);
    const [r1,g1,b1] = this._parseCSSColor(stops[seg + 1]);
    return `rgb(${Math.round(r0+(r1-r0)*segT)},${Math.round(g0+(g1-g0)*segT)},${Math.round(b0+(b1-b0)*segT)})`;
  }

  _drawCells(gc) {
    if (this._cells.length === 0) return;

    gc.font = this.theme.font ? `${this.fontSize}px ${this.theme.font}` : `${this.fontSize}px system-ui, Arial, sans-serif`;
    gc.textBaseline = 'middle';
    gc.textAlign = 'center';

    for (let idx = 0; idx < this._cells.length; idx++) {
      const cell = this._cells[idx];
      const cx = cell.x;
      const cy = cell.y;
      const cw = cell.w;
      const ch = cell.h;

      // Cell color: colorMetric gradient if set, otherwise area heat
      let cellColor;
      if (this.colorMetric && cell.colorT !== null) {
        cellColor = this._colorFromGradient(cell.colorT);
      } else {
        const t2 = 0.15 + cell.t * 0.75;
        const c0 = color(this.theme.panel);
        const c1 = color(this.theme.capIndicator);
        const r  = Math.round(red(c0)   + (red(c1)   - red(c0))   * t2);
        const g  = Math.round(green(c0) + (green(c1) - green(c0)) * t2);
        const b  = Math.round(blue(c0)  + (blue(c1)  - blue(c0))  * t2);
        cellColor = `rgb(${r},${g},${b})`;
      }

      gc.fillStyle = cellColor;
      gc.fillRect(cx, cy, cw, ch);

      // Border
      if (idx === this._selectedIdx) {
        gc.strokeStyle = this.theme.capIndicator;
        gc.lineWidth = 2;
      } else if (idx === this._hoverIdx) {
        gc.strokeStyle = this.theme.hoverGlow;
        gc.lineWidth = 1;
      } else {
        gc.strokeStyle = this.theme.panelStroke;
        gc.lineWidth = 1;
      }
      gc.strokeRect(cx, cy, cw, ch);

      // Text - only if cell is large enough
      if (cw > 40 && ch > 40) {
        const hasColor = this.colorMetric && cell.colorValue !== null;
        const lineH    = this.fontSize + 3;
        const totalLines = hasColor ? 3 : 2;
        const blockH  = totalLines * lineH;
        const startY  = cy + ch / 2 - blockH / 2 + this.fontSize / 2;

        gc.fillStyle = this.theme.readout;
        gc.font = this.theme.font ? `${this.fontSize}px ${this.theme.font}` : `${this.fontSize}px system-ui, Arial, sans-serif`;
        gc.fillText(cell.label, cx + cw / 2, startY);

        gc.fillStyle = this.theme.scaleText;
        gc.font = this.theme.font ? `bold ${this.fontSize * 0.8}px ${this.theme.font}` : `bold ${this.fontSize * 0.8}px system-ui, Arial, sans-serif`;
        gc.fillText(this._formatValue(cell.value), cx + cw / 2, startY + lineH);

        if (hasColor) {
          gc.fillStyle = this.theme.readout;
          gc.fillText(this._formatValue(cell.colorValue), cx + cw / 2, startY + lineH * 2);
        }

        // Drill indicator (if not at leaf)
        if (!this._isAtLeaf()) {
          gc.fillStyle = this.theme.capIndicator;
          gc.font = this.theme.font ? `${this.fontSize + 2}px ${this.theme.font}` : `${this.fontSize + 2}px system-ui, Arial, sans-serif`;
          gc.textBaseline = 'bottom';
          gc.textAlign = 'right';
          gc.fillText('›', cx + cw - 4, cy + ch - 2);
        }
      }
    }
  }

  mouseMoved() {
    const wasHovered = this._hovered;
    const mx = this._mx(), my = this._my();

    this._hovered = mx >= this.x && mx <= this.x + this.width &&
                    my >= this.y && my <= this.y + this.height;

    if (this._hovered) {
      const cellIdx = this._hitCell(mx, my);
      this._hoverIdx = cellIdx >= 0 ? cellIdx : -1;
    } else {
      this._hoverIdx = -1;
    }
  }

  mousePressed() {
    if (!this._hovered) return;

    const mx = this._mx(), my = this._my();

    // Right-click: drill up
    if (mouseButton === RIGHT) {
      this._drillUp();
      return;
    }

    // Check breadcrumb hit
    const crumbDepth = this._hitCrumb(mx, my);
    if (crumbDepth >= 0) {
      this._drillPath = this._drillPath.slice(0, crumbDepth);
      this._rebuild();
      return;
    }

    // Check cell hit
    const cellIdx = this._hitCell(mx, my);
    if (cellIdx >= 0) {
      if (this._isAtLeaf()) {
        // At leaf: select and fire callback
        const changed = cellIdx !== this._selectedIdx;
        this._selectedIdx = cellIdx;
        this._pressedHere = true;
        this._firePress();
        if (changed) this._fireChange();
        this._emit('select', this.value, this);
      } else {
        // Not at leaf: drill down
        this._drillDown(cellIdx);
      }
    }
  }

  // value is the selected cell, { path, value, items }, or null.
  get value() {
    if (!this._isAtLeaf?.() || this._selectedIdx < 0) return null;
    const cell = this._cells?.[this._selectedIdx];
    if (!cell) return null;
    return { path: this._drillPath.map(p => p.value), value: cell.value, items: cell.rawItems };
  }
  set value(v) {
    if (v === null || v === undefined) this._selectedIdx = -1;
    else if (typeof v === 'number') this._selectedIdx = v;
  }

  mouseReleased() {
    if (!this._pressedHere) return;
    this._pressedHere = false;
    this._fireRelease();
  }

  mouseWheel(e) {
    // Optional: scroll through cells if there are many
    // For now, no-op
  }
}

// PianoPad - interactive piano keyboard with note selection
const _PIANO_NOTE_MAP = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const _PIANO_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const _WHITE_SEMITONES = new Set([0, 2, 4, 5, 7, 9, 11]);

// value is the last key played: { note, midi, freq, octave, state }, where
// state is 'on' while held and 'off' after; null before the first key.
// Events: press and change ('on') on mouse down, change ('off') and release
// on mouse up, hover ('highlight' / 'off') as the mouse moves over keys.
class PianoPad extends ProControl {
  static about = _pcAbout('Piano', '♪', 'Buttons & Pads',
    'A piano keyboard. Its value is the last key: { note, midi, freq, octave, state }.',
    'https://procontrols.org/docs/buttonsHelp.html#piano',
    { width: 500, height: 120 }, { tags: ['keyboard', 'piano', 'midi'] });
  static ports = { out: 'bundle' };
  static events = {
    press:   { label: 'When a key is pressed', args: _PC_VALUE_ARGS, help: 'Fires with { note, midi, freq, octave, state: \'on\' }.' },
    change:  { label: 'When a key goes down or up', args: _PC_VALUE_ARGS, help: 'Fires with state \'on\' when a key is pressed and \'off\' when it is let go.' },
    release: { label: 'When a key is let go', args: _PC_VALUE_ARGS, help: 'Fires with state \'off\'.' },
    hover:   { label: 'When the mouse moves over keys', args: _PC_VALUE_ARGS, help: 'Fires with state \'highlight\' on entering a key and \'off\' on leaving it.' },
  };
  static properties = {
    ...ProControl.properties,
    ..._PC_P_SIZE(500, 120),
    firstNote:        { kind: 'text',   label: 'First note', def: 'C4' },
    noteCount:        { kind: 'number', label: 'Keys',       def: 25 },
    highlightedNotes: { kind: 'text',   label: 'Highlighted notes', def: [], list: true },
    fontSize:         { kind: 'number', label: 'Font size', def: 12 },
    padding:          { kind: 'number', label: 'Padding',   def: 8 },
  };

  constructor(opts = {}) {
    super(Object.assign({ x: 0, y: 0 }, opts, { value: null }));
    this.width = opts.width ?? 500;
    this.height = opts.height ?? 120;
    this.fontSize = opts.fontSize ?? 12;
    this.padding = opts.padding ?? 8;

    this._firstMidi = this._parseNote(opts.firstNote ?? 'C4');
    this._noteCount = opts.noteCount ?? 25;
    this._keys = [];
    this._pressedMidi = null;
    this._hoveredMidi = null;
    this._highlightSet = new Set();

    this.highlightedNotes = opts.highlightedNotes ?? [];
    this._buildKeys();
  }

  _parseNote(str) {
    const match = str.match(/^([A-G][#b]?)(\d+)$/);
    if (!match) return 60; // default to middle C
    const [, noteName, octaveStr] = match;
    const octave = parseInt(octaveStr);
    const semitone = _PIANO_NOTE_MAP[noteName] ?? 0;
    return (octave + 1) * 12 + semitone;
  }

  _midiToNote(midi) {
    const semitone = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    return _PIANO_NOTE_NAMES[semitone] + octave;
  }

  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  _buildKeys() {
    this._keys = [];
    const padding = this.padding;
    const availableW = this.width - padding * 2;
    const availableH = this.height - padding * 2;

    // Count white keys to determine white key width
    let whiteCount = 0;
    for (let i = 0; i < this._noteCount; i++) {
      const midi = this._firstMidi + i;
      if (_WHITE_SEMITONES.has(midi % 12)) whiteCount++;
    }
    if (whiteCount === 0) whiteCount = 1;

    const whiteKeyW = availableW / whiteCount;
    const blackKeyW = whiteKeyW * 0.62;
    const blackKeyH = availableH * 0.60;
    const gap = 1;

    // Build white keys
    let whiteIndex = 0;
    const whiteKeyMap = {}; // midi -> {x, y, w, h} for white keys
    for (let i = 0; i < this._noteCount; i++) {
      const midi = this._firstMidi + i;
      const semitone = midi % 12;
      const isWhite = _WHITE_SEMITONES.has(semitone);

      if (isWhite) {
        const x = this.x + padding + whiteIndex * whiteKeyW;
        const y = this.y + padding;
        const w = whiteKeyW - gap;
        const h = availableH;
        whiteKeyMap[midi] = { x, y, w, h };
        this._keys.push({ midi, isBlack: false, x, y, w, h, note: this._midiToNote(midi) });
        whiteIndex++;
      }
    }

    // Build black keys positioned relative to white keys
    for (let i = 0; i < this._noteCount; i++) {
      const midi = this._firstMidi + i;
      const semitone = midi % 12;
      const isBlack = !_WHITE_SEMITONES.has(semitone);

      if (isBlack) {
        // Black keys sit between white keys; find the white key to the right
        let rightWhiteMidi = null;
        for (let j = i + 1; j < this._noteCount; j++) {
          const testMidi = this._firstMidi + j;
          if (_WHITE_SEMITONES.has(testMidi % 12)) {
            rightWhiteMidi = testMidi;
            break;
          }
        }
        // If no white key found after, try before
        if (!rightWhiteMidi) {
          for (let j = i - 1; j >= 0; j--) {
            const testMidi = this._firstMidi + j;
            if (_WHITE_SEMITONES.has(testMidi % 12)) {
              rightWhiteMidi = testMidi;
              break;
            }
          }
        }

        if (rightWhiteMidi && whiteKeyMap[rightWhiteMidi]) {
          const rightKey = whiteKeyMap[rightWhiteMidi];
          const x = rightKey.x - blackKeyW * 0.38; // center black key between white keys
          const y = this.y + padding;
          const w = blackKeyW;
          const h = blackKeyH;
          this._keys.push({ midi, isBlack: true, x, y, w, h, note: this._midiToNote(midi) });
        }
      }
    }
  }

  get highlightedNotes() { return Array.from(this._highlightSet).map(m => this._midiToNote(m)); }
  set highlightedNotes(arr) {
    this._highlightSet.clear();
    arr.forEach(noteStr => {
      const midi = this._parseNote(noteStr);
      this._highlightSet.add(midi);
    });
  }

  draw() {
    this._markDrawn();
    const { x, y } = this;
    const { width: w, height: h, padding } = this;

    this._drawPanel(x, y, w, h);

    const gc = drawingContext;
    gc.save();

    // Draw white keys first (background layer)
    for (const key of this._keys) {
      if (key.isBlack) continue;

      const baseColor = color(this.theme.capHighlight);
      let fillColor = baseColor;

      if (this._pressedMidi === key.midi) {
        fillColor = color(this.theme.capIndicator);
      } else if (this._highlightSet.has(key.midi)) {
        fillColor = lerpColor(baseColor, color(this.theme.capIndicator), 0.55);
      } else if (this._hoveredMidi === key.midi) {
        fillColor = lerpColor(baseColor, color(this.theme.capIndicator), 0.18);
      }

      gc.fillStyle = fillColor.toString('#rrggbb');
      gc.fillRect(key.x, key.y, key.w, key.h);
      gc.strokeStyle = '#000000';
      gc.lineWidth = 1;
      gc.strokeRect(key.x, key.y, key.w, key.h);
    }

    // Draw black keys on top (foreground layer)
    for (const key of this._keys) {
      if (!key.isBlack) continue;

      const baseColor = color(this.theme.capShadow);
      let fillColor = baseColor;

      if (this._pressedMidi === key.midi) {
        fillColor = color(this.theme.capIndicator);
      } else if (this._highlightSet.has(key.midi)) {
        fillColor = lerpColor(baseColor, color(this.theme.capIndicator), 0.55);
      } else if (this._hoveredMidi === key.midi) {
        fillColor = lerpColor(baseColor, color(this.theme.capIndicator), 0.18);
      }

      gc.fillStyle = fillColor.toString('#rrggbb');
      gc.fillRect(key.x, key.y, key.w, key.h);
      gc.strokeStyle = '#111111';
      gc.lineWidth = 1;
      gc.strokeRect(key.x, key.y, key.w, key.h);
    }

    // Draw C note labels
    gc.font = `${this.fontSize}px ${this.theme.font || 'monospace'}`;
    gc.fillStyle = color(this.theme.scaleText).toString('#rrggbb');
    gc.textAlign = 'center';
    gc.textBaseline = 'bottom';
    for (const key of this._keys) {
      if (!key.isBlack && (key.midi % 12) === 0) {
        const labelX = key.x + key.w / 2;
        const labelY = key.y + key.h - 4;
        gc.fillText(key.note, labelX, labelY);
      }
    }

    gc.restore();

    if (this._isDisabled()) this._drawDisabled(x, y, w, h);
  }

  _hitKey(mx, my) {
    // Check black keys first (higher z-order)
    for (const key of this._keys) {
      if (!key.isBlack) continue;
      if (mx >= key.x && mx < key.x + key.w && my >= key.y && my < key.y + key.h) {
        return key.midi;
      }
    }
    // Check white keys
    for (const key of this._keys) {
      if (key.isBlack) continue;
      if (mx >= key.x && mx < key.x + key.w && my >= key.y && my < key.y + key.h) {
        return key.midi;
      }
    }
    return -1;
  }

  mouseMoved() {
    const mx = this._mx();
    const my = this._my();
    this._hovered = mx >= this.x && mx <= this.x + this.width && my >= this.y && my <= this.y + this.height;

    const prevHovered = this._hoveredMidi;
    if (this._hovered && !this._pressedMidi) {
      const midi = this._hitKey(mx, my);
      this._hoveredMidi = midi >= 0 ? midi : null;
    } else {
      this._hoveredMidi = null;
    }

    if (prevHovered !== this._hoveredMidi && !this._isDisabled()) {
      if (this._hoveredMidi !== null)  this._emit('hover', this._noteInfo(this._hoveredMidi, 'highlight'), this);
      else if (prevHovered !== null)   this._emit('hover', this._noteInfo(prevHovered, 'off'), this);
    }
  }

  _noteInfo(midi, state) {
    return { note: this._midiToNote(midi), midi, freq: this._midiToFreq(midi),
             octave: Math.floor(midi / 12) - 1, state };
  }

  mousePressed() {
    if (!this._hovered) return;
    const mx = this._mx();
    const my = this._my();
    const midi = this._hitKey(mx, my);
    if (midi === -1) return;

    // Clear hover when pressing
    this._hoveredMidi = null;
    this._pressedMidi = midi;
    this._value = this._noteInfo(midi, 'on');
    this._firePress();
    this._fireChange();
  }

  mouseReleased() {
    if (this._pressedMidi !== null) {
      const midi = this._pressedMidi;
      this._pressedMidi = null;
      this._value = this._noteInfo(midi, 'off');
      this._fireChange();
      this._fireRelease();
    }
  }

  mouseWheel(e) {
    return false; // suppress scroll
  }

  _cloneOpts() {
    return {
      x: this._x,
      y: this._y,
      label: this.label,
      theme: this.theme,
      width: this.width,
      height: this.height,
      fontSize: this.fontSize,
      padding: this.padding,
      firstNote: this._midiToNote(this._firstMidi),
      noteCount: this._noteCount,
      highlightedNotes: Array.from(this._highlightSet).map(m => this._midiToNote(m)),
    };
  }
}

window.ListView = ListView;
window.GridView = GridView;
window.HeatMapView = HeatMapView;
window.PianoPad = PianoPad;

// ─── Guards ──────────────────────────────────────────────────────────────────
// Every class's own draw and mouse methods skip hidden and destroyed controls,
// and ignore input while disabled (see _pcGuard).

const _PC_CLASSES = {
  AnalogSlider, Dial, Switch, VUMeter, XYPad, VUDial, LEDMeter, ADSRDisplay,
  LFO, Selector, MultiSlider, MultiDial, GridPad, TagSelector, SliderSelector,
  RangeSlider, Panel, Bevel, MessageDialog, InputDialog, IconButton, Menu,
  PopupMenu, Markup, StatusPanel, ModalPanel, ConsolePanel, TimeGraphPanel,
  ListView, GridView, HeatMapView, PianoPad,
};
for (const cls of [ProControl, ...Object.values(_PC_CLASSES)]) _pcGuard(cls);

// ─── loadPanel ───────────────────────────────────────────────────────────────
// loadPanel(data) builds a Panel from an interface description:
//   { libraries?: { procontrols: '0.10.0' }, width, height, label?, x?, y?,
//     elements: [{ type, lib?, name, x, y, width?, height?, ...options,
//     disabled?, hidden?, events?: [{ on: 'change', call: 'fnName' }] }] }
// `libraries` is ignored. `lib` is not passed to the constructor. An element
// whose type isn't a ProControls class, and which names a lib, warns that
// the library isn't loaded. Files with no lib work as before.
// loadPanel('name') reads ProControls.panels['name'] first (synchronously);
// otherwise it fetches interfaces/name.interface.json and returns a promise,
// so `await loadPanel('name')` works either way. Angles in files are degrees.

const _pcPanelFiles = {};

function _pcPanelPath(name) { return `interfaces/${name}.interface.json`; }

function _pcParsePanel(text, where) {
  if (typeof text !== 'string') return text;
  try { return JSON.parse(text); }
  catch (e) {
    _pcError(`the interface ${where} is not valid JSON (${e.message}). Check the file for a missing comma or bracket.`, `json:${where}`, e);
    return null;
  }
}

function _pcCallByName(fnName, event, where) {
  return function (...args) {
    const inst = _pcInstance();
    const fn = (typeof window !== 'undefined' && typeof window[fnName] === 'function') ? window[fnName]
             : (inst && typeof inst[fnName] === 'function') ? inst[fnName].bind(inst) : null;
    if (!fn) {
      _pcWarn(`${where} calls '${fnName}' on ${event}, but the sketch has no function with that name. Define function ${fnName}(value, control) { … } in your sketch.`,
        `call:${fnName}`);
      return;
    }
    return fn.apply(this, args);
  };
}

function _pcBuildPanel(data, where) {
  if (!data || typeof data !== 'object') {
    _pcWarn(`loadPanel() needs an interface object or a file name, such as loadPanel('mixer'). Got ${data === null ? 'null' : typeof data}.`, 'loadpanel-arg');
    return null;
  }
  // data.libraries names versions of power5 libraries. This builder only
  // makes ProControls elements; a missing library is reported per element.
  const panel = new Panel({
    x: data.x ?? 0, y: data.y ?? 0,
    width: data.width ?? 300, height: data.height ?? 200,
    label: data.label, name: data.name,
  });
  const toMode = deg => _pcIsDegrees() ? deg : deg * Math.PI / 180;
  for (const el of data.elements ?? []) {
    if (!el || typeof el !== 'object') continue;
    const cls = _PC_CLASSES[el.type];
    if (!cls) {
      if (el.lib) {
        _pcWarn(`the interface ${where} has a ${el.type} from the library '${el.lib}', which isn't loaded, so it was skipped. Add its script tag to index.html.`,
          `loadlib:${el.lib}:${el.type}`);
      } else {
        const near = _pcSuggest(String(el.type), Object.keys(_PC_CLASSES));
        _pcWarn(`the interface ${where} has an element of type '${el.type}', which ProControls doesn't know, so it was skipped.${near ? ` Did you mean '${near}'?` : ' Use a ProControls class name, such as AnalogSlider.'}`,
          `loadtype:${el.type}`);
      }
      continue;
    }
    const { type, events, hidden, lib, ...opts } = el;
    for (const [k, p] of Object.entries(cls.properties ?? {})) {
      if (p.kind === 'angle' && typeof opts[k] === 'number') opts[k] = toMode(opts[k]);
    }
    if (hidden) opts.visible = false;
    let ctrl;
    try { ctrl = new cls(opts); }
    catch (e) {
      _pcError(`the ${type} '${el.name ?? ''}' in ${where} could not be made (${e.message}), so it was skipped. Check its options.`, `loadmake:${where}:${el.name}`, e);
      continue;
    }
    panel.add(ctrl);
    for (const ev of events ?? []) {
      if (!ev || !ev.on || !ev.call) continue;
      ctrl.on(ev.on, _pcCallByName(ev.call, ev.on, `${_pcWho(ctrl)} in ${where}`));
    }
  }
  return panel;
}

function loadPanel(data) {
  if (typeof data !== 'string') return _pcBuildPanel(data, 'passed to loadPanel()');
  const name = data.replace(/\.interface\.json$/, '').replace(/^interfaces\//, '');
  const path = _pcPanelPath(name);
  for (const key of [data, name, path]) {
    if (_pcPanelFiles[key] !== undefined) return _pcBuildPanel(_pcParsePanel(_pcPanelFiles[key], `'${name}'`), `'${name}'`);
  }
  if (typeof fetch !== 'function') {
    _pcWarn(`loadPanel('${name}') could not fetch ${path} here. Put the file's text in ProControls.panels['${name}'] first.`, `nofetch:${name}`);
    return Promise.resolve(null);
  }
  return fetch(path)
    .then(r => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      return r.text();
    })
    .then(text => _pcBuildPanel(_pcParsePanel(text, `'${name}'`), `'${name}'`))
    .catch(e => {
      _pcWarn(`loadPanel('${name}') could not read ${path} (${e.message}). Check that the file exists next to your sketch, in a folder called interfaces.`, `fetch:${name}`);
      return null;
    });
}

// ─── ProControls namespace ───────────────────────────────────────────────────
// The main way in: ProControls.style, .background(), .draw(), .reset(),
// .panels and .loadPanel(). The older globals (ControlStyle,
// proControlBackground, proControlReset) keep working as aliases.

const ProControls = {
  version: '0.10.0',
  get style() { return ControlStyle; },
  set style(v) {
    if (!(v in ProControlThemes)) {
      _pcWarn(`there is no style '${v}', so the style was not changed. Use one of: ${Object.keys(ProControlThemes).join(', ')}.`, `style:${v}`);
      return;
    }
    ControlStyle = v;
  },
  themes: ProControlThemes,
  classes: _PC_CLASSES,
  panels: _pcPanelFiles,
  background: proControlBackground,
  draw: _pcDrawAll,
  reset: proControlReset,
  loadPanel,
};

window.ProControls = ProControls;
window.loadPanel = loadPanel;

// power5.cc reads this to list controls in the Interface designer.
// Push the live classes object, so a control added later
// (ProControls.classes.Knob = Knob) shows up too. A sketch that never
// loads power5 is unchanged: this only appends one plain record.
(window.power5Libraries = window.power5Libraries || []).push({
  id: 'procontrols',
  name: 'ProControls',
  version: ProControls.version,
  docs: 'https://procontrols.org',
  controls: ProControls.classes,
});
