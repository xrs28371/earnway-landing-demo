// 短冲激、摩擦谱与材料共振分开编排。时间单位为毫秒。
let bus,
  gate,
  sources = new Set();
const levelNode = (c) => c.createGain(),
  vol = (n) => n.gain;
function unlock(e) {
  if (!e.isTrusted || !window.AudioContext || localStorage.mahjongQuiet === "1")
    return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
    }
    if (!bus) {
      bus = levelNode(ctx);
      gate = levelNode(ctx);
      const limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -10;
      limit.ratio.value = 10;
      limit.attack.value = 0.002;
      limit.release.value = 0.18;
      bus.connect(limit).connect(gate).connect(ctx.destination);
      ambience(region);
      for (let [ms, p] of [
        [8, -0.57],
        [14, 0.62],
      ]) {
        let d = ctx.createDelay(),
          r = levelNode(ctx),
          pan = ctx.createStereoPanner();
        pan.pan.value = p;
        d.delayTime.value = ms / 1000;
        vol(r).value = 0.065;
        bus.connect(d).connect(r).connect(pan).connect(limit);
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
      if (event === "click" && e.detail !== 0) return;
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
      if(bed){clearTimeout(bed.timer);bed.g.disconnect();bed=null}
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
// 牌边、牌腹、竹背。激励停止后由各个共振峰自行衰减。
function playCue(word, pos = 0, n = 14, offset = 0, strength = 1) {
  if (!bus || localStorage.mahjongQuiet === "1" || ctx.state !== "running")
    return;
  const start = ctx.currentTime + 0.009 + offset,
    sr = ctx.sampleRate,
    R = Math.random;
  function chip(ms, f, v, p = pos, d = 72, slide = false) {
    f*=[1,.89,1.12,1.24,.79,.94][region];
    const b = ctx.createBuffer(1, Math.ceil((sr * d) / 1000), sr),
      y = b.getChannelData(0);
    const modes = slide
      ? [
          [1, 1, 0.32],
          [1.85, 0.4, 0.19],
        ]
      : [
          [1, 1, d / 6],
          [1.58, 0.72, d / 10],
          [2.24, 0.44, 1.4],
          [0.56, 0.51, d / 7],
        ];
    f *= 0.965 + 0.07 * R();
    for (const [k, a, tau] of modes) {
      const w = 2 * Math.PI * Math.min(0.445, (k * f) / sr),
        r = Math.exp(-1000 / (sr * tau)),
        c = 2 * r * Math.cos(w);
      let h = 0,
        l = 0;
      for (let i = 0; i < y.length; i++) {
        const t = (i * 1000) / sr;
        const force = slide
          ? Math.sin((Math.PI * t) / d) ** 0.8 *
            (0.76 + 0.24 * Math.sin(0.32 * t))
          : Math.max(0, 1 - t / 2.4);
        const z = c * h - r * r * l + (R() * 2 - 1) * force;
        l = h;
        h = z;
        y[i] += a * z * Math.sin(w);
      }
    }
    let peak = 0.001;
    for (let i = 0; i < y.length; i++) peak = Math.max(peak, Math.abs(y[i]));
    for (let i = 0; i < y.length; i++)
      y[i] *= (v / peak) * Math.min(1, (y.length - i) / 90);
    const s = ctx.createBufferSource(),
      pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, p));
    s.buffer = b;
    s.connect(pan).connect(bus);
    sources.add(s);
    s.onended = () => sources.delete(s);
    s.start(start + ms / 1000);
  }
  const swipe = (t, d, f, v, p = pos) => chip(t, f, v, p, d, true);
  function row(times, f, v, step = 0, width = 0.75, d = 72) {
    times.forEach((t, i) =>
      chip(
        t,
        f + i * step,
        v * (0.86 + 0.14 * R()),
        pos + width * (i / (times.length - 1) - 0.5),
        d,
      ),
    );
  }
  // 画卷音轨。每个击点标记材质、延时、中心频率和声像。
  if(word==="画卷"){
    for(const strike of n.split(" ")){
      const [ms,f,p]=strike.slice(1).split("/").map(Number);
      const gain=.62+.38*strength, side=(p||0)/10;
      switch(strike[0]){
        case "风":swipe(ms,730,f,.13*gain,side);break;
        case "潮":swipe(ms,935,f,.21*gain,side);swipe(ms+250,571,f*3.1,.075,-side);break;
        case "鼓":chip(ms,f,.44*gain,side,475);chip(ms+15,2.15*f,.19,side,220);break;
        case "竹":row([ms,ms+39,ms+87],f,.2*gain,97,.84,45);break;
        case "雨":for(let k=0;k<15;k++)chip(ms+R()*450,f*(1+R()),.085*gain,R()*1.6-.8,62);break;
        case "雷":for(let k=0;k<8;k++)chip(ms+k*38,f*(1+R()),.32*gain/(1+k*.3),side,461);break;
        case "羽":swipe(ms,172,f,.11,side);swipe(ms+155,210,f*.76,.085,side*.7);break;
        case "磬":for(const k of [1,1.42,2.37])chip(ms,f*k,.24*gain/k,side,920/k);break;
        case "铃":chip(ms,f,.19*gain,side,506);chip(ms+79,f*1.18,.14,-side,324);break;
        case "弦":swipe(ms,185,f,.12,side);chip(ms+159,f,.2*gain,side,690);break;
      }
    }
    return;
  }
  switch (word) {
    case "开门": swipe(0,1050,230,.18);chip(105,368,.12,0,465,true);row([860,932,1190,1520],2020,.135,87);break;
    case "翻竹":
      swipe(0, 385, 1620, 0.067, -0.36);
      swipe(315, 390, 2720, 0.05, 0.37);
      row([128, 262, 468, 620], 1870, 0.1, 202);
      break;
    case "落子":
      swipe(0, 195, 1740, 0.047);
      chip(221, pos < 0 ? 2150 : 2830, 0.34, pos, 98);
      chip(252, 3600, 0.12);
      break;
    case "余韵":
      [0, 112, 296, 590].forEach((t, i) =>
        chip(t, 3230, 0.24 / (i + 1), 0.3 - i * 0.17, 132),
      );
      break;
    case "吃":
      swipe(0, 304, 2150, 0.069, -0.4);
      row([281, 371, 461], 2070, 0.31, 395);
      break;
    case "碰":
      swipe(54, 161, 1570, 0.064);
      row([223, 230, 244], 2320, 0.37, 320, 0.98, 90);
      chip(342, 3360, 0.16);
      break;
    case "明杠":
      row([202, 249, 296, 343], 2900, 0.31, -235);
      row([626, 639], 3340, 0.3, 300, 0.15);
      break;
    case "暗杠":
      swipe(0, 365, 1280, 0.076);
      row([395, 410, 526, 537], 1550, 0.31, 68, 0.55, 48);
      break;
    case "补杠":
      chip(117, 2130, 0.21);
      swipe(182, 224, 1940, 0.05);
      row([455, 478, 495], 3330, 0.28, 162, 0.16);
      break;
    case "听牌":
      row([0, 78, 369], 2810, 0.21, 550, 0.3, 116);
      break;
    case "胡": {
      swipe(0, 450, 1830, 0.116, -0.48);
      swipe(141, 474, 2480, 0.088, 0.45);
      const count = Math.max(1, Math.min(18, n));
      for (let i = 0; i < count; i++) {
        let p = 1.56 * ((i + 0.5) / count - 0.5),
          t = 390 + i * 32;
        chip(t, 1840 + R() * 1200, 0.31, p, 93);
        chip(t + 9 + R() * 15, 3300, 0.15, p);
      }
      row([980, 991, 1013, 1044], 2480, 0.28, 251, 1.34);
      row([1240, 1251, 1266], 1910, 0.37, 405, 0.42, 104);
      break;
    }
    case "自摸":
      swipe(0, 269, 2450, 0.069);
      chip(317, 3040, 0.44, pos, 108);
      row([512, 563, 612, 647, 672], 2030, 0.22, 210, 1.2);
      break;
    case "点炮":
      chip(7, 4060, 0.33, -0.6);
      swipe(42, 177, 3060, 0.078);
      chip(246, 1810, 0.41, 0.6);
      chip(265, 2470, 0.2, 0.6);
      break;
    case "流局":
      swipe(0, 731, 1440, 0.07);
      [93, 250, 470, 777].forEach((t, i) =>
        chip(t, 2420 - i * 275, 0.22 - i * 0.044, 0.55 - i * 0.36, 51),
      );
      break;
    case "洗牌":
      for (let i = 0; i < 3; i++)
        swipe(i * 190, 349, 1450 + i * 370, 0.066, (i - 1) * 0.51);
      for (let i = 0; i < 48; i++)
        chip(
          i * 14 + 13 * R(),
          1560 + R() * 2280,
          0.09 + 0.13 * R(),
          R() * 1.8 - 0.9,
          44 + R() * 34,
        );
      row([684, 712, 748, 777], 2120, 0.19, 115);
      break;
    case "骰子":
      for (let p of [-0.37, 0.37])
        [141, 302, 409, 476, 517, 546].forEach((t, i) =>
          chip(
            t + (p > 0 ? 45 : 0),
            3950 + R() * 680,
            0.31 / (1 + i * 0.46),
            p,
            47,
          ),
        );
      break;
    case "发牌":
      for (let i = 0; i < 4; i++) {
        let p = [0, 0.78, 0.1, -0.78][i];
        swipe(i * 194, 193, 1770, 0.056, p);
        for (let j = 0; j < 4; j++)
          chip(i * 194 + 242 + j * 29, 2070 + j * 215, 0.19, p);
      }
      break;
    case "摸牌":
      swipe(0, 219, window.reel != null ? 2540 : 1650, 0.066);
      chip(248, 2610, 0.2);
      swipe(296, 63, 2120, 0.036);
      break;
    case "打牌":
      swipe(0, 122, 1730, 0.044);
      swipe(204, 78, 1440, 0.048);
      chip(282, 2110, 0.41, pos, 101);
      chip(289, 3360, 0.19);
      chip(354, 2760, 0.13);
      break;
    case "结算":
      for (let i = 0; i < 13; i++)
        chip(88 + i * 34, 3520, 0.125, i * 0.08 - 0.48, 32);
      row([602, 616], 1750, 0.31, 380, 0.28);
      break;
    case "晋级":
      for (let i = 0; i < 3; i++)
        row([i * 185, i * 185 + 21, i * 185 + 45], 1810 + i * 580, 0.24, 161);
      break;
    case "签到":
      swipe(0, 115, 2760, 0.05);
      chip(124, 1910, 0.26, pos, 55);
      break;
    case "任务完成":
      row([0, 156, 175, 324], 2460, 0.18, 371, 0.56, 82);
      break;
    default:
      chip(0, 3190, 0.12, pos, 34);
  }
}

