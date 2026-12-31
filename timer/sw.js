// Keeps the whole app on the device, so that it opens without a network.
// tools/offline.ts fills in the version and the file list at each build.
// An update waits until the app has been closed: it never replaces a running timer. Only the first version
// steps in at once, because the pixel art app that stood here before always shows itself first.
const CACHE = 'pixel-timer-next-b6063b1dee3c';
const OWN_CACHE = /^pixel-timer-next-/, OLD_APP = /^pixel-timer-v\d+$/;
const FILES = {
  "./": "sha256-EMfaxExh63snOWNu8cTyKUa8LHTT4bnTwB7n/M5PPqI=",
  "./angel.glb": "sha256-0/53YJgWlRXm/LAr2ZVMG1YFIiOiaIOJakTifHKBmio=",
  "./assets/backdrop-Db9IjQEN.js": "sha256-XMj029+/0T9nzSE3FkwqUseZQ5YqodWsPmpc7Pw51io=",
  "./assets/daylight-CXhPfYRy.js": "sha256-3JVx9sRc+OULIG1+9z1XjToZinwYq1PhGeapV15HawI=",
  "./assets/decals-CGe8t9SJ.js": "sha256-TG3vhEFi06j32r3PUZ8iNr1skPlaPM7NQNdBga9eGIE=",
  "./assets/fredoka-latin-600-normal-BEd2Q0bz.woff2": "sha256-0ub/1LE09+rSWatSwLs2uySQ49cOUrdlgeyuPzN3p4w=",
  "./assets/glow-DqO_cHqD.js": "sha256-dGsC1rcAC7/ivIexLmwy/OMIZCBx4razqbWwaM4oJj4=",
  "./assets/index-BQDYKsVf.css": "sha256-M6YnDQTaUCkF6sR0vFFVl8pVDM5XlHktxSQn5GUL+e0=",
  "./assets/index-DnnXmLpc.js": "sha256-F90Ym2GfAc8IlX5+JcvWBfpyD9WlXYeQvFA2PbwIczw=",
  "./assets/joints-CJ78zcBp.js": "sha256-ez1Nmk13lojELqsyqC6isHXLKuYtMFlzydVgLUFXzUM=",
  "./assets/lamps-GGLNgWjU.js": "sha256-SchPzaS028VLV6pOccRP3yLl+GZkWTwqYxmpwGaCQUs=",
  "./assets/libertinus-serif-latin-700-normal-ia1NMhnq.woff2": "sha256-XfTHZxAhTQ9epSjLstI62U82N7DYUcUmqr5BHk1FfvU=",
  "./assets/mirror-Dg9gkSeX.js": "sha256-07lCMAGU4BxuPegRAfK9r7bL67wfm6sQeCjRDkVof5k=",
  "./assets/models-Cysphycl.js": "sha256-QcjlVbHS9lZOqDBAMFSZQzDzcQ8Gp5TD2SwOH2bgiiY=",
  "./assets/place3-D0OPvyDO.js": "sha256-nK8dziWm3hEbVyH/uFKdBaqZ7PnMnWgSp4j2u4WX+1E=",
  "./assets/shine-LaWp3AS0.js": "sha256-G7ZPnIcO5aPVLho9qIigo2lLmy/AgQudt+Ya5UnDBzI=",
  "./assets/tiles-Cpt_knr_.js": "sha256-lQhuk7539F9XHqXabHj1xnWC7e67SYV1clcNBx3dqZA=",
  "./assets/world-5nLa-hXa.js": "sha256-QjcScYTr8c6J+g1vSKkMTRu57GMJIEfYUWkOt+nYQ50=",
  "./assets/world-BK3THWc8.js": "sha256-1+BschUET1eORquvG4UQzlcPaufOtXmuco4gw+AWuAE=",
  "./assets/world-BSnRk9_F.js": "sha256-I2BaL1mJopc9AFfI/WpBw3F1XBDE6LteUe52HRDFQ88=",
  "./assets/world-BSy9yVPZ.js": "sha256-fNhgWbihHQ4EYktns62OP7ocrYVUQDiAYbdBGElVSw4=",
  "./assets/world-Bf_Ir0oR.js": "sha256-PloalRv+oqLC/naTV57CSyXUTD7pEKzBfvaHnZ7SLQ8=",
  "./assets/world-CkCHfdXu.js": "sha256-R2JcNLaXPnTfxnGgdKVwN2KJP0+GTB8GpVXsmsGAq5g=",
  "./assets/world-DJDmi-pm.js": "sha256-n9Mj1QozhxFjlnu0KbMRlx2ONGZR1mm5jqtBoyWRBFg=",
  "./assets/world-DvqTV_-E.js": "sha256-Wk8oSEm8TLgsT6XKfivIre2a7MVGbBuYuFTT77kpWMg=",
  "./assets/world-V8NVCp-F.js": "sha256-9Qb/dSJ20aGJ/npZE8PFgVfGBHtHnP/eCMeHVoE8/QY=",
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
  "./index.html": "sha256-EMfaxExh63snOWNu8cTyKUa8LHTT4bnTwB7n/M5PPqI=",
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
