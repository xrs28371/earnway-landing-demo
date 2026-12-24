function opening(){
  if(quietView.matches||sessionStorage.cloudSeen)return;
  sessionStorage.cloudSeen="1";
  const gate=document.createElement("div");
  gate.id="cloud";
  gate.style.setProperty("--scene","url("+window.gateArt+")");
  gate.innerHTML='<div class="approach"><div></div><div></div></div><canvas></canvas><button>跳过 ›</button>';
  document.body.append(gate);
  const c=gate.querySelector("canvas"),g=c.getContext("2d");
  let start=performance.now(),beat=0;
  const film=document.createElement("video");
  film.id="threshold";film.muted=true;film.playsInline=true;film.preload="auto";
  world.after(film);
  const source=document.createElement("script");
  const shape=innerWidth<innerHeight?"tall":"wide";
  source.src="opening/"+shape+".js?v=1224r25";
  film.poster=window[shape+"Still"];
  source.onload=()=>{film.src=window.teaFilm;delete window.teaFilm};
  document.head.append(source);
  let played=false;
  function roll(){
    if(!gate.isConnected||played||!film.src)return;
    played=true;
    film.play().catch(()=>{film.removeAttribute("src");film.load()});
  }
  function end(){
    if(!gate.isConnected)return;
    gate.remove();
    if(film.readyState&&film.currentTime<1.85)film.currentTime=2.06;
    prepareRoom(()=>{if(!studio.ok)film.remove()});
    removeEventListener("keydown",escape);
  }
  function escape(e){if(e.key==="Escape")end()}
  gate.querySelector("button").onclick=end;
  addEventListener("keydown",escape);
  function frame(now){
    if(!gate.isConnected)return;
    let t=(now-start)/1000;
    if(t>3.95)return end();
    if(t>1.28)roll();
    if(t>[1.82,1.86,2.06][beat]){playCue("落子",[0,-.5,.5][beat++])}
    const w=innerWidth,h=innerHeight;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    g.resetTransform();g.clearRect(0,0,w,h);
    if(t<1.94){
      g.strokeStyle="rgba(204,235,244,"+.36*Math.min(1,(1.94-t)*2)+")";
      g.beginPath();
      for(let i=0;i<210;i++){
        let x=(i*277.9-t*70+w)%w,y=(i*i*7.8+t*(510+i*2))%h;
        g.moveTo(x,y);g.lineTo(x-2,y+10+i%18)
      }
      g.stroke();
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
addEventListener("pointermove",e=>{
 if(page||quietView.matches||!studio.ok||orbitState.manual)return;
 orbitState.y=(e.clientX/innerWidth-.5)*.14;
 orbitState.x=(e.clientY/innerHeight-.5)*.048;studio.invalidate()
});
