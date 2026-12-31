const seq = (n) => Array.from({ length: n }, (_, i) => i),
  count = (a, t) => a.filter((x) => x === t).length;
function win(a,pairs=true) {
  if (a.length % 3 !== 2) return 0;
  let c = seq(34).map((t) => count(a, t));
  if (pairs && a.length === 14 && c.every((n) => !(n % 2))) return 4;
  function meld() {
    let i = c.findIndex(Boolean);
    if (i < 0) return true;
    if (c[i] >= 3) {
      c[i] -= 3;
      let ok = meld();
      c[i] += 3;
      if (ok) return true;
    }
    if (i < 27 && i % 9 < 7 && c[i + 1] && c[i + 2]) {
      for (let j = i; j < i + 3; j++) c[j]--;
      let ok = meld();
      for (let j = i; j < i + 3; j++) c[j]++;
      return ok;
    }
    return false;
  }
  for (let i = 0; i < 34; i++)
    if (c[i] >= 2) {
      c[i] -= 2;
      let ok = meld();
      c[i] += 2;
      if (ok) return 1;
    }
  return 0;
}
function wall() {
  let a = seq(136).map((i) => i % 34);
  for (let i = 135; i; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function discard(a) {
  let score = (t) =>
    5 * count(a, t) +
    a.reduce(
      (s, x) =>
        s +
        (t < 27 && Math.floor(t / 9) === Math.floor(x / 9)
          ? [0, 2, 1][Math.abs(t - x)] || 0
          : 0),
      0,
    ) +
    Math.random();
  return a.map((t, i) => [score(t), i]).sort((a, b) => a[0] - b[0])[0][1];
}

const games = ["日式三麻","广东推倒胡","国标麻将","台湾麻将","香港麻将","四川麻将"];
const allowedFace = t => game===5?t<27:!M.san || t === 0 || t >= 8;
const closedHand = i => M.open[i].every(g => g.closed);
const jp=t=>t<27?"mps"[Math.floor(t/9)]+(t%9+1):"z"+"1234765"[t-27];
const cn=t=>t<27?t%9+1+"mps"[Math.floor(t/9)]:"ESWNCFP"[t-27];
const wind=i=>(i+M.n-M.round.dealer)%M.n;
function asHand(i,a){
  return Scoring.Hand.fromString(a.map(jp).join("")+M.open[i].map(g=>{
    const s=jp(g[0]);
    return ","+s[0]+g.map(t=>jp(t)[1]).join("")+(g.closed?"":g[0]===g[1]?"+":"-");
  }).join(""));
}
// 组合龙九张之外只剩一副面子和将，面子已经副露或暗杠时单独拆解。
const knitPatterns=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
  .map(order=>order.flatMap((s,i)=>[0,3,6].map(v=>9*s+i+v)));
function knittedPair(hand){
  if(hand.length!==11)return -1;
  for(const pattern of knitPatterns){
    if(!pattern.every(t=>hand.includes(t)))continue;
    const a=hand.slice();
    for(const t of pattern)a.splice(a.indexOf(t),1);
    if(a[0]===a[1])return a[0];
  }
  return -1;
}
function knittedScore(i,hand,source,lastCopy){
  const pair=knittedPair(hand);
  if(pair<0||M.open[i].length!==1)return null;
  const g=M.open[i][0],x=g[0],seqSet=x!==g[1],t=hand.at(-1);
  const rows=[["组合龙",12]],add=(name,v)=>rows.push([name,v]);
  if(seqSet&&pair<27)add("平和",2);
  if(!seqSet){
    if(x>=31)add("箭刻",2);
    if(x===27)add("圈风刻",2);
    if(x===27+i)add("门风刻",2);
    if(x<27?(x%9===0||x%9===8):x<31&&x!==27&&x!==27+i)add("幺九刻",1);
    if(g.length===4)add(g.closed?"暗杠":"明杠",g.closed?2:1);
    if(x>=27&&pair>=27&&(x>=31)!==(pair>=31))add("五门齐",6);
    if(x<27&&pair<27)add("无字",1);
  }
  const all=hand.concat(g);
  for(const v of new Set(all))if(count(all,v)===4&&!(g.length===4&&x===v))add("四归一",2);
  if(t===pair&&waits(hand.slice(0,-1),i).length===1)add("单调将",1);
  const self=!["discard","robbed-kong"].includes(source);
  if(g.closed)add(self?"不求人":"门前清",self?4:2);
  if(source==="robbed-kong")add("抢杠和",8);
  else if(lastCopy)add("和绝张",4);
  if(source==="kong-replacement")add("杠上开花",8);
  else if(!M.w.length&&["wall","discard"].includes(source))add(self?"妙手回春":"海底捞月",8);
  else if(self&&!g.closed)add("自摸",1);
  const qualifying=rows.reduce((v,r)=>v+r[1],0),n=M.flowers[i].length;
  if(n)add("花牌",n);
  return {ok:true,qualifying,total:qualifying+n,rows};
}
function complete(a){
  if(game>=3)return win(a,game!==3);
  if(win(a)||M.chi&&knittedPair(a)>=0)return true;
  if(a.length!==14)return false;
  if(M.chi)return Scoring.analyzeMcrHand({concealedTilesBeforeWin:a.slice(0,-1).map(cn),winningTile:cn(a.at(-1)),seatWind:"E",roundWind:"E",event:{source:"discard"}}).ok;
  return M.san && new Set(a).size===13 && a.every(t=>t>=27||t%9===0||t%9===8);
}
function waits(hand,i=0) {
  if(hand.length%3!==1)return [];
  const seen=hand.concat(M.open[i].flat());
  return seq(34).filter(t=>allowedFace(t)&&!missing(i,t)&&!hand.some(x=>missing(i,x))&&count(seen,t)+(t===30?M.north[i]:0)<4&&complete([...hand,t])&&
    (!M.san||!!Scoring.hule(asHand(i,hand),jp(t)+"+",Scoring.hule_param())));
}
function canTake(i,t){
  if(M.out?.includes(i))return false;
  if(!score(i,[...M.h[i],t],false).ok)return false;
  return !M.san||(!M.passed[i]&&!waits(M.h[i],i).some(x=>M.history[i].includes(x)));
}
function indicators(under=false){
  return M.dead.slice(under?5:0,(under?5:0)+1+M.kans);
}
function score(i,hand,self){
  if(game>=3)return regional(i,hand,self);
  const fail={ok:false,total:-1,qualifying:0,rows:[]};
  const a=hand.slice();
  if(self&&hand===M.h[i]&&!i&&M.drawIndex>=0)a.push(a.splice(M.drawIndex,1)[0]);
  const t=a.pop();
  if(M.chi){
    const source=M.rob&&!self?"robbed-kong":!self?"discard":M.source||"wall";
    const visible=M.river.flat().concat(M.open.flat().filter(g=>!g.closed).flat());
    const lastCopy=count(visible,t)-(M.latest&&!self&&M.last[1]===t?1:0)===3;
    const r=Scoring.analyzeMcrHand({concealedTilesBeforeWin:a.map(cn),winningTile:cn(t),
      declaredMelds:M.open[i].map(g=>g.length===4?{kind:"kong",tile:cn(g[0]),exposure:g.closed?"concealed":"melded"}:
        g[0]===g[1]?{kind:"triplet",tile:cn(g[0])}:{kind:"sequence",tiles:g.map(cn)}),
      roundWind:"E",seatWind:"ESWN"[i],event:{source,flowerCount:M.flowers[i].length,lastCopy,
        lastWallEvent:!M.w.length&&["wall","discard"].includes(source)}});
    const extra=knittedScore(i,[...a,t],source,lastCopy);
    if(extra&&(!r.ok||extra.total>r.analysis.total))return extra;
    if(!r.ok)return fail;
    const v=r.analysis;
    const rows=v.occurrences.map(o=>[o.name,o.points]);
    const kongs=M.open[i].filter(g=>g.length===4);
    if(kongs.length===2&&kongs.filter(g=>g.closed).length===1){
      const a=rows.findIndex(x=>x[0]==="双明杠"),b=rows.findIndex(x=>x[0]==="暗杠");
      if(a>=0&&b>=0){rows[a]=["明暗杠",6];rows.splice(b,1)}
    }
    return {ok:v.nonFlowerTotal>=8,qualifying:v.nonFlowerTotal,total:v.total,rows,exclusions:v.exclusions};
  }
  if(!complete(hand))return fail;
  if(!M.san){
    const pairs=hand.length===14&&hand.every(x=>count(hand,x)%2===0);
    const rows=[[pairs?"七对":"基本胡",pairs?4:1]];
    if(self)rows.push(["自摸",1]);
    for(const g of M.open[i])if(g.length===4)rows.push([g.closed?"暗杠":"明杠",1]);
    return {ok:true,total:rows.reduce((s,r)=>s+r[1],0),rows};
  }
  const rin=self&&M.source==="kong-replacement";
  const dora=x=>jp(x===0?7:x);
  const under=M.ready[i]?indicators(true):[];
  const param=Scoring.hule_param({menfeng:wind(i),lizhi:+M.ready[i],yifa:M.one[i],lingshang:rin,qianggang:!!M.rob,
    tianhu:self&&!M.calls&&!M.history[i].length?(wind(i)?2:1):0,
    haidi:M.w.length||rin||M.rob?0:self?1:2,baopai:indicators().map(dora),fubaopai:under.map(dora)});
  const r=Scoring.hule(asHand(i,self?[...a,t]:a),self?null:jp(t)+"+",param);
  if(!r)return fail;
  if(!r.hupai)return {...fail,total:0};
  const rows=r.hupai.map(h=>[h.name.replace("裏ドラ","里宝牌").replace("ドラ","宝牌"),typeof h.fanshu==="string"?13*h.fanshu.length:h.fanshu]);
  const north=M.north[i];
  if(!r.damanguan&&north){
    rows.push(["拔北",north]);
    const extra=north*count(indicators().concat(under),29);
    if(extra)rows.push(["北宝牌",extra]);
  }
  const total=rows.reduce((s,r)=>s+r[1],0);
  const base=r.damanguan?8000*r.damanguan:total>=13?8000:total>=11?6000:total>=8?4000:total>=6?3000:Math.min(2000,r.fu*2**(total+2));
  return {ok:true,total,rows,fu:r.fu,base,under};
}
function settle(j,self,res){
  const r=M.round, d=Array(M.n).fill(0), dealer=r.dealer;
  const pay=(i,k,v)=>{d[i]-=v;d[k]+=v};
  let ten=[];
  if(j>=0){
    for(const i of seq(M.n))if(i!==j){
      const charged=self||i===M.last[0];
      if(M.san&&charged){
        const mult=self?(i===dealer||j===dealer?2:1):j===dealer?6:4;
        pay(i,j,Math.ceil(res.base*mult/100)*100+r.honba*(self?100:300));
      }else if(M.chi)pay(i,j,8+(charged?res.total:0));
      else if(!M.san&&charged)pay(i,j,res.total);
    }
    d[j]+=r.pot;r.pot=0;
  }else if(M.san){
    ten=seq(3).filter(i=>waits(M.h[i],i).length);
    if(ten.length&&ten.length<3)for(const i of seq(3))d[i]=ten.includes(i)?3000/ten.length:-3000/(3-ten.length);
  }
  r.points=r.points.map((v,i)=>v+d[i]);
  const repeat=j===dealer||ten.includes(dealer);
  const over=!M.san||r.points.some(v=>v<0)||(!repeat&&dealer===2);
  const rank=seq(M.n).sort((a,b)=>r.points[b]-r.points[a]||a-b);
  if(over&&r.pot){r.points[rank[0]]+=r.pot;r.pot=0}
  M.next=over?null:{...r,dealer:dealer+Number(!repeat),honba:j<0||repeat?r.honba+1:0};
  M.summary={rank,ten,j,self,res,delta:r.points.map((v,i)=>v-M.start[i])};
}

const suit=t=>Math.floor(t/9), missing=(i,t)=>game===5&&M.lack[i]===suit(t);
function regional(i,h,self){
 const groups=M.open[i], all=h.concat(groups.flat()), sc=game===5, tw=game===3;
 const shape=win(h,!tw);
 if(!shape||h.length+groups.length*3!==(tw?17:14)||all.some(t=>missing(i,t))||M.out.includes(i))
   return {ok:false,total:-1,qualifying:0,rows:[]};
 const rows=[], add=(s,n)=>rows.push([s,n]), suits=new Set(all.filter(x=>x<27).map(suit));
 const c=seq(34).map(t=>count(h,t));
 const pong=groups.every(g=>g[0]===g[1])&&c.filter(n=>n===2).length===1&&c.every(n=>!n||n===2||n===3);
 if(shape===4)add("七对",sc?2:3);
 else if(pong)add(tw?"碰碰胡":sc?"对对胡":"碰碰胡",tw?4:sc?1:3);
 if(!suits.size)add("字一色",tw?16:10);
 if(suits.size===1){
   if(all.some(t=>t>=27))add("混一色",tw?4:3);
   else add("清一色",tw?8:sc?2:7);
 }
 if(sc){
   const roots=seq(27).filter(t=>count(all,t)===4);
   if(!pong&&shape!==4)add("平胡",0);
   if(roots.length)add("根 × "+roots.length,roots.length);
 }else{
   if(closedHand(i))add("门清",1);
   if(self)add("自摸",1);
   for(let t=27;t<34;t++)if(count(all,t)>=3&&shape!==4){
     if(t>=31)add("三元刻 · "+tn(t),1);
     if(t===27)add("圈风 · 东",1);
     if(t===27+wind(i))add("门风 · "+tn(t),1);
   }
   const flowers=M.flowers[i];
   if(!tw&&!flowers.length)add("无花",1);
   for(const f of flowers)if((f-34)%4===wind(i))add("正花 · "+"春夏秋冬梅兰菊竹"[f-34],1);
   for(const base of [34,38])if(seq(4).every(k=>flowers.includes(base+k)))add(base===34?"四季":"四君子",tw?2:1);
   if(tw)add("底台",1);
 }
 const total=rows.reduce((v,r)=>v+r[1],0);
 return {ok:game!==4||total>=3,total,qualifying:total,rows};
}
function weakSuit(a){
 return [0,1,2].sort((s,t)=>a.filter(x=>suit(x)===s).length-a.filter(x=>suit(x)===t).length)[0];
}
function decide(s){
 if(M.mode!=="lack")return;
 M.lack[0]=s;
 draw(0);
}
function nextSeat(i){
 do{i=(i+1)%M.n}while(M.out.includes(i));
 return i;
}
function transfer(i,from,value,label){
 const payers=seq(4).filter(j=>i!==j&&!M.out.includes(j)&&(from==null||from===j));
 for(const j of payers){M.round.points[j]-=value;M.round.points[i]+=value}
 M.book.push({i,payers,value,label});
}
function blood(i,self,r){
 const from=self?null:M.last[0], value=2**r.total+Number(self);
 transfer(i,from,value,self?"自摸":"接炮");
 M.out.push(i);
 M.results.push({i,self,r,from,value,tile:self?M.newTile:M.last[1]});
 delete M.rob; M.queue=[]; M.sel=-1; M.afterDraw=false;
 if(M.out.length===3||!M.w.length)return true;
 M.mode="watch";M.info=seats[i]+" 已胡 · 继续血战";
 showM();
 effect("胡",{faces:M.h[i].concat(M.open[i].flat()),caption:M.info,tile:self?M.newTile:M.h[i].at(-1),seat:i});
 const round=M,faces=M.h[i].concat(M.open[i].flat()),suitedIndices=faces.flatMap((t,k)=>t>=18&&t<27?[k]:[]);
 const resume=()=>{if(M===round&&M.mode==="watch")draw(nextSeat(i))};
 if(window.FxService&&suitedIndices.length){
 const fx=FxService.play({eventId:"dew"+performance.now(),effectId:"FX06",seed:M.serial,quality:innerWidth<600?"low":"high",reducedMotion:quietView.matches,params:{orderedTiles:faces,suitedIndices,winningIndex:self&&!i?M.drawIndex:M.h[i].length-1}});
 fx.finished.then(reason=>{if(reason!=="cancelled")resume()})
 }else timer=setTimeout(resume,2200);
 return false;
}
const guides=[
 "三人，108张。拔北加番，门清听牌可立直。","四人，136张。不吃，可碰杠，四组一对或七对。","四人，144张。花另计，至少8分起和。",
 "四人144张，起手16张，花牌亮出补足。摸成17张，五组顺子或刻子加一对可胡。可吃上家、碰杠。底1台，门清、自摸、三元刻、门风刻、东风刻、正花各1台，四季或四君子齐另2台，碰碰胡及混一色各4台，清一色8台，字一色16台。",
 "四人144张，13张手牌，花牌自动补。四组一对或七对，能吃上家、碰杠。至少3番才可胡。门清、自摸、三元刻、门风刻、东风刻、无花、正花、成套花各1番，七对、碰碰胡、混一色各3番，清一色7番，字一色10番。",
 "四人108张，只有万筒条。选一门定缺，有缺先打，不能碰杠缺门，不能吃。缺门清空才可胡，胡家退出，三家胡或墙空结束。平胡0番，对对胡1番，清一色和七对各2番，四张相同为根，每根1番。2的番数次方计点，自摸每家加付1点。暗杠在局各付2，补杠各1，明杠放杠者付2。"
];
function guide(i){
 return guides[i]+([3,4].includes(i)?" 正花按东南西北对应春夏秋冬与梅兰菊竹。每台或番1点，点炮独付，自摸三家各付。":"")+(i===5?" 不换三张，不查叫、不退税。":"");
}
