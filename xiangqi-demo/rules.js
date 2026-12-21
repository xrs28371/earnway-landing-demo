const seq = (n) => Array.from({ length: n }, (_, i) => i);
const start = () =>
  (
    "rheakaehr........." +
    ".c.....c." +
    "p.p.p.p.p" +
    ".".repeat(18) +
    "P.P.P.P.P.C.....C..........RHEAKAEHR"
  ).split("");
const X = (i) => i % 9,
  Y = (i) => Math.floor(i / 9),
  side = (p) => (p === "." ? 0 : p === p.toUpperCase() ? 1 : -1);
function raw(b, i, j) {
  let p = b[i],
    s = side(p);
  if (!s || s === side(b[j])) return false;
  let x = X(j),
    y = Y(j),
    dx = x - X(i),
    dy = y - Y(i),
    a = Math.abs(dx),
    d = Math.abs(dy),
    home = (r) => (s === 1 ? r >= 5 : r <= 4),
    pal = a + d && x >= 3 && x <= 5 && (s === 1 ? y >= 7 : y <= 2);
  switch (p.toLowerCase()) {
    case "p":
      return a + d === 1 && (dy === -s || (a && !home(Y(i))));
    case "h":
      return a * d === 2 && b[i + (a === 2 ? dx / 2 : (9 * dy) / 2)] === ".";
    case "e":
      return home(y) && a === 2 && d === 2 && b[(i + j) / 2] === ".";
    case "a":
      return pal && a * d === 1;
    case "k":
      if (a || b[j].toLowerCase() !== "k") return pal && a + d === 1;
  }
  if (a * d) return false;
  let step = Math.sign(j - i) * (a ? 1 : 9),
    n = 0;
  for (let k = i + step; k !== j; k += step) n += b[k] !== ".";
  return n === (p.toLowerCase() === "c" && b[j] !== "." ? 1 : 0);
}
function check(b, s) {
  let j = b.indexOf(s === 1 ? "K" : "k");
  return j < 0 || b.some((p, i) => side(p) === -s && raw(b, i, j));
}
function moved(b, i, j) {
  let c = b.slice();
  c[j] = c[i];
  c[i] = ".";
  return c;
}
const squares = seq(90);
function moves(b, s, from) {
  let out = [];
  for (let i of from == null ? squares : [from])
    if (side(b[i]) === s)
      for (let j of squares)
        if (raw(b, i, j) && !check(moved(b, i, j), s)) out.push([i, j]);
  return out;
}
const value = (p) =>
  ({ k: 9999, r: 90, h: 42, c: 46, e: 20, a: 20, p: 12, ".": 0 })[
    p.toLowerCase()
  ];
function best(b, s, normal = true) {
  let max = -Infinity,
    m;
  for (let [i, j] of moves(b, s)) {
    let c = moved(b, i, j),
      v =
        value(b[j]) +
        Math.random() * (normal ? 3 : 10) +
        0.35 * (Math.abs(X(i) - 4) - Math.abs(X(j) - 4)) +
        (Y(i) - Y(j)) * s * 0.45 +
        (check(c, -s) ? 4 : 0);
    if (normal) {
      let replies = moves(c, -s),
        loss = 0;
      if (!replies.length) v += 20000;
      for (let [u, w] of replies)
        if (c[w] !== ".") {
          let z = moved(c, u, w),
            cost = value(c[w]);
          if (
            z.some(
              (p, k) =>
                side(p) === s && raw(z, k, w) && !check(moved(z, k, w), s),
            )
          )
            cost -= value(c[u]) * 0.85;
          loss = Math.max(loss, cost);
        }
      v -= loss;
    }
    if (v > max) {
      max = v;
      m = [i, j];
    }
  }
  return m;
}
