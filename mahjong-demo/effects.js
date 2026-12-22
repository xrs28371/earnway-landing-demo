const scores = {
  摸牌: 440,
  打牌: 480,
  吃: 1090,
  碰: 960,
  明杠: 1040,
  暗杠: 1130,
  补杠: 990,
  听牌: 900,
  胡: 2010,
  自摸: 1420,
  点炮: 810,
  流局: 1200,
  洗牌: 900,
  发牌: 990,
  骰子: 980,
  结算: 810,
  晋级: 1560,
  签到: 1090,
  任务完成: 1040,
};
let cues = [],
  epoch = 0;
function clearEffects() {
  epoch++;
  hush();
  for (const f of cues) f.tag?.remove();
  cues = [];
}
function effect(word, data, delay = 0) {
  if (delay) {
    const id = epoch,
      owner = modal.open ? modal.firstChild : null;
    return setTimeout(() => {
      if (id === epoch && (!owner || (owner.isConnected && modal.open)))
        effect(word, data);
    }, delay);
  }
  const f = { word, ms: 0, u: 0, start: performance.now(), ...data };
  if (word === "结算") {
    modal.classList.remove("reveal");
    if (!quietView.matches)
      modal.querySelector(".settle")?.animate(
        [
          { translate: "0 24px", opacity: 0.2 },
          { opacity: 1, translate: "0 0" },
        ],
        220,
      );
  }
  if (word === "骰子" && $(".commands")) $(".commands").textContent = "骰 子";
  if (!["摸牌", "打牌", "洗牌", "骰子", "发牌", "结算"].includes(word)) {
    let tag = (f.tag = document.createElement("b"));
    tag.className = "caption";
    tag.textContent = word;
    if (f.caption) {
      let sub = document.createElement("small");
      sub.textContent = f.caption;
      tag.append(sub);
    }
    (modal.open && !modal.matches(".reveal") ? modal : app).append(tag);
    if (!studio.ok) setTimeout(() => tag.remove(), scores[word]);
  }
  playCue(word, [0, 0.61, 0.07, -0.61][f.seat] || 0, f.faces?.length);
  if (studio.ok) {
    cues.push(f);
    studio.invalidate();
  }
  return f;
}
function tickCues(now) {
  cues = cues.filter((f) => {
    f.ms = Math.max(0, now - f.start);
    f.u = clip(f.ms / scores[f.word]);
    if (f.u === 1) {
      f.tag?.remove();
      return false;
    }
    if (quietView.matches) {
      f.u = 0.81;
      f.ms = f.u * scores[f.word];
    }
    return true;
  });
}
function worldCue(f, g) {
  let {
    piece,
    box,
    put,
    orb,
    rod,
    hoop,
    shade,
    plane,
    bone,
    red,
    gold,
    ink,
    oak,
    jade,
  } = g;
  let { word, ms: m, u, faces = [] } = f;
  const lift = (when, len = 230) => clip((when - m) / len),
    fade = clip((1 - u) * 5),
    wave = S(PI * u);
  const ring = (x, y, z, d, c, X = 0, w = 0.7) =>
    put(hoop, x, y, z, d, w, d, c, 3, 0, X);
  const sides = [-1, 1],
    fall = (ms) => Math.max(0, ms - m) ** 2 / 11000;
  const hero = (t, x, y, z, size = 1.65, Y = 0, X = -0.48, Z = 0) => {
    if (!f.group || u < 0.73) piece(t, x, y, z, size * fade, Y, X, Z, 0.25);
  };
  switch (word) {
    case "洗牌":
      for (let i = 0; i < 36; i++) {
        let r = 2.1 + (i % 6) * 0.79,
          a = i * 2.4 + u * (i % 2 ? 1 : -1) * 3.2;
        piece(
          -1,
          S(a) * r,
          0.49 + 0.14 * S(i + u * 12),
          C(a) * r,
          1,
          a + u * 4,
          PI / 2,
        );
      }
      break;
    case "骰子":
      for (let s of sides) {
        let t = m - (s > 0 ? 45 : 0),
          beats = [0, 141, 302, 409, 476, 517],
          h = 0;
        for (let i = 1; i < beats.length; i++)
          if (t >= beats[i - 1] && t < beats[i]) {
            let v = (t - beats[i - 1]) / (beats[i] - beats[i - 1]);
            h = i === 1 ? 4 * (1 - v * v) : (3.6 * S(v * PI)) / i ** 2;
          }
        let r = clip(1 - t / 517),
          x = s * (0.85 + 2 * r),
          z = -2.6 * r;
        put(
          bone,
          x,
          1 + h,
          z,
          1.45 * fade,
          1.45 * fade,
          1.45 * fade,
          0xfff4d4,
          s < 0 ? 47 : 45,
          s * (r * 9 + 0.13),
          -0.91 - r * 11,
        );
        shade(x, z, 2.3, 2.3, 0.26, 0.69 / (1 + h));
      }
      break;
    case "吃":
      box(
        -1 + 3 * u,
        1.66,
        -1,
        9 * fade,
        0.145,
        0.135,
        0x829549,
        1,
        0,
        0,
        0.29,
      );
      for (let i = 0; i < 6; i++)
        put(
          bone,
          i - 3 + u * 2,
          1.8 + 0.33 * i,
          -1,
          0.32,
          1.34,
          0.11,
          jade,
          0,
          0.19,
          0,
          i % 2 ? 0.82 : -0.93,
        );
      ring(-4.5 + u * 8, 2.5, 0.1, 1.79, jade, 1.19, 2.2);
      faces.forEach((t, i) => {
        let r = lift(281 + i * 90);
        hero(
          t,
          (i - 1) * 1.9 - 8 * r,
          1.95 + i * 0.43 + wave * 0.33,
          0.96,
          1.68,
          -r,
          -0.64,
          r - 0.12,
        );
      });
      break;
    case "碰":
      for (let s of sides) {
        let x =
          3.93 + lift(230) * 8 + Math.max(0, 1 - Math.abs(m - 286) / 56) * 0.57;
        put(bone, s * x, 2, 0, 2.88 * fade, 0.99, 0.76, red, 1, 0, 0, s * 0.25);
        box(s * x, 2.46, 0.4, 2.68 * fade, 0.11, 0.17, gold, 3, 0, 0, s * 0.25);
        hero(
          faces[s + 1],
          s * (x - 2.12),
          2.34,
          1,
          1.68,
          s * 0.15,
          -0.47,
          s * lift(230) * 1.7,
        );
      }
      hero(faces[1], 0, 2.31 + lift(230) * 4, 1);
      break;
    case "明杠":
      faces.forEach((t, i) => {
        let y = fall(202 + 47 * i),
          x = (i - 1.5) * 1.71;
        put(rod, x, 2 + y, -1, 0.86 * fade, 3.85 * fade, 0.86 * fade, gold, 3);
        ring(x, 3.66 + y, -1, 1.21 * fade, ink);
        hero(t, x, 1.9 + y, 0.84, 1.6);
      });
      box(0, 4.23 + fall(352), -1, 8.8 * fade, 0.59, 1.3, oak, 1);
      if (m > 370)
        hero(f.extra, 4.45, 2.9 + fall(641), 1.3, 1.49, lift(641) * PI);
      break;
    case "暗杠":
      for (let i = -6; i <= 6; i++) {
        let a = i * 0.19 * lift(472, 531);
        put(
          bone,
          -S(a) * 2,
          1 + C(a) * 2,
          -0.83,
          0.68,
          5 * fade,
          0.16,
          i % 2 ? ink : jade,
          1,
          0,
          0,
          a,
        );
      }
      faces.forEach((t, i) =>
        hero(
          -1,
          (i - 1.5) * 1.61,
          2 + 0.43 * S(u * PI),
          1,
          1.52,
          PI + lift(449) * 1.46,
          -0.62,
        ),
      );
      ring(0, 2.35, -1, 5.7 * fade, 0x94a6a5, 1.1);
      break;
    case "补杠":
      for (let s of sides) {
        let x = s * (3.67 + lift(482) * 2.8);
        box(x, 2, 0, 0.27, 3 * fade, 0.5, gold, 3);
        for (let j of sides)
          box(x - s * 0.6, 2 + j * 1.4, 0, 1.46 * fade, 0.25, 0.5, gold, 3);
      }
      faces.forEach((t, i) =>
        hero(
          t,
          (i - 1.5) * 1.67,
          2 + (i === 3 ? fall(346) : lift(117) * 0.73),
          0.78,
          1.55,
          0,
          -0.6,
          i === 3 ? lift(346) * 0.59 : 0,
        ),
      );
      if (m > 440)
        put(
          bone,
          3.56,
          1.31,
          1.24,
          0.69,
          2 * fade,
          0.21,
          red,
          1,
          0,
          -0.36,
          S((m - 440) * 0.028) * 0.56 * lift(940, 530),
        );
      break;
    case "听牌":
      [0, 164, 397].forEach((a, i) => {
        if (m > a)
          ring(
            0,
            0.4 + i * 0.16,
            0,
            0.15 + (m - a) * 0.012,
            0x8fd0bd,
            0.04,
            0.48,
          );
      });
      faces.forEach((t, i) =>
        hero(
          t,
          (i - (faces.length - 1) / 2) * Math.min(1.85, 12 / faces.length),
          1.5 + wave * 1.5,
          0.1,
          Math.min(1.71, 11 / faces.length),
          0,
          -0.56,
          (i - (faces.length - 1) / 2) * 0.076,
        ),
      );
      break;
    case "胡":
      for (let i = -12; i <= 12; i++) {
        let a = i * 0.102 * clip(m / 390) * fade;
        put(
          bone,
          -S(a) * 3.32,
          0.5 + C(a) * 3.32,
          -1.44,
          0.84,
          5.67,
          0.24,
          i % 2 ? 0xac4126 : 0xd48b4c,
          1,
          0,
          0,
          a,
        );
        box(
          -S(a) * 2.99,
          0.5 + C(a) * 2.99,
          -1.19,
          0.068,
          6,
          0.085,
          gold,
          3,
          0,
          0,
          a,
        );
      }
      for (let s of sides) {
        let x = s * (7.3 - 3.7 * wave),
          y = 4.65 + S(u * PI * 3);
        put(orb, x, y, 0, 1.48, 0.72, 0.73, 0xc5a67b);
        put(orb, x - s * 0.66, y + 0.26, 0, 0.64, 0.62, 0.61, ink);
        for (let j of sides)
          put(
            bone,
            x + s * 0.13,
            y + 0.4,
            j * 0.42,
            0.81,
            1.98,
            0.12,
            oak,
            1,
            0,
            j * S(u * 33),
            -s * 0.62,
          );
      }
      if (m > 986) box(0, 0.74, 2.14, 14 * fade, 0.088, 0.14, gold, 3);
      faces.forEach((t, i) => {
        let mid = i - (faces.length - 1) * 0.5,
          r = lift(390 + 32 * i, 265),
          size = Math.min(1.07, 14 / faces.length);
        hero(
          t,
          mid * size * 1.05,
          1.63 + 0.018 * mid * mid + S(r * PI),
          2.46,
          size,
          0,
          -0.58 - PI * r,
          mid * 0.029,
        );
      });
      break;
    case "自摸":
      for (let i = 0; i < 3; i++)
        ring(0, 1.7 + u * 3, -1, (4.23 + i * 0.51) * fade, gold, 1.07);
      put(orb, 0, 1.7 + u * 3, -1, 4 * fade, 4 * fade, 0.84, 0xe2a35a, 3);
      hero(
        faces[0],
        0,
        2.4 + wave,
        1.23,
        2.64,
        PI * lift(317, 317),
        -0.51,
        0.14,
      );
      break;
    case "点炮":
      for (let s of sides) {
        let x = s * (1.18 + lift(114, 114) * 6 + u * u * 2);
        put(
          bone,
          x,
          2.33 + s * u * 1.45,
          0.14,
          2.1,
          2.9,
          0.5,
          red,
          1,
          0,
          -0.31,
          s * u,
        );
        box(
          x,
          2.46 + s * u * 1.45,
          0.65,
          4 * fade,
          0.18,
          0.19,
          gold,
          3,
          0,
          0,
          0.56,
        );
      }
      hero(faces[0], 0, 2.55 + fall(246) - u * u * 2, 1.73, 1.67, 0, -0.43, -u);
      break;
    case "流局":
      for (let i = 0; i < 5; i++)
        put(
          plane,
          5 * S(i * 17) - u * 5,
          1 + i * 0.58,
          -i * 0.53,
          16,
          1,
          2.5,
          0xcadfd9,
          8,
          0,
          PI / 2,
        );
      faces.forEach((t, i) =>
        hero(
          t,
          (i - 1.5) * 1.9,
          1.01 + lift(209 + i * 155) * 1.41,
          1.48,
          1.74,
          0,
          -PI / 2 + lift(209 + i * 155) * 1.51,
        ),
      );
      break;
    case "结算":
      box(-lift(184) * 6, 1, 0, 7 * fade, 0.17, 4.5, 0xf3dfb1);
      for (let s of sides)
        put(
          rod,
          s * 3.5 - lift(184) * 6,
          1,
          0,
          0.34,
          4.9 * fade,
          0.34,
          oak,
          1,
          0,
          PI / 2,
        );
      put(bone, 1.46, 1.73 + fall(602), 0.42, 1.71, 1.27, 1.71, red, 1);
      break;
  }
}
