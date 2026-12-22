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
  if(word==="应将") layer.contact=$(".ward");
  if(word==="困毙" && $(".stage")) layer.contact=$('[data-j="'+C.b.indexOf(C.s===1?"K":"k")+'"]');
  const king=layer.contact || focus;
  if(king && ["alarm","shield","cross","cage"].includes(shape)){
    // 直接挂在将帅的格子内，厚度、透视和遮挡沿用棋盘坐标。
    if(!calm) king.querySelector(".disk")?.animate([
      {transform:"none"},
      {transform:shape==="shield"?"translateZ(2cqw)":"rotateX(-8deg) translateZ(.5cqw)",offset:.18},
      {transform:"none",offset:.29},
      {transform:"rotateX(2deg)",offset:.4},{transform:"none"}
    ],{duration:life*.66});
    if(shape==="cage" || shape==="cross"){
      const lock=document.createElement("i");
      lock.className="kingLock";
      king.append(lock);
      lock.animate([
        {transform:calm?"none":"translateZ(7cqw) scale(1.55)",opacity:0},
        {transform:"translateZ(.4cqw)",opacity:1,offset:.27},
        {transform:"translateZ(1cqw)",offset:.36},
        {transform:"translateZ(.4cqw)",opacity:1,offset:.76},
        {opacity:0}
      ],life).onfinish=()=>lock.remove();
      layer.lock=lock;
    }
  }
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
  const w = innerWidth, h = innerHeight, u = Math.min(w,h);
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d");
  const scale = Math.min(lightView ? .55 : 1, 900 / w, 850 / h);
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.style.cssText = "width:100%;height:100%";
  g.scale(scale, scale);
  layer.append(canvas);
  // 短动作只投影，不挡住手牌或棋谱。长动作采用有厚度的木牌。
  const loud = kick >= 7;
  let start, letter, label;
  if (!local || loud) {
    label = document.createElement("div");
    label.className = "tally";
    label.textContent = word === "吃子" ? "吃" : word;
    label.style.fontSize = Math.min(78, u * (word.length > 2 ? .072 : loud ? .102 : .073)) + "px";
    if (caption) {
      const sub = document.createElement("small");
      sub.textContent = caption;
      label.append(sub);
    }
    layer.append(label);
    const entry = {
      shatter: "rotateZ(12deg) translateY(-70%)",
      alarm: "translateZ(175px) rotateX(22deg)",
      shield: "rotateY(-82deg)",
      cross: "translateY(-120%) rotateX(48deg)",
      cage: "scaleX(.32)",
      reverse: "translateX(110%) rotateY(-45deg)",
      arch: "rotateX(-78deg)",
      clock: "rotateZ(20deg)",
      scroll: "scaleX(.15)",
      crown: "translateY(60%) rotateX(-35deg)",
      coins: "rotateY(105deg)",
      stars: "rotateX(62deg) rotateZ(-8deg)",
    }[shape];
    const fall = [
      {transform:entry,opacity:0,filter:"blur(1.4px)",easing:"cubic-bezier(.5,.04,.83,.49)"},
      {transform:"translateY(4%) rotateX(8deg)",opacity:1,offset:.21,filter:"none"},
      {transform:"translateY(-5%) rotateX(-5deg)",offset:.29},
      {transform:"none",offset:.39}, {transform:"none",opacity:1,offset:.73},
      {transform:"translateY(-12%) rotateX(12deg)",opacity:0}
    ];
    const finish = {
      coins:"rotateY(-85deg)",stars:"translateX(45%)",crown:"translateY(-65%) scale(.86)",
      scroll:"scaleX(.07)",reverse:"translateX(-110%)",clock:"scale(.7)",arch:"translateY(-32%)",
      shield:"rotateY(72deg)",cross:"scale(1.26)",cage:"scaleY(.08)",alarm:"translateZ(130px)",
      shatter:"rotate(-12deg) translateY(54%)",
    }[shape];
    if(finish)fall[5].transform=finish;
    if(["mist","scroll","shield","reverse","chain","stars","petals","arch"].includes(shape)){
      fall.splice(1,3,{transform:"none",filter:"none",opacity:1,offset:shape==="mist"?.46:.29});
      fall[0].easing="ease-out";
    }
    letter = label.animate(calm ? [{opacity:.9},{opacity:.9,offset:.74},{opacity:0}] : fall,
      {duration:life,fill:"both"});
    letter.pause();
  }
  texture(shape);
  if (kick && !calm && !$(".stage .board")?.manual?.())
    (modal.open ? modal : $(".stage") || app).animate(
      [0, -1, 0.8, -0.55, 0.32, -0.16, 0].map((n) => ({
        translate: `${kick * n * .16}px ${kick * n * 0.23}px`,
      })),
      {duration:190,delay:local ? 0 : life*.21},
    );
  const beats={
    coins:[1,2,1.5],stars:[1,1.25,1.5,2],crown:[.75,1,1.5,2,3],scroll:[1.5,1],
    quake:[1,.6],blade:[1,1.33],target:[1],shatter:[1,.8,.43],alarm:[1,2,1,2],
    shield:[1.5,1.25,1],cross:[1,.5],cage:[1,.89,.75],clock:[1,1,1],reverse:[2,1.5,1],arch:[1,1.5,2],
  }[shape];
  beats.forEach((v,i)=>setTimeout(()=>{
    if(layer.isConnected)tone(hz*v,life>1100?.42:.14);
  },i*(shape==="clock"?240:Math.min(136,life*.095))));
  if(loud)for(const delay of [0,life*.31])
    setTimeout(()=>{if(layer.isConnected) drum()},delay);
  if(word==="结算" && !calm){
    const total=modal.querySelector("#total");
    total?.animate([
      {transform:"perspective(380px) rotateX(-48deg) translateY(-12px)",filter:"blur(1px)"},
      {transform:"none",offset:.52,filter:"none"},
      {transform:"translateY(-3px)",offset:.68},
      {transform:"none"}
    ],{duration:life*.7,easing:"ease-out"});
  }
  function frame(now) {
    if (!layer.isConnected) { layer.lock?.remove(); push?.cancel(); return; }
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
      layer.lock?.remove();
      layer.remove();
      return;
    }
    // 取镜头变换后的实时坐标，局部压暗接触面。窗光只擦过左上沿。
    const target = layer.contact || focus || anchor;
    const r = target?.isConnected && target.getBoundingClientRect();
    const cx = r ? r.left+r.width/2 : w/2;
    const cy = r ? r.top+r.height/2 : h*.42;
    const radius = Math.max(12, Math.min(u*.15, r ? r.width*.65 : u*.1));
    const z = calm ? 0 : Math.max(0,1-t/.22)**2 + .14*Math.max(0,1-Math.abs(t-.29)/.08);
    const opacity = Math.min(1,(1-t)*4);
    if (label) {
      // 镜头推近时保持题牌在落点同一侧，给弹开的木片留位置。
      const above = layer.above ??= cy>h*.48;
      const ly = r && !layer.tileMotion ? cy+(above?-1:1)*(radius*(shape==="shatter"?2.35:1.18)+label.offsetHeight*.69) : h*(word==="结算" ? .24 : .40);
      const margin = Math.min(w/2,label.offsetWidth/2+8);
      label.style.left = Math.max(margin,Math.min(w-margin, r && !layer.tileMotion ? cx : w/2))+"px";
      label.style.top = Math.max(52+label.offsetHeight/2,Math.min(h-12-label.offsetHeight/2,ly))+"px";
    }
    g.clearRect(0,0,w,h);
    g.save();
    g.translate(cx,cy);
    g.scale(radius,radius*(r ? Math.max(.42,Math.min(1,r.height/r.width||1)) : .47));
    g.globalAlpha=opacity;
    if(r && !calm) strikeMark(g,shape,t,color);
    const shadow=g.createRadialGradient(.12,.24,.3,.17,.28,1.38+z*.4);
    shadow.addColorStop(0,"#190d0500");
    shadow.addColorStop(.48,r?"#190b0422":"#190b044a");
    shadow.addColorStop(1,"#14090200");
    g.fillStyle=shadow;
    g.fillRect(-2,-2,4,4);
    if(r && r.width && r.height){
      const light=g.createLinearGradient(-.8,-.7,.45,.5);
      light.addColorStop(0,"#fff5c7b5");
      light.addColorStop(.5,"#fff3db00");
      light.addColorStop(1,"#26110200");
      g.fillStyle=light;
      g.globalAlpha*=calm ? .32 : Math.max(.08,1-t*1.5);
      g.beginPath();
      if(target.classList.contains("tile"))g.roundRect(-.75,-.75,1.5,1.5,.12);
      else g.arc(0,0,.72,0,Math.PI*2);
      g.fill();
    }
    g.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return layer;
}

// 落点冲击、屏幕题字与局势图案分层绘制
// 在棋子投影处画短促的接触反馈，始终留出字面。
function strikeMark(g,shape,t,color){
  g.save();
  g.lineWidth=.046;g.strokeStyle=color;g.lineCap="round";
  const arc=(r,a,len)=>{g.beginPath();g.arc(0,0,r,a,a+len);g.stroke()};
  if(shape==="target"){
    for(let k=0;k<4;k++) arc(.88+.33*(1-t)**3,k*1.57+t*.65,.57);
  }else if(shape==="blade"){
    g.globalAlpha*=Math.sin(t*Math.PI);
    arc(.9,-2.8+t*3,.82);
  }else if(shape==="quake"||shape==="shatter"){
    const split=shape==="shatter";
    g.globalAlpha*=(1-t)**2;
    for(let i=0;i<(split?16:9);i++){
      g.rotate(2.4);g.save();
      g.translate(.74+(split?1.8:.62)*Math.sqrt(t)*(.6+i%4*.18),0);
      g.rotate(t*i);
      g.fillStyle=i%2?"#613200":"#f4cd87";
      g.beginPath();g.moveTo(0,0);g.lineTo(split?.31:.095,.04);g.lineTo(.06,.085);g.fill();g.restore()
    }
  }else if(shape==="alarm"||shape==="cross"){
    for(let i=0;i<4;i++){
      g.rotate(Math.PI/2);g.beginPath();
      g.moveTo(.74,.02);g.lineTo(1.61-t*.53,-.14);g.lineTo(1.24,.02);g.fillStyle="#aa2312";g.fill()
    }
  }else if(shape==="shield"){
    for(const a of [-1.2,1.94])arc(.87+.52*t,a,2.37*(1-t));
  }else if(shape==="cage"){
    g.strokeStyle="#293839";
    for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle="#263236";g.fillRect(.87+(1-t)**5,-.67,.09,1.34)}
  }
  g.restore();
}
