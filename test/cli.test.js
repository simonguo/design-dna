import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from '../src/capture.js';
import { analyze } from '../src/export.js';

const run = promisify(execFile);
const cli = (...args) => run(process.execPath, [resolve('bin/design-dna.js'), '--lang', 'en', ...args]);

test('rejects invalid URLs, credentials and unsupported arguments before navigation', async () => {
  for (const input of ['file:///tmp/no', 'http://user@localhost', 'javascript:alert(1)', '--invalid']) {
    await assert.rejects(cli(input), { code: 1 });
  }
  await assert.rejects(cli('--demo', '--width', '0'), /--width/);
});

test('identical samples do not invent a second palette', () => {
  const mode = { components: {}, variables: {}, colors: [] };
  assert.deepEqual(analyze('test', 640, { light: mode, dark: mode }).modes, { light: mode });
});

test('renders two preferences, exports portable skills and opens the offline report', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'design-dna-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const server = createServer((_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end(`<!doctype html><style>
    :root{--ink:#223344;--space:12px}
    body{color:var(--ink);background:white}
    @media(prefers-color-scheme:dark){:root{--ink:#abcdef}body{background:#101010}}
    .card{background:#111111;color:#101010;padding:12px;border-radius:10px;box-shadow:0 1px 4px #0002}
    button{font:600 18px/24px Arial;background:#6600ff;color:white;
      transition:color 170ms cubic-bezier(.3,.5,.7,1)}
    p{animation:breathe 1s linear infinite}
    @keyframes breathe{to{transform:translateY(2px)}}
    </style><article class="card"><p>private body copy</p><button>One</button><button>Two</button>
    <aside style="box-shadow:0 0 4px red;border-radius:1000px;width:32px;height:32px"></aside>
    <button style="display:none;background:#0abc00">Hidden</button></article>`);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}/?secret=123456`;
  const dir = join(root, 'report');
  const read = (path) => readFile(join(dir, path), 'utf8');
  await cli(url, '-o', dir, '--wait', '10', '--width', '720');
  const json = await read('tokens.json');
  assert.doesNotMatch(json, /secret|private body copy|0abc00/);
  const {
    modes: { light: m, dark },
    width,
  } = JSON.parse(json);
  assert.equal(width, 720);
  assert.equal(m.foreground, '#223344');
  assert.equal(dark.foreground, '#abcdef');
  assert.equal(m.components.button[0].count, 2);
  assert.equal(m.components.button[0].value.size, '18px');
  assert.equal(m.radii[0].value, '10px');
  assert.ok(m.shadows.length);
  assert.equal(m.components.panel, undefined);
  assert.equal(m.spacing.find((x) => x.value === '12px').count, 4);
  assert.ok(m.motion.some((x) => x.value.target === 'breathe'));
  assert.ok(m.motion.some((x) => x.value.duration === '0.17s'));
  assert.match(await read('tokens.css'), /--dna-button-1-background: #6600ff/);
  assert.match(await read('tokens.css'), /prefers-color-scheme: dark/);
  for (const client of ['.agents', '.claude']) {
    const base = client + '/skills/dna-127-0-0-1/';
    assert.match(await read(base + 'SKILL.md'), /^---\nname: dna-127-0-0-1\n/);
    assert.equal(await read(base + 'references/DESIGN.md'), await read('DESIGN.md'));
    assert.equal(await read(base + 'references/tokens.css'), await read('tokens.css'));
  }
  await assert.rejects(cli(url, '-o', dir, '--wait', '0'), /already exists/);
  assert.equal(await read('tokens.json'), json);
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(pathToFileURL(join(dir, 'index.html')).href);
  await page.click('#switch', { timeout: 3000 });
  assert.equal(
    await page.locator('#stage').evaluate((el) => el.style.backgroundColor),
    'rgb(16, 16, 16)'
  );
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth));
  assert.equal(
    await page.locator('#price').evaluate((el) => getComputedStyle(el).color),
    'rgb(255, 255, 255)'
  );
  assert.equal(m.components.card[0].value.color, '#101010');
  assert.deepEqual(errors, []);
});

test('class themes, pseudo-elements, open shadow roots and hidden parents', async (t) => {
  const server = createServer((_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end(`<style>
      html.night body{color:#f01234}
      p::after{content:"";background:#ab1234}
    </style><p>Example</p><div id="host"></div><div style="opacity:0"><button>hidden</button></div>
    <script>
      document.getElementById("host").attachShadow({mode:"open"}).innerHTML='<button style="background:#765432">Example</button>';
    </script>`);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const { capture } = await import('../src/capture.js');
  const { light, dark } = await capture('http://127.0.0.1:' + server.address().port, {
    darkClass: 'night',
    wait: 10,
  });
  assert.equal(dark.foreground, '#f01234');
  assert.equal(light.components.button.length, 1);
  assert.equal(light.components.button[0].value.background, '#765432');
  assert.ok(light.colors.some((x) => x.value === '#ab1234'));
});

test('standalone report switches languages and downloads complete ZIPs offline', async (t) => {
  const { unzipSync, strFromU8 } = await import('fflate');
  const { locales, locale } = await import('../src/i18n.js');
  const { copyFile } = await import('node:fs/promises');
  const root = await mkdtemp(join(tmpdir(), 'dna-i18n-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = join(root, 'kit');
  await run(process.execPath, [
    resolve('bin/design-dna.js'),
    '--demo',
    '--lang',
    'zh-CN',
    '--wait',
    '0',
    '-o',
    dir,
  ]);
  const html = join(root, 'standalone.html');
  await copyFile(join(dir, 'index.html'), html);
  assert.equal(locale('zh_CN.UTF-8'), 'zh-CN');
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(html).href);
  assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
  for (const [language, dict] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(locales.en).sort());
    await page.selectOption('#language', language);
    for (const width of [320, 390, 1024, 1400]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        language + ' ' + width
      );
    }
    const download = page.waitForEvent('download');
    await page.click('#archive');
    const zip = unzipSync(await readFile(await (await download).path()));
    assert.ok(strFromU8(zip['DESIGN.md']).includes(dict.typography));
    assert.ok(strFromU8(zip['tokens.css']).includes('--dna-'));
    for (const prefix of ['.agents', '.claude']) {
      const folder = prefix + '/skills/dna-forma-studio/';
      assert.ok(strFromU8(zip[folder + 'SKILL.md']).includes(dict.step1));
      assert.deepEqual(zip[folder + 'references/DESIGN.md'], zip['DESIGN.md']);
    }
  }
  await page.fill('#url', 'https://example.com/?a=1&b=2');
  assert.match(await page.locator('#command').innerText(), /https:\/\/example.com\/\?a=1&b=2/);
  await page.fill('#url', 'https://user@localhost');
  assert.ok(await page.isDisabled('#command'));
});

test('invalid input and HTTP failures do not echo private query parameters', async (t) => {
  const server = createServer((_req, res) => {
    res.writeHead(403);
    res.end();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/?private=confidential';
  await assert.rejects(cli(url), (e) => e.stderr.includes('403') && !e.stderr.includes('confidential'));
  await assert.rejects(cli(url, '--dark-class', 'wrong class'), /--dark-class/);
  await assert.rejects(cli('--demo', '--lang', 'unknown'), /--lang/);
});
