let linked=false,subscribed=false,round=0,alertText=''
const feeds=[
[['Alpine testnet',94],['Node setup',86],['Alpine quests',72],['Airdrop FAQ',65],['Bridge guide',51]],
[['Alpine quests',98],['Alpine testnet',90],['Bridge guide',76],['Node setup',68],['Airdrop FAQ',43]],
[['Node setup',96],['Bridge guide',91],['Alpine quests',85],['Alpine testnet',74],['Airdrop FAQ',58]]]
const current=()=>feeds[round%3]
const button=(label,fn,cls='outline')=>`<button class="${cls}" onclick="${fn}()">${label}</button>`
const back=()=>button('Bot menu', 'menu','')
function render(){
 rows.innerHTML=current().map(([name,score],i)=>{
 const points=Array.from({length:40},(_,j)=>j*4+','+(29-j*.49+3*Math.sin(j*.87+i)+3*Math.cos(j*score)+2*Math.sin(j*.37+i)))
 return `<a href="#project" class=row><div>0${i+1}</div><b>${name}</b><div class=project><svg><use href="#mark"/></svg>Alpine Network</div><svg viewBox="0 0 160 36"><polyline points="${points.join(' ')}" stroke="#315ace" stroke-width="2" fill="none"/></svg><b class=score>${score}</b><div>↗</div></a>`
 }).join('')
}
function panel(title,html){
 drawer.innerHTML=`<div class=line><small><i></i> CHAYUT　/　LOCAL DEMO</small><button class=close onclick="drawer.close()" aria-label="Close">×</button></div><h2 id=title>${title}</h2>${html}`
 if(!drawer.open)drawer.showModal()
 drawer.scrollTop=0
}
const list=()=>'<div class=box><small>SEO SCORE　/　100</small>'+current().map(([name,n])=>`<div class=line>${name}<b class=score>${n}</b></div>`).join('')+'</div>'
function menu(){
 panel('Chayut Bot',`<p>Follow Alpine Network’s most searched topics in your Telegram preview.</p><div class=box><small>TELEGRAM PROFILE</small><div class=line>${linked?'@demo_01 · A-017':'Account'}<b>${linked?'Linked':'Unlinked'}</b></div><div class=line>SEO alerts<b class=score>${subscribed?'On':'Off'}</b></div>${alertText?'<br>Last alert · '+alertText:''}</div>`+button(linked?'Manage subscription':'Link account',linked?'settings':'linkAccount','blue')+button('Latest searches','latest')+button('Simulate update','sync')+button('View project ↗','project',''))
}
function linkAccount(){
 panel('Link account','<p>Connect these two sample profiles for this session only.</p><div class=box><div class=line>Telegram<b>@demo_01</b></div><div class=line>Alpine Network<b>A-017</b></div><br>No sign-in or Telegram connection required.</div>'+button('Confirm link','confirmLink','blue')+back())
}
function confirmLink(){linked=true;settings()}
function settings(){
 panel('SEO subscription','<p>@demo_01 · Linked to A-017</p><div class=box>Receive the top Alpine Network keyword and its SEO score after each simulated update.<div class=line>Alerts<b>'+(subscribed?'On':'Off')+'</b></div></div>'+button(subscribed?'Unsubscribe':'Subscribe','toggleAlerts','blue')+back())
}
function toggleAlerts(){subscribed=linked&&!subscribed;menu()}
function latest(){panel('Latest searches',list()+back())}
function sync(){
 round++;render()
 const [name,n]=current()[0],message=name+' · '+n+'/100'
 if(subscribed)alertText=message
 panel(subscribed?'New SEO alert':'Searches updated',`<p>${subscribed?'Delivered to @demo_01 in this preview.':'Alerts are off. No message sent.'}</p><div class=box><small>ALPINE NETWORK　/　ROUND ${round}</small><h3>${message}</h3>Top search · Testnet</div>`+button('View project ↗','project','blue')+back())
}
function project(){
 if(location.hash!=='#project')location.hash='project'
 panel('Alpine Network','<div class=cover><small>TESTNET　/　SAMPLE PROJECT</small></div><p>Alpine is testing its network with community validators. Explore node setup, bridge tests and weekly quests through the search rankings below.</p>'+list()+button('Open Telegram bot','menu','blue')+button('Simulate update','sync'))
}
function resetDemo(){linked=subscribed=false;round=0;alertText='';render();menu()}
drawer.onclick=e=>{if(e.clientX<drawer.getBoundingClientRect().left&&e.target===drawer)drawer.close()}
drawer.onclose=()=>{if(location.hash==='#project')history.replaceState(null,'',location.pathname)}
window.onhashchange=()=>{if(location.hash==='#project')project();else drawer.close()}
render();if(location.hash==='#project')project()
