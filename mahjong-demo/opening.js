function opening() {
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML = '<canvas></canvas><div class="title">云间雀舍<small>中国麻将</small></div>' +
    btn("跳过　›", "closeIntro()", "skip");
  document.body.append(layer);
  app.inert = $("header").inert = true;
  const canvas = layer.querySelector("canvas"), title = layer.querySelector(".title");
  const g = canvas.getContext("2d", {alpha:false});
  const shots = film.map(src => Object.assign(new Image(), {src}));
  const ease = v => (v=Math.max(0,Math.min(1,v)), v*v*(3-2*v));
  const seed = i => Math.abs(Math.sin(i*871.635)*9567)%1;
  let frame, start;
  window.closeIntro = () => {
    cancelAnimationFrame(frame);
    layer.remove();
    app.inert = $("header").inert = false;
  };

  // 原片中的伞、人和伞柄共用一个遮罩。保留手臂和腰之间的空隙。
  let subject;
  let lane;
  function isolate() {
    lane=document.createElement("canvas");
    lane.width=1672;lane.height=941;
    const background=lane.getContext("2d");
    background.filter="blur(1.65px)";
    background.drawImage(shots[3],-5,-5,1682,951);
    subject=document.createElement("canvas");
    subject.width=540; subject.height=861;
    const c=subject.getContext("2d");
    c.drawImage(shots[1],-730,-80);
    c.globalCompositeOperation="destination-in";
    c.filter="blur(1px)";
    c.fill(new Path2D(`
      M46 153 Q59 112 143 74 L184 61 232 51 281 45 284 41 288 45 334 45 376 48 418 55 456 67 483 81 500 98 510 117 508 139 494 161 465 182 424 201 382 213 341 222 293 228
      L296 296 Q315 299 321 354 L318 361 319 410 Q330 456 305 466 Q292 469 281 439 L279 414 276 453 Q307 543 305 599 L308 615 Q276 767 269 824 L275 861 H102 Q111 806 135 725 Q139 675 125 628 Q119 578 131 526 L111 588 Q114 604 106 624 L105 644 115 655 113 663 102 661 101 667 83 655 78 627 89 599 Q103 533 104 491 L115 439 116 388 110 358 Q109 308 126 304 L180 281 186 247 Q161 241 155 222 L118 213 87 203 65 192 48 172 Z
      M254 229 L287 229 291 295 245 281 238 254 248 231 Z
      M151 409 Q153 468 143 492 Q160 468 151 409 Z
    `),"evenodd");
  }
  function follow(x,y,W,H,t,beat){
    g.drawImage(lane,x,y,W,H);
    g.save();
    g.translate(x+W*.565,y+H*.46);
    g.scale(W/1672,H/941);
    // 相机缓慢跟进，人物稍快。肩线轻摆，每半个周期一次重心起伏。
    g.translate(6*Math.sin(beat),-2.2*Math.cos(2*beat)-t*4);
    g.rotate(.012*Math.sin(beat-.6));
    const size=1.06-t*.027;
    g.scale(size,size);
    g.drawImage(subject,-215,-353);
    g.restore();
  }
  function weather(t,w,h,canal) {
    g.lineWidth = Math.max(.7,h/1050);
    g.strokeStyle = "#e1f4ff40";
    g.beginPath();
    for(let i=1;i<w*h/3200;i++){
      const z=seed(i), y=h*((seed(i+107)+t*(.57+z*.72))%1);
      const x=w*((seed(i+11)+2-t*.041)%1);
      g.moveTo(x,y);
      g.lineTo(x-h*.001,y+h*(.004+z*.013));
    }
    g.stroke();
    if(!canal) return;
    for(let i=1;i<=32;i++){
      const u=(t*.96+seed(i))%1, r=h*(.004+u*.035);
      g.strokeStyle='rgba(216,237,255,'+(.48*(1-u))+')';
      g.beginPath();
      g.ellipse(w*seed(i+31),h*(.78+.22*seed(i+56)),r,r*.13,0,0,2*Math.PI);
      g.stroke();
    }
  }

  function draw(now) {
    start ??= now;
    const t=(now-start)/1000;
    if(t>=9.2) return closeIntro();
    const scale=Math.min(devicePixelRatio,1920/innerWidth,1600/innerHeight);
    const w=Math.round(innerWidth*scale), h=Math.round(innerHeight*scale);
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
    const index=t<2.35?0:t<6.05?1:2;
    const img=shots[index], portrait=w<=h;
    const beat=(t-2.35)*3.65;
    const zoom=[1.02+t*.025,1.03+(t-2.35)*.016,1.005+(t-6.05)*.012][index];
    const k=zoom*Math.max(w/img.width,h/img.height), W=k*img.width,H=k*img.height;
    const focus=[.49,portrait ? .58 : .565,.486][index];
    const x=(w-W)*focus+(index===1?Math.sin(beat)*H*.005:0);
    const y=(h-H)*[.63,.18,.83][index];
    if(index===1) follow(x,y,W,H,t-2.35,beat);
    else g.drawImage(img,x,y,W,H);
    if(index===0){
      g.save();
      g.translate(x,y);
      g.strokeStyle="#e5f6ffa8";
      for(const [a,b] of [[.426,.224],[.276,.2],[.2,.165]]){
        const u=(t*.84+a*13)%1;
        const dy=u*u*.75;
        g.globalAlpha=1-ease((dy-.45)/.15);
        g.beginPath();g.moveTo(a*W,(b+dy)*H);g.lineTo(a*W,(b+dy+.004+.018*u)*H);g.stroke();
      }
      g.restore();
    }
    if(index!==2)weather(t,w,h,index===0);
    // 在暗场换景，避免伞骨和窗棂同时叠在人身上。
    const distance=Math.min(Math.abs(t-2.35),Math.abs(t-6.05));
    g.globalAlpha=1-ease(distance/.4);
    g.fillStyle="#0b171b";g.fillRect(0,0,w,h);g.globalAlpha=1;
    title.style.opacity=ease((t-6.32)/.85);
    layer.style.opacity=1-ease((t-8.25)/.95);
    layer.dataset.time=Math.round(t*1000);
    layer.dataset.shot=["canal","alley","table"][index];
    frame=requestAnimationFrame(draw);
  }
  Promise.all(shots.map(i=>i.decode())).then(()=>{
    if(!layer.isConnected) return;
    isolate();
    if(layer.isConnected) frame=requestAnimationFrame(draw);
  }).catch(closeIntro);
}
