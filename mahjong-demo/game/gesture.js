function inspectTiles(b){prepareRoom();b.textContent=document.body.classList.toggle("inspect")?"返回大厅":"赏牌"; studio.invalidate()}

let lens, pendingDraw;
function resumeDraw(){
  const task=pendingDraw;
  pendingDraw=null;
  if(task && task.game===M && M.mode==="reach" && page==="m"){
    clearTimeout(timer);
    task.run();
  }
}
function offerDraw(run){
  if(!lens?.live || M.auto || !M.w.length)return false;
  M.mode="reach"; M.turn=0;
  pendingDraw={game:M,run};
  renderTable(btn("摸牌","resumeDraw()","primary"),"","向下挥手 · 4 秒后自动摸牌");
  timer=setTimeout(resumeDraw,4000);
  return true;
}
function closeLens(leaving=false){
  const item=lens;
  lens=null;
  if(item){
    clearInterval(item.tick);
    item.stream?.getTracks().forEach(t=>t.stop());
    item.panel.remove();
  }
  if(leaving) pendingDraw=null;
  else resumeDraw();
}
function playMotion(word){
  if(page!=="m" || modal.open || M.auto || document.hidden)return false;
  if(word==="摸") {
    if(!pendingDraw || M.mode!=="reach")return false;
    resumeDraw();return true;
  }
  if(word==="出"){
    if(M.mode!=="play" || M.turn!==0 || !(M.sel>=0 && M.sel<M.h[0].length) ||
       (M.ready[0] && M.sel!==M.drawIndex))return false;
    pick(M.sel);return true;
  }
  if(M.mode==="ask"){
    if(!M.options.includes(word))return false;
    respond(word);return true;
  }
  if(M.mode!=="play" || M.turn!==0 || !M.afterDraw)return false;
  if(word==="胡" && score(0,M.h[0],true).ok){endM(0,true);return true}
  if(word==="杠" && !M.ready[0] && mayKong()){
    const choices=[...document.querySelectorAll(".commands button")].filter(b=>/^(暗|补)杠/.test(b.textContent));
    if(choices.length===1){choices[0].click();return true}
  }
  return false;
}
addEventListener("keydown",e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open||page!=="m"||M.auto)return;
  const key=e.key.toLowerCase();
  if(key==="escape")return closeLens();
  if(M.mode==="play" && (key==="arrowleft"||key==="arrowright")){
    const len=M.h[0].length;
    M.sel=M.ready[0]?M.drawIndex:M.sel<0?(key==="arrowleft"?len-1:0):(M.sel+(key==="arrowleft"?len-1:1))%len;
    showM();e.preventDefault();return;
  }
  const word={m:"摸",d:"出",p:"碰",g:"杠",h:"胡"}[key];
  if(word){e.preventDefault();playMotion(word)}
});
async function toggleLens(){
  if(lens)return closeLens();
  const panel=document.createElement("aside");
  const item=lens={panel};
  panel.id="lens";
  panel.innerHTML='<button onclick="closeLens()" aria-label="关闭摄像头">×</button><b>隔空手势</b><video muted playsinline></video><output>等待摄像头授权…</output><div>从中央挥向 ↓ 摸　↑ 出<br>← 碰　→ 杠　↗ 胡<br>先选牌再出 · 仅本机处理</div><small>鼠标或 ← → 选牌<br>M 摸　D 出　P 碰　G 杠　H 胡</small>';
  document.body.append(panel);
  const video=panel.querySelector("video"), note=panel.querySelector("output");
  function fallback(msg){
    if(lens!==item)return;
    item.live=false;clearInterval(item.tick);
    item.stream?.getTracks().forEach(t=>t.stop());
    video.hidden=true;panel.querySelector("div").hidden=true;
    note.textContent=msg+"，请用鼠标或键盘";
    resumeDraw();
  }
  if(!navigator.mediaDevices?.getUserMedia)return fallback("当前环境不支持摄像头");
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{width:320,height:240,facingMode:"user"},audio:false});
    if(lens!==item){stream.getTracks().forEach(t=>t.stop());return}
    item.stream=stream;
    stream.getVideoTracks()[0].onended=()=>fallback("摄像头已断开");
    video.srcObject=stream;
    await video.play();
    if(lens!==item)return;
  }catch(e){return fallback(e.name==="NotAllowedError"?"授权被拒绝":e.name==="NotFoundError"?"未找到摄像头":"无法启动摄像头")}
  const canvas=document.createElement("canvas");
  canvas.width=80;canvas.height=60;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let base,start,rest=performance.now()+1300;
  note.textContent="保持背景静止，手移出画面";
  item.tick=setInterval(()=>{
    const now=performance.now();
    if(document.hidden || modal.open || video.readyState<2){start=null;return}
    if(now<rest)return;
    ctx.drawImage(video,0,0,80,60);
    const frame=ctx.getImageData(0,0,80,60).data;
    if(!base){base=frame;item.live=true;note.textContent="请在中央伸手";return}
    let x=0,y=0,n=0;
    for(let k=0;k<4800;k++){
      const j=k*4;
      if(Math.abs(frame[j]-base[j])+Math.abs(frame[j+1]-base[j+1])+Math.abs(frame[j+2]-base[j+2])>117){
        n++;x+=39.5-k%80;y+=Math.floor(k/80)-29.5;
      }
    }
    if(n<72 || n>1350){
      start=null;note.textContent=n>1350?"背景变化过大，请重新开启":"请在中央伸手";return;
    }
    x/=n;y/=n;
    if(start && (now-start.time>1400 || start.window!==$(".commands")))start=null;
    if(!start){
      if(Math.hypot(x,y)<8){start={x,y,time:now,window:$(".commands")};note.textContent="已定位 · 挥向目标"}
      return;
    }
    x-=start.x;y-=start.y;
    if(Math.hypot(x,y)<17 || now-start.time<120)return;
    const word=Math.abs(x)>2*Math.abs(y)?(x>0?"杠":"碰"):
      Math.abs(y)>2*Math.abs(x)?(y>0?"摸":"出"):x>0&&y<0?"胡":"";
    start=null;rest=now+1100;
    note.textContent=word && playMotion(word)?word+" · 已执行":"未执行 · 请检查方向和牌局";
  },70);
}
addEventListener("pagehide",()=>closeLens());
