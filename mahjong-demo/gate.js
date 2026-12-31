// Keep at most one speculative media element. Reuse it for playback.
let warmVideoMJ
function clearWarmMJ(){
 if(!warmVideoMJ)return
 warmVideoMJ.removeAttribute('src')
 warmVideoMJ.load()
 warmVideoMJ=null
}
function warmMJ(src){
 const net=navigator.connection
 if(document.hidden||net?.saveData||/2g/.test(net?.effectiveType)||warmVideoMJ?.getAttribute('src')===src)return
 clearWarmMJ()
 const v=warmVideoMJ=document.createElement('video')
 v.playsInline=true
 v.preload='auto'
 v.src=src
}
function takeMJ(src){
 const v=warmVideoMJ
 if(v&&!v.error&&v.getAttribute('src')===src){
   warmVideoMJ=null
   return v
 }
 clearWarmMJ()
 return document.createElement('video')
}
// 同一牌桌复用一个实例。eventId 必须包含房间、局号和结果序号。
function createVictoryGate() {
  const events = new Map()
  let active
  return function present({eventId, host, src, seconds, current, clip, label, settle}) {
    if (!eventId || !(seconds > 0) || !src) throw Error('缺少演出信息')
    if (events.has(eventId)) return events.get(eventId)
    if (active) {
      if (active.current()) throw Error('本局演出尚未结束')
      active.cancel()
    }
    let resolve, live=true, invalid=false, seen=false, generation=0
    const finished=new Promise(r=>resolve=r)
    const ctrl=new AbortController()
    const layer=document.createElement('div')
    layer.style.cssText='position:fixed;inset:0;background:#0b1216;z-index:2147483647;display:grid;place-items:center;touch-action:none;overflow:hidden'
    const video=takeMJ(src)
    video.playsInline=true
    video.disablePictureInPicture=true
    video.disableRemotePlayback=true
    video.style.cssText='width:100%;height:100%;object-fit:contain;position:absolute;pointer-events:none'
    const retry=document.createElement('button')
    retry.style.cssText='position:relative;padding:16px 26px;border-radius:10px;background:#ffe6ac;color:#342317'
    retry.hidden=true
    const siblings=Array.from(host.children).filter(el=>!el.inert)
    for(const el of siblings)el.inert=true
    const focus=document.activeElement
    layer.tabIndex=-1
    video.muted=localStorage.mahjongQuiet==='1'
    announceMJ(video,clip)
    layer.append(video,retry)
    if(label){
      const title=document.createElement('small')
      title.textContent=label
      title.style.cssText='position:absolute;bottom:4%;background:#110d09bc;color:#ffedc3;padding:7px 15px;border-radius:12px'
      layer.append(title)
    }
    host.append(layer)
    layer.focus()
    function on(el,name,fn){el.addEventListener(name,fn,{signal:ctrl.signal,capture:true})}
    function stop(ok=false){
      if(!live)return
      live=false
      ctrl.abort()
      video.pause()
      video.removeAttribute('src')
      video.load()
      layer.remove()
      for(const el of siblings)el.inert=false
      active=null
      if(focus?.isConnected)focus.focus({preventScroll:true})
      if(!ok)events.delete(eventId)
      resolve(ok?'ended':'cancelled')
      if(ok)settle()
    }
    const handle=Object.freeze({finished,current,cancel(){if(!current())stop()}})
    active=handle
    events.set(eventId,handle)
    function valid(){
      if(!live)return false
      if(!current() || !host.isConnected || !layer.isConnected){stop();return false}
      return true
    }
    function fail(){
      if(!valid())return
      invalid=true
      video.pause()
      retry.textContent='重新播放'
      retry.hidden=false
    }
    async function play(){
      if(!valid()||document.hidden||invalid)return
      const n=generation
      retry.hidden=true
      try{await video.play()}catch(e){
        if(n!==generation||!live||document.hidden||invalid)return
        retry.textContent='点击继续播放'
        retry.hidden=false
      }
    }
    function start(){
      if(!valid())return
      generation++
      invalid=false
      seen=false
      video.playbackRate=1
      if(generation>1||video.getAttribute('src')!==src)video.src=src
      play()
    }
    on(retry,'click',()=>invalid?start():play())
    on(video,'playing',()=>{if(!document.hidden && !invalid)seen=true;else video.pause()})
    on(video,'error',fail)
    on(video,'seeking',fail)
    on(video,'ratechange',()=>{if(video.playbackRate!==1)fail()})
    on(video,'ended',e=>{
      if(!valid())return
      const r=video.played
      if(!e.isTrusted||!seen||invalid||document.hidden||!video.ended||video.seeking||
         !Number.isFinite(video.duration)||Math.abs(video.duration-seconds)>.08||
         r.length!==1||r.start(0)>.05||r.end(0)<video.duration-.06)return fail()
      stop(true)
    })
    on(document,'visibilitychange',()=>{
      if(document.hidden){generation++;video.pause()}
      else if(!invalid)play()
    })
    on(host,'cancel',e=>e.preventDefault())
    on(layer,'contextmenu',e=>e.preventDefault())
    on(window,'keydown',e=>{
      if(e.key==='Escape'||e.key.startsWith('Arrow')||e.key===' '&&e.target!==retry){
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    })
    start()
    return handle
  }
}
