import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { builtFiles, fillWorker, fingerprint, versionOf } from '../tools/offline.ts';

const worker = readFileSync(new URL('../tools/sw.js', import.meta.url), 'utf8');

test('the worker lists every built file and gets a new name when one changes', t => {
  const folder = mkdtempSync(join(tmpdir(), 'offline-'));
  t.after(() => rmSync(folder, { recursive: true }));
  mkdirSync(join(folder, 'assets'));
  writeFileSync(join(folder, 'index.html'), 'a'); writeFileSync(join(folder, 'assets', 'x.js'), 'b'); writeFileSync(join(folder, 'sw.js'), 'old');
  const files = builtFiles(folder);
  assert.deepEqual(files, ['assets/x.js', 'index.html']);
  const before = versionOf(folder, files, worker);
  assert.equal(before, versionOf(folder, files, worker));
  writeFileSync(join(folder, 'assets', 'x.js'), 'c');
  assert.notEqual(before, versionOf(folder, files, worker));
  const text = fillWorker(worker, before, { 'assets/x.js': 'sha256-x', 'index.html': 'sha256-i' });
  assert.ok(text.includes(`pixel-timer-next-${before}`) && text.includes('"./assets/x.js": "sha256-x"') && text.includes('"./": "sha256-i"') && !text.includes('__'));
});

type Listener = (event: Record<string, unknown>) => void;
/** Runs the worker of version `now` in a browser that has these caches; each holds one file named after it. */
function workerWith(...names: string[]) {
  const held = new Map(names.map(name => [name, new Set(['./', `./${name}.png`])])), listeners = new Map<string, Listener>();
  let skipped = false;
  const asked: unknown[] = [];
  const self = { addEventListener: (name: string, run: Listener) => listeners.set(name, run), clients: { claim: async () => {} }, skipWaiting: async () => { skipped = true; } };
  const find = (name: string, file: string) => held.get(name)?.has(file) ? `${file} of ${name}` : undefined;
  const caches = {
    keys: async () => [...held.keys()], delete: async (name: string) => held.delete(name),
    open: async (name: string) => { if (!held.has(name)) held.set(name, new Set()); return { addAll: async (files: { url: string }[]) => files.forEach(f => held.get(name)!.add(f.url)), match: async (what: string | { url: string }) => find(name, typeof what === 'string' ? what : what.url) }; },
    match: async ({ url }: { url: string }) => [...held.keys()].map(name => find(name, url)).find(Boolean),
  };
  const Request = function (url: string, how: object) { asked.push({ url, ...how }); return { url }; };
  new Function('self', 'caches', 'Request', 'fetch', fillWorker(worker, 'now', { 'a.js': 'sha256-a', 'index.html': 'sha256-i' }))(self, caches, Request, async ({ url }: { url: string }) => `${url} of the network`);
  return {
    names: () => [...held.keys()].toSorted(), skipped: () => skipped, asked, empty: (name: string) => held.set(name, new Set()),
    async tell(what: 'install' | 'activate') { let done: unknown; listeners.get(what)!({ waitUntil: (p: unknown) => { done = p; } }); await done; },
    async ask(url: string) { let answer: unknown; listeners.get('fetch')!({ request: { url, method: 'GET', mode: 'no-cors' }, respondWith: (p: unknown) => { answer = p; }, waitUntil: () => {} }); return answer; },
  };
}

test('after the pixel art app this one steps in as soon as it is complete, and leaves an open old page its files', async () => {
  const w = workerWith('pixel-timer-v19', 'another-app');
  await w.tell('install'); assert.ok(w.skipped());
  await w.tell('activate'); assert.deepEqual(w.names(), ['another-app', 'pixel-timer-next-now', 'pixel-timer-v19']);
  assert.equal(await w.ask('./pixel-timer-v19.png'), './pixel-timer-v19.png of pixel-timer-v19');
  assert.equal(await w.ask('./unknown.png'), './unknown.png of the network');
});

test('every later update waits until the app was closed, and takes away all older files but nothing of others', async () => {
  const w = workerWith('pixel-timer-v19', 'pixel-timer-next-old', 'another-app', 'pixel-timer-voyage');
  await w.tell('install'); assert.ok(!w.skipped());
  await w.tell('activate'); assert.deepEqual(w.names(), ['another-app', 'pixel-timer-next-now', 'pixel-timer-voyage']);
});

test('only files with the right fingerprint are stored: servers may mix versions for a while after a release', async () => {
  const w = workerWith();
  await w.tell('install');
  assert.deepEqual(w.asked, [['./', 'i'], ['./a.js', 'a'], ['./index.html', 'i']].map(([url, mark]) => ({ url, cache: 'reload', integrity: `sha256-${mark}` })));
});

test('a version that was never stored completely does not count as an earlier one, and is taken away', async () => {
  const w = workerWith('pixel-timer-v19');
  w.empty('pixel-timer-next-broken');
  await w.tell('install'); assert.ok(w.skipped());
  await w.tell('activate'); assert.deepEqual(w.names(), ['pixel-timer-next-now', 'pixel-timer-v19']);
});

test('the finished files beside the source are the ones their worker expects, also after git has stored them', () => {
  const site = new URL('../../', import.meta.url), files = JSON.parse(/const FILES = (\{[^}]*\});/.exec(readFileSync(new URL('sw.js', site), 'utf8'))![1]!) as Record<string, string>;
  assert.ok(Object.keys(files).length > 20);
  for (const [file, mark] of Object.entries(files)) {
    const bytes = readFileSync(new URL(file === './' ? 'index.html' : file, site));
    assert.equal(fingerprint(bytes), mark, file);
    if (/\.(html|js|css|txt|webmanifest)$/.test(file)) assert.ok(!bytes.includes('\r'), `${file}: git would change the line ends`);
  }
});

test('on a device that never had the pixel art app, the worker does not push', async () => {
  const w = workerWith('another-app');
  await w.tell('install'); assert.ok(!w.skipped());
});

test('the installed app keeps its identity: no id of its own, so its address counts, as in the pixel art app', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8')) as Record<string, unknown>;
  assert.ok(!('id' in manifest));
  assert.deepEqual([manifest['start_url'], manifest['scope']], ['./', './']);
});
