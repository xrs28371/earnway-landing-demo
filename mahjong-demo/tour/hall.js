const args=new URLSearchParams(location.search),id=+args.get('hall')||0
const rooms=['广州 西关茶楼','京都 松风和室','国标 公开赛场','台北 庙口骑楼','香港 维港雀馆','成都 蓉城茶院']
const region=[1,0,2,3,4,5][id],capture=args.has('capture')
document.querySelector('header').innerHTML='<small>'+rooms[id].split(' ')[0]+'</small>'+rooms[id].split(' ')[1]
const menu=document.querySelector('select')
rooms.forEach((v,i)=>menu.add(new Option(v.split(' ')[0],i,false,i===id)))
menu.onchange=()=>location.replace('?hall='+menu.value)
function finish(play){
 if(parent!==window)parent.postMessage({tour:play?region:-1},location.origin)
 else location.href='../'+(play?'?seat='+region:'')
}
document.querySelector('#play').onclick=()=>finish(true)
document.querySelector('#exit').onclick=()=>finish(false)
const felt=[0x075948,0x43584c,0x113969,0x662325,0x005059,0x3f5c36][id]
window.addEventListener("error",()=>{const loading=document.querySelector("#loading");if(loading)loading.textContent="场景载入失败，请检查 WebGL 或点入席继续"})
const T=THREE,pi=Math.PI,s=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.15,1800),
r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),cv=r.domElement
document.body.prepend(cv)
s.background=new T.Color(0x2d130f)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const wood=[0x652b17,0x995f32,0x192231,0x6e1c0f,0x392322,0xa26529][id],dark=0x391815,gold=0xe0a954,tea=felt,jade=0x158473,cream=0xffefcb,
cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),tube=new T.CylinderGeometry(1,1,1,24),
mats={},batches=new Map(),pivot=new T.Object3D(),transform=new T.Object3D()
function mat(c,rough=.45,metal=0,light=0){
 let k=[c,rough,metal,light].join()
 return mats[k]??=new T.MeshPhongMaterial({color:c,shininess:8+70*(1-rough),specular:metal?0xffc270:0x242424,emissive:c,emissiveIntensity:light,side:T.FrontSide})
}
const brass=mat(gold,.28,.53),porcelain=mat(0xfef5da,.2),silk=mat(id===3?0xf32112:0xff8136,.65,0,.88)
function put(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 if(typeof c==='number')c=mat(c)
 transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(rx,ry,rz);transform.updateMatrix();pivot.updateMatrix()
 let key=g.id+'-'+c.id
 if(!batches.has(key))batches.set(key,{g,c,list:[]})
 batches.get(key).list.push(new T.Matrix4().multiplyMatrices(pivot.matrix,transform.matrix))
}
const box=(...a)=>put(cube,...a),orb=(...a)=>put(ball,...a),rod=(c,x,y,z,a,h)=>put(tube,c,x,y,z,a,h,a)
function flush(){
 for(let {g,c,list} of batches.values()){
 let mesh=new T.InstancedMesh(g,c,list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m))
 mesh.castShadow=c.isMeshPhongMaterial&&!c.emissiveIntensity;mesh.receiveShadow=true;s.add(mesh)
 }batches.clear()
}
function rounded(w,h,a){
 let p=new T.Shape(),x=w/2-a,y=h/2-a
 ;[[x,y],[-x,y],[-x,-y],[x,-y]].forEach(([u,v],i)=>p.absarc(u,v,a,i*pi/2,(i+1)*pi/2))
 return p
}
function slab(w,h,d,a,b){
 let g=new T.ExtrudeGeometry(rounded(w-2*b,h-2*b,a-b),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:2})
 return g.translate(0,0,b-d/2)
}
function contours(ch,x,y,size){
 let path=new T.ShapePath()
 for(let l of glyph[ch])l.forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](x+(a-500)*size/1000,y+(b-380)*size/1000))
 return path.toShapes(true)
}
function sign(txt,z){
 box(dark,0,219,z,166,52,6);box(tea,0,219,z+3,160,46,2)
 for(let i of [-1,1]){
 box(brass,0,219+i*22,z+4,158,1,1);box(brass,78*i,219,z+4,1,45,1)
 }
 Array.from(txt).forEach((ch,i)=>put(new T.ExtrudeGeometry(contours(ch,(i-1.5)*37,219,32),{depth:1.3,bevelSize:.25,bevelThickness:.25}),brass,0,0,z+4.4))
}
function lamp(x,z,y){
 rod(brass,x,(320+y)/2,z,.65,320-y)
 orb(silk,x,y,z,23,26,23)
 for(let j=0;j<16;j++){
 let a=j*pi/8
 for(let k=-4;k<4;k++){
 let b=(k+.5)*.29
 let radius=23.5*Math.cos(b)
 box(wood,x+radius*Math.sin(a),y+26*Math.sin(b),z+radius*Math.cos(a),.65,7.7,1.2,0,a,0)
 }}
 for(let i of [-1,1]){rod(dark,x,y+i*24,z,11,4);rod(brass,x,y+i*26,z,10,1)}
 rod(brass,x,y-31,z,2,9);rod(0xba3218,x,y-44,z,2.2,18)
}
function cup(x,y,z,a){
 rod(porcelain,x,y+3*a,z,4*a,6*a);rod(0x184e78,x,y+5.5*a,z,4.06*a,.38*a)
 rod(0x923e0e,x,y+6*a,z,3.6*a,.15*a);rod(porcelain,x,y+.3,z,5.4*a,.6)
}
function vase(x,y,z,a){
 orb(porcelain,x,y+11*a,z,9*a,12*a,9*a)
 rod(porcelain,x,y+22*a,z,4*a,9*a)
 for(let [b,q] of [[26,4.7],[17,8],[15,8.65],[6,8.4]])rod(0x175580,x,y+b*a,z,q*a,a)
}
function plant(x,z){
 vase(x,0,z,2)
 for(let i=0;i<18;i++){
 let a=i*2.4,b=54+i%6*10
 let X=x+Math.sin(a)*24,Z=z+Math.cos(a)*24
 box(0x466531,(x+X)/2,49+b/2,(z+Z)/2,.8,b+4,.8,0,0,-(X-x)/b)
 orb([0x195845,0x457339,0x779443][i%3],X,49+b,Z,7,27,2,.6*Math.cos(a),a,-.8*Math.sin(a))
 }}
const loader=new T.TextureLoader()
const backdrop=loader.load('../room'+(region+1)+'.webp',()=>init(),undefined,()=>init())
backdrop.colorSpace=T.SRGBColorSpace
const wall=new T.MeshBasicMaterial({map:backdrop,color:0xe6d9cd})
const plane=new T.PlaneGeometry()
function texture(grain){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(512,512)
 let seed=32
 for(let i=0;i<512*512;i++){
 let x=i%512,y=i>>9
 seed=seed*16807%2147483647
 let n=seed/2147483647
 let a=grain?213+22*Math.sin(y*.43+4*Math.sin(x*.02+y*.034))+32*n:165+90*n
 data.data.set([a,a,a,255],4*i)
 }
 ctx.putImageData(data,0,0)
 let m=new T.CanvasTexture(canvas);m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
mat(wood).map=texture(true)
let cloth=mat(felt,.96);cloth.map=texture(false);cloth.map.repeat.set(.034,.034)
const fabric=new T.MeshBasicMaterial({color:0xffe5aa})
const neon=new T.MeshBasicMaterial({color:id===4?0x48ffb9:0x8bdfff})
const floor=mat(id==2?0x222738:0x93623d,.42);floor.map=mat(wood).map
box(floor,0,-2,0,720,4,720)
for(let side=0;side<4;side++){
 pivot.rotation.y=side*pi/2
 put(plane,wall,0,104,-350,706,397,1)
 for(let k of [-1,1]){
 let x=k*161
 rod(wood,x,145,-187,8,290)
 for(let y of [11,19,209,216,237])rod(brass,x,y,-187,8.4,2)
 box(wood,0,236,-187,344,12,12)
 if(id===0||id===3){
 lamp(k*122,-179,185)
 for(let j=0;j<5;j++){
 box(dark,k*(158-j*12),214,-181,2,34,3)
 box(brass,k*(152-j*12),213,-180,7,7,1,0,0,.785)
 }
 if(id===3)lamp(k*76,-205,201)
 }else if(id===1){
 for(let j=0;j<6;j++)box(dark,k*(91+j*12),121,-180,1.6,225,2)
 for(let j=0;j<12;j++)box(wood,k*122,18+j*18,-180,63,1.4,2)
 box(fabric,k*123,151,-191,62,150,1)
 }else if(id===2){
 for(let j=0;j<4;j++)box(neon,k*(100+j*10),124,-180,2,200-j*12,2)
 box(neon,0,225,-180,318,3,3)
 }else if(id===4){
 for(let j=0;j<3;j++)box(dark,k*(80+j*33),133,-180,3,192,4)
 for(let y of [90,186])box(neon,k*122,y,-180,82,1,3)
 }else{
 for(let j=0;j<8;j++){
 rod(wood,k*(86+j*9),41,-172,2,82)
 for(let y of [19,73])box(wood,k*121,y,-172,78,4,4)
 }}
 }
 if(id!==2)plant(-156,-149)
}
pivot.rotation.y=0
// Carved table, inset baize and brass stringing
const topGeo=slab(125,125,9,7,1.6)
put(topGeo,wood,0,74,0,1,1,1,-pi/2)
put(slab(111,111,1,5,.25),brass,0,78.35,0,1,1,1,-pi/2)
put(slab(109,109,1,4,.22),cloth,0,78.5,0,1,1,1,-pi/2)
for(let i=0;i<4;i++){
 pivot.rotation.y=i*pi/2
 box(wood,51,35,51,10,70,10)
 for(let y of [6,54,66])box(brass,51,y,51,10.6,2,10.6)
 box(dark,0,63,51,101,14,6);box(brass,0,59,54,98,1,1)
 box(brass,0,78.55,59,106,.2,.48)
 if(id===5){
 rod(porcelain,54,79.3,53,5.1,.58);orb(porcelain,54,82,53,4,2.8,4);rod(brass,54,83.8,53,4.25,.5);orb(porcelain,54,84,53,3.9,1.5,3.9);rod(porcelain,54,85.8,53,1.1,1)
 }else if(id===2){box(neon,54,79.4,53,5,.2,5)}else cup(54,78.6,53,.88)
 for(let k of [-1,1]){
 for(let j of [-1,1])rod(wood,22*k,23,90+j*20,2.4,46)
 rod(wood,22*k,74,110,2.7,56)
 rod(brass,22*k,94,110,2.9,3)
 box(wood,22*k,22,90,3,4,42)
 }
 put(slab(52,47,5,6,1),wood,0,46,90,1,1,1,-pi/2)
 put(slab(46,41,5,5,1.5),tea,0,50,90,1,1,1,-pi/2)
 for(let k=-2;k<=2;k++)box(wood,6*k,75,110,3,46,3)
 put(slab(56,10,7,4,1),wood,0,100,110)
 orb(brass,0,87,108,6,6,1.2)
}
pivot.rotation.y=0
const ivory=mat(0xfff5db,.29),back=mat([0x057762,0xb56b23,0x235ea3,0x932119,0x078085,0x4b7d33][id],.24),red=0xb2150e,blue=0x102c54,green=0x006338
const body=slab(3.6,4.85,1.95,.41,.18),base=slab(3.59,4.84,.65,.41,.13)
const faces={}
function carve(t){
 let surface=rounded(3.24,4.49,.23),parts=[],islands=[]
 function cut(p,color){
 surface.holes.push(p)
 for(let hole of p.holes){let island=new T.Shape();island.curves=hole.curves;islands.push(island)}
 let g=new T.ExtrudeGeometry(p,{depth:.085,bevelEnabled:false,curveSegments:6})
 // Remove the cap at the mouth of each recess
 let pos=g.attributes.position,arr=[]
 for(let i=0;i<pos.count;i+=3){
 if([0,1,2].every(k=>pos.getZ(i+k)>.08))continue
 for(let k=i;k<i+3;k++)arr.push(pos.getX(k),pos.getY(k),pos.getZ(k))
 }
 let recess=new T.BufferGeometry()
 recess.setAttribute('position',new T.Float32BufferAttribute(arr,3));recess.computeVertexNormals()
 parts.push([recess,color,-.084])
 }
 function letter(ch,y,a,c){for(let p of contours(ch,0,y,a))cut(p,c)}
 function circle(x,y,a){let p=new T.Shape();for(let i=0;i<12;i++)p[i?"lineTo":"moveTo"](x+a*Math.cos(i*pi/6),y+a*Math.sin(i*pi/6));return p}
 let n=t%9+1
 if(t<9){letter('一二三四五六七八九'[n-1],1.07,2.16,blue);letter('萬',-1,2.15,red)}
 else if(t===33){let p=rounded(2.55,3.65,.18);p.holes.push(rounded(2.09,3.19,.11));cut(p,blue)}
 else if(t>=27)letter('東南西北中發'[t-27],0,3.16,t===31?red:t===32?green:blue)
 else if(t===18){
 let bird=new T.Shape();bird.moveTo(-1.3,-1.8);bird.lineTo(-.6,.3);bird.quadraticCurveTo(.2,2.6,1.32,1.12);bird.lineTo(.86,1);bird.quadraticCurveTo(.6,-.9,-.42,-.87);bird.lineTo(-1.3,-1.8);cut(bird,green);cut(circle(.61,1.86,.21),red)
 }else{
 let pattern=['','5','28','159','1379','13579','134679','1234679','12346789','123456789'][n]
 for(let id of pattern){
 let x=((id-1)%3-1)*.94,y=(1-Math.floor((id-1)/3))*1.36,c=id==5||n===7&&id<=3?red:id<4?blue:green
 if(t<18){
 let a=n===1?1.25:n===2?.74:.44
 let p=circle(x,y,a);p.holes.push(circle(x,y,a*.58));cut(p,c);let dot=circle(x,y,a*.34);islands.at(-1).holes.push(dot);let ring=surface.holes;cut(dot,c);ring.pop()
 }else{
 let p=new T.Shape()
 ;[[-.24,-.56],[.24,-.56],[.15,-.1],[.24,0],[.15,.1],[.24,.56],[-.24,.56],[-.15,.1],[-.24,0],[-.15,-.1]].forEach(([u,v],i)=>p[i?'lineTo':'moveTo'](x+u,y+v))
 cut(p,c)
 }
 }}
 parts.push([new T.ShapeGeometry([surface,...islands],6),ivory,0])
 return parts
}
// Close the ivory bevel with the perforated face instead of a solid cap
let pos=body.attributes.position,indices=[]
for(let i=0;i<pos.count;i+=3)if(![0,1,2].every(k=>pos.getZ(i+k)>.974))indices.push(i,i+1,i+2)
body.setIndex(indices)
function tile3(t,x,y,z,angle){
 const add=(g,c,d)=>put(g,c,x,y-Math.sin(angle)*d,z+Math.cos(angle)*d,1,1,1,angle===pi?0:angle,angle===pi?pi:0)
 add(body,ivory,.325);add(base,back,-.975)
 if(t===null){add(blank,ivory,1.3);return}
 for(let [g,c,d] of faces[t]??=carve(t))add(g,c,1.3+d)
}
const blank=new T.ShapeGeometry(rounded(3.24,4.49,.23))
const shadeCanvas=document.createElement('canvas')
shadeCanvas.width=shadeCanvas.height=128
const pen=shadeCanvas.getContext('2d'),grad=pen.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#000d');grad.addColorStop(.57,'#0008');grad.addColorStop(1,'#0000')
pen.fillStyle=grad;pen.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false})
function shadow(x,y,z,w,h){put(plane,shade,x,y,z,w,h,1,-pi/2)}
shadow(0,.1,0,246,246)
for(let j=0;j<4;j++){
 pivot.rotation.y=j*pi/2
 shadow(0,.2,90,92,83)
 shadow(0,79.06,46,76,6)
 shadow(0,79.06,31,56,10)
 shadow(0,79.06,12,19,9)
 shadow(-156,.15,-149,73,75)
 shadow(54,79.07,53,15,15)
}
pivot.rotation.y=0
for(let i=0;i<4;i++){
 pivot.rotation.y=i*pi/2
 const hand=[[0,1,2,5,5,9,10,11,15,19,20,31,32],[1,2,3,7,8,11,12,13,18,19,20,22,23],[3,4,6,6,7,9,10,12,13,14,22,23,24],[0,3,4,6,8,12,13,15,16,17,21,21,22]][i]
 if(id===1)hand.forEach((v,k)=>{if(v>0&&v<8)hand[k]=9+k})
 if(id===5&&!i)hand.splice(11,2,21,25)
 if(id===3)hand.push(25,27+i,33)
 hand.forEach((t,k)=>tile3(t,(k-(hand.length-1)/2)*3.74,81.43,46,0))
 for(let k=0;k<20;k++)tile3(null,(Math.floor(k/2)-4.5)*3.71,80.31+k%2*2.61,31,pi/2)
 for(let k=0;k<3;k++)tile3((k*7+3*i)%27,(k-1)*3.84,80.31,12,-pi/2)
 for(let j=0;j<2;j++){
 box(brass,0,79.03,51+j*.45,97,.04,.1)
 box(brass,47,79.03,48,5,.04,.18)
 box(brass,44.5,79.03,49.5,.18,.04,3)
 }
 if(id===0&&i===2){
 rod(wood,86,33,84,20,66);rod(brass,86,66,84,20,.8)
 for(let y of [68,75,82]){rod(0xca823b,86,y,84,16,7);rod(0xf3c788,86,y+3,84,16.3,1)}
 for(let n=0;n<5;n++)orb(porcelain,86+9*Math.cos(n*1.257),86,84+9*Math.sin(n*1.257),4.7,4,4.7)
 }
}
pivot.rotation.y=0
flush()
s.add(new T.HemisphereLight(0xffefdc,0xffc199,.99))
let sun=new T.DirectionalLight(0xffdfa5,1.7)
sun.position.set(-160,265,115);sun.target.position.y=65;s.add(sun,sun.target)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:1,far:690})
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.055;sun.shadow.bias=-.00012
let light=new T.PointLight(0xffce8c,9300,430,2);light.position.set(30,198,-15);s.add(light)
r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
for(let m of Object.values(mats))m.envMapIntensity=.32
let mode=0,start=performance.now(),az=0,el=0,dist=0,focus=0,offset=0
const ceiling=new T.Group()
for(let j=-6;j<=6;j++){
 let beam=new T.Mesh(cube,mat(j%2?wood:dark))
 beam.scale.set(710,14,13);beam.position.set(0,282,j*55)
 ceiling.add(beam)
}
const roof=new T.Mesh(cube,mat(wood))
roof.scale.set(710,8,710);roof.position.y=293;ceiling.add(roof)
s.add(ceiling)
function draw(){
 cam.position.set(dist*Math.sin(az)*Math.cos(el),focus+dist*Math.sin(el),dist*Math.cos(az)*Math.cos(el))
 cam.lookAt(0,focus,0)
 cam.fov=cam.aspect<1?Math.min(96,54/cam.aspect):49
 cam.updateProjectionMatrix();r.render(s,cam)
}
function frame(t){
 let u=Math.min(1,t);u=u*u*(3-2*u)
 az=-.47*(1-u);el=.43+.01*u;dist=193-82*u;focus=116-30*u
 draw()
}
function go(i){
 mode=i;start=performance.now()
 document.querySelectorAll('nav button').forEach((b,k)=>b.classList.toggle('on',k===i+1))
 if(i<0)frame(0)
 else{az=i*pi/2;el=.44;dist=111;focus=86;draw()}
}
function animate(now){
 if(mode===-1){let t=(now-start)/5200;frame(Math.max(0,t));if(t>=1)go(0)}
 requestAnimationFrame(animate)
}
let last
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);last=e;mode=5}
cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){az-=(e.clientX-last.clientX)*.006;el=Math.max(.08,Math.min(1.54,el+(e.clientY-last.clientY)*.005));last=e;draw()}}
cv.onwheel=e=>{mode=5;dist=Math.max(69,Math.min(193,dist*Math.exp(e.deltaY*.001)));draw()}
function init(){
 window.onresize=()=>{r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;draw()}
 r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;go(-1);document.querySelector("#loading").remove();window.ready=true
 if(!capture){if(matchMedia("(prefers-reduced-motion: reduce)").matches)go(0);requestAnimationFrame(animate)}
}
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return
 if(e.key==='Escape')finish(false)
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')go(((mode>=0&&mode<4?mode:0)+(e.key==='ArrowRight'?1:3))%4)
})
