const han = "一二三四五六七八九",
  hon = "东南西北中發白",
  tn = (t) =>
    t >= 27 ? hon[t - 27] : han[t % 9] + "万筒条"[Math.floor(t / 9)];
function tile(t, i) {
  let n = (t % 9) + 1,
    red = "#af2820",
    green = "#09654e",
    blue = "#173856",
    letter = (v, y, c, size) =>
      `<text x="36" y="${y}" font-family="var(--calligraphy)" font-size="${size}" fill="${c}" text-anchor="middle">${v}</text>`,
    face = "";
  if (t >= 27)
    face =
      t === 33
        ? '<rect x="12" y="17" width="48" height="62" rx="4" fill="none" stroke="#245583" stroke-width="6"/>'
        : letter(tn(t), 71, t === 31 ? red : t === 32 ? green : blue, 63);
  else if (t === 18) face='<path fill="#09654e" d="M8 80Q19 53 16 40Q18 29 40 35Q35 7 51 10L65 21L56 24Q56 57 32 58ZM17 54L8 68L26 58Z"/><path fill="#ab281c" d="M37 11L36 4L45 9L49 3L56 11ZM29 57L34 57L32 72L44 74L24 76Z"/><circle cx="49" cy="18" r="3" fill="white"/><path fill="#f9eed6" d="M16 49Q23 32 43 41Q40 54 16 49"/><path fill="#173856" d="M20 47Q29 39 39 43Q31 51 20 47"/>';
  else if (t < 9)
    face = letter(han[t], 41, blue, 44) + letter("萬", 85, red, 46);
  else {
    let positions = [
      [4],
      [0, 8],
      [0, 4, 8],
      [0, 2, 6, 8],
      [0, 2, 4, 6, 8],
      [0, 2, 3, 5, 6, 8],
      [0, 1, 2, 4, 6, 7, 8],
      [0, 1, 2, 3, 5, 6, 7, 8],
      seq(9),
    ][n - 1];
    positions.forEach((p, k) => {
      let x = 36 + ((p % 3) - 1) * (n <= 6 ? 15 : 21),
        y = 48 + (Math.floor(p / 3) - 1) * (n <= 5 ? 21 : 28),
        c = [green, blue, red][
          (n === 1 ? 0 : n <= 5 ? k : Math.floor(p / 3)) % 3
        ];
      face += `<g transform="translate(${x} ${y}) scale(${n === 1 ? 2.7 : n <= 4 ? 1.37 : 1})" fill="${c}">${t < 18 ? '<circle r="10"/><circle r="6" fill="none" stroke="#f8e9ba" stroke-width="1.6"/><circle r="2" fill="#fceac9"/>' : '<path d="M-6 -11H6V-7H4V-2H6V2H4V7H6V11H-6V7H-4V2H-6V-2H-4V-7H-6Z"/><path stroke="white" d="M-2 -9V9"/>'}</g>`;
    });
  }
  return `<span class="tile ${i != null && M.sel === i ? "selected" : ""}" title="${tn(t)}" ${i == null ? "" : `data-index="${i}"`}><i class="depth"></i><svg viewBox="0 0 72 96">${face}</svg></span>`;
}
let M, game = 0;
function runs(hand, t) {
  if (t >= 27) return [];
  return [t - 2, t - 1, t].filter(
    (n) =>
      n >= 0 &&
      Math.floor(n / 9) === Math.floor(t / 9) &&
      Math.floor((n + 2) / 9) === Math.floor(t / 9) &&
      [n, n + 1, n + 2].every((x) => x === t || hand.includes(x)),
  );
}
const seats = ["东 · 我", "南 · 清风", "西 · 明月", "北 · 竹影"],
  sortHand = (a) => a.sort((x, y) => x - y),
  tiles = (a) => a.map((t) => tile(t)).join("");
let autoSort = localStorage.getItem("mj.sort") !== "off";
function handOrder(t) {
  return t < 9 || t >= 27 ? t : t < 18 ? t + 9 : t - 9;
}
function arrange() {
  const hand = M.h[0];
  const order = hand.map((t,i) => ({t, id:M.ids[i]}));
  const selected = M.ids[M.sel];
  order.sort((a,b) => (autoSort && handOrder(a.t)-handOrder(b.t)) || a.id-b.id);
  M.ids = order.map(v=>v.id);
  M.h[0] = order.map(v=>v.t);
  M.sel = M.ids.indexOf(selected);
  M.drawIndex = M.ids.indexOf(M.serial);
}
function removeAt(i,k) {
  if (!i) M.ids.splice(k,1);
  return M.h[i].splice(k,1)[0];
}
let socket
function mah(id=game,round=null) {
  const wall=Array.from({length:136},(_,j)=>j%34).filter(v=>id===5?v<27:id||!v||v>=8)
  if([2,3,4].includes(id))wall.push(34,35,36,37,38,39,40,41)
  const a=new Uint32Array(1)
  for(let j=wall.length;j>1;j--){do crypto.getRandomValues(a);while(a[0]>=4294967296-4294967296%j);let k=a[0]%j;[wall[j-1],wall[k]]=[wall[k],wall[j-1]]}
  setTimeout(()=>dealHand(id,round,wall),50)
}
function dealHand(id,round,w) {
  if(typeof prepareRoom==="function")prepareRoom();
  game=id;
  if(typeof document!=="undefined"){region=id;document.body.dataset.region=id;document.body.style.setProperty("--tint",trips[id][5]);ambience(id)}
  enter("m");
  let san=game===0, n=san?3:4;
  round??={points:Array(n).fill(san?35000:0),dealer:0,honba:0,pot:0};
  const flowers=seq(n).map(()=>[]);
  const dead=san?w.splice(0,14):[];
  const hands=seq(n).map(i=>{
    const a=[];
    while(a.length<(game===3?16:13)){
      const x=w.pop();
      if(x>=34)flowers[i].push(x);else a.push(x);
    }
    return sortHand(a);
  });
  M = {
    round,dead,kans:0,flowers,start:round.points.slice(),one:Array(n).fill(false),calls:false,
    chi: game===2, san,n,
    ready:Array(n).fill(false), north:Array(n).fill(0),
    history:seq(n).map(()=>[]), passed:Array(n).fill(false),
    w,
    h:hands,
    ids: seq(hands[0].length), serial: hands[0].length-1, lack:hands.map(weakSuit),out:[],book:[],results:[],
    open: seq(n).map(() => []),
    river: seq(n).map(() => []),
    sel: -1,
    turn: round.dealer,
  };
  seats.forEach((v,i)=>seats[i]="东南西北"[wind(i)]+" · "+v.slice(4));
  arrange();
  RoundFX.stop(); M.mode = "deal";
  startTable();
}
function restartTable(){
  pop("重新开局","<p>将放弃当前"+(M.san?"东场的点数和本场":"对局")+"，未完成的对局不计入活动。</p>"+btn("继续打牌","modal.close()")+btn("确认重开","mah()","primary"));
}
function mrules() {
  const notes=[
    "东场三局，每家35000点。去二至八万，不吃，无赤牌。保留14张王牌，杠增开指示，万子一九循环。拔北补牌，每北1番，宝牌与北不能单独成役，拔北不抢，补北不计岭上。门清听牌选定弃牌后立直，扣1000点，须余3张及以上。立直后锁摸切，可拔新摸的北。过和振听至下次自摸牌，立直后持续。自弃任何听张均振听。立直和牌开里宝牌。",
    "136张，无鬼无花，不吃，可接炮。四组一对1番，七对4番（四张算两对）。自摸加1番，每杠加1番。每番1点，自摸三家各付，接炮放炮者独付。流局不收杠分。",
    "144张含八花，自动补花，可吃上家。按81番种练习，非花分满8分方可和，每花另加1。三家各付底分8，自摸三家另付番分，接炮由放炮者另付番分。东圈单局，不含竞赛轮换及罚则。"
  ];
  pop(games[game]+" · 本桌规则","<p>"+(notes[game]||guide(game))+"</p>"+(M.san?"<p>至少一役。自摸损，庄收两份双倍，闲收庄双倍、闲单倍。本场荣和加300，自摸每家加100。流局听牌罚符共3000，庄和或听牌连庄，流局或连庄本场加一。东三换庄或负点终局，同分按初始座次，余棒归首位。头跳，无途中流局、包牌与立直后杠。</p>":"")+"<p>可碰、明暗杠、补杠及抢补杠，按座次取首和。点两次或上拖出牌。听张为牌型提示。胜者每番、台或分奖励20本地演示积分。</p>"+(M.chi?"<details><summary>番种目录</summary>"+Scoring.MCR_FAN_CATALOG.map(x=>x.name+" "+x.points).join(" · ")+"</details>":""));
}
function interrupt(){
  M.calls=true;M.one.fill(false);
}
function stake(i){
  M.pendingStake=i;
  M.ready[i]=!M.calls&&!M.history[i].length?2:1;
  M.one[i]=true;
  M.round.points[i]-=1000;M.round.pot+=1000;
  effect("立直",{seat:i});
}
function mayReady(i){return M.w.length>=3&&M.round.points[i]>=1000&&closedHand(i)&&!M.ready[i]}
function mayKong(){return M.w.length&&(!M.san||M.kans<4)}
function extract(i){
  const k=M.ready[i]?(i?M.h[i].length-1:M.drawIndex):M.h[i].indexOf(30);
  if(!M.san || M.h[i][k]!==30 || k<0 || !M.w.length || !M.afterDraw) return;
  removeAt(i,k);
  M.sel=-1;
  M.north[i]++;interrupt();effect("拔北",{seat:i,faces:[30]});
  tip(seats[i]+" · 拔北");
  draw(i,true,"north");
}
function declare(){
  if(!M.san || !M.afterDraw || !mayReady(0) || M.sel<0 || !M.w.length ||
     !waits(M.h[0].filter((_,k)=>k!==M.sel)).length) return;
  stake(0);
  tip("立直 · 之后只能打摸牌");
  drop(0,M.sel);
}
function outs(a) {
  return waits(a).map(t=>tn(t)).join(" ");
}
function showM() {
  let { h, open, turn, sel, river, w, mode } = M,
    hand = h[0],
    my = mode === "play",
    listen = outs(hand.filter((_, i) => i !== sel)),
    cmd = "";
  if (my) {
    if (M.afterDraw && score(0,hand,true).ok) cmd += btn("自摸胡", "endM(0,true)", "primary");
    if (M.afterDraw && !M.ready[0] && mayKong())
      for (let t of new Set(hand))
        if (!missing(0,t)&&count(hand, t) === 4)
          cmd += btn("暗杠 " + tn(t), "kong(0," + t + ")", "mini");
    if (M.afterDraw && !M.ready[0] && mayKong())
      for (const group of open[0]) {
        const t = group[0];
        if (group.length === 3 && group[1] === t && hand.includes(t))
          cmd += btn("补杠 " + tn(t), "extendKong(" + t + ")", "mini");
      }
    if(M.san && M.afterDraw && w.length && (!M.ready[0]||M.newTile===30)){
      if(hand.includes(30)) cmd+=btn("拔北","extract(0)","mini");
      if(listen && mayReady(0)) cmd+=btn("立直","declare()","primary");
    }
    cmd += btn("出牌", "pick(M.sel)", "primary");
  }
  if (mode === "ask")
    cmd =
      M.options
        .map((t) =>
          btn(
            t.startsWith("吃")
              ? "吃 " + tn(+t.slice(1)) + "–" + tn(+t.slice(1) + 2)
              : t,
            `respond('${t}')`,
            "primary",
          ),
        )
        .join("") + btn("过", "passM()", "mini");
  let detail="";
  if(listen && M.chi){
    const a=hand.filter((_,k)=>k!==sel);
    detail="接炮 "+waits(a).map(t=>tn(t)+score(0,[...a,t],false).qualifying).join(" ")+" · 不含花，8分起";
  }
  if(my && M.ready[0]) detail="立直 · 仅打摸牌";
  if(my && M.chi && M.afterDraw){
    const res=score(0,hand,true);
    if(res.total>=0) detail="自摸 "+res.qualifying+"分"+(res.ok?"":" · 未满8分");
  }
  if(M.rob&&mode==="ask")detail="抢补杠 · "+tn(M.rob.t);
  if(M.san && M.latest && M.last[0] && mode!=="end" && hand.length%3===1){
    const t=M.last[1], res=score(0,[...hand,t],false);
    if(res.total===0) detail=tn(t)+" · 无役";
    else if(res.ok && !canTake(0,t)) detail=tn(t)+" · 振听";
  }
  if(game===4&&my&&M.afterDraw){
    const r=score(0,hand,true);
    if(r.total>=0&&!r.ok)detail=r.total+"番 · 未满3番";
  }
  if(mode==="lack"){cmd=[0,1,2].map(s=>btn("缺"+"万筒条"[s],"decide("+s+")","primary")).join("");detail="定缺"}
  renderTable(cmd, listen,detail);
  clearTimeout(autoId);
  if (M.auto && (my || mode === "ask"))
    autoId = setTimeout(() => {
      if (my) {
        if (M.afterDraw && score(0,hand,true).ok) endM(0, true);
        else if(M.san && !M.ready[0] && M.afterDraw && w.length && hand.includes(30)) extract(0);
        else {
          const k=recommend();
          if(M.san&&M.afterDraw&&mayReady(0)&&waits(hand.filter((_,n)=>k!==n)).length){M.sel=k;declare()}
          else drop(0,k);
        }
      } else if (M.options.includes("胡")) respond("胡");
      else passM();
    }, 780);
}
function draw(i, back = false,source="wall") {
  let m = M,
    a = m.h[i];
  if (!m.w.length) return endM(-1);
  if(!i && !back && source==="wall" && typeof offerDraw==="function" && offerDraw(()=>draw(0,false,"manual")))return;
  if(source==="manual")source="wall";
  if(game===5&&back)transfer(i,m.move[0]==="明杠"?m.last[0]:null,m.move[0]==="补杠"?1:2,m.move[0]);
  m.afterDraw=true;
  if(!m.ready[i]) m.passed[i]=false;
  if(back&&source!=="north"){interrupt();m.kans++;source="kong-replacement"}
  let x;
  do{
    if(!m.w.length)return endM(-1);
    x=back?m.w.shift():m.w.pop();
    if(x>=34){m.flowers[i].push(x);back=true;source="flower-replacement";tip(seats[i]+" · 补花 "+"春夏秋冬梅兰菊竹"[x-34])}
  }while(x>=34);
  if(back&&m.san){
    const slot=10+(m.kans+m.north.reduce((s,v)=>s+v,0)-1)%4;
    [x,m.dead[slot]]=[m.dead[slot],x];
  }
  m.source=source;
  a.push(x);
  m.newTile = a.at(-1);
  if (!i) {
    m.ids.push(++m.serial);
    arrange();
    if(m.ready[0]) m.sel=m.drawIndex;
  }
  if(!i)RoundFX.draw(m,x);
  m.drawn = i === 0;
  m.turn = i;
  m.mode = i ? "bot" : "play";
  m.info = seats[i] + " 摸牌";
  m.fetch = i;
  showM();
  if (i)
    timer = setTimeout(() => {
      if (score(i,a,true).ok) return endM(i, true);
      if(m.ready[i])return m.newTile===30&&m.w.length?extract(i):drop(i,a.length-1);
      if(m.san && m.w.length && a.includes(30)&&!a.every(x=>x>=27||x%9===0||x%9===8)) return extract(i);
      let t = a.find((t) => !missing(i,t)&&count(a, t) === 4);
      if (t != null && mayKong() && !(m.san&&m.ready.some(Boolean))) return kong(i, t);
      const add=m.open[i].find(g=>g.length===3&&g[0]===g[1]&&a.includes(g[0]));
      if(add&&mayKong()&&!(m.san&&m.ready.some(Boolean)))return extendKong(add[0],i);
      let k=choose(i);
      if(m.san && mayReady(i) && waits(a.filter((_,j)=>j!==k),i).length){
        stake(i);
        tip(seats[i]+" · 立直");
      }
      drop(i,k);
    }, 490+Math.random()*390);
}
function extendKong(t,i=0){
  const group=M.open[i].find(g=>g.length===3&&g.every(v=>v===t));
  if(!mayKong()||!group||!M.h[i].includes(t)||!M.afterDraw)return;
  M.sel=-1;M.rob={group,i,t};M.last=[i,t];M.latest=false;M.queue=[];
  interrupt();
  for(let d=1;d<M.n;d++){
    const k=(i+d)%M.n;
    if(canTake(k,t))M.queue.push([k,"胡"]);
  }
  M.mode="pending";passM();
}
function kong(i, t) {
  M.move = ["暗杠", t];
  M.sel = -1;
  M.take = i;
  let a = M.h[i];
  if (!i) M.ids = M.ids.filter((_,k) => a[k] !== t);
  M.h[i] = a.filter((v) => v !== t);
  const set = Array(4).fill(t);
  set.closed = true;
  M.open[i].push(set); RoundFX.play(21,[0,0,0,0]);
  draw(i, true);
}
function pick(i) {
  if (M.mode !== "play") return;
  if(M.ready[0] && i!==M.drawIndex) return tip("立直后只能打摸牌");
  if (i < 0) return tip("请先选牌");
  if (M.sel === i) drop(0, i);
  else {
    M.sel = i;
    showM();
  }
}
function drop(i, k, origin) {
  if(M.out.includes(i))throw Error("已胡");
  if(M.h[i].some(t=>missing(i,t))&&!missing(i,M.h[i][k]))return tip("先打缺门 · "+"万筒条"[M.lack[i]]);
  if(!i && M.ready[0] && M.afterDraw && k!==M.drawIndex && M.pendingStake!==0) return tip("立直后只能打摸牌");
  M.afterDraw=false;
  let m = M,
    a = m.h[i],
    t = removeAt(i,k);
  m.origin = origin || { k };
  if (i) sortHand(a);
  if(m.ready[i]&&m.declared?.[i])m.one[i]=false;
  (m.declared??=[])[i]=!!m.ready[i];
  m.history[i].push(t); if(!i&&m.ready[0])RoundFX.play(24,[t]); if(socket?.readyState===1)socket.send(JSON.stringify(["move",i,t]));
  m.river[i].push(t);
  m.last = [i, t];
  m.sel = -1;
  m.latest = m.fresh = true;
  m.drawn = false;
  m.mode = "pending";
  m.info = seats[i] + " 打出 " + tn(t);
  m.queue = [];
  for (let action of ["胡", "杠", "碰"])
    for (let d = 1; d < m.n; d++) {
      let j = (i + d) % m.n,
        h = m.h[j];
      if(m.out.includes(j)||missing(j,t))continue;
      if(action!=="胡" && (m.ready[j]||!m.w.length))continue;
      if(j&&action!=="胡"&&count(h,t)>=2&&waits(h,j).some(x=>score(j,[...h,x],true).ok))continue;
      if(j&&action!=="胡"&&m.san&&!(t>=31||t===27||t===27+wind(j)||m.open[j].length||m.h[j].filter(x=>count(h,x)>1).length>=8))continue;
      if (
        action === "胡"
          ? canTake(j,t)
          : action === "杠"
            ? count(h, t) === 3 && mayKong()
            : count(h, t) >= 2
      )
        m.queue.push([j, action]);
    }
  if ([2,3,4].includes(game) && m.w.length) {
    const j = (i + 1) % m.n;
    for (const n of runs(m.h[j], t)) {
      const needed=[n,n+1,n+2].filter(x=>x!==t);
      if(j && (needed.some(x=>count(m.h[j],x)>1 || runs(m.h[j],x).length) ||
         waits(m.h[j],j).some(x=>score(j,[...m.h[j],x],true).ok))) continue;
      m.queue.push([j, "吃" + n]);
    }
  }
  showM();
  timer = setTimeout(passM, 360);
}
function passM() {
  let m = M;
  if(m.san && m.mode==="ask" && m.options.includes("胡")) m.passed[0]=true;
  if(m.queue[0]?.[1]!=="胡")delete m.pendingStake;
  if(!m.queue.length&&m.rob){
    const {group,i,t}=m.rob;delete m.rob;
    group.push(removeAt(i,m.h[i].indexOf(t)));m.sel=-1;m.take=i;m.move=["补杠",t];
    return draw(i,true);
  }
  if (!m.queue.length) return draw(nextSeat(m.last[0]));
  let [j, a] = m.queue.shift();
  if (j) return respond(a, j);
  m.options = [a];
  while (m.queue.length && !m.queue[0][0]) m.options.push(m.queue.shift()[1]);
  m.mode = "ask";
  showM();
}
function respond(action, j = 0) {
  let m = M,
    [i, t] = m.last,
    a = m.h[j];
  if(!j && m.san && action!=="胡" && m.options.includes("胡")) m.passed[0]=true;
  const run = action.startsWith("吃") ? Number(action.slice(1)) : null;
  if (run !== null) {
    if (![2,3,4].includes(game) || j !== (i + 1) % m.n || !runs(a, t).includes(run)) return;
    action = "吃";
  }
  m.latest = false;
  if(m.rob)removeAt(i,m.h[i].indexOf(t));else m.river[i].pop();
  if (action === "胡") {
    if(m.pendingStake===i){
      m.round.points[i]+=1000;m.round.pot-=1000;
      m.ready[i]=m.one[i]=false;delete m.pendingStake;
    }
    a.push(t);if(!j)m.ids.push(++m.serial);
    return endM(j, false);
  }
  interrupt();
  m.move = [action === "杠" ? "明杠" : action, t];
  m.take = j;
  let n = action === "杠" ? 4 : 3;
  const group = run === null ? Array(n).fill(t) : [run, run + 1, run + 2];
  const needed = group.slice();
  needed.splice(needed.indexOf(t), 1);
  for (const v of needed) removeAt(j,a.indexOf(v));
  m.open[j].push(group); RoundFX.meld(m,j,group);
  m.turn = j;
  m.info = seats[j] + " " + action + " " + tn(t);
  if (n === 4) return draw(j, true);
  m.mode = j ? "bot" : "play";
  showM();
  if (j) timer = setTimeout(() => drop(j,choose(j)), 700);
}
function endM(j, self) {
  let m = M;
  if (m.mode === "end") return;
  clearTimeout(timer);clearTimeout(autoId);
  if(game===5&&j>=0&&!blood(j,self,score(j,m.h[j],self)))return;
  RoundFX.stop(); m.mode = "end";
  m.sel = -1;
  m.info = "本局结束";
  const res=game===5&&j>=0?m.results.at(-1).r:j<0?{total:0,rows:[]}:score(j,m.h[j],self);
  return finaleMJ(m,j,self,res,()=>completeMJ(m,j,self,res))
}
function completeMJ(m,j,self,res){
  const {total:f,rows}=res;
  if(game===5){
    settle(-1,false,res);
    Object.assign(m.summary,{j,self,res});
  }else settle(j,self,res);
  const unit=game===3?"台":M.chi?"分":"番";
  if(M.chi&&m.flowers[j]?.length){
    const n=m.flowers[j].length;
    rows.splice(0,rows.length,...rows.filter(([name])=>name!=="花牌"),["花牌 · "+m.flowers[j].map(t=>"春夏秋冬梅兰菊竹"[t-34]).join(""),n]);
  }
  const v=game===5?20*(m.results.find(x=>!x.i)?.r.total||0):j===0?20*f:0;
  const before = level(0).split(" ")[0];
  const won=game===5?m.out.includes(0):j===0;
  const completed = finish("m", v, won ? "麻将胡牌" : "麻将完局",won);
  showM();
  pop(
    game===5?"血战 · "+m.out.length+" 家胡牌":j < 0
      ? "流局"
      : seats[j] +
          (self ? " · 自摸" : " · 胡牌 · " + seats[m.last[0]] + " 点炮"),
    `<div class="settle ${won ? "victor" : "quiet"}"><small>${emblem(game)}${trips[game][1]} · ${games[game]} ${res.base?(res.fu?res.fu+"符":"役满"):""}</small>
 ${ceremony(j,res)}${summaryPanel()}
 <section class="breakdown">${game===5?'<div class="result">'+tiles(m.h[m.out.at(-1)??0])+'</div>'+bloodPanel():j < 0 ? '<div class="sample">' + tiles([27, 28, 29, 30]) + "</div>牌墙已空" : '<div class="result">' + tiles(m.h[j].concat(m.open[j].flat())) + "</div>" + rows.map(([n, x], i) => `<div class="row fan" style="animation-delay:${i * 0.035}s">${n}<b>+${x} ${unit}</b></div>`).join("")}
 <div class="row"><span>演示积分<small>${game===5?"我的 "+v/20+" 番":"共 "+f+" "+unit} · 每${unit} 20 积分</small></span><strong id="total">+0</strong></div></section></div>` +
      btn(m.next?"下一局":m.san?"新东场":"再来一局", "mah(game,M.next)", "primary") +
      btn("返回大厅", "home()"),
  );
  const promoted = before !== level(0).split(" ")[0];
  victory(
    j,
    self,
    j < 0
      ? ""
      : seats[j] + (self ? " · 自摸" : " · " + seats[m.last[0]] + " 点炮"),
    () => {
      roll(v, 60);
      let delay = j < 0 ? 800 : 830;
      if (promoted) {
        effect("晋级", null, delay);
        delay += 1500;
      }
      if (completed) effect("任务完成", null, delay);
    },
  );
}
function summaryPanel(){
  const {rank,ten,j,res,delta}=M.summary;
  const r=M.round;
  return '<section class="ledger">'+(M.san?("东"+han[r.dealer]+"局 · "+r.honba+"本场 · "+(M.next?(M.next.dealer===r.dealer?"连庄":"换庄"):"终局顺位")+" · 供托 "+r.pot):"本局收支")+
    rank.map((i,k)=>'<div><span>'+(k+1)+'　'+seats[i]+(ten.includes(i)?" 听":"")+'</span><b class="'+(delta[i]<0?"loss":"")+'">'+(delta[i]>0?"+":"")+delta[i]+'</b><strong>'+r.points[i]+'</strong></div>').join("")+
    (M.san?"表指示 "+indicators().map(tn).join(" ")+(res.under?.length?"　里指示 "+res.under.map(tn).join(" "):""):"")+
    '<details><summary>复盘 · 各家出牌顺序</summary>'+seq(M.n).map(i=>'<p>'+seats[i]+"　"+M.history[i].map(tn).join(" ")+"</p>").join("")+
    (res.exclusions||[]).map(x=>x.name+" 已排除").join(" · ")+"</details></section>";
}
function choose(i){
  const forced=M.h[i].findIndex(t=>missing(i,t));
  if(forced>=0)return forced;
  const strength=i?difficultyMJ:4;
  if(Math.random()<[.56,.28,.11,.035,0][strength])return Math.floor(Math.random()*M.h[i].length);
  if(game===3)return longChoice(i);
  const a=M.h[i], threats=seq(M.n).filter(j=>j!==i&&(M.ready[j]||M.open[j].length>=3));
  let best=Infinity,choice=0;
  const seen=M.open.flat(2).concat(M.river.flat(),a);
  for(const t of new Set(a)){
    const k=a.indexOf(t),b=a.filter((_,n)=>n!==k);
    const dist=Scoring.distance(asHand(i,b));
    const risk=threats.reduce((v,j)=>{
      const river=M.history[j];
      if(M.san&&river.includes(t))return v;
      if(t>=27)return v+Math.max(0,3-count(seen,t))*3;
      const suji=river.some(x=>Math.floor(x/9)===Math.floor(t/9)&&Math.abs(x-t)===3);
      return v+(suji?4:10)-Math.abs(4-t%9);
    },0);
    const shape=b.reduce((v,x)=>v+(x===t?4:t<27&&Math.floor(t/9)===Math.floor(x/9)?[0,2,1][Math.abs(t-x)]||0:0),0);
    let value=0;
    if(dist===0){
      const targets=waits(b,i);
      for(const x of targets){
        const live=Math.max(0,4-count(seen,x));
        const r=score(i,[...b,x],false);
        value+=live*(r.ok?1.6:M.san&&closedHand(i)?1:.15);
      }
      if(M.chi&&!targets.some(x=>score(i,[...b,x],true).ok))value-=9;
    }
    const honor=t>=31||t===27||t===27+wind(i);
    const cost=dist*16+risk*(dist>1?2.4:1)*[0,.25,.55,.82,1][strength]+shape+(honor&&count(a,t)>=2?4:0)-Math.min(10,value)+Math.random()*[13,8,4,2,.15][strength];
    if(cost<best){best=cost;choice=k}
  }
  return choice;
}
function recommend() {
  if(game===5)return choose(0);
  if(M.ready[0]) return M.drawIndex;
  let h = M.h[0],
    best = -1,
    max = 0;
  h.forEach((t, i) => {
    let s = outs(h.filter((_, k) => k !== i));
    if (s && s.split(" ").length > max) {
      best = i;
      max = s.split(" ").length;
    }
  });
  return best < 0 ? choose(0) : best;
}
function hint() {
  if (M.mode !== "play") return tip("轮到自己出牌时可提示");
  if (M.afterDraw && score(0,M.h[0],true).ok) return tip("可以自摸胡牌");
  M.sel = recommend();
  showM();
  tip("建议打出 " + tn(M.h[0][M.sel]));
}
function talk() {
  let box = $(".talk");
  if (box) return box.remove();
  app.insertAdjacentHTML(
    "beforeend",
    '<div class="talk">' +
      ["👏 好牌", "🍵 请喝茶", "承让了", "快点呀"]
        .map((t, i) => btn(t, "say(" + i + ",this.textContent)"))
        .join("") +
      "</div>",
  );
}
function say(i, t) {
  $(".talk").remove();
  let m = M;
  tip("我　" + t);
  setTimeout(() => {
    if (page === "m" && M === m)
      tip(
        "清风　" +
          ["多谢夸奖！", "好茶，回敬一杯", "再切磋一局！", "马上就好"][i],
      );
  }, 1100);
}

function longChoice(i){
 const a=M.h[i],seen=a.concat(M.river.flat(),M.open.flat(2));
 let best=Infinity,k=0;
 for(const t of new Set(a)){
   const b=a.slice();b.splice(a.indexOf(t),1);
   const live=waits(b,i).reduce((n,x)=>n+4-count(seen,x),0);
   let cost=-100*live+Math.random();
   for(const x of b)if(x===t)cost+=6;else if(t<27&&suit(t)===suit(x))cost+=([0,3,1][Math.abs(x-t)]||0);
   if(cost<best){best=cost;k=a.indexOf(t)}
 }
 return k;
}
function bloodPanel(){
 return M.results.map(({i,self,r,from},k)=>'<p>'+han[k]+'胡　'+seats[i]+(self?' 自摸':' ← '+seats[from])+'　'+r.total+'番<br>'+r.rows.map(([n,v])=>n+' +'+v).join(' · ')+'</p>').join('')+
 (!M.w.length?'牌墙已空':'三家已胡')+'<hr>'+M.book.map(({i,payers,value,label})=>'<div>'+seats[i][0]+' · '+label+'　收 '+payers.map(j=>seats[j][0]).join('、')+' 各 '+value+' 点</div>').join('');
}

function ceremony(j,r){
 const info=(c,t)=>'<div class="ceremony '+c+'">'+t+'</div>';
 if(game===5)return info('order',M.results.map(({i},k)=>'<b>'+han[k]+'胡 · '+seats[i][0]+'</b>').join('')||'牌墙已空');
 if(j<0)return '';
 if(!game)return info('winds',[0,1,2].map(i=>'<i class="'+(i===M.round.dealer?'lit':'')+'">东'+han[i]+'</i>').join('')+'　'+(M.next?'续局':'终场'));
 if(game===1)return info('tea','西 关　·　'+(M.open[j].length?'开门':'门清')+'　／　'+M.open[j].filter(g=>g.length===4).length+' 杠');
 if(game===2)return info('stand',M.summary.rank.slice(0,3).map((i,k)=>'<i>'+['壹','贰','叁'][k]+'　'+seats[i].slice(4)+'</i>').join(''));
 if(game===3)return info('garden',seq(8).map(i=>'<i class="'+(M.flowers[j].includes(i+34)?'lit':'')+'">'+'春夏秋冬梅兰菊竹'[i]+'</i>').join(''));
 return info('fanScale','三番起胡　'+seq(3).map(()=>'<i></i>').join('')+'　'+r.total+' 番');
}