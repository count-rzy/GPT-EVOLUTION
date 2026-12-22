// node qa/motion.cjs — test the static files, including interrupted transitions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function driver() {
  if (process.env.PLAYWRIGHT_CORE_PATH) return require(process.env.PLAYWRIGHT_CORE_PATH);
  for (const name of ['playwright-core', 'playwright']) {
    try { return require(name); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  if (process.platform === 'win32') {
    const apps = path.join(process.env.ProgramFiles, 'WindowsApps');
    for (const entry of fs.readdirSync(apps).sort().reverse()) {
      const dir = path.join(apps, entry, 'dependencies/node/node_modules/playwright-core');
      if (entry.startsWith('OpenAI.CodexPrimaryRuntime.') && fs.existsSync(dir)) return require(dir);
    }
  }
  throw Error('Set PLAYWRIGHT_CORE_PATH to the installed Playwright directory.');
}

const cache = path.join(require('node:os').homedir(), 'AppData/Local/ms-playwright');
if (fs.existsSync(cache)) process.env.PLAYWRIGHT_BROWSERS_PATH ||= cache;
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function check(browser, width, height) {
  const touch = width < 600;
  const page = await browser.newPage({
    viewport: {width, height}, hasTouch: touch, isMobile: touch, reducedMotion: 'no-preference',
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const activate = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const camera = () => page.locator('#camera').evaluate(el => getComputedStyle(el).transform);
  async function centerMarker(selector) {
    await page.locator(selector).evaluate(link => link.scrollIntoView({block:'center', behavior:'instant'}));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForFunction(() => document.getAnimations().length === 0);
    return page.evaluate(() => scrollY);
  }
  async function checkPosition(expected, reason) {
    const actual = await page.evaluate(() => scrollY);
    assert.ok(Math.abs(actual - expected) <= 3, reason + ': expected scrollY ' + expected + ', got ' + actual);
  }
  // Check the computed transform, not the target already written to inline style.
  async function settled(hash, heading, expected) {
    await page.waitForURL(url + hash);
    await page.waitForFunction(() => {
      const el = document.querySelector('#camera');
      if (document.getAnimations().length) return false;
      const matrix = t => !t || t === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(t);
      const actual = matrix(getComputedStyle(el).transform);
      const target = matrix(el.style.transform);
      return ['a','d','e','f'].every(k => Math.abs(target[k]-actual[k]) < .01);
    }, undefined, {timeout: 2000});
    const landed = await camera();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await camera(),landed,hash + ' camera still moving');
    assert.equal(await page.locator('#dossier').isVisible(), !!heading, hash);
    assert.equal(await page.locator('#generation').isVisible(), hash === '#gpt-5.6', hash);
    if (heading) assert.equal(await page.locator('#model-title').innerText(), heading);
    const actual = await camera();
    if (expected !== undefined) assert.equal(actual, expected, hash + ' camera restoration');
    return actual;
  }

  await page.goto(url+'#map');
  await page.evaluate(() => document.fonts.ready);
  const home = await settled('#map');
  const origin = await centerMarker('#nodes [data-node="5.6"]');
  await activate('#nodes [data-node="5.6"]');
  const generation = await settled('#gpt-5.6');
  await activate('#generation [data-model="gpt-5.6-luna"]');
  const luna = await settled('#gpt-5.6-luna', 'Luna');
  await activate('#dossier [data-model="gpt-5.6-terra"]');
  const terra = await settled('#gpt-5.6-terra', 'Terra');
  assert.equal(new Set([home, generation, luna, terra]).size, 4,
    JSON.stringify({width,home,generation,luna,terra,errors}));
  await activate('.back');
  await settled('#map', null, home);
  await checkPosition(origin, 'Return after changing models');
  await page.goBack();
  await settled('#gpt-5.6-terra', 'Terra', terra);
  await page.goBack();
  await settled('#gpt-5.6-luna', 'Luna', luna);
  await page.goForward();
  await settled('#gpt-5.6-terra', 'Terra', terra);
  await page.goForward();
  await settled('#map', null, home);
  await checkPosition(origin, 'Forward to map');

  const deep = '#nodes [data-model="gpt-6.1-terra"]';
  const before = await centerMarker(deep);
  assert.ok(before > height, 'Expected GPT-6.1 Terra beneath the first viewport');
  await activate(deep);
  const deepCamera = await settled('#gpt-6.1-terra', 'Terra');
  await page.goBack();
  await settled('#map', null, home);
  await checkPosition(before, 'Back to deep position');
  await page.goForward();
  await settled('#gpt-6.1-terra', 'Terra', deepCamera);
  await activate('.back');
  await settled('#map', null, home);
  await checkPosition(before, 'Return to deep position');

  async function interruptible() {
    await centerMarker('#nodes [data-model="gpt-5.6-luna"]');
    await activate('#nodes [data-model="gpt-5.6-luna"]');
    await page.waitForTimeout(120);
    const midway = await camera();
    assert.ok(midway !== home && midway !== luna, 'Expected intermediate camera position: ' + midway);
  }
  await interruptible();
  await activate('.back');
  await settled('#map', null, home);
  await interruptible();
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await camera(), luna, 'Reduce motion during navigation must settle the camera');
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await activate('.back');
  assert.equal(await camera(), home);
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await settled('#map', null, home);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS file:// ' + width + '×' + height + ' navigation, history, interruption, reduced motion');
}

(async () => {
  const browser = await driver().chromium.launch({
    headless:true, args:['--no-proxy-server'], executablePath:process.env.CHROMIUM_PATH,
  });
  try {
    await check(browser, 1440, 900);
    await check(browser, 390, 844);
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode = 1;});
