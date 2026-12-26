// 每间屋子的近声与室外声分离，切馆时淡出旧声场。
let bed;
function ambience(i){
 if(!bus||localStorage.mahjongQuiet==="1"||bed?.id===i)return;
 const now=ctx.currentTime;
 if(bed){
   clearTimeout(bed.timer);
   bed.g.gain.setTargetAtTime(0,now,.095);
   for(const source of bed.nodes)source.stop(now+.55)
 }
 const g=levelNode(ctx),nodes=new Set(),room=bed={id:i,nodes,g};
 g.gain.value=0;g.gain.setTargetAtTime(.28,now,.38);g.connect(bus);
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=noise.getChannelData(0);
 for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;
 function voice(freq,end,seconds,level,side,offset=0,q=0,attack=.005){
   const s=q?ctx.createBufferSource():ctx.createOscillator(),v=levelNode(ctx),pan=ctx.createStereoPanner();
   const at=ctx.currentTime+offset;
   let pitch=s.frequency;
   if(q){
     s.buffer=noise;s.loop=true;
     const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=q;pitch=f.frequency;s.connect(f).connect(v)
   }else s.connect(v);
   pitch.setValueAtTime(freq,at);pitch.exponentialRampToValueAtTime(end,at+seconds);
   pan.pan.value=side;v.connect(pan).connect(g);
   v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(level,at+attack);
   v.gain.exponentialRampToValueAtTime(.00001,at+seconds);
   nodes.add(s);s.onended=()=>nodes.delete(s);s.start(at);s.stop(at+seconds+.01)
 }
 const air=[560,410,180,630,250,950][i];
 const rustle=(freq,duration,amp,x,t=0)=>voice(freq,freq*.68,duration,amp,x,t,.85,duration*.18);
 function passing(){
   if(bed!==room)return;
   const x=Math.random()*1.7-.85;
   rustle(air,10,.045,-x);
   switch(i){
    case 0: // 竹筒落水，木节回响
     voice(795,1600,.088,.05,x);voice(1140,1960,.12,.023,x,.26);
     voice(289,205,.23,.078,x,.76);rustle(2100,.19,.12,x,.755);break;
    case 1: // 托碟轻碰、倒茶
     for(const d of [0,.115,.53]){voice(1820,1811,.28,.032,x,d);voice(3350,3290,.18,.015,x,d)}
     rustle(3500,2.3,.055,x,1);for(let j=0;j<17;j++)voice(410+Math.random()*200,900,.063,.013,x,1+j*.063);break;
    case 2: // 赛场翻页、按键和铅笔
     rustle(3000,.56,.044,x);for(let j=0;j<6;j++)rustle(5600,.14,.033,x,.84+j*.159);
     voice(632,342,.06,.037,-x,2.4);break;
    case 3: // 骑楼外机车经过，摊档铁铲
     voice(91,139,2.2,.044,-x,0,2,.85);voice(133,70,3.5,.068,x,1.1,3,.4);
     for(const d of [2,2.2,2.75]){rustle(2160,.27,.09,-x,d);voice(885,840,.19,.027,-x,d)}break;
    case 4: // 灯管交流声与隔桌理牌
     voice(100,100,7,.018,.1,0,0,.28);
     for(let j=0;j<14;j++){const d=Math.random()*.93;rustle(1440,.07,.14,x,d);voice(695+Math.random()*225,529,.062,.044,x,d)}break;
    case 5: // 林梢鸟鸣、盖碗轻刮
     for(let j=0;j<3;j++)voice(2380-j*230,3160-j*170,.19,.018,-x,j*.2,0,.05);
     voice(2550,3170,.55,.075,x,1.45,8,.17);voice(2210,2208,.42,.036,x,1.73);break;
   }
   room.timer=setTimeout(passing,3800+Math.random()*3100)
 }
 passing()
}
