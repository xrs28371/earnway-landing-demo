// 名称对应轨迹、主色、基音、时长和震幅。短动作使用落点坐标。
const scores = {
  摸牌: ["spiral", "#91e2c8", 725, 440, 0],
  打牌: ["fan", "#ffcb74", 240, 480, 2],
  吃: ["chain", "#78ffdd", 480, 1090, 7],
  碰: ["clash", "#ffb858", 185, 960, 9],
  明杠: ["pillar", "#ffd988", 310, 1040, 10],
  暗杠: ["eclipse", "#9ebfc4", 106, 1130, 11],
  补杠: ["gather", "#cee49b", 410, 990, 7],
  听牌: ["petals", "#ffc1a0", 810, 900, 1],
  胡: ["storm", "#ffce61", 523, 2040, 15],
  自摸: ["sun", "#ffe5a4", 660, 1420, 4],
  点炮: ["fuse", "#ff7746", 127, 810, 7],
  流局: ["mist", "#bacfc8", 320, 1200, 0],
  洗牌: ["whirl", "#94e3cd", 225, 900, 1],
  发牌: ["compass", "#ffe2a1", 460, 990, 2],
  骰子: ["dice", "#ffae68", 355, 980, 3],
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
  // 同一动作的蓄光、冲击与余光跟随其时长。
  const aura = document.createElement("i");
  aura.style.cssText = `position:absolute;inset:0;background:radial-gradient(ellipse at ${x}px ${y}px,transparent 26%,${color}${local?"27":"51"} 88%,#12090785);pointer-events:none`;
  layer.prepend(aura);
  aura.animate([{opacity:0},{opacity:.22,offset:.13},{opacity:1,offset:.27},{opacity:0}],life);
  const feedback = (modal.open && modal.querySelector("h2")) || document.querySelector("#status,.commands,header .coin") || document.querySelector("header");
  feedback?.animate([{filter:"none"},{filter:`drop-shadow(0 0 8px ${color}) brightness(1.65)`,offset:.28},{filter:"none"}],life);
  if(calm) canvas.style.opacity=".52";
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
        chain: "translateX(-55vw) skewX(38deg)",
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
  if (kick && !calm && !$(".table")?.manual?.())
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
      { length: calm ? 12 : gold ? 540 : loud ? 190 : local ? 32 : 95 },
      (_, i) => ({
        a: i * 2.4,
        r: 0.25 + Math.random(),
        s: 1 + Math.random() * (loud ? 6 : 3),
        b: Math.random(),
      }),
    );
  function frame(now) {
    if(lightView && particles.length>68) particles.length=68;
    if (!layer.isConnected) {layer.push?.cancel();return}
    start ??= now;
    if(layer.push && layer.push.playState!=="idle")layer.push.currentTime=now-start;
    const t = Math.max(0, (now - start) / life);
    if (letter) letter.currentTime = now - start;
    if (layer.tileMotion) {
      for (const animation of layer.tileMotion) animation.currentTime = now - start;
      while (layer.notes.length && layer.notes[0][0] <= t && layer.isConnected) {
        const [, frequency, duration] = layer.notes.shift();
        tone(frequency, duration);
      }
    }
    if (
      t >= 1 ||
      !layer.isConnected ||
      (layer.parentNode === modal && !modal.open)
    ) {
      layer.push?.cancel();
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
          : word.endsWith("杠") || word==="胡" ? .5 : .85;
      g.fillStyle = shade;
      g.fillRect(-x, -y, w, h);
      g.restore();
    }
    g.strokeStyle = color;
    // 在动作原有的轨迹上叠加流光、星芒与两段扩散波。
    g.save();
    g.globalCompositeOperation = "lighter";
    const pulse = Math.sin(Math.PI * t);
    const spokes = gold ? 6 : loud ? 0 : local ? 3 : 5;
    const spin = hz % 2 ? 1 : -1;
    const reach = size * (0.1 + q * (local ? 1.25 : 0.88));
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, reach);
    glow.addColorStop(0, "#fff8dc99");
    glow.addColorStop(0.35, color + "47");
    glow.addColorStop(1, color + "00");
    g.fillStyle = glow;
    g.globalAlpha = (1-t)**2;
    g.fillRect(-reach,-reach,2*reach,2*reach);
    g.rotate(spin * (t * 2.8 + hz));
    for(let j=0;j<spokes;j++){
      g.rotate(tau/spokes);
      const r=reach*(.8+.22*Math.sin(7*t+j*2));
      const bend=spin*r*(.32+.25*Math.sin(j+5*t));
      g.globalAlpha=.7*pulse;
      const silk=g.createLinearGradient(0,0,r,0);
      silk.addColorStop(0,color+"00");
      silk.addColorStop(.78,color+"88");
      silk.addColorStop(1,"#fff4ca");
      g.fillStyle=silk;
      g.beginPath();
      g.moveTo(0,0);
      g.bezierCurveTo(.42*r,-bend,.64*r,bend,r,0);
      g.bezierCurveTo(.66*r,bend+.085*r,.42*r,-bend,0,0);
      g.fill();
      g.save();
      g.translate(r,0);
      g.rotate(t*5);
      const flare=(local?10:loud?32:18)*(.7+.3*Math.cos(t*22+j));
      g.fillStyle="#fff6cd";
      for(let k=0;k<4;k++){
        g.rotate(tau/4);
        g.beginPath();
        g.moveTo(-2,0);g.lineTo(0,flare);g.lineTo(2,0);g.fill();
      }
      g.restore();
    }
    g.restore();
    g.save();
    g.scale(1,.43);
    for(const lag of [0,.21]){
      if(t<lag) continue;
      const p=(t-lag)/(1-lag);
      g.globalAlpha=(1-p)**2;
      g.strokeStyle=color;
      g.lineWidth=1+(loud?12:5)*(1-p);
      g.beginPath();
      g.arc(0,0,size*(.1+1.6*Math.sqrt(p)),0,tau);
      g.stroke();
    }
    g.restore();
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
    emblem(g,shape,t,size,color);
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
        case "chain":
          dx = ((i%3)-1)*size*.4;
          angle += 5*t;
          d *= .32;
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

function hiddenFace() {
  return '<span class="tile concealed"></span>';
}


function stageTiles(layer, faces, word, targets = [], winningIndex = -1) {
  if (!layer.isConnected || !faces.length) return;
  const win = word === "胡", ready = word === "听牌", kong = word.endsWith("杠");
  const life = scores[word][3], unit = Math.min(innerWidth, innerHeight);
  const size = Math.min(unit * (win ? .095 : .145), innerWidth * .86 / (faces.length + .6));
  const y = innerHeight * .48 + unit * (win ? .31 : ready ? .19 : .245);
  layer.classList.add("showcase");
  layer.style.setProperty("--ink", scores[word][1]);
  layer.insertAdjacentHTML("beforeend", '<div class="displayHand">' + faces.join("") + '</div>');
  const row = layer.lastElementChild;
  row.style.cssText = `top:${y}px;--size:${size}px`;
  const cues = win ? [[.21,392],[.32,523],[.43,784],[.54,1046]]
    : ready ? [[.32,1175],[.6,1568]]
    : kong ? [[.24,210],[.44,440],[.59,880],[.86,590]]
    : [[.24,155],[.28,320],[.85,460]];
  layer.notes = cues.map(([at, freq]) => [at, freq, ready || win ? .36 : .11]);
  layer.tileMotion = [];
  if (win && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const push = row.animate([{scale:".65",rotate:"x 38deg"},{scale:"1.07",rotate:"x 0deg",offset:.48},{scale:"1.07",offset:.74},{scale:"1"}],{duration:life,fill:"both"});
    push.pause();
    layer.tileMotion.push(push);
    layer.style.background="radial-gradient(ellipse at 50% 66%,#ffc35966,transparent 68%)";
  }
  [...row.children].forEach((el, i) => {
    const mid = i - (faces.length - 1) / 2;
    const extra = kong && i === 4;
    if (extra) el.classList.add("replacement");
    if (win && i === winningIndex) el.classList.add("highlight");
    const rect = el.getBoundingClientRect(), dest = targets[i]?.getBoundingClientRect();
    const land = dest ? `translate(${dest.left + dest.width/2 - rect.left - rect.width/2}px,${dest.top + dest.height/2 - rect.top - rect.height/2}px) scale(${dest.width/size})` : "translateY(-30%) scale(.84)";
    const key = (offset, transform, opacity = 1, light = 1) =>
      ({offset, transform, opacity, filter:`brightness(${light})`});
    const beat = i * .014;
    const frames = win ? [
      key(beat,"perspective(400px) translateY(135%) rotateX(-95deg)",0),
      key(.21+beat,"perspective(400px) translateY(-20%) rotateX(15deg)",1,1.65),
      key(.29+beat,"none")
    ] : ready ? [
      key(0,"translateY(100%) scale(.1)",0),
      key(.3,`translateY(${Math.abs(mid)*5-14}%) rotate(${mid*4}deg) scale(1.13)`,1,1.4),
      key(.55,"none")
    ] : word === "吃" ? [
      key(i*.08,"translate(-48vw,60%) rotate(-65deg)",0),
      key(.27+i*.08,"translateY(-24%) rotate(8deg)",1,1.6),
      key(.39+i*.08,"none")
    ] : word === "补杠" && i < 3 ? [
      key(0, "scale(.45)", 0),
      key(.15, "none"),
      key(.24, "translateY(8%)", 1, 1.55),
      key(.37, "none")
    ] : extra ? [
      key(.24,"translateY(-240%) rotateY(180deg)",0),
      key(.43,"translateY(-35%) rotateY(180deg)"),
      key(.51,"translateY(-48%) rotateY(90deg)"),
      key(.62,"translateY(-12%) rotateY(0deg)",1,1.6)
    ] : [
      key(0, kong ? `translateY(${word==="暗杠" ? 290 : -290}%) rotate(${mid*26}deg)` :
        `translate(${mid*48}vw,${mid ? -95 : 210}%) rotate(${mid*80}deg)`,0),
      key(.24,`translateX(${-mid*10}%) scale(.98)`,1,1.9),
      key(.34,`translate(${mid*12}%,-15%) rotate(${mid*6}deg)`),
      key(.46,"none")
    ];
    const motion = el.animate([...frames,key(win ? .68 : .72,"none"),key(.96,land,dest ? .95 : 0),key(1,land,0)],{duration:life,fill:"both"});
    motion.pause();
    layer.tileMotion.push(motion);
  });
}

// 以牌列中心为原点，图形轮廓独立于粒子随机数。
function emblem(g,shape,t,size,ink) {
  g.save();
  g.scale(size,size);
  const q=Math.min(1,t*4);
  g.globalAlpha=q*Math.min(1,(1-t)*3);
  g.lineWidth=.005;g.strokeStyle=ink;
  function ring(x,r,a=0,b=6.29){
    g.beginPath();g.arc(x,0,r,a,b);g.stroke();
  }
  function path(points,fill){
    g.beginPath();
    for(const p of points)g.lineTo(...p);
    if(fill){g.fillStyle=fill;g.fill()}else g.stroke();
  }
  switch(shape){
    case "chain":
      g.rotate(-.19);
      for(let i=-1;i<=1;i++){
        const x=i*(.47+.44*(1-q));
        g.strokeStyle="#0e564c";g.lineWidth=.044;ring(x,.302,0,6.29*q);
        g.strokeStyle="#b6fff0";g.lineWidth=.008;
        for(const r of [.283,.32]) ring(x,r,0,6.29*q);
        ring(x,.3,7*t+i,7*t+i+1.9);
      }
      break;
    case "clash":
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);g.translate(.8*(1-q)+.22*t,0);
        for(let j=0;j<9;j++){
          let y=(j-4)*.07;
          path([[1.6,y*1.3],[.1+Math.abs(y),y],[1.6,y-.07]],j%2?"#fdad3788":"#fff2beae");
        }
        path([[.74,-.45],[.19,0],[.74,.45],[.43,0]],"#fff4c8");
        g.restore();
      }
      break;
    case "pillar":
      for(const i of [-3,-1,1,3]){
        const x=i*.17;
        const light=g.createLinearGradient(x-.08,0,x+.08,0);
        light.addColorStop(0,"#ffbe2800");light.addColorStop(.5,"#fff6acdd");light.addColorStop(1,"#ffbe2800");
        g.fillStyle=light;g.fillRect(x-.08,.45-2*q,.16,2*q);
        path([[x-.08,.45-t],[x,.31-t],[x+.08,.45-t]]);
      }
      break;
    case "eclipse":
      g.scale(q,q);g.fillStyle="#061623ef";g.strokeStyle="#e6ffff";g.lineWidth=.018;ring(0,.47);g.fill();
      for(let i=0;i<30;i++){
        g.rotate(Math.PI/15);
        path([[0,-.49],[.027,-.56],[0,-.61-.16*Math.cos(t*13+i)],[-.027,-.56]],i%3?"#99ccdf88":"#edffff");
      }
      break;
    case "gather":
      g.rotate(t*2);
      for(let j=0;j<4;j++){
        g.rotate(Math.PI/2);
        const d=.29+.58*(1-q)+.06*Math.cos(12*t);
        path([[d,0],[d+.25,-.26],[d+.18,0],[d+.25,.26]],"#e3ffc5db");
        path([[d+.24,0],[d+.44,-.19],[d+.54,0],[d+.44,.19],[d+.24,0]]);
      }
      break;
    case "storm":{
      g.translate(0,.31);
      const span=1.25*q,a=span/13;
      g.rotate(-span);
      for(let i=0;i<26;i++){
        path([[0,0],[0,-1],[Math.sin(a),-Math.cos(a)]],i%2?"#fb9c2859":"#95280c6b");
        path([[0,-.22],[0,-1]]);
        for(const r of [.93,.89])ring(0,r,-Math.PI/2,-Math.PI/2+a);
        g.rotate(a);
      }
      break;
    }
    case "petals":
      g.rotate(t);
      for(let i=0;i<8;i++){
        g.rotate(Math.PI/4);g.beginPath();g.ellipse(.43,0,.24*q,.09,0,0,Math.PI*2);g.stroke();
      }
  }
  g.restore();
}
