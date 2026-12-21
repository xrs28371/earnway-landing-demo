function burst(j) {
  const root = document.createElement("div");
  root.className = "splatter";
  root.style.cssText = position(j);
  $(".board").append(root);
  for (let i = 0; i < 54; i++) {
    const drop = document.createElement("i");
    root.append(drop);
    const angle = i * 2.4,
      radius = 380 + Math.random() * 720;
    drop.animate(
      [
        { transform: "scale(.4)" },
        {
          transform: `rotate(${angle}rad) translateX(${radius}%) scale(1.2)`,
          offset: 0.22,
        },
        {
          transform: `rotate(${angle}rad) translateX(${radius * 2}%) scale(.15)`,
          opacity: 0,
        },
      ],
      { duration: 460 + Math.random() * 200, fill: "forwards" },
    );
  }
  setTimeout(() => root.remove(), 680);
}

// 按落点处原棋子的字色和木纹切出十六块碎片。
function fracture(j, p) {
  const board = $(".stage .board");
  for (let i = 0; i < 16; i++) {
    const fragment = document.createElement("div"),
      a = (i * Math.PI) / 8;
    fragment.className = "cell";
    fragment.style.cssText = position(j) + ";pointer-events:none";
    fragment.innerHTML = disk(p);
    const point = (r) => `${50 + 76 * Math.cos(r)}% ${50 + 76 * Math.sin(r)}%`;
    fragment.style.clipPath = `polygon(50% 50%,${point(a - 0.2)},${point(a + 0.2)})`;
    board.append(fragment);
    const dx = Math.cos(a) * 180,
      dy = Math.sin(a) * 180;
    fragment.animate(
      [
        { transform: "translateZ(17px)" },
        {
          transform: `translate3d(${dx}%,${dy}%,58px) rotate(${i * 40}deg)`,
          offset: 0.52,
        },
        {
          transform: `translate3d(${dx * 1.5}%,${dy * 1.4 + 120}%,24px) rotate(320deg)`,
          opacity: 0,
        },
      ],
      { duration: 720, easing: "ease-out" },
    ).onfinish = () => fragment.remove();
  }
}

const lean =
  navigator.hardwareConcurrency <= 4 || (navigator.deviceMemory || 8) <= 3;
function opening() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scene = document.createElement("div");
  scene.id = "opening";
  const army = start()
    .map((p, j) => {
      if (p === ".") return "";
      const hit =
        2990 + Math.min(Y(j), 9 - Y(j)) * 282 + Math.abs(4 - X(j)) * 144;
      return `<div class="cell" data-hit="${hit}" style="${position(j)};--hit:${hit}ms">${disk(p, true)}<em></em></div>`;
    })
    .join("");
  scene.innerHTML = `<div class="valley"></div><canvas></canvas><div class="fog"></div>
    <div class="fore"><div class="board">${grid()}${army}</div></div>
    <canvas></canvas><div class="inscription"><span>楚汉棋院</span><b>弈</b></div><button>跳过　›</button>`;
  document.body.append(scene);
  app.inert = $("header").inert = true;
  function dismiss() {
    scene.remove();
    app.inert = $("header").inert = false;
  }
  scene.querySelector("button").onclick = dismiss;
  const w = innerWidth,
    h = innerHeight,
    u = Math.min(w, h);
  const [back, g] = Array.from(scene.querySelectorAll("canvas"), (c) => {
    const scale = Math.min(1, (lean ? 850 : 1450) / Math.max(w, h));
    c.width = w * scale;
    c.height = h * scale;
    const pen = c.getContext("2d");
    pen.scale(scale, scale);
    return pen;
  });
  const sparks = seq(lean ? 360 : 980).map((i) => [
    Math.random(),
    Math.random(),
    Math.random(),
    i * 2.4,
  ]);
  const troops = Array.from(scene.querySelectorAll(".cell"));
  const beats = [
    100, 580, 1090, 1320, 1630, 1840, 2070, 2350, 2990, 3280, 3560, 3840, 4150,
    4410, 4940, 5370,
  ];
  let last = -1;
  tone(87, 0.8);
  const origin = performance.now();
  setTimeout(dismiss, 6770);
  function frame(now) {
    if (!scene.isConnected) return;
    const t = Math.max(0, now - origin);
    if (t >= 6700) return dismiss();
    const hit = beats.filter((v) => v <= t).at(-1) ?? -1;
    if (hit > last) {
      drum();
      tone(t > 4900 ? 212 : 69, 0.58);
      const n = t > 4900 ? 16 : t > 2900 ? 6 : 3;
      scene.animate(
        [0, -1, 0.7, -0.4, 0].map((k) => ({
          translate: k * n + "px " + k * n * 0.65 + "px",
        })),
        180,
      );
      last = hit;
    }
    back.clearRect(0, 0, w, h);
    g.clearRect(0, 0, w, h);
    if (t < 2750) {
      back.globalAlpha = Math.min(1, (2750 - t) / 700);
      battle(back, w, h, t, hit, sparks);
    }
    g.globalCompositeOperation = "lighter";
    for (const [a, b, c, r] of sparks) {
      const x =
        ((a + t * (0.000018 + c * 0.000057)) % 1) * w +
        Math.sin(r + t * 0.003) * 14;
      const y = (1 - ((b + t * (0.00005 + c * 0.00015)) % 1)) * h;
      g.fillStyle = c > 0.85 ? "#ffab53ba" : "#ec722278";
      g.fillRect(x, y, c * 3, c * c * 6);
      if (c > 0.92) glow(g, x, y, 12, "#ff762278");
    }
    for (const el of troops) {
      const f = (t - el.dataset.hit) / 670;
      if (f < 0 || f > 1) continue;
      const b = el.getBoundingClientRect();
      const cx = b.x + b.width / 2,
        cy = b.y + b.height * 0.66;
      impact(g, cx, cy, b.width * 2, f);
      g.save();
      g.globalAlpha = (1 - f) ** 3;
      const column = g.createLinearGradient(cx, cy - b.width * 5, cx, cy);
      column.addColorStop(0, "#ffbd4300");
      column.addColorStop(1, "#ffc54f9c");
      g.fillStyle = column;
      g.fillRect(
        cx - b.width * 0.4,
        cy - b.width * 5,
        b.width * 0.8,
        b.width * 5,
      );
      g.restore();
      rays(
        g,
        b.x + b.width / 2,
        b.bottom,
        b.width * 1.8,
        f,
        sparks.slice(0, lean ? 26 : 62),
      );
    }
    for (const mark of [4940, 5370]) {
      const f = (t - mark) / 1240;
      if (f < 0 || f > 1) continue;
      const x = w * 0.5 + (mark === 5370 ? Math.min(0.38 * w, 0.52 * h) : 0);
      if (mark === 5370) {
        g.save();
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = (1 - f) ** 2;
        for (const [a, b, c, angle] of sparks.slice(0, 110)) {
          const d = u * (0.05 + Math.sqrt(f) * 0.42 * a);
          g.fillStyle = b > 0.35 ? "#ce280c" : "#ffbd58";
          g.beginPath();
          g.arc(
            x + d * Math.cos(angle),
            h * 0.5 + d * Math.sin(angle),
            c * 5,
            0,
            7,
          );
          g.fill();
        }
        g.restore();
      }
      glow(g, x, h * 0.5, u * (1 - f), "#ffb641ad");
      rays(g, x, h * 0.5, u, f, sparks);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const mistCache = new Map();
function glow(g, x, y, r, color) {
  let sprite = mistCache.get(color);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 96;
    const ctx = sprite.getContext("2d");
    const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);
    mistCache.set(color, sprite);
  }
  g.drawImage(sprite, x - r, y - r, r * 2, r * 2);
}
function rays(g, x, y, size, f, points) {
  g.save();
  g.translate(x, y);
  g.globalAlpha *= 1 - f;
  for (let i = 0; i < points.length; i++) {
    const [a, b, c, r] = points[i];
    const d = (1 - (1 - f) ** 4) * size * (0.13 + a);
    g.save();
    g.rotate(r + f * b * 0.25);
    g.fillStyle = i % 3 ? "#ffba50ac" : "#fff3bd";
    g.fillRect(d, 0, 2 + c * c * size * 0.15 * (1 - f), b * 2);
    g.restore();
  }
  g.restore();
}
function impact(g, x, y, size, f) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.42);
  g.globalAlpha *= 1 - f;
  glow(g, 0, 0, size * 0.68, "#ffc254");
  for (let j = 0; j < 3; j++) {
    g.strokeStyle = j ? "#ffb845bb" : "#fff5b7";
    g.lineWidth = j ? 1 : 4;
    g.beginPath();
    g.arc(0, 0, size * (0.1 + Math.sqrt(f) * (1 - j * 0.21)), 0, 7);
    g.stroke();
  }
  for (let j = 0; j < 22; j++) {
    const d = size * (0.14 + f * (j % 5) * 0.24);
    glow(
      g,
      Math.sin(j * 2.4) * d,
      Math.cos(j * 2.4) * d - f * size,
      size * (0.13 + f * 0.28),
      "#f8d9ad65",
    );
  }
  g.restore();
}
function battle(g, w, h, t, hit, dust) {
  const u = Math.min(w, h),
    phase = t * 0.005;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.save();
  g.globalCompositeOperation = "source-over";
  for (const sign of [-1, 1]) {
    for (let k = 0; k < 8; k++) {
      const scale =
        ((1 + k * 0.34) * u * (0.78 + 0.16 * Math.sin(k * 4 + sign))) / 870;
      const x = w * 0.5 + sign * (0.104 + k * 0.051) * w * (1 + t * 0.00006);
      const y = h * (0.365 + k * 0.023 + 0.031 * Math.cos(2 * k + sign));
      g.save();
      g.translate(x, y);
      g.scale(sign * scale, scale);
      g.globalAlpha *= 0.74;
      g.rotate(
        0.18 * Math.cos(k * 5 + sign) + 0.08 * Math.sin(k + phase * 0.42),
      );
      g.fillStyle = "#241714";
      g.fillRect(-0.75, -72, 1.5, 78);
      g.fillStyle = "#c48748";
      g.fillRect(-0.6, -74, 0.8, 12);
      for (let m = 0; m < 28; m++) {
        const wave = Math.sin(phase * 1.5 + k - m * 0.32);
        const d = m * 0.19 * wave;
        const height = 18 - m * 0.25 + Math.sin(m * 9) * m * 0.09;
        g.fillStyle =
          sign < 0
            ? `rgb(${135 + wave * 48},${21 + wave * 8},14)`
            : `rgb(19,${36 + wave * 15},${49 + wave * 21})`;
        g.fillRect(m, -65 + d, 1.2, height);
        g.fillStyle = "#da974e91";
        g.fillRect(m, -64 + d, 1.2, 0.48);
        g.fillRect(m, -67 + d + height, 1.2, 0.48);
      }
      g.restore();
    }
  }
  g.restore();
  for (const sign of [-1, 1]) {
    const fire = w * 0.5 + sign * u * 0.38;
    glow(
      g,
      fire,
      h * 0.29,
      u * (0.069 + 0.012 * Math.sin(t * 0.018)),
      "#ff83287d",
    );
    for (let j = 0; j < 14; j++) {
      const v = (j / 14 + t * 0.00029) % 1;
      glow(
        g,
        fire + u * 0.065 * v * Math.cos(v * 5 + phase * 0.14),
        h * 0.3 - u * 0.31 * v,
        u * (0.022 + 0.091 * v),
        "#838e9e20",
      );
    }
  }
  // 谷口枪阵依次前压，近景起伏幅度更大
  g.save();
  g.globalCompositeOperation = "source-over";
  for (const side of [-1, 1])
    for (let i = 0; i < 132; i++) {
      const row = i % 6,
        z = ((0.4 + row * 0.23) * u) / 900;
      const x =
        w * 0.5 +
        side *
          (w * (0.16 + 0.34 * ((i * 0.618) % 1) + row * 0.024) - t * 0.008 * z);
      const y = h * (0.408 + row * 0.03) + z * 9 * Math.cos(i * 13 + phase);
      g.fillStyle = row < 3 ? "#282328ad" : "#150f11db";
      g.beginPath();
      g.arc(x, y, 5 * z, 0, 7);
      g.fill();
      g.strokeStyle = "#241719";
      g.lineWidth = 1.6 * z;
      const tip = x - side * z * (14 + 10 * Math.sin(i + phase * 0.4)),
        high = y - z * (38 + (i % 21));
      g.beginPath();
      g.moveTo(x, y + 6 * z);
      g.lineTo(tip, high);
      g.stroke();
      g.fillStyle = "#ffce83";
      g.fillRect(tip, high, 1.4 * z, 4 * z);
    }
  g.restore();
  // 江面碎光由远及近
  for (const [a, b, c, r] of dust) {
    const z = ((b + t * 0.00019) % 1) ** 2;
    const x = w * 0.5 + (a - 0.5) * u * (0.03 + 0.46 * z);
    const y = h * (0.44 + 0.58 * z) + Math.sin(phase + r) * z * 6;
    g.fillStyle = c > 0.86 ? "#ffc87976" : "#beeaff42";
    g.fillRect(x, y, 1 + z * c * 24, z * 2);
  }
  for (let i = 0; i < 57; i++) {
    const f = (t / 1050 + i * 0.618) % 1;
    const x = (i % 2 ? f : 1 - f) * w,
      y = h * (0.11 + (i % 17) * 0.024 + f * f * 0.25);
    g.save();
    g.translate(x, y);
    g.rotate(i % 2 ? f * 0.45 : Math.PI - f * 0.45);
    const len = u * (0.06 + (i % 5) * 0.052);
    const trail = g.createLinearGradient(-len, 0, 0, 0);
    trail.addColorStop(0, "transparent");
    trail.addColorStop(1, "#ffb545");
    g.fillStyle = trail;
    g.fillRect(-len, 0, len, 1 + (i % 3) * 0.5);
    glow(g, 0, 0, 9, "#ff993c");
    g.restore();
  }
  g.restore();
  if (hit >= 0 && t - hit < 540) {
    for (const sign of [-1, 1]) {
      const scale = Math.max(w, h * 1.78) * (1 + (0.08 * t) / 1750);
      const x = w / 2 + sign * Math.min(w * 0.47, scale * 0.477);
      g.save();
      g.translate(x, h * 0.697);
      g.rotate(sign * 0.85);
      g.globalCompositeOperation = "lighter";
      impact(g, 0, 0, u * 0.35, (t - hit) / 540);
      g.restore();
    }
  }
}
