function opening(){
  if(quietView.matches || sessionStorage.cloudSeen) return;
  sessionStorage.cloudSeen="1";
  const layer=document.createElement("div");
  layer.id="cloud";
  layer.innerHTML=`<video autoplay muted playsinline preload="auto"></video><div class="bird"><svg viewBox="0 0 100 140">
  <circle cx="66" cy="39" r="22" fill="#ce643c"/>
  <path d="M9 105Q48 86 55 53Q66 34 81 58L96 61L82 65Q81 97 45 93L13 122L25 98Z" fill="#10564d"/>
  <path d="M61 70Q29 63 10 23Q52 33 61 70M53 80L7 71L30 86Z" fill="#288674"/>
  <circle cx="72" cy="56" r="3" fill="#ffe6aa"/><path d="M9 118Q46 93 93 110" stroke="#ae803c" stroke-width="3" fill="none"/></svg></div>
  <strong>云间雀舍</strong><button>跳过 ›</button>`;
  document.body.append(layer);
  app.inert=$("header").inert=true;
  const scene=layer.querySelector("video");
  const parts=window.introData=[];
  let url;
  function release(){
    if(url) URL.revokeObjectURL(url);
    url=null;
  }
  Promise.all([1,2].map(n=>new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="opening/landscape-webm-"+n+".js?v=1224r22";
    script.onload=resolve;
    script.onerror=reject;
    document.head.append(script);
  }))).then(()=>{
    if(!layer.isConnected) return;
    const bytes=parts.map(part=>{
      const raw=atob(part);
      const data=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++) data[i]=raw.charCodeAt(i);
      return data;
    });
    url=URL.createObjectURL(new Blob(bytes,{type:"video/webm"}));
    scene.src=url;
    scene.play().catch(()=>{});
  }).catch(()=>{}).finally(()=>{delete window.introData});
  function close(){
    delete window.introData;
    clearTimeout(stop);
    if(url){
      scene.id="arrival";scene.loop=true;
      document.body.prepend(scene);
      scene.play().catch(()=>{});
    }
    layer.remove();prepareRoom(release);
    app.inert=$("header").inert=false;
    document.removeEventListener("keydown",escape);
  }
  function escape(e){if(e.key==="Escape") close()}
  let stop;
  requestAnimationFrame(()=>{ if(layer.isConnected) stop=setTimeout(close,4100); });
  layer.onclick=close;
  document.addEventListener("keydown",escape);
}
