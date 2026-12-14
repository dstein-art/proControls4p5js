// Search box in the docs nav. A match opens the topic page and the hash
// scrolls to that section (Bevel → panelsHelp.html#bevel).
(function () {
  var nav = document.querySelector("nav");
  if (!nav || nav.querySelector(".pc-search")) return;
  if (!nav.querySelector('a[href="license.html"], a[href="docs/license.html"]')) return;

  var scriptSrc = (document.currentScript && document.currentScript.src) || "";
  var scriptDir = scriptSrc.replace(/[^/]*$/, "");
  var pageDir = location.href.replace(/[^/]*$/, "");
  var root = scriptDir.indexOf(pageDir) === 0 ? scriptDir.slice(pageDir.length) : "";

  // name, page#hash, group, one line, extra words
  var INDEX = [
    ["AnalogSlider", "slidersHelp.html#slider", "Sliders & Dials", "A vertical fader with an optional scale and readout.", "fader slider volume"],
    ["MultiSlider", "slidersHelp.html#multislider", "Sliders & Dials", "Several faders that share one range.", "faders bank"],
    ["RangeSlider", "slidersHelp.html#rangeslider", "Sliders & Dials", "Two caps on one track. The value is { low, high }.", "range low high"],
    ["Dial", "slidersHelp.html#dial", "Sliders & Dials", "A knob. Drag up and down to turn it.", "knob dial"],
    ["MultiDial", "slidersHelp.html#multidial", "Sliders & Dials", "Several knobs in a row.", "knobs bank"],
    ["IconButton", "buttonsHelp.html#iconButton", "Buttons & Pads", "A square button with a Material icon.", "button icon"],
    ["XYPad", "buttonsHelp.html#xypad", "Buttons & Pads", "A pad. Its value is { x, y }.", "pad joystick xy"],
    ["GridPad", "buttonsHelp.html#gridpad", "Buttons & Pads", "A grid of cells: toggles, radio, or a step sequencer.", "grid sequencer pads"],
    ["PianoPad", "buttonsHelp.html#piano", "Buttons & Pads", "A piano keyboard. The value is the last key.", "piano keyboard midi"],
    ["Switch", "selectorsHelp.html#switch", "Selectors", "A two-state rocker, or a column of states.", "toggle on off"],
    ["Selector", "selectorsHelp.html#selector", "Selectors", "Steps through a list of options.", "options choice"],
    ["TagSelector", "selectorsHelp.html#tagSelector", "Selectors", "Words you can turn on and off.", "tags pills"],
    ["SliderSelector", "selectorsHelp.html#sliderSelector", "Selectors", "A fader that snaps to named options.", "options fader"],
    ["Panel", "panelsHelp.html#panel", "Panel", "A window that holds other controls.", "window group container"],
    ["loadPanel", "panelsHelp.html#loadPanel", "Panel", "Builds a panel from an interface description or a file.", "interface json"],
    ["ModalPanel", "panelsHelp.html#modalPanel", "Panel", "A dialog you fill with controls and open from code.", "dialog modal"],
    ["Bevel", "panelsHelp.html#bevel", "Panel", "A decorative line. x is vertical, y is horizontal.", "line divider rule"],
    ["MessageDialog", "panelsHelp.html#messageDialog", "Panel", "A small dialog with a message and buttons.", "dialog alert message"],
    ["InputDialog", "panelsHelp.html#inputDialog", "Panel", "A dialog with a text field.", "dialog prompt input"],
    ["Menu", "menusHelp.html#menu", "Menus", "A menu bar. A choice is { label, path }.", "menubar"],
    ["PopupMenu", "menusHelp.html#popupMenu", "Menus", "A floating menu opened from code.", "context popup"],
    ["VUMeter", "displaysHelp.html#vumeter", "Displays", "A segmented level meter.", "meter vu level"],
    ["VUDial", "displaysHelp.html#vudial", "Displays", "A round level meter.", "meter vu dial"],
    ["LEDMeter", "displaysHelp.html#ledmeter", "Displays", "A seven-segment readout.", "led digits"],
    ["ADSRDisplay", "displaysHelp.html#adsr", "Displays", "An envelope graph. editable: true adds drag knobs.", "adsr envelope"],
    ["Markup", "displaysHelp.html#markup", "Displays", "A panel of wiki-style text.", "text markup"],
    ["ConsolePanel", "displaysHelp.html#consolePanel", "Displays", "Copies console messages into a panel.", "log console errors"],
    ["TimeGraphPanel", "displaysHelp.html#timeGraphPanel", "Displays", "A scrolling chart. Push numbers to draw lines.", "graph plot chart"],
    ["StatusPanel", "displaysHelp.html#statusPanel", "Displays", "A bar of frame rate and how many controls are on the canvas.", "fps status"],
    ["ListView", "displaysHelp.html#listView", "Displays", "A scrolling list. The value is the selected row.", "list rows"],
    ["GridView", "displaysHelp.html#gridView", "Displays", "A table of objects.", "table columns"],
    ["HeatMapView", "displaysHelp.html#heatMapView", "Displays", "Blocks sized and colored from fields in your rows.", "treemap heatmap"],
    ["ProControls", "advancedHelp.html#namespace", "Advanced", "style, background(), draw(), reset(), version, and loadPanel().", "namespace"],
    ["bind", "advancedHelp.html#data-binding", "Advanced", "Keep a control and a field on your data in step.", "binding data"],
    ["Saving data", "advancedHelp.html#saving-data", "Advanced", "Read the values back out of a panel.", "save json"],
    ["Themes", "advancedHelp.html#themes", "Advanced", "black, stainless, white, brushed, red, blue, yellow, dimpled.", "style theme"],
    ["Events", "advancedHelp.html#events", "Advanced", "on(), off(), and once(). change, release, and press.", "on off once callback"],
    ["Names", "advancedHelp.html#names", "Advanced", "Default names are lowerCamel. Every control has .value.", "value name"],
    ["show / hide", "advancedHelp.html#visibility", "Advanced", "visible, disabled, show(), hide(), and destroy().", "visible disabled destroy remove"],
    ["Drawing order", "advancedHelp.html#drawing", "Advanced", "Controls draw after draw(). ProControls.draw() puts them under your art.", "draw background"],
    ["step", "advancedHelp.html#step-angles", "Advanced", "step snaps a value. Angles follow the sketch's angleMode.", "angle decimals"],
    ["properties", "advancedHelp.html#properties", "Advanced", "static properties and events, for an interface designer.", "designer"],
    ["power5", "advancedHelp.html#power5", "Advanced", "static about, ports, and the power5Libraries entry.", "about ports library"],
    ["Interface file", "advancedHelp.html#load-panel", "Advanced", "The loadPanel file format, including lib and libraries.", "json interface"],
    ["Messages", "advancedHelp.html#messages", "Advanced", "A warning says what went wrong, then what to do, and shows once.", "warning console"],
    ["LFO", "advancedHelp.html#lfo", "Advanced", "A low-frequency oscillator with a live scope.", "oscillator modulate"],
    ["Getting Started", "gettingStarted.html", "Guides", "Script tags, a first sketch, and the common options.", "setup install"],
    ["Upgrading to 0.9", "upgrading.html", "Guides", "What changed from 0.8, with before-and-after code.", "upgrade migrate breaking"],
    ["Sliders tutorial", "slidersTutorial.html", "Guides", "A walkthrough of faders, dials, and the range slider.", "tutorial"],
    ["Buttons tutorial", "buttonsTutorial.html", "Guides", "A walkthrough of buttons, the XY pad, the grid, and the piano.", "tutorial"],
    ["Selectors tutorial", "selectorsTutorial.html", "Guides", "A walkthrough of the switch and the selectors.", "tutorial"],
    ["Panels tutorial", "panelsTutorial.html", "Guides", "A walkthrough of panels, dialogs, and bevels.", "tutorial"],
    ["Menus tutorial", "menusTutorial.html", "Guides", "A walkthrough of the menu bar and the popup menu.", "tutorial"],
    ["Displays tutorial", "displaysTutorial.html", "Guides", "A walkthrough of meters, the envelope, and the data views.", "tutorial"]
  ].map(function (row) {
    return { name: row[0], href: root + row[1], where: row[2], blurb: row[3], also: row[4] };
  });

  var css = document.createElement("style");
  css.textContent = [
    ".pc-search{position:relative;margin-left:auto;flex:0 1 210px;min-width:128px;}",
    ".pc-search input{width:100%;height:32px;box-sizing:border-box;font:13px/1.2 Inter,'Segoe UI',system-ui,sans-serif;",
    "color:var(--text,#1a1a22);background:var(--surface,#f4f4f6);border:1px solid var(--border,#e0e0e6);",
    "border-radius:6px;padding:0 10px 0 30px;",
    "background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666680' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5 21 21'/%3E%3C/svg%3E\");",
    "background-repeat:no-repeat;background-position:8px 50%;background-size:15px;}",
    ".pc-search input:focus{outline:none;background-color:#fff;border-color:var(--accent,#0077cc);box-shadow:0 0 0 3px #0077cc22;}",
    ".pc-search input::-webkit-search-cancel-button{display:none;}",
    ".pc-search kbd{position:absolute;right:8px;top:50%;transform:translateY(-50%);font:11px ui-monospace,Menlo,monospace;color:var(--muted,#666680);",
    "border:1px solid var(--border,#e0e0e6);border-radius:4px;padding:0 5px;background:#fff;pointer-events:none;}",
    ".pc-search input:focus+kbd{display:none;}",
    ".pc-pop{position:fixed;z-index:400;max-height:min(70vh,520px);overflow:auto;background:#fff;border:1px solid var(--border,#e0e0e6);",
    "border-radius:8px;box-shadow:0 16px 40px rgba(20,24,40,.16);padding:6px;}",
    ".pc-pop a{display:block;padding:8px 10px;border-radius:6px;text-decoration:none;color:var(--text,#1a1a22);}",
    ".pc-pop a:hover,.pc-pop a.is-on{background:var(--surface,#f4f4f6);}",
    ".pc-pop a.is-on{box-shadow:inset 3px 0 0 var(--accent,#0077cc);}",
    ".pc-pop .pc-top{display:flex;gap:10px;align-items:baseline;}",
    ".pc-pop .pc-name{font-weight:650;font-size:14px;}",
    ".pc-pop .pc-where{margin-left:auto;font-size:12px;color:var(--muted,#666680);white-space:nowrap;}",
    ".pc-pop .pc-blurb{display:block;margin-top:2px;font-size:12.5px;line-height:1.4;color:var(--muted,#666680);}",
    ".pc-pop mark{background:#0077cc22;color:inherit;border-radius:2px;}",
    ".pc-pop .pc-empty{margin:8px 10px;font-size:13px;color:var(--muted,#666680);}",
    "@media(max-width:900px){nav>.pc-search{display:flex!important;order:5;width:42%;max-width:200px;min-width:112px;margin-left:auto;}}",
    ".pc-search-hit{animation:pc-hit 1.8s ease;}",
    "@keyframes pc-hit{0%{background:#0077cc18;}100%{background:transparent;}}"
  ].join("");
  document.head.appendChild(css);

  var box = document.createElement("div");
  box.className = "pc-search";
  box.setAttribute("role", "search");
  box.innerHTML = '<label class="visually-hidden" for="pcSearch" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);">Search the API</label>' +
    '<input id="pcSearch" type="search" placeholder="Search API" autocomplete="off" spellcheck="false" aria-expanded="false" aria-controls="pcSearchPop">' +
    "<kbd>/</kbd>";
  nav.appendChild(box);
  var input = box.querySelector("input");
  var pop = document.createElement("div");
  pop.id = "pcSearchPop";
  pop.className = "pc-pop";
  pop.hidden = true;
  document.body.appendChild(pop);

  var selected = -1;

  function flat(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, ""); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function mark(text, terms) {
    var safe = esc(text);
    terms.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (t) {
      var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      safe = safe.replace(re, "\u0001$1\u0002");
    });
    return safe.replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
  }
  function score(item, terms) {
    var name = item.name.toLowerCase();
    var nameFlat = flat(item.name);
    var also = item.also.toLowerCase().split(/\s+/);
    var hay = (name + " " + item.where + " " + item.blurb + " " + item.also).toLowerCase();
    var s = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], tf = flat(t);
      var inName = name.indexOf(t) !== -1 || (tf && nameFlat.indexOf(tf) !== -1);
      var inAlso = also.indexOf(t) !== -1 || also.indexOf(tf) !== -1;
      if (!inName && !inAlso && hay.indexOf(t) === -1 && (!tf || flat(hay).indexOf(tf) === -1)) return 0;
      if (name === t || nameFlat === tf) s += 200;
      else if (name.indexOf(t) === 0 || (tf && nameFlat.indexOf(tf) === 0)) {
        // "Message" + "Dialog" ranks above "Messages": the next letter starts a new word.
        var next = item.name.charAt(t.length);
        s += (!next || next === " " || next !== next.toLowerCase()) ? 90 : 70;
      }
      else if (inName) s += 36;
      else if (inAlso) s += 28;
      else if (item.where.toLowerCase().indexOf(t) !== -1) s += 10;
      else s += 4;
    }
    return s;
  }
  function matches(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return INDEX.map(function (item) { return { item: item, s: score(item, terms) }; })
      .filter(function (o) { return o.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.item.name.length - b.item.name.length; })
      .slice(0, 8);
  }
  function close() {
    pop.hidden = true;
    input.setAttribute("aria-expanded", "false");
    selected = -1;
  }
  function place() {
    var r = input.getBoundingClientRect();
    var width = Math.min(420, window.innerWidth - 16);
    var left = Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8));
    pop.style.top = (r.bottom + 6) + "px";
    pop.style.left = left + "px";
    pop.style.width = width + "px";
  }
  function render() {
    var q = input.value.trim();
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { close(); return; }
    var found = matches(q);
    if (!found.length) {
      pop.innerHTML = '<p class="pc-empty">Nothing matches “' + esc(q) + "”.</p>";
    } else {
      pop.innerHTML = found.map(function (o) {
        var it = o.item;
        return '<a href="' + esc(it.href) + '"><span class="pc-top"><span class="pc-name">' + mark(it.name, terms) +
          '</span><span class="pc-where">' + esc(it.where) + '</span></span><span class="pc-blurb">' +
          mark(it.blurb, terms) + "</span></a>";
      }).join("");
    }
    place();
    pop.hidden = false;
    input.setAttribute("aria-expanded", "true");
    selected = -1;
  }
  function rows() { return pop.querySelectorAll("a"); }
  function move(d) {
    var list = rows();
    if (!list.length) return;
    if (selected >= 0 && list[selected]) list[selected].classList.remove("is-on");
    selected = (selected + d + list.length) % list.length;
    list[selected].classList.add("is-on");
    list[selected].scrollIntoView({ block: "nearest" });
  }
  function go(href) {
    var url = new URL(href, location.href);
    var same = url.pathname === location.pathname;
    if (same && url.hash) {
      var el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (location.hash !== url.hash) location.hash = url.hash;
      if (el) {
        el.scrollIntoView();
        el.classList.remove("pc-search-hit");
        void el.offsetWidth;
        el.classList.add("pc-search-hit");
      }
      input.value = "";
      close();
      input.blur();
      return;
    }
    location.href = url.href;
  }
  function openSelected() {
    var list = rows();
    var a = list[selected >= 0 ? selected : 0];
    if (a) go(a.getAttribute("href"));
  }

  input.addEventListener("input", render);
  input.addEventListener("focus", function () { if (input.value.trim()) render(); });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown") { ev.preventDefault(); if (pop.hidden) render(); move(1); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); move(-1); }
    else if (ev.key === "Enter") { ev.preventDefault(); if (pop.hidden) render(); openSelected(); }
    else if (ev.key === "Escape") { if (!pop.hidden) close(); else { input.value = ""; input.blur(); } }
  });
  pop.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
  pop.addEventListener("click", function (ev) {
    var a = ev.target.closest("a");
    if (!a) return;
    ev.preventDefault();
    go(a.getAttribute("href"));
  });
  document.addEventListener("click", function (ev) {
    if (!box.contains(ev.target) && !pop.contains(ev.target)) close();
  });
  window.addEventListener("resize", function () { if (!pop.hidden) place(); });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var el = document.activeElement, tag = el && el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || (el && el.isContentEditable)) return;
    ev.preventDefault();
    input.focus();
    input.select();
  });

  function flashHash() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    // Live examples above the target can resize while the page loads.
    el.scrollIntoView({ behavior: "instant", block: "start" });
    el.classList.add("pc-search-hit");
  }
  if (document.readyState === "complete") flashHash();
  else window.addEventListener("load", flashHash);
})();
