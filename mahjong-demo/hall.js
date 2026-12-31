const supports3D=!!document.createElement('canvas').getContext('webgl2')
const venues=[
['广州','西关茶楼','广东推倒胡','一番起胡',1],
['成都','蓉城茶院','四川血战','先定缺',5],
['香港','维港雀馆','香港麻将','三番起胡',4],
['台北','庙口骑楼','台湾麻将','十六张牌',3],
['北京','祈年竞赛厅','国标麻将','八分起和',2],
['京都','松风和室','日式三麻','门清立直',0]]
const $=s=>document.querySelector(s)
let active=-1
function select(i){
 if(i===active)return
 if(document.body.classList.contains('focus'))inspectRoom(-1)
 $('#visit').hidden=false; $('#tour').textContent=i>2?"近赏窗景　↗":i===2?'近赏维港　↗':i===1?'近赏茶院　↗':'近赏茶楼　↗'
 active=i
 let [city,title,game,rule,id]=venues[i]
 if(!supports3D){$('#view').hidden=true;$('#visit').hidden=true;document.body.style.background='url(room'+(id+1)+'.webp) center/cover fixed'}else document.querySelector('#view').src='room/index.html?hall='+[0,5,4,3,2,1][i]
 $('#place').textContent='0'+(i+1)+'　／　'+city
 $('h1').textContent=title
 $('p').textContent=game+'　·　'+rule
 $('#go').onclick=()=>location.assign('game/index.html?seat='+id)
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',j===i))
 history.replaceState(null,'','#'+i)
}
venues.forEach(([city,title],i)=>{
 let b=document.createElement('button')
 b.innerHTML='<small>0'+(i+1)+'　'+city+'</small>'+title
 b.onclick=()=>select(i)
 $('nav').append(b)
})
select(+location.hash.slice(1) in venues?+location.hash.slice(1):0)
onkeydown=e=>{if(e.target.matches('button,select'))return;if(e.key==='Enter')$('#go').click();if(['ArrowRight','ArrowLeft'].includes(e.key)) select((active+(e.key==='ArrowRight'?1:5))%6)}
const canvas=$('canvas'),gl=canvas.getContext('webgl2',{alpha:true});if(gl){const program=gl.createProgram()
function shader(type,src){
 let s=gl.createShader(type)
 gl.shaderSource(s,'#version 300 es\n'+src)
 gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,'layout(location=0) in vec3 pos;void main(){gl_Position=vec4(pos.xy,0.,1.);gl_PointSize=pos.z;}')
shader(gl.FRAGMENT_SHADER,'precision highp float;out vec4 frag;void main(){float d=length(gl_PointCoord-.5);frag=vec4(1.,.82,.42,.32*(1.-smoothstep(.0,.5,d)));}')
gl.linkProgram(program);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
const root=new ccm.Node('浮光'),points=new Float32Array(240)
for(let i=0;i<80;i++)root.addChild(new ccm.Node('光尘'+i))
function frame(t){
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,innerWidth,innerHeight)}
 root.setPosition(.03*Math.sin(t*.0004),0,0)
 root.children.forEach((n,i)=>{
 n.setPosition(Math.sin(i*134)+.04*Math.sin(i+t*.0007),(i*17.73+t*.00004)%2-1,0)
 let p=n.worldPosition;points.set([p.x,p.y,1+(i%3)*(1+Math.sin(i+t*.001))],3*i)
 })
 gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,points,gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,active===0?18:80);setTimeout(()=>requestAnimationFrame(frame),55)
}
}canvas.hidden=true
