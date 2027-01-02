// Runs in the page of harness.html: draws a part of the timer at 60 pictures a second and looks for jumps (jumps.py explains the rule).
({ w, h, durationMs, hands, openMs, finaleMs, part, parts, overlapMs, least, clear }) => {
  const SIDE = 2 * Math.round(Math.min(w, h) / 30), STEP = 2, REACH = 3, FRAME = 1000 / 60, across = Math.floor(w / SIDE), down = Math.floor(h / SIDE), n = across * down, per = (SIDE / STEP) ** 2 * 3;
  const change = (a, b) => {
    const out = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const x0 = k % across * SIDE, y0 = Math.floor(k / across) * SIDE; let sum = 0;
      for (let y = 0; y < SIDE; y += STEP) for (let x = 0; x < SIDE; x += STEP) { const i = ((y0 + y) * w + x0 + x) * 4; sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); }
      out[k] = sum / per;
    }
    return out;
  };
  // The largest change near a block: what flies past has changed its neighbours a moment before or after.
  const around = (d, k) => { const x0 = k % across, y0 = Math.floor(k / across); let most = 0; for (let y = Math.max(0, y0 - REACH); y <= Math.min(down - 1, y0 + REACH); y++) for (let x = Math.max(0, x0 - REACH); x <= Math.min(across - 1, x0 + REACH); x++) most = Math.max(most, d[y * across + x]); return most; };
  /** Every picture of the timer, with the buttons pressed at their moments. */
  function* pictures() {
    const play = newPlay(durationMs, openMs);
    for (let t = FRAME; ; t += FRAME) yield { t, moment: play.step(FRAME, hands.filter(([at]) => at > t - FRAME && at <= t).map(([, press]) => press)) };
  }
  const zeroAt = () => { for (const { t, moment } of pictures()) if (moment.phase === 'finale') return t; };
  const long = (zeroAt() + finaleMs) / parts, from = part * long - overlapMs, to = (part + 1) * long;
  const found = []; let last = null, one = null, two = null, sum = 0, frames = 0;
  for (const { t, moment } of pictures()) {
    if (t < from) continue;
    if (t > to) break;
    const px = pixels({ ...moment, calm: false }), now = last && change(px, last); last = px;
    if (now && one && two) {
      const where = [];
      for (let k = across; k < n - across; k++) if (k % across > 0 && k % across < across - 1 && one[k] > least && one[k] > clear * Math.max(now[k], two[k]) && one[k] > Math.max(around(now, k), around(two, k))) where.push(k);
      if (where.length) found.push({ t: Math.round(t - FRAME), blocks: where.length, most: Math.max(...where.map(k => one[k])), x: where[0] % across / across, y: 1 - Math.floor(where[0] / across) / down });
      sum += one.reduce((a, b) => a + b, 0) / n; frames++;
    }
    two = one; one = now;
  }
  return { found, mean: sum / frames };
}
