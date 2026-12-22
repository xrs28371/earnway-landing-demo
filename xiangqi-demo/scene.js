// 顺木纹分成三片。切面保留棋子的字、材质和落点坐标。
function fracture(j,p) {
  if(quietView.matches) return;
  const board=$(".stage .board");
  ["0 0,38% 0,28% 42%,46% 64%,22% 100%,0 100%",
   "38% 0,73% 0,63% 35%,81% 75%,57% 100%,22% 100%,46% 64%,28% 42%",
   "73% 0,100% 0,100% 100%,57% 100%,81% 75%,63% 35%"].forEach((cut,i)=>{
    const chip=document.createElement("div");
    chip.className="cell splinter";
    chip.style.cssText=position(j)+";pointer-events:none;clip-path:polygon("+cut+")";
    chip.innerHTML=disk(p,true);
    board.append(chip);
    const pose=(d,z,a)=>`translate3d(${(i-1)*d}%,${(i===1?-1:.43)*d}%,${z}cqw) rotateZ(${(i-1)*a}deg) rotateX(${a*.65}deg)`;
    chip.animate([
      {transform:pose(0,1,0),easing:"ease-out"},
      {transform:pose(59,6,25),offset:.29,filter:"blur(.7px)",easing:"ease-in"},
      {transform:pose(93,.1,45),offset:.57,filter:"none",opacity:.94},
      {transform:pose(104,1.1,51),offset:.69},
      {transform:pose(114,0,55),offset:.83,opacity:.62},
      {transform:pose(116,0,56),opacity:0}
    ],{duration:580+i*35}).onfinish=()=>chip.remove();
  });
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
      const n = t > 4900 ? 4 : t > 2900 ? 2 : 1;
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
      battle(back, w, h, t);
    }
    // 落子由棋盘本地的接触阴影和棋子回弹表现。
    if(t>2730 && t<4800){
      const left=(t-2730)/2070*w;
      const sheen=g.createLinearGradient(left-w*.32,0,left+w*.28,h*.4);
      sheen.addColorStop(0,"transparent");
      sheen.addColorStop(.5,"#fff3cc12");
      sheen.addColorStop(1,"transparent");
      g.fillStyle=sheen;
      g.fillRect(0,0,w,h);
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
function battle(g, w, h, t) {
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
  g.restore();
}
