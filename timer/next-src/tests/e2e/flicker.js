// Runs in the page of harness.html: draws a part of the timer frame by frame and counts how often it flashes (flicker.py explains the rule).
({ fps, w, h, durationMs, from, to, mostFlashes, share, clear }) => {
  const SPOT = 8, STEP = 8, SECOND = 1000, TOGETHER_MS = 101, NEVER = -1e9;
  const across = Math.floor(w / SPOT), down = Math.floor(h / SPOT), n = across * down, wide = Math.min(across, Math.floor(341 / SPOT)), high = Math.min(down, Math.floor(256 / SPOT)), all = wide * high;
  const linear = Float32Array.from({ length: 256 }, (_, v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  const starts = (length, size) => { const out = []; for (let at = 0; at < length - size; at += STEP) out.push(at); return [...out, length - size]; };
  // One kind of flash: `turn` says whether a spot has just turned brighter (1) or darker (-1).
  const counter = () => ({ up: new Float32Array(n).fill(NEVER), dark: new Float32Array(n).fill(NEVER), way: new Int8Array(n) });
  const general = { ...counter(), last: new Float32Array(n).fill(-1), turns: Array.from({ length: n }, () => []) }, red = { ...counter(), last: new Float32Array(n).fill(-1), full: new Int8Array(n) };
  const windows = starts(down, high).flatMap(y => starts(across, wide).map(x => ({ x, y, general: { sign: 0, turns: [] }, red: { sign: 0, turns: [] } })));
  const forget = (turns, t) => { while (turns.length && turns[0] < t - SECOND) turns.shift(); };
  const note = (kind, b, change, t) => { kind.way[b] = Math.sign(change); (change > 0 ? kind.up : kind.dark)[b] = t; };

  const lookAt = (px, t) => {
    for (let b = 0; b < n; b++) {
      const x0 = b % across * SPOT, y0 = Math.floor(b / across) * SPOT; let r = 0, g = 0, l = 0;
      for (let y = 0; y < SPOT; y += 2) for (let x = 0; x < SPOT; x += 2) { const i = ((y0 + y) * w + x0 + x) * 4; r += linear[px[i]] / 16; g += linear[px[i + 1]] / 16; l += linear[px[i + 2]] / 16; }
      const light = 0.2126 * r + 0.7152 * g + 0.0722 * l, glow = Math.max(0, r - g - l), full = r / Math.max(1e-4, r + g + l) >= 0.8 ? 1 : 0;
      if (general.last[b] < 0) { general.last[b] = light; red.last[b] = glow; red.full[b] = full; continue; }
      const change = light - general.last[b], redder = glow - red.last[b];
      if (Math.sign(change) === general.way[b]) general.last[b] = light;
      else if (Math.abs(change) >= 0.1 && Math.min(light, general.last[b]) < 0.8) { note(general, b, change, t); general.last[b] = light; general.turns[b].push(t); }
      forget(general.turns[b], t);
      if (Math.sign(redder) === red.way[b]) { red.last[b] = glow; red.full[b] = full; }
      else if (Math.abs(redder) > 0.0625 && (full || red.full[b])) { note(red, b, redder, t); red.last[b] = glow; red.full[b] = full; }
    }
  };
  // Has enough of this window turned at the same time? Then it has flashed once more when it turns back.
  const flashesOf = (win, seen, up, dark, t) => {
    const sign = up >= all * share && up > clear * dark ? 1 : dark >= all * share && dark > clear * up ? -1 : 0;
    if (sign && sign !== seen.sign) { seen.sign = sign; seen.turns.push(t); }
    forget(seen.turns, t);
    return Math.floor(seen.turns.length / 2);
  };
  const worst = { general: [0, 0], red: [0, 0], often: [0, 0] }, keep = (name, value, t) => { if (value > worst[name][0]) worst[name] = [value, Math.round(t)]; };
  holdLight(null);
  for (let t = from; t <= to; t += SECOND / fps) {
    const elapsedMs = Math.min(durationMs, t), finaleMs = Math.max(0, t - durationMs);
    lookAt(pixels({ durationMs, elapsedMs, progress: elapsedMs / durationMs, ambientMs: t, finaleMs, phase: finaleMs > 0 ? 'finale' : 'working' }), t);
    for (const win of windows) {
      let up = 0, dark = 0, redUp = 0, redDark = 0, often = 0;
      for (let y = win.y; y < win.y + high; y++) for (let x = win.x; x < win.x + wide; x++) {
        const b = y * across + x;
        if (t - general.up[b] < TOGETHER_MS) up++;
        if (t - general.dark[b] < TOGETHER_MS) dark++;
        if (t - red.up[b] < TOGETHER_MS) redUp++;
        if (t - red.dark[b] < TOGETHER_MS) redDark++;
        if (Math.floor(general.turns[b].length / 2) > mostFlashes) often++;
      }
      keep('general', flashesOf(win, win.general, up, dark, t), t); keep('red', flashesOf(win, win.red, redUp, redDark, t), t); keep('often', often / all, t);
    }
  }
  return worst;
}
