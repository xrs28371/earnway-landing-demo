// 胡牌画卷。世界坐标以屏幕短边的百分之一为一寸。
const Verse=(()=>{
 const book=new Map();
 const add=(name,story,sound,draw)=>book.set(name,{name,story,sound,draw});
 const alias={
 四风会:'大四喜',小四风会:'小四喜',碰碰和:'碰碰胡',七対子:'七对',国士無双:'十三幺',国士無双十三面:'十三面听',九蓮宝燈:'九莲宝灯',純正九蓮宝燈:'纯正九莲',四暗刻単騎:'四暗单骑',緑一色:'绿一色',嶺上開花:'杠上开花',海底摸月:'海底捞月',河底撈魚:'河底捞鱼',槍槓:'抢杠和',門前清自摸和:'门清自摸',三槓子:'三杠',四槓子:'四杠',清老頭:'清幺九',混老頭:'混幺九',一気通貫:'一气通贯',三色同順:'三色三同顺',三色同刻:'三同刻',混全帯幺九:'混全带幺',純全帯幺九:'纯全带幺',断幺九:'断幺',ダブル立直:'双立直',一発:'一发',拔北:'北风',底台:'底台',场风:'圈风刻',門風:'门风刻',圈风:'圈风刻',门风:'门风刻',根:'有根'
 };
 const fallback=['立直','基本胡','无番和','底台','三番起胡','平胡'];
 function identify(rows,self,mode,state,seat,faces){
   let best=-1, title=fallback[mode];
   const offer=(n,p)=>{if(book.has(n)&&p>best){title=n;best=p}};
   for(const [raw,n] of rows){
     let key=raw.split(/[ ·×]/)[0];
     if(key.startsWith('場風'))key='圈风刻';
     if(key.startsWith('自風'))key='门风刻';
     if(key.startsWith('翻牌'))key='箭刻';
     key=alias[key]||key;
     offer(key,(key==='花牌'||key==='北风'?0:n)+(key==='底台'||key==='平胡'||key==='基本胡'?-1:0))
   }
   if(state){
     const closed=state.open[seat].every(g=>g.closed);
     if(self&&closed&&mode!==5)offer('门清自摸',2.5);
     if(mode===4&&rows.reduce((s,r)=>s+r[1],0)===3)offer('三番起胡',2.9);
     if(mode===3&&state.source==='flower-replacement'&&self)offer('花上开花',6);
     if(mode===5&&state.out.length===3)offer('三家血战',.9);
     if(mode===1){
       const suits=new Set(faces.filter(x=>x<27).map(x=>Math.floor(x/9)));
       const counts=Array.from(new Set(state.h[seat]),x=>state.h[seat].filter(t=>t===x).length);
       if(!suits.size)offer('字一色',10);
       if(suits.size===1)offer(faces.some(x=>x>=27)?'混一色':'清一色',3.75);
       if(counts.filter(x=>x===2).length===1&&counts.every(x=>x===2||x===3))offer('碰碰胡',3.5)
     }
     if(self&&state.source==='kong-replacement')offer('杠上开花',9);
     if(!state.w.length&&state.source!=='kong-replacement'&&state.source!=='flower-replacement')offer(mode===2&&self?'妙手回春':mode===0&&!self?'河底捞鱼':'海底捞月',8.5);
     if(state.rob&&!self)offer('抢杠和',10)
   }
   return title
 }
 let canvas,c,w,h,r,u,power,theme,active,grain;
 const tau=Math.PI*2, sin=Math.sin,cos=Math.cos,rand=i=>.5+.5*sin(912.477*i+23.25),cl=v=>Math.max(0,Math.min(1,v)),smooth=v=>cl(v)**2*(3-2*cl(v)),go=(a=0,b=.55)=>smooth((u-a)/(b-a)),out=(a=.78)=>go(a,1);
 const ink='#152634',snow='#fff5d5',gold='#ffd077',red='#c43d20',teal='#338885',jade='#12494d';
 const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n,rand(i))};
 const inFrame=(x,y,s,angle,f,sy=s)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy);f();c.restore()};
 function alpha(a,f){c.save();c.globalAlpha*=cl(a);f();c.restore()}
 function oval(x,y,a,b,col,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),angle,0,tau);c.fill()}
 function box(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function line(col,width,...points){c.strokeStyle=col;c.lineWidth=Math.max(.01,width);c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke()}
 function path(d,col,pen,size=.25){const q=new Path2D(d);if(col){c.fillStyle=col;c.fill(q)}if(pen){c.strokeStyle=pen;c.lineWidth=size;c.stroke(q)}}
 function gradient(y1,y2,...colors){const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function sky(...colors){box(-w,-h,2*w,2*h,gradient(-h,h,...colors))}
 function glow(x,y,a,col,k=1){if(a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,col);g.addColorStop(1,col+'00');alpha(k,()=>oval(x,y,a,a,g))}
 function ring(x,y,a,b,col,s=.15,end=tau){c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),0,0,end);c.strokeStyle=col;c.lineWidth=s;c.stroke()}
 function moon(x,y,a,col=snow){glow(x,y,a*2.8,col,.33);oval(x,y,a,a,col);ring(x,y,a*1.06,a*1.06,col,.07)}
 function glyph(ch,x,y,size,col,angle=0){
   inFrame(x,y,1,angle,()=>{c.font=size+'px seal,MaShan,serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,0)})
 }
 function title(x,y,col,size=13,angle=0,vertical=false,start=.23){
   const text=theme.name;
   size=Math.min(size,1.75*(vertical?h-Math.abs(y):w-Math.abs(x))/text.length);
   const light=col!==ink&&col!==jade;
   inFrame(x,y,1,angle,()=>{
     c.shadowBlur=r*(light?1.6:.3);c.shadowColor=light?'#080d15':'#fff0cd';
     each(text.length,i=>{
       const d=(i-(text.length-1)/2)*size*.98,v=go(start+i*.036,start+.19+i*.036);
       alpha(v,()=>glyph(text[i],vertical?0:d,(vertical?d:0)+size*(1-v)*.6,size*(1+.35*(1-v)),col,(rand(i)-.5)*.12))
     })
   })
 }
 function ridge(y,height,col,seed=1,step=.55){
   c.beginPath();c.moveTo(-w,h);
   const pos=x=>y-height*(.47+.31*sin(seed+x*.091)+.16*cos(seed*9+x*.31)+.054*sin(x*1.29)+.029*sin(14*x));
   for(let x=-w;x<=w+step;x+=step)c.lineTo(x,pos(x));
   c.lineTo(w+step,h);c.fillStyle=gradient(y-height,y+height*.45,col,col+'00');c.fill();
   each(85,(i,q,t)=>{const x=w*(2*q-1);alpha(.12,()=>line(col,.18,x,pos(x),x-height*.36*t,pos(x)+height*t*.56))})
 }
 function water(y,a,col,x=0){
   each(130,(i,q,t)=>{const dy=y+q*(h-y),cx=x+sin(i*91+u*3)*a*(.26+q);alpha(.65*t,()=>oval(cx,dy,(.3+rand(2*i)*2)*(1+q),.05+.15*t,col))})
 }
 function boat(x,y,a=1,col=ink){inFrame(x,y,a,-.025*sin(10*u),()=>{
   path('M-12 -2 Q-6 0 12 -2 Q9 1 6 1 H-7Z M-5 -1 Q-4 -8 3 -4 L5 -1Z',col);
   line(col,.22,-1,-1,-1,-17);path('M-1 -16 Q9 -9 6 -4 L-1 -5Z',snow,col,.12);
   line(col,.25,-8,-2,-13,3);oval(-7,-4,.62,.62,col);line(col,.82,-7,-3,-7,-1)
 })}
 function flock(x,y,s=1,n=6,col=ink){each(n,(i,q,t)=>inFrame(x+i*s*4,y+(i%2?1:-1)*s*6*t,s*(.5+t),.15*sin(i+u*9),()=>{
   const wing=1.7*sin(u*19+i);path('M-2 '+wing+' Q-1 -1 0 0 Q1 -1 2 '+wing+' Q1 0 0 .6 Q-1 0 -2 '+wing,col)
 }))}
 function bloom(x,y,a,col,rot=0,n=10){
  inFrame(x,y,a,rot,()=>{
   for(let j=0;j<3;j++)each(n,(i,q,t)=>inFrame(0,0,1-j*.23,q*tau+j*.25,()=>{
     path('M0 0 C-.43 -.48 -.33 -.85 0 -1 C.35 -.83 .35 -.42 0 0',gradient(-1,0,col,j===0?'#851638':'#f85955'),snow,.008);
     line('#fff4b787',.008,0,-.04,0,-.9)
   }));
   oval(0,0,.13,.13,gold);each(16,(i,q,t)=>oval(.2*cos(tau*q),.2*sin(tau*q),.028,.028,snow))
  })
 }
 function leaves(n,col,dy=1){each(n,(i,q,t)=>{const x=w*(2*q-1)+6*sin(u*8+i),y=dy*h*((t*2+u*1.9)%2-1);oval(x,y,1.1+t,.23+.42*t,col,i+u*4)})}
 function reed(x,y,s=1,col=ink){
   inFrame(x,y,s,.085*sin(x+u*5),()=>each(7,i=>{
     const j=-9*i;line(col,.8,0,j,0,j-8.75);
     inFrame(0,j,1,i%2?-.35:.6,()=>each(6,(m,q,t)=>oval(2+m,j*.02-m*.5,3+2*t,.48,col,-.9+q*1.33)))
   }))
 }
 function tower(x,y,s,col=ink,n=5){
   inFrame(x,y,s,0,()=>{each(n,(i,q)=>inFrame(0,-i*5,1-q*.54,0,()=>{
     box(-6,-5,12,5,col);path('M-12 -7 Q-9 -4 0 -10 Q9 -4 12 -7 Q9 -3 0 -4 Q-9 -3 -12 -7',col);
     each(7,k=>box(-5+k*1.53,-3,.58,1.5,k%3?gold:'#f58943'))
   }));line(col,.35,0,-5*n,0,-5*n-6)})
 }
 function lantern(x,y,s,col=red,mark=''){
   inFrame(x,y,s,.14*sin(7*u+x),()=>{
    line('#b46933',.12,0,-300,0,-5);glow(0,0,14,'#f9692d',.47);
    oval(0,0,4.8,6,gradient(-6,6,'#761521',col,'#852630'));glow(0,0,5.7,'#ffdb66',.95);
    each(5,i=>ring(0,0,.82+i,6,'#71211c87',.1));
    box(-2,-6.4,4,1,gold);box(-2,5.4,4,1,gold);each(9,i=>line(i%2?gold:col,.14,0,6,i*.18-.7,10+sin(i)));
    if(mark)glyph(mark,0,0,5,ink)
   })
 }
 function stars(n=230){each(n,(i,q,t)=>{const x=w*(2*q-1),y=h*(2*t-1);alpha(.5+.45*sin(i+u*9),()=>oval(x,y,.04+.23*rand(i*17),.15,snow))})}
 function star(x,y,s,col=snow){glow(x,y,7*s,col,.53);inFrame(x,y,s,u*.6,()=>path('M0 -3 L.28 -.32 L2 0 L.28 .32 L0 3 L-.28 .32 L-2 0 L-.28 -.32Z',col))}
 function waves(base,col,n=23){
   each(n,(i,q,t)=>{let d=base+q*(h-base),freq=.073+.033*t;
    c.beginPath();for(let x=-w;x<=w+1;x+=.75)c.lineTo(x,d+(1+q)*sin(x*freq+q*13-u*9)+.52*sin(2*x*freq+u*7));
    c.lineTo(w,h+5);c.lineTo(-w,h+5);c.fillStyle=gradient(d-2,d+6,col,'#08152e38');c.fill();c.strokeStyle=snow+'77';c.lineWidth=.09;c.stroke()
   })
 }
 function fish(x,y,s,a,col=red){inFrame(x,y,s,a,()=>{
   const k=sin(32*u+x*.04)*4;
   path('M-5 0 Q-10 '+k+' -12 '+(k-4)+' Q-10 '+k+' -12 '+(k+4)+' Q-9 '+k+' -5 0',col);
   path('M-6 0 Q1 -4 5 0 Q1 4 -6 0',gradient(-2,2,snow,col,'#96332d'));oval(3,-.3,.32,.32,ink);
   each(5,i=>ring(i-2,0,.77,1.25,snow+'88',.085))
 })}
 function wheel(x,y,s,n,col){inFrame(x,y,s,u*2,()=>{ring(0,0,1,1,col,.016);ring(0,0,.93,.93,col,.006);each(n,(i,q)=>inFrame(0,0,1,q*tau,()=>{line(col,.012,0,-.75,0,-1);oval(0,-.68,.04,.12,col)}))})}
 function dragon(x,y,s,a,col,phase=0){
  inFrame(x,y,s,a,()=>{
   for(let i=105;i>=0;i--){
    const t=i/105,dx=-t*78,dy=10*sin(t*11+u*6+phase),size=3.65*(1-t*.91);
    oval(dx,dy,size,size,gold);oval(dx,dy+.1,size*.92,size*.95,col);ring(dx,dy,size*.67,size*.77,gold,.083);
    line(gold,.16,dx,dy-size*.7,dx-2,dy-size*1.54)
   }
   inFrame(0,10*sin(u*6+phase),1,.24*cos(u*6),()=>{
    each(7,(i,q)=>path('M-2 -1 Q-9 '+(-6+10*q)+' -16 '+(-7+13*q+2*sin(17*u+i)),null,gold,.25));
    path('M-1 -2 L-7 -8 L-8 -11 M-6 -7 L-12 -8 M-2 -2 L-11 -4 L-15 -9 M-10 -4 L-15 -4',null,gold,.54);
    path('M-4 -2 L-9 -8 L-2 -4 L-3 -9 L1 -4 L5 -2 L9 -1 L9 1 L3 2 L8 3 L0 4 L-4 2Z',col,gold);
    path('M1 0 L4 1 L6 .6 L5 2 L1 2Z','#711321');path('M4 1 L4.3 2.3 L5 .92Z',snow);oval(2,-1,1,.63,snow);oval(2.4,-1,.33,.54,ink);
    path('M7 0 Q19 6 16 -6 Q13 -9 12 -5 M6 1 Q16 12 4 10',null,gold,.21)
   })
  })
 }
 function paint(name,t,strength=1,mode=2){
   if(!canvas){
    canvas=document.createElement('canvas');canvas.id='verse';canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;pointer-events:none';
    c=canvas.getContext('2d');
    const paper=document.createElement('canvas');paper.width=paper.height=192;
    const brush=paper.getContext('2d'),tex=brush.createImageData(192,192);
    for(let j=0;j<tex.data.length;j+=4){
     tex.data[j]=tex.data[j+1]=tex.data[j+2]=Math.random()>.5?255:0;tex.data[j+3]=Math.random()*22
    }
    brush.putImageData(tex,0,0);grain=c.createPattern(paper,'repeat')
   }
   if(!canvas.isConnected)document.body.append(canvas);
   const ratio=Math.min(devicePixelRatio,1920/Math.max(innerHeight,innerWidth));
   const W=Math.round(innerWidth*ratio),H=Math.round(innerHeight*ratio);
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   r=Math.min(W,H)/100;w=W/r/2;h=H/r/2;u=t;theme=book.get(name);power=strength;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
   c.save();c.translate(W/2,H/2);c.scale(r,r);c.lineCap='round';c.lineJoin='round';
   const zoom=1+power*(.13*(1-go(0,.27))+.08*out()+.025*sin(u*8)**2);
   c.scale(zoom,zoom);
   theme.draw();
   c.restore();
   c.fillStyle=grain;c.fillRect(0,0,W,H);
   const vig=c.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)/2);
   vig.addColorStop(.42,'#0b091100');vig.addColorStop(1,'#06082188');c.fillStyle=vig;c.fillRect(0,0,W,H);
   canvas.style.opacity=go(.015,.155)*(1-out(.81));
   canvas.style.clipPath=[
     'inset(0 '+(1-go(0,.18))*50+'%)',
     'circle('+(go(0,.24)*74)+'% at 50% 50%)',
     'inset('+(1-go(0,.16))*50+'% 0)',
     'inset('+(1-go(0,.19))*100+'% 0 0)',
     'inset(0 '+(1-go(0,.17))*100+'% 0 0)',
     'ellipse('+go(0,.24)*85+'% '+go(0,.16)*83+'% at 50% 50%)'
   ][mode]
 }
 function clear(){cancelAnimationFrame(active);canvas?.remove()}
 function play(f){
   clear();
   const result=game===5?M.results.at(-1):M.summary;
   const {rows,total}=result.r||result.res;
   const name=identify(rows,result.self,game,M,f.seat,f.faces);
   const strength=Math.min(1,.29+total/[14,5,88,16,10,5][game]+(/大四喜|大三元|十三幺|九莲|四暗刻|字一色/.test(name)?.42:0));
   f.verse=name;f.strength=strength;
   playCue('画卷',0,book.get(name).sound,0,strength);
   let start=performance.now(), peak=false;
   const advance=now=>{
    let v=cl((now-start)/scores.胡);
    // 主线程错过高潮时仍提交完整画幅，下一帧再收束。
    if(!peak&&v>=.55){peak=true;v=Math.min(.64,v)}
    if(v===1){clear();return}
    paint(name,v,strength,game);active=requestAnimationFrame(advance)
   };
   advance(start)
 }
 function preview(input,t=.66){
   clear();
   const name=identify([[input,8]],false,2);
   if(name!==input)throw Error(input+' → '+name);
   paint(name,t);
   const {sound,story}=book.get(name);playCue('画卷',0,sound,0,1);return {name,sound,story}
 }
 add('清一色','泼墨晕开群山，雁过孤舟，卷尾留白','风0/630/-6 羽430/1750/2 磬953/414/5',()=>{
   sky('#d1d8c8','#fff7dc','#ece1c7');
   moon(-w*.46,-h*.51,9*go(.12,.51),'#bd4731');
   each(5,(i,q)=>ridge(h*(.16+q*.96)+46*(1-go(i*.065,.44+i*.066)),h*(.84-.29*q),['#91a5a3','#738e91','#52717a','#365664','#102934'][i],i*6+u*(q+.1)));
   water(h*.4,12,'#365664',-w*.46);
   boat(-w*.57+u*w*.57,h*.63,1.15);flock(-w*.85+u*1.05*w,-h*.54,1,8);
   title(w*.54,-h*.18,ink,16,.07,true);
   alpha(out(.8),()=>sky('#fffaed','#d8d6c3'))
 });
 add('大四喜','春樱、夏竹、秋枫、冬雪依次转入天盘，四季合璧','风0/421/-6 竹303/1300 羽602/860/6 铃915/1934/-2 雷1150/98 磬1200/510',()=>{
   sky('#161426','#231c36');
   const a=tau*(go(0,.73)-1)*.46+out()*.94;
   each(4,(i,q)=>{
    c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,3*(h+w),q*tau+a,(q+.25)*tau+a+.002);c.closePath();c.clip();
    if(i===0){sky('#0b1e37','#a0c5dc');ridge(h,1.27*h,snow,5);leaves(95,snow)}
    if(i===1){sky('#fbc954','#8a2024');ridge(.97*h,h,'#5e2430',21);leaves(115,'#ffa32a');reed(-31,53,1,'#9a3113')}
    if(i===2){sky('#f7b0ad','#ffe3cb');each(13,(k,q,t)=>bloom(-w*t,-h*q,5+q*5,'#fff1dc',u+k,5))}
    if(i===3){sky('#07766d','#d9f178');each(9,(k,q)=>reed(w*q,12,.76+q,jade));leaves(40,'#ccfa9f')}
    c.restore()
   });
   inFrame(0,0,1,a,()=>each(4,(i,q)=>line(gold,.33,0,0,200*cos(tau*q),200*sin(tau*q))));
   oval(0,0,22,22,'#191626ed');wheel(0,0,21.6,36,gold);oval(0,0,12,12,ink);
   each(4,(i,q)=>glyph('冬秋春夏'[i],15*cos(a+q*tau+.79),15*sin(a+q*tau+.79),4.6,gold));
   title(0,0,snow,7.4)
 });
 add('十三幺','银河旋卷，十三主星连成斗柄，向天际散落','潮0/208/-6 雨114/3060 风472/980/6 铃810/1970/2 磬990/630 雷1310/118',()=>{
   sky('#060622','#142350','#663865');
   stars(560);
   inFrame(0,0,1,-.32-u*.23,()=>{
    each(83,(i,q,t)=>glow((q-.5)*w*3,4*sin(q*12)+t*10,10+9*t,i%3?'#69a4f8':'#f487ff',.16));
    each(540,(i,q,t)=>oval((q-.5)*w*3,(t-.5)*rand(i+333)*34,.11,.17,snow));
    let prev;
    each(13,(i,q,t)=>{
     const x=(q-.47)*w*1.68,y=8*sin(q*8)+6*t-3+out(.71)*h*(t-.5)*4;
     alpha(go(.02+i*.027,.23+i*.026),()=>{if(prev)line('#97eaff',.12,...prev,x,y);star(x,y,.82+t)});
     prev=[x,y]
    })
   });
   ridge(h*1.15,h*.55,'#060b24');title(0,.47*h,snow,15,-.12)
 });
 add('杠上开花','四枝破土，重瓣牡丹由芯向外盛开，花瓣飞离牌桌','竹0/956 雨236/2470 弦442/712/-6 铃744/1836/6 磬1120/612 羽1450/500',()=>{
   sky('#1a101d','#60263a','#2b1624');
   each(4,(i,q,t)=>{
    const x=(q-.375)*w*2,y=h*(t-.5)*1.27;
    line('#b8b75c',.55,x*.55,h,x,Math.max(y,h*(1-2*go(0,.29))));
    each(6,(j,v)=>oval(x*.8+(j%2?5:-5),y+v*38,8,2.7,j%2?'#386752':'#608344',j%2?-.6:.7));
    bloom(x,y,(15+4*t)*go(.07+i*.08,.3+i*.08)*(1+out(.76)),i%2?'#fff3d4':'#ff8a7e',q+u*.42)
   });
   leaves(54,'#ffa9ab',-1);title(0,h*.05,snow,17,-.09)
 });
 add('碰碰胡','两面朱鼓对击，锤落鼓皮，铜纹带着震波散开','风0/268 鼓260/120/-7 鼓488/159/7 鼓682/102 雷936/112 竹1290/1630',()=>{
  sky('#240e16','#9a3020','#2c101b');
  each(2,i=>{const s=i?1:-1,x=s*(w*(1.22-.76*go(i*.1,.38+i*.1))+.66*sin(u*65));
    inFrame(x,0,1+s*.1,s*.24,()=>{oval(0,0,24,34,red);oval(0,0,21,31,gradient(-31,31,gold,'#8c421d'));each(36,(k,q)=>oval(22*cos(q*tau),32*sin(q*tau),.6,.6,snow));each(6,(j,q)=>ring(0,0,28*q,42*q,gold,.13));
    line(ink,1.6,s*24,-47,0,4*sin(17*u));oval(0,4*sin(17*u),3,3,red)})
  });
  each(6,(i,q)=>ring(0,0,(q+u)%1*57,(q+u)%1*57,gold,.18));title(0,0,snow,19,.06,true)
 });
 add('七对','七双锦鲤分水相迎，交尾成环，衔走水月','潮0/577 铃216/2130/-7 雨359/3070 铃785/1520/6 羽1180/690 磬1450/820',()=>{
  sky('#093952','#018182','#0a3b4a');moon(0,0,15*go(.24,.51));
  each(7,(i,q)=>inFrame(0,0,1,tau*q+u*.37,()=>{
    const d=41-14*go(i*.025,.44)+20*out();fish(d,4,1.15,1.6,red);fish(d+9,-4,.95,-1.52,gold);
    ring(d,0,5+4*sin(u*8+i),5+4*sin(u*8+i),'#a9ffe78a')
  }));
  title(0,0,jade,12,-.15)
 });
 add('混一色','赭岩迎青潮，两色交汇成渡口，远塔入雾','潮0/395/5 风230/870/-7 磬960/343 羽1220/910',()=>{
   sky('#42374a','#fbb968','#724852');moon(-22,-23,11);ridge(8,43,'#a04628',7+u);tower(27,9,.84);
   waves(3,teal);boat(-w+1.44*w*u,18,1.31);title(-w*.36,-9,snow,15,-.07,true)
 });
 add('门清自摸','纸障子向两侧推开，孤月过竹，双扇重新闭合','羽0/468/-7 风87/1420/6 磬576/725 铃1170/2410',()=>{
   sky('#0c162a','#63969a');moon(0,-7,25);each(8,i=>reed((i%2?-1:1)*(19+Math.floor(i/2)*w*.17),h+13,1.14));
   const x=w*go(0,.44)*.71*(1-out(.69));
   each(2,i=>inFrame((i?1:-1)*x,0,i?1:-1,0,()=>{
    box(0,-h,w,2*h,gradient(-h,h,'#956741','#f2d9a2','#9a6435'));each(12,k=>box(k*9,-h,.54,2*h,ink));each(24,k=>box(0,k*10-h,w,.54,ink));box(0,-h,2,h*2,ink)
   },1));alpha(1-out(.68),()=>title(0,-7,ink,11,.05,true))
 });
 add('海底捞月','皓月沉入浪底，浪花托起月轮，水中碎影渐合','潮0/227 风309/860/-5 雨604/2660 磬891/317 潮1040/468/6',()=>{
   sky('#09132f','#1a526b','#f8a891');stars();const y=h*(.69-1.1*go(.04,.69)+out()*.5);
   moon(0,y,16);waves(1,'#246180');water(1,10,snow);fish(-43+u*53,18-15*sin(4*u),1.35,-.3,gold);title(0,4,snow,14,-.09)
 });
 add('大三元','赤、碧、白三龙穿云会首，口衔火珠，云海吞龙','雷0/77/-8 风190/634/7 鼓459/111 雷625/123/5 潮760/407 磬1113/358 铃1440/1389',()=>{
   sky('#1b0e30','#8d2b30','#2d1527');stars();each(3,(i,q)=>inFrame(0,0,1,q*tau+u*.5,()=>{
    const x=24+76*(1-go(.09*i,.37+.09*i))+out()*53;
    dragon(-x,0,1.26,.23,[red,teal,snow][i],i*2);
    moon(-x-9,-20,5,[red,teal,snow][i]);glyph('中發白'[i],-x-9,-20,6,i===2?red:snow,-q*tau-u*.5)
   }));glow(0,0,30,'#ff8c22');title(0,0,snow,10,-.04)
 });
 add('九莲宝灯','九盏莲灯次第点亮，托起金塔，顺流远去','风0/351 竹196/1112 铃287/2370/-8 铃532/1740/6 铃814/2030/2 磬1070/411 潮1073/630',()=>{
   sky('#110f30','#612151','#e26541');stars();moon(0,-21,18);tower(0,2,go(0,.37),ink,7);waves(1,'#682642');
   each(9,(i,q,t)=>{const x=w*(2*q-.89)*(1-out()),y=6+27*t-23*out();
    const s=go(i*.046,.21+i*.046);glow(x,y,14*s,'#ffac49');inFrame(x,y,1,0,()=>bloom(0,0,8*s,'#ffd488',u,8),.45);oval(x,y-3,1.06*s,2.8*s,snow)});
   title(0,-1,snow,13)
 });
 function leaf(x,y,s,a,col){inFrame(x,y,s,a,()=>{path('M0 0 Q-8 -5 0 -14 Q9 -3 0 0',col);line(gold,.094,0,0,0,-12);each(6,i=>line(gold,.036,0,-i*1.7,3,-i*1.7-2))})}
 function arch(x,y,s,col){
  inFrame(x,y,s,0,()=>{each(2,i=>{const a=i?1:-1;box(12*a-1.4,-33,2.8,36,col);box(12*a-2,-1,4,4,gold);line(gold,.17,a*12,0,a*12,-31)});
   box(-17,-28,34,2,col);box(-15,-23,30,1,col);path('M-22 -35 Q0 -31 22 -35 L18 -31 Q0 -28 -18 -31Z',col,gold)})
 }
 function bridge(x,y,s,col=ink){inFrame(x,y,s,0,()=>{
   path('M-47 4 Q0 -31 47 4 L47 8 Q0 -25 -47 8',col);
   each(25,(i,q)=>line(col,.49,94*q-47,69*q*(q-1)+5,94*q-47,69*q*(q-1)-1));path('M-47 -1 Q0 -36 47 -1',null,col,.45)
 })}
 function storm(col=snow){each(110,(i,q,t)=>{const x=w*(q*2-1),y=h*((u*6+t*2)%2-1);line(col,.081,x,y,x-1,y+3+t*4)})}
 function arrow(x,y,s,a,col=gold){inFrame(x,y,s,a,()=>{line(col,.34,-45,0,-2,0);path('M0 0 L-6 -2 L-5 0 L-6 2Z M-45 0 L-49 -2 H-43 L-40 0 L-43 2 H-49Z',col);glow(0,0,6,col)})}
 function mist(col=snow){each(20,(i,q,t)=>alpha(.1,()=>oval((t*2-1)*w+u*26-13,h*(q*2-1),34*t+22,t*4,col)))}
 function fire(x,y,s){glow(x,y,s*3,'#f35f21');each(11,(i,q,t)=>oval(x+sin(i*73)*s*.4,y-s*q,s*.25,s*(1+.38*sin(u*29+i)),i%3?'#ffc25a8f':snow,.2*sin(i+17*u)))}
 function city(col=ink){
  each(32,(i,q,t)=>{const x=w*(2*q-1),y=h*(.39-t*.65);box(x,y,w*.071,h*2,col);
   each(17,k=>{if(rand(i*k)>.28)box(x+.7,y+k*2+1,w*.03,.52,k%3?gold:teal)})})
 }
 add('绿一色','翡翠竹海抽节，翠鸟掠过，叶浪归根','竹0/1891 风129/890 羽663/2240/6 雨975/2200',()=>{
   sky('#146042','#c6dc81','#207361');each(25,(i,q,t)=>reed(w*(q*2-1),h+44*(1-go(q*.2,.54)),(1.1+t)*h/55,i%3?'#275f49':'#678c39'));mist();flock(w*(1-2*u),-19,1.58,4);leaves(68,'#b1dc63');title(0,0,snow,20,.11,true)
 });
 add('四杠','雷雨里四根金柱砸入大海，浪头翻卷','雷0/84 鼓183/197/-6 鼓363/142/5 鼓548/112 鼓704/89 潮842/431',()=>{
   sky('#161732','#635179','#ce7240');storm();each(4,i=>{const x=(i-1.5)*21,y=19-(h+35)*(1-go(.1*i,.12+.1*i));box(x-4,y-2*h,8,2*h,gradient(-h,y,'#713d32',gold,red));each(6,j=>ring(x,y-3-j*6,4,1,snow,.32));ring(x,19,12*go(.1*i,.61),3,snow)});waves(17,'#3a6380');title(0,-7,snow,22)
 });
 add('连七对','七双花灯穿桥相连，灯影顺流','铃0/2010 竹216/2080 铃597/1790 潮729/788 磬1110/527',()=>{
  sky('#19112c','#ad4948');bridge(0,20,1.56);each(7,(i,q)=>{let x=(q*2-.86)*w,y=24*q*(q-1)-18+u*8;lantern(x,y,1.22);lantern(x+4,y-17,.83,'#fea236')});water(18,w*.8,gold);title(0,13,snow,16,.04)
 });
 add('清幺九','雪山一峰映九峰，山脊飞白','风0/412 雨424/3190 磬851/871 风960/271',()=>{
   sky('#2f4160','#bfd5e8','#f8e9cd');moon(0,-27,12);each(9,(i,q)=>ridge(16+q*44,54-q*32,i%2?snow:'#71889d',i*5+u));leaves(132,snow);title(0,1,ink,16,-.07,true)
 });
 add('小四喜','春夏秋冬四扇风车，风止落梅','羽0/1573 风145/1100 竹534/2018 铃925/2490',()=>{
  sky('#f0cd97','#fae0b5');inFrame(0,0,42,3.8*go(0,.79),()=>each(4,(i,q)=>inFrame(0,0,1,q*tau,()=>path('M0 0 Q-.66 -.66 0 -1 L.59 -.47Z',[red,teal,'#e09013',jade][i]))));bloom(0,0,13*go(.35,.72),'#fff5b6',u,5);title(0,20,snow,14)
 });
 add('小三元','三色纸鸢掠过城楼，收线入云','风0/816 羽211/1732/-6 羽583/2115/4 竹912/1876 磬1312/1245',()=>{
  sky('#4e7581','#efc283');tower(0,h,1.42);each(3,(i,q)=>inFrame((i-1)*30,-h*(go(i*.08,.68)-.48)+5*sin(i*9+u*6),1,.23*sin(u*5+i),()=>{path('M0 0 Q15 16 0 22 T0 150',null,gold);path('M0 -12 L10 -3 L0 10 L-10 -3Z',[red,jade,snow][i],gold);glyph('中發白'[i],0,-2,9,i===2?ink:snow)}));title(0,10,snow,12)
 });
 add('字一色','东南西北成阵，三元印记压入金箔','竹0/1440 竹224/1731 弦492/380 鼓806/97 磬978/421',()=>{
  sky('#59231d','#a14029','#351219');each(7,(i,q)=>{let a=q*tau+go(0,.58)*1.5;inFrame(34*cos(a),34*sin(a),1,0,()=>{ring(0,0,10,10,gold,.2);glyph('東南西北中發白'[i],0,0,15,gold)})});wheel(0,0,22,32,gold);oval(0,0,13,13,'#65241a');title(0,0,snow,8,-.08)
 });
 add('四暗刻','四座暗塔依次亮窗，黑云蔽月','风0/194 鼓326/235 雷540/78 铃810/2103 风1008/366',()=>{
  sky('#070c25','#343452','#8b4449');moon(0,-21,21);each(4,(i,q)=>alpha(go(.09*i,.29+i*.1),()=>tower((i-1.5)*24,27,i%3?1.32:2,'#080d18',7)));mist(ink);storm('#aaacce');title(0,14,snow,17)
 });
 add('一色双龙会','双苍龙出峡争珠，沉回青峰','潮0/421/-8 雷211/86/6 风605/651 磬928/447',()=>{
  sky('#143948','#8bccc0');ridge(45,65,jade);each(2,i=>inFrame(0,0,1,i*Math.PI,()=>dragon(-12-74*(1-go(0,.52)),-14,1,.28,jade,i)));moon(0,0,9,gold);title(0,26,snow,12)
 });
 add('一色四同顺','四层白浪追逐东去帆影','潮0/304 潮218/660 羽677/1330 风1030/503',()=>{
  sky('#f6cf87','#215878');moon(24,-22,16);each(4,(i,q)=>{waves(-5+q*46,'#277183',6);boat(-w+u*w*1.6-i*9,-5+q*46,.75+q*.45)});title(-w*.58,-11,snow,12,-.05,true)
 });
 add('一色四节高','青竹破云四节，金叶逐节展露','竹0/831 竹214/1233 竹442/1673 竹709/1876 风973/638',()=>{
  sky('#042824','#256347');each(4,(i,q)=>{const y=37-22*i*go(0,.52);box(-2,y-21,4,20,'#7e9b41');leaf(0,y,2*go(i*.12,.27+i*.1),i%2?-1:1,gold)});leaves(33,'#94a15e');title(w*.51,0,snow,12,-.06,true)
 });
 add('一色四步高','四阶云梯升向日轮，鹤群穿云','风0/760 竹296/1701 羽568/914 磬1041/800',()=>{
  sky('#937963','#fff1cc');moon(19,-29,12,'#c43d20');each(4,i=>{const y=31-i*13*go(0,.6);const x=-46+18*i;
    path('M'+x+' '+y+' l9 -5 h22 l-9 5Z','#fff1cc',gold);
    box(x,y,22,h-y,gradient(y,h,ink,'#ac9877'));
    each(5,k=>line(gold,.12,x+1+k*4,y+2,x+1+k*4,h));
    line(gold,.42,x,y,x+22,y);
    each(7,j=>oval(x+j*3.5,y+15+sin(j*5+u*4)*2,7,2,'#fff3d952'))});mist();flock(43-u*89,-19,1.5);title(-22,-9,ink,11,-.3)
 });
 add('三杠','三声鼓开三重天门，门中起火','鼓0/161 鼓340/136 鼓605/106 雷796/93 风920/475',()=>{
  sky('#1e1626','#af4425');each(3,(i,q)=>arch(0,33,2.2-q*2+1-go(i*.12,.51),[ink,red,gold][i]));fire(0,32,10*go(.21,.76));title(0,-8,snow,17)
 });
 add('混幺九','暮色一舟，九盏渔火渐近','潮0/481 铃354/960 竹708/1730 风1129/424',()=>{
  sky('#2b2c55','#b93627');ridge(1,49,ink);waves(4,'#503548');each(9,(i,q,t)=>fire(w*(2*q-.9),8+t*24,1+u*1.6));boat(-w*.6+w*u,16,1.63);title(-22,-20,gold,16)
 });
 add('七星不靠','七曜各行其道，月蚀后重见星光','风0/180 铃184/2863 磬511/805 铃919/1903 风1128/675',()=>{
  sky('#050c28','#323b63');stars();glow(0,0,31,gold);oval(0,0,17,17,'#080f26');each(7,(i,q)=>{const a=q*tau+u*(i+1)*.18;ring(0,0,22+i*4,22+i*4,'#98bade62');star((22+i*4)*cos(a),(22+i*4)*sin(a),1.44)});title(0,0,snow,9)
 });
 add('全双刻','双鹤掠双塔，芦岸生双影','羽0/1259 羽290/1380 铃669/2091 磬958/625',()=>{
  sky('#9a7983','#fff1c6');each(2,i=>{tower((i?1:-1)*26,16,1.34);water(15,4,ink,(i?1:-1)*26)});flock(w*(1-u*1.8),-25,3.4,2);title(0,1,ink,11,.02,true)
 });
 add('一色三同顺','三列归雁横过晚霞，没入山坳','羽0/1281 羽203/1370 羽509/1590 风827/450',()=>{
   sky('#9c423c','#ffbb7e');ridge(50,48,ink);each(3,i=>flock(w*(1-1.9*u)+i*7,-33+17*i,1.62,8));title(0,24,snow,13,.09)
 });
 add('一色三节高','三座飞檐由雾中递升，铃声入夜','竹0/1834 铃213/1320 铃472/1616 铃754/2225',()=>{
   sky('#202a46','#d67a4f');moon(17,-25,14);each(3,i=>tower((i-1)*30,h-(14+i*8)*go(.07*i,.5),1.38,ink,4+i));mist();title(-16,0,snow,12,-.11,true)
 });
 add('全大','巨日跃出云海，金光吞没群峰','雷0/95 潮280/195 磬722/355 风977/572',()=>{
  sky('#761f26','#ffba5c');moon(0,6,7+42*go(0,.83),gold);ridge(h+9,35,red);flock(-w+u*w,-24);title(0,0,ink,25,.11)
 });
 add('全中','百步穿杨，三箭同心','弦0/496 羽212/1322 竹538/1880 磬791/790',()=>{
  sky('#200d12','#8a211c');each(7,(i,q)=>ring(0,0,8+i*6,8+i*6,gold,.4));each(3,i=>inFrame(0,0,1,i*tau/3,()=>arrow(-80*(1-go(.12*i,.32+.12*i)),0,1,0)));title(0,-13,snow,17)
 });
 add('全小','小荷初绽，鱼苗争食，花心合拢','雨0/2671 羽342/1855 铃687/2330',()=>{
  sky('#8cc2a6','#137067');each(8,(i,q)=>fish(31*cos(q*tau+u),31*sin(q*tau+u),.56,q*tau+u+1.57));bloom(0,0,22*go(0,.53)*(1-out()),snow,u,6);title(0,0,snow,14)
 });
 add('清龙','青龙穿云直上，独角挑落雨幕','风0/623 雷319/120 雨577/3200 潮1050/322',()=>{
   sky('#16344e','#64947c');storm();ridge(65,58,ink);dragon(3,h*(1-2.4*u),1.2,-1.29,teal);title(-20,0,snow,17,.12,true)
 });
 add('三色双龙会','赤龙青龙绕白月，落入三色海','鼓0/142 风147/470/-6 潮498/322/7 雷854/94 磬1113/570',()=>{
  sky('#341b47','#c86957','#288997');moon(0,-7,20);dragon(-23,-23,.95,u*1.2,red);dragon(23,17,.95,3.14+u*.95,teal);waves(26,'#337385');title(0,-7,ink,11,.07,true)
 });
 add('一色三步高','三盏天灯拔地，缘山势升空','羽0/750 竹261/1034 铃631/2293 风1029/489',()=>{
  sky('#0f1538','#c45436');stars();ridge(h+4,42,ink);each(3,i=>lantern((i-1)*27,h*(1.5-2*u)-i*15,2.2,red,'福'));title(0,23,snow,13)
 });
 add('全带五','五瓣梅花迎雪齐开，红蕊落纸','风0/951 雨204/3480 铃733/1991',()=>{
   sky('#a9baba','#f5e4c7');line(ink,2,-w,h,0,0,23,-38);each(5,(i,q)=>bloom(22*sin(i*8),q*72-31,13*go(.05*i,.5),red,u+i,5));leaves(102,snow);title(w*.55,0,ink,15,.04,true)
 });
 add('三同刻','三塔钟鸣，波纹自山间回荡','磬0/450/-7 磬300/480/7 磬600/430 风1020/413',()=>{
  sky('#304154','#e08142');ridge(36,65,ink);each(3,i=>{tower((i-1)*32,17,1.25);ring((i-1)*32,-12,32*go(.12*i,.8),13*go(.12*i,.8),gold)});title(0,23,gold,17)
 });
 add('三暗刻','暗夜三舟潜渡，云隙透出星光','潮0/172 羽200/623 风418/412 雨736/2750',()=>{
   sky('#08071b','#364477');stars();waves(-3,'#132e42');each(3,i=>boat(w*(u*1.57-1.36)+i*29,4+i*12,.81));mist(ink);title(0,-19,snow,15,-.08)
 });
 add('全不靠','鹤散云边，孤峰无所依','羽0/780 风200/323 羽675/1665 雨822/3038',()=>{
   sky('#658497','#eef3ce');ridge(h+8,41,jade);each(9,(i,q,t)=>flock((2*q-1)*w*u*1.6,(t-.5)*h*2*u,2,1));title(0,0,ink,16,-.16,true)
 });
 add('组合龙','三道龙影合拢为一，奔向日轮','竹0/1840 潮244/655 鼓519/148 雷872/118',()=>{
  sky('#242b52','#b5582f');moon(31,-19,12);each(3,i=>dragon(w*(u*1.4-.58),(i-1)*36*(1-go(0,.76)),.86,-.3,[teal,red,gold][i],i));title(-11,20,snow,14)
 });
 add('大于五','五轮铜环越山脊，日脚西垂','鼓0/142 竹305/1920 磬622/525',()=>{sky('#cb6b28','#661c22');ridge(35,65,ink);each(5,i=>wheel(-39+i*17,22-i*12*go(),9,9,gold));title(13,21,snow,14)});
 add('小于五','五滴秋雨从檐间坠入池塘','雨0/2360 铃511/2407 潮661/612',()=>{sky('#30515f','#79bfc1');tower(-32,-5,1.65);each(5,(i,q,t)=>{const y=32*t,x=70*q-25;oval(x,y-97*(1-go(i*.1,.2+i*.1)),.6,2,snow);ring(x,y,17*go(.1*i,.72),4,snow)});title(16,-14,snow,13)});
 add('三风刻','三股风卷竹叶，掠过城关','风0/315/-8 风315/1160 风604/545/6',()=>{sky('#164850','#f9b666');arch(0,35,1.8,ink);each(3,i=>inFrame(0,0,1,i*tau/3+u*4,()=>leaf(0,-11,2,-.6,gold)));leaves(59,'#ddd087');title(0,0,snow,11)});
 add('花龙','花影串成长龙，回首吐芳','羽0/620 雨317/2170 铃546/1680 磬947/771',()=>{sky('#320d31','#944138');dragon(32,-4,1.22,.09,red);each(12,(i,q)=>bloom(19-q*68,9*sin(10*q+u*6),go(i*.02,.6)*4,snow,q,5));title(0,-23,snow,18)});
 add('推不倒','山塔倒映上下互换，水镜不破','雷0/76 潮302/430 磬799/461',()=>{sky('#7d4c38','#ffd493','#7d4c38');inFrame(0,0,1,Math.PI*go(.05,.83),()=>each(2,i=>inFrame(0,0,1,Math.PI*i,()=>{tower(0,0,1.35);moon(-24,-24,9,red)})));oval(0,0,18,8,'#281413dc');title(0,0,gold,10)});
 add('三色三同顺','三列彩灯沿廊同升，灯火合成一线','竹0/980 竹286/1880 铃563/2222',()=>{sky('#32132b','#784232');each(3,i=>each(7,j=>lantern((j-3)*14,30-i*22-u*16,1,[red,teal,'#f6bb37'][i])));title(0,6,snow,12)});
 add('三色三节高','三色莲台步步托起明珠','铃0/1260 竹562/1920 磬830/690',()=>{sky('#0d2139','#4d4576');each(3,i=>inFrame(0,30-i*18*go(),1,0,()=>bloom(0,0,32-i*4,[teal,red,snow][i],u),.36));moon(0,-16*go(),10);title(0,7,snow,14)});
 add('无番和','白纸无字，清舟独过，苇影入画','风0/820 潮358/699 羽883/1332',()=>{sky('#f2e5c9','#d6d1b4');ridge(16,26,'#739291');boat(35-u*64,21);water(21,8,jade);reed(w*.72,h,.9);title(-14,-10,ink,17,.08)});
 add('妙手回春','枯木返青，桃实在春雨中绽开','雨0/2601 弦351/701 铃629/2751 磬1078/946',()=>{sky('#c6cd90','#e7e2ae');line(ink,1.6,-44,h,-26,-17,18,-31);each(14,(i,q)=>{leaf(-24+42*q,-17-q*14,go(.03*i,.55),i%2?1:-1,teal);bloom(-24+42*q,-17-q*14,5*go(.03*i,.69),snow,u,5)});leaves(74,'#f39e92');title(0,11,jade,16)});
 add('抢杠和','飞箭截断龙门，一线天光劈开雨幕','弦0/466 羽128/1969 雷531/101 竹776/1749',()=>{sky('#14122b','#534364');storm();arch(0,29,1.72,red);arrow(w*(go(.04,.53)-1)*2,0,1.4,-.32);line(gold,go(.41,.59)*1,-18,h,17,-h);title(3,-7,snow,15,-.19)});
 add('双暗杠','两重暗门收束月光','鼓0/72 鼓255/82 风583/333',()=>{sky('#070e1f','#3c576e');moon(0,0,26);each(2,i=>arch(0,38,2.3-i*.81-go()*.2,i?jade:ink));title(0,14,ink,7.8,-.03)});
 add('三色三步高','逐层越过红桥、碧桥、金桥','羽0/981 竹334/1658 鼓692/206',()=>{sky('#1e2940','#ab7045');each(3,i=>bridge((i-1)*23,34-i*24*go(),1,[red,teal,gold][i]));flock(28-68*u,-8,1.45,3,snow);title(0,0,snow,13,.2)});
 add('五门齐','五座彩门层层敞开，云霞满天','鼓0/95 竹281/1440 竹480/1670 磬858/662',()=>{sky('#e59232','#93172b');each(5,i=>arch((i-2)*19,14+7*sin(i),.44+.18*go(.08*i,.64),[red,ink,jade,ink,red][i]));mist();title(0,-21,snow,15)});
 add('全求人','百家灯亮，归舟靠岸','竹0/1622 铃188/1832 潮459/497',()=>{sky('#061330','#583d45');city();waves(19,'#264861');boat(73-99*u,27,1.53);lantern(-36,-18,2);title(9,-16,snow,14)});
 add('双箭刻','两箭交剪，气浪切开红云','弦0/440/-6 弦177/542/7 竹538/2241',()=>{sky('#621833','#cc5638');mist();each(2,i=>arrow((i?1:-1)*(37-82*go(.1*i,.69)),0,1.55,i?-.63:3.8));title(0,0,snow,15,.14,true)});
 add('全带幺','孤星引全队归雁过城','铃0/2620 风252/367 羽587/1398',()=>{sky('#252349','#ba6558');star(-23,-25,5);flock(w*(1-u*1.68),-16,2,12,snow);city();title(0,17,gold,17)});
 add('不求人','孤舟斩逆潮，灯火不灭','潮0/329 风350/136 竹766/1327',()=>{sky('#101536','#606677');storm();waves(1,'#1e4559');boat(28-58*u,12+sin(u*10),2.2);fire(27-58*u,7,1.28);title(0,-22,snow,17)});
 add('双明杠','两束朝阳从柱间点亮海面','磬0/376/-6 磬241/559/6 潮698/376',()=>{sky('#c45121','#ffe8af');each(2,i=>{const x=i?26:-26;box(x-3,-h,6,h*2,gold);moon(x,28-69*u,8);water(14,6,snow,x)});title(0,0,ink,12,.04,true)});
 add('明暗杠','昼夜两界交替，日月合影','风0/326 鼓521/115 铃609/803',()=>{sky('#efe7bd','#eba869');box(-w,-h,w*2*go(0,1),2*h,ink);moon(-25,0,14);moon(25,0,14,red);title(0,-23,snow,15)});
 add('和绝张','最后一叶离枝，化作水中孤帆','风0/693 羽322/2722 潮674/415',()=>{sky('#b8c3a1','#d6aa65');reed(-35,h,1.55);leaf(-33+64*u,65*u-29,1.42,4*u,red);boat(16,27,go(.44,.82));title(17,-11,ink,13,.06,true)});
 add('箭刻','一矢贯月，寒芒犹在','弦0/366 羽319/1863 铃617/1981',()=>{sky('#1a2644','#638595');moon(8,0,22);arrow(-70+150*u,-5,1.66,-.39,red);title(8,0,ink,13)});
 add('圈风刻','圆盘测风，指针回东','风0/934 竹327/1729 竹606/1712',()=>{sky('#391721','#87413b');wheel(0,0,39,24,gold);arrow(0,0,.8,go()*Math.PI);title(0,16,snow,15)});
 add('门风刻','风过鸟居，门铃摇响','铃0/2150 风218/521 铃729/2234',()=>{sky('#edd8b6','#9c6241');arch(0,40,2.38,red);lantern(0,-4,1.42,red,'風');leaves(33,gold);title(0,23,snow,13)});
 add('门前清','雨歇空庭，苔影覆门','雨0/2594 风523/752 磬874/756',()=>{sky('#50665d','#c1c995');arch(-14,28,1.7,jade);reed(32,h,1.6);alpha(1-go(.34,.84),()=>storm());title(-14,4,ink,12,.04,true)});
 add('平和','远岫平湖，两行白鹭','潮0/730 羽429/1062 羽716/1160',()=>{sky('#c7d7bd','#e5cdb3');ridge(4,24,'#65878b');water(4,w*.73,snow);flock(-38+u*58,-23,1.24);flock(32-u*76,6);title(0,17,ink,16)});
 add('四归一','四隅灯火并成一盏','铃0/1765 铃221/1682 竹648/2010',()=>{sky('#140c21','#72273e');each(4,(i,q)=>lantern(40*cos(q*tau+.77)*(1-go(0,.9)),40*sin(q*tau+.77)*(1-go(0,.9)),1+u));title(0,26,snow,14)});
 add('双同刻','双月交辉，照见飞桥','磬0/504 磬271/590 羽666/1760',()=>{sky('#384564','#b38175');moon(-34+21*u,-17,13);moon(34-21*u,-17,13,gold);bridge(0,28,1.32);title(0,9,snow,14)});
 add('双暗刻','两尾玄鱼追逐水月','潮0/690 鼓480/173 风660/274',()=>{sky('#146077','#759996');moon(0,0,21);each(2,i=>inFrame(0,0,1,i*Math.PI+u*4,()=>fish(25,0,2.72,1.58,ink)));title(0,0,ink,12)});
 add('暗杠','墨云遮月，只剩一线金边','鼓0/89 风160/236 磬680/338',()=>{sky('#070b28','#543551');moon(0,0,24);oval(-50+49*go(),0,23,23,ink);stars(70);title(0,0,gold,17,.11,true)});
 add('断幺','折竹落水，细浪断纹','竹0/1961 羽204/874 潮450/714',()=>{sky('#eef2be','#74937d');reed(-24,12,.85);inFrame(-24,12,1,1.2*go(),()=>reed(0,0,.83));waves(15,jade);title(21,-13,jade,14)});
 add('一般高','对峰同起，山间现虹','风0/581 弦333/615 磬620/585',()=>{sky('#8ab7b0','#edcd99');each(6,i=>ring(0,7,35+i,33+i,[red,gold,snow,teal,jade,ink][i],.47,go()*tau));ridge(h+9,h*1.2,jade,2);title(0,-3,ink,13)});
 add('喜相逢','两灯相遇，双喜临门','铃0/1673 竹348/1888 铃562/1841',()=>{sky('#7f1224','#e15f31');each(2,i=>lantern((i?1:-1)*(53-37*go()),-9,2.94,red,'喜'));leaves(34,gold);title(0,25,snow,15)});
 add('连六','六点渔灯顺水蜿蜒','潮0/606 铃339/2390 铃674/2254',()=>{sky('#160d28','#542e51');waves(-3,'#294167');each(6,(i,q)=>fire(87*q-36+u*8,9*sin(i)+8,2.34));title(0,-22,snow,18)});
 add('老少副','大舟携小艇，一前一后出峡','潮0/293 竹254/1352 羽653/951',()=>{sky('#ffe3af','#d6845e');ridge(12,52,jade);boat(35-59*u,13,1.68);boat(8-59*u,19,.76);water(19,19,snow);title(21,-15,snow,13,.1,true)});
 add('幺九刻','九颗星拱一轮残月','铃0/2911 雨137/2350 磬608/971',()=>{sky('#101837','#425471');moon(0,0,22);oval(7,-4,21,21,'#192443');each(9,(i,q)=>star(35*cos(q*tau+u),35*sin(q*tau+u),1.28));title(3,0,snow,11)});
 add('明杠','金柱冲破晨云','鼓0/119 磬326/714 风569/848',()=>{sky('#c76441','#ffeec6');box(-7,h*(1-2*go()),14,2*h,gold);mist();title(0,0,red,14,.03,true)});
 add('缺一门','三扇门中一门隐去，烟云穿堂','羽0/811 竹241/1499 风516/892',()=>{sky('#49635b','#edca85');each(3,i=>alpha(i===1?1-go():1,()=>arch((i-1)*31,20,.82,ink)));mist();title(0,0,snow,11,.07,true)});
 add('无字','纸面留白，墨燕飞出画外','羽0/2300 风375/938',()=>{sky('#faf1d9','#dcccc0');flock(-w+u*w*1.85,-4,3.5,8);title(-w*.42,9,ink,16,.12,true)});
 add('边张','飞矢擦过日缘，霞光乍现','弦0/617 竹390/1824',()=>{sky('#f0d399','#c57338');moon(0,0,21,red);arrow(-w+u*w*2.6,-21,1.53,0,ink);title(0,0,snow,14)});
 add('坎张','峡谷夹日，舟从隙中来','潮0/221 羽489/1477',()=>{sky('#2a6385','#f9dfa4');moon(0,-9,14);each(2,i=>inFrame(0,0,1,i?1.24:-1.24,()=>ridge(160,111,jade,i)));boat(0,23,u*1.45);title(0,-11,ink,11)});
 add('单调将','独灯悬城，迎将归来','铃0/1637 鼓351/128 竹577/2450',()=>{sky('#181330','#64313a');city();lantern(0,-19,2.64,red,'將');title(0,18,gold,15)});
 add('自摸','掌心亮出一星，化作金轮','竹0/1727 铃247/2147 磬538/525',()=>{sky('#11304a','#00685c');star(0,0,14*(1-go()));wheel(0,0,32*go(),16,gold);title(0,0,snow,19,-.15)});
 add('花牌','一朵芙蓉拨开水雾','雨0/2151 铃425/2540',()=>{sky('#1c534d','#669070');bloom(0,-7,31*go(),snow,u,8);mist();title(0,32,snow,14)});
 // 南方桌的胜景。保留各自的记分词。
 function tea(x,y,s,col=snow){inFrame(x,y,s,0,()=>{
   oval(0,8,19,3,col);oval(0,8,14,1,'#a49a83');path('M-16 -5 Q-11 15 0 9 Q12 13 16 -5Z',gradient(-5,9,col,'#9b9582'),gold);oval(0,-5,16,3,col);oval(0,-5,14,2.35,'#ac511f');ring(0,-5,13,2,gold,.24);
   each(14,(i,q)=>{const d=1.4*sin(q*4+u*8);path('M'+(i-7)+' -6 q'+d+' -4 0 -8 t0 -13',null,'#fff5d531',.32)})
 })}
 add('基本胡','西关茶盏落案，蒸汽漫上骑楼窗','竹0/1398 潮221/1388 铃606/2755 竹861/2503',()=>{sky('#163935','#a05431');arch(0,42,2.8,red);lantern(-32,-21,2);lantern(32,-21,2);tea(0,37-13*go(),1.74);title(0,-16,gold,16)});
 add('底台','庙口长街燃灯，香火托起夜色','鼓0/95 竹230/1928 铃464/2260 竹729/2178',()=>{sky('#281326','#ba4229');tower(0,25,1.46);each(12,(i,q)=>lantern((i%2?1:-1)*(20+q*23),-31+q*59,1.76-q));fire(0,38,12*go());title(0,-4,gold,16,.04,true)});
 add('三番起胡','维港三座霓虹牌依次亮起，倒影随潮','竹0/1471 鼓214/120 铃440/1240 潮709/302',()=>{sky('#101b3e','#825576');city('#0f343b');each(3,i=>alpha(go(i*.12,.28+i*.12),()=>{const x=(i-1)*26;glow(x,-13,23,[red,'#38f2ad','#ff9547'][i]);ring(x,-13,10,15,snow,.34);glyph('叁番起'[i],x,-13,12,snow)}));waves(19,'#115162');water(19,26,gold);title(0,17,snow,11)});
 add('四季','春夏秋冬花牌化作四朵花灯沿街升空','铃0/2250 铃195/1973 雨504/2297 羽867/1356',()=>{sky('#4c1b2d','#cc4d2d');tower(-25,38,1.59);each(4,i=>{let x=(i-1.5)*21,y=49-91*u+6*sin(i);bloom(x,y,14,[snow,'#da5d54',gold,'#c1e8ff'][i],u,6);glyph('春夏秋冬'[i],x,y,8,snow)});title(0,22,gold,16)});
 add('四君子','梅兰菊竹逐段入卷，墨香压印','竹0/1782 羽311/1291 弦558/471 铃810/1824',()=>{sky('#e6d4aa','#ead9bb');reed(31,h,1.48);each(3,i=>{const x=(i-1.6)*24,y=-17+13*i;line(jade,.42,x,h,x,y);bloom(x,y,14*go(i*.11,.35+i*.11),[red,snow,gold][i],u,[5,4,17][i])});title(-7,26,ink,14)});
 add('正花','一枝正花映入灯芯，花影印上墙','铃0/1506 风289/527 雨639/2760',()=>{sky('#38111c','#975828');lantern(0,-6,4.66);bloom(0,-6,18*go(),snow,-u,5);leaves(44,'#f69351');title(0,25,gold,15)});
 add('花上开花','补花后牡丹上再生小莲，满城放灯','鼓0/192 铃245/1710 雨492/2550 磬811/778 羽1050/1411',()=>{sky('#0b1934','#bd2741');city();each(13,(i,q,t)=>lantern((q*2-1)*w,(t-u)*h*2,.91));bloom(0,19,26*go(),red,u,9);bloom(0,-13,17*go(.3,.63),snow,-u,8);title(0,0,snow,15,-.07)});
 add('无花','港湾无云，天星小渡横过灯影','潮0/377 风351/616 磬640/278',()=>{sky('#21374e','#399188');city(jade);waves(5,'#27576c');water(5,w*.7,'#b6ffe9');boat(w*(1-1.66*u),23,1.76);title(0,-24,snow,16)});
 add('三元刻','三盏红灯送过长廊，字影次第亮起','竹0/1931 铃202/1829 铃524/2046',()=>{sky('#092b33','#9a482f');each(3,i=>lantern((i-1)*29,-64+51*go(.12*i,.35+i*.12),2.62,red,'中發白'[i]));title(0,19,gold,16)});
 add('对对胡','川江双船赛渡，锣鼓催桨到岸','鼓0/124/-7 鼓213/137/7 竹527/1862 潮731/480',()=>{sky('#bf7047','#ffd583');ridge(0,42,jade);waves(3,teal);each(2,i=>{const x=w*(2*u-1)+24*i-29,y=7+18*i;boat(x,y,1.42);each(5,k=>line(gold,.4,x+k*3,y,x+k*3+6*sin(29*u),y+8))});title(-6,-23,snow,16,-.13)});
 add('有根','竹林探根入地，盖碗升起白烟','竹0/1277 竹218/2051 风479/706 铃783/2571',()=>{sky('#265340','#daa258');each(7,(i,q)=>{reed((q*2-1)*w,4,1.31);each(5,j=>line(ink,.28,(q*2-1)*w,4,(q*2-1)*w+j,12,(q*2-1)*w+sin(i*j)*17,48*go()))});tea(0,23,1.33);title(0,-12,snow,16)});
 add('平胡','竹影拂案，一盖碗推至客前','竹0/1792 风210/947 铃631/2770',()=>{sky('#1a493e','#948965');reed(-33,h,1.6);reed(33,h,1.38);tea(0,41-23*go(),1.92);leaves(18,'#92a757');title(0,-17,snow,16)});
 add('三家血战','三记战鼓点亮蜀关，火线封城','鼓0/95 鼓251/125 鼓506/86 雷718/78 竹997/1944',()=>{sky('#20182a','#97241f');ridge(39,65,ink);each(3,i=>{tower((i-1)*30,27,1.18);fire((i-1)*30,-11,7*go(.12*i,.29+i*.12))});title(0,9,gold,15)});
 // 三麻的役与役满。
 add('北风','北风卷雪，孤灯向北飘','风0/180 雨275/3220 铃609/2130',()=>{sky('#20354b','#cbd0cf');leaves(126,snow);lantern(-35+u*41,-8,3.24,red,'北');title(0,25,snow,14)});
 add('立直','红日划一线，白棒落定鸟居前','竹0/2235 羽279/1888 磬481/765',()=>{sky('#ebdfc5','#f3c593');moon(0,-19,17,red);arch(0,27,1.9,ink);box(-35,23,70*go(),5,snow);oval(0,25.5,1.72,1.72,red);title(0,0,snow,17)});
 add('双立直','两道日光相交，双鸟居连成参道','竹0/2141 竹225/2763 磬591/625',()=>{sky('#f2dbc0','#b0312b');moon(0,-14,14);each(2,i=>arch(0,33-i*14,(1.97-i*.97)*(1.18-.22*go()),ink));title(0,7,ink,6.5,.03)});
 add('一发','弦响一箭穿云，爆出日晕','弦0/351 雷251/113 磬593/731',()=>{sky('#311129','#bc3429');arrow(-84+96*go(0,.4),0,2,0);glow(12,0,41*go(.27,.62),gold);each(6,i=>ring(12,0,57*go(.04*i,.71),35*go(.04*i,.71),snow));title(0,0,snow,18,-.27)});
 add('河底捞鱼','网起河心，一尾红鲤跃过船头','潮0/510 雨275/2020 羽483/1160 竹788/1871',()=>{sky('#1d334c','#c7ba95');moon(-20,-24,14);boat(21,19,1.74);waves(20,'#145460');fish(-42+61*u,23-36*sin(u*3.14),2.46,-1.5+3*u);title(-18,5,snow,12,.12,true)});
 add('天和','云门忽开，天光随群鹤落下','风0/185 磬176/430 磬409/705 雷629/90 羽964/1680',()=>{sky('#855238','#ffcb68');moon(0,-22,23);arch(0,30,2.33,ink);mist();each(15,i=>line('#ffedaf88',.62,0,-23,(i-7)*11,69*go()));flock(46-93*u,12,2,8);title(0,-7,ink,16,-.08)});
 add('地和','大地裂隙涌出山峦，山脚现城','雷0/59 鼓225/104 雷516/112 磬1020/413',()=>{sky('#c94f2c','#ddac65');each(5,(i,q)=>ridge(h*(.3+q),h*go(i*.07,.51),i%2?ink:'#a53a25',i));tower(0,59-30*go(),1.38);title(0,-16,gold,19)});
 add('一盃口','两只茶盏并排相碰，水汽结成环','竹0/1632 铃368/2610 潮711/1470',()=>{sky('#254440','#252b31');each(2,i=>tea((i?1:-1)*(48-29*go()),9,1.14));ring(0,-7,28*go(.21,.7),18,gold);title(0,-16,snow,15)});
 add('二盃口','四杯交错旋饮，落成茶席','铃0/1934 竹225/1601 铃560/2442 竹725/2022',()=>{sky('#663322','#d08437');each(4,(i,q)=>tea(28*cos(q*tau+.75*go()),28*sin(q*tau+.75*go()),.84));title(0,0,snow,11)});
 add('一气通贯','长桥贯通云海，飞燕贴桥过','风0/683 羽258/868 羽521/940 磬1055/620',()=>{sky('#0c3d49','#e4ba78');ridge(6,37,teal);bridge(0,28,2*go(),ink);flock(w*(1-2*u),-17,2,11,snow);title(0,12,gold,15)});
 add('混全带幺','暮钟惊散寒鸦，暮色吞没古塔','磬0/256 羽244/1047 风429/386',()=>{sky('#786076','#f6b883');tower(-18,34,1.64);moon(20,-9,19);flock(-32+u*63,-21,1.65);title(19,-5,ink,11,.04,true)});
 add('纯全带幺','白雪掩去山径，独鹤过朱门','风0/544 雨317/3431 羽624/1749',()=>{sky('#a3b2b4','#faf1da');ridge(28,57,snow);arch(0,33,1.82,red);flock(-38+85*u,-29,4,1);leaves(138,snow);title(0,7,ink,12)});
 add('十三面听','十三道星轨拱卫天极，星轮裂开','风0/404 雨126/2350 雷360/81 铃639/2280 磬971/743 潮1097/331',()=>{sky('#130a29','#283775');stars(530);each(13,(i,q)=>{const a=q*tau+u*2,d=34+21*out(.69);star(d*cos(a),d*sin(a),2.19);ring(0,0,d+i*.68,d+i*.68,'#ffca7349')});wheel(0,0,26,39,gold);title(0,0,snow,11)});
 add('四暗单骑','四方城门合围，独箭破阵','雷0/99 鼓262/110 竹402/1743 弦795/493 磬1132/693',()=>{sky('#100c25','#373554');each(4,(i,q)=>inFrame(0,0,1,q*tau,()=>arch(0,80-39*go(),.78,red)));arrow(-93+128*u,0,1.53,-.7);title(0,0,gold,13,-.21)});
 add('纯正九莲','九莲结坛，中央金莲再绽，万灯升天','磬0/306 铃155/1440 铃390/1938 竹632/1287 雨819/2725 磬1167/691',()=>{sky('#361531','#9f2937');each(18,(i,q,t)=>lantern(w*(q*2-1),h*(1.7*t-u*2),1.19));each(9,(i,q)=>bloom(34*cos(q*tau+u),34*sin(q*tau+u),10*go(.03*i,.6),gold,-u,8));bloom(0,0,20*go(.3,.75),snow,u,12);oval(0,0,25,6.3,"#541735eb");title(0,0,snow,10)});
 return {names:[...book.keys()],clear,preview,play,identify,alias,inventory:()=>[...book.values()].map(({name,story,sound})=>({name,story,sound}))}
})();
