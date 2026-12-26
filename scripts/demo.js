import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { capture } from '../src/capture.js';
import { analyze, save } from '../src/export.js';

const root = await mkdtemp(join(tmpdir(), 'dna-site-'));
try {
  const report = analyze('forma.studio', 1440, await capture(null));
  const dir = join(root, 'demo');
  await save({ ...report, lang: 'en', demo: true }, dir);
  for (const file of ['index.html', 'DESIGN.md']) await copyFile(join(dir, file), join('docs', file));
} finally {
  await rm(root, { recursive: true, force: true });
}
