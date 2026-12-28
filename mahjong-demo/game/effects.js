const scores = {
  立直:1100, 拔北:920,
  摸牌: 440,
  打牌: 480,
  吃: 1090,
  碰: 960,
  明杠: 1040,
  暗杠: 1130,
  补杠: 990,
  听牌: 900,
  胡: 2010,
  自摸: 1420,
  点炮: 810,
  流局: 1200,
  洗牌: 900,
  发牌: 990,
  骰子: 980,
  结算: 810,
  晋级: 1560,
  签到: 1090,
  任务完成: 1040,
};
let cues = [],
  epoch = 0;
function clearEffects() {
  epoch++;
  Verse.clear();
  resetLight();
  hush();
  for (const f of cues) f.tag?.remove();
  cues = [];
}
function effect(word, data, delay = 0, onStart) {
  if (delay) {
    const id = epoch,
      owner = modal.open ? modal.firstChild : null;
    // 胡牌最后一帧可直接交给下一段，避免慢机在两段之间重画空桌。
    const lead = (word === "自摸" || word === "点炮")
      ? cues.find(f => f.word === "胡") : null;
    const start = () => {
      if (lead) lead.follow = null;
      if (id === epoch && (!owner || (owner.isConnected && modal.open))) {
        effect(word, data, 0, onStart);
      }
    };
    const handle = setTimeout(start, delay);
    if (lead) lead.follow = () => {
      clearTimeout(handle);
      start();
    };
    return handle;
  }
  onStart?.();
  const f = { word, ms: 0, u: 0, start: performance.now(), ...data };
  if(word==="胡"&&!quietView.matches) Verse.play(f);
  if (word === "结算") {
    modal.classList.remove("reveal");
    if (!quietView.matches)
      modal.querySelector(".settle")?.animate(
        [
          { translate: "0 24px", opacity: 0.2 },
          { opacity: 1, translate: "0 0" },
        ],
        220,
      );
  }
  if (word === "骰子" && $(".commands")) $(".commands").textContent = "骰 子";
  if (!f.verse && !["摸牌", "打牌", "洗牌", "骰子", "发牌", "结算"].includes(word)) {
    if(["吃","碰","明杠","补杠","暗杠","立直","拔北"].includes(word)){
      const target=$(".seat.s"+f.seat);
      if(target){target.dataset.action=word;setTimeout(()=>{if(target.dataset.action===word)delete target.dataset.action},scores[word])}
    }
    let tag = (f.tag = document.createElement("b"));
    tag.className = "caption";
    tag.textContent = word;
    if (studio.ok && accents[word] && !quietView.matches) {
      tag.classList.add("brush");
      tag.replaceChildren(...Array.from(word, ch => {
        const glyph = document.createElement("i");
        glyph.textContent = ch;
        return glyph;
      }));
    }
    if (f.caption) {
      let sub = document.createElement("small");
      sub.textContent = f.caption;
      tag.append(sub);
    }
    const badge=modal.open&&modal.querySelector(".settle > small");
    if(badge&&["晋级","任务完成"].includes(word)){
      tag.className="award";
      badge.append(tag);
    }else (modal.open && !modal.matches(".reveal") ? modal : app).append(tag);
    if (!studio.ok) setTimeout(() => tag.remove(), scores[word]);
  }
  if(!f.verse&&page==="m"&&(accents[word]||word==="发牌")&&bus&&ctx.state==="running"&&localStorage.mahjongQuiet!=="1"){
    const root=[440,330,392,294,370,262][game],offset=(accents[word]?.[0]||0)/1000;
    const notes=word==="立直"?[1,.5,2]:word==="拔北"?[1,1.5,3]:[[1,1.5],[1,1.25],[1,2],[1,1.333,2],[1,1.2,1.5],[1,1.125,1.5]][game];
    notes.forEach((v,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+offset+i*.066;
      o.type=["sine","triangle","sine","triangle","sine","triangle"][game];o.frequency.value=root*v;
      g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.052,t+.012);
      g.gain.exponentialRampToValueAtTime(.0001,t+.36);
      o.connect(g).connect(bus);sources.add(o);o.onended=()=>sources.delete(o);o.start(t);o.stop(t+.38);
    });
  }
  if(!f.verse)playCue(word, [0, 0.61, 0.07, -0.61][f.seat] || 0, f.faces?.length);
  if (studio.ok) {
    if (cues.length >= 8) cues.shift().tag?.remove();
    cues.push(f);
    studio.invalidate();
  }
  return f;
}
function tickCues(now) {
  let follow;
  cues = cues.filter((f) => {
    f.ms = Math.max(0, now - f.start);
    f.u = clip(f.ms / scores[f.word]);
    if (f.u === 1) {
      if (f.follow) follow = f.follow;
      f.tag?.remove();
      return false;
    }
    if (quietView.matches) {
      f.u = 0.81;
      f.ms = f.u * scores[f.word];
    }
    return true;
  });
  follow?.();
}
function worldCue(f, g) {
  let {
    piece,
    box,
    put,
    orb,
    rod,
    hoop,
    shade,
    plane,
    bone,
    red,
    gold,
    ink,
    oak,
    jade,
  } = g;
  let { word, ms: m, u, faces = [] } = f;
  const lift = (when, len = 230) => clip((when - m) / len),
    fade = clip((1 - u) * 5),
    wave = S(PI * u);
  const ring = (x, y, z, d, c, X = 0, w = 0.7) =>
    put(hoop, x, y, z, d, w, d, c, 3, 0, X);
  const sides = [-1, 1],
    fall = (ms) => Math.max(0, ms - m) ** 2 / 11000;
  const hero = (t, x, y, z, size = 1.65, Y = 0, X = -0.48, Z = 0) => {
    if (!f.group || u < 0.73) piece(t, x, y, z, size * fade, Y, X, Z, 0.25);
  };
  switch (word) {
    case "洗牌":
      for (let i = 0; i < 36; i++) {
        const pack = clip((u-.54)/.33)**2;
        let r = 2.1 + (i % 6) * 0.79,
          a = i * 2.4 + u * (i % 2 ? 1 : -1) * 3.2;
        piece(
          -1,
          S(a)*r*(1-pack)+((i%9)-4)*1.1*pack,
          0.49 + 0.14 * S(i + u * 12),
          C(a)*r*(1-pack)+(Math.floor(i/9)-1.5)*1.46*pack,
          clip((.87-u)*14),
          (a + u * 4)*(1-pack),
          PI / 2,
        );
      }
      break;
    case "骰子":
      for (let s of sides) {
        let t = m - (s > 0 ? 45 : 0),
          beats = [0, 141, 302, 409, 476, 517],
          h = 0;
        for (let i = 1; i < beats.length; i++)
          if (t >= beats[i - 1] && t < beats[i]) {
            let v = (t - beats[i - 1]) / (beats[i] - beats[i - 1]);
            h = i === 1 ? 4 * (1 - v * v) : (3.6 * S(v * PI)) / i ** 2;
          }
        let r = clip(1 - t / 517),
          x = s * (0.85 + 2 * r),
          z = -2.6 * r;
        put(
          bone,
          x,
          1 + h,
          z,
          1.45 * fade,
          1.45 * fade,
          1.45 * fade,
          0xfff4d4,
          s < 0 ? 47 : 45,
          s * (r * 9 + 0.13),
          -0.91 - r * 11,
        );
        shade(x, z, 2.3, 2.3, 0.26, 0.69 / (1 + h));
      }
      break;
    case "吃":
    case "碰":
    case "明杠":
    case "暗杠":
    case "补杠": {
      // 从动作各自的落点过渡到副露接手时的同一组坐标。
      const settle = clip((.73-u)/.19);
      faces.forEach((t,i) => {
        const side = i-(faces.length-1)/2;
        let x = side*1.65, y = 1.96, z = 1, yaw = 0, tilt = -.52, roll = 0;
        if (word === "碰") {
          const slide = lift(230)**2;
          const kick = Math.max(0,S(PI*clip((m-230)/112)));
          x += side*(5.1*slide+.32*kick);
          y += side ? .21*kick : 3.6*slide;
          yaw = side*(.52*slide+.12*kick);
          roll = side*.11*kick;
        } else if (word === "吃") {
          const sweep = lift(281+i*90,280);
          x -= 6*sweep;
          z -= 3*sweep;
          roll = -.38*sweep;
          y += S(PI*sweep);
        } else if (word === "明杠") {
          const beat = 202+47*i;
          y += fall(beat)+.23*S(PI*clip((m-beat)/78));
          tilt -= .63*lift(beat);
        } else if (word === "暗杠") {
          const fold = lift(i<2?400:530,390);
          z -= 4*fold;
          x *= 1+.7*fold;
          yaw = side*fold*.64;
          tilt += fold*1.92;
        } else {
          const latch = lift(478,245);
          if (i===3) {
            x -= 3.3*latch;
            y += 2.4*latch;
            tilt -= latch;
          } else x += .82*latch;
        }
        // 保留每个动作的撞击点和交牌位置，各馆分别编排进场轨道。
        const beat=accents[word][0],pre=clip((beat-m)/beat),pulse=S(PI*clip(m/(beat+260)))*settle;
        switch(game){
          case 0: // 合扇
            roll+=side*.37*pre; y+=.4*side**2*pulse; break;
          case 1: // 沿茶盘打旋
            z+=2*pre*S(i+5*u); yaw+=1.2*pre; x+=2*pre*C(i+5*u); break;
          case 2: // 计分槽逐枚向前锁定
            z-=6*pre**2; tilt-=.54*pre; break;
          case 3: // 签筒先紧后散
            x*=1-.68*pre; roll+=side*.34*pulse; y+=1.4*pre+.43*pulse*S(i*2); break;
          case 4: // 从右到左翻灯
            yaw+=PI*clip((beat-i*24-m)/beat); x+=5*pre; break;
          case 5: // 沿竹节弹起
            y+=pulse*1.38*Math.abs(S(u*8+i*.45)); tilt+=.45*pulse; break;
        }
        const surge = S(PI*clip((m-beat+120)/320))*settle;
        const size = 1.55+.42*surge;
        x *= size/1.55;
        if(u<.73) shade(x,z,2*size,2.5*size,.28,.65/(1+Math.abs(y-1.96)));
        hero(t,x,y+.21*surge,z,size,yaw,tilt,roll);
      });
      if (word==="明杠" && m>370)
        hero(f.extra,4.9,2+fall(641),1,1.25*settle,lift(641)*PI);
      break;
    }
    case "立直":
      box(0,1.3+wave,.3,6*wave,.24,.28,0xfff9df,3,0);
      put(orb,0,1.3+wave,.46,.24,.24,.12,red,3);
      break;
    case "拔北":
      hero(30,0,1+wave*2,.8,1.65*wave,2*PI*u,-.18,.09);
      break;
    case "听牌":
      faces.forEach((t,i) => {
        const d = i-(faces.length-1)*.5, open = 1-lift(369,369)**2;
        hero(t,d*Math.min(1.8,12/faces.length)*open,
          1.25+wave*1.2,.6-.09*d*d,Math.min(1.6,11/faces.length),-.08*d,-.64,.07*d*open);
      });
      break;
    case "胡": {
      // 画卷掀起与落下时，实牌从牌桌进入各馆自己的收式。
      const phase=clip(u*5)+clip((u-.8)*5)-1;
      const k=clip((u-.72)/.27);
      const turn=phase*PI;
      const suit=f.tile??faces.at(-1);
      if(game===0)hero(suit,0,3.1,2,3.34,turn,-.46);
      if(game===1)faces.slice(-5).forEach((t,i)=>hero(t,(i-2)*2,2.4+.2*S(turn+i),1,1.75,0,-.5,(i-2)*.16));
      if(game===2)faces.forEach((t,i)=>hero(t,(i%7-3)*1.65,1.67+(i<7?1.5:0),i<7?-1:1,1.4,0,-.75));
      if(game===3)faces.forEach((t,i)=>{const a=i*2*PI/faces.length+turn;hero(t,5*C(a),2+1.8*S(a),1,1.04,0,-.7,a)});
      if(game===4)for(let i=-1;i<2;i++)hero(i?faces.at(i-2):suit,i*2.62,3.26-k*Math.abs(i),2,2.24,i*.42,-.4);
      if(game===5)hero(suit,3*S(turn),2.9+S(turn*2),2,2.84,0,-.4,turn);
      break;
    }
    case "自摸":
      shade(0,1.2,5,6,.27,.64);
      hero(
        faces[0],
        0,
        2.4 + wave,
        1.23,
        3.6 + .4*wave,
        PI * lift(317, 317),
        -0.51,
        0.14,
      );
      break;
    case "点炮":
      shade(0,1.73,3,3.6,.27,.71);
      hero(faces[0], 0, 2.55 + fall(246) - u * u * 2, 1.73, 2.35, 0, -0.43, -u);
      break;
    case "流局":
      for (let i = 0; i < 5; i++)
        put(
          plane,
          5 * S(i * 17) - u * 5,
          1 + i * 0.58,
          -i * 0.53,
          16,
          1,
          2.5,
          0xcadfd9,
          8,
          0,
          PI / 2,
        );
      faces.forEach((t, i) =>
        hero(
          t,
          (i - 1.5) * 1.9,
          1.01 + lift(209 + i * 155) * 1.41,
          1.48,
          1.74,
          0,
          -PI / 2 + lift(209 + i * 155) * 1.51,
        ),
      );
      break;
    case "结算":
      box(-lift(184) * 6, 1, 0, 7 * fade, 0.17, 4.5, 0xf3dfb1);
      for (let s of sides)
        put(
          rod,
          s * 3.5 - lift(184) * 6,
          1,
          0,
          0.34,
          4.9 * fade,
          0.34,
          oak,
          1,
          0,
          PI / 2,
        );
      put(bone, 1.46, 1.73 + fall(602), 0.42, 1.71, 1.27, 1.71, red, 1);
      break;
  }
}

// 第一记重音、反射色、镜头推进量
const accents = {
  立直:[248,"#ff4364",.052],拔北:[326,"#85edff",.031],
  碰:[230,"#ff641c",.047], 吃:[281,"#35ffcb",.019],
  明杠:[352,"#ffaf18",.064], 暗杠:[410,"#a27bff",.038],
  补杠:[478,"#ff8645",.043], 听牌:[369,"#73dcff",.009],
  胡:[1250,"#ffa017",.12], 自摸:[317,"#ffab2e",.086],
  点炮:[246,"#ff3028",.05]
};
let lampSwing=0, lightLayer, lanterns=[], litSeat;
function resetLight(){
  lampSwing=0;
  if(!lightLayer) return;
  lightLayer.remove();
  $("#GameCanvas").style.transform="";
  if(litSeat) litSeat.style.boxShadow=litSeat.style.filter=litSeat.style.scale="";
  litSeat=null;
}
function paintLight(world,rackH,software){
  let f;
  for (const cue of cues) {
    if (!accents[cue.word]) continue;
    if (f && cue.word === "听牌") continue;
    f = cue;
  }
  for (const cue of cues)
    if (cue.tag && accents[cue.word]) cue.tag.style.visibility = cue === f ? "" : "hidden";
  if(!page || !f || quietView.matches){
    if(lightLayer?.isConnected) resetLight();
    return;
  }
  if(!lightLayer) {
    lightLayer=document.createElement("canvas");
    lightLayer.id="light";
  }
  if(!lightLayer.isConnected) world.after(lightLayer);
  const {word,ms:m,u,tag}=f, [beat,color,zoom]=accents[word];
  const W=world.clientWidth,H=world.clientHeight, usable=H-rackH;
  const narrow=W<H, unit=Math.min(W/25.3,usable/(narrow?16.6:18.6));
  const cy=usable*(narrow?.605:.666), dt=m-beat;
  const tail=clip((1-u)*4), fade=tail*tail*(3-2*tail), build=clip(m/beat), power=build*fade;
  const blast=dt<0?0:Math.exp(-dt/210)*fade;
  const win=word==="胡", sun=word==="自摸", dark=word==="暗杠";
  const hit=blast*S(dt*.088)*Math.exp(-Math.max(dt,0)/114);
  const slide=word==="吃"?S(u*2*PI)*.26:word==="碰"?hit*.38:0;
  const bump=word==="点炮"?hit*.55:win?hit*.42:word==="明杠"?-.36*blast:word==="补杠"?.23*hit:0;
  const scale=1+zoom*(dark?S(PI*u):win?power:sun?S(PI*u)**.6:power*.53+blast*.47);
  world.style.transformOrigin="50% "+cy+"px";
  world.style.transform="translate("+slide*unit+"px,"+bump*unit+"px) scale("+scale+")";
  const seat=$(".seat.s"+(f.seat||0));
  if(litSeat && seat!==litSeat) litSeat.style.boxShadow=litSeat.style.filter=litSeat.style.scale="";
  litSeat=seat;
  if(seat){
    if(software) seat.style.boxShadow="0 0 "+(14*power)+"px "+color;
    else seat.style.filter="brightness("+(1+.52*blast)+") drop-shadow(0 0 "+(12*power)+"px "+color+")";
    seat.style.scale=1+.09*blast;
  }
  if(tag){
    tag.style.setProperty("--lit",color);
    if(software) tag.style.filter="drop-shadow(0 3px 1px #311309)";
    if (win && f.caption) {
      const sub = tag.querySelector("small");
      sub.style.top = "50%";
      sub.style.transform = "rotate(8deg) translateY("+unit*9.22+"px) scale(.8)";
    }
    tag.style.opacity=fade;
    const small=word==="听牌"?.52:word==="吃"?.8:win?1.34:1;
    tag.style.transform="rotate("+(sun?0:word==="点炮"?13:-8)+"deg) scale("+small+")";
    tag.style.top=(world.offsetTop+cy-unit*(win?9:sun?8.7:7.3))+"px";
    tag.querySelectorAll("i").forEach((g,i)=>{
      const v=clip((dt+145-i*94)/145);
      g.style.opacity=v;
      g.style.transform=word==="吃"?"translateX("+(-120*(1-v))+"%)":
        "scale("+(1+(1-v)**2*1.4+.14*blast)+")";
    });
  }
  const c=lightLayer.getContext("2d",{willReadFrequently:true}), res=Math.min(1,(software?760:980)/W);
  if(lightLayer.width!==Math.round(W*res)||lightLayer.height!==Math.round(H*res)){
    lightLayer.width=Math.round(W*res);
    lightLayer.height=Math.round(H*res);
  }
  lightLayer.style.height=H+"px";
  lightLayer.style.top=world.offsetTop+"px";
  c.setTransform(res,0,0,res,0,0);
  c.clearRect(0,0,W,H);
  c.globalCompositeOperation="source-over";
  function glow(x,y,r,h,t,a){
    c.save();c.translate(x,y);c.scale(r,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,t);g.addColorStop(.36,t+"80");g.addColorStop(1,t+"00");
    c.fillStyle=g;c.globalAlpha=clip(a);c.fillRect(-1,-1,2,2);c.restore();
  }
  function stroke(path,t,w,a){
    c.strokeStyle=t;c.lineWidth=w;c.globalAlpha=clip(a);c.stroke(path);
  }
  function halo(x,y,r,h,a,t=color){
    let p=new Path2D();
    p.ellipse(x,y,r,h,0,0,2*PI);
    stroke(p,t,.24,a*.28);stroke(p,t,.064,a);stroke(p,"#fffddd",.025,a);
  }
  const dim=(win?.57:dark?.64:word==="点炮"?.46:sun?.09:.24)*clip(m/220)*fade;
  c.fillStyle=dark?"#0e042a":"#100a13";c.globalAlpha=dim;c.fillRect(0,0,W,H);
  c.setTransform(res*unit,0,0,res*unit,res*W/2,res*cy);
  c.globalCompositeOperation="lighter";
  const intensity=sun?1:win?.6:.24;
  glow(0,-10,13,8,color,power*intensity*.68);
  lampSwing=S(dt*.017)*blast*.61;
  for(const [x,y,k] of lanterns){
    const X=(x-W/2)/unit*scale+slide,Y=(y-cy)/unit*scale+bump;
    const swing=lampSwing*k/unit;
    glow(X+swing,Y,4,4,color,intensity*power);
    glow(X+swing,Y,k/unit*1.3,k/unit*1.65,"#ffde74",power*intensity);
  }
  glow(0,.3,8,1.55,color,.31*power);
  glow(0,-1.8,6,.28,"#fff0aa",.65*blast);
  // 长短不等的尖锋，中心给牌面留白。
  function fan(n,r,start,end,y,t,a){
    for(let i=0;i<n;i++){
      const angle=start+(end-start)*(i+.18*S(i*37))/n;
      const d=r*(.66+.32*C(i*81+.4)), b=.026+.12*(.5+.5*S(i*11));
      c.save();c.translate(0,y);c.rotate(angle);
      c.fillStyle=i%4?t:"#fffbd4";c.globalAlpha=clip(a*(.58+.36*C(i*25)));
      c.beginPath();c.moveTo(2,0);c.lineTo(4,-b);c.lineTo(d,0);c.lineTo(4,b);c.fill();c.restore();
    }
  }
  const e=clip(dt/450);
  switch(word){
    case "立直":
      glow(0,-2,18,.16,color,power);
      fan(34,15,0,2*PI,-2,color,blast);break;
    case "拔北":
      for(let k=0;k<5;k++)halo(0,-k*e,2+e*5,.8,blast,color);break;
    case "碰":
      for(const s of [-1,1]){
        const x=s*(1.1+5*(1-build)**2);
        glow(x,-1.6,1,3,"#fff6ae",blast+.32*power);
        glow(x,-1.6,10,.11,color,power);
      }
      fan(47,12+e*9,0,2*PI,-1.6,color,blast);
      halo(0,.1,3+13*e,.7+3*e,blast);
      break;
    case "吃":
      for(let i=0;i<15;i++){
        const p=new Path2D(), y=i*.057, x=-14+31*clip((m-i*5)/560);
        for(let j=-16;j<x;j+=.23)
          p.lineTo(j,y-.55+1.32*S(j*.39-m*.007+i*.12)-.016*j*j);
        stroke(p,i%4?color:"#dcfffa",i%4?.055:.032,power*(i%4?.34:.83));
      }
      for(let i=0;i<3;i++){
        const v=clip((dt-i*90)/400);
        halo((i-1)*1.8,0,2.8*v,.55*v,S(v*PI)*fade);
      }
      break;
    case "明杠":
      for(let i=0;i<4;i++){
        const x=(i-1.5)*2, v=clip((m-202-i*47)/150);
        glow(x,-5*v,1.4,8*v+.01,color,v*fade*.53);
        glow(x,-5*v,.15,11*v+.01,"#fff8ab",v*fade);
      }
      fan(29,21,-2.48,-.65,0,color,blast);
      halo(0,0,5+8*e,1+2*e,blast);
      break;
    case "暗杠":
      for(let i=0;i<5;i++){
        const r=4.7+9*(1-build)+i*.37+e*4;
        c.save();c.rotate(.55*S(u*5+i*.26));
        halo(0,-1,r,r*.59,power*(1-i*.15));c.restore();
      }
      glow(0,-5,.52,11,"#ffcc55",blast);
      fan(19,12,-1.95,-1.2,-2,"#ffc64d",blast);
      break;
    case "补杠":
      for(let i=0;i<6;i++){
        const p=new Path2D();
        p.moveTo(-5,.2+i*.11);p.lineTo(3,.2+i*.11);p.lineTo(3+i*.14,-13);
        stroke(p,i%2?color:"#fff3a4",.055,power);
      }
      glow(3,-2,1.4,9,"#ffb626",blast);
      for(let i=0;i<3;i++) halo(3,-6*e+i,2,.45,blast);
      break;
    case "听牌":
      for(const b of [0,78,369]){
        const v=clip((m-b)/500);
        halo(0,-1,7-5*v,3.5-2.5*v,.6*S(v*PI)*fade);
        glow(0,-2,3,2,color,.24*S(2*PI*v)**2*fade);
      }
      break;
    case "点炮":
      for(const s of [-1,1]){
        const p=new Path2D();
        p.moveTo(s*12,-12);p.lineTo(s*2.4,-5);p.lineTo(s*3,-5);p.lineTo(-s*6,3);
        stroke(p,color,.65,blast);stroke(p,"#fff4da",.072,power);
      }
      fan(24,14,0,PI,-2,color,blast);
      break;
    case "胡":
      glow(0,-3,13,10,["#ffd6bd","#f3d275","#e8fff9","#ffb183","#bcf5d6","#ffd975"][game],power*.52);
      break;
    case "自摸":
      fan(76,23+4*S(PI*u),0,2*PI,-3,"#ffcc58",power*.93);
      for(let i=0;i<5;i++){
        const v=clip((m-326-i*91)/770);
        halo(0,0,3+13*v,1+4*v,S(v*PI)*fade,i%2?"#fffacd":color);
      }
      for(let i=0;i<12;i++){
        const p=new Path2D();
        p.ellipse(0,0,1.25,3.5,i*PI/6,0,PI*2);
        c.save();c.translate(0,-3);c.rotate(u*.6+i*PI/6);
        c.translate(0,5*power);c.rotate(-i*PI/6);
        stroke(p,"#ffe38a",.06,power*.74);c.restore();
      }
      glow(0,-12,10,10,"#fff8c4",power*.61);
      break;
  }

  // 牌面之外的地域动作层，独立于每张牌的翻转轨迹。
  if(["吃","碰","明杠","暗杠","补杠"].includes(word)){
    c.save();
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(4.55,-1.9);
      switch(game){
        case 0: { // 笔锋由浓到淡，飞白处露出桌毡。
          c.globalCompositeOperation="source-over";
          for(let j=0;j<34;j++){
            const p=new Path2D(),x=(5+S(j*17)*1.3)*build;
            p.moveTo(-.65,.68-.04*j);
            p.bezierCurveTo(1,-3.6+.09*j,x,-2-j*.074,x*1.51,-4+j*.04+.47*S(j+u*3));
            stroke(p,j%8?"#161116":"#d14339",j%8?.16:.07,fade*(.51+.39*C(j*13)));
          }
          break;
        }
        case 1: { // 青花茶盏涟漪与热气
          for(let j=0;j<6;j++){
            const p=new Path2D(),d=1+j*.35;
            p.moveTo(d,1.6);
            p.bezierCurveTo(4+j*.36,-.9,-2,-1.4,2.1+C(u*4+j*.4),-6*build);
            stroke(p,"#ffe8b8",.064,power*.54);
          }
          halo(2.3,1.91,2.24+e*1.2,.46+.22*e,power,"#54caaf");break;
        }
        case 2: { // 冷白锁定框和计分刻度
          for(let j=0;j<12;j++){
            const p=new Path2D(),x=.55+.41*j;
            p.moveTo(x,1.62);p.lineTo(x,1.62-(j%3?.27:.69)*build);
            stroke(p,"#7dd5ff",.105,power)
          }
          const p=new Path2D();p.moveTo(0,-1.8);p.lineTo(.83,-1.8);p.lineTo(.83,1.8);p.lineTo(-.2,1.8);
          stroke(p,"#f6fffd",.08,power);break;
        }
        case 3: { // 庙口莲灯展开
          c.translate(2.59,-.93*build);
          for(let j=0;j<9;j++){
            const p=new Path2D(),h=(2+.67*blast)*build;
            p.moveTo(0,0);p.bezierCurveTo(-.68,-.69,-.45,-h,0,-h*1.2);
            p.bezierCurveTo(.45,-h,.68,-.69,0,0);
            stroke(p,j%3?"#ff7744":"#ffdc84",.084,power);c.rotate(PI*2/9)
          }
          glow(0,0,1.8,1.8,"#ff7623",power);break;
        }
        case 4: { // 双线霓虹管逐段点亮
          for(let j=0;j<3;j++){
            const p=new Path2D(),x=1.8+.42*j;
            p.moveTo(.2,1+j*.4);p.lineTo(x,-1);p.lineTo(x+3*build,-1);
            const col=j===1?"#ee4579":"#78ffcc";
            stroke(p,col,.38,power*.28);stroke(p,col,.08,power);
          }
          break;
        }
        case 5: { // 竹枝被撞弯后复位
          c.globalCompositeOperation="source-over";c.translate(0,2);c.rotate(.23*blast);
          const p=new Path2D();p.moveTo(0,0);p.quadraticCurveTo(5,-1,4,-7*build);
          stroke(p,"#89b55b",.16,power);
          for(let j=0;j<8;j++){
            const q=new Path2D(),x=1+j*.36,y=-.57*j*build,s=j%2?1:-1;
            q.moveTo(x,y);q.quadraticCurveTo(x+s*.5,y-1.44,x+s*2.44,y-1.74);
            q.quadraticCurveTo(x+s*1.25,y-.51,x,y);
            c.globalAlpha=power;c.fillStyle=j%2?"#b5cb64":"#5da36f";c.fill(q)
          }
          break;
        }
      }
      c.restore();
    }
    c.restore();
  }

  // 在暗场和墨浪里给立起的牌面留一道透光口。
  c.globalCompositeOperation="destination-out";
  if(win){
    glow(0,-1.6,9,3.4,"#ffffff",.76*fade);
    glow(0,-3.65,4.5,6.4,"#ffffff",clip((m-990)/240)*fade);
  }else if(dark || sun || word==="点炮"){
    glow(0,-2,dark?7:3.6,4.1,"#ffffff",.87*power);
  }
}
