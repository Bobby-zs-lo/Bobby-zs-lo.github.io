// Keeps the whole app on the device, so that it opens without a network.
// tools/offline.ts fills in the version and the file list at each build.
// An update waits until the app has been closed: it never replaces a running timer. Only the first version
// steps in at once, because the pixel art app that stood here before always shows itself first.
const CACHE = 'pixel-timer-next-31277ae2d1aa';
const OWN_CACHE = /^pixel-timer-next-/, OLD_APP = /^pixel-timer-v\d+$/;
const FILES = {
  "./": "sha256-g2uRWXnxXmtZUr9AA02YbBGna9VUvdUk2ASx1347E0k=",
  "./angel.glb": "sha256-0/53YJgWlRXm/LAr2ZVMG1YFIiOiaIOJakTifHKBmio=",
  "./assets/backdrop-CW6xoCMW.js": "sha256-7NFR2miMxj3ADAuscRNDIAOLMowYQXF5WFmIAUuTBwg=",
  "./assets/daylight-AhaBS2gH.js": "sha256-LXXuA5nQfjb6y2KMfbSxiGTGahSw2TbpZZ4g+j3xBbw=",
  "./assets/decals-CTkhTOR1.js": "sha256-e+SlZN7iM8sWRgkXgGhWCHOwDyBhvake4eT284VMUOs=",
  "./assets/fredoka-latin-600-normal-BEd2Q0bz.woff2": "sha256-0ub/1LE09+rSWatSwLs2uySQ49cOUrdlgeyuPzN3p4w=",
  "./assets/glow-KEo2MC3_.js": "sha256-QVJE7yxUta/aeMNJz+t3mQanENxV390auqUUR0gwufc=",
  "./assets/index-BI0f4Jnr.css": "sha256-aJPsWJVzcMuPcGKn8x/LT77j8V9NWEqYPBOadaGsNys=",
  "./assets/index-CYHq_EMe.js": "sha256-vS+eLYNAy++yUp6fT8flHnvxeZydRhzGbzmDu3ZgT1E=",
  "./assets/joints-BF5QA2cH.js": "sha256-K1afwzs6t3/ZaN1EFZ5kQrSpuhen8vDeKAhWuSJuwjM=",
  "./assets/lamps-DQonRNub.js": "sha256-tn1SON4LqbPnzi02WY0OBtzyqcJ6ifdOESLCuOd3DVY=",
  "./assets/libertinus-serif-latin-700-normal-ia1NMhnq.woff2": "sha256-XfTHZxAhTQ9epSjLstI62U82N7DYUcUmqr5BHk1FfvU=",
  "./assets/mirror-9iEutJAK.js": "sha256-Wb53VKcKTX/p3YN2mDqoChvmPqK+DMJotA+2nufoSr0=",
  "./assets/models-BVWY1aSq.js": "sha256-gZ6UBCkdxK04x0VgEPD8vsE9CB3jR36lQaA9ctgkTvE=",
  "./assets/place3-CkgvW5-h.js": "sha256-TfXAx2qfyDdKCA0b6OB5PJvFz5sf94BXZtM5D0us+TY=",
  "./assets/shine-ClO0w-qe.js": "sha256-SsvMxVNWv99vwDRpBhmC9Y0C+PAGsn9WUrbZcavWK8k=",
  "./assets/tiles-9U8DhkCz.js": "sha256-A7bNlgkZnU1ENRt8uR7QBfnHio+065pO+kiic54bGGs=",
  "./assets/world-7YhdYham.js": "sha256-SnbvVmYjLO8Sf/4e7289jLftd7t2cFSlnVkI3B5hfrI=",
  "./assets/world-9GYTkxLk.js": "sha256-tqc07njmFAqC68nHny/X3xuVJ2nDVmidyNX2dLX/EQ8=",
  "./assets/world-CJGDHsgg.js": "sha256-XyQLj7KN5mT9SduWXg+XEt6O/DJEqrUYwTf23UghDGM=",
  "./assets/world-CO08pBgJ.js": "sha256-wksmX0T2Cd/A9FI40I43lANRNUsNPudjf7Yv3ewrwdA=",
  "./assets/world-CXL0YWx4.js": "sha256-JUVadF4PUQBVqhM33ZdhAHbm76Y+630EjPVjppewGys=",
  "./assets/world-DBKk2rPK.js": "sha256-QsUjKaF7kewSRh1m/Fr4UUTZ73uCgvMbQxsSHXR73dI=",
  "./assets/world-DOlJvKT1.js": "sha256-JOrqHbsL16G/geB69TVlNTDHcnAEMpPRHB/rm07L6nU=",
  "./assets/world-Dsc2KkyD.js": "sha256-Uf/hZO/xBO0G5LSauFqTHwkhXp39YxqBdaEMM6ZVQHY=",
  "./assets/world-vEjzLHdp.js": "sha256-U3/484yqUlgLDYYNeP/nGqPFeFuIdx6omAQGWG9XuVQ=",
  "./castle.glb": "sha256-vNK3fMbeDaP/nW45M1hPJ0lz6d6xvgfD8GPiZtExcEw=",
  "./dive.glb": "sha256-IahCIJ2yycIUwjZ+6TTwgFzFrMu0OdBfQ7Ot1RPE1Og=",
  "./duel.glb": "sha256-NXAXGshaL4TQf/Ru9/ncmikUMORaYBxJGA+6cAtryk4=",
  "./hall-door-form.webp": "sha256-eneL87vxOa5GOZqb6obnSkytrXOW6law9vZRTGBIHms=",
  "./hall-door.webp": "sha256-nFT3/NrcDj08aM3SjWifZnIY8PsiGA+8yLuaI8OqGeM=",
  "./hall-glass.webp": "sha256-f4xNh5ZH168wneJYerQy21U5j1Lu7L82G9v5uS06noI=",
  "./hall-windows.webp": "sha256-F85uHS5l2LeZ7e9zcNUoKSVAvmvfwTPr5tkGDakud9M=",
  "./hall.glb": "sha256-HqBWl2l9qgpkhvRsoT3UgwuPSaYgUse+SmWuyPz5Qi0=",
  "./hoard.glb": "sha256-YS7+m6WE0Q0nKqn+Xa+RQqwWwIv4S7ktFlQd3rEdutE=",
  "./icon-180.png": "sha256-yTOYPYh88MU6svv9gh1wkFqkaGT8yLqJGMFBdguM6Is=",
  "./icon-192.png": "sha256-j6cZpqLgyaaCpKBqxJJKV5wuJjuu9CEzEx8rmYJOvvo=",
  "./icon-512.png": "sha256-e0nKFBBHHgWIc4mUCv/tlpS/0rm4Oj+l4BiMxALGR88=",
  "./icon-maskable.png": "sha256-TC0NBPZoTUyl9OZ4iar5PMTJmOwXMwVxtZhUV1lEXVQ=",
  "./index.html": "sha256-g2uRWXnxXmtZUr9AA02YbBGna9VUvdUk2ASx1347E0k=",
  "./larder.glb": "sha256-UvtHy1Mjn59fNvOlMrF4bjpwIw4MtKakP4krmFFUHzw=",
  "./licences.txt": "sha256-q+zlIru//+RYKU+ibNHPDZ7PfVGuLKo10OcGZA5plmw=",
  "./magpie.glb": "sha256-ANeK4zqwnjZ8dm6TdNDdaCECZXXZr/U2K6VcfNVcOQ4=",
  "./manifest.webmanifest": "sha256-GxXs8pJYt2PiawMcgSsgM+BK6rOphGZhDitVga938L0=",
  "./star.glb": "sha256-ifZt11axArBgXTdpuPta0zyIiASfjO6oT+eeus6+gt4="
};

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
