// 起点与时长用毫秒。盘面中央的低阶模态比边缘持续得久。
function score(word, j = 40, o = "胜") {
  const edge = Math.abs(X(j ?? 40) - 4) / 4;
  const wood = (t, f, v = 0.17, d = 168) => ["木", t, d, f, v],
    board = (t, f = 104, v = 0.16, d = 438) => ["盘", t, d, f, v],
    drum = (t, f, v = 0.22, d = 705) => ["鼓", t, d, f, v],
    bell = (t, f, v = 0.103, d = 1120) => ["磬", t, d, f, v],
    sand = (t, d, v = 0.11, f = 780) => ["砂", t, d, f, v];
  if(Array.isArray(word)) return word;
  switch (word) {
    case "选中":
      return [sand(0, 87, 0.09), wood(48, 382, 0.094, 103)];
    case "放回":
      return [wood(0, 216, 0.129), board(8, 127, 0.063, 242)];
    case "走子":
      return [
        sand(0, 304, 0.22, 990),
        sand(96, 210, 0.105, 455),
        ...(o === "炮" ? [drum(29, 89, 0.15, 306)] : []),
      ];
    case "落地":
      return [
        wood(0, 253 + edge * 29, 0.29, 195),
        board(4, 102 + edge * 12, 0.212, 520 - 153 * edge),
        wood(51 + edge * 23, 367, 0.048, 85),
      ];
    case "吃子":
      return [
        wood(0, 359, 0.293, 127),
        wood(23, 277, 0.25),
        board(42, 92, 0.25, 585),
        sand(89, 309, 0.163),
        wood(165, 312, 0.14),
        wood(269, 242, 0.085),
        wood(327, 208, 0.046),
        ...(o === "炮"
          ? [drum(0, 66, 0.27, 643), bell(116, 183, 0.078, 609)]
          : []),
      ];
    case "将军":
      return [
        drum(0, 86, 0.28),
        wood(0, 207, 0.19),
        drum(192, 112, 0.17, 375),
        drum(361, 69, 0.31, 943),
        bell(367, 218, 0.156, 1570),
      ];
    case "应将":
      return [
        wood(0, 324, 0.18),
        sand(27, 221, 0.15),
        board(214, 143, 0.19),
        bell(261, 273, 0.071, 482),
      ];
    case "将死":
      return [
        drum(0, 105),
        drum(124, 92),
        drum(222, 81),
        wood(446, 198, 0.31),
        board(450, 72, 0.24, 810),
        bell(462, o === "胜" ? 247 : 124, 0.15, 1880),
      ];
    case "困毙":
      return [
        sand(0, 724, 0.174, 420),
        board(87, 135, 0.16, 676),
        wood(712, 165, 0.21, 82),
        board(719, 79, 0.19, 296),
      ];
    case "悔棋":
      return [
        sand(0, 353, 0.21, 620),
        wood(304, 298, 0.14, 97),
        sand(343, 190, 0.15, 930),
        wood(528, 201, 0.16),
      ];
    case "开场":
      return [
        bell(0, 146, 0.135, 2280),
        sand(340, 1690, 0.12, 450),
        drum(715, 73),
        drum(1540, 98),
        drum(2064, 82),
        ...squares
          .filter((i) => army[i] !== ".")
          .map((i) => wood(beat(i), side(army[i]) > 0 ? 262 : 205, 0.114, 115)),
        board(4010, 88, 0.23, 815),
        bell(4060, 219, 0.126, 1460),
      ];
    case "胜":
      return [
        drum(0, 98),
        bell(0, 146),
        bell(241, 219),
        drum(505, 110),
        bell(512, 292, 0.137, 1550),
      ];
    case "负":
      return [
        wood(0, 179),
        bell(68, 164, 0.125),
        board(513, 82, 0.184, 1040),
        bell(578, 110, 0.094, 1320),
      ];
    case "和":
      return [
        bell(0, 196, 0.092, 734),
        bell(508, 196, 0.077, 958),
        board(518, 98, 0.128),
      ];
    case "按钮":
      return [wood(0, 326, 0.089, 68)];
    case "非法":
      return [wood(0, 166, 0.16, 87), wood(122, 154, 0.162, 82)];
    case "残局":
      return [sand(0, 215), bell(153, 164, 0.088, 688), wood(343, 246, 0.12)];
    case "难度":
      return [wood(0, 204), wood(88, 255, 0.13), wood(166, 306, 0.098)];
    case "选场":
      return [board(0, 123), sand(31, 232, 0.135), wood(207, 276, 0.115)];
    case "限时":
      return [0, 252, 504, 756].map((t, i) =>
        wood(t, i % 2 ? 238 : 357, 0.137, 94),
      );
    case "计时":
      return [wood(0, 317, 0.121, 79), bell(138, 246, 0.087, 422)];
    case "入座":
      return [
        sand(0, 387, 0.165, 536),
        wood(275, 189),
        board(288, 94, 0.176, 648),
      ];
    case "签到":
      return [
        wood(0, 227, 0.181),
        board(12, 115, 0.11),
        bell(174, 328, 0.074, 641),
      ];
    case "任务完成":
      return [
        wood(0, 267, 0.13),
        bell(77, 220, 0.078, 558),
        bell(259, 330, 0.082, 769),
      ];
    case "残局通关":
      return [drum(0, 82), drum(171, 123), bell(406, 246, 0.119, 1220)];
    case "晋级":
      return [98, 123, 146]
        .map((f, i) => drum(166 * i, f, 0.176, 457))
        .concat([bell(560, 196), bell(722, 294, 0.12, 1410)]);
    case "救济":
      return [
        board(0, 107, 0.145),
        wood(176, 297, 0.139),
        wood(367, 198, 0.135),
      ];
    case "升级礼":
      return [sand(0, 263, 0.147), bell(193, 185), bell(489, 277, 0.098, 884)];
    case "复盘":
      return [
        wood(0, 285, 0.114, 106),
        sand(74, 185, 0.147),
        wood(264, 285, 0.087, 92),
      ];
  }
}
const playing = new Set(),
  samples = new Map(),
  rate = 32000;
const woodModes = {
  木: [
    [1, 1, 1],
    [2.68, 0.64, 0.54],
    [4.73, 0.48, 0.31],
    [7.18, 0.25, 0.18],
    [9.57, 0.15, 0.11],
  ],
  盘: [
    [1, 1, 1],
    [1.78, 0.49, 0.72],
    [3.29, 0.32, 0.42],
    [5.84, 0.17, 0.21],
  ],
  鼓: [
    [1, 1, 1],
    [1.49, 0.53, 0.65],
    [2.16, 0.31, 0.48],
    [3.77, 0.25, 0.21],
  ],
  磬: [
    [1, 1, 1],
    [1.009, 0.42, 0.86],
    [2.43, 0.39, 0.61],
    [3.84, 0.27, 0.42],
    [6.21, 0.13, 0.25],
  ],
};
function synthesis(rows) {
  const data = new Float32Array(
    Math.ceil(Math.max(...rows.map(([, t, d]) => t + d)) * 32) + 2,
  );
  for (const [kind, t, d, f, v] of rows) {
    let phase = 0,
      low = 0,
      smooth = 0;
    const count = d * 32,
      first = Math.round(t * 32);
    for (let i = 0; i < count; i++) {
      const x = i / count,
        s = i / rate;
      let y = 0;
      if (kind === "砂") {
        const grain =
          0.5 + 0.21 * sin(189 * s) + 0.16 * sin(351 * s) + 0.13 * sin(523 * s);
        low += ((Math.random() * 2 - 1 - low) * 6 * f) / rate;
        smooth += (low - smooth) * 0.075;
        y = (low - smooth) * grain * Math.sin(Math.PI * x) ** 0.68 * 2.8;
      } else {
        phase +=
          ((2 * PI * f) / rate) *
          (1 +
            (kind === "鼓" ? 0.78 : kind === "木" ? 0.16 : 0.032) *
              Math.exp(-s * (kind === "鼓" ? 37 : 157)));
        for (const [k, a, l] of woodModes[kind])
          y += sin(phase * k) * a * Math.exp((-5.6 * x) / l);
        y *= Math.min(1, i / (kind === "磬" ? 286 : kind === "盘" ? 115 : 24));
      }
      data[first + i] += v * y * Math.min(1, (count - i) / 113);
    }
  }
  for (let i = 0; i < data.length; i++)
    data[i] = 0.77 * Math.tanh(data[i] * 1.27);
  return data;
}
// 左右山壁的早反射与逐渐变暗的扩散尾音
let valley;
function valleyBus() {
  if (valley) return valley;
  const input = ctx.createGain(),
    echo = ctx.createConvolver(),
    sr = ctx.sampleRate,
    ir = ctx.createBuffer(2, Math.round(sr * 1.94), sr);
  for (let ch = 0; ch < 2; ch++) {
    const a = ir.getChannelData(ch);
    let low = 0;
    for (let i = Math.round(sr * 0.058); i < a.length; i++) {
      const t = i / sr;
      low += (Math.random() * 2 - 1 - low) * (0.22 / (1 + t * 3));
      a[i] =
        low * Math.exp(-3.72 * (t - 0.058)) * 0.039 * Math.sqrt(48000 / sr);
    }
    for (const [ms, v] of [
      [67, 0.133],
      [126, 0.094],
      [213, 0.063],
    ])
      a[Math.round(((ms + ch * 17) * sr) / 1000)] += v;
  }
  echo.normalize = false;
  echo.buffer = ir;
  // 为落盘、将军与山谷回声叠加留出余量。
  input.gain.value = 0.45;
  input.connect(ctx.destination);
  input.connect(echo).connect(ctx.destination);
  return (valley = { input, echo });
}
function stopSound() {
  for (let el of playing) {
    el.stop();
    el.disconnect();
  }
  playing.clear();
  if (valley) {
    valley.echo.disconnect();
    valley.input.disconnect();
    valley = null;
  }
}
function unlock() {
  if (localStorage.xiangqiQuiet === "1" || !window.AudioContext) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch {}
}
function sound(word, j, o) {
  if (!unlock()) return;
  let rows = score(word, j, o);
  if (!rows) return;
  const id = JSON.stringify(rows);
  if (!samples.has(id)) {
    const pcm = synthesis(rows),
      buf = ctx.createBuffer(1, pcm.length, rate);
    buf.copyToChannel(pcm, 0);
    samples.set(id, buf);
  }
  if (playing.size >= 12) {
    const first = playing.values().next().value;
    first.stop();
    first.disconnect();
    playing.delete(first);
  }
  const el = ctx.createBufferSource();
  el.buffer = samples.get(id);
  el.connect(valleyBus().input);
  playing.add(el);
  el.onended = () => {
    playing.delete(el);
    el.disconnect();
  };
  el.start(0, word === "开场" ? Math.max(0, (j || 0) / 1000) : 0);
}
function mute() {
  stopSound();
  localStorage.xiangqiQuiet = localStorage.xiangqiQuiet === "1" ? "0" : "1";
  head();
  sound("按钮");
}
document.addEventListener("pointerdown", unlock, true);
document.addEventListener(
  "click",
  (e) => {
    const el = e.target.closest("button");
    if (!el || el.closest("#opening,.tabs") || el.matches(".sound")) return;
    const cmd = el.getAttribute("onclick") || "";
    if (/undo|collect|weekly|takeGift|relief/.test(cmd)) return;
    const word = /levels|chess\(\d/.test(cmd)
      ? "残局"
      : /timing|limit/.test(cmd)
        ? "计时"
        : /review/.test(cmd)
          ? "复盘"
          : /chess/.test(cmd)
            ? "入座"
            : "按钮";
    queueMicrotask(() => setTimeout(() => sound(word), 0));
  },
  true,
);
