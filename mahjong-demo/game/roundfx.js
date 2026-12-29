// Only the local player's own tiles or already revealed sets enter this service.
const RoundFX=(()=>{
 let serial=0,active,privateBack
 const inert=()=>({finished:Promise.resolve('disabled'),skip(){},cancel(){},stats:{},speed:1,step(){}})
 function backs(count,mini=true){return inert()}
 function play(id,tiles,focus=0,mini=true,sets=null){
  if(id!==11)return inert()
  if(!tiles.length||!window.FxService)return
  const values=Object.freeze(tiles.slice())
  const indices=values.map((_,i)=>i),half=Math.ceil(values.length/2)
  const windMap=Object.fromEntries(['East','South','West','North'].flatMap((d,i)=>values.includes(27+i)?[[d,27+i]]:[]))
  const tileIndices=indices.filter(i=>values[i]>=18&&values[i]<27)
  const groupAnchors=[]
  let offset=0
  for(const length of sets||Array.from({length:Math.ceil(values.length/4)},()=>4)){
   const i=offset;offset+=length
   const k=groupAnchors.length
   groupAnchors.push({indices:indices.slice(i,offset),x:sets?.length===6?(k%2?.145:-.145):[-.235,.149,-.163,.228,.04][k],y:sets?.length===6?-.002-.166*Math.floor(k/2):[-.059,-.059,-.195,-.195,-.332][k]})
  }
  const params=Object.freeze({next:true,region:game,
   dragonSlots:id===11?values:undefined,
   targetSlots:id===7?indices.map(i=>({x:((i+.5)/values.length-.5)*.79,y:-.165})):undefined,
   focusTile:values[focus],dealerAnchor:{x:-.124,y:-.203},intensity:.76,impact:{x:0,y:-.113},flowerPairs:id===22?values.map((flower,slot)=>({flower,slot,role:"春夏秋冬梅兰菊竹"[flower-34]})):undefined,orderedTiles:values,winningIndex:focus,mini,winTileId:values[focus],waterPoint:id===24?{x:.22,y:-.145}:{x:-.044,y:-.228},target:{x:.283,y:-.236},focusIndex:focus,windMap,
   suitedIndices:tileIndices,tileIndices:tileIndices.length?tileIndices:indices,groupAnchors,bellAnchor:{x:.356,y:.437},
   rowSlots:{back:indices.slice(0,half),front:indices.slice(half),hero:focus},
   tileAnchors:indices.map(k=>({k,x:((k+.5)/values.length-.5)*.776})),
   pearlGroups:indices.filter(k=>!(k%2)).map(k=>indices.slice(k,k+2)),hero:focus,
   left:0,right:new Set(values.filter(n=>n>=27&&n<34)).size-1})
  const fx=FxService.play({eventId:'round-'+(++serial),effectId:'FX'+String(id).padStart(2,'0'),params,seed:serial,quality:mini||innerWidth<600?'low':'high',reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches})
  active=fx
  if(!mini){
   const button=document.querySelector('[data-skip29]')
   if(button)modal.append(button)
  }
  return fx
 }
 function draw(m,x){return inert()}
 function flowers(a){return inert()}
 function meld(m,j,group){return inert()}
 function settle(faces,win,hiddenGroups=0,flowers=[]){
  if(!window.FxService||win<0||win>=faces.length)return
  const choices=new Map(),tile=faces[win]
  const dragons=[31,32,33].filter(t=>faces.filter(n=>n===t).length>=3)
  if(dragons.length)choices.set(11,()=>play(11,dragons,0,false))
  if(!choices.size)return
  const el=document.createElement('select')
  el.style.cssText='background:#442119;color:#ffe7b5;font:inherit;border:1px solid #b89456;border-radius:1em;padding:4px 10px;margin:4px'
  el.add(new Option('本局牌谱 · 回看',''))
  for(const id of choices.keys())el.add(new Option(FxService.labels[id-1],id))
  el.onchange=()=>{const fn=choices.get(+el.value);el.selectedIndex=0;if(fn&&!FxService.active){
    modal.classList.add("reveal")
    const handle=fn()
    const owner=el.parentElement
    const finish=()=>{if(owner&&modal.contains(owner))modal.classList.remove("reveal")}
    if(handle)handle.finished.then(finish,finish)
    else finish()
  }}
  modal.querySelector('.settle')?.append(el)
  modal.addEventListener('close',stop,{once:true})
 }
 function stop(){active?.cancel();active=null;privateBack=null}
 return {play,draw,flowers,meld,settle,stop,backs}
})()
