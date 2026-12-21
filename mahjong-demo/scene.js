const sparrow = (i) =>
  `<svg viewBox="0 0 100 70" style="transform:scaleX(${i % 4 === 0 ? -1 : 1})"><path fill="#392c26" d="M54 40L99 23 86 36 97 36 59 51"/><ellipse cx="46" cy="44" rx="28" ry="14" fill="#d6bc94"/><path fill="#422f29" d="M0 39L18 33 32 40 24 52 17 42"/><circle cx="23" cy="34" r="12" fill="#eee1be"/><path fill="#885030" d="M10 36Q15 9 40 32L33 41 29 32Z"/><circle cx="18" cy="34" r="3"/><circle cx="27" cy="39" r="4"/><g><path fill="#513932" d="M29 40Q29 20 79 1L69 13 81 8 71 21 79 18Q57 56 29 40"/><path fill="#a47042" d="M30 37Q32 27 60 16L50 27 62 23Q52 43 30 37"/></g></svg>`;
function opening() {
  const layer=document.createElement('div');
  layer.id='intro';
  layer.innerHTML='<canvas></canvas><div class="title">云间雀舍<small>中国麻将</small></div>'+
    btn("跳过　›","closeIntro()","skip");
  document.body.append(layer);
  app.inert=$("header").inert=true;
  const canvas=layer.querySelector("canvas");
  const screen=canvas.getContext('2d');
  const person=document.createElement("canvas");
  person.width=460;person.height=1070;
  const paint=person.getContext("2d");
  let g=screen;
  const images=film.map(src=>Object.assign(new Image(),{src}));
  const [lane,silk,door,bird,room]=images;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>(x=clamp(x),x*x*(3-2*x));
  const {sin,cos,PI}=Math;
  const noise=i=>Math.abs(sin(i*314.67)*978.243)%1;
  let start,frame,W,H;
  window.closeIntro=()=>{
    cancelAnimationFrame(frame);
    layer.remove();
    app.inert=$("header").inert=false;
  };
  function oval(x,y,w,h,color){
    g.fillStyle=color;
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill();
  }
  function glow(x,y,w,h,color){
    g.save();g.translate(x,y);g.scale(w,h);
    const gradient=g.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
    g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
  }
  function ripple(x,y,r,u){
    g.strokeStyle='rgba(220,241,250,'+(.54*(1-u))+')';
    g.lineWidth=H*.0012;
    g.beginPath();g.ellipse(x,y,r*u+.1,r*u*.18+.1,0,0,PI*2);g.stroke();
  }
  // 以膝、踝、鞋底分别定位。支撑期脚随路面后移，摆动期先提跟再收脚。
  function walk(t,x,y,size){
    const phase=t*PI/.69, shift=sin(phase), lift=sin(phase)**2;
    g=paint;
    g.clearRect(0,0,460,1070);
    g.save();g.translate(32,0);
    glow(176,996,155,27,'#061213cc');
    const hips=14*shift;
    for(const side of [-1,1]){
      const u=(t/1.38+(side<0?.5:0))%1;
      const swing=clamp((u-.55)/.45), heel=sin(PI*swing);
      const depth=u<.55?u/.55:1-ease(swing);
      const foot=176+side*(20+6*depth-6*heel);
      const ground=972+40*depth, ankle=ground-53-76*heel;
      
      glow(foot,ground,32,9,'rgba(2,7,11,'+(.9-.82*heel)+')');
      if(u<.5){
        ripple(foot,ground,112,u*2);
        for(let i=0;i<9;i++)oval(foot+(noise(i)-.5)*150*u*4,ground-130*u*(.32-u)*6*noise(i+13),1.7,2,'rgba(224,245,255,'+clamp(1-u*3)+')');
      }
      const top=820-9*lift+9*cos(phase);
      const origin=side>0?201:158, height=side>0?43:119;
      const left=side>0?183:117, width=side>0?49:59;
      for(let k=0;k<height;k++){
        const v=k/height;
        const taper=side>0?10*v*v:0;
        const dx=(foot-origin)*v+taper/2;
        g.drawImage(silk,left,821+k,width,1,left+dx,top+v*(ankle-top),width-taper,(ankle-top)/height+.5);
      }
      g.save();g.translate(foot,ankle);
      g.scale(-side,1);
      if(heel<.45)g.drawImage(silk,132,939,47,59,-25,-4,47,60);
      if(heel>.01){
        g.globalAlpha=ease(heel*2);
        g.drawImage(silk,180,864,45,138,-23,-6,45,61+59*heel);
      }
      g.restore();
    }
    // 腰胯与肩部反向，披帛自由端滞后。
    const bob=-9*lift;
    for(let a=0;a<822;a+=3){
      const d=hips*ease((a-315)/176)*(1-.68*ease((a-540)/280))-4*shift+
        (a<230?(230-a)*.024*sin(phase+.5):0);
      const b=bob+9*ease((a-540)/260)*cos(phase);
      let right=a<157?403:308;
      if(a>640)right=248;
      const split=a<480?0:a<605?59:80;
      if(split){
        const wind=ease((a-480)/270)*24*sin(phase*.7-a*.009);
        g.drawImage(silk,0,a,split,3,wind+d,a+b,split-wind,3.2);
      }
      g.drawImage(silk,split,a,right-split,3,d+split,a+b,right-split,3.2);
    }
    for(let i=1;i<19;i++){
      const u=(t*1.6+noise(i))%1, px=i%2?62+65*noise(i):300+88*noise(i);
      oval(px-5*shift,145-(px>200?(px-210)*.29:0)+bob+460*u*u,1.2,1.7+6*u,'rgba(232,248,255,'+(.7-.6*u)+')');
    }
    g.restore();
    g=screen;
    const ratio=size/995;
    g.drawImage(person,x-208*ratio,y-size,460*ratio,1070*ratio);
  }
  function alley(t){
    const track=ease((t-1.2)/4.6);
    const w=Math.max(W,H*1.777)*(1+.043*t+.2*track), h=w/1.777;
    const x=W*(.506+.043*track),y=H*(.806+.09*track+.009*sin(t*4.55));
    g.drawImage(lane,W*.5-w*.5-W*.035*track,H*.49-h*.49,w,h);
    glow(W*(.4+.06*sin(.4*t)),H*.44,W*.41,H*.21,'#bad6df4a');
    for(let i=0;i<23;i++){
      const u=(t*1.26+noise(i))%1;
      const px=W*.5+w*(.174+.067*noise(i+1)-.035*track);
      oval(px,H*.49+h*(-.34+.57*u*u),.9,1.5+6*u,'#deedff88');
    }
    for(let i=1;i<90;i++)ripple(W*(.24+.49*noise(i)),H*(.69+.31*noise(i+99)),H*.022,(t*1.5+noise(i+37))%1);
    const size=H*(.58+.04*t+.69*track);
    g.save();g.globalAlpha=.21*(1-ease(track*6));
    g.translate(x,y);g.scale(1,-.8);
    g.drawImage(silk,0,0,400,1000,-size*.176,-size,size*.4,size);g.restore();
    walk(t,x,y+size*.48*track,size);
  }
  function threshold(t){
    const push=ease((t-5.65)/2.2), enter=ease((t-7.4)/2.35);
    const portrait=W/H<.95;
    const w=Math.max(W,H*1.777*(portrait?.59:1))*(1+.09*push+5.9*enter**2);
    const h=w/1.777;
    const center=W*.5+w*((portrait?-.081:.012)*(1-enter)+.148*enter);
    const gap=push*165;
    const middle=center-w*(.192-gap/3344);
    const rw=Math.max(W,H*1.777)*(.99+.2*enter);
    g.drawImage(room,W/2-rw/2,H/2-rw/3.554,rw,rw/1.777);
    if(h<H){
      // 竖幅保留整组肩、手、门框，以近处檐影和下方暗部收边。
      const y=(H-h)*.49;
      g.fillStyle='#110d09';
      g.fillRect(0,0,W,y+1);g.fillRect(0,y+h-1,W,H-y-h+1);
    }
    g.save();g.translate(center+w/2,H*.49-h*.49);g.scale(-w/1672,h/941);
    g.drawImage(door,0,0,1055,941,-gap*.66,0,1055-gap*.34,941);
    g.drawImage(door,1266,0,406,941,1266,0,406,941);
    g.restore();
    if(h<H){
      g.globalAlpha=ease((H-h)/(.15*H));const y=(H-h)*.49, shade=g.createLinearGradient(0,y,0,y+h);
      shade.addColorStop(0,'#110d09');shade.addColorStop(.12,'#110d0900');
      shade.addColorStop(.8,'#110d0900');shade.addColorStop(1,'#110d09');
      g.fillStyle=shade;g.fillRect(0,y-2,W,h+4);g.globalAlpha=1;
    }
    glow(middle,H*.46,w*.14,h*.4,'rgba(255,190,97,'+(.12+.14*push-.22*enter)+')');
    let visible=0;
    for(let i=0;i<15;i++){
      const u=(t-6.42-i*.087)/1.55;
      if(u<=0||u>=1)continue;
      visible++;
      const side=i%3?1:-1, span=H*(.04+.37*u*u);
      g.save();
      g.translate(middle+side*W*(.52+noise(i)*.52)*u**1.5,H*(.54-.15*sin(u*PI)+(.46-noise(i+5))*u*1.52));
      g.rotate(side*(noise(i+5)-.45)*-.76);
      g.scale(-side,1);
      g.globalAlpha=ease(u*9)*(1-ease((u-.83)*6));
      const flap=.64+.36*sin(42*u+i);
      const pivot=bird.height*.43;
      g.drawImage(bird,0,0,bird.width,pivot,-span/2,-span*.43*flap,span,span*.43*flap+.5);
      g.drawImage(bird,0,pivot,bird.width,bird.height-pivot,-span/2,0,span,span*.57);
      g.restore();
    }
    layer.dataset.sparrows=visible;
  }
 
  function draw(now){
    start??=now;
    const t=(now-start)/1000;
    if(t>=9.65)return closeIntro();
    const scale=Math.min(devicePixelRatio,1800/innerWidth,1380/innerHeight);
    W=Math.round(innerWidth*scale);H=Math.round(innerHeight*scale);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    if(t<5.55)alley(t);else threshold(t);
    g.lineWidth=Math.max(1,H*.001);g.strokeStyle='#e5f4ff36';g.beginPath();
    for(let i=1;i<740;i++){
      const z=noise(i),y=H*((noise(i+85)+t*(.63+z))%1);
      const x=W*((noise(i+11)+2-t*.053)%1);
      g.moveTo(x,y);g.lineTo(x-H*.0018,y+H*(.004+z*.017));
    }
    g.globalAlpha=1-ease((t-6)/1.8);g.stroke();g.globalAlpha=1;
    const cover=1-ease(Math.abs(t-5.55)/.24);
    g.fillStyle='rgba(21,14,11,'+cover+')';g.fillRect(0,0,W,H);
    layer.style.opacity=1-ease((t-8.63)/1.02);
    layer.dataset.time=Math.round(t*1000);
    frame=requestAnimationFrame(draw);
  }
  Promise.all(images.map(i=>i.decode())).then(()=>{
    if(layer.isConnected)frame=requestAnimationFrame(draw);
  }).catch(closeIntro);
}
function sound(notes, step = 95) {
  let m = M;
  notes.forEach((n, i) =>
    setTimeout(() => {
      if (page && M === m) tone(n, 0.35);
    }, i * step),
  );
}
function victory(j, self, caption) {
  if (j < 0) effect("流局");
  else {
    const scene = effect("胡", null, 0, caption);
    stageTiles(scene, M.h[j].concat(M.open[j].flat()).map(t => tile(t)), "胡", [], M.h[j].length - 1);
    scene.insertAdjacentHTML(
      "beforeend",
      seq(19)
        .map(
          (i) =>
            `<div class="bird flock" style="--x:${(i % 4 === 0 ? 1 : -1) * (36 + Math.random() * 54)}vw;--y:${-66 + Math.random() * 116}vh;animation-delay:${i * 0.043}s">${sparrow(i)}</div>`,
        )
        .join(""),
    );
    effect(self ? "自摸" : "点炮", null, 1750);
    document.querySelectorAll(".result .tile").forEach((el, i) =>
      el.animate(
        [
          { transform: "perspective(240px) rotateY(98deg)", opacity: 0 },
          { filter: "brightness(2.8)", offset: 0.65 },
          { transform: "none", filter: "brightness(1)" },
        ],
        { duration: 440, delay: 1380 + i * 31, fill: "backwards" },
      ),
    );
  }
  effect("结算", null, j < 0 ? 1100 : 3330);
}
function camera() {
  const table = $(".table");
  let drag,
    rx = innerWidth < 760 ? 25 : 32,
    rz = 0;
  table.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, rx, rz];
    table.setPointerCapture(e.pointerId);
  };
  table.onpointermove = (e) => {
    if (!drag) return;
    rx = Math.max(8, Math.min(56, drag[2] + (drag[1] - e.clientY) * 0.23));
    rz = Math.max(-28, Math.min(28, drag[3] + (e.clientX - drag[0]) * 0.16));
    table.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;
  };
  table.onlostpointercapture = () => (drag = null);
  table.ondblclick = () => {
    rx = innerWidth < 760 ? 25 : 32;
    rz = 0;
    table.style.transform = "";
  };
}
function startTable() {
  app.innerHTML = `<main class="felt"><div class="rail">${btn("‹ 大厅", "home()")}<b>${rooms[M.r]} ×${multi[M.r]}</b>${btn("规则", "mrules()")}${btn("重开", "mah()")}</div><div class="table"><div class="cloth"></div><div id="surface"></div></div><div id="front"></div></main>`;
  camera();
  renderTable("", "");
  effect("洗牌");
  effect("骰子", null, 835);
  let deck = $("#surface");
  deck.insertAdjacentHTML(
    "beforeend",
    '<div class="mix">' +
      seq(40)
        .map(
          (i) =>
            `<i class="back" style="--angle:${i * 137}deg;--radius:${3 + Math.random() * 11}em;animation-delay:-${Math.random()}s"></i>`,
        )
        .join("") +
      "</div>",
  );
  sound(
    seq(14).map(() => 250 + Math.random() * 560),
    86,
  );
  timer = setTimeout(() => {
    $(".mix").remove();
    effect("发牌");
    $(".felt").classList.add("dealing");
    $(".commands").textContent = "发 牌";
    sound(
      seq(13).map((i) => 680 + i * 18),
      76,
    );
    const origin = $(".hub").getBoundingClientRect();
    const targets = Array.from(
      document.querySelectorAll(".rack .back,.hand .tile"),
      (el) => [el, el.getBoundingClientRect()],
    );
    const offset = $(".felt").getBoundingClientRect().top;
    targets.forEach(([el, box], i) =>
      fly(
        el,
        origin,
        (i % 13) * 75 + Math.floor(i / 13) * 17,
        455,
        box,
        offset,
      ),
    );
    timer = setTimeout(() => {
      $(".felt").classList.remove("dealing");
      draw(0);
    }, 1470);
  }, 1400);
}
function fly(
  el,
  origin,
  delay = 0,
  duration = 330,
  box = el?.getBoundingClientRect(),
  topOffset,
) {
  if (!el) return;
  const tableTop = topOffset ?? $(".felt").getBoundingClientRect().top;
  const from = origin || $(".hub").getBoundingClientRect();
  const copy = el.cloneNode(true);
  copy.removeAttribute("onclick");
  copy.classList.add("flight");
  if (!delay && origin) {
    const tail = copy.cloneNode(true);
    tail.classList.add("afterglow");
    tail.style.cssText = `position:absolute;left:${from.left}px;top:${from.top - tableTop}px;width:${from.width}px;height:${from.height}px;pointer-events:none;z-index:8`;
    $(".felt").append(tail);
    tail.animate(
      [
        { opacity: 0.55 },
        {
          opacity: 0,
          transform: `translate(${box.left - from.left}px,${box.top - from.top}px)`,
        },
      ],
      duration + 85,
    ).onfinish = () => tail.remove();
  }
  copy.classList.remove("selected");
  Object.assign(copy.style, {
    position: "absolute",
    left: box.left + "px",
    top: box.top - tableTop + "px",
    width: box.width + "px",
    height: box.height + "px",
    margin: 0,
    pointerEvents: "none",
    zIndex: 10,
  });
  $(".felt").append(copy);
  const dx = from.left + from.width / 2 - box.left - box.width / 2,
    dy = from.top + from.height / 2 - box.top - box.height / 2;
  el.animate([{ opacity: 0 }, { opacity: 0 }], duration + delay);
  copy.style.visibility = "visible";
  copy.style.boxShadow = "0 5px 8px #23140477,0 0 9px #ffdf86";
  copy.animate(
    [
      {
        opacity: 0,
        transform: `translate(${dx}px,${dy}px) rotateX(120deg) scale(.6)`,
      },
      { opacity: 1, offset: 0.12 },
      {
        transform: `translate(${dx * 0.45}px,${dy * 0.45 - 42}px) rotateX(56deg) scale(1.18)`,
        offset: 0.55,
      },
      { transform: "none" },
    ],
    { duration, delay, fill: "backwards", easing: "ease-out" },
  ).onfinish = () => copy.remove();
}
function renderTable(cmd, listen) {
  const { h, open, w, river, mode, turn } = M,
    deal = mode === "deal";
  $("#surface").innerHTML =
    `<div class="hub"><div><span><i>⚃</i><i>⚁</i></span><b>${deal ? 136 : w.length}</b><small>余牌</small></div>${[..."东南西北"].map((c, i) => `<em class="wind${i} ${turn === i ? "lit" : ""}">${c}</em>`).join("")}</div>` +
    seq(4)
      .map(
        (
          i,
        ) => `<div class="axis axis${i}" style="--dir:${-90 * i}deg"><div class="rack rack${i}">${i ? '<i class="back"><i class="depth"></i></i>'.repeat(h[i].length) : ""}</div>
 <div class="wall">${seq(Math.ceil(Math.max(0, w.length - 21 * i) / 2))
   .slice(0, 11)
   .map(
     (_, k) =>
       '<i class="back ' +
       (w.length - 21 * i > 2 * k + 1 && k < 10 ? "double" : "") +
       '"><i class="depth"></i></i>',
   )
   .join("")}</div>
 <div class="river r${i}">${tiles(river[i])}</div>
 <div class="groups g${i}">${open[i].map((a) => "<span>" + tiles(a) + "</span>").join("")}</div></div>`,
      )
      .join("");
  $("#front").innerHTML =
    seq(4)
      .map(
        (i) =>
          `<div class="seat s${i} ${i === turn ? "current" : ""}">${avatar(seats[i])}<span>${i ? seats[i].slice(4) : nameKey}<small>${i ? h[i].length + " 张" : num(user.points) + " 分"}</small></span></div>`,
      )
      .join("") +
    `<div class="dock"><div class="commands">${
      listen
        ? '<div class="listen">听 ' +
          listen
            .split(" ")
            .map((n) => tile(seq(34).find((t) => tn(t) === n)))
            .join("") +
          "</div>"
        : deal
          ? "洗 牌"
          : mode === "play"
            ? M.sel < 0
              ? "点选手牌，再点出牌"
              : "已选 " + tn(h[0][M.sel])
            : mode === "ask"
              ? "打出 " + tn(M.last[1])
              : M.info || ""
    }${cmd}</div>
 <div class="hand ${M.drawn ? "drawn" : ""}">${h[0].map((t, i) => tile(t, i)).join("")}</div></div>
 <div class="tools">${btn("常用语", "talk()")}${btn("提示", "hint()")}${btn(M.auto ? "取消托管" : "托管", "M.auto=!M.auto;showM()", M.auto ? "chosen" : "")}</div>`;
  if (deal) {
    $(".tools button:last-child").disabled = true;
    return;
  }
  if (listen && !M.listening && M.mode !== "end" && M.claim == null) {
    const layer = effect("听牌");
    stageTiles(layer, [...document.querySelectorAll(".listen .tile")].map(el => el.outerHTML), "听牌");
  }
  M.listening = !!listen;
  if (M.fetch != null && M.claim == null) {
    fly(
      $(turn ? ".rack" + turn + " .back:last-child" : ".hand .tile:last-child"),
    );
    effect(
      "摸牌",
      $(turn ? ".rack" + turn + " .back:last-child" : ".hand .tile:last-child"),
    );
    delete M.fetch;
  }
  if (M.fresh) {
    fly($(".r" + M.last[0] + " .tile:last-child"), M.origin);
    effect("打牌", $(".r" + M.last[0] + " .tile:last-child"));
    M.fresh = false;
  }
  if (M.claim != null) {
    const seat = M.claim, [word, t] = M.move;
    const group = M.open[seat].findIndex(a => a[0] === t);
    const targets = [...document.querySelectorAll(`.g${seat} span:nth-child(${group + 1}) > .tile`)];
    const layer = effect(word);
    const faces = targets.map(() => seat && word === "暗杠" ? hiddenFace() : tile(t));
    if (word !== "碰") {
      faces.push(seat ? hiddenFace() : tile(M.h[0].at(-1)));
      targets.push($(seat ? ".rack" + seat + " .back:last-child" : ".hand .tile:last-child"));
    }
    stageTiles(layer, faces, word, targets);
    delete M.fetch;
    delete M.move;
    delete M.claim;
  }
}
