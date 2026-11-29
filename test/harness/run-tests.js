// Runs test/harness/tests/*.js on p5 1.x and 2.x.
//   node run-tests.js [1|2|both] [filterRegex]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { serve, ROOT } = require('./server');

const PORT = 8773;
const which = process.argv[2] || 'both';
const filter = process.argv[3] ? new RegExp(process.argv[3]) : null;

(async () => {
  const srv = await serve(PORT);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const tests = fs.readdirSync(path.join(__dirname, 'tests')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort()
    .filter(n => !filter || filter.test(n));
  let bad = 0;
  for (const v of which === 'both' ? [1, 2] : [+which]) {
    for (const name of tests) {
      const page = await browser.newPage({ viewport: { width: 600, height: 400 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      await page.route(/\/p5\.js$/, r => r.fulfill({ path: path.join(__dirname, `node_modules/p5v${v}/lib/p5.js`) }));
      await page.route(/\/ProControls\.js$/, r => r.fulfill({ path: path.join(ROOT, 'ProControls.js') }));
      await page.exposeFunction('__mouse', async (kind, x, y) => {
        if (kind === 'move') await page.mouse.move(x, y);
        else if (kind === 'down') { await page.mouse.move(x, y); await page.mouse.down(); }
        else if (kind === 'up') { await page.mouse.move(x, y); await page.mouse.up(); }
        else if (kind === 'wheel') { await page.mouse.move(x, y); await page.mouse.wheel(0, 100); }
      });
      await page.exposeFunction('__key', async k => { await page.keyboard.press(k); });
      await page.goto(`http://localhost:${PORT}/test/harness/test.html?t=${name}`);
      let res = null;
      try {
        await page.waitForFunction(() => window.__result, null, { timeout: 20000 });
        res = await page.evaluate(() => window.__result);
      } catch (e) { res = { pass: 0, fail: ['timed out'], log: [] }; }
      const fails = [...res.fail, ...errors.map(e => 'page error: ' + e)];
      if (fails.length) bad++;
      console.log(`${fails.length ? 'FAIL' : 'ok  '} p5 ${v} ${name} (${res.pass} checks)`);
      for (const f of fails) console.log('       ' + f.slice(0, 400));
      for (const l of res.log) console.log('       log: ' + l);
      await page.close();
    }
  }
  console.log(bad ? `\n${bad} failing` : '\nall passed');
  await browser.close();
  srv.close();
  process.exitCode = bad ? 1 : 0;
})();
