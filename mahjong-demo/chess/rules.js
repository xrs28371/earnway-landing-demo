const seq = (n) => Array.from({ length: n }, (_, i) => i);
const start = () =>
  (
    "rheakaehr........." +
    ".c.....c." +
    "p.p.p.p.p" +
    ".".repeat(18) +
    "P.P.P.P.P.C.....C..........RHEAKAEHR"
  ).split("");
const X = (i) => i % 9,
  Y = (i) => Math.floor(i / 9),
  side = (p) => (p === "." ? 0 : p === p.toUpperCase() ? 1 : -1);
function raw(b, i, j) {
  let p = b[i],
    s = side(p);
  if (!s || s === side(b[j])) return false;
  let x = X(j),
    y = Y(j),
    dx = x - X(i),
    dy = y - Y(i),
    a = Math.abs(dx),
    d = Math.abs(dy),
    home = (r) => (s === 1 ? r >= 5 : r <= 4),
    pal = a + d && x >= 3 && x <= 5 && (s === 1 ? y >= 7 : y <= 2);
  switch (p.toLowerCase()) {
    case "p":
      return a + d === 1 && (dy === -s || (a && !home(Y(i))));
    case "h":
      return a * d === 2 && b[i + (a === 2 ? dx / 2 : (9 * dy) / 2)] === ".";
    case "e":
      return home(y) && a === 2 && d === 2 && b[(i + j) / 2] === ".";
    case "a":
      return pal && a * d === 1;
    case "k":
      if (a || b[j].toLowerCase() !== "k") return pal && a + d === 1;
  }
  if (a * d) return false;
  let step = Math.sign(j - i) * (a ? 1 : 9),
    n = 0;
  for (let k = i + step; k !== j; k += step) n += b[k] !== ".";
  return n === (p.toLowerCase() === "c" && b[j] !== "." ? 1 : 0);
}
function check(b, s) {
  let j = b.indexOf(s === 1 ? "K" : "k");
  return j < 0 || b.some((p, i) => side(p) === -s && raw(b, i, j));
}
function moved(b, i, j) {
  let c = b.slice();
  c[j] = c[i];
  c[i] = ".";
  return c;
}
const squares = seq(90);
function moves(b, s, from) {
  let out = [];
  for (let i of from == null ? squares : [from])
    if (side(b[i]) === s)
      for (let j of squares)
        if (raw(b, i, j) && !check(moved(b, i, j), s)) out.push([i, j]);
  return out;
}
const value = (p) =>
  ({ k: 9999, r: 90, h: 42, c: 46, e: 20, a: 20, p: 12, ".": 0 })[
    p.toLowerCase()
  ];
function best(b, s, normal = true) {
  let max = -Infinity,
    m;
  for (let [i, j] of moves(b, s)) {
    let c = moved(b, i, j),
      v =
        value(b[j]) +
        Math.random() * (normal ? 3 : 10) +
        0.35 * (Math.abs(X(i) - 4) - Math.abs(X(j) - 4)) +
        (Y(i) - Y(j)) * s * 0.45 +
        (check(c, -s) ? 4 : 0);
    if (normal) {
      let replies = moves(c, -s),
        loss = 0;
      if (!replies.length) v += 20000;
      for (let [u, w] of replies)
        if (c[w] !== ".") {
          let z = moved(c, u, w),
            cost = value(c[w]);
          if (
            z.some(
              (p, k) =>
                side(p) === s && raw(z, k, w) && !check(moved(z, k, w), s),
            )
          )
            cost -= value(c[u]) * 0.85;
          loss = Math.max(loss, cost);
        }
      v -= loss;
    }
    if (v > max) {
      max = v;
      m = [i, j];
    }
  }
  return m;
}

// 仅在同方第三次回到同局面时回看两个循环，按原始格号追踪被追的棋子。
function repetition(hist, board) {
  const matches = [];
  const key = board.join("");
  hist.forEach(({ b }, k) => {
    if ((hist.length - k) % 2 === 0 && b.join("") === key) matches.push(k);
  });
  if (matches.length < 2) return "";
  const ids = squares.slice();
  const checks = [true, true],
    targets = [new Set(ids), new Set(ids)];
  for (const {
    b,
    move: [i, j],
  } of hist.slice(matches.at(-2))) {
    const next = moved(b, i, j),
      s = side(b[i]),
      k = s === 1 ? 0 : 1;
    ids[j] = ids[i];
    ids[i] = null;
    const checking = check(next, -s);
    checks[k] &&= checking;
    if (checking) continue;
    const chased = new Set();
    if (!/[kp]/i.test(b[i])) {
      for (const [, to] of moves(next, s, j)) {
        if (!/[rheacp]/i.test(next[to])) continue;
        if (next[to].toLowerCase() === "p" && (s === 1 ? Y(to) < 5 : Y(to) > 4))
          continue;
        const taken = moved(next, j, to);
        const protectedPiece = moves(taken, -s).some(([, end]) => end === to);
        if (!protectedPiece && !raw(next, to, j)) chased.add(ids[to]);
      }
    }
    targets[k] = new Set([...targets[k]].filter((id) => chased.has(id)));
  }
  if (checks[0] !== checks[1])
    return (checks[0] ? "黑" : "红") + "方胜 · 长将判负";
  if (!checks[0] && !!targets[0].size !== !!targets[1].size)
    return (targets[0].size ? "黑" : "红") + "方胜 · 长捉判负";
  return "和棋";
}

// 限时迭代加深，只提交完成的层。
function search(board,rank){
 const deadline=performance.now()+[0,0,0,350,1200,3500][rank];
 let answer=best(board,-1,true),nodes=0;
 function visit(b,s,d,a,z,ply){
   if((++nodes&31)===0 && performance.now()>deadline) throw 'timeout';
   if(!d){
     let total=0;
     for(let i=0;i<90;i++)if(b[i]!=='.'){
       let team=side(b[i]),p=b[i].toLowerCase(),advance=team===1?9-Y(i):Y(i);
       total+=team*(value(p)+(p==='p'?advance+(advance>=5?9:0):p==='k'?0:1.6-.4*Math.abs(X(i)-4)));
     }
     return s*total-(check(b,s)?2:0);
   }
   let ms=moves(b,s),top=-Infinity,pick;
   if(!ms.length)return -30000+ply;
   const order=([i,j])=>!ply&&answer[0]===i&&answer[1]===j?1e6:value(b[j])*100-value(b[i]);
   ms.sort((u,v)=>order(v)-order(u));
   for(let m of ms){
     let v=-visit(moved(b,...m),-s,d-1,-z,-a,ply+1);
     if(v>top){top=v;pick=m}
     a=Math.max(a,v);
     if(a>=z)break;
   }
   if(!ply)answer=pick;
   return top;
 }
 try{for(let d=2;d<=[0,0,0,3,5,8][rank];d++)if(visit(board,-1,d,-Infinity,Infinity,0)>29000)break}
 catch(e){if(e!=='timeout')throw e}
 return answer;
}
function respond(c){
 const board=c.b,rank=c.puzzle==null?strength:2;
 if(rank<=2)return play(...best(board,-1,rank===2));
 const source=[seq,X,Y,side,value].map((f,i)=>'const '+['seq','X','Y','side','value'][i]+'='+f+';').join('\n')+
 'const squares=seq(90);'+[raw,check,moved,moves,best,search].join('\n')+
 'onmessage=e=>postMessage(search(...e.data))';
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 function done(m){
   worker?.terminate();URL.revokeObjectURL(url);
   if(C===c&&c.b===board&&!c.end&&c.s===-1&&document.querySelector('.arena'))play(...m);
 }
 let worker;
 try{
   worker=new Worker(url);
   worker.onmessage=e=>done(e.data);
   worker.onerror=()=>done(search(board,rank));
   worker.postMessage([board,rank]);
 }catch{done(search(board,rank))}
}
