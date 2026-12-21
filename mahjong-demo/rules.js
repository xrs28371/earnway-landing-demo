const seq = (n) => Array.from({ length: n }, (_, i) => i),
  count = (a, t) => a.filter((x) => x === t).length;
function win(a) {
  if (a.length % 3 !== 2) return 0;
  let c = seq(34).map((t) => count(a, t));
  if (a.length === 14 && c.every((n) => !(n % 2))) return 4;
  function meld() {
    let i = c.findIndex(Boolean);
    if (i < 0) return true;
    if (c[i] >= 3) {
      c[i] -= 3;
      let ok = meld();
      c[i] += 3;
      if (ok) return true;
    }
    if (i < 27 && i % 9 < 7 && c[i + 1] && c[i + 2]) {
      for (let j = i; j < i + 3; j++) c[j]--;
      let ok = meld();
      for (let j = i; j < i + 3; j++) c[j]++;
      return ok;
    }
    return false;
  }
  for (let i = 0; i < 34; i++)
    if (c[i] >= 2) {
      c[i] -= 2;
      let ok = meld();
      c[i] += 2;
      if (ok) return 1;
    }
  return 0;
}
function wall() {
  let a = seq(136).map((i) => i % 34);
  for (let i = 135; i; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function discard(a) {
  let score = (t) =>
    5 * count(a, t) +
    a.reduce(
      (s, x) =>
        s +
        (t < 27 && Math.floor(t / 9) === Math.floor(x / 9)
          ? [0, 2, 1][Math.abs(t - x)] || 0
          : 0),
      0,
    ) +
    Math.random();
  return a.map((t, i) => [score(t), i]).sort((a, b) => a[0] - b[0])[0][1];
}
