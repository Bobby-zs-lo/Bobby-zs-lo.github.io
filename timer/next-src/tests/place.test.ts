import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fillWorker } from '../tools/offline.ts';
import { listedIn, place } from '../tools/place.ts';

const WORKER = readFileSync(new URL('../tools/sw.js', import.meta.url), 'utf8');

const marks = (...files: string[]) => Object.fromEntries(files.map(f => [f, 'sha256-x']));

/** A folder with these files; the text of each is its content. */
function folderWith(t: TestContext, files: Readonly<Record<string, string>>): string {
  const folder = mkdtempSync(join(tmpdir(), 'place-'));
  t.after(() => rmSync(folder, { recursive: true }));
  for (const [name, text] of Object.entries(files)) { mkdirSync(join(folder, name, '..'), { recursive: true }); writeFileSync(join(folder, name), text); }
  return folder;
}

test('a new build replaces the one before and touches nothing else', t => {
  const site = folderWith(t, { 'index.html': 'old', 'assets/index-old.js': 'old', 'assets/mine.txt': 'mine', 'README.md': 'read me', 'next-src/a.ts': 'source', 'sw.js': fillWorker(WORKER, 'old', marks('index.html', 'assets/index-old.js')) });
  const built = folderWith(t, { 'index.html': 'new', 'assets/index-new.js': 'new', 'sw.js': fillWorker(WORKER, 'new', marks('index.html', 'assets/index-new.js')) });
  place(built, site);
  assert.equal(readFileSync(join(site, 'index.html'), 'utf8'), 'new');
  assert.ok(existsSync(join(site, 'assets/index-new.js')) && !existsSync(join(site, 'assets/index-old.js')));
  assert.ok(['assets/mine.txt', 'README.md', 'next-src/a.ts'].every(f => existsSync(join(site, f))));
  assert.deepEqual(listedIn(readFileSync(join(site, 'sw.js'), 'utf8')), ['index.html', 'assets/index-new.js']);
});

test('without a build before, nothing is taken away', t => {
  const site = folderWith(t, { 'sw.js': "const CACHE = 'pixel-timer-v19'; const ASSETS = ['./js/main.js'];", 'js/main.js': 'x' }), built = folderWith(t, { 'index.html': 'new', 'sw.js': 'new' });
  place(built, site);
  assert.ok(existsSync(join(site, 'js/main.js')));
});

test('a list that leads out of the folder is refused', () => {
  for (const bad of ['../secret', 'a/../../b', '/etc/x', 'C:/x']) assert.throws(() => listedIn(fillWorker(WORKER, 'x', marks(bad))), /leads out/, bad);
});
