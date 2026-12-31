// 名称、原创题句、天色、光色、独立音效事件
const scrolls=[
 ['双车锁关','两壁横千仞，重门闭夕阳','793329','ffbc73',[['盘',0,960,83,.3],['盘',470,1300,64,.3],['砂',500,2400,440,.1]]],
 ['马踏长安','霜蹄惊夜月，一骑过长安','243960','c3defb',[0,180,480,620,940,1060].map((t,i)=>['木',t,240,176+i%2*62,.21])],
 ['隔山鸣炮','云深藏列岫，雷动万峰开','52435f','ffcbad',[['砂',0,900,560,.14],['鼓',640,2300,56,.4],['砂',650,2700,210,.21]]],
 ['孤车破阵','长河分落日，孤刃断寒烟','994d27','ffe4a1',[['砂',0,500,1800,.2],['磬',340,2600,619,.14]]],
 ['小兵渡河','芦花遮短渡，寸步定山河','28554e','efe8af',[['砂',0,4500,620,.1],['木',510,350,315,.2],['盘',1120,760,168,.15]]],
 ['重炮叠雷','一霎天门震，双雷裂暮云','492137','ff9069',[['鼓',0,1460,71,.34],['鼓',630,2200,48,.4],['砂',650,1800,350,.2]]],
 ['困毙','雪尽千山白，空庭无路归','415569','dcefff',[['砂',0,5000,390,.1],['磬',840,3200,256,.11]]],
 ['双将合围','星垂双剑冷，风静九城低','303352','e9c9ff',[['磬',0,1900,460,.13],['磬',410,2400,680,.11],['盘',810,940,89,.16]]],
 ['一局定乾坤','棋收江海静，天地入方圆','62482e','ffe9bd',[['盘',0,970,96,.22],['磬',650,3300,372,.16]]]
];
function pattern({b,s,end}){
 if(end.includes('困毙'))return 6;
 const king=b.indexOf(s===1?'K':'k'),attack=squares.filter(i=>side(b[i])===-s&&raw(b,i,king));
 if(attack.length>1)return 7;
 const i=attack[0],p=b[i]?.toLowerCase();
 if(p==='c'){
   let step=Math.sign(i-king)*(X(i)===X(king)?9:1),j=king+step;
   while(b[j]==='.')j+=step;
   return b[j]===b[i]?5:2;
 }
 if(p==='r'){
   const support=squares.some(j=>j!==i&&b[j]===b[i]&&
     [i,king+1,king-1,king+9,king-9].some(k=>{
       if(k!==i&&(k<0||k>89||X(k)<3||X(k)>5||(s===1?Y(k)<7:Y(k)>2)))return false;
       let test=b.slice();test[king]='.';test[k]=b[king];return raw(test,j,k);
     }));
   return support?0:3;
 }
 return p==='h'?1:p==='p'?4:8;
}
function poemGallery(){
 if(page && C && !C.end && (C.busy || C.s===-1))return tip("请等对方落子");
 pop('杀法鉴赏','<p>原创题句 · 点选后完整播放</p>'+scrolls.map(([n,v],i)=>`<div class="row"><span>${n}</span>${btn('观赏','cinema('+i+',poemGallery)','mini')}</div>`).join(''));
}
function landscape(id,color){
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const path=(d,attr='')=>`<path d="${d}" ${attr}/>`;
 const stroke='fill="none" stroke="#'+color+'" stroke-width="3"';
 const gate=path('M0 800V410H125V340L62 325Q210 327 260 252Q315 327 460 325L401 348V410H487V800Z')+path('M185 405V356H209V405ZM285 405V356H309V405Z','fill="#e68e49"');
 const bolt=path('M288 0L440 255L365 236L510 507L306 205L387 225Z','fill="#fff4d2" class="bolt"');
 const motif=[
 gate+'<g transform="translate(1440) scale(-1 1)">'+gate+'</g>',
 many(7,i=>`<g transform="translate(${105+i*207} ${530+36*Math.sin(i)}) scale(.41)">${gate}</g>`)+many(12,i=>path(`M0 ${590+i*14}l${260+i*58} -55`,stroke+' class="rush"')),
 bolt+many(5,i=>`<ellipse cx="460" cy="534" rx="${85+i*68}" ry="${12+i*14}" ${stroke} opacity=".38"/>`),
 path('M166 800L1054 94L249 800Z',`fill="#${color}" class="slash"`),
 path('M260 610q140 22 302 -6l-75 42H324ZM411 615V400Q312 503 320 580L401 570Z')+many(50,i=>path(`M${40+i*4} 800q0 -120 ${i*3} ${-135-100*Math.sin(i)}`,'stroke="#061919" stroke-width="5"')),
 bolt+'<g transform="translate(1440) scale(-1 1)">'+bolt+'</g>',
 many(16,i=>path(`M${i*96} 800v-250l12 -83 12 83v250Z`))+path('M0 610H1440V643H0Z'),
 many(2,i=>path(`M${i?240:1200} 790L720 358L${i?390:1050} 24`,stroke+' class="rush"')),
 many(6,i=>`<circle cx="720" cy="398" r="${246+22*i}" ${stroke} opacity=".4"/>`)
 ][id];
 return `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice"><circle cx="${id%2?964:476}" cy="242" r="127" fill="#${color}"/>${many(5,l=>path('M0 800 '+many(181,i=>'L'+i*8+' '+(340+l*53+69*Math.sin(i*.082+l*4+id)+22*Math.sin(i*.33+l)+9*Math.sin(i*5)))+'V800Z',`fill="#06141a" opacity="${.24+l*.11}"`))}
 ${many(120,i=>path(`M${i*371%1440} ${590+i*89%210}h${15+i%74}`,stroke+' opacity=".14"'))}<g fill="#071317">${motif}</g></svg>`;
}
let inFilm=false;
function cinema(id,after){
 if(after===poemGallery && page && C && !C.end && (C.busy || C.s===-1))return;
 if(inFilm)return;
 inFilm=true;
 const [title,verse,sky,gold,cues]=scrolls[id],box=document.createElement('dialog');
 box.id='poem';box.oncancel=e=>e.preventDefault();
 box.style.cssText='--sky:#'+sky+';--gold:#'+gold;
 box.innerHTML=landscape(id,gold)+Array.from({length:65},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:-${i*.27}s;animation-duration:${3+i%5}s;${id===6?'animation-direction:reverse;background:white':''}"></i>`).join('')+
 `<article><small>弈 隐 山 河　 /　${after===poemGallery?'杀 法 鉴 赏':C.end}</small><section>${[...title].map((x,i)=>`<b style="animation-delay:${.16*i}s;transform:rotate(${Math.sin(id+i)*6}deg)">${x}</b>`).join('')}</section><p>${verse}</p><em>楚漢</em></article>`;
 document.body.append(box);box.showModal();
 sound(cues);
 let speaking=false;
 if(localStorage.xiangqiQuiet!=='1'&&window.speechSynthesis){
   const line=new SpeechSynthesisUtterance(title+'。'+verse);
   line.lang='zh-CN';line.rate=[.91,1.04,.95,1,.94,1.02,.85,.97,.92][id];line.pitch=.8+id*.05;
   line.onstart=()=>speaking=true;line.onerror=line.onend=()=>speaking=false;
   speechSynthesis.speak(line);
 }
 let elapsed=0,last=performance.now();
 function visibility(){
   if(document.hidden)elapsed+=performance.now()-last;
   last=performance.now();
   box.getAnimations({subtree:true}).forEach(a=>document.hidden?a.pause():a.play());
 }
 document.addEventListener('visibilitychange',visibility);
 function run(){
   const t=elapsed+performance.now()-last;
   if(document.hidden||t<7400||speaking&&t<13000)return setTimeout(run,100);
   document.removeEventListener('visibilitychange',visibility);
   box.close();box.remove();inFilm=false;after();
 }
 setTimeout(run,7400);
}
