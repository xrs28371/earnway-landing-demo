const data=[
['网站机器人','让访客直接在站内提问。机器人从已审核的内容中查找答案，并附上原文链接。','选择允许引用的站点栏目|在页面中嵌入对话入口|检验回答与出处，找不到依据时引导人工咨询','M4 5h16v13H9l-5 4z M9 10v3m6-3v3M12 5V2'],
['中央对接','从一个入口分发站点配置，按来源接收各站点回传的事件。','登记站点并配置接口凭据|定义配置字段与事件格式|核对回执，排查未送达的事件','M9 9h6v6H9zM12 9V3m0 12v6M9 12H3m12 0h6M2 10v4m20-4v4M10 2h4m-4 20h4'],
['数据隔离','按站点划分知识库、会话和访问权限，限制跨站读取。','为站点分配独立工作区|按成员角色授权可访问的资源|用不同站点的账号验证访问边界','M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM12 7v10'],
['12h SEO同步','每 12 小时检查已发布内容的变化，更新页面摘要和站点地图。','指定参与同步的公开栏目|每隔 12 小时比对发布与撤回记录|核查页面元信息与站点地图是否一致','M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v6l4 2'],
['内容审核','把草稿、修改意见和发布决定放在同一条审核流程里。','提交草稿并指定审核人|核对来源与内容，退回需要修改的段落|通过后发布并保留审核记录','M14 2H4v20h16V8zM14 2v6h6M8 14l3 3 5-6'],
['社区订阅','由成员选择感兴趣的主题和接收渠道，只推送匹配的内容。','选择主题与通知渠道|确认订阅后接收相关更新|在订阅设置里调整频率或退订','M3 18h18l-2-4v-4a7 7 0 0 0-14 0v4zM10 21h4M12 3V1'],
['归因看板','沿来源、落地页和转化事件回看访问路径，判断哪些渠道带来了有效访问。','定义转化事件与归因窗口|关联经授权采集的来源和事件|按渠道查看结果，单列无法归因的记录','M3 3v18h18M8 16v-5m5 5V5m5 11V8'],
['Chrome扩展','在浏览网页时将选中的内容和原文地址一起送入审核队列。','连接目标站点并确认权限|选取页面段落，预览标题与来源|提交审核后在站点内核对草稿','M3 3h6a3 3 0 1 0 6 0h6v6a3 3 0 1 0 0 6v6H3v-6a3 3 0 1 0 0-6z'],
['测试交接','按功能整理验收步骤、问题记录和复测结果，让接手人可以逐项核对。','确定测试环境与验收范围|记录复现步骤、预期行为与实际结果|复测修复项，交接未解决问题和配置说明','M8 4H4v18h16V4h-4M8 2h8v5H8zM8 12l2 2 5-5M8 18h8']
]
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',dialog=$('dialog')
$('nav').innerHTML=data.map(([name,,,d])=>'<button>'+icon(d)+name+'</button>').join('')
$('#play').innerHTML=icon('M4 10a8 8 0 1 1 1 7M4 4v6h6')+$('#play').innerHTML
$('#flow').innerHTML+=icon('M4 12h16m-7-7 7 7-7 7')
$('dialog button').innerHTML=icon('M6 6l12 12M18 6L6 18')
$('dialog button').onclick=()=>dialog.close()
$('#flow').onclick=()=>dialog.showModal()
let current=0,angle=0,opening=0,frame,drag=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const weights=Array(9).fill(0),canvas=$('canvas'),ctx=canvas.getContext('2d')
function select(i){
 current=(i+9)%9
 const [name,desc,steps]=data[current]
 $('small').innerHTML='0'+(current+1)+' <em> / 09</em>'
 $('h1').textContent=$('h2').textContent=name
 $('p').textContent=desc
 $('ol').innerHTML=steps.split('|').map(x=>'<li>'+x+'</li>').join('')
 document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
 request()
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>select(i))
document.querySelectorAll('aside button').forEach((b,i)=>{
 b.innerHTML=icon(i?'M5 12h14m-6-6 6 6-6 6':'M19 12H5m6-6-6 6 6 6')
 b.onclick=()=>select(current+2*i-1)
})
onkeydown=e=>{if(!dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))select(current+(e.key==='ArrowLeft'?-1:1))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.012;drag=e.clientX;request()}}
canvas.onlostpointercapture=()=>drag=null
function request(){if(!frame)frame=requestAnimationFrame(draw)}
$('#play').onclick=()=>{opening=performance.now();angle=0;request()}
onresize=request
// Orthographic projection of rounded plates. The camera sits above the stack.
const rim=[]
for(let k=0;k<4;k++)for(let j=0;j<=18;j++){
 const a=(k+j/18)*Math.PI/2
 rim.push([Math.sign(Math.cos(k*Math.PI/2+.7))*127+22*Math.cos(a),Math.sign(Math.sin(k*Math.PI/2+.7))*127+22*Math.sin(a)])
}
function gradient(x,y,end,bottom,colors){
 let g=ctx.createLinearGradient(x,y,end,bottom)
 colors.split(' ').forEach((v,i,a)=>g.addColorStop(i/(a.length-1),'#'+v))
 return g
}
function draw(now){
 frame=0
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=w*d;canvas.height=h*d}
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
 const scale=Math.min(w/535,h/615)*d
 ctx.setTransform(scale,0,0,scale,w*d/2,h*d*.48)
 ctx.save();ctx.scale(1,.27)
 let shadow=ctx.createRadialGradient(0,810,0,0,810,247)
 shadow.addColorStop(0,'#19133977');shadow.addColorStop(.53,'#39306435');shadow.addColorStop(1,'#39306400')
 ctx.fillStyle=shadow;ctx.fillRect(-250,550,500,520);ctx.restore()
 weights.forEach((v,i)=>{let diff=Number(current===i)-v;weights[i]+=reduced||Math.abs(diff)<.005?diff:diff*.23;if(!reduced&&Math.abs(diff)>.005)request()})
 for(let i=26;i>=0;i--){
 let group=Math.floor(i/3),active=weights[group],purple=group===current
 let t=reduced?1:Math.min(1,Math.max(0,(now-opening-(26-i)*19)/1150))
 if(t<1)request()
 ctx.globalAlpha=Math.min(1,t*4)
 let ease=(1-t)**3
 let a=angle+.38+(i-13)*.067+ease*2.3
 let y=(i-13)*11.9+(group-4)*3+ease*(i-13)*15
 weights.forEach((v,k)=>y+=Math.sign(group-k)*v*16)
 const co=Math.cos(a),si=Math.sin(a)
 const points=rim.map(([x,z])=>[x*co-z*si-42*active,y+(x*si+z*co)*.39])
 let left=Math.min(...points.map(p=>p[0])),right=Math.max(...points.map(p=>p[0]))
 function face(offset,fill,edge){
 ctx.beginPath();for(let [x,z] of points)ctx.lineTo(x,z+offset)
 ctx.closePath();ctx.fillStyle=fill;ctx.fill()
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke()}
 }
 let side=gradient(left,0,right,0,purple?'24145d 916aff 3612ae 6132fa cab9ff 845cff 31109d 1c0871 673eff cdbaff 4123ba':'252637 ffffff a5a8ba 55596c bfc1cf ffffff 9294a5 383949 727588 ffffff 555768')
 face(8,purple?'#210b72':'#343344')
 for(let j=7;j>=1;j-=2)face(j,side)
 face(0,gradient(left,y-55,right,y+65,purple?'d9cdff 9376ff 6334f5 4313ce 8863ff':'ffffff e4e6f0 c2c4d1 f9f9ff aeb2c3'),'#ffffffdf')
 if(i>0){
 ctx.save();ctx.clip()
 let g=ctx.createRadialGradient(0,y-15,65,0,y-15,185)
 g.addColorStop(0,'#110d29bb');g.addColorStop(1,'#211d3700')
 ctx.fillStyle=g;ctx.fillRect(-300,y-100,600,200);ctx.restore()
 }
 }
}
select(0);$('#play').click()
