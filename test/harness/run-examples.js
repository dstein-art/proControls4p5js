// Runs every live example from the docs pages (and every DEFAULTS entry in
// docs/example.html) on p5 1.x and 2.x, pokes the canvas with the mouse, and
// reports page errors, failed example code and ProControls warnings.
//   node run-examples.js [1|2|both] [filterRegex]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { serve, ROOT } = require('./server');

const PORT = +process.env.PORT || 8771;
const which = process.argv[2] || 'both';
const filter = process.argv[3] ? new RegExp(process.argv[3]) : null;

function decode(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

function collect() {
  const out = [];
  const docs = path.join(ROOT, 'docs');
  for (const f of fs.readdirSync(docs).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(docs, f), 'utf8');
    const re = /<textarea class="live-code"[^>]*>([\s\S]*?)<\/textarea>[\s\S]*?example\.html\?c=([\w-]+)/g;
    let m, i = 0;
    while ((m = re.exec(html))) out.push({ id: `${f}#${++i}`, c: m[2], code: decode(m[1]) });
  }
  const ex = fs.readFileSync(path.join(docs, 'example.html'), 'utf8');
  const keys = [...ex.matchAll(/^  (\w+):\s*`/gm)].map(m => m[1]);
  for (const k of keys) out.push({ id: `DEFAULTS.${k}`, c: k, code: null });
  return filter ? out.filter(e => filter.test(e.id)) : out;
}

async function runOne(browser, v, ex) {
  const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
  const errors = [], warns = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => {
    const t = m.text();
    if (/Failed to load resource|AudioContext/.test(t)) return;
    if (m.type() === 'error') errors.push('console.error: ' + t);
    else if (t.startsWith('[example]')) errors.push(t);
    else if (/ProControls/.test(t) && m.type() === 'warning') warns.push(t);
  });
  await page.route(/p5(\.min)?\.js$/, r => r.fulfill({ path: path.join(__dirname, `node_modules/p5v${v}/lib/p5.js`) }));
  await page.route(/p5\.sound/, r => r.fulfill({ body: v === 2 ? '' : fs.readFileSync(path.join(__dirname, 'node_modules/p5v1/lib/addons/p5.sound.js'), 'utf8'), contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)|favicon/, r => r.fulfill({ body: '' }));
  if (process.env.LIB) await page.route(/\/ProControls\.js$/, r => r.fulfill({ path: path.resolve(process.env.LIB) }));
  // Run the example as the page's first and only runCode(): p5 2.x can't
  // restart a global-mode sketch after remove().
  await page.route(/\/docs\/example\.html/, async r => {
    const res = await r.fetch();
    const body = (await res.text()).replace("runCode(DEFAULTS[CTRL] || '');", "runCode(window.__CODE ?? (DEFAULTS[CTRL] || ''));");
    r.fulfill({ response: res, body });
  });
  if (ex.code !== null) await page.addInitScript(code => { window.__CODE = code; }, ex.code);
  await page.goto(`http://localhost:${PORT}/docs/example.html?c=${ex.c}`);
  await page.waitForTimeout(700);
  if (process.env.SHOTS) {
    fs.mkdirSync(process.env.SHOTS, { recursive: true });
    await page.screenshot({ path: path.join(process.env.SHOTS, `p5v${v}-${ex.id.replace(/[^\w.-]+/g, '_')}.png`) });
  }
  // Poke the canvas: hover, click, drag across a grid of points.
  const box = await page.evaluate(() => { const c = document.querySelector('canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  if (box) {
    for (let gy = 0.15; gy < 1; gy += 0.23) {
      for (let gx = 0.15; gx < 1; gx += 0.23) {
        const x = box.x + gx * box.w, y = box.y + gy * box.h;
        await page.mouse.move(x, y);
        await page.waitForTimeout(25);
        await page.mouse.down();
        await page.waitForTimeout(40);
        await page.mouse.move(x + 6, y - 12, { steps: 2 });
        await page.waitForTimeout(40);
        await page.mouse.up();
        await page.waitForTimeout(25);
      }
    }
    await page.waitForTimeout(150);
  } else {
    errors.push('no canvas');
  }
  await page.close();
  return { errors, warns };
}

(async () => {
  const srv = await serve(PORT);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const versions = which === 'both' ? [1, 2] : [+which];
  const list = collect();
  let failed = 0;
  const report = {};
  for (const v of versions) {
    const queue = [...list];
    const workers = Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const ex = queue.shift();
        const r = await runOne(browser, v, ex).catch(e => ({ errors: ['harness: ' + e.message], warns: [] }));
        const uniq = a => [...new Set(a)];
        if (r.errors.length || r.warns.length) report[`p5 ${v} ${ex.id}`] = { errors: uniq(r.errors).slice(0, 5), warns: uniq(r.warns).slice(0, 5) };
        if (r.errors.length) failed++;
      }
    });
    await Promise.all(workers);
  }
  fs.writeFileSync(path.join(__dirname, process.env.REPORT || 'report.json'), JSON.stringify(report, null, 2));
  for (const [k, r] of Object.entries(report)) {
    console.log(k);
    for (const e of r.errors) console.log('   ERR  ' + e.slice(0, 220));
    for (const w of r.warns) console.log('   WARN ' + w.slice(0, 220));
  }
  console.log(`\n${list.length} examples x ${versions.length} p5 versions, ${failed} with errors`);
  await browser.close();
  srv.close();
})();
