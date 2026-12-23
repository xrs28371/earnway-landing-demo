let epoch = 0,
  fx = [],
  prize;
const lives = {
  选中: 360,
  落地: 270,
  吃子: 740,
  将军: 1060,
  应将: 690,
  将死: 1460,
  困毙: 1270,
  悔棋: 620,
  非法: 340,
  残局通关: 870,
  限时: 940,
  结算: 1250,
  晋级: 1430,
  签到: 910,
  任务完成: 840,
};
const deferred = new Set();
function later(fn, ms) {
  const id = setTimeout(() => {
    deferred.delete(id);
    fn();
  }, ms);
  deferred.add(id);
  return id;
}
function pruneEffects(now) {
  fx = fx.filter(a => {
    a.u = Math.max(0, (now - a.time) / a.life);
    if (a.u >= 1) a.el?.remove();
    return a.u < 1;
  });
}
function clearEffects() {
  for (const id of deferred) clearTimeout(id);
  deferred.clear();
  epoch++;
  fx = [];
  prize = null;
  stopSound();
  document.querySelectorAll(".spectacle").forEach((el) => el.remove());
}
function effect(word, j, delay = 0, caption = "") {
  const version = epoch,
    owner = modal.open ? modal.querySelector("h2") : null;
  if (j==null && ["将军","将死","困毙"].includes(word))
    j = C.b.indexOf(C.s === 1 ? "K" : "k");
  const ply=C?.hist.length;
  if (delay)
    return later(() => {
      if (epoch === version && (word!=="将军"&&word!=="应将"||C.hist.length===ply) && (!owner || (owner.isConnected && modal.open)))
        effect(word, j, 0, caption);
    }, delay);
  const life = lives[word],
    outcome =
      C?.end?.startsWith("红") && !C.end.includes("未过关")
        ? "胜"
        : C?.end === "和棋"
          ? "和"
          : "负";
  const fromCell=word==="吃子"?C.hist.at(-1).move[0]:null,
    cannon=word==="吃子"&&C.b[j].toLowerCase()==="c",
    event={word,j,caption,life,time:performance.now(),outcome,cannon,fromCell};
  pruneEffects(event.time);
  if (fx.length >= 12) fx.shift().el?.remove();
  fx.push(event);
  sound(word === "结算" ? outcome : word, j, cannon?"炮":outcome);
  if (["选中", "落地", "非法", "结算"].includes(word)) return;
  const el = document.createElement("div");
  event.el = el;
  el.className = "spectacle";
  el.dataset.action = word;
  el.popover = "manual";
  el.textContent = word === "吃子" ? "吃" : word;
  if (caption && word !== "吃子") {
    let sub = document.createElement("small");
    sub.textContent = caption;
    el.append(sub);
  }
  (modal.open ? modal : document.body).append(el);
  el.showPopover?.();
  if(["吃子","将军","将死","应将","困毙","悔棋"].includes(word)){
    el.classList.add("brush");
    el.style.setProperty("--stroke",strokeMask());
    el.replaceChildren();
    for(const v of word==="吃子"?"吃":word){
      const b=document.createElement("b");
      b.textContent=v;
      el.append(b);
    }
    if(caption){
      const tag=document.createElement("small");
      tag.textContent=word==="吃子"?(cannon?"炮击":"破阵")+" · "+glyph(caption):caption;
      el.append(tag);
    }

    el.style.opacity=0;
    return;
  }
  const from =
    {
      签到: "rotate(40deg)",
      晋级: "translateY(70%)",
    }[word] || "scale(.64)";
  el.animate(
    [
      { transform: quietView.matches ? "none" : from, opacity: 0 },
      { transform: "none", opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.68 },
      { opacity: 0 },
    ],
    { duration: life, fill: "both" },
  ).onfinish = () => el.remove();
}
function award(ok, delay) {
  const root = $(".trophy"),
    cv = document.createElement("canvas");
  root.append(cv);
  const s = { rot: 0, tilt: 0, z: 1 };
  prize = {
    s,
    root,
    pen: cv.getContext("2d"),
    id: ok ? 11 : 4,
    time: performance.now() + delay,
  };
  orbit(root, root, s, () => {}, null, 0, delay);
}

// 与棋盘共用动画时钟，慢帧也在相同进度显示题字。
function lettering(a,stage){
  const {el,word:k,u,life}=a;
  if(!el || !el.matches(".brush"))return;
  if(u>=1){el.remove();return;}
  const t=u*life,slow=quietView.matches;
  const spot=a.j!=null?cam.project(xyz(a.j,.35)):null;
  const high=spot&&spot[1]-scrollY>stage.y+.52*stage.height;
  const left=k==="吃子"&&spot[0]>stage.x+stage.width*.5;
  el.style.left=stage.x+stage.width*(k==="吃子"?(left?.31:.69):.5)+"px";
  el.style.top=stage.y+stage.height*(k==="悔棋"?.23:high?.29:.696)+"px";
  if (["将军","应将","吃子"].includes(k)) {
    el.style.left=stage.x+stage.width*.65+"px";
    el.style.top=stage.y+(stage.width<600?18:24)+"px";
  }
  el.style.opacity=ease(t/68)*(1-ease((u-.69)/.31));
  [...el.children].forEach((node,i)=>{
    const tag=node.tagName==="SMALL", gap=tag?135:k==="将军"?i*195:k==="困毙"?i*100:i*73;
    const compact=["将军","应将","吃子"].includes(k);
    const v=1-ease((t-gap)/(k==="困毙"?683:k==="将死"?480:160));
    node.style.opacity=1-v;
    node.style.transform=slow||compact?"none":tag?"translateY("+v*80+"%)":
      k==="吃子"?"rotate("+(-9-29*v)+"deg) scale("+(1+v*1.7)+")":
      k==="应将"?"translateX("+((i?1:-1)*v*95)+"%)":
      k==="悔棋"?"translateX("+v*135+"%)":
      k==="将死"?"translateY("+(-v*167)+"%)":
      k==="困毙"?"scaleX("+(1-v)+")":"scale("+(1+2.4*v)+") rotate("+((i?1:-1)*v*18)+"deg)";
  });
}
let inkStroke;
function strokeMask(){
  if(inkStroke)return inkStroke;
  const cv=document.createElement("canvas"),p=cv.getContext("2d");
  cv.width=480;cv.height=196;
  for(let i=0;i<420;i++){
    let y=10+i*.42,v=abs(y-100)/90,
      x=22+34*v+26*sin(i*.17)+13*sin(i*4),
      end=460-72*v-27*sin(i*.111)-17*cos(i*2.31);
    p.globalAlpha=.44+.48*sin(i*1.7)**2;
    p.lineWidth=.4+3*(1-v*v);
    p.beginPath();p.moveTo(x,y+7);
    p.quadraticCurveTo(214,y-14,end,y+6*sin(i*.023));
    p.stroke();
  }
  return inkStroke="url("+cv.toDataURL()+")";
}
