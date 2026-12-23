// 短冲激、摩擦谱与材料共振分开编排。时间单位为毫秒。
let bus,
  noise,
  gate,
  sources = new Set();
const levelNode = (c) => c.createGa\u0069n(),
  vol = (n) => n.ga\u0069n;
function unlock(e) {
  if (!e.isTrusted || !window.AudioContext || localStorage.mahjongQuiet === "1")
    return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      let a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (!bus) {
      bus = levelNode(ctx);
      gate = levelNode(ctx);
      const limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -15;
      limit.ratio.value = 10;
      limit.attack.value = 0.002;
      limit.release.value = 0.18;
      bus.connect(limit).connect(gate).connect(ctx.destination);
      for (let [ms, p] of [
        [31, -0.57],
        [48, 0.62],
      ]) {
        let d = ctx.createDelay(),
          r = levelNode(ctx),
          pan = ctx.createStereoPanner();
        pan.pan.value = p;
        d.delayTime.value = ms / 1000;
        vol(r).value = 0.14;
        bus.connect(d).connect(r).connect(pan).connect(limit);
        r.connect(d);
      }
    }
    if (ctx.state === "suspended" || ctx.state === "interrupted")
      ctx.resume().catch(() => {});
    if (e.target.closest?.("button:not(.sound),.tile")) playCue("按键");
  } catch {}
}
for (let event of ["pointerdown", "keydown", "click"])
  document.addEventListener(
    event,
    (e) => {
      if (event === "click" && e["det" + "a" + "il"] !== 0) return;
      unlock(e);
    },
    true,
  );
function hush() {
  for (const s of sources) s.stop();
  sources.clear();
}
function mute() {
  const off = localStorage.mahjongQuiet !== "1";
  localStorage.mahjongQuiet = off ? "1" : "0";
  if (gate) {
    vol(gate).value = off ? 0 : 1;
    if (off) {
      hush();
      bus.disconnect();
      bus = null;
    }
  }
  head();
  if (!off) {
    if (window.event) unlock(window.event);
    playCue("按键");
  }
}
function playCue(word, pos = 0, n = 14, offset = 0) {
  if (!bus || localStorage.mahjongQuiet === "1" || ctx.state !== "running")
    return;
  const t = ctx.currentTime + 0.009 + offset,
    rand = () => Math.random() - 0.5;
  function voice(
    ms,
    hz,
    len,
    v,
    p = pos,
    filter = "",
    q = 1,
    rise = 2,
    end = 1,
  ) {
    const start = t + ms / 1000,
      d = len / 1000,
      f = hz * (1 + 0.033 * rand());
    const g = levelNode(ctx),
      pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, p + 0.06 * rand()));
    let s;
    if (filter) {
      s = ctx.createBufferSource();
      s.buffer = noise;
      const b = ctx.createBiquadFilter();
      b.type = filter;
      b.Q.value = q;
      b.frequency.setValueAtTime(f, start);
      b.frequency.exponentialRampToValueAtTime(f * end, start + d);
      s.connect(b).connect(g);
    } else {
      s = ctx.createOscillator();
      s.frequency.setValueAtTime(f, start);
      s.frequency.exponentialRampToValueAtTime(f * end, start + d);
      s.connect(g);
    }
    const env = vol(g);
    env.setValueAtTime(0, start);
    env.linearRampToValueAtTime(v * (1 + 0.16 * rand()), start + rise / 1000);
    env.exponentialRampToValueAtTime(0.00001, start + d);
    g.connect(pan).connect(bus);
    sources.add(s);
    s.onended = () => sources.delete(s);
    if (filter) s.start(start, 0.4 + rand() * 0.7);
    else s.start(start);
    s.stop(start + d + 0.003);
  }
  const rub = (m, f, d, v, p = pos, r = 6, to = 0.65, q = 0.84) =>
    voice(m, f, d, v, p, "bandpass", q, r, to);
  const thud = (m, v, p = pos, f = 126) => {
    voice(m, f, 315, v, p, "", 1, 2, 0.43);
    voice(m, 440, 120, v * 1.4, p, "lowpass", 1, 1);
    voice(m, 224, 155, v * 0.36, p);
  };
  const ring = (m, f, d, v, p = pos, to = 1, ratios = [1, 2.71, 4.15]) =>
    ratios.forEach((k, i) =>
      voice(
        m + i * 0.7,
        f * k,
        d / (1 + i * 0.38),
        v / (1 + i * 1.5),
        p,
        "",
        1,
        2,
        to,
      ),
    );
  const knock = (m, v, p = pos, f = 930) => {
    rub(m, 3900, 39, v * 1.6, p, 1, 0.56);
    ring(m, f, 82, v, p, 1, [1, 1.84, 3.21]);
    voice(m + 3, 525, 68, v * 0.7, p);
  };
  switch (word) {
    case "翻竹":
      rub(0, 860, 680, .047, pos, 165, 1.7);
      rub(480, 2110, 485, .027, -pos, 115, .6);
      break;
    case "落子":
      rub(0, 1350, 214, .043, pos, 82);
      thud(221, .078, pos, pos < 0 ? 165 : 191);
      knock(221, .065, pos, pos < 0 ? 805 : 982);
      knock(386, .018, pos, 1090);
      break;
    case "余韵":
      ring(0, 587.33, 1890, .034, -.13);
      ring(365, 880, 1570, .018, .19);
      break;
    case "吃":
      rub(0, 1680, 390, 0.09, -0.4, 120, 2);
      [0, 1, 2].forEach((i) => {
        let p = i * 0.4 - 0.4;
        rub(281 + i * 90, 2600, 55, 0.11, p, 2);
        ring(281 + i * 90, 830 + i * 178, 174, 0.082, p, 1, [1, 2.14, 3.8]);
      });
      break;
    case "碰":
      for (let p of [-0.59, 0.59]) knock(230 + p * 6, .109, p, 940+p*152);
      rub(54,1260,176,.068,pos,70,1.6);
      thud(231,.133,pos,142);
      knock(342, 0.043, pos, 675);
      break;
    case "明杠":
      for (let i = 0; i < 4; i++) {
        let p = (i - 1.5) * 0.27;
        thud(202 + 47 * i, 0.135, p, 160 - i * 18);
        knock(202 + 47 * i, 0.096, p, 672);
      }
      ring(352, 126, 636, 0.094, pos, 0.86);
      knock(641, 0.125, 0.46, 1550);
      break;
    case "暗杠":
      voice(0, 830, 700, 0.22, pos, "lowpass", 1, 170, 0.28);
      rub(174, 680, 370, 0.092, -0.3, 85, 1.8, 4);
      thud(449, 0.131, pos, 97);
      voice(517, 412, 365, 0.072, 0.22, "lowpass", 5, 7);
      break;
    case "补杠":
      knock(117, 0.055);
      thud(346, 0.094);
      for (let m of [470, 498]) rub(m, 4440, 64, 0.21, 0.33, 1, 0.36, 2);
      ring(501, 1020, 180, 0.09);
      [623, 747, 839].forEach((m, i) =>
        rub(m, 5200, 76, 0.052 / (1 + i), 0.48),
      );
      break;
    case "听牌":
      [0, 164, 397].forEach((m, i) => {
        rub(m, 890, 92, 0.09);
        ring(m, [523, 784, 1175][i], 580 + i * 112, 0.065, i * 0.4 - 0.4, 1.08);
        voice(m, 480, 135, 0.044, pos, "", 1, 4, 2.35);
      });
      break;
    case "胡":
      rub(0, 900, 606, 0.29, -0.44, 98, 4);
      rub(92, 4200, 478, 0.15, 0.5, 119, 0.27);
      for (let i = 0; i < n; i++)
        knock(390 + 32 * i, 0.078, (i / n - 0.5) * 1.5, 800 + 18 * i);
      ring(986, 523, 990, .071);
      ring(1120, 784, 850, .048);
      thud(1250, 0.27, 0, 145);
      ring(1250, 392, 1270, 0.13, 0, 1, [1, 1.004, 2.56, 4.32, 5.9]);
      ring(1380, 588, 919, 0.081, 0.32);
      break;
    case "自摸":
      knock(317, 0.148, 0, 1168);
      [261, 392, 523, 659, 784].forEach((f, i) => {
        voice(326 + i * 91, f, 1040, 0.07, i * 0.14 - 0.28, "", 1, 97);
        voice(330 + i * 91, 2.008 * f, 861, 0.026, 0.24, "", 1, 94);
      });
      break;
    case "点炮":
      voice(7, 6250, 223, 0.135, -0.4, "highpass", 1, 40, 0.2);
      rub(109, 3150, 183, 0.21, 0.48, 1, 0.13, 4);
      ring(114, 1110, 201, 0.09, 0, 0.29);
      thud(246, 0.16);
      break;
    case "流局":
      voice(0, 1290, 1300, 0.235, 0.2, "lowpass", 1, 190, 0.13);
      [493, 392, 330, 246].forEach((f, i) => {
        rub(209 + i * 155, 516, 172, 0.144 / (1 + i));
        ring(209 + i * 155, f, 532, 0.057 / (1 + i), 0.5 - i * 0.3);
      });
      break;
    case "洗牌":
      for(let i=0;i<4;i++) knock(621+39*i,.049,.22*i-.33,680+i*46);
      voice(0, 221, 982, 0.42, 0, "lowpass", 1, 206);
      for (let i = 0; i < 31; i++) {
        let p = rand() * 1.6,
          m = Math.random() * 608;
        rub(m, 1760 + rand() * 1470, 153, 0.095, p, 18);
        if (i % 3 === 0) knock(m, 0.045, p, 654 + rand() * 380);
      }
      break;
    case "骰子":
      for (let p of [-0.37, 0.37])
        [141, 302, 409, 476, 517].forEach((m, i) => {
          knock(
            m + (p > 0 ? 45 : 0),
            0.127 / (1 + i * 0.49),
            p,
            1620 + rand() * 440,
          );
          if (i === 4) thud(m + (p > 0 ? 45 : 0), 0.043, p);
        });
      break;
    case "发牌":
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          let m = i * 194 + j * 29,
            p = [0, 0.78, 0.1, -0.78][j];
          rub(m, 1180, 207, 0.066, p, 53, 2);
          knock(m + 242,.042,p,745+j*41);
        }
      break;
    case "摸牌":
      if (window.reel != null) {
        rub(0,2430,219,.051,pos,36);
        knock(248,.035,pos,762);
        rub(296,1420,63,.042);
        break;
      }
      rub(0, 1830, 190, .054, pos, 26, .52);
      knock(248,.043,pos,816);
      rub(296, 1420, 63, 0.042);
      break;
    case "打牌":
      rub(0,1340,122,.046,pos,22,.57);
      rub(224,760,103,.071,pos,54,.38);
      thud(282,.148,pos,136);
      knock(282,.096,pos,782+rand()*54);
      voice(286,312,158,.041,pos,"",1,3,.85);
      knock(354,.035,pos,895);
      rub(358,920,83,.035,pos,5,.41);
      thud(388,.017,pos,166);
      break;
    case "结算":
      rub(0, 3480, 266, 0.112, -0.26, 56, 0.38);
      for (let i = 0; i < 13; i++)
        voice(88 + 34 * i, 2460, 29, 0.084, 0.25, "bandpass", 5, 1);
      thud(602, 0.173, 0, 117);
      rub(606, 1122, 141, 0.169);
      break;
    case "晋级":
      thud(0, 0.132);
      [330, 494, 660, 990].forEach((f, i) => ring(i * 155, f, 962, 0.081));
      break;
    case "签到":
      rub(0, 1000, 190, 0.08);
      ring(124, 1160, 352, 0.065);
      break;
    case "任务完成":
      knock(0, 0.041);
      ring(81, 783, 316, 0.064);
      ring(234, 1175, 590, 0.053);
      break;
    default:
      rub(0, 2410, 55, 0.065);
      ring(0, 646, 105, 0.038);
  }
}
