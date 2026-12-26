#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { resolve, join } from 'node:path';
import { capture } from '../src/capture.js';
import { analyze, save } from '../src/export.js';

const help = `Design DNA · extract a design system from a rendered page

  design-dna <https://example.com> [-o directory]
  design-dna --demo

  -o, --out     New directory (default design-dna/<host>)
      --wait    Extra settling time in ms (0–30000, default 600)
      --width   Viewport width in CSS px (320–3840, default 1440)
      --demo    Analyze the included studio page offline
  -h, --help    Show usage`;

function number(str, min, max, key) {
  if (!/^\d+$/.test(str) || Number(str) < min || Number(str) > max) {
    throw new Error(`--${key} must be an integer from ${min} to ${max}`);
  }
  return Number(str);
}
async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    help: { type: 'boolean', short: 'h' }, demo: { type: 'boolean' },
    out: { type: 'string', short: 'o' }, wait: { type: 'string', default: '600' },
    width: { type: 'string', default: '1440' }
  } });
  if (values.help || !process.argv[2]) return console.log(help);
  if (positionals.length !== (values.demo ? 0 : 1)) throw new Error(help);
  const url = values.demo ? null : URL.canParse(positionals[0]) && new URL(positionals[0]);
  if (!values.demo && (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password)) {
    throw new Error('Use one HTTP(S) URL without embedded credentials.');
  }
  const host = url?.hostname || 'forma.studio';
  const width = number(values.width, 320, 3840, 'width');
  const wait = number(values.wait, 0, 30000, 'wait');
  const base = resolve(values.out || join('design-dna', host.replace(/[^a-z0-9.-]/gi, '_').replace(/^\.+/, '') || 'site'));
  console.log(`Design DNA  /  ${host}  ·  ${width}px  ·  sampling light and dark…`);
  const report = analyze(host, width, await capture(url?.href, { wait, width }));
  let dir = base;
  for (let i = 2; ; i++) {
    try {
      await save(report, dir);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST' || error.path !== dir) throw error;
      if (values.out) throw new Error('Output already exists. Choose a new directory with --out.');
      dir = base + '-' + i;
    }
  }
  const { light, dark } = report.modes;
  console.log(`${light.colors.length} colors  ·  ${light.typography.length} type styles  ·  ${Object.keys(light.components).length} roles  ·  ${dark ? 'theme differences observed' : 'one palette observed'}`);
  console.log(`Report   ${join(dir, 'index.html')}\nExports  DESIGN.md · tokens.json · tokens.css · .agents/skills · .claude/skills`);
}
main().catch(error => {
  console.error('Design DNA · ' + error.message);
  process.exitCode = 1;
});
