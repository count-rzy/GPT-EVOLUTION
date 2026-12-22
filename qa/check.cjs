// node qa/check.cjs — existing Playwright + Chromium, no project dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');

function playwrightPath() {
  if (process.env.PLAYWRIGHT_CORE_PATH) return process.env.PLAYWRIGHT_CORE_PATH;
  for (const name of ['playwright-core', 'playwright']) {
    try { return require.resolve(name); } catch { /* try the installed runtime */ }
  }
  if (process.platform === 'win32') {
    const apps = path.join(process.env.ProgramFiles, 'WindowsApps');
    const runtimes = fs.readdirSync(apps).filter(name => name.startsWith('OpenAI.CodexPrimaryRuntime.'));
    for (const runtime of runtimes.sort().reverse()) {
      const dir = path.join(apps, runtime, 'dependencies/node/node_modules/playwright-core');
      if (fs.existsSync(dir)) return dir;
    }
  }
  throw new Error('Set PLAYWRIGHT_CORE_PATH to the installed playwright-core directory.');
}

// In an AppContainer LOCALAPPDATA may point at a different browser cache.
const cache = path.join(os.homedir(), 'AppData/Local/ms-playwright');
if (process.platform === 'win32' && fs.existsSync(cache)) process.env.PLAYWRIGHT_BROWSERS_PATH ||= cache;
const playwright = require(playwrightPath());
const engine = process.env.BROWSER_ENGINE || 'chromium';
const prefix = '/gpt-evolution/';
// Independent expectations, including the unreleased entry and legacy #astra link.
const branches = new Map([
  ['5.6', ['gpt-5.6-luna', 'gpt-5.6-terra', 'gpt-5.6-sol']],
  ['6', ['gpt-6-luna', 'gpt-6-sol', 'gpt-6-astra']],
  ['6.1', ['gpt-6.1-terra', 'gpt-6.1-sol', 'archive-6.1-astra']],
  ['6.2', ['gpt-6.2-sol', 'gpt-6.2-astra']],
  ['6.3', ['gpt-6.3-astra']],
]);
const ids = [...branches.values()].flat();
const latest = 'gpt-6.3-astra';
const route = id => id === latest ? '#astra' : '#' + id;
const byHash = new Map(ids.map(id => [route(id), id]));
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp',
};

function serve(req, res) {
  const { pathname } = new URL(req.url, 'http://127.0.0.1');
  if (pathname === '/favicon.ico') return res.writeHead(204).end();
  const file = pathname.slice(prefix.length) || 'index.html';
  const type = types[path.extname(file)];
  if (!pathname.startsWith(prefix) || !/^(?:[\w-]+\/)*[\w.-]+$/.test(file) || !type) {
    return res.writeHead(404).end();
  }
  fs.readFile(path.join(__dirname, '..', file), (err, data) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': type }).end(data);
  });
}

async function check(browser, url, width, height, reducedMotion) {
  const touch = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch && engine !== 'firefox', hasTouch: touch, reducedMotion });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', r => {
    if (!r.url().startsWith(url)) errors.push('Unexpected request outside static site: ' + r.url());
  });
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });

  const control = selector => page.locator(selector + ':visible').first();
  const node = name => control(`#nodes .node[data-node="${name}"]`);
  const model = (scope, id) => control(`${scope} [data-model="${id}"]`);
  const activate = target => touch ? target.tap() : target.click();
  const dossier = page.locator('#dossier');
  const overview = u => u.pathname === prefix && (!u.hash || u.hash === '#map');

  async function settledMap() {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForFunction(() => document.getAnimations().length === 0);
  }
  async function centerMarker(marker) {
    await marker.evaluate(link => link.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await settledMap();
    const hit = await marker.evaluate(link => {
      const r = link.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const target = document.elementFromPoint(x, y);
      return { id: link.hash, x, y, scrollY, reachable: target?.closest('a') === link };
    });
    assert.ok(hit.reachable, 'Unreachable map marker ' + JSON.stringify(hit));
    return hit.scrollY;
  }
  async function restoredMap(expected, action) {
    await state();
    await settledMap();
    const actual = await page.evaluate(() => scrollY);
    assert.ok(Math.abs(actual - expected) <= 3, action + ': expected scrollY ' + expected + ', got ' + actual);
  }

  async function checkLinks(scope, expected) {
    const links = await page.locator(scope + ' [data-model]:visible').evaluateAll(elements =>
      elements.map(a => ({ id: a.dataset.model, hash: a.hash, name: a.innerText })));
    assert.deepEqual(links.map(a => a.id).sort(), [...expected].sort(), scope + ' model list');
    for (const { id, hash, name } of links) {
      assert.equal(hash, route(id), scope + ' link to ' + id);
      if (scope === '#directory') {
        assert.ok(name.toLowerCase().includes(id.split('-').at(-1)), id + ' index title');
        if (id.startsWith('archive-')) assert.match(name, /архив/i);
      }
    }
  }

  async function checkRecord(id) {
    const record = await dossier.evaluate(el => {
      // Keep adjacent inline controls separate, including collapsed spec rows.
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const words = [];
      while (walker.nextNode()) words.push(walker.currentNode.data);
      return {
        heading: el.querySelector('h1, h2')?.textContent || '',
        text: words.join(' '),
        links: [...el.querySelectorAll('a[href]')].map(a => a.href),
      };
    });
    const [kind, generation, family] = id.split('-');
    assert.ok(record.heading.toLowerCase().includes(family), id + ' dossier title');
    assert.ok(record.text.includes(generation), id + ' generation');
    assert.doesNotMatch(record.text, /демонстрационные данные|временные значения/i);
    if (kind === 'archive') {
      assert.match(record.text, /архив/i);
      assert.ok(!record.links.some(href => href.includes('/models/gpt-6.1-astra')), 'No invented API record');
      return;
    }
    const apiPage = 'https://developers.openai.com/api/docs/models/' + id;
    assert.ok(record.links.some(href => href.split(/[?#]/)[0].replace(/(?:\.md)?\/?$/, '') === apiPage), id + ' model source');
    const compact = record.text.replace(/\s/g,'');
    for (const limit of ['1050000','922000','128000']) assert.ok(compact.includes(limit), id + ' API limits');
    assert.match(record.text, /[Аа]нонс/);
    assert.match(record.text, /[Мм]ировой охват/);
    const modes = ['low', 'medium', 'high', 'xhigh', 'max'];
    if (generation === '5.6' || family === 'terra' || family === 'luna' || id === 'gpt-6-sol') modes.push('none');
    for (const mode of modes) {
      assert.match(record.text, new RegExp('\\b' + mode + '\\b', 'i'), id + ' reasoning ' + mode);
    }
  }

  async function state(hash) {
    await page.waitForURL(hash ? url + hash : overview);
    const id = byHash.get(hash);
    await dossier.waitFor({ state: id ? 'visible' : 'hidden' });
    if (id) await checkRecord(id);
    else await page.locator(!hash ? '#nodes' : hash === '#index' ? '#directory' : '#generation').waitFor();
    if (reducedMotion === 'reduce') {
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'Motion active on ' + page.url());
    }
    const actual = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(actual <= width, `${page.url()} overflows ${width}px at ${actual}px`);
  }
  async function home() {
    await activate(control('[data-home]'));
    await state();
  }

  await page.goto(url+'#map');
  await state();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.fonts.check('500 20px Manrope', 'Карта GPT')), true);
  await checkLinks('#nodes', ids);
  const depth = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  assert.ok(depth >= 4, 'Map height in viewports: ' + depth);
  const movingLayer = page.locator('#current');
  assert.equal(await movingLayer.isVisible(),reducedMotion !== 'reduce');
  if (!touch) {
    await page.mouse.wheel(0, height * .67);
    await page.waitForFunction(() => scrollY > 150);
    await activate(control('#stops button:nth-child(4)'));
    await page.waitForFunction(() => {
      const point = document.querySelector('[data-node="6.2"]').getBoundingClientRect();
      return Math.abs(point.y+point.height/2-innerHeight*.48) < 12 &&
        document.querySelector('#stops [aria-current]')?.textContent === '6.2';
    });
  }
  await page.evaluate(() => scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.querySelector('#aperture').dataset.step === '80');
  await page.evaluate(() => {
    const aperture = document.querySelector('#aperture');
    const center = aperture.getBoundingClientRect().top + aperture.getBoundingClientRect().height / 2;
    scrollTo(0, scrollY + center - innerHeight * .85);
  });
  if (reducedMotion !== 'reduce') {
    await page.waitForFunction(() => Number(document.querySelector('#aperture').dataset.step)<72);
  } else {
    assert.equal(await page.locator('#aperture').getAttribute('data-step'),'80');
  }
  for (const [name, models] of branches) {
    await centerMarker(node(name));
    for (const id of models) await centerMarker(model('#nodes', id));
  }
  await page.evaluate(() => window.scrollTo({
    top:parseFloat(document.querySelector('#atlas').style.getPropertyValue('--entry-top')),
    behavior:'instant'
  }));
  await settledMap();
  await activate(control('#about-link'));
  await page.waitForSelector('#about[open]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#about[open]', { state: 'hidden' });
  await activate(control('#plus'));
  assert.equal(await page.locator('#scale').textContent(), '125%');
  const camera = () => page.locator('#camera').evaluate(el => el.style.transform);
  const centered = await camera();
  if (!touch) {
    await settledMap();
    const dragStart = await page.evaluate(() => {
      const field = document.querySelector('#camera');
      for (const y of [.43,.55,.66]) {
        const target = document.elementFromPoint(innerWidth * .5, innerHeight * y);
        if (field.contains(target) && !target.closest('a')) return innerHeight * y;
      }
    });
    assert.ok(dragStart, 'No draggable map area near the centre');
    await page.mouse.move(width*.5, dragStart);
    await page.mouse.down();
    await page.mouse.move(width*.55, dragStart, { steps: 4 });
    await page.mouse.up();
    assert.notEqual(await camera(), centered);
  }
  const panned = await camera();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await camera(), panned);
  await activate(control('#fit'));
  assert.equal(await page.locator('#scale').textContent(), '100%');
  await activate(control('#index-link'));
  await state('#index');
  const earlyIds=['gpt-5','gpt-5.1','gpt-5.2','gpt-5.3','gpt-5.3-instant','gpt-5.3-codex','gpt-5.4','gpt-5.5'];
  assert.equal(await page.locator('.index-row:visible').count(), branches.size + ids.length + earlyIds.length);
  await checkLinks('#directory', [...earlyIds,...ids]);
  const search = page.locator('#directory input[type="search"]');
  await search.fill('5.1');
  await checkLinks('#directory',['gpt-5.1']);
  await search.press('Enter');
  await page.waitForURL('**#gpt-5.1');
  assert.equal(await page.locator('#early-title').innerText(),'GPT-5.1');
  await activate(control('#early-record form button'));
  await state('#index');
  await search.fill('terra');
  await checkLinks('#directory', ['gpt-5.6-terra', 'gpt-6.1-terra']);
  await search.fill('Аномалия');
  assert.equal(await page.locator('.empty').isVisible(), true);
  await search.fill('gpt-6.3-astra-healthcare');
  await checkLinks('#directory', [latest]);
  await search.fill('');
  await checkLinks('#directory', [...earlyIds,...ids]);
  await activate(model('#directory', latest));
  await state('#astra');
  await home();
  await settledMap();

  // A marker far down the map should return to the same viewport via either exit.
  const deep = model('#nodes', 'gpt-6.2-astra');
  const before = await centerMarker(deep);
  assert.ok(before > height, 'Expected a deep scroll position before opening GPT-6.2 Astra');
  await activate(deep);
  await state('#gpt-6.2-astra');
  await page.goBack();
  await restoredMap(before, 'Back');
  await page.goForward();
  await state('#gpt-6.2-astra');
  await activate(control('.back'));
  await restoredMap(before, 'Return to map');

  await centerMarker(model('#nodes', latest));
  await activate(model('#nodes', latest));
  await state('#astra');
  for (const summary of await dossier.locator('summary').all()) {
    await activate(summary);
    assert.ok(await summary.evaluate(el => el.parentNode.open));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await activate(control('.return-generation'));
  await state('#gpt-6.3');
  await home();
  if (!touch) {
    await settledMap();
    await centerMarker(node('6.3'));
    await node('6.3').focus();
    await page.keyboard.press('Enter');
    await state('#gpt-6.3');
    await home();
  }
  for (const [name, models] of branches) {
    await settledMap();
    await centerMarker(node(name));
    await activate(node(name));
    await state('#gpt-' + name);
    await checkLinks('#generation', models);
    await checkLinks('#nodes', models);
    if (name === '6.2') assert.match(await page.locator('#generation').innerText(), /ленивость/i);
    for (const id of models) {
      await activate(model('#generation', id));
      await state(route(id));
      if (id === latest) continue;
      await activate(control('.return-generation'));
      await state('#gpt-' + name);
    }
    if (name !== '6.3') await home();
  }
  // Previous model, then Back twice to the same generation and Forward to Astra.
  const neighbor = control('#dossier [data-model]');
  const neighborId = await neighbor.getAttribute('data-model');
  assert.ok(ids.includes(neighborId) && neighborId !== latest, 'Linked model from Astra');
  await activate(neighbor);
  await state(route(neighborId));
  await page.goBack();
  await state('#astra');
  await page.goBack();
  await state('#gpt-6.3');
  await page.goForward();
  await state('#astra');
  await page.reload();
  await state('#astra');
  await page.keyboard.press('Escape');
  await page.waitForURL(u => u.hash !== '#astra');
  await dossier.waitFor({ state: 'hidden' });
  if (!overview(new URL(page.url()))) await home();

  // Interrupt navigation, then wait for any stale transition callbacks.
  await settledMap();
  await centerMarker(node('6.3'));
  await activate(node('6.3'));
  await activate(model('#generation', latest));
  await page.waitForURL(url + route(latest));
  await home();
  await page.waitForFunction(() => document.getAnimations().length === 0);
  await state();
  assert.equal(await page.evaluate(() => {
    const t = getComputedStyle(document.querySelector('#camera')).transform;
    return t === 'none' || new DOMMatrix(t).isIdentity;
  }), true);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`PASS ${engine} ${width}×${height}, ${touch ? 'touch emulation' : 'mouse'}, reduced motion: ${reducedMotion}, ${ids.length} dossiers`);
}

async function main() {
  const server = http.createServer(serve);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}${prefix}`;
  let browser;
  try {
    browser = await playwright[engine].launch({
      headless: true, args: engine === 'chromium' ? ['--no-proxy-server'] : [],
      executablePath: engine === 'firefox' ? process.env.FIREFOX_PATH : process.env.CHROMIUM_PATH,
    });
    await check(browser, url, 1440, 900, 'no-preference');
    await check(browser, url, 390, 844, 'no-preference');
    await check(browser, url, 320, 640, 'reduce');
  } finally {
    server.close();
    await browser?.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
