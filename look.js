// node look.js    (needs Playwright, which is not part of the tool)
// Does every item and a series of packages in a real browser and saves pictures in shots/.
// Fails on an error in the program, a refused connection, a wrong score or a page that is wider than the screen.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const TOOL = require('./tool.js');
const views = [['nl-NL', 'light', 1280, 900], ['en-GB', 'dark', 1280, 900], ['nl-NL', 'dark', 390, 844], ['en-GB', 'light', 390, 844]];
(async () => {
  execFileSync(process.execPath, [`${__dirname}/build.js`]);
  const browser = await chromium.launch(), problems = [];
  await Promise.all(views.map(async ([locale, colorScheme, width, height]) => {
    const name = `${locale.slice(0, 2)}-${colorScheme}-${width}`;
    const context = await browser.newContext({ locale, colorScheme, viewport: { width, height }, deviceScaleFactor: 1 });
    await context.route(/^https?:/, (r) => r.abort()); // no real requests during a test
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const check = (ok, what) => { if (!ok) problems.push(`${name}: ${what}`); };
    page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) problems.push(`${name}: ${m.text()}`); });
    await page.goto(`file://${__dirname}/dist/${TOOL.file}`);
    const fits = async (part) => { const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(over <= 0, `${part}: ${over} px too wide`); };
    const shot = async (part) => { await fits(part); await page.screenshot({ path: `${__dirname}/shots/${name}-${part}.png`, fullPage: true }); };
    const ids = await page.evaluate(() => ITEMS.map((i) => i.id));
    // Every item with the right answers; the last two also with wrong ones.
    const answer = async (wrong) => {
      const parts = await page.evaluate(() => Pack.parts(item));
      for (const p of parts) {
        const value = await page.evaluate(([part, bad]) => order[part].find((k) => Pack.right(item, part, k) !== bad), [p, wrong]);
        await page.locator(`input[name=${p}][value=${value}]`).check();
      }
      await page.click('#go');
      return parts.length;
    };
    for (const id of ids) {
      await page.evaluate((x) => { openItem(x); render(); }, id);
      check(await page.locator('#go').isDisabled(), `${id}: can be sealed while empty`);
      if (id === 'shirt') await shot('pack-open');
      await answer(false);
      check(await page.locator('.field.bad').count() === 0 && await page.locator('.field.good').count() > 0, `${id}: right answers not accepted`);
      await fits(id);
      if (['shirt', 'carpet', 'blood'].includes(id)) await shot(`pack-${id}`);
    }
    check(await page.locator('.count').textContent().then((x) => x.includes(`${ids.length} `)), 'progress is not complete');
    for (const id of ['petrolshirt', 'knife']) {
      await page.evaluate((x) => { openItem(x); render(); }, id);
      const n = await answer(true);
      check(await page.locator('.field.bad').count() === n, `${id}: wrong answers were accepted`);
      await shot(`pack-${id}-wrong`);
    }
    // Sources that contradict each other: right, with the difference explained.
    await page.evaluate(() => { openItem('hair'); render(); });
    await page.locator('input[name=pack][value=envelope]').check(); await page.locator('input[name=why][value=small]').check(); await page.click('#go');
    check(await page.locator('.field.bad').count() === 0 && (await page.locator('.field.good').first().textContent()).includes('OSAC'), 'the difference between sources is not explained');
    await shot('pack-hair-split');
    check(await page.evaluate(() => document.activeElement.id) === 'verdict', 'the keyboard lost its place');
    await page.click('#go');
    check(['petrolshirt', 'knife'].includes(await page.evaluate(() => item.id)), 'a wrong item does not come back');
    // Keyboard only: the first choice with the space bar.
    await page.locator('fieldset input').first().focus(); await page.keyboard.press('Space');
    check(await page.evaluate(() => Object.keys(given).length) === 1, 'keyboard: nothing chosen');

    await page.click('[data-mode=check]');
    let good = 0;
    for (let k = 0; k < 30; k++) {
      const code = `C-${String(k * 37).padStart(4, '0')}`;
      await page.fill('#code', code); await page.press('#code', 'Enter');
      check(await page.evaluate(() => box.code) === code, `${code} did not open`);
      const faults = await page.evaluate(() => box.faults);
      for (const f of faults) await page.locator(`.faults input[value=${f}]`).check();
      if (k < 6) await shot(`check-${code}`);
      await page.click('#go');
      check(await page.locator('.faults li.bad').count() === 0 && await page.locator('.faults li.good').count() === faults.length, `${code}: not everything was right`);
      if (k < 6) await shot(`check-${code}-done`); else await fits(code);
      good++;
    }
    check(await page.evaluate(() => recall('checks')[0]) === good, 'wrong count of packages');
    await page.fill('#code', 'X9'); await page.press('#code', 'Enter');
    check((await page.locator('#status').textContent()).includes('C-4821'), 'no message for a bad code');

    await page.click('[data-mode=list]');
    check(await page.locator('article').count() === ids.length, 'items are missing in the list');
    await shot('list');
    await page.fill('#search', locale === 'nl-NL' ? 'benzine' : 'petrol');
    const hits = await page.locator('article').count();
    check(hits > 0 && hits < 8, `search gives ${hits}`);
    await page.fill('#search', 'qqq');
    check(await page.locator('article').count() === 0, 'search for nonsense gives a hit');
    await page.click('#help');
    await page.screenshot({ path: `${__dirname}/shots/${name}-help.png` });
    await context.close();
  }));
  await browser.close();
  console.log(problems.length ? problems.join('\n') : 'No problems. Now look at the pictures in shots/.');
  process.exitCode = problems.length ? 1 : 0;
})();
