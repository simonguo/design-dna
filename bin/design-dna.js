#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { resolve, join } from 'node:path';
import { lstat, readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { capture } from '../src/capture.js';
import { analyze, save } from '../src/export.js';
import { locales, locale, count } from '../src/i18n.js';

let t = locales[locale()];
function usage() {
  return `Design DNA · ${t.intro}

  design-dna https://example.com [-o directory]
  design-dna --demo --open

  -l, --lang       ${t.lang} (auto, en, zh-CN, ja, es)
  -o, --out        ${t.output} (design-dna/<host>)
      --open       ${t.open}
      --width      ${t.width} (320–3840, 1440)
      --wait       ${t.wait} (0–30000, 600)
      --scroll     ${t.scroll}
      --dark-class ${t.darkClass}
      --demo       ${t.demo}
  -h, --help       ${t.help}
  -v, --version`;
}
function number(str, min, max, key) {
  if (!/^\d+$/.test(str) || Number(str) < min || Number(str) > max) {
    throw new Error(`--${key} · ${t.integer} ${min}–${max}`);
  }
  return Number(str);
}
function openReport(path) {
  const [app, ...args] =
    process.platform === 'darwin'
      ? ['open']
      : process.platform === 'win32'
        ? ['explorer.exe']
        : ['xdg-open'];
  const child = spawn(app, [...args, path], { stdio: 'ignore', shell: false });
  const fail = () => console.warn(t.noOpen + ' · ' + path);
  child.on('error', fail);
  child.on('exit', (code) => {
    if (code) fail();
  });
}
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      demo: { type: 'boolean' },
      version: { type: 'boolean', short: 'v' },
      lang: { type: 'string', short: 'l' },
      open: { type: 'boolean' },
      scroll: { type: 'boolean' },
      'dark-class': { type: 'string' },
      out: { type: 'string', short: 'o' },
      wait: { type: 'string', default: '600' },
      width: { type: 'string', default: '1440' },
    },
  });
  const lang = locale(values.lang);
  if (!lang) throw new Error(t.invalid + ' · --lang auto, en, zh-CN, ja, es');
  t = locales[lang];
  if (values.version)
    return console.log(JSON.parse(await readFile(new URL('../package.json', import.meta.url))).version);
  if (values.help || !process.argv[2]) return console.log(usage());
  if (positionals.length !== (values.demo ? 0 : 1)) throw new Error(usage());
  let url;
  if (!values.demo) {
    try {
      url = new URL(positionals[0]);
    } catch {
      throw new Error(t.badUrl);
    }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password)
      throw new Error(t.badUrl);
  }
  const host = url?.hostname || 'forma.studio';
  const width = number(values.width, 320, 3840, 'width');
  const wait = number(values.wait, 0, 30000, 'wait');
  const darkClass = values['dark-class'];
  if (darkClass !== undefined && !/^[a-zA-Z_-][\w-]{0,63}$/.test(darkClass))
    throw new Error(t.invalid + ' · --dark-class');
  const base = resolve(
    values.out || join('design-dna', host.replace(/[^a-z0-9.-]/gi, '_').replace(/^\.+/, '') || 'site')
  );
  if (values.out !== undefined) {
    if (!values.out.trim()) throw new Error(t.invalid + ' · --out');
    const exists = await lstat(base).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
    if (exists) throw new Error(t.exists);
  }
  console.log(`Design DNA  /  ${host}  ·  ${width}px  ·  ${t.loading}`);
  const modes = await capture(url?.href, { wait, width, scroll: values.scroll, darkClass, t });
  const report = analyze(host, width, modes);
  report.lang = lang;
  report.demo = !!values.demo;
  if (darkClass) report.darkClass = darkClass;
  let dir = base;
  for (let i = 2; ; i++) {
    try {
      await save(report, dir);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST' || error.path !== dir) throw error;
      if (values.out) throw new Error(t.exists);
      dir = base + '-' + i;
    }
  }
  const { light, dark } = report.modes;
  const path = join(dir, 'index.html');
  console.log(
    [
      count(t.colorCount, light.colors.length),
      count(t.typeCount, light.typography.length),
      count(t.roleCount, Object.keys(light.components).length),
      dark ? t.different : t.same,
    ].join('  ·  ')
  );
  console.log(
    `${t.report}   ${path}\n${t.exports}  DESIGN.md · tokens.json · tokens.css · .agents/skills · .claude/skills`
  );
  if (values.open) openReport(path);
}
main().catch((error) => {
  console.error(
    'Design DNA · ' +
      (error.code?.startsWith('ERR_PARSE_ARGS') ? t.invalid + ' · --help' : error.message)
  );
  process.exitCode = 1;
});
