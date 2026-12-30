// Keeps the whole app on the device, so that it opens without a network.
// tools/offline.ts fills in the version and the file list at each build.
// An update waits until the app has been closed: it never replaces a running timer. Only the first version
// steps in at once, because the pixel art app that stood here before always shows itself first.
const CACHE = 'pixel-timer-next-__VERSION__';
const OWN_CACHE = /^pixel-timer-next-/, OLD_APP = /^pixel-timer-v\d+$/;
const FILES = __FILES__;

/**
 * All or nothing: when one file is missing or does not have its fingerprint, none is stored and the browser tries again
 * later. For some minutes after a release the servers may still hand out a file of the version before.
 */
const fill = cache => cache.addAll(Object.entries(FILES).map(([file, integrity]) => new Request(file, { cache: 'reload', integrity })));
const isComplete = async name => Boolean(await (await caches.open(name)).match('./', { ignoreVary: true }));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(fill).then(older).then(({ isFirst, oldApp }) => isFirst && oldApp.length ? self.skipWaiting() : undefined));
});

/** What older versions left on this device. */
async function older() {
  const names = await caches.keys(), own = names.filter(name => OWN_CACHE.test(name) && name !== CACHE);
  const complete = await Promise.all(own.map(isComplete));       // a download that broke off leaves an empty one
  return { isFirst: !complete.includes(true), own, oldApp: names.filter(name => OLD_APP.test(name)) };
}

self.addEventListener('activate', event => {
  event.waitUntil(
    older()
      // a page of the old app may still be open, with a timer: it keeps its files until the next update
      .then(({ isFirst, own, oldApp }) => Promise.all((isFirst ? own : [...own, ...oldApp]).map(name => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** A browser that is short of space may throw the files away. */
async function refill() {
  if (await isComplete(CACHE)) return;
  await fill(await caches.open(CACHE)).catch(() => { /* no network, or a newer version is out: that one brings its own cache */ });
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // Some servers mark files as differing per visitor (Vary). These are the same for everybody.
  const how = { ignoreVary: true, ignoreSearch: event.request.mode === 'navigate' };
  if (event.request.mode === 'navigate') event.waitUntil(refill());
  event.respondWith(
    caches.open(CACHE)
      .then(cache => cache.match(event.request, how))
      .then(found => found ?? caches.match(event.request, how))
      .then(found => found ?? fetch(event.request)),
  );
});
