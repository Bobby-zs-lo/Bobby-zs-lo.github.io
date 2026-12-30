// Runs at the end of a build: adds the security rules to the page and writes
// the service worker with the list of everything that was built.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

const RULES = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self' data: blob:",
  "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'",
].join('; ');
export const WORKER = 'sw.js';

export function builtFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name !== WORKER)
    .map(entry => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .toSorted();
}

/** Changes whenever any file changes, or the worker itself. */
export function versionOf(folder: string, files: readonly string[], worker: string): string {
  const hash = createHash('sha256').update(worker);
  for (const file of files) hash.update(file).update(readFileSync(join(folder, file)));
  return hash.digest('hex').slice(0, 12);
}

/** What a browser compares a file with before it accepts it. */
export const fingerprint = (bytes: Uint8Array): string => `sha256-${createHash('sha256').update(bytes).digest('base64')}`;

/** `marks`: the fingerprint of every file. The folder itself, ./, is answered with the start page. */
export function fillWorker(worker: string, version: string, marks: Readonly<Record<string, string>>): string {
  const page = marks['index.html'], all = Object.entries(marks).map(([file, mark]) => [`./${file}`, mark]);
  return worker.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(Object.fromEntries(page ? [['./', page], ...all] : all), null, 2));
}

export function offline(workerFile: string): Plugin {
  let folder = '';
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) { folder = join(config.root, config.build.outDir); },
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: RULES }, injectTo: 'head-prepend' }],
    closeBundle() {
      const worker = readFileSync(workerFile, 'utf8'), files = builtFiles(folder);
      const marks = Object.fromEntries(files.map(file => [file, fingerprint(readFileSync(join(folder, file)))]));
      writeFileSync(join(folder, WORKER), fillWorker(worker, versionOf(folder, files, worker), marks));
    },
  };
}
