import { zipSync, strToU8 } from 'fflate';
import { locales, count } from './i18n.js';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export function analyze(host, width, { light, dark }) {
  const evidence = [];
  for (const key of ['background', 'foreground']) {
    if (light[key] !== dark[key]) evidence.push(key);
  }
  for (const [key, variants] of Object.entries(light.components)) {
    const a = variants[0].value;
    const b = dark.components[key]?.[0].value;
    if (b && ['color', 'background', 'border', 'shadow'].some((k) => a[k] !== b[k])) evidence.push(key);
  }
  for (const key of Object.keys(light.variables)) {
    if (
      light.variables[key].startsWith('#') &&
      dark.variables[key]?.startsWith('#') &&
      light.variables[key] !== dark.variables[key]
    )
      evidence.push(key);
  }
  if (!evidence.length) {
    const colors = (m) =>
      m.colors
        .map((x) => x.value)
        .sort()
        .join();
    if (colors(light) !== colors(dark)) evidence.push('palette');
  }
  return { version: 1, host, width, evidence, modes: evidence.length ? { light, dark } : { light } };
}

// Restrict page-derived declarations to standalone CSS values.
function safe(value) {
  return (
    typeof value === 'string' &&
    value.length <= 512 &&
    /^[\p{L}\p{N}_ #.,%()'"/+\-]+$/u.test(value) &&
    !/(url|expression|image|var|attr)\s*\(|\/\*|\*\//i.test(value)
  );
}
export function tokens(mode) {
  const map = {};
  const put = (key, value) => {
    if (safe(value)) map['--dna-' + key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())] = value;
  };
  put('background', mode.background);
  put('foreground', mode.foreground);
  for (const [group, prefix] of Object.entries({
    colors: 'color',
    typography: 'type',
    spacing: 'space',
    radii: 'radius',
    shadows: 'shadow',
    motion: 'motion',
  })) {
    mode[group].forEach(({ value }, i) => {
      const id = prefix + '-' + (i + 1);
      if (typeof value === 'string') put(id, value);
      else
        for (const [key, val] of Object.entries(value)) {
          if (key !== 'kind') put(id + '-' + key, val);
        }
    });
  }
  for (const [role, variants] of Object.entries(mode.components)) {
    variants.forEach(({ value }, i) => {
      for (const [key, val] of Object.entries(value))
        put(`${role}-${i + 1}-${key}`, val ?? 'transparent');
    });
  }
  return map;
}
function stylesheet(report) {
  const light = tokens(report.modes.light);
  const block = (obj) =>
    ':root {\n' +
    Object.entries(obj)
      .map(([key, val]) => `  ${key}: ${val};`)
      .join('\n') +
    '\n}\n';
  let css = block(light);
  if (report.modes.dark) {
    const dark = tokens(report.modes.dark);
    for (const key of Object.keys(light)) dark[key] ??= 'initial';
    css += '\n@media (prefers-color-scheme: dark) {\n' + block(dark) + '}\n';
  }
  return css;
}

function markdown(report, t) {
  const lines = [
    '# Design DNA · ' + report.host,
    '',
    `${report.width} × 960 px · ${t.counts}`,
    '',
    '## ' + t.dark,
    '',
    report.evidence.length ? t.different + ' (' + report.evidence.slice(0, 12).join(', ') + ')' : t.same,
    ...(report.darkClass ? ['', 'html.' + report.darkClass] : []),
    '',
    t.refs,
  ];
  const code = (value) => '`' + String(value ?? 'transparent').replace(/[`|\r\n<>]/g, ' ') + '`';
  function table(title, header, rows) {
    const columns = header.split(',');
    lines.push('', '### ' + title, '');
    if (!rows.length) return lines.push(t.none);
    lines.push(columns.join(' | '), columns.map(() => '---').join(' | '));
    for (const row of rows) lines.push(row.map(code).join(' | '));
  }
  for (const [name, mode] of Object.entries(report.modes)) {
    lines.push(
      '',
      '## ' + t[name],
      '',
      count(t.elementCount, mode.elements) + (mode.truncated ? '+' : ''),
      '',
      '`background` ' +
        code(mode.background) +
        ' · `color` ' +
        code(mode.foreground) +
        ' · `font-family` ' +
        code(mode.body.family)
    );
    for (const [group, prefix] of Object.entries({
      colors: 'color',
      spacing: 'space',
      radii: 'radius',
      shadows: 'shadow',
    })) {
      table(
        t[group],
        t.paletteCols,
        mode[group].map(({ value, count }, i) => [`--dna-${prefix}-${i + 1}`, value, count])
      );
    }
    table(
      t.typography,
      t.typeCols,
      mode.typography.map(({ value: s, count }, i) => [
        i + 1,
        s.family,
        s.size,
        s.weight,
        s.lineHeight,
        s.tracking,
        s.style,
        count,
      ])
    );
    table(
      t.components,
      t.componentCols,
      Object.entries(mode.components).flatMap(([role, list]) =>
        list.map(({ value: c, count }, i) => [
          role + '-' + (i + 1),
          c.color,
          c.background,
          c.family,
          c.size + ' / ' + c.weight,
          c.padding,
          c.radius,
          c.border,
          c.shadow,
          count,
        ])
      )
    );
    table(
      t.motion,
      t.motionCols,
      mode.motion.map(({ value: m, count }) => [m.kind, m.target, m.duration, m.easing, m.delay, count])
    );
    table(t.variables, t.paletteCols.split(',').slice(0, 2).join(','), Object.entries(mode.variables));
  }
  return lines.join('\n') + '\n';
}

function makeFiles(report, lang, name, css, json) {
  const t = locales[lang];
  const md = markdown(report, t);
  const skill = `---
name: ${name}
description: ${JSON.stringify(t.skill.replace('{host}', report.host))}
---

[DESIGN.md](references/DESIGN.md) · [tokens.css](references/tokens.css)

${t.trust}

1. ${t.step1}
2. ${t.counts}
3. ${t.step2}
`;
  const files = { 'tokens.json': json, 'tokens.css': css, 'DESIGN.md': md };
  for (const client of ['.agents', '.claude']) {
    const base = `${client}/skills/${name}`;
    files[base + '/SKILL.md'] = skill;
    files[base + '/references/DESIGN.md'] = md;
    files[base + '/references/tokens.css'] = css;
  }
  return files;
}

export async function save(report, dir) {
  const slug =
    report.host
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 55)
      .replace(/^-+|-+$/g, '') || 'site';
  const name = 'dna-' + slug;
  const json = JSON.stringify(report, null, 2) + '\n';
  const css = stylesheet(report);
  const kits = {};
  const guides = {};
  let files;
  for (const lang of Object.keys(locales)) {
    const copy = makeFiles(report, lang, name, css, json);
    if (lang === (report.lang || 'en')) files = copy;
    guides[lang] = copy['DESIGN.md'];
    const entries = Object.fromEntries(
      Object.entries(copy).map(([path, text]) => [path, strToU8(text)])
    );
    kits[lang] = Buffer.from(zipSync(entries, { level: 6 })).toString('base64');
  }
  const template = await readFile(new URL('./report.html', import.meta.url), 'utf8');
  const payload = JSON.stringify({ report, locales, css, guides, kits, name }).replaceAll(
    '<',
    '\\u003c'
  );
  files['index.html'] = template.replace('/*DATA*/', () => payload);
  await mkdir(join(dir, '..'), { recursive: true });
  await mkdir(dir);
  for (const [path, data] of Object.entries(files)) {
    const file = join(dir, path);
    await mkdir(join(file, '..'), { recursive: true });
    await writeFile(file, data, { flag: 'wx' });
  }
}
