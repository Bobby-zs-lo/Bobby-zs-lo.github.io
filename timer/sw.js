// Keeps the whole app on the device, so that it opens without a network.
// tools/offline.ts fills in the version and the file list at each build.
// An update waits until the app has been closed: it never replaces a running timer. Only the first version
// steps in at once, because the pixel art app that stood here before always shows itself first.
const CACHE = 'pixel-timer-next-f3e3d92b896f';
const OWN_CACHE = /^pixel-timer-next-/, OLD_APP = /^pixel-timer-v\d+$/;
const FILES = {
  "./": "sha256-AHsQnFKCqmgkBEzlkibjZx45Cj73tbvjoqbzx3mQfog=",
  "./angel.glb": "sha256-0/53YJgWlRXm/LAr2ZVMG1YFIiOiaIOJakTifHKBmio=",
  "./assets/backdrop-BQ5IwiO7.js": "sha256-P7kodnybZ2F6yUetV6TkxGthVN0nm1EXkUwSfmB3F3A=",
  "./assets/bones-DRLxcnwY.js": "sha256-g9drfUHP8R7SoT0zK7Q/PHUENDk9HVY+KkkJhmAOFeQ=",
  "./assets/daylight-DfzHSLgi.js": "sha256-ie7AZS0eJkoAoDso0YBK+4lxEXUeOhIt3l+yHVOnOrE=",
  "./assets/decals-B0rw9pED.js": "sha256-snfvl+Yz0/3r4GIHYtzU3W0hpC6lGD9rkuLSWbhzrP8=",
  "./assets/fredoka-latin-600-normal-BEd2Q0bz.woff2": "sha256-0ub/1LE09+rSWatSwLs2uySQ49cOUrdlgeyuPzN3p4w=",
  "./assets/glow-DLFqS4ST.js": "sha256-MzdMtsur8BGFjrtNuxNfm9q18prEKXaurz+Iki/tf34=",
  "./assets/index-CkoTjgdp.js": "sha256-tcdFk617Pn07jMIHs0KOegLop7YkAA1Ne+jltztQ5rg=",
  "./assets/index-ul7hQA4E.css": "sha256-di0Yn+PD1XImhVa5zrONafIe7Wzd9VwpSvpt7JW3imE=",
  "./assets/joints-rOb4EcWD.js": "sha256-LrQSGSBA5N1LxZiaFM+QHRj20+4ll8NSnZ6RLIxMg7U=",
  "./assets/lamps-I90jnUVY.js": "sha256-BYOH1Xck6wpdlo1ufzg1UHqxi0o+IfsH6mrXmBPO/hw=",
  "./assets/libertinus-serif-latin-700-normal-ia1NMhnq.woff2": "sha256-XfTHZxAhTQ9epSjLstI62U82N7DYUcUmqr5BHk1FfvU=",
  "./assets/mirror-Q_Km-TWa.js": "sha256-KBG1p4BoRSTrWAQ4yuS9PEY5Xv6m6FuB3cvKYLizR34=",
  "./assets/models-BDBGG02s.js": "sha256-1AcSgR7p5rFKzw9TaMOo/hULXR/QvVyQyGOWfq5Vvc4=",
  "./assets/place3-CidfkC6l.js": "sha256-AmqOeY7D8cYINyg/3teTiksW9PKw3UqwO33vg+oKFNg=",
  "./assets/shine-C-l6Ps-k.js": "sha256-hlDN99H+tlNaA1NSlsyeW7nbVOmHVIpesLnsAYbnK6Q=",
  "./assets/tiles-ZutIqIee.js": "sha256-gA33LwQkZRzm5A+LJiQDHiv1RDqco/L57jv9Z/TK2Yc=",
  "./assets/world-BgGORYsN.js": "sha256-TQrZ78QK5WGzKYck0edxRndVSPyVzsBHONncQKO8O1w=",
  "./assets/world-Bqcfgmyd.js": "sha256-U04vwmdT8o+9n+NDmqnt8bC3RCiJhd+qasH4mprYLIw=",
  "./assets/world-CFTmb-5B.js": "sha256-MNOdX9qlEcnnQbcDZtIVKijLNa0lxmYXXRcEkfjhZU8=",
  "./assets/world-CUz4mNV_.js": "sha256-3HIYxFinWkr5i44BJ2uGEbhb4SWWUU5l3m3mxHYui8o=",
  "./assets/world-CYTKV45w.js": "sha256-oK2sB+iNY3UhYmMWX/JVOCT5x/+hA4bieYLGeZ9TIQk=",
  "./assets/world-CzZ9-APw.js": "sha256-ljC1z2qqWH+CRPafJyX0lMxWykRYZci9lrkUryhF5TA=",
  "./assets/world-DJVcgjkg.js": "sha256-ED5Q1ABsc7GR3pCYglOSAA6bch8Ge+wTY5B3mhR0PBc=",
  "./assets/world-DbBYJ6NQ.js": "sha256-afRQ9/6yBt8usd9/szU30Qv/Fb9sP0QV88ZOxlkZN9s=",
  "./assets/world-Dn-E1PDS.js": "sha256-fPm3iz4DpnUeGvVWde8XLBBytQt423iPaN5TKvVRZY4=",
  "./assets/world-eBCDzecB.js": "sha256-33u4Ppe4YGGavBbVXTpVBOjzUyNkjVdZf0x6dNZbHr4=",
  "./castle.glb": "sha256-vNK3fMbeDaP/nW45M1hPJ0lz6d6xvgfD8GPiZtExcEw=",
  "./dive.glb": "sha256-IahCIJ2yycIUwjZ+6TTwgFzFrMu0OdBfQ7Ot1RPE1Og=",
  "./duel.glb": "sha256-NXAXGshaL4TQf/Ru9/ncmikUMORaYBxJGA+6cAtryk4=",
  "./hall-door-form.webp": "sha256-eneL87vxOa5GOZqb6obnSkytrXOW6law9vZRTGBIHms=",
  "./hall-door.webp": "sha256-nFT3/NrcDj08aM3SjWifZnIY8PsiGA+8yLuaI8OqGeM=",
  "./hall-glass.webp": "sha256-taR7c1+whJIXo5nlwdQ++zQLpRrmCbMIh+VCbofuto8=",
  "./hall-windows.webp": "sha256-CXuRNVRMP2FpnTN4XI87J1QN3nX3/tdzVCbvB3GUoDk=",
  "./hall.glb": "sha256-Puz3K9zQzPjUcGy1V1TcVuGyzNT3FVBkjmTTr1ErRwo=",
  "./hoard.glb": "sha256-YS7+m6WE0Q0nKqn+Xa+RQqwWwIv4S7ktFlQd3rEdutE=",
  "./icon-180.png": "sha256-yTOYPYh88MU6svv9gh1wkFqkaGT8yLqJGMFBdguM6Is=",
  "./icon-192.png": "sha256-j6cZpqLgyaaCpKBqxJJKV5wuJjuu9CEzEx8rmYJOvvo=",
  "./icon-512.png": "sha256-e0nKFBBHHgWIc4mUCv/tlpS/0rm4Oj+l4BiMxALGR88=",
  "./icon-maskable.png": "sha256-TC0NBPZoTUyl9OZ4iar5PMTJmOwXMwVxtZhUV1lEXVQ=",
  "./index.html": "sha256-AHsQnFKCqmgkBEzlkibjZx45Cj73tbvjoqbzx3mQfog=",
  "./larder.glb": "sha256-UvtHy1Mjn59fNvOlMrF4bjpwIw4MtKakP4krmFFUHzw=",
  "./licences.txt": "sha256-q+zlIru//+RYKU+ibNHPDZ7PfVGuLKo10OcGZA5plmw=",
  "./magpie.glb": "sha256-ANeK4zqwnjZ8dm6TdNDdaCECZXXZr/U2K6VcfNVcOQ4=",
  "./manifest.webmanifest": "sha256-GxXs8pJYt2PiawMcgSsgM+BK6rOphGZhDitVga938L0=",
  "./rider.glb": "sha256-eKBA7sKUjpNZNmmAdUj1FXa7o9FN+hGNKZ1TAqBALio=",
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
