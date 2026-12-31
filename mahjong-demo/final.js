const ranksMJ=['入门','普通','高手','大师','世界冠军']
const difficultyMJ=Math.max(0,Math.min(4,parseInt(localStorage.mjRank??'2')||0))
const calls='胡牌 七对 连六 十三幺 单钓一索 清一色 一条龙 碰碰胡 九莲宝灯 花胡 大三元 单钓将 绿一色 大四喜 七对 碰碰胡 混一色 清一色 字一色 海底捞月 四暗刻 八仙过海 平胡 金钩钓 杠上开花 天胡 地胡'.split(' ')
clips.forEach((c,k)=>{
 c.key=c.src.split('/').pop().slice(0,-4)
 c.call=c.key.split('-')[1]||calls[+c.id.slice(2)-1]
 c.delay=c.id==='FX02'?4.7:Math.min(.72,c.seconds*.21)
 c.pitch=[1,.95,1.05,.91,1.08][k%5]
})
function announceMJ(v,c){
 const synth=window.speechSynthesis
 if(!synth||v.muted)return
 let spoken=false
 const clear=()=>{if(spoken)synth.cancel();v.volume=1}
 v.addEventListener('timeupdate',()=>{
  if(spoken||v.paused||v.currentTime<c.delay)return
  spoken=true
  const u=new SpeechSynthesisUtterance(c.call)
  const voices=synth.getVoices().filter(x=>/^zh[-_]CN/i.test(x.lang))
  if(voices.length)u.voice=voices[(+c.id.slice(2)-1)%voices.length]
  u.lang='zh-CN';u.pitch=c.pitch;u.rate=1.07
  u.onstart=()=>v.volume=.41
  u.onend=u.onerror=()=>v.volume=1
  synth.speak(u)
 })
 v.addEventListener('pause',clear)
 v.addEventListener('emptied',()=>{clear();spoken=false})
}
const priorityMJ=[26,27,4,9,14,11,13,19,21,22,10,25,20,24,15,2,7,6,18,17,8,16,3,23,5,12,1]
function sceneMJ({i,r,tile,self},m){
 const names=r.rows.map(x=>x[0]),has=(...a)=>a.some(n=>names.includes(n))
 const a=m.h[i].concat(m.open[i].flat()),theme=localStorage.mjTheme
 const tests={26:has('天和','天胡'),27:has('地和','地胡'),4:has('十三幺','国士无双'),9:has('纯正九莲','纯正九莲宝灯','九莲宝灯'),14:has('大四喜')||has('小四喜')&&count(a,30)===2,11:has('大三元'),13:has('绿一色'),19:has('字一色'),21:has('四暗刻'),22:has('八仙过海'),10:has('花和','花胡'),25:self&&has('杠上开花','杠上花','岭上开花'),20:has('海底捞月','妙手回春'),24:has('金钩钓'),15:has('豪华七对','七对','七对子'),7:has('一条龙','一气通贯'),6:has('清一色')&&a.every(t=>t>=18&&t<27),18:has('清一色')&&a.every(t=>t<9),17:has('混一色'),8:has('碰碰和','碰碰胡','对对和','对对胡'),3:has('连六'),23:has('平和','平胡'),12:has('单钓将','单调将'),1:true}
 tests[5]=tests[12]&&tile===18&&count(m.h[i],18)===2
 let id=priorityMJ.find(n=>tests[n])
 const alt={9:'纯正九莲',14:'小四喜',15:'豪华七对',20:'妙手回春'}[id]
 const variant=alt&&(has(alt)||id===9&&has('纯正九莲宝灯'))
 if(!variant&&id===15&&theme==='rain')id=2
 if(id===8&&theme==='bell')id=16
 return clips.find(c=>c.key==='FX'+String(id).padStart(2,'0')+(variant?'-'+alt:''))
}
const showMJ=createVictoryGate()
let serialMJ=0
function finaleMJ(m,j,self,res,done){
 const winners=game===5?m.results:[{i:j,self,r:res,tile:self?m.newTile:m.last[1]}]
 if(!winners.length||game!==5&&j<0)return done()
 const picks=winners.map(w=>({w,c:sceneMJ(w,m)})).sort((a,b)=>priorityMJ.indexOf(+a.c.id.slice(2))-priorityMJ.indexOf(+b.c.id.slice(2)))
 const {w,c}=picks[0]
 warmMJ('../'+c.src)
 closeLens(true)
 if(modal.open)modal.close()
 const d=document.createElement('dialog')
 d.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#101b18;color:#ffe5ac;text-align:center'
 d.oncancel=e=>e.preventDefault()
 document.body.append(d);d.showModal()
 const label=winners.map(x=>seats[x.i]+' '+(x.self?'自摸':'胡牌')).join('　')+'　·　'+seats[w.i]+' '+(w.tile!=null?tn(w.tile):'')
 d.innerHTML='<div style="margin-top:41vh">'+label+'</div>'
 setTimeout(()=>showMJ({eventId:String(++serialMJ),host:d,src:'../'+c.src,seconds:c.seconds,current:()=>M===m,clip:c,label,settle:()=>{d.close();d.remove();done()}}),180)
}
