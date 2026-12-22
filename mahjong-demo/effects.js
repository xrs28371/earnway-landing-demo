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
  胡: ["storm", "#ffce61", 523, 2010, 15],
  自摸: ["sun", "#ffe5a4", 660, 1420, 4],
  点炮: ["fuse", "#ff7746", 127, 810, 7],
  流局: ["mist", "#bacfc8", 320, 1200, 0],
  洗牌: ["whirl", "#94e3cd", 225, 900, 1],
  发牌: ["compass", "#ffe2a1", 460, 990, 2],
  骰子: ["dice", "#ffae68", 355, 980, 3],
  结算: ["scroll", "#efd095", 384, 810, 2],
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
  const [shape, , hz, life, kick] = scores[word],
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
  const focus = ["洗牌","骰子","发牌"].includes(word) ? $(".hub") : null;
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
  let start;
  if(shape==="dice") rollPair(layer);
  if(!local) scenery(layer,word,life,caption);
  if (kick && !calm && !$(".table")?.manual?.())
    (modal.open ? modal : $(".felt") || app).animate(
      [0, -1, 0.8, -0.55, 0.32, -0.16, 0].map((n) => ({
        translate: `${kick * n * .16}px ${kick * n * 0.23}px`,
      })),
      {duration:190,delay:local ? 0 : life*.21},
    );
  const beats={
    coins:[1,2,1.5],stars:[1,1.25,1.5,2],crown:[.75,1,1.5,2,3],scroll:[1.5,1],
    whirl:[],dice:[1.5,1,.8],compass:[1,1.2,1.5,2],spiral:[1,1.5],fan:[1,.62],
    chain:[1,1.25,1.5],clash:[1,.7],pillar:[1,.75,.5],eclipse:[.7,.5],gather:[.7,1,1.5],
    storm:[1,1.25,1.5,2],sun:[1,2],fuse:[1,.5],mist:[1,.85,.67],petals:[1,1.5]
  }[shape];
  beats.forEach((v,i)=>setTimeout(()=>{
    if(layer.isConnected)tone(hz*v,life>1100?.42:.14);
  },i*(Math.min(136,life*.095))));
  if(loud)for(const delay of [0,life*(shape==="clash"?.24:.31)])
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
    if (!layer.isConnected) {layer.push?.cancel();return}
    start ??= now;
    if(layer.push && layer.push.playState!=="idle")layer.push.currentTime=now-start;
    const t = Math.max(0, (now - start) / life);

    if (layer.tileMotion) {
      if(t>.72) for(const track of layer.landings){
        if(!track.target.isConnected) continue;
        const box=track.target.getBoundingClientRect();
        const f=Math.min(1,(t-.72)/.24);
        track.el.style.translate=((box.x+box.width/2-track.x)*f)+"px "+((box.y+box.height/2-track.y)*f)+"px";
      }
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
    // 取镜头变换后的实时坐标，局部压暗接触面。窗光只擦过左上沿。
    const target = layer.contact || focus || anchor;
    const r = target?.isConnected && target.getBoundingClientRect();
    const cx = r ? r.left+r.width/2 : w/2;
    const cy = r ? r.top+r.height/2 : h*.42;
    const radius = Math.max(12, Math.min(u*.15, r ? r.width*.65 : u*.1));
    const z = calm ? 0 : Math.max(0,1-t/.22)**2 + .14*Math.max(0,1-Math.abs(t-.29)/.08);
    const opacity = Math.min(1,(1-t)*4);
    g.clearRect(0,0,w,h);
    g.save();
    g.translate(cx,cy);
    g.scale(radius,radius*(r ? Math.max(.42,Math.min(1,r.height/r.width||1)) : .47));
    g.globalAlpha=opacity;
    if(!calm && shape==="spiral"){
      g.strokeStyle="#ddffe8";g.lineWidth=.045;g.beginPath();
      g.arc(0,0,1.18-.35*t,t*5,t*5+1.6);g.stroke();
    }
    if(!calm && shape==="fan" && t>.56){
      const f=(t-.56)/.44;
      g.globalAlpha*=(1-f);
      for(let i=0;i<11;i++){
        g.rotate(2.4);
        g.fillStyle=i%2?"#aac9ab":"#0f322d";
        g.fillRect(.78+.68*Math.sqrt(f),0,.13,.044);
      }
    }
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

function hiddenFace() {
  return '<span class="tile concealed"></span>';
}


function stageTiles(layer, faces, word, targets = [], winningIndex = -1) {
  if (!layer.isConnected || !faces.length) return;
  const win = word === "胡", ready = word === "听牌", kong = word.endsWith("杠");
  const life = scores[word][3], unit = Math.min(innerWidth, innerHeight);
  const size = Math.min(unit * (win ? .095 : .145), innerWidth * .86 / (faces.length * 1.05 + .6));
  const y = innerHeight * .47 + unit * (win ? .18 : ready ? .10 : .15);
  layer.contact = targets[0] || (ready ? $(".listen .tile") : $(".hub"));
  layer.classList.add("showcase");

  layer.insertAdjacentHTML("beforeend", '<div class="displayHand">' + faces.join("") + '</div>');
  const row = layer.lastElementChild;
  row.style.cssText = `top:${y}px;--size:${size}px`;
  const cues = win ? [[.21,392],[.32,523],[.43,784],[.54,1046]]
    : ready ? [[.32,1175],[.6,1568]]
    : kong ? [[.24,210],[.44,440],[.59,880],[.86,590]]
    : [[.24,155],[.28,320],[.85,460]];
  layer.notes = cues.map(([at, freq]) => [at, freq, ready || win ? .36 : .11]);
  layer.tileMotion = [];
  layer.landings = [];
  if (win && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const push = row.animate([{scale:".65",rotate:"x 38deg"},{scale:"1.07",rotate:"x 0deg",offset:.48},{scale:"1.07",offset:.74},{scale:"1"}],{duration:life,fill:"both"});
    push.pause();
    layer.tileMotion.push(push);
  }
  [...row.children].forEach((el, i) => {
    const mid = i - (faces.length - 1) / 2;
    const extra = kong && i === 4;
    if (extra) el.classList.add("replacement");
    if (win && i === winningIndex) el.classList.add("highlight");
    const rect = el.getBoundingClientRect(), dest = targets[i]?.getBoundingClientRect();
    if(dest && !quietView.matches) layer.landings.push({el,target:targets[i],x:dest.x+dest.width/2,y:dest.y+dest.height/2});
    const land = dest ? `translate(${dest.left + dest.width/2 - rect.left - rect.width/2}px,${dest.top + dest.height/2 - rect.top - rect.height/2}px) scale(${dest.width/size})` : "translateY(-30%) scale(.84)";
    const key = (offset, transform, opacity = 1, light = 1) =>
      ({offset, transform, opacity, filter:opacity===0?"blur(1px)":"none",easing:"cubic-bezier(.29,.06,.52,1)"});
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
    ] : word==="暗杠" && !extra ? [
      key(0,"translateY(125%) rotateY(165deg)",0),
      key(.18,"translateY(-29%) rotateY(95deg)"),
      key(.34,"rotateY(-9deg)"),key(.43,"none")
    ] : word==="补杠" && !extra ? [
      key(.12,"translate(150%,-110%) rotate(23deg)",0),
      key(.34,"translateY(6%)"),key(.4,"translateY(-5%)"),key(.49,"none")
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
    const settled = quietView.matches ? [key(0,"none")] : frames;
    if(!quietView.matches && !ready && !extra && (win || word==="吃")){
      const hit=frames.at(-1).offset;
      settled.push(key(hit+.036,"translateY(-4%) rotateX(4deg)"),key(hit+.069,"none"));
    }
    const pose = win ? `translateY(${Math.pow(mid,2)*.63-14}%) rotate(${mid*3}deg)`
      : ready ? `rotate(${mid*9}deg) translateY(${Math.abs(mid)*9}%)`
      : word==="吃" ? `translateY(${-mid*21}%) rotate(-9deg)`
      : word==="补杠" && i===3 ? "translate(-105%,-57%) rotate(90deg)"
      : word==="暗杠" && !extra ? `translate(${(i%2? -1:1)*24}%,${i%2?10:-16}%) rotateY(29deg)`
      : word==="明杠" && !extra ? `translateY(${i%2?0:-18}%)` : "none";
    const motion = el.animate([...settled,key(win ? .68 : .72,pose),key(.96,quietView.matches?"none":land,dest ? .95 : 0),key(1,quietView.matches?"none":land,0)],{duration:life,fill:"both"});
    if(!quietView.matches){
      const shade=el.animate([
        {boxShadow:"3px 2px #ccb692,5px 6px #144a40,10px 36px 12px #100b0638"},
        {boxShadow:"1px 3px #c7b18c,2px 6px #144a40,3px 9px 3px #090b09b8",offset:ready?.55:.4},
        {boxShadow:"1px 2px #b99b68,1px 4px #144a40,3px 6px 2px #080806cc"}
      ],{duration:life,fill:"both"});
      shade.pause();layer.tileMotion.push(shade);
    }
    motion.pause();
    layer.tileMotion.push(motion);
  });
}

// 骰点与桌心装饰一致，不进入牌局随机数。
function rollPair(layer){
  for(const side of [-1,1]){
    const cube=document.createElement("div");
    cube.className="bone";
    cube.style.left="calc(50% + "+side*.85+"em)";
    const faces=side<0?[4,2,3,5,1,6]:[2,3,5,4,1,6];
    faces.forEach((n,i)=>{
      const panel=document.createElement("i");
      panel.style.transform=(i<4?"rotateY("+90*i:"rotateX("+(i===4?90:-90))+"deg) translateZ(.49em)";
      for(const p of ["","4","08","048","0268","02468","023568"][n]){
        const pip=document.createElement("b");
        pip.style.cssText="left:"+(16+p%3*25)+"%;top:"+(16+Math.floor(p/3)*25)+"%;background:"+(n===4||n===1?"#a42614":"#22190f");
        panel.append(pip);
      }
      cube.append(panel);
    });
    const shade=document.createElement("div");
    shade.className="diceShade";
    shade.style.left=cube.style.left;
    layer.append(shade,cube);
    if(!quietView.matches)cube.animate([
      {transform:"translateY(-220%) rotateX(-400deg) rotateY(280deg)",opacity:0},
      {transform:"rotateX(-98deg) rotateY(56deg)",offset:.39,opacity:1},
      {transform:"translateY(-51%) rotateX(-46deg) rotateY(24deg)",offset:.54},
      {transform:"rotateX(-9deg) rotateY(12deg)",offset:.68},
      {transform:"translateY(-9%) rotateX(-16deg)",offset:.75},
      {transform:"rotateX(-12deg) rotateY(9deg)"}
    ],{duration:610,delay:side===1?52:0,fill:"both"});
  }
}

// 道具独立编排，时间是该动作时长的比例。
function scenery(layer,word,life,caption){
  const calm=quietView.matches;
  function prop(cls,html,path,begin=0,end=1,easing="ease-out"){
    const el=document.createElement("div");
    el.className="prop "+cls;
    el.innerHTML=html;
    layer.append(el);
    if(!calm) el.animate(path.map((transform,i)=>({transform,opacity:i===0||i===path.length-1?0:1})),
      {duration:life*(end-begin),delay:life*begin,fill:"both",easing});
    return el;
  }
  function lens(node,steps){
    if(!node||calm||node.manual?.())return;
    node.animate(steps,{duration:life,easing:"ease-in-out"});
  }
  const table=$(".table"),hand=$(".hand"),result=$(".result");
  const svg=body=>'<svg viewBox="0 0 420 180">'+body+'</svg>';
  switch(word){
    case "吃":
      prop("branch",svg('<path d="M4 169Q125 161 250 58T413 15" stroke="#ceaf74" fill="none" stroke-width="4"/><image href="bamboo.svg" width="208" x="97" height="176"/>'),
        ["translateX(-70%) rotate(-25deg)","rotate(-6deg)","none","translateX(46%) rotate(10deg)"]);
      prop("jade","吃",["translate(-170%,70%) rotate(-80deg)","rotate(-18deg)","rotate(9deg)","translate(170%,-35%)"]);
      lens(table,[{rotate:"0deg"},{rotate:"-3deg"},{rotate:"0deg"}]);break;
    case "碰":
      for(const side of [-1,1])prop("wedge",svg('<path fill="#812f1b" d="M0 55L184 72L209 91L155 116L4 136L65 109L0 111Z"/><path fill="#edbd73" d="M9 91L182 84L204 91L24 98L93 91Z"/>'),
        [`translateX(${side*70}%)`,"none",`translateX(${side*8}%)`,"scaleY(.1)"],0,.69).style.scale=side===1?"-1 1":"1";
      prop("strike","碰",["rotate(-14deg) translateY(-70%)","rotate(-8deg)","rotate(-11deg)","translateY(20%) rotate(-6deg)"],.1,.89);
      lens(table,[0,-5,4,-2,0].map(n=>({rotate:n*.38+"deg"})));break;
    case "明杠":
      for(let i=0;i<4;i++)prop("bronze","",["translateY(-240%)","none","translateY(-9%)","none","translateY(70%)"],i*.045,.96,"cubic-bezier(.42,0,.6,1)").style.left=(50+(i-1.5)*8)+"%";
      prop("lintel","明 杠",["translateY(-190%)","translateY(10%)","none","scaleX(1.3)"],.15);break;
    case "暗杠":
      for(const side of [-1,1])prop("shutter","",[`translateX(${side*115}%)`,"none","none",`translateX(${side*115}%)`],0,1,"ease-in-out").style.left=side<0?"25%":"75%";
      prop("moon","暗杠",["rotateY(-89deg)","rotateY(7deg)","none","rotateY(90deg)"],.08);break;
    case "补杠":
      prop("lock",svg('<path d="M74 134H40V54H145M272 54H380V134H346" stroke="#ebbd76" stroke-width="7" fill="none"/><path d="M54 134H31V45H150M267 45H389V134H365" fill="none" stroke="#714122" stroke-width="4"/>'),
        ["scaleX(1.7)","scaleX(1.1)","none","scaleY(.4)"]);
      prop("tag","补杠",["translate(140%,-100%) rotate(45deg)","rotate(-13deg)","rotate(6deg)","none","translateY(80%)"],.12);break;
    case "听牌":
      for(let i=0;i<3;i++)prop("echo","",["scale(.12)","scale(.45)","scale(1.2)"],i*.12,.73+i*.12);
      prop("reed","听牌",["translateY(35%)","none","translateY(-6%)","translateY(-24%)"],0,1,"ease-in-out");
      lens($(".listen"),[{scale:"1"},{scale:"1.16"},{scale:"1"}]);break;
    case "胡":
      for(const side of [-1,1])prop("swallow",sparrow(side<0?0:1),
        [`translate(${side*380}%,120%) rotate(${side*33}deg)`,`translate(${side*185}%,-90%)`,`translate(${side*135}%,-20%)`,`translate(${side*320}%,-210%)`],0,.9);
      prop("fanArt","胡<small>"+caption+"</small>",["scaleX(.04) rotate(-18deg)","scaleX(1.03)","none","none","rotateX(74deg)"],0,.93);
      lens(result,[{scale:".84"},{scale:"1.03"},{scale:"1"}]);break;
    case "自摸":
      prop("sunrise","自摸",["translateY(100%)","translateY(16%)","none","translateY(-35%)"],0,1,"ease-in-out");
      prop("prize",caption,["translate(130%,180%) rotateY(-176deg)","translateY(-15%) rotateY(32deg)","rotate(-9deg)","translateY(80%) rotateY(72deg)"],.04);
      lens(modal,[{scale:"1"},{scale:".96"},{scale:"1"}]);break;
    case "点炮":
      prop("split",svg('<path fill="#e6b968" d="M4 170L168 99L134 89L410 4L218 86L263 92Z"/>'),["translateX(-60%)","none","scale(1.24)"]);
      for(const i of [0,1])prop("cut",word[i],[`translateX(${i?180:-180}%)`,"none","none",`translateY(${i?-140:140}%) rotate(40deg)`],0,1,"ease-in").style.left=i?"59%":"41%";
      lens(modal,[0,-7,3,-1,0].map(n=>({translate:n+"px 0"})));break;
    case "流局":
      prop("tide","流　局",["translateX(18%)","none","translateX(-3%)","translateX(-20%)"],0,1,"linear");
      lens($(".settle .sample"),[{rotate:"x 0deg"},{rotate:"x 71deg"},{rotate:"x 0deg"}]);break;
    case "结算":
      prop("seal","结算",["translateZ(170px) rotate(18deg)","rotate(-12deg)","rotate(-12deg)","rotate(-12deg)"],0,1,"ease-in");
      break;
    case "洗牌":lens(table,[{rotate:"0deg"},{rotate:"6deg"},{rotate:"0deg"}]);break;
    case "骰子":lens($(".hub"),[{scale:"1"},{scale:"1.21"},{scale:"1"}]);break;
    case "发牌":lens(hand,[{translate:"0 6px"},{translate:"0 0"}]);break;
    default:prop("tally",word,["rotateX(65deg)","none","none","translateY(-50%)"]);
  }
}
