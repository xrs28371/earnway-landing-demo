// 名称对应轨迹、主色、基音、时长和震幅。短动作使用落点坐标。
const scores = {
  摸牌: ["spiral", "#91e2c8", 725, 440, 0],
  打牌: ["fan", "#ffcb74", 240, 480, 2],
  碰: ["clash", "#ffb858", 185, 960, 9],
  明杠: ["pillar", "#ffd988", 310, 1040, 10],
  暗杠: ["eclipse", "#9ebfc4", 106, 1130, 11],
  补杠: ["gather", "#cee49b", 410, 990, 7],
  听牌: ["petals", "#ffc1a0", 810, 900, 1],
  胡: ["storm", "#ffce61", 523, 2040, 15],
  自摸: ["sun", "#ffe5a4", 660, 800, 4],
  点炮: ["fuse", "#ff7746", 127, 810, 7],
  流局: ["mist", "#bacfc8", 320, 1200, 0],
  洗牌: ["whirl", "#94e3cd", 225, 900, 1],
  发牌: ["compass", "#ffe2a1", 460, 990, 2],
  骰子: ["dice", "#ffae68", 355, 600, 3],
  结算: ["scroll", "#efd095", 384, 920, 2],
  晋级: ["crown", "#ffcf57", 510, 1560, 7],
  签到: ["coins", "#ffcf76", 690, 1090, 3],
  任务完成: ["stars", "#b2e2cc", 830, 1040, 3],
};
let epoch = 0;
function clearEffects() {
  epoch++;
  document.querySelectorAll(".spectacle").forEach((e) => e.remove());
}
function effect(word, anchor, delay = 0, caption = "") {
  if (delay) {
    const version = epoch,
      owner = modal.open ? modal.querySelector("h2") : null;
    return setTimeout(() => {
      if (version === epoch && (!owner || (owner.isConnected && modal.open)))
        effect(word, anchor, 0, caption);
    }, delay);
  }
  const [shape, color, hz, life, kick] = scores[word],
    local = !!anchor;
  const layer = document.createElement("div");
  layer.className = "spectacle";
  layer.dataset.action = word;
  layer.setAttribute("popover", "manual");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;margin:0;border:none;padding:0;width:100%;height:100%;pointer-events:none;background:transparent;overflow:hidden;z-index:999";
  (modal.open ? modal : document.body).append(layer);
  if (layer.showPopover) layer.showPopover();
  else layer.removeAttribute("popover");
  const w = innerWidth,
    h = innerHeight,
    u = Math.min(w, h),
    box = anchor?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : w / 2,
    y = box ? box.top + box.height / 2 : h * 0.48;
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d");
  const scale = Math.min(1, 900 / w, 850 / h);
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.style.cssText = "width:100%;height:100%";
  g.scale(scale, scale);
  layer.append(canvas);
  const loud = kick >= 7,
    gold = shape === "storm",
    size = local ? Math.min(116, u * 0.2) : u * (loud ? 0.65 : 0.43);
  let start, letter;
  if (!local || loud) {
    const label = document.createElement("div");
    label.textContent = word;
    const big = gold || shape === "alarm" || shape === "cross";
    label.style.cssText = `position:absolute;left:50%;top:${local ? 32 : 48}%;translate:-50% -50%;white-space:nowrap;text-align:center;font:${u * (big ? 0.3 : loud ? 0.22 : 0.125)}px/1.1 var(--calligraphy);color:${color};background:linear-gradient(#fffde1 10%,${color} 53%,#ffefbe 72%,${color});background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px #692904) drop-shadow(0 7px 5px #130905) drop-shadow(0 0 18px ${color}80)`;
    layer.append(label);
    if (caption) {
      const sub = document.createElement("div");
      sub.textContent = caption;
      sub.style.cssText =
        "font:clamp(17px,3vmin,30px) var(--calligraphy);-webkit-text-fill-color:#fff4c2;letter-spacing:.15em";
      label.append(sub);
    }
    const entry =
      {
        clash: "scaleX(4) scaleY(.15)",
        pillar: "translateY(-50vh)",
        eclipse: "scale(.08) rotate(-45deg)",
        reverse: "rotate(90deg)",
        scroll: "scaleX(.05)",
        crown: "translateY(45vh)",
        mist: "translateY(-12vh)",
        gather: "scale(.1)",
        blade: "skew(-40deg)",
      }[shape] || "scale(3.2) rotate(-12deg)";
    letter = label.animate(
      [
        { transform: entry, opacity: 0 },
        { transform: "scale(.89)", opacity: 1, offset: 0.16 },
        { transform: "scale(1.08) rotate(-5deg)", offset: 0.27 },
        { transform: "rotate(-4deg)", opacity: 1, offset: 0.71 },
        { transform: "scale(1.35) translateY(-12%)", opacity: 0 },
      ],
      { duration: life, fill: "both" },
    );
    letter.pause();
  }
  if (kick)
    (modal.open ? modal : app).animate(
      [0, -1, 0.8, -0.55, 0.32, -0.16, 0].map((n) => ({
        translate: `${kick * n}px ${kick * n * 0.55}px`,
      })),
      260,
    );
  [hz, hz * 1.5, hz * 2].forEach((v, i) =>
    setTimeout(() => {
      if (layer.isConnected) tone(v, 0.29 + i * 0.1);
    }, i * 72),
  );
  if (loud)
    for (const delay of [0, 160, 390])
      setTimeout(() => {
        if (layer.isConnected) drum();
      }, delay);
  const tau = Math.PI * 2,
    particles = Array.from(
      { length: gold ? 540 : loud ? 190 : local ? 32 : 95 },
      (_, i) => ({
        a: i * 2.4,
        r: 0.25 + Math.random(),
        s: 1 + Math.random() * (loud ? 6 : 3),
        b: Math.random(),
      }),
    );
  function frame(now) {
    start ??= now;
    const t = Math.max(0, (now - start) / life);
    if (letter) letter.currentTime = now - start;
    if (
      t >= 1 ||
      !layer.isConnected ||
      (layer.parentNode === modal && !modal.open)
    ) {
      layer.remove();
      return;
    }
    const q = 1 - (1 - t) ** 3;
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(x, y);
    g.globalAlpha = Math.min(1, (1 - t) * 3);
    if (!local || loud) {
      const shade = g.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        Math.max(w, h) * 0.69,
      );
      shade.addColorStop(0, color + "98");
      shade.addColorStop(0.32, "#190f09a6");
      shade.addColorStop(
        1,
        shape === "alarm" || shape === "clock" ? "#ad1705" : "#0b0b0af5",
      );
      g.save();
      g.globalAlpha *=
        shape === "alarm" || shape === "clock"
          ? 0.75 + 0.24 * Math.cos(t * 19)
          : 0.85;
      g.fillStyle = shade;
      g.fillRect(-x, -y, w, h);
      g.restore();
    }
    g.strokeStyle = color;
    g.fillStyle = color;
    for (let k = 0; k < 3; k++) {
      let radius = size * (0.09 + q * (0.52 + k * 0.21));
      if (["reverse", "gather", "cage", "eclipse"].includes(shape))
        radius = size * (1.06 - q * (0.83 - k * 0.16));
      g.save();
      g.rotate((shape === "reverse" ? -1 : 1) * t * (k + 1));
      g.lineWidth = (k ? 1 : 5) * (1 - t) + 0.3;
      g.setLineDash(k === 1 ? [2, 8] : [radius * 1.45, radius * 0.12]);
      g.beginPath();
      if (shape === "cage" || shape === "dice")
        g.rect(-radius, -radius, 2 * radius, 2 * radius);
      else g.arc(0, 0, radius, 0, tau);
      g.stroke();
      g.restore();
    }
    if (loud) {
      // 笔锋飞白和放射光束，沿书法重心展开。
      g.save();
      const radius = size * (0.26 + 0.25 * q);
      g.rotate(-0.17);
      g.scale(1, 0.58);
      for (let j = 0; j < 14; j++) {
        g.beginPath();
        g.strokeStyle = j % 4 ? "#170d09ac" : color + "92";
        g.lineWidth = (j % 4 ? 9 : 1.3) * Math.min(1, u / 580);
        g.arc(
          0,
          0,
          radius * (0.75 + j * 0.031),
          j * 2.4,
          j * 2.4 + q * (2.1 + (j % 3)),
        );
        g.stroke();
      }
      g.restore();
      g.save();
      g.globalAlpha *= 0.42 * (1 - t);
      for (let i = 0; i < 42; i++) {
        g.rotate(2.4);
        g.beginPath();
        g.moveTo(size * 0.15, 0);
        g.lineTo(q * size * (0.68 + (i % 7) * 0.13), -2);
        g.lineTo(size * 0.4, 1 + (i % 4));
        g.fill();
      }
      g.restore();
    }
    particles.forEach(({ a, r, s, b }, i) => {
      let angle = a,
        d = q * r * size,
        dx = 0,
        dy = 0;
      switch (shape) {
        case "spiral":
          angle += q * 4;
          break;
        case "fan":
          angle = -1.57 + (b - 0.5) * 2.6;
          break;
        case "clash":
          angle = (i % 2) * Math.PI + (b - 0.5) * 0.68;
          dx = (i % 2 ? 1 : -1) * w * Math.max(0, 1 - t * 6);
          break;
        case "pillar":
          dx = (b - 0.5) * w * 0.6;
          angle = -1.57;
          break;
        case "eclipse":
          d *= 0.68;
          angle -= q * 2;
          break;
        case "gather":
          d = (1 - q) * r * u;
          break;
        case "petals":
          dy = t * t * h * 0.44;
          dx = 20 * Math.sin(a + 9 * t);
          break;
        case "storm":
          if (i % 2) {
            dx = (b - 0.5) * w;
            dy = (((r + t * 1.4) % 1) - 0.5) * h;
            d = 0;
          }
          break;
        case "sun":
          angle = ((i % 24) * tau) / 24;
          break;
        case "fuse":
          angle = 3.9 + b * 0.22;
          break;
        case "mist":
          dx = (b - 0.5) * w;
          dy = t * h * 0.3;
          d *= 0.3;
          break;
        case "whirl":
          angle += t * 7;
          d *= 1 - t * 0.7;
          break;
        case "compass":
          angle = ((i % 4) * tau) / 4 + b * 0.1;
          break;
        case "dice":
          dy = -Math.abs(Math.sin(t * 9)) * 65;
          break;
        case "scroll":
          dy = (b - 0.5) * u * 0.2;
          angle = (i % 2) * Math.PI;
          break;
        case "crown":
          angle = -2.5 + (i % 7) * 0.31;
          break;
        case "coins":
          dy = t * t * h * 0.74;
          angle = -2.9 + b * 2.65;
          break;
        case "stars":
          angle = ((i % 5) * tau) / 5 - 1.57 + b * 0.21;
          break;
      }
      g.save();
      g.translate(dx + Math.cos(angle) * d, dy + Math.sin(angle) * d);
      g.rotate(angle + t * 5 * b);
      g.fillStyle = i % 3 ? color : "#fff5c4";
      if (shape === "shatter" || shape === "eclipse") {
        g.fillStyle = ["#190e08", "#bf8046", "#ffde9a", "#261710"][i % 4];
        g.beginPath();
        g.moveTo(-s * 3, s);
        g.lineTo(s, -s * 2);
        g.lineTo(2 * s, s);
        g.closePath();
        g.fill();
      } else if (shape === "coins" || shape === "petals") {
        g.beginPath();
        g.ellipse(0, 0, s * 2, s, 0, 0, tau);
        g.fill();
      } else g.fillRect(0, 0, s * (i % 4 ? 2 : 9 * (1 - t)), s * 0.67);
      g.restore();
    });
    g.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return layer;
}
