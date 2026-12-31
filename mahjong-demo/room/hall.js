const args=new URLSearchParams(location.search),id=+args.get('hall')||0
const felt=[0x075948,0x43584c,0x315953,0x662325,0x005059,0x3f5c36][id]
const T=THREE,pi=Math.PI,s=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.15,1800),
r=new T.WebGLRenderer({canvas:document.getElementById('GameCanvas'),antialias:true,preserveDrawingBuffer:true}),cv=r.domElement
s.background=new T.Color(0x2d130f)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const wood=[0x543127,0x79563a,0x762016,0x6e1c0f,0x392322,0xa26529][id],dark=0x391815,gold=0xe0a954,tea=felt,jade=0x158473,cream=0xffefcb,
cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),tube=new T.CylinderGeometry(1,1,1,24),
mats={},batches=new Map(),pivot=new ccm.Node('Room'),transform=new ccm.Node('Instance'),view=new ccm.Node('View')
const hallScene=new ccm.Scene('Hall-'+id)
hallScene.addChild(pivot);hallScene.addChild(view)
transform.parent=pivot
const q3=new T.Quaternion(),angles=new T.Euler(),matrix=[]
const cupMesh=new T.BufferGeometry()
cupMesh.setAttribute('position',new T.Float32BufferAttribute(cupData[0],3))
cupMesh.setIndex(cupData[1]);cupMesh.computeVertexNormals()
function mat(c,rough=.45,metal=0,light=0){
 let k=[c,rough,metal,light].join()
 return mats[k]??=new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:c,emissiveIntensity:light,side:T.FrontSide})
}
const brass=mat(gold,.28,.53),porcelain=mat(id===5?0xb5c7c4:0xf3ecd9,.23),silk=mat(id===3?0xcd3517:0xff9638,.65,0,id===3?.58:.88)
const autumnBlade=makeBlade40()
function put(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 if(typeof c==='number')c=mat(c)
 if(g===cube && Math.min(w,h,d)>=2 && Math.max(w,h,d)<200 && Math.abs(z)<192 &&
    (c===brass||c===mat(wood)||c===mat(dark)||c===porcelain))g=easedBox(w,h,d)
 if(g===autumnBlade)c.side=T.DoubleSide
 const part=new ccm.Node('Mesh'+g.id)
 part.parent=hallScene
 const transform=part
 transform.setPosition(x,y,z);transform.setScale(w,h,d)
 q3.setFromEuler(angles.set(rx,ry,rz))
 transform.setRotation(q3.x,q3.y,q3.z,q3.w)
 ccm.Mat4.toArray(matrix,ccm.Mat4.multiply(new ccm.Mat4(),pivot.worldMatrix,transform.worldMatrix))
 let key=g.id+'-'+c.id
 if(!batches.has(key))batches.set(key,{g,c,list:[]})
 batches.get(key).list.push(new T.Matrix4().fromArray(matrix))
}
const box=(...a)=>put(cube,...a),orb=(...a)=>put(ball,...a),rod=(c,x,y,z,a,h)=>put(tube,c,x,y,z,a,h,a)
// Two bevel bands per edge. Compensate for the nonuniform instance scale.
const eased=new Map()
function easedBox(w,h,d){
 const size=[w,h,d],r=Math.min(.27,Math.min(...size)*.125)
 const inset=size.map(x=>Math.max(.001,Math.round(1000*r/x)/1000))
 const key=inset.join()
 if(eased.has(key))return eased.get(key)
 const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
  let a=[p.getX(i),p.getY(i),p.getZ(i)],m=a.filter(x=>Math.abs(x)>.45).length
  const normal=a.map((x,j)=>Math.abs(x)>.45?Math.sign(x)*size[j]:0)
  const l=Math.hypot(...normal)
  n.setXYZ(i,...normal.map(x=>x/l))
  p.setXYZ(i,...a.map((x,j)=>Math.sign(x)*(.5-inset[j]*(1-(normal[j]?1/Math.sqrt(m):0)))))
 }
 eased.set(key,g);return g
}
function flush(){
 for(let {g,c,list} of batches.values()){
 let mesh=new T.InstancedMesh(g,c,list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m))
 mesh.castShadow=c.isMeshStandardMaterial&&!c.emissiveIntensity;mesh.receiveShadow=true;s.add(mesh)
 }batches.clear()
}
function rounded(w,h,a){
 let p=new T.Shape(),x=w/2-a,y=h/2-a
 ;[[x,y],[-x,y],[-x,-y],[x,-y]].forEach(([u,v],i)=>p.absarc(u,v,a,i*pi/2,(i+1)*pi/2))
 return p
}
function slab(w,h,d,a,b){
 let g=new T.ExtrudeGeometry(rounded(w-2*b,h-2*b,a-b),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:3})
 return g.translate(0,0,b-d/2)
}
function contours(ch,x,y,size){
 let path=new T.ShapePath()
 for(let l of glyph[ch])l.forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](x+(a-500)*size/1000,y+(b-380)*size/1000))
 return path.toShapes(true)
}
function sign(txt,z){
 box(dark,0,188,z,166,45,6);box(tea,0,188,z+3,160,43,2)
 for(let i of [-1,1]){
 box(brass,0,188+i*22,z+4,158,1,1);box(brass,78*i,188,z+4,1,45,1)
 }
 Array.from(txt).forEach((ch,i)=>put(new T.ExtrudeGeometry(contours(ch,(i-1.5)*37,188,32),{depth:1.3,bevelSize:.25,bevelThickness:.25}),brass,0,0,z+4.4))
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
 if(!id){
 const glaze=mat(0xede3cd,.19),cobalt=mat(0x254069,.22),brew=mat(0x783308,.108)
 const saucer=turn37([[0,.02],[2.24,.02],[2.27,.13],[4.08,.3],[5.26,.73],[5.32,.84],[5.28,.92],[5.13,.95],[4.01,.55],[2.05,.34],[0,.34]],80)
 const bowl=turn37([[0,.35],[2.04,.35],[2.12,.42],[2.12,.75],[2.5,.98],[3.28,1.9],[3.71,2.73],[4.02,3.75],[4.17,4.92],[4.29,5.44],[4.26,5.54],[4.115,5.54],[3.97,5.08],[3.86,4.13],[3.66,3.27],[3.18,2.18],[2.39,1.45],[1.74,1.22],[0,1.22]],96)
 for(const g of [saucer,bowl])put(g,glaze,x,y,z,a,a,a)
 for(const [r,h,w] of [[5.22,.953,.083],[4.84,.83,.038],[4.23,5.15,.068],[4.17,4.88,.039],[2.108,.64,.042]])put(new T.TorusGeometry(r,w,8,80),cobalt,x,y+h*a,z,a,a,a,pi/2)
 put(turn37([[3.96,4.84],[3.88,4.755],[3.77,4.72],[0,4.72]],96),brew,x,y,z,a,a,a)
 return
 }

 put(cupMesh,porcelain,x,y+.5*a,z,a,a,a);rod(brass,x,y+5.48*a,z,4.24*a,.14*a)
 rod(mat(0x97410d,.1),x,y+5.57*a,z,4.08*a,.08*a)
 rod(0x1e4563,x,y+.68*a,z,5.25*a,.14*a)
 rod(0x923e0e,x,y+5.21*a,z,3.96*a,.15*a);rod(porcelain,x,y+.3,z,5.4*a,.6)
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
const cloth=mat(felt,.96),neon=new T.MeshBasicMaterial({color:0x49e9da})
const lit=c=>new T.MeshBasicMaterial({color:c})
const milk=lit(0xffdf99),sky=lit([0xffedd1,0xffdcab,0xffe7c7,0x6a466f,0x17245a,0xe0ffcd][id])
const ring=new T.TorusGeometry(1,.046,8,48)
function model([v,f]){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals();return g
}
const column=model(carving.column),urn=model(carving.urn)
const leafMesh=new T.SphereGeometry(1,8,5)
if(!id){
 let p=leafMesh.attributes.position
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),y=p.getY(j)
 p.setXYZ(j,x*(.86-.38*y),y,p.getZ(j)*.21+1.31*y*y+.56*Math.abs(x))
 }
 leafMesh.computeVertexNormals()
}
const [shade,foot,lid,pot,ridge,baluster,planter]=Object.values(lathe).map(model)
sky.fog=false
sky.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(vec3(1.36,1.16,.86),vec3(.3,.55,.86),smoothstep(.35,1.,gl_FragCoord.y/'+innerHeight+'.0));')
}
const night=id===3||id===4
const slate=mat(0x38434a),bone=mat(0xdac9ab),ink=mat(0x181617),cinnabar=mat(0x881c12)
const jadeLight=lit(0x81fff1),rose=lit(0xff5376)
const offices=[0x544946,0x706457,0x929692,0xbcd2c8,0xf1ce98,0xffddaf,0x9bc1df,0x314460].map(lit)
function office(x,y,z,w,h,t){
 if(rand()<t)return
 box(offices[Math.floor(rand()*offices.length)],x,y,z,w,h*(.49+.51*rand()),.34)
}
let seed=333
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function beam(c,x,y,z,X,Y,Z,w){
 let v=new T.Vector3(X-x,Y-y,Z-z),l=v.length()
 let e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 put(tube,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,l,w,e.x,e.y,e.z)
}
function lantern(x,y,z,a=1){
 rod(dark,x,(y+280)/2,z,id===3?.17:.65,280-y)
 put(shade,silk,x,y,z,a,a,a)
 for(let k of [-1,1]){
 rod(ink,x,y+k*23*a,z,9*a,4*a)
 rod(brass,x,y+k*25*a,z,9.2*a,.9*a)
 }
 for(let j=0;j<9;j++)rod(j%3?cinnabar:brass,x+Math.cos(j*.7)*a,y-36*a,z+Math.sin(j*.7)*a,.42*a,19*a)
}
function eave(x,y,z,n,up){
 if(id===3){
  // Join both eaves and soffit across changes of pitch at the swept corners.
  const xyz=[],faces=[],profile=[[1,-.45],[-60,17.55],[-60,13],[1,-5],[1,-.45]]
  for(let i=-2*n;i<=2*n;i++){
   const a=i/(2*n),h=y+up*a**4
   for(let [dz,dy] of profile)xyz.push(x+i*3.5,h+dy,z+dz)
   if(i===2*n)break
   const f=(i+2*n)*5
   for(let p=f;p<f+4;p++)faces.push(p,p+5,p+1,p+1,p+5,p+6)
   const v=y+up*((i+1)/(2*n))**4
   beam(mat(0x286157,.36,.1,.1),x+i*3.5,h-2,z+1,x+(i+1)*3.5,v-2,z+1,1.62)
   beam(brass,x+i*3.5,h-4,z+1,x+(i+1)*3.5,v-4,z+1,.48)
   beam(slate,x+i*3.5,h,z,x+i*3.5,h+18,z-60,.97)
  }
  const roof=mat(0x2b393d,.63);roof.side=T.DoubleSide
  const surface=new T.BufferGeometry()
  surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  surface.setIndex(faces);surface.computeVertexNormals();put(surface,roof,0,0,0)
  box(wood,x,y-9,z-18,n*14,9,16)
  return
 }

 for(let i=-n;i<=n;i++){
 let h=y+up*(i/n)**4
 for(let j=0;j<3;j++){
 put(ridge,slate,x+i*7,h+6*j,z-20*j,1,1,1,-1.28)
 box(ink,x+i*7,h-3+6*j,z-20*j-8,7.2,2,22,.29)
 }
 rodEnd(x+i*7,h,z+1)
 }
 box(wood,x,y-9,z-18,n*14,9,16)
 box(brass,x,y-6,z-9,n*14,1,1)
}
function rodEnd(x,y,z){
 put(tube,0x464843,x,y,z,1.72,1.2,1.72,pi/2)
 put(ring,slate,x,y,z+.66,1.46,1.46,2.9)
 put(tube,0x605e55,x,y,z+.66,.59,.31,.59,pi/2)
}
function canopy(x,y,z,palette){
 const bark=mat(id===1?0x55372c:0x655044,.92)
 let trunk=limb40(bark,[[x-14,0,z],[x-10,30,z+3],[x-12,62,z-4],[x,y-71,z],[x+6,y-47,z+2]],6,.38)
 for(let j=0;j<14;j++){
  const p=trunk.getPointAt(.67+rand()*.33)
  const X=x+rand()*135-67,Y=y+rand()*64-32,Z=z+rand()*60-30
  limb40(bark,[[p.x,p.y,p.z],[p.x*.62+X*.38,p.y+19,Z*.25+p.z*.75],[X+rand()*9-4,Y-10,Z-7],[X,Y,Z]],1.8)
  for(let n=0;n<4;n++){
   let a=rand()*6.28,b=rand()*18+8
   let path=limb40(bark,[[X,Y,Z],[X+.57*b*Math.cos(a),Y+6,Z+.4*b*Math.sin(a)],[X+b*Math.cos(a),Y+rand()*18-6,Z+b*Math.sin(a)]],.41)
   for(let k=0;k<19;k++){
    let v=path.getPointAt(rand()),size=1.1+rand()*1.54
    put(autumnBlade,palette[k%3],v.x+rand()*4-2,v.y+rand()*4-2,v.z+rand()*4-2,size,size,size,rand()*2-1,a,rand()*6)
   }
  }
 }
}

function lattice(x,y,z,w,h){
 box(wood,x,y,z,w,2,4)
 for(let k of [-1,1]){
 box(wood,x+k*w/2,y,z,2,h,4)
 box(wood,x,y+k*h/2,z,w,2,4)
 box(brass,x+k*w*.4,y,z,1,h*.84,2)
 box(brass,x,y+k*h*.42,z,w*.8,1,2)
 }
}
box(ink,0,-3,0,800,5,800)
for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
 let x=i*38,z=j*38
 box(!id?[0x877565,0x807263,0x897567,0x836f60,0x877668][Math.floor(rand()*5)]:[0x887261,0x927044,0x706f68,0x733d31,0x304745,0x807a61][id],x,-1,z,37.6,2,37.6)
 
}
for(let side=0;side<4;side++){
 pivot.setRotationFromEuler(0,90*side,0)
 if(id||side)box(sky,0,140,-590,1200,680,2)
 box(wood,0,246,-175,354,24,19)
 for(let h of [235,241,254])box(brass,0,h,-165,350,.9,1)
 for(let j=-8;j<=8;j++)lattice(j*20,220,-175,20,28)
 put(column,wood,175,0,-175);put(foot,slate,175,0,-175)
 for(let k of [-1,1]){
 for(let j=0;j<4;j++)box(wood,k*(163-j*5),180+j*13,-175,16+j*10,10,16)
 beam(wood,k*172,157,-175,k*95,236,-175,4)
 }
 if(side===2||side%2&&id!==4){
 box(id===1?bone:dark,0,122,-208,414,252,9)
 for(let j=-4;j<=4;j++){
 let x=j*40
 box(wood,x,110,-185,5,224,28)
 for(let y of [30,84,138,192]){
 box(wood,x+20,y,-186,40,4,32)
 if(rand()<.48){
 let a=.41+rand()*.42
 put(urn,rand()<.5?porcelain:tea,x+20,y+2,-181,a,a,a)
 }
 else for(let n=0;n<5;n++)box(n%2?bone:wood,x+18,y+4+n*3,-182,24,2.8,15,0,rand()*.26)
 }}
 if(side===2)for(let x of [-117,117])lantern(x,172,-140,.82)
 continue
 }
 // Each opening has its own exterior in centimetres
if(side!==2){
 const stone=mat(0x636968,.86)
 if(id!==4&&id!==0){
 box(stone,0,-5,-396,785,9,469)
 for(let j=-9;j<=9;j++)for(let k=0;k<4;k++)box((j+k)%2?0x857e72:0x999088,j*39,0,-216-k*39,38.5,1,38.5)
 for(let j=-12;j<=12;j++){
 let x=j*34,h=75+rand()*59
 box(id===3?0x442c38:0x746658,x,h/2,-529,34,h,24)
 if(id!==3){
 for(let k=0;k<11;k++){
  const u=x+rand()*38-18,v=h+rand()*27-8
  for(let a=0;a<12;a++)put(autumnBlade,[0x435743,0x68714c,0x4a523a][a%3],u+rand()*13-6,v+rand()*9,-510+rand()*17,3,4,3,rand()*2,rand()*2,rand()*6)
 }
}
 }
 }
 if(id===2||id===3){
 for(let x=-160;x<=160;x+=10)put(baluster,id===2?bone:wood,x,39,-230,1,1.6,1)
 for(let y of [34,82,86])box(id===2?bone:wood,0,y,-230,336,5,9)
 }
 if(id===0){
 for(let x of [-147,147])for(let k=0;k<13;k++)box(dark,x,13+k*8,-163,43,3,5)
 }
 if(id===1){
 for(let j=-6;j<=6;j++){
 let x=j*16
 for(let k=0;k<6;k++)box(0x605844,x,1+k*.6,-227-k*20,15.6,2,19.6)
 }
 for(let x of [-58,58]){
 put(foot,stone,x,0,-265)
 rod(stone,x,38,-265,5,54)
 for(let y of [63,85])box(stone,x,y,-265,28,5,28)
 box(milk,x,74,-265,17,18,17)
 for(let k of [-9,9])box(stone,x+k,74,-256,2,20,2)
 for(let k=0;k<8;k++)box(stone,x,88+k*1.6,-265,34-k*4,2,34-k*4)
 orb(stone,x,103,-265,4,6,4)
 }
 }
 if(id===2){
 for(let x of [-126,-84,-42,0,42,84,126]){
 rod(cinnabar,x,76,-354,4,142);put(foot,stone,x,0,-354)
 box(0x144945,x,129,-351,42,16,6)
 for(let j=-2;j<=2;j++){
 box(wood,x+j*7,80,-365,1.34,79,5)
   box(0x723d2b,x+j*7,53,-364,5.36,21,4)
   if(j===0)put(ring,brass,x+2,68,-359,1.61,1.61,1.61)
 for(let h of [73,89,105]){
    box(wood,x+j*7,h,-361,7,.85,2)
    for(let a of [-1,1])box(wood,x+j*7+a*1.6,h+2,-361,.8,4.5,1,0,0,a*.78)
   }
 }
 for(let j=0;j<4;j++)box(j%2?0x125254:brass,x,137+j*3,-348,43,1.5,7)
 }
 for(let j=0;j<5;j++)box(stone,0,j*6,-351,158-j*12,6,78-j*12)
 }
 if(id===3){
 for(let j=-5;j<=5;j++){
 let x=j*19
 rod(cinnabar,x,66,-310,2,105)
 for(let k=0;k<4;k++)box(brass,x,49+31*k,-306,19,1,4)
 if(j%2===0)lantern(x,88,-279,.31)
 }
 for(let x of [-92,92])for(let k=0;k<7;k++){
 box(bone,x,104+k*5,-177,12,1,13)
 box(wood,x,107+k*5,-177,11,4,12)
 }
 for(let k=0;k<8;k++)box(stone,0,k*4,-289,165-k*10,5,94-k*10)
 }
 if(id===4){
 box(0x0e263c,0,43,-339,1100,3,290)
 for(let j=0;j<420;j++){
 let x=rand()*790-395,z=-210-rand()*209
 box([0x225470,0x276283,0x1b3756,0x244357,0x31738b,0x99634a][j%6],x,44.7+rand()*.3,z,rand()*16+1,.18,.7+rand()*2)
 }
 for(let j=-23;j<=23;j++){
 let x=j*18
 box(ink,x,59,-414,18,28,22)
 for(let u=-2;u<=2;u++)office(x+3*u,67+rand()*3,-402,2,.8,.35)
 if(rand()<.46)box(0x16243c,x,74,-410,9+rand()*7,rand()*12,12)
 }
 for(let k=0;k<2;k++){
 let x=-66+k*169,z=-297-k*66
 box(ink,x,49,z,65,7,18);box(0x18594e,x,56,z,54,9,15)
 for(let j=-5;j<=5;j++)office(x+j*4.6,57,z+8,3.3,4,.12)
 box(bone,x,62,z,57,2,17)
 }
 }
 if(id===5){
 box(bone,0,65,-392,615,130,15);eave(0,133,-361,40,9)
 for(let j=-4;j<=4;j++){
 box(j===-1||j===2?mat(0x997553,.85,0,.53):mat(0x673d29,.69),j*42,58,-370,38,97,6)
 for(let y of [21,54,87,101])box(wood,j*42,y,-362,40,2,3)
 if(j===-1||j===2){
  for(let k of [-1,1])box(wood,j*42+k*13,61,-359,13,87,2,0,-k*.67)
 }
 box(slate,j*42,6,-360,41,12,27)
 for(let k=-3;k<=3;k++)box(wood,j*42+k*5,64,-365,1.2,80,5)
 }
 for(let j=-15;j<=15;j++)for(let k=0;k<5;k++)beam(wood,j*11,6+k*13,-171,j*11+11,18+k*13,-171,1)
 }
}
 if(!id){
 for(let i=-4;i<=4;i++){
 let x=i*37
 if(i)box(wood,x,82,-189,2.6,165,6)
 lattice(x,45,-185,37,80)
 for(let j=0;j<2;j++){
 if(Math.abs(i)<3&&j===0)continue;let y=131+j*36
 lattice(x,y,-183,37,39)
 box(lit([0x3b968d,0xe6ac5f,0xad4340,0x396f92][(i+4+j)%4]),x,y,-188,34,37,2)
 box(brass,x,y,-181,20,20,2,0,0,.785)
 box(milk,x,y,-179,17,17,2,0,0,.785)
 }}
 sign('嶺南茶樓',-166)
 for(let x of [-112,112])lantern(x,179,-126,.92)
 }
 if(id===1){
 box(0x827969,0,-2,-402,490,5,423)
 box(0x3b382e,10,32,-435,87,70,78)
 for(let j=-3;j<=3;j++)box(wood,10+j*12,37,-392,4,68,7)
 for(let j=0;j<6;j++)box(slate,10,j*3,-392,132-6*j,3,115-6*j)
 for(let j=-8;j<=8;j++)for(let k=0;k<35;k++)put(autumnBlade,[0x324330,0x506038,0x4b5f29][k%3],17*j+rand()*18-9,6+rand()*16,-335+rand()*28,3,4,3,rand()*3,rand()*3,rand()*6)
 for(let x of [-98,112])canopy(x,158,-287,[0x932212,0xcc3416,0xf88221])
 for(let i=0;i<5;i++){
 let w=10-i,y=87+i*34
 box(dark,10,y,-435,w*8,35,70);eave(10,y+12,-391,w,12)
 }
 rod(brass,10,253,-432,1.6,53)
 for(let x of [-125,125]){
 box(milk,x,112,-196,95,220,3)
 for(let j=-4;j<=4;j++)box(wood,x+j*11,112,-193,1.6,222,4)
 for(let j=0;j<15;j++)box(wood,x,14*j,-193,96,1.6,4)
 box(milk,x,162,-141,23,48,23)
 for(let y of [137,187])box(ink,x,y,-141,26,3,26)
 for(let k of [-11,11])box(ink,x+k,162,-129,1,50,1)
 rod(ink,x,221,-141,.8,68)
 }}
 if(id===2){
 box(cinnabar,0,77,-408,390,148,62);eave(0,148,-359,27,16)
 canopy(-58,173,-284,[0xe39d1c,0xffc32a,0xffde58])
 let wall=new T.Shape();wall.moveTo(-192,0);wall.lineTo(192,0);wall.lineTo(192,239);wall.lineTo(-192,239)
 let hole=new T.Path();hole.absarc(0,109,92,0,pi*2,true);wall.holes.push(hole)
 put(new T.ExtrudeGeometry(wall,{depth:12,bevelEnabled:false}),bone,0,0,-213)
 for(let i=0;i<96;i++)box(i%2?0x505359:0x606060,98*Math.sin(i*pi/48),109+98*Math.cos(i*pi/48),-201,6.2,13,15,0,0,-i*pi/48)
 for(let k of [-1,1]){rod(cinnabar,k*152,121,-158,11,242);lantern(k*111,167,-138,.83)}
 }
 if(id===3){
 for(let i=0;i<3;i++){
 let y=95+43*i
 box(0x631b13,0,y-24,-353,254-i*32,47,64)
 for(let j=-6+i;j<=5-i;j++){
  let x=j*17+8.5
  rod(cinnabar,x,y-23,-312,1.53,39)
  for(let k of [-14,14])rod(brass,x,y-23+k,-312,1.64,.93)
  box(0x284742,x,y-12,-309,8,2,9)
  box(wood,x,y-9,-307,13,2,11)
 for(let d of [-1,1]){
 beam(0x642817,x,y-16,-305,x+d*6,y-9,-304,.69)
 box(0xa35228,x+d*4,y-8,-303,3,.94,4)
 }
 box(0x2e332a,x,y-7,-301,15,1.36,4)
 }
 for(let j=-5+i;j<=5-i;j++){
  let x=j*17,a=y-23
  box(dark,x,a,-318,15,34,3)
  let paper=offices[[0,1,4,5,4,0,1][Math.floor(rand()*7)]]
  box(paper,x,a,-316,11,27,1)
  for(let k of [-4,-2,0,2,4])box(wood,x+k,a,-315,.38,27,1)
  for(let k of [-10,0,10])box(wood,x,a+k,-315,12,.65,1)
  box(0x862113,x,a-11,-314,12,4+rand()*8,1)
 }
 eave(0,y,-292,19-i*3,26)
 }
 for(let j=-3;j<=3;j++)lantern(j*48,174+j*j*3+rand()*5,-157,.46+rand()*.11)
 for(let i=0;i<18;i++)for(let j of [-1,1])for(let k=0;k<3;k++)box(i%3?0x893824:0x723023,j*(119+k*21+i%2*.65),6+i*12,-203,21,11,33)
 }
 if(id===4){
 for(let i=-14;i<=14;i++){
 let x=i*34,h=92+rand()*107,z=-485+rand()*64
 box(i%2?0x15223f:0x203458,x,h/2,z,32,h,37)
 for(let j=-2;j<=2;j++)for(let k=74;k<h;k+=6)office(x+j*6,k,z+19,2+rand()*3,2.8,.51)
 }
 box(0x132847,42,160,-357,47,178,35)
 for(let i=0;i<3;i++)for(let j of [-1,1])beam(jadeLight,42+j*23,73+i*58,-338,42-j*23,131+i*58,-338,.84)
 for(let x of [19,65])rod(jadeLight,x,172,-338,.8,202)
 for(let i=-3;i<=3;i++)box(ink,i*76,119,-184,3,238,4)
 for(let y of [65,209])box(rose,0,y,-182,352,1,2)
 for(let j=0;j<5;j++)for(let i=-8;i<=8;i++)box(tea,20*i,j*12+6,-183,19,11,6)
 
 }
 if(id===5){
 for(let j=-18;j<=18;j++){
 if(Math.abs(j)<4)continue;let x=j*13+rand()*7,z=-245-rand()*106
 for(let k=0;k<10;k++){
 rod(j%2?0x536f32:0x758443,x,15+k*30,z,2.6,30)
 rod(0xa2a552,x,k*30,z,3,.9)
 if(k>3&&rand()<.54)for(let u=-2;u<=2;u++)put(leafMesh,u%2?0x32562e:0x729244,x+u*7,k*30+rand()*11,z+4,1.6,12,.6,.1,0,u*.8)
 }}
 for(let j=-18;j<=18;j++)rod(0x97622a,j*9,36,-180,2.8,72)
 for(let y of [22,60])box(wood,0,y,-176,338,4,4)
 for(let x of [-97,97]){
 lantern(x,172,-139,.68)
 for(let j=0;j<15;j++)rod(0xc38a43,x,166+j*1.65,-139,31-j*1.42,.8)
 }}
}

pivot.setRotationFromEuler(0,0,0)
for(let x of [[-128],[127],[],[],[-120],[128]][id]){
 put(planter,porcelain,x,59,-108)
 rod(wood,x,30,-108,9,59)
 for(let y of [9,54,58,77])rod(y===77?brass:dark,x,y,-108,12.2,1.6)
 for(let j=0;j<17;j++){
 let X=x+rand()*44-22,Y=88+rand()*47,Z=-108+rand()*27-14
 beam(0x3b5229,x,74,-108,X,Y,Z,.35)
 for(let k=0;k<9;k++)put(leafMesh,[0x224332,0x376337,0x799047][k%3],X+rand()*12-6,Y+rand()*15-7,Z+rand()*12-6,2,6,.4,rand()*3,rand()*3,rand()*3)
 if(j%3===0)for(let k=0;k<6;k++)orb(id===1?bone:0xc43a21,X+2*Math.cos(k),Y+2*Math.sin(k),Z,1.6,1.6,1.4)
 }
}
const [spire,bottle,hat]=[lathe.finial,lathe.vase,lathe.shadeB].map(model)
if(id===0){
 
}
if(id===1){
 for(let i=0;i<9;i++)rod(brass,10,228+i*4,-432,8-i*.58,1.25)
 for(let i=0;i<5;i++)for(let k=-2;k<=2;k++){
 let x=10+k*(13-i),y=83+i*34
 box(offices[[1,2,4,1,0][(k+2+i*2)%5]],x,y,-399,10-i,14,2)
 for(let u of [-3,0,3])box(ink,x+u,y,-397,1,15,1)
 }
 for(let j=0;j<5;j++){
 const deck=78+j*34,span=42-j*4
 for(let d of [-1,1]){
 box(wood,10,deck+d*3,-390,span*2.1,.87,1.6)
 box(dark,10+d*span,deck,-390,1.26,8,1.26)
 }
 for(let k=-6;k<=6;k++)box(wood,10+k*span/7,deck,-390,.61,6,1.01)
 box(0x4b3726,10,deck-4,-393,span*2.19,1.89,10)
 }
 for(let x of [-58,58])put(spire,slate,x,100,-265,.5,.48,.5)
 for(let j=0;j<80;j++)put(autumnBlade,j%2?0xa6300d:0xda7218,rand()*145-75,rand()*142+20,-230-rand()*70,1.4,1.5,1.7,rand()*5,0,rand()*6)
}
if(id===2){
 for(let j=-4;j<=4;j++){
 let x=j*30
 rod(cinnabar,x,73,-324,3,121)
 for(let y of [24,109,115])rod(mat(0x67472a,.41,.44),x,y,-324,3.22,1.02)
 for(let a of [-1,1]){
 const bx=x+a*7.4
 box(0x5c2017,bx,65,-325,8.4,23,1.82)
 box(0x832b1c,bx,65,-323.9,6.9,20,.67)
 put(tube,brass,bx,72,-323.1,1.25,.63,1.25,pi/2)
 put(ring,brass,bx,70.98,-322.45,1.22,1.46,2.81,.12)
 }
 for(let y of [120,126,132])box(y===126?0x165743:brass,x,y,-321,30,3,5)
 for(let k=-3;k<=3;k++)box(k%2?0x305a75:brass,x+k*4,126,-318,3,3,1,0,0,.785)
 }
 for(let j=-4;j<=4;j++)put(spire,bone,j*18,59,-285,.45,.56,.45)
 for(let j=0;j<120;j++)put(autumnBlade,j%2?0xffb715:0xee8318,rand()*156-78,rand()*160+28,-240,1.4,1.5,1.6,rand()*4,0,rand()*6)
}
if(id===3){
 for(let k of [-1,1]){
 // Swallowtail ridges with glazed terracotta edging.
 const jade=mat(0x32706a,.3,.08,.12)
 for(let tier=0;tier<3;tier++){
  const span=133-tier*21,h=95+tier*43
  for(let i=0;i<26;i++){
   const edge=t=>[k*(span*t+6*t**9),h+17+26*t**4+9*t**14,-345+6*t*t]
   let P=edge(i/26),Q=edge((i+1)/26)
   beam(jade,...P,...Q,2.2)
   P[1]+=2;Q[1]+=2
   beam(brass,...P,...Q,.63)
  }
 }
 for(let j=0;j<9;j++)lantern(k*(82+Math.sin(j*.7)*3),191-j*12+rand()*3,-181-j*10,.19+rand()*.044)
 }
 put(spire,brass,0,199,-344,.84,.94,.84)
}
if(id===4){
 // Harbour observation wheel and stepped tower
 put(ring,rose,-82,108,-353,35,35,35)
 for(let i=0;i<24;i++){
 let a=i*pi/12,x=-82+35*Math.cos(a),y=108+35*Math.sin(a)
 beam(rose,-82,108,-353,x,y,-353,.22)
 box(milk,x,y,-351,3,4,3)
 }
 for(let k of [-1,1])beam(bone,-82,108,-352,-82+17*k,62,-346,1)
 for(let i=0;i<4;i++){
 box(0x274866,-28,207+i*10,-396,32-i*6,13,30)
 box(jadeLight,-28,212+i*10,-380,32-i*6,1,1)
 }
 box(0x182c44,-28,148,-397,32,111,33)
 for(let i=0;i<20;i++){
  const vacancy=rand()*.73
  for(let j=-4;j<=4;j++)office(-28+j*3.41,96+i*5.5,-380,2.9,3.86,vacancy)
  box(0x273950,-28,93+i*5.5,-380,32,.45,.92)
 }
 for(let j=-5;j<=5;j++)for(let k=79;k<245;k+=5)office(42+j*4,k,-339,2.65,2.83,.66)
}
if(id===5){
 for(let x of [-124,110]){
 put(hat,0xc78339,x,155,-131,1.6,1.5,1.6)
 for(let i=0;i<25;i++)beam(wood,x,181,-131,x+36*Math.cos(i*.2513),155,-131+36*Math.sin(i*.2513),.48)
 }
 for(let x of [-55,55]){
 rod(wood,x,64,-213,2,128)
 for(let j=0;j<17;j++)box(j%2?0xb88041:0xd4a665,x,87+j*2,-213,37,1.7,3)
 for(let u of [-19,19])rod(wood,x+u,92,-213,1.5,64)
 }
}
for(let k of [-1,1]){
 let x=k*76,z=-91
 rod(wood,x,39,z,7,78)
 rod(brass,x,78,z,13,1.5)
 put(bottle,mat([0x387171,0x344646,0x24468a,0x9d3a1a,0x165367,0x91a67e][id],.19),x,79,z)
 for(let j=0;j<6;j++){
 let X=x+rand()*35-17,Y=119+rand()*29,Z=z+rand()*12-6
 beam(dark,x,108,z,X,Y,Z,.38)
 for(let h=0;h<5;h++)orb(j%2?0xf6e6c8:0xde7373,X+1.7*Math.cos(h*1.26),Y+1.7*Math.sin(h*1.26),Z,1.45,1.55,.74)
 }
}

pivot.setRotationFromEuler(0,0,0)
// Carved table, inset baize and brass stringing
const topGeo=slab(125,125,9,7,1.6)
put(topGeo,wood,0,74,0,1,1,1,-pi/2)
put(slab(111,111,1,5,.25),brass,0,78.35,0,1,1,1,-pi/2)
put(slab(109,109,1,4,.22),cloth,0,78.5,0,1,1,1,-pi/2)
for(let i=0;i<4;i++){
 pivot.setRotationFromEuler(0,(i*pi/2)*180/pi,0)
 box(wood,51,35,51,10,70,10)
 for(let y of [6,54,66])box(brass,51,y,51,10.6,2,10.6)
 box(dark,0,63,51,101,14,6);box(brass,0,59,54,98,1,1)
 box(brass,0,78.55,59,106,.2,.48)
 if(id===5){
 rod(porcelain,54,79.3,53,5.1,.58);orb(porcelain,54,82,53,4,2.8,4);rod(brass,54,83.8,53,4.25,.5);orb(porcelain,54,84,53,3.9,1.5,3.9);rod(porcelain,54,85.8,53,1.1,1)
 for(const [y,radius] of [[79.55,4.85],[83.45,3.48],[84.48,3.65],[86.25,1.05]])put(new T.TorusGeometry(radius,.085,8,64),0x234769,54,y,53,1,1,1,pi/2)
 for(let i=0;i<12;i++){let a=i*pi/6;orb(0x375f83,54+3.89*Math.sin(a),82,53+3.89*Math.cos(a),.17,.53,.17,0,a,.45)}
 }else if(id===2){box(neon,54,79.4,53,5,.2,5)}else cup(54,id?78.6:79.03,53,.88)
 for(let k of [-1,1]){
 for(let j of [-1,1])rod(wood,22*k,23,90+j*20,2.4,46)
 rod(wood,22*k,74,110,2.7,56)
 rod(brass,22*k,94,110,2.9,3)
 box(wood,22*k,22,90,3,4,42)
 }
 put(slab(52,47,5,6,1),wood,0,46,90,1,1,1,-pi/2)
 put(slab(46,41,5,5,1.5),tea,0,50,90,1,1,1,-pi/2)
 for(let k=-2;k<=2;k++)if(id)box(wood,6*k,75,110,3,46,3);else put(slab(3.6,45,3.2,1.42,.64),wood,6*k,75,110)
 put(slab(56,10,7,4,1),wood,0,100,110)
 orb(brass,0,87,108,6,6,1.2)
}
pivot.setRotationFromEuler(0,(0)*180/pi,0)
const ivory=mat(id?0xebe4d3:0xefe7d7,.32),back=mat([0x175944,0xb56b23,0x235ea3,0x932119,0x078085,0x426e40][id],.24),red=0xb2150e,blue=0x102c54,green=0x006338
const body=slab(3.6,4.85,1.95,.43,.206),base=slab(3.59,4.84,.65,.43,.15)
const faces={}
function carve(t){
 let surface=id?rounded(3.24,4.49,.23):rounded(3.188,4.438,.224),parts=[],islands=[]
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
 const enamel=mat(color,.24);enamel.side=T.DoubleSide;parts.push([recess,enamel,-.084])
 }
 function letter(ch,y,a,c){for(let p of contours(ch,0,y,a))cut(p,c)}
 function circle(x,y,a){let p=new T.Shape();for(let i=0;i<32;i++)p[i?"lineTo":"moveTo"](x+a*Math.cos(i*pi/16),y+a*Math.sin(i*pi/16));return p}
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
put(pot,0x632e1d,53,79,30,.78,.78,.78)
put(lid,0x7f3823,53,88,30,.43,.46,.43)
put(ring,0x64291b,58,84,30,4,4,13)
const clay=mat(0x64291b,.46)
 const pour=new T.CubicBezierCurve3(new T.Vector3(49,83,30),new T.Vector3(44,82,30),new T.Vector3(46,89,30),new T.Vector3(41,89,30))
 const lip=new T.TubeGeometry(pour,22,1,24,false)
 const verts=lip.attributes.position
 for(let i=0;i<verts.count;i++){
 const t=Math.floor(i/25)/22,center=pour.getPointAt(t)
 const v=new T.Vector3().fromBufferAttribute(verts,i).sub(center).multiplyScalar(.81+1.5*(1-t)**3+.2*t**8).add(center)
 verts.setXYZ(i,v.x,v.y,v.z)
 }
 lip.computeVertexNormals();put(lip,clay,0,0,0)
 put(tube,0x23100a,41.15,89,30,.87,.05,.87,0,0,pi/2)
 put(new T.TorusGeometry(.92,.12,10,32),clay,41,89,30,1,1,1,0,pi/2)
 for(let i=0;i<3;i++)rod(clay,53,79.45+i*.27,30,4.2+i*.36,.39)
 rod(brass,53,88.1,30,4.43,.14)
const blank=new T.ShapeGeometry(id?rounded(3.24,4.49,.23):rounded(3.188,4.438,.224))
pivot.setRotationFromEuler(0,(0)*180/pi,0)
for(let i=0;i<4;i++){
 pivot.setRotationFromEuler(0,(i*pi/2)*180/pi,0)
 const hand=[[0,1,2,5,5,9,10,11,15,19,20,31,32],[1,2,3,7,8,11,12,13,18,19,20,22,23],[3,4,6,6,7,9,10,12,13,14,22,23,24],[0,3,4,6,8,12,13,15,16,17,21,21,22]][i]
 if(id===1)hand.forEach((v,k)=>{if(v>0&&v<8)hand[k]=9+k})
 if(id===5&&!i)hand.splice(11,2,21,25)
 if(id===3)hand.push(25,27+i,33)
 hand.forEach((t,k)=>tile3(t,(k-(hand.length-1)/2)*3.74,81.43,id?46:46+.092*Math.sin(k*9+i*7),0))
 for(let k=0;k<20;k++)tile3(null,(Math.floor(k/2)-4.5)*3.71,80.31+k%2*2.61,31,pi/2)
 for(let k=0;k<3;k++)tile3((k*7+3*i)%27,(k-1)*3.84,80.31,12,-pi/2)
 for(let j=0;j<2;j++){
 box(brass,0,79.03,51+j*.45,97,.04,.1)
 box(brass,47,79.03,48,5,.04,.18)
 box(brass,44.5,79.03,49.5,.18,.04,3)
 }
 if(!id){
 for(let k of [-1,1]){
 rod(dark,k*22,95,110,2.95,.52)
 rod(brass,k*22,101,110,2.96,.44)
 for(let y of [8,43])for(let z of [70,110])rod(brass,k*22,y,z,2.52,.69)
 beam(wood,k*22,39,70,k*22,23,86,1.29)
 beam(dark,k*22,14,70,k*22,14,110,1.55)
 }
 beam(wood,-22,18,70,22,18,70,1.97)
 for(let y of [54,92])put(slab(43,3.3,3.2,1.4,.54),wood,0,y,110)
 put(ring,brass,0,87,106.94,5,5,5)
 put(ring,dark,0,87,106.82,3.65,3.65,6)
 for(let k of [-1,1])beam(wood,47*k,49,51,33*k,62,51,2.5)
 
 }
}
pivot.setRotationFromEuler(0,(0)*180/pi,0)
// All dimensions in centimetres. Each basket has a hollow, turned shell,
// separate split-cane binding and a slatted base recessed below the rim.
function turn37(points,segments=64){
 return new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a,b)),segments)
}
function xiguanCraft(){
 const cane=mat(0xc68746,.56),rim=mat(0xe5b576,.51),joint=mat(0xa9602c,.51)
 const shell=turn37([[12.3,0],[12.87,0],[13,.13],[13,6.79],[12.86,6.96],[12.3,6.96],[12.24,6.78],[12.24,.12],[12.3,0]])
 const binding=turn37([[12.9,0],[13.15,0],[13.23,.08],[13.23,.57],[13.15,.65],[12.9,.65]])
 const dough=mat(0xffeac4,.84),paper=mat(0xe9dbbc,.81)
 const bao=turn37([[0,0],[2.6,0],[3.34,.12],[3.68,.5],[3.88,1],[4,1.8],[3.91,2.5],[3.62,3.21],[3.13,3.92],[2.6,4.47],[2,4.85],[1.49,5.18],[1.1,5.46],[.88,5.63],[.6,5.56],[.39,5.31],[.25,5.05],[0,4.87]],120)
 let p=bao.attributes.position
 for(let j=0;j<p.count;j++){
 let y=p.getY(j),a=Math.atan2(p.getZ(j),p.getX(j)),t=Math.max(0,(y-1.2)/4.45)
 let crease=Math.pow(.5+.5*Math.cos(13*a+6*t+Math.sin(4*a)*.5),3),w=1+.023*Math.sin(3*a)-.19*t*t*crease
 p.setXYZ(j,p.getX(j)*w,y+t*t*(.093*Math.cos(5*a)-.32*crease),p.getZ(j)*w)
 }
 bao.computeVertexNormals()
 for(const [x,z,n,rot] of [[68,-54,2,.36],[96,-55,4,.83],[84,-54,3,.2]]){
 const bottom=n===3?36.5:82.5
 for(let j=0;j<n;j++){
 const y=bottom+j*7,X=x+.16*Math.sin(j*4),Z=z+.17*Math.cos(j*2)
 put(shell,cane,X,y,Z)
 for(let dy of [.23,5.82])put(binding,rim,X,y+dy,Z)
 for(let k=0;k<4;k++){
 let a=rot+k*pi*.5+.47*j
 for(let h of [-.023,.023])box(joint,X+13.04*Math.sin(a+h),y+3.35,Z+13.04*Math.cos(a+h),.33,5.9,.16,0,a+h)
 for(let u of [1.24,5.44])orb(rim,X+13.16*Math.sin(a),y+u,Z+13.16*Math.cos(a),.58,.19,.12,0,a)
 }
 }
 let y=bottom+n*7-2.8
 for(let h=-8;h<=8;h++)box(rim,x,y,z+1.39*h,2*Math.sqrt(151-(1.39*h)**2),.46,1.24)
 if(n===3)continue
 for(let k=0;k<5;k++){
 let a=rot+k*pi*.4,X=x+7.12*Math.cos(a),Z=z+7.12*Math.sin(a)
 box(paper,X,y+.29,Z,6.62,.13,6.62,0,a+.27)
 put(bao,dough,X,y+.35,Z,.99,1+.06*Math.sin(6*a),1,0,a)
 }
 }
 // Lacquered eye sockets and gilded ridges on the southern lion.
 const lacquer=mat(0x151423,.21),gilt=mat(0xd39237,.35,.49)
 for(let k of [-1,1]){
 let x=-70+14*k
 orb(porcelain,x,133,-68,12.5,13,4)
 orb(lacquer,x,133,-65,9.5,10,4)
 orb(gilt,x,133,-63,6.7,7,4)
 orb(lacquer,x,133,-61,4.9,5,4)
 orb(porcelain,x-1.53,135.2,-57.37,1.27,1.52,.67)
 orb(porcelain,x+1.6,132.4,-57.14,.52,.52,.29)
 put(ring,gilt,x,133,-63.75,9.66,10.1,8)
 orb(gilt,-70+26*k,141,-84,9.5,12,5,0,.22*k,-.48*k)
 orb(cinnabar,-70+26*k,141,-80,7.3,9.4,2.6,0,.22*k,-.48*k)
 for(let j=0;j<27;j++){
 let a=j*.097+.2
 orb(j%4?dough:paper,x+13*k*Math.cos(a),133+14*Math.sin(a),-63.2,1.18,3.7,2.6,.32,.1,-k*(a-1.15))
 }
 }
 for(let j=-46;j<=46;j++){
 let q=j/46,y=114+q*q*2.4
 let length=4.1+3.21*(1-q*q)+.83*Math.sin(j*1.82)
 beam(j%3?dough:paper,-70+18*q,y,-61,-70+19*q,y-length,-60+.57*Math.sin(j),.24)
 }
}
if(!id)xiguanCraft()
if(!id){
 const jadeite=mat(0x138489,.18,.24),ruby=mat(0x97142a,.26,.26),pearl=mat(0xffeed0,.2,.13),golden=mat(0xe2ac49,.28,.56),ink=mat(0x2c1711,.42)
 function title(label,x,y,z,size){put(model(plaques[label]),golden,x,y,z,size,size,size)}
 // Cantonese opera headdress on a velvet stand
 const X=-119,Z=-67
 box(dark,X,91,Z,41,5,28);box(ruby,X,95,Z,38,4,25)
 rod(ink,X,105,Z,3,19);orb(ruby,X,115,Z,11,9,9)
 box(ink,X,96,Z+14,36,7,1);title('粵劇',X-10,96,Z+14.6,6);title('荔枝頌',X+6,96,Z+14.6,6)
 for(let j=-12;j<=12;j++){
 let a=j*.112,x=X+13*Math.sin(a),z=Z+10*Math.cos(a),y=118+8*Math.cos(a*1.21)**2
 beam(golden,x,112,z,x,y,z,.35)
 for(let k=0;k<3;k++)orb(k===1?jadeite:pearl,x,113+k*1.3,z,.78,.79,.77)
 if(j%2)continue
 put(ring,golden,x,y,z,2.2,3.9,2,0,a,-a*.45)
 orb(j%4?ruby:jadeite,x,y,z,1.45,2.57,1.22,0,a,-a*.45)
 orb(pearl,x,y+4,z,.87,.87,.87)
 if(j%4===0){beam(golden,x,y,z,x,y+7,z,.23);orb(ruby,x,y+7,z,2,2,2)}
 }
 for(let d of [-1,1])for(let i=0;i<4;i++)for(let k=0;k<11+i;k++)
 orb(k===10+i?ruby:k%3?pearl:golden,X+d*(13+i),116-k*1.17,Z+i*2,.54,.65,.54)
 for(let d of [-1,1])for(let j=0;j<2;j++){
 let x=X+12*d,y=119+j*5
 for(let i=0;i<27;i++){let u=i/26;orb(i%2?golden:jadeite,x+d*8*u,y+u*(16+j*3),Z-6*u,.74,1.3,.67,0,0,-d*.45)}
 }
 // Brass tap and tea counter
 box(ink,63,105,-127,42,9,2);title('廿四味涼茶',63,105,-125.8,7.6)
 for(let x of [51,63,75]){
 rod(golden,x,112,-121,1.15,9);beam(golden,x,111,-121,x,111,-115,1)
 rod(golden,x,110,-115,.89,3);orb(ruby,x,117,-121,1.6,1,1.5)
 }
 for(let j=-2;j<=2;j++){
 const x=j*37
 for(let k=0;k<8;k++){
 let a=pi*k/4
 orb(k%2?jadeite:ruby,x+6*Math.sin(a),167+6*Math.cos(a),-177,1.35,2.6,.82,0,0,-a)
 }
 orb(golden,x,167,-176,2.6,2.6,1)
 }
}

function retainCraft(c,v,f){
 // Remove superseded geometry as connected parts, leaving cabinet and rails intact.
 const skip=new Set([0xb97c42,0xe5b679,0xbb7437,0xe7b965])
 if(skip.has(c))return []
 const par=Array.from({length:v.length/3},(_,i)=>i)
 function root(i){return par[i]===i?i:(par[i]=root(par[i]))}
 for(let i=0;i<f.length;i+=3)for(let k of [1,2])par[root(f[i+k])]=root(f[i])
 const counts={}
 par.forEach((_,i)=>{let h=root(i),p=counts[h]??=[0,0,0,0];for(let k=0;k<3;k++)p[k]+=v[i*3+k];p[3]++})
 return f.filter(i=>{
 const [X,Y,Z,n]=counts[root(i)],x=X/n,y=Y/n,z=Z/n
 if(c===0x60301b&&x>50&&x<114&&z>-70&&y>36&&y<110&&n<=12)return false
 if(c===0xffedc4&&(x>0||y>128&&y<147.99&&z>-70&&Math.abs(x+70)>1))return false
 if(c===0xe8b35e&&x<0&&z>-90&&y>115&&y<143)return false
 if(c===0x162431&&x<0&&y>130&&y<140)return false
 return true
 })
}
for(const [c,v,orig] of cityCraft[id]){
 const f=id?orig:retainCraft(c,v,orig)
 if(!f.length)continue
 const finish=c===0xb46338?mat(c,.32,.64):[0x99361e,0xb44828,0xe26a65,0xffb498,0x467453].includes(c)?mat(c,.79,0,.065):c===0xe8b35e?brass:c===0xffbf56?mat(c,.4,0,1.6):mat(c,.36)
 const bamboo=[0xb97c42,0xe5b679,0xbb7437,0xe7b965].includes(c)
 const geom=model([v,f])
 const shape=!id&&(bamboo||c===0x60301b)?geom.toNonIndexed():geom
 if(shape!==geom)shape.computeVertexNormals()
 put(shape,bamboo?mat(c,.78):finish,0,0,0)
}
streetCraft()
// Additional joinery and exterior details, in room coordinates.
pivot.setRotationFromEuler(0,0,0)
{
 const bronze=mat(0x755438,.42,.56), clay=mat(0x77402d,.86)
 const bounce=(x,y,z,col,power,range)=>{
  const light=new T.PointLight(col,power,range,2)
  light.position.set(x,y,z);s.add(light)
 }
 if(!id){
  // Recessed Manchurian glass transoms, held in thin teak muntins.
  const glass=[0x317176,0xa56527,0x653346].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.18,transparent:true,opacity:.71,depthWrite:false,side:T.DoubleSide}))
  for(const sign of [-1,1]){
   for(let i=0;i<3;i++){
    const x=sign*(111+18*i)
    for(let j=0;j<5;j++){
     let y=99+19*j
     box(glass[(i+j)%3],x,y,-186,17,18,.38)
     for(let k of [-1,1]){
      box(wood,x+k*9,y,-185,1.24,20,3)
      box(wood,x,y+k*9.5,-185,18,1.3,3)
     }
     box(bronze,x,y,-184,11,11,1,0,0,pi/4)
     box(glass[1],x,y,-183,9,9,.48,0,0,pi/4)
    }
   }
  }
  bounce(-102,132,-137,0xffca81,5300,126)
 }
 if(id===1){
  // Copper rain chains below the eaves, with flared catch cups.
  const cup=new T.LatheGeometry([[.65,0],[.85,.4],[1.8,2.7],[2.21,3],[2,3.2],[1.6,2.8],[.5,.12]].map(p=>new T.Vector2(...p)),18)
  for(const sign of [-1,1]){
   const x=sign*90
   beam(bronze,x,20,-219,x,222,-219,.16)
   for(let j=0;j<28;j++)put(cup,bronze,x,25+j*7,-219)
   bounce(sign*58,74,-251,0xffac51,940,56)
  }
 }
 if(id===2){
  // Continuous stone rails and carved post caps, leaving the stairs open.
  const stone=mat(0xc7bfb0,.81)
  for(let j=0;j<3;j++)for(let k=0;k<96;k++){
   let a=k*pi/48,b=a+pi/48,r=178-j*23,y=22+j*10
   if(Math.sin(a)>=.975)continue
   const x=r*Math.cos(a),z=-484+r*Math.sin(a)
   orb(stone,x,y+1,z,1.88,2.15,1.88)
   if(Math.sin(b)<.975)for(const h of [0,-6])beam(stone,x,y+h,z,r*Math.cos(b),y+h,-484+r*Math.sin(b),.89)
  }
 }
 if(id===3){
  // Temple incense censer with a rolled lip, tripod feet and loop handles.
  const bowl=new T.LatheGeometry([[0,0],[9,0],[14,3],[17,9],[16,14],[18,15],[18,17],[15,17],[14,12],[0,12]].map(p=>new T.Vector2(...p)),48)
  put(bowl,bronze,0,39,-246)
  rod(0x75665b,0,52,-246,14,1)
  for(let i=0;i<3;i++){
   let a=i*pi*2/3
   beam(bronze,9*Math.cos(a),43,-246+9*Math.sin(a),14*Math.cos(a),30,-246+14*Math.sin(a),1.9)
  }
  for(let k of [-1,1])put(new T.TorusGeometry(6,1.3,8,28),bronze,k*18,55,-246)
  for(let i=0;i<15;i++){
   let x=Math.sin(i*13)*7,z=-246+Math.cos(i*21)*6,y=66+5*Math.sin(i)
   beam(clay,x,52,z,x*1.26,y,z,.24)
   orb(silk,x*1.26,y,z,.36,.52,.36)
  }
  bounce(26,84,-237,0xff8633,3100,104)
 }
 if(id===4){
  for(const [x,z] of [[-66,-297],[108,-363]]){
   for(let k of [-1,1]){
    const c=k<0?0xff3a12:0x27eb95
    orb(mat(c,.2,0,2),x+k*26,62.6,z+5, .55,.6,.55)
    bounce(x+k*26,53,z+11,c,145,26)
   }
   for(let i=-2;i<=2;i++)bounce(x+i*11,58,z+6,0xffce89,36,11)
  }
 }
 if(id===5){
  // Split bamboo blinds, tied up at different heights.
  for(let x of [-119,0,119]){
   const y= x===0?113:x<0?89:99
   for(let h=y;h<132;h+=1.8)beam(0x956335,x-38,h,-399,x+38,h,-399,.73)
   beam(0xa67441,x-39,y,-399,x+39,y,-399,2.85)
   for(let u of [-29,29])beam(dark,x+u,y-2,-395,x+u,136,-395,.48)
  }
  bounce(-95,121,-375,0xffce87,6900,132)
 }
}

flush()
s.fog=new T.FogExp2(night?0x243055:0xffefd9,night?.00065:!id?.00044:.00056)
// Sampled in centimetres. Band-limit pores before they reach a single pixel.
function finish37(m){
 const c=m.color.getHex()
 const timber=[0x927044,0x733d31,wood,dark,0x832b1c,0x5c2017,0x642817,0x881c12,0x60301b,0x32180f,0x934326,0x884526].includes(c)
 const bamboo=[0xc68746,0xe5b576,0xa9602c].includes(c)
 const stone=[0x887261,0x807a61,0x636968,0x877565,0x807263,0x897567,0x836f60,0x877668].includes(c)
 const earthen=[0x64291b,0x632e1d,0x7f3823].includes(c)
 const glaze=[ivory,porcelain,back].includes(m)||[0xede3cd,0x254069,0x783308].includes(c)||c===0x387171||c===0x151423
 const inked=[red,green,blue].includes(c)
 const velvet=m===cloth||c===0xffeac4
 if(timber)m.roughness=.51
 if(m===ivory)m.roughness=.355
 if(m===back)m.roughness=.39
 if(m===brass){m.roughness=.36;m.metalness=.65}
 if(stone)m.roughness=.62
 const material=earthen?'clay':timber?'wood':bamboo?'bamboo':stone?'stone':inked?'ink':m===back?'back':m===cloth?'felt':m===ivory?'ivory':m===silk?'silk':glaze?'glaze':velvet?'velvet':m.metalness?'metal':'muted'
 m.customProgramCacheKey=()=>material+'-37'
 m.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 loc;varying vec3 obj;\n'+sh.vertexShader.replace('#include <project_vertex>',`
 obj=transformed;
 vec4 p37=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 p37=instanceMatrix*p37;
 #endif
 loc=(modelMatrix*p37).xyz;
 #include <project_vertex>`)
 sh.fragmentShader=`
 varying vec3 loc;varying vec3 obj;
 float hash37(vec2 q){
 vec3 h=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
 }
 float fiber37(vec2 p){
 vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash37(q),hash37(q+vec2(1.,0.)),f.x),mix(hash37(q+vec2(0.,1.)),hash37(q+1.),f.x),f.y)-.5;
 }
 `+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 uv37=loc.xz+loc.y*vec2(.38,1.);
 float width37=max(length(fwidth(loc)),.001);
 float patina=0.;
 ${earthen?`
 vec2 clayUV=vec2(loc.x+loc.z*.69,loc.y+.018*fiber37(loc.xz));
 patina=.085*fiber37(clayUV*vec2(.61,3.8))+.19*fiber37(uv37*13.4)*(1.-smoothstep(.025,.119,width37));
 diffuseColor.rgb*=vec3(1.14,1.19,1.21)+patina;
 `:timber?`
 vec2 plank=vec2(loc.x+loc.z*.67,loc.z+loc.y*1.46);
 if(abs(loc.z)>abs(loc.x)&&abs(loc.y-74.)<5.)plank=loc.xz;
 else if(abs(loc.x)<64.&&abs(loc.y-74.)<5.)plank=loc.zx;
 plank.y+=1.13*fiber37(plank*vec2(.046,.18))+.47*fiber37(plank*.062);
 patina=.115*fiber37(plank*vec2(.045,.67))+.13*fiber37(plank*vec2(.142,3.7))*(1.-smoothstep(.18,.53,width37))+.029*fiber37(plank*vec2(.21,16.))*(1.-smoothstep(.04,.14,width37));
 diffuseColor.rgb*=vec3(1.09,1.01,.92)+patina*vec3(.87,1.04,1.13);`:bamboo?`
 vec2 lath=vec2(loc.x+loc.z*.7,loc.y);
 patina=.157*fiber37(lath*vec2(.17,3.2))+.11*fiber37(lath*vec2(.46,12.))*(1.-smoothstep(.05,.22,width37));
 diffuseColor.rgb*=.94+patina+.09*fiber37(lath*.58);`:m===back?`
 vec2 cane=vec2(obj.x+.026*fiber37(obj.xy*2.),obj.y)+loc.z*.013;
 float node=obj.y+.07*fiber37(obj.xy*2.)-.62;
 patina=.041*fiber37(cane*vec2(12.,.32))+.041*fiber37(cane*vec2(53.,.79))*(1.-smoothstep(.018,.071,width37));
 diffuseColor.rgb*=1.29+1.7*patina-.32*exp(-abs(node)*21.)+.11*exp(-abs(node-.084)*49.);`:m===cloth?`
 vec2 e=abs(loc.xz);float d=max(e.x,e.y),u=min(e.x,e.y);
 float shade37=1.-.35*exp(-max(0.,abs(d-46.)-1.21)*2.1)*(1.-smoothstep(23.,25.,u))-.42*exp(-max(0.,abs(d-31.)-2.32)*2.)*(1.-smoothstep(18.,20.,u))-.33*exp(-max(0.,abs(d-12.)-2.33)*2.)*(1.-smoothstep(5.,7.,u));
 patina=.047*fiber37(uv37*vec2(8.,19.)+fiber37(uv37*.61))*(1.-smoothstep(.03,.17,width37))+.075*fiber37(uv37*.47);
 diffuseColor.rgb*=(1.055+patina)*shade37*(1.-.35*smoothstep(48.,55.,d));`:stone?`
 patina=.15*fiber37(uv37*.125)+.084*fiber37(uv37*1.8)+.026*fiber37(uv37*8.)*(1.-smoothstep(.04,.13,width37));
 diffuseColor.rgb*=.87+patina;`:inked?`
 diffuseColor.rgb*=.48+.54*smoothstep(-.076,0.,obj.z);`:m===ivory?`
 patina=.018*fiber37(uv37*2.1)+.013*fiber37(uv37*18.)*(1.-smoothstep(.025,.066,width37));
 diffuseColor.rgb*=vec3(1.025,1.024,1.032)+patina;`:`
 patina=.038*fiber37(uv37*1.35)*(1.-smoothstep(.26,.8,width37));diffuseColor.rgb*=1.+patina;`}
 `).replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
 vec3 tx=cross(dy,normal),ty=cross(normal,dx);
 float det=dot(dx,tx);
 normal=normalize(normal+sign(det)*.004*(tx*dFdx(patina)+ty*dFdy(patina))/max(abs(det),.00001));`).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor-.134*patina,.15,1.);`).replace('#include <opaque_fragment>',`
 ${timber||m===cloth||m===brass?`
 vec2 corner=abs(loc.xz);
 float tray=length(corner-vec2(54.,53.));
 float potFoot=length(loc.xz-vec2(53.,30.));
 float contact=(.55*exp(-max(0.,tray-2.08)*.83)+.66*exp(-max(0.,potFoot-4.7)*.82))*(1.-smoothstep(.42,1.1,abs(loc.y-79.)));
 outgoingLight*=1.-contact;`:''}
 ${glaze||timber||earthen||inked||m.metalness?`
 vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 vec2 opening=abs((loc.xy+R.xy*max(0.,(loc.z+181.)/max(.01,-R.z)))-vec2(0.,128.));
 float soft=16.+roughnessFactor*95.;
 float shine=(1.-smoothstep(116.-soft,116.+soft,opening.x))*(1.-smoothstep(49.-soft*.45,49.+soft*.45,opening.y))*step(R.z,0.);
 float fres=.042+.39*pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
 outgoingLight+=shine*fres*vec3(.92,1.03,1.11)*(1.-roughnessFactor);`:''}
 ${m===ivory?`outgoingLight+=vec3(.062,.041,.019)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.)+.014;`:''}
 ${m===silk?`outgoingLight*=vec3(1.84,1.47,1.08)*(.35+pow(abs(normal.z),2.));`:''}
 outgoingLight*=1.-.36*smoothstep(82.,210.,length(loc.xz))*clamp(1.-loc.y/200.,0.,1.);
 #include <opaque_fragment>`)
 }
}
for(let m of Object.values(mats)){
 if(!id||[0x887261,0x927044,0x733d31,0x807a61,0x64291b,0xa9602c].includes(m.color.getHex())||[cinnabar,mat(0x832b1c),mat(0x5c2017),mat(0x642817),ivory,back,porcelain,cloth,brass,mat(wood),mat(dark)].includes(m)){finish37(m);continue}
 const grain=m===mat(wood)||m===mat(dark)||m.color.getHex()===0x60301b
 const textile=m===cloth, copper=id===5&&m.color.getHex()===0xb46338
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 loc;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 vec4 localP=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localP=instanceMatrix*localP;
 #endif
 loc=(modelMatrix*localP).xyz;
 #include <project_vertex>`)
 shader.fragmentShader='varying vec3 loc;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float fleck=.5+.11*(1.-smoothstep(.015,.08,length(fwidth(loc))))*(fract(52.982*fract(dot(floor(loc*19.),vec3(.06711,.00584,.0352))))-.5);
 ${copper?`float ring=length(loc.xz-vec2(70.,-93.));
 float wear=.5+.5*sin(2.7*loc.y+sin(loc.x*4.3)+sin(loc.z*3.2));
 diffuseColor.rgb*=.81+.12*wear+.13*fleck+.055*sin(51.*loc.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.083,.052),.26*smoothstep(.78,1.,wear)*smoothstep(6.,10.,ring));`:grain?`float g=loc.y*12.+sin(loc.x*.34+loc.z*.19)*1.6+sin(loc.y*.8+loc.x*.09)*4.+loc.z*2.;
 diffuseColor.rgb*=.88+.115*sin(g*.35)+.065*sin(2.23*g)+.17*fleck+.08*sin(.16*g+sin(.31*loc.x));`:textile?`
 vec2 p=abs(loc.xz);
 vec2 b=max(p,p.yx);
 float e=max(p.x,p.y),f=min(p.x,p.y);
 float ao=1.-.37*exp(-max(0.,abs(e-46.)-1.)*1.7)*step(f,25.)-.43*exp(-max(0.,abs(e-31.)-2.)*1.3)*step(f,19.)-.35*exp(-max(0.,abs(e-12.)-2.)*1.6)*step(f,6.);
 diffuseColor.rgb*=(.82+.33*fleck)*ao*(1.-.48*smoothstep(44.,55.,e));`:'diffuseColor.rgb*=.96+.08*fleck;'}
 `).replace('#include <opaque_fragment>',`
 ${!id&&m===back?`float fibre=loc.x*37.+sin(loc.y*2.+loc.z*.28);
 outgoingLight*=.94+.06*sin(fibre)+.035*sin(fibre*3.2)-.12*exp(-pow(abs(fract(loc.y*.68)-.5)*28.,2.));`:''}
 ${(!id||id===5)&&m===ivory?'outgoingLight+=vec3(.058,.037,.016)*pow(1.-abs(normal.z),2.)+vec3(.012)*(fleck-.5);':''}
 outgoingLight*=1.-.43*smoothstep(82.,210.,length(loc.xz))*clamp(1.-loc.y/200.,0.,1.);
 ${m===silk?'outgoingLight*=vec3(1.78,1.6,1.1)*(.28+pow(abs(normal.z),2.))*(.79+.21*smoothstep(.02,.29,abs(sin(loc.y*2.23))));':''}
 #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>[copper,grain,textile,m===silk,m===back,m===ivory].join()
}
s.add(new T.HemisphereLight(night?0xb4c6ff:0xf2f7ff,id===5?0x9c9986:0xc89073,night?.78:id===5?1.16:!id?.84:.83))
let sun=new T.DirectionalLight(night?0x899aff:id===5?0xfff0d9:0xffecd1,night?1.91:id===5?3.7:!id?3.62:3.38)
sun.position.set(-124,276,id?-74:-273);sun.target.position.y=65;s.add(sun,sun.target)
if(!id){
 const exterior=sun.clone();exterior.intensity=2.33;exterior.position.set(-260,380,-250)
 exterior.target.position.set(0,130,-550);exterior.castShadow=true
 Object.assign(exterior.shadow.camera,{left:-360,right:360,top:260,bottom:-260,near:1,far:870})
 exterior.shadow.mapSize.set(1536,1536);exterior.shadow.normalBias=.13;exterior.shadow.bias=-.0002
 s.add(exterior,exterior.target);sun.intensity=3.12
}
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-180,right:180,top:180,bottom:-180,near:1,far:660})
sun.shadow.mapSize.set(innerWidth<650?1024:1536,innerWidth<650?1024:1536);sun.shadow.normalBias=.035;sun.shadow.bias=-.00006
for(let [x,y,z,c,intensity] of [[19,146,105,0xffecd5,25100],[-75,159,-40,id===4?0x46eaff:0xff993b,13800],[75,164,-42,id===4?0xff437e:0xffa849,15400]]){
 let light=new T.PointLight(c,id?intensity:intensity*.75,330,2);light.position.set(x,y,z);s.add(light)
}
if(id===1||id===2||id===3){
 let fill=new T.SpotLight([0,0xffdfaf,0xffedd1,0xffb376][id],[0,46600,84000,31800][id],520,1.07,.69,2)
 fill.position.set(id===1?131:-115,191,-216);fill.target.position.set(5,102,-371)
 fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.normalBias=.082;fill.shadow.bias=-.00018
 s.add(fill,fill.target)
}
if(night){
 const glow=new T.PointLight(id===3?0xff7932:0x659cd4,id===3?14000:13000,235,2)
 glow.position.set(-57,142,-269);s.add(glow)
}
if(id===5){
 const bounce=new T.PointLight(0xffecd1,56500,292,2)
 bounce.position.set(32,108,-254);s.add(bounce)
}
r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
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
const frameBuffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:!id&&innerWidth>720?2:0})
const lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const grade=new T.ShaderMaterial({uniforms:{rgb:{value:frameBuffer.texture},dep:{value:frameBuffer.depthTexture},pixel:{value:new T.Vector2()},focal:{value:175},nearClip:{value:69}},vertexShader:`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
varying vec2 st;
uniform sampler2D rgb,dep;
uniform vec2 pixel;
uniform float nearClip,focal;
float depthAt(vec2 p){return nearClip/(1.-texture2D(dep,p).x*(1.-nearClip/1800.));}
void main(){
float z=depthAt(st),ao=0.;
vec3 c=texture2D(rgb,st).rgb,bloom=vec3(0.);
float blur=clamp((abs(z-focal)/max(z,1.)-.21)*4.,0.,1.);
vec3 accum=c;float weight=1.;
vec2 dir=vec2(.87,.49);
for(int i=0;i<12;i++){
 dir=mat2(-.737,.676,-.676,-.737)*dir;
 float t=(float(i)+1.)/12.;
 vec2 off=dir*pixel*(1.+t*14.);
 vec2 lens=st+off*blur*(focal>380.?.156:.213);
 float w=smoothstep(-5.,0.,depthAt(lens)-z);
 accum+=texture2D(rgb,lens).rgb*w;weight+=w;
 float a=z-depthAt(st+off),b=z-depthAt(st-off);
 ao+=smoothstep(.3,2.5,a+b)*(1.-smoothstep(5.,24.,max(abs(a),abs(b))));
 vec3 sampleC=texture2D(rgb,st+off*1.7).rgb;
 bloom+=sampleC*smoothstep(.58,1.,max(sampleC.r,sampleC.b));
}
c=mix(c,accum/weight,blur);c*=1.-${id?.023:.021}*ao;
c+=bloom*${night?.014:.008};
float l=dot(c,vec3(.2126,.7152,.0722));
c=mix(vec3(l),c,${id===0?.97:id===5?.89:1.012});
c=max(vec3(0.),c-.008)*1.01;
 c=c/(1.+.39*max(c-.49,vec3(0.)));
c*=mix(vec3(.79,.93,1.12),vec3(1.05,1.,.94),smoothstep(.01,.45,l));
c*=1.11-.58*dot(st-.5,st-.5);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})
const screenQuad=new T.Mesh(new T.PlaneGeometry(2,2),grade)
screenQuad.frustumCulled=false
function renderHall(){
 let size=r.getDrawingBufferSize(new T.Vector2())
 frameBuffer.setSize(size.x,size.y)
 grade.uniforms.pixel.value.set(1/size.x,1/size.y)
 grade.uniforms.nearClip.value=cam.near
 r.setRenderTarget(frameBuffer);r.render(s,cam);r.setRenderTarget(null);r.render(screenQuad,lens)
}

let drag,zoom=1,tilt=0
// Keep the drag delta independent of the initial camera azimuth.
const startAngle=[.193,-.15,.072,.116,-.1,.26][id]
function draw(){
 const portrait=innerHeight>innerWidth
 cam.aspect=innerWidth/innerHeight
 const angle=az+(portrait?0:startAngle)
 const d=zoom*168
 cam.near=zoom*69
 view.setPosition(d*Math.sin(angle),[136,130,145,138,125,142][id]+tilt,d*Math.cos(angle))
 view.lookAt(new ccm.Vec3(0,[109,114,108,112,111,110][id],0))
 cam.position.copy(view.position);cam.quaternion.copy(view.rotation)
 cam.fov=cam.aspect<1?73:[50,53,51,49,47,51][id]
 cam.setViewOffset(innerWidth,innerHeight,!portrait&&innerWidth>700?-innerWidth*.105:0,0,innerWidth,innerHeight)
 if(!id||window.shot){
 cam.clearViewOffset()
 const [x,y,z,a,b,c,f]=window.shot||[[20,137,181,-29,107,0,48],[0,148,211,0,103,0,69]][+(cam.aspect<1)]
 cam.near=window.shot?1:zoom*65
 cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=cam.aspect<.8&&window.shot?Math.min(84,f*(z<0?1.12:1.52)):f
 grade.uniforms.focal.value=cam.position.distanceTo(new T.Vector3(a,b,c))
 if(!window.shot){cam.position.x+=168*(Math.sin(angle)-Math.sin(portrait?0:startAngle));cam.position.y+=tilt;cam.position.z*=zoom;cam.lookAt(a,b,c)}
 }
 cam.updateProjectionMatrix();renderHall()
}
onresize=()=>{r.setPixelRatio(Math.min(1.5,innerWidth<1000?1.25:1920/innerWidth));r.setSize(innerWidth,innerHeight);draw()}
let queued=false
function queueDraw(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;draw()})}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=e}
cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){
 if(window.shot&&window.shot[2]<-90){
 let a=window.shot;a[0]=Math.max(-77,Math.min(77,a[0]+(drag.clientX-e.clientX)*.43));a[3]=a[0]*1.15;drag=e;queueDraw();return}az-=(e.clientX-drag.clientX)*.005;tilt=Math.max(-41,Math.min(78,tilt+(e.clientY-drag.clientY)*.45));drag=e;queueDraw()}}
cv.onwheel=e=>{zoom=Math.max(.51,Math.min(1.03,zoom*Math.exp(e.deltaY*.001)));draw()}

if(!id){
 const mirror=new T.WebGLRenderTarget(512,256)
 const eye=new T.PerspectiveCamera(80,2,1,640)
 eye.position.set(0,124,-182);eye.lookAt(0,120,0)
 r.setRenderTarget(mirror);r.render(s,eye);r.setRenderTarget(null)
 const glass=new T.Mesh(new T.PlaneGeometry(328,108),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{room:{value:mirror.texture}},
 vertexShader:'varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
 fragmentShader:`uniform sampler2D room;varying vec3 P;void main(){
 vec3 R=normalize(P-cameraPosition);R.z=-R.z;
 vec2 uv=.5+vec2(-1.,1.)*(R.xy/max(.1,R.z)+(P.xy-vec2(0.,124.))/240.)/vec2(3.36,1.68);
 float F=.029+.35*pow(1.-abs(R.z),4.);
 gl_FragColor=vec4(texture2D(room,uv).rgb+vec3(.08,.12,.14),F);}`}))
 glass.position.set(0,116,-192);s.add(glass)
 Promise.all(['street-0-0','street-0-1','street-0-2','street-1-0','street-1-1','street-2-0','street-2-1'].map(n=>fetch(n+'.json?v=43').then(r=>r.json()))).then(p=>{const pos=p[0].concat(p[1],p[2]),rgb=p[3].concat(p[4]),index=p[5].concat(p[6]);
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb.map(v=>Math.pow(v/255,2.2)),3));geo.setIndex(index)
 const facade=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84,color:0xfffdf8})
  facade.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 streetP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 streetP=position;
 float leaf=smoothstep(84.,136.,position.y)*smoothstep(-530.,-480.,position.z);
 transformed.x+=leaf*(.68*sin(position.y*.111+position.z*.057)+.29*sin(position.x*.29+position.z*.092));`)
 sh.fragmentShader='varying vec3 streetP;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 p=streetP;
 float bark=smoothstep(-524.,-493.,p.z)*(1.-smoothstep(78.,110.,p.y))*smoothstep(-32.,-26.,p.y);
 float furrow=p.x*.72+p.z*.81+.46*sin(.15*p.y+.24*p.x)+.17*sin(.43*p.y);
 float relief=sin(3.7*furrow+sin(furrow*.71))*.071+sin(7.4*furrow+.3*p.z)*.036;
 diffuseColor.rgb*=1.+bark*relief*(1.-smoothstep(.25,1.2,fwidth(furrow)));
 float wall=1.-smoothstep(-605.,-574.,p.z);
 float wash=.54*sin(.023*p.x+.011*p.y)+.31*sin(.047*p.x-.036*p.y)+.15*sin(.093*p.x+.061*p.y);
 diffuseColor.rgb*=1.+wall*wash*vec3(.19,.143,.097);
 diffuseColor.rgb*=1.-.29*wall*exp(-abs(p.y+32.)*.091);
 `)
 }
 const street=new T.Mesh(geo,facade)
 street.receiveShadow=true;s.add(street)
 geo.computeVertexNormals()
 const shadow=new T.Mesh(geo,new T.ShadowMaterial({opacity:.21,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 shadow.receiveShadow=true;s.add(shadow);r.shadowMap.needsUpdate=true
 onresize();window.streetReady=window.ready=true
 })
}
if(id){onresize();window.ready=true}