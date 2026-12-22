function gait(t, i) {
  const P = 1.36,
    D = 0.94,
    a = t / P + i * 0.5,
    p = a - Math.floor(a),
    s = i ? 1 : -1,
    smooth = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x)),
    u = Math.max(0, (p - 0.6) / 0.4),
    swing = smooth(u),
    roll =
      0.19 * (1 - smooth(p / 0.09)) -
      0.53 * smooth((p - 0.39) / 0.21) +
      0.72 * smooth((u - 0.12) / 0.78),
    pivot = roll > 0 ? 0.046 : -0.156,
    z = D * (p - 0.265 - swing) + pivot * (1 - Math.cos(roll)),
    y = pivot * Math.sin(roll) + 0.082 * Math.sin(Math.PI * u) ** 2,
    x = s * (0.066 + 0.021 * Math.sin(Math.PI * u) ** 2);
  return { p, x, y, z, roll, pivot, root: (-D * t) / P };
}
if (typeof module !== "undefined") module.exports = gait;
