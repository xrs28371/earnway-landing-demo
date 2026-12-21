const sparrow = (i) =>
  `<svg viewBox="0 0 100 70" style="transform:scaleX(${i % 4 === 0 ? -1 : 1})"><path fill="#392c26" d="M54 40L99 23 86 36 97 36 59 51"/><ellipse cx="46" cy="44" rx="28" ry="14" fill="#d6bc94"/><path fill="#422f29" d="M0 39L18 33 32 40 24 52 17 42"/><circle cx="23" cy="34" r="12" fill="#eee1be"/><path fill="#885030" d="M10 36Q15 9 40 32L33 41 29 32Z"/><circle cx="18" cy="34" r="3"/><circle cx="27" cy="39" r="4"/><g><path fill="#513932" d="M29 40Q29 20 79 1L69 13 81 8 71 21 79 18Q57 56 29 40"/><path fill="#a47042" d="M30 37Q32 27 60 16L50 27 62 23Q52 43 30 37"/></g></svg>`;
function opening() {
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML = `<canvas></canvas><div class="title">云间雀舍<small>中国麻将</small></div>
    ${seq(17).map(i=>`<div class="bird" style="--x:${i%4===0?53:-73-Math.random()*38}vw;--y:${-65+Math.random()*103}vh;animation-delay:${4.85+i*.071}s">${sparrow(i)}</div>`).join("")}
    ${btn("跳过　›", "closeIntro()", "skip")}`;
  document.body.append(layer);
  app.inert = $("header").inert = true;
  const canvas=layer.querySelector("canvas"), g=canvas.getContext("2d");
  const street=new Image(), silk=new Image();
  street.src=landscape;
  silk.src=costume;
  // 用原图透明通道再次遮罩，压低半透明边缘的亮色。
  const actor=document.createElement("canvas");
  const birds=layer.querySelectorAll(".bird");
  const rain=seq(650).map(()=>[Math.random(),Math.random(),Math.random()]);
  const smooth=v=>{v=Math.max(0,Math.min(v,1));return v*v*(3-2*v)};
  let start,frame;
  const timeout=setTimeout(()=>closeIntro(),7950);
  window.closeIntro=()=>{
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    layer.remove();
    app.inert = $("header").inert = false;
  };
  layer.onanimationend=e=>{if(e.target===layer) closeIntro()};
  function haze(x,y,w,h,color){
    g.save();
    g.translate(x,y);g.scale(w,h);
    const light=g.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+"00");
    g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
  }
  function ring(x,y,p,r){
    g.strokeStyle=`rgba(217,243,236,${.55*(1-p)})`;
    g.lineWidth=1.15;
    g.beginPath();g.ellipse(x,y,r*p,r*p*.19,0,0,Math.PI*2);g.stroke();
  }
  function draw(now){
    if(!layer.isConnected)return;
    start??=now;
    const t=(now-start)/1000;
    frame=requestAnimationFrame(draw);
    const density=Math.min(devicePixelRatio,2,1920/innerWidth);
    const w=Math.round(innerWidth*density),h=Math.round(innerHeight*density);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const walk=Math.min(1,t/3.05),push=smooth((t-4.14)/.74),open=smooth((t-4.78)/1.45);
    const doorX=1072,x=440+walk*(doorX-621)+push*22+open*52;
    const y=813-66*walk;
    const zoom=1+.26*smooth((t-1.6)/2.2)+.21*open;
    const scale=Math.max(w/1600,h/900)*zoom;
    const left=Math.min(0,Math.max(w-1600*scale,w*.5-(x+35+open*95)*scale));
    const top=Math.min(0,Math.max(h-900*scale,h*.52-(490+65*walk)*scale));
    g.setTransform(scale,0,0,scale,left,top);
    g.drawImage(street,0,0,1600,900);
    birds.forEach(b=>{
      b.style.left=(left+doorX*scale)/density+"px";
      b.style.top=(top+470*scale)/density+"px";
    });
    for(let j=0;j<9;j++)
      haze((j*277+t*34)%2100-250,390+j%3*116+16*Math.sin(t+j),400,85,"#d9eeeb38");
    g.fillStyle="#efd19a";g.textAlign="center";g.font="72px brush,serif";
    g.fillText("云间雀舍",doorX,178);
    for(const lx of [685,1436]){
      haze(lx,242,151,178,"#ff721b"+Math.round(79+16*Math.sin(t*6)).toString(16));
      haze(lx,789,69,165,"#ff942735");
    }
    if(open){
      const dx=846,dy=214,dw=452,dh=457;
      const glow=g.createLinearGradient(0,dy,0,dy+dh);
      glow.addColorStop(0,"#75401d");glow.addColorStop(.6,"#fff1b9");glow.addColorStop(1,"#e29542");
      g.fillStyle=glow;g.fillRect(dx,dy,dw,dh);
      // 门内一进回廊，近柱与远窗之间留出透光的纵深。
      g.save();
      g.fillStyle="#49200fd9";
      g.fillRect(dx,dy,dw,95);
      for(const offset of [-174,-126,126,174]){
        g.fillRect(doorX+offset-10,dy,20,dh);
        haze(doorX+offset,386,43,78,"#ffa539dd");
      }
      g.globalAlpha=.58;
      g.drawImage(street,846*street.width/1600,214*street.height/900,
        452*street.width/1600,457*street.height/900,doorX-116,308,232,250);
      g.fillStyle="#401c12";
      for(let j=0;j<4;j++)g.fillRect(dx,550+j*j*11,dw,4+j);
      g.restore();
      for(let side of [0,1]){
        const width=dw/2*(1-.81*open);
        g.drawImage(street,(dx+side*dw/2)*street.width/1600,dy*street.height/900,
          dw/2*street.width/1600,dh*street.height/900,dx+side*(dw-width),dy,width,dh);
      }
      g.save();g.globalAlpha=open;
      haze(doorX,501,410,396,"#ffdc8dbb");
      haze(doorX,705,292,115,"#ffcb7bbb");
      haze(doorX,470,720,17,"#fff6cb99");g.restore();
    }
    // 以脚底为锚点，步幅和镜头推进分开计算。
    const step=walk*16+1,phase=Math.sin(step*Math.PI);
    const pose=t<3.05?[0,1,2,1][Math.round(step)%4]:t<3.29?1:t<3.6?3:t<4.18?4:t<4.37?3:t<4.56?1:t<5.58?5:1;
    const cx=[126,353,584,126,359,590][pose]*1536/720;
    const foot=[223,224,224,471,471,471][pose]*1536/720;
    const height=490-51*walk;
    const unit=height/(foot-(pose<3?4:516));
    const base=y-6*phase**2;
    haze(x,y,113,16,"#071616ce");
    function figure(){
      g.save();
      g.translate(x,base);g.scale(unit,unit);
      g.rotate(.012*Math.sin(t*5)+push*.017);
      // 飘带与裙摆沿纵向分段随风摆动。
      const sy=pose<3?0:512;
      for(let row=0;row<492;row+=4){
        const wind=Math.sin(t*5-row*.024)*(row<140?1:row<310?3:5);
        g.drawImage(actor,pose%3*512,sy+row,512,4,pose%3*512-cx+wind,sy+row-foot,512,4.45);
      }
      g.restore();
    }
    g.save();g.translate(0,y*1.6);g.scale(1,-.6);g.globalAlpha=.23;figure();g.restore();
    figure();
    // 鬓发
    g.save();g.translate(x,base-height*.79);
    for(let j=0;j<5;j++){
      g.strokeStyle="#24181399";g.lineWidth=.85;
      g.beginPath();g.moveTo(-16,-1);
      g.bezierCurveTo(-24,16,-26-j*3,22+Math.sin(t*6+j)*5,-44-j*4,35+7*Math.sin(t*4+j*.4));
      g.stroke();
    }
    g.restore();
    if(t<3.36)ring(x-20,y,(step/2)%1,77);
    rain.forEach(([a,b,c],i)=>{
      if(i<135)ring(a*1600,670+230*b,(c+t*1.4)%1,10+30*b);
      const ry=((b+t*(.78+c*.69))%1)*960-40;
      const rx=a*1720-ry*.115;
      g.strokeStyle=`rgba(220,243,255,${.1+c*.32})`;
      g.lineWidth=.52+c;
      g.beginPath();g.moveTo(rx,ry);g.lineTo(rx-1-c*3,ry+10+c*24);g.stroke();
      if(i<90&&open){
        const p=(a+t*.73)%1;
        haze(doorX-800*p*(b-.27),520-530*p*c,2+4*b,2+4*b,"#ffdc85cc");
      }
    });
    for(let j=0;j<16;j++){
      const px=527+j*68, p=(t*1.53+j*.618)%1;
      haze(px-9*p,62+658*p*p,2,4+10*p,"#d9ffffce");
      ring(px-9,720,(p+.15)%1,26);
    }
    haze(x-190+62*t,730,440,66,"#d3e3e52e");
  }
  Promise.all([street.decode(),silk.decode()]).then(()=>{
    actor.width=silk.naturalWidth;actor.height=silk.naturalHeight;
    const ink=actor.getContext("2d");
    ink.drawImage(silk,0,0);
    ink.globalCompositeOperation="destination-in";
    ink.drawImage(silk,0,0);
    ink.drawImage(silk,0,0);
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
