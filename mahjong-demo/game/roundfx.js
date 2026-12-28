// Only the local player's own tiles or already revealed sets enter this service.
const RoundFX=(()=>{
 let serial=0,active,privateBack
 function backs(count,mini=true){
  if(!Number.isInteger(count)||count<1||count>4||!window.FxService)return
  const backAnchors=Array.from({length:count},(_,k)=>{
   const cols=count===1||count===3&&k===2?1:2
   return {count:4,x:cols===1?0:k%2?.204:-.204,y:k<2?-.251:-.079}
  })
  const fx=FxService.play({effectId:'FX21',eventId:'backs-'+(++serial),params:{next:true,mini,backAnchors},seed:serial,quality:innerWidth<600?'low':'high',reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches})
  active=privateBack=fx
  if(!mini){const skip=document.querySelector('[data-skip29]');if(skip)modal.append(skip)}
  return fx
 }
 function play(id,tiles,focus=0,mini=true,sets=null){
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
 function draw(m,x){
  if(game===1&&m.source==='kong-replacement'&&privateBack&&window.FxService?.active===privateBack)return
  if(m.source==='flower-replacement')return flowers(m.flowers[0])
  if(!m.history[0].length)return
  if(x===18)return play(5,[x])
  const suit=m.h[0].filter(t=>Math.floor(t/9)===Math.floor(x/9))
  if(x<9&&suit.length>=4)return play(9,suit.sort((a,b)=>a-b))
  if(x>=18&&x<27&&suit.length>=3)return play(6,suit)
  if(x>=27){
   const honors=m.h[0].filter(t=>t>=27),winds=[...new Set(honors.filter(t=>t<31))]
   if(x<31&&winds.length>=2)return play(14,winds)
   if(new Set(honors).size>=2)return play(19,[...new Set(honors)])
  }
  if(m.ready[0])return play(12,[x])
  if(m.h[0].filter(t=>t===x).length===2)return play(2,[x,x])
  return play(20,[x])
 }
 function flowers(a){return play(a.length>1?22:10,a)}
 function meld(m,j,group){
  const open=m.open[j].filter(g=>!g.closed)
  if(group.length===4)return play(8,group)
  if(open.length>1)return play(16,open.flat(),0,true,open.map(g=>g.length))
  return play(group[0]===group[1]?13:3,group)
 }
 function settle(faces,win,hiddenGroups=0,flowers=[]){
  if(!window.FxService||win<0||win>=faces.length)return
  const choices=new Map(),tile=faces[win]
  const add=(id,v=faces,k=win)=>{if(v.length)choices.set(id,()=>play(id,v,k,false))}
  add(1,[tile],0)
  const dragons=[31,32,33].filter(t=>faces.filter(n=>n===t).length>=3)
  if(dragons.length)add(11,dragons,0)
  for(const id of [3,4,7,8,12,13,15,16,17,18,23,25])add(id)
  add(20,[tile],0)
  if(faces.includes(18))add(5,[18],0)
  if(flowers.length)add(10,flowers,0)
  if(flowers.length>1)add(22,flowers,0)
  if(hiddenGroups)choices.set(21,()=>backs(hiddenGroups,false))
  add(24,[tile],0)
  add(26,[faces[0]],0)
  const pairs=[...new Set(faces)].flatMap(t=>Array(2*Math.floor(faces.filter(x=>x===t).length/2)).fill(t))
  add(2,pairs,0)
  if(faces.some(t=>t>=18&&t<27))add(6)
  add(9,faces.filter(t=>t<9).sort((a,b)=>a-b),0)
  add(14,[...new Set(faces.filter(t=>t>=27&&t<31))],0)
  const honors=[...new Set(faces.filter(t=>t>=27&&t<34))];if(honors.length>1)add(19,honors,0)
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
