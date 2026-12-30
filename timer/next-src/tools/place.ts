// The last step of a build: puts the finished files into timer/, where the site serves them, and
// takes away those of the build before. Its service worker knows which ones they were.
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtFiles, WORKER } from './offline.ts';

const INSIDE = /^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/;

/** The files a finished service worker keeps; none when it is not one of ours. */
export function listedIn(worker: string): string[] {
  const list = worker.includes('pixel-timer-next-') ? /const FILES = (\{[^}]*\});/.exec(worker)?.[1] : undefined;
  const files = Object.keys(JSON.parse(list ?? '{}') as object).filter(f => f !== './').map(f => f.replace(/^\.\//, ''));
  const bad = files.find(f => !INSIDE.test(f));
  if (bad !== undefined) throw new Error(`${bad} leads out of the folder`);
  return files;
}

export function place(built: string, site: string): void {
  const worker = join(site, WORKER), now = new Set(builtFiles(built));
  const before = existsSync(worker) ? listedIn(readFileSync(worker, 'utf8')) : [];
  for (const file of before) if (!now.has(file)) rmSync(join(site, file), { force: true });
  for (const file of [...now, WORKER]) cpSync(join(built, file), join(site, file));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) place(fileURLToPath(new URL('../dist', import.meta.url)), fileURLToPath(new URL('../..', import.meta.url)));
