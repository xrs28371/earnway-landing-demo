// 名称对应轨迹、主色、基音、时长和震幅。短动作使用落点坐标。
const scores = {
  落地: ["quake", "#ffce77", 96, 580, 5],
  选中: ["target", "#ffdb87", 620, 450, 0],
  走子: ["blade", "#fff2c7", 290, 420, 1],
  吃子: ["shatter", "#ed9d54", 130, 930, 11],
  将军: ["alarm", "#ff5c38", 118, 1220, 10],
  应将: ["shield", "#9ed9dc", 395, 750, 3],
  将死: ["cross", "#ff984e", 99, 1520, 14],
  困毙: ["cage", "#b7c6cb", 152, 1290, 5],
  悔棋: ["reverse", "#c7e8da", 560, 740, 0],
  残局通关: ["arch", "#ffe497", 785, 1050, 4],
  限时: ["clock", "#ff9063", 880, 950, 2],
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
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const active = document.querySelectorAll(".spectacle");
  if (active.length >= 4) active[0].remove();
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
  const focus = ["将军","将死"].includes(word) ? $(".danger") : word === "吃子" ? anchor : null;
  let push;
  if (focus && !calm && !$(".board").manual()) {
    const board = $(".stage .board"), stage = $(".stage").getBoundingClientRect();
    board.push?.cancel();
    const target = focus.getBoundingClientRect();
    const dx = stage.x + stage.width/2 - target.x - target.width/2;
    const dy = stage.y + stage.height/2 - target.y - target.height/2;
    const close = {scale:word==="将军"?"1.31":"1.23",translate:`${dx*.61}px ${dy*.61}px`};
    const rest = {scale:"1",translate:"0 0"};
    push = board.push = board.animate([rest,{...close,offset:.32},{...close,offset:.47},rest],
      {duration:life*.86,easing:"ease-in-out"});
    push.pause();
  }
  const w = innerWidth,
    h = innerHeight,
    u = Math.min(w, h),
    box = (focus || anchor)?.getBoundingClientRect();
  let x = box ? box.left + box.width / 2 : w / 2,
    y = box ? box.top + box.height / 2 : h * 0.48;
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d");
  const scale = Math.min(1, 900 / w, 850 / h);
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.style.cssText = "width:100%;height:100%";
  g.scale(scale, scale);
  layer.append(canvas);
  // 同一动作的蓄光、冲击与余光跟随其时长。
  const aura = document.createElement("i");
  aura.style.cssText = `position:absolute;inset:0;background:radial-gradient(ellipse at ${x}px ${y}px,transparent 26%,${color}${local?"27":"51"} 88%,#12090785);pointer-events:none`;
  layer.prepend(aura);
  aura.animate([{opacity:0},{opacity:.22,offset:.13},{opacity:1,offset:.27},{opacity:0}],life);
  const feedback = (modal.open && modal.querySelector("h2")) || document.querySelector("#status,.commands,header .coin") || document.querySelector("header");
  feedback?.animate([{filter:"none"},{filter:`drop-shadow(0 0 8px ${color}) brightness(1.65)`,offset:.28},{filter:"none"}],life);
  if(calm) canvas.style.opacity=".52";
  const loud = kick >= 7,
    gold = ["arch", "coins", "crown", "scroll"].includes(shape),
    size = focus ? Math.min(174,u*.24) : local
      ? Math.min(loud ? 205 : 98, u * 0.33)
      : u * (loud ? 0.65 : 0.43);
  let start, letter;
  if (!local || loud || shape === "shield") {
    const label = document.createElement("div");
    label.textContent = word === "吃子" ? "吃" : word;
    const big =
      shape === "shatter" ||
      shape === "cage" ||
      shape === "alarm" ||
      shape === "cross";
    label.style.cssText = `position:absolute;left:50%;top:${local ? 43 : 48}%;translate:-50% -50%;white-space:nowrap;text-align:center;font:${u * (big ? 0.39 : loud ? 0.22 : 0.125)}px/1.1 var(--calligraphy);color:${color};background:linear-gradient(#fffde1 10%,${color} 53%,#ffefbe 72%,${color});background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px #692904) drop-shadow(0 7px 5px #130905) drop-shadow(0 0 18px ${color}80)`;
    if (focus) {
      label.style.fontSize = u*.117+"px";
      label.style.top = y < h*.5 ? "68%" : "29%";
    }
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
  layer.style.setProperty("--flare", color);
  texture(shape);
  if (kick && !calm && !$(".stage .board")?.manual?.())
    (modal.open ? modal : $(".stage") || app).animate(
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
    for (const delay of [0, 105, 240, 390, 550])
      setTimeout(() => {
        if (layer.isConnected) drum();
      }, delay);
  const tau = Math.PI * 2,
    particles = Array.from(
      {
        length: calm ? 14 : focus ? 106 : Math.round((loud ? 580 : local ? 90 : 246) * (lean ? 0.58 : 1)),
      },
      (_, i) => ({
        a: i * 2.4,
        r: 0.25 + Math.random(),
        s: 1 + Math.random() * (focus ? Math.min(4,u/175) : loud ? 6 : 3),
        b: Math.random(),
      }),
    );
  function frame(now) {
    if(lightView && particles.length>68) particles.length=68;
    if (!layer.isConnected) { push?.cancel(); return; }
    start ??= now;
    const t = Math.max(0, (now - start) / life);
    if (push && push.playState !== "idle") push.currentTime = now - start;
    if (letter) letter.currentTime = now - start;
    if (
      t >= 1 ||
      !layer.isConnected ||
      (layer.parentNode === modal && !modal.open)
    ) {
      push?.cancel();
      layer.remove();
      return;
    }
    const q = 1 - (1 - t) ** 3;
    g.clearRect(0, 0, w, h);
    g.save();
    if (focus?.isConnected) {
      const point = focus.getBoundingClientRect();
      x = point.x + point.width/2;
      y = point.y + point.height/2;
    }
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
      shade.addColorStop(0, color + (focus ? "14" : "98"));
      shade.addColorStop(0.32, focus ? "#190f092a" : "#190f09a6");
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
    if (loud && !focus) {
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
    accents(g, shape, w, h, x, y, u, t, q, color, particles);
    particles.forEach(({ a, r, s, b }, i) => {
      let angle = a,
        d = q * r * size,
        dx = 0,
        dy = 0;
      switch (shape) {
        case "target":
          d = size * 0.48;
          angle += q;
          break;
        case "blade":
          angle = -0.7 + (i % 2) * Math.PI;
          break;
        case "shatter":
          dy = t * t * size * 0.57;
          break;
        case "alarm":
          d *= 1 + 0.14 * Math.sin(t * 19);
          break;
        case "shield":
          angle = Math.PI * (1 + b);
          break;
        case "cross":
          angle = 0.785 + (i % 4) * 1.57 + b * 0.12;
          break;
        case "cage":
          dx = (i % 2 ? 1 : -1) * (1 - q) * w * 0.5;
          dy = (b - 0.5) * h;
          d = 0;
          break;
        case "reverse":
          angle -= t * 6;
          d *= 1 - t;
          break;
        case "arch":
          dy = -Math.sin(b * Math.PI) * h * 0.33 * q;
          dx = (b - 0.5) * w;
          d *= 0.2;
          break;
        case "clock":
          angle = ((i % 12) * tau) / 12;
          d *= 1 - t;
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
      if (focus) d += u*.05;
      g.translate(dx + Math.cos(angle) * d, dy + Math.sin(angle) * d);
      g.rotate(angle + t * 5 * b);
      g.fillStyle = i % 3 ? color : "#fff5c4";
      if (shape === "shatter" && i % 3) {
        g.fillStyle = ["#190e08", "#bf8046", "#ffde9a", "#261710"][i % 4];
        g.beginPath();
        g.moveTo(-s * 2, s);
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

// 落点冲击、屏幕题字与局势图案分层绘制
function accents(g, shape, w, h, x, y, u, t, q, color, particles) {
  g.save();
  const r = u * 0.39;
  g.globalCompositeOperation = "lighter";
  const stroke = (points, width, ink = color) => {
    g.beginPath();
    for (const [a, b] of points) g.lineTo(a, b);
    g.lineWidth = width;
    g.strokeStyle = ink;
    g.stroke();
  };
  if (shape === "quake") impact(g, 0, 0, u * 0.23, t);
  if (shape === "target") {
    // 留空棋面，四角准星由外向内锁定。
    const reach = Math.min(50,u*.06)*(1.55-.68*q);
    g.rotate((1-q)*.5);
    for(let k=0;k<4;k++){
      g.rotate(Math.PI/2);
      stroke([[reach*.45,reach],[reach,reach],[reach,reach*.45]],2.6,"#ffea9c");
    }
    g.restore();
    return;
  }
  if (shape === "blade" || shape === "quake") {
    glow(g, 0, 0, u * 0.13, "#ffb74599");
    rays(
      g,
      0,
      0,
      u * 0.13,
      t,
      particles.map((p) => [p.b, p.s, p.r, p.a]),
    );
    g.restore();
    return;
  }
  g.translate(w / 2 - x, h * 0.48 - y);
  const violent = ["cross", "cage"].includes(shape);
  if (violent) {
    g.save();
    g.globalCompositeOperation = "source-over";
    g.rotate(-0.18);
    // 浓墨、飞白、朱砂笔触
    for (let j = 0; j < Math.min(185, particles.length); j++) {
      const { a, b, s } = particles[j];
      const d = Math.sin(a) * r * 0.45;
      stroke(
        [
          [-q * r * (1.25 + b), d * 0.65 + r * 0.1],
          [-r * 0.2, d],
          [q * r * (1 + b * 0.85), d * 0.7 - r * 0.09],
        ],
        s * 1.8,
        j % 7 ? "#120b08ca" : "#96290e9d",
      );
      g.fillStyle = j % 4 ? "#100a07" : "#aa3212";
      g.beginPath();
      g.arc(Math.cos(a) * r * (1 + b), d * 1.65, s, 0, 7);
      g.fill();
    }
    g.restore();
    rays(
      g,
      0,
      0,
      u * 0.86,
      t,
      particles.map((p) => [p.b, p.r, p.s / 7, p.a]),
    );
    glow(g, 0, 0, r * 1.4, "#ff75044d");
  }
  g.shadowColor = color;
  g.shadowBlur = 12;
  switch (shape) {
    case "alarm":
    case "clock":
      if (shape === "clock") {
        g.save();
        for (let i = 0; i < 60; i++) {
          g.rotate(Math.PI / 30);
          if (i / 60 > t)
            stroke(
              [
                [0, -r],
                [0, -r * (i % 5 ? 0.94 : 0.83)],
              ],
              i % 5 ? 1 : 5,
            );
        }
        g.rotate(t * 6.28);
        stroke(
          [
            [0, r * 0.12],
            [0, -r * 0.86],
          ],
          5,
          "#ffdb89",
        );
        g.restore();
      } else {
        g.save();
        g.globalCompositeOperation = "source-over";
        g.fillStyle = `rgba(223,12,0,${0.13 + 0.12 * Math.cos(t * 19)})`;
        g.fillRect(-w / 2, -h, w, h * 2);
        g.restore();
      }
      g.globalAlpha *= 0.64 + 0.34 * Math.cos(19 * t);
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const z = sign * (w / 2 - i * 5);
          stroke(
            [
              [z, -h],
              [z - sign * w * 0.12, h * 0.5],
              [z - sign * w * 0.26, h],
            ],
            i ? 2 : 12,
            "#bd1b08",
          );
        }
      }
      break;
    case "cross":
      g.save();
      for (let j = 0; j < 11; j++) {
        const pts = [[0, 0]];
        for (let k = 1; k < 12; k++)
          pts.push([r * k * q * 0.17, r * Math.cos(j + k * 7) * 0.068]);
        g.save();
        g.globalCompositeOperation = "source-over";
        stroke(pts, 7, "#1e0e06");
        g.restore();
        stroke(pts, 2);
        const [bx, by] = pts[5];
        stroke(
          [
            [bx, by],
            [bx + r * 0.08, by - r * 0.18],
            [bx + r * 0.21, by - r * 0.29],
          ],
          1.6,
        );
        g.rotate(2.4);
      }
      g.restore();
      for (const sign of [-1, 1]) {
        const progress = Math.min(1, t * 5 - (sign === 1 ? 0.54 : 0));
        if (progress < 0) continue;
        const end = w * (progress - 0.5);
        const slope = (sign * h * 0.9) / w;
        glow(g, end, end * slope, r * 0.28, "#ffd36b");
        for (const off of [-12, 0, 12])
          stroke(
            [
              [-w / 2, (-w / 2) * slope + off],
              [end, end * slope],
            ],
            off ? 1 : 17,
            "#ff681346",
          );
        stroke(
          [
            [-w / 2, -sign * h * 0.45],
            [end, (sign * end * h * 0.9) / w],
          ],
          6,
          "#ffefbf",
        );
      }
      break;
    case "cage":
      g.save();
      g.globalCompositeOperation = "source-over";
      g.shadowBlur = 0;
      g.fillStyle = "#070b10ae";
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 46; i++) {
          const reach = h * q * (0.18 + 0.12 * Math.sin(i * 14) ** 2);
          g.fillRect(
            (i / 46 - 0.5) * w,
            sign * h * 0.54,
            w / 45,
            -sign * reach,
          );
        }
      }
      g.restore();
      for (let i = 0; i < 24; i++) {
        const a = (i % 2 ? 1 : -1) * w * (1 - q + Math.floor(i / 2) / 22);
        stroke(
          [
            [a, -h],
            [a, h],
          ],
          3,
        );
      }
      break;
    case "shield":
    case "arch":
      if (shape === "shield") {
        g.save();
        g.rotate(-t * 1.2);
        for (let j = 0; j < 8; j++) {
          g.rotate(Math.PI / 4);
          stroke(
            [
              [-r * 0.24, -r * q * 0.73],
              [0, -r * q * 0.93],
              [r * 0.24, -r * q * 0.73],
            ],
            3,
          );
        }
        g.restore();
      } else {
        for (const side of [-1, 1]) {
          for (let j = 0; j < 12; j++) {
            const a = j * 0.16 - 0.92;
            g.save();
            g.translate(side * r * q * Math.cos(a), r * Math.sin(a));
            g.rotate(side * (a - 0.8));
            g.fillStyle = "#ffdb70ba";
            g.beginPath();
            g.ellipse(0, 0, r * 0.034, r * 0.11, 0, 0, 7);
            g.fill();
            g.restore();
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse(
          0,
          r * 0.54,
          r * (1 + i * 0.034),
          r * (0.96 + i * 0.04),
          0,
          Math.PI,
          Math.PI * (1 + q),
        );
        g.strokeStyle = color;
        g.lineWidth = i ? 1 : 5;
        g.stroke();
      }
      break;
    case "reverse":
      for (let j = 0; j < 4; j++) {
        const a = j * 1.57 - t * 9;
        const d = r * (1.22 - q * 0.61);
        g.beginPath();
        g.arc(0, 0, d, a, a + 1.2);
        g.lineWidth = 4;
        g.strokeStyle = "#abedff";
        g.stroke();
        glow(g, d * Math.cos(a), d * Math.sin(a), r * 0.15, "#aefdf9");
      }
      for (let i = 0; i < 60; i++) {
        g.rotate(Math.PI / 30);
        stroke(
          [
            [0, r],
            [0, r * (i % 5 ? 0.95 : 0.82)],
          ],
          2,
        );
      }
      stroke(
        [
          [0, -r * 0.7],
          [0, 0],
          [r * Math.cos(-t * 14), r * Math.sin(-t * 14)],
        ],
        4,
      );
      break;
    case "crown":
      for (let j = 0; j < 7; j++) {
        const a = (j - 3) * 0.22;
        glow(g, r * Math.sin(a) * q, -r * Math.cos(a) * q, r * 0.14, "#ffd146");
      }
      g.scale(r * q, r * q);
      stroke(
        [
          [-0.42, -0.42],
          [-0.58, -0.86],
          [-0.22, -0.64],
          [0, -1],
          [0.22, -0.64],
          [0.58, -0.86],
          [0.42, -0.42],
          [-0.42, -0.42],
        ],
        0.036,
      );
      g.fillStyle = "#ec9f29a0";
      g.fill();
      break;
    case "stars":
      g.rotate(t);
      for (let j = 0; j < 10; j++) {
        g.rotate(Math.PI / 5);
        const y = -r * (0.5 + q * 0.64) * (j % 2 ? 1 : 0.74),
          d = r * 0.12 * Math.sin(t * 3.14);
        stroke(
          [
            [0, y - d],
            [0, y + d],
          ],
          3,
          "#fff",
        );
        stroke(
          [
            [-d, y],
            [d, y],
          ],
          3,
          "#fff",
        );
        glow(g, 0, y, r * 0.16, "#9bffcb");
      }
      for (let i = 0; i < 5; i++) {
        g.rotate(1.25664);
        stroke(
          [
            [-r * 0.31, -r * 0.31],
            [0, -r * q],
            [r * 0.31, -r * 0.31],
          ],
          4,
        );
      }
      break;
    case "scroll":
      g.save();
      g.globalCompositeOperation = "source-over";
      const silk = g.createLinearGradient(0, -r * 0.48, 0, r * 0.48);
      ["#ffca6d", "#6e3012", "#36160c", "#743719", "#ffc266"].forEach((c, i) =>
        silk.addColorStop(i / 4, c),
      );
      g.fillStyle = silk;
      g.fillRect(-r * q, -r * 0.48, 2 * r * q, r * 0.96);
      for (const side of [-1, 1]) {
        stroke(
          [
            [-r * q, side * r * 0.39],
            [r * q, side * r * 0.39],
          ],
          2,
        );
        for (const end of [-1, 1])
          g.fillRect(end * r * q - 9, side * r * 0.53 - 10, 18, 20);
      }
      g.restore();
      for (const sign of [-1, 1])
        stroke(
          [
            [sign * r * q, -r * 0.51],
            [sign * r * q, r * 0.51],
          ],
          11,
        );
      break;
    case "coins":
      for (let i = 0; i < 30; i++) {
        const a = i * 2.4;
        g.save();
        g.globalCompositeOperation = "source-over";
        g.translate(
          Math.cos(a) * q * w * 0.45,
          h * (0.4 + t * t - q * (0.71 + (i % 4) * 0.13)),
        );
        g.rotate(a + t * 3);
        g.scale(0.16 + 0.84 * Math.abs(Math.sin(a + t * 10)), 1);
        const d = u * 0.028;
        g.fillStyle = "#ffc247";
        g.strokeStyle = "#fff6ae";
        g.lineWidth = d * 0.13;
        g.beginPath();
        g.arc(0, 0, d, 0, 7);
        g.rect(-d * 0.32, -d * 0.32, d * 0.64, d * 0.64);
        g.fill("evenodd");
        g.stroke();
        g.strokeStyle = "#994910";
        g.lineWidth = d * 0.1;
        g.beginPath();
        g.arc(0, 0, d * 0.79, 0, 7);
        g.stroke();
        g.restore();
      }
  }
  g.restore();
}
