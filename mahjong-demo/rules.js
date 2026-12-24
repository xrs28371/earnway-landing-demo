const seq = (n) => Array.from({ length: n }, (_, i) => i),
  count = (a, t) => a.filter((x) => x === t).length;
function win(a) {
  if (a.length % 3 !== 2) return 0;
  let c = seq(34).map((t) => count(a, t));
  if (a.length === 14 && c.every((n) => !(n % 2))) return 4;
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

const games = ["日式三麻","广东推倒胡","国标麻将"];
const allowedFace = t => !M.san || t === 0 || t >= 8;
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
  if(win(a)||M.chi&&knittedPair(a)>=0)return true;
  if(a.length!==14)return false;
  if(M.chi)return Scoring.analyzeMcrHand({concealedTilesBeforeWin:a.slice(0,-1).map(cn),winningTile:cn(a.at(-1)),seatWind:"E",roundWind:"E",event:{source:"discard"}}).ok;
  return M.san && new Set(a).size===13 && a.every(t=>t>=27||t%9===0||t%9===8);
}
function waits(hand,i=0) {
  if(hand.length%3!==1)return [];
  const seen=hand.concat(M.open[i].flat());
  return seq(34).filter(t=>allowedFace(t)&&count(seen,t)+(t===30?M.north[i]:0)<4&&complete([...hand,t])&&
    (!M.san||!!Scoring.hule(asHand(i,hand),jp(t)+"+",Scoring.hule_param())));
}
function canTake(i,t){
  if(!score(i,[...M.h[i],t],false).ok)return false;
  return !M.san||(!M.passed[i]&&!waits(M.h[i],i).some(x=>M.history[i].includes(x)));
}
function indicators(under=false){
  return M.dead.slice(under?5:0,(under?5:0)+1+M.kans);
}
function score(i,hand,self){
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
