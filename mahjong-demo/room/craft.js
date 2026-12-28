function makeBlade40(){
  const outline=id===2?[[0,0],[-.9,.83],[-1,1.32],[-.64,1.74],[-.16,1.9],[0,1.4],[.13,1.93],[.66,1.72],[1,1.34],[.91,.86]]:
   [[0,0],[-.96,-.08],[-.43,.32],[-1.23,.82],[-.45,.66],[-.82,1.58],[-.21,1.02],[0,2.04],[.23,1.02],[.85,1.58],[.44,.66],[1.23,.82],[.43,.32],[.96,-.08]]
  const blade=new T.BufferGeometry(),v=[]
  outline.forEach(([x,y],i)=>{
   const [a,b]=outline[(i+1)%outline.length]
   v.push(0,.58,.13,x,y,-.13*Math.abs(x),a,b,-.13*Math.abs(a))
  })
  blade.setAttribute('position',new T.Float32BufferAttribute(v,3));blade.computeVertexNormals()
 return blade
}
function limb40(color,knots,radius,end=.18){
 const path=new T.CatmullRomCurve3(knots.map(k=>new T.Vector3(...k)))
 const count=knots.length*4,g=new T.TubeGeometry(path,count,radius,8,false),v=g.attributes.position
 for(let j=0;j<=count;j++){
  let t=j/count,p=path.getPointAt(t),a=1-(1-end)*t
  for(let k=0;k<=8;k++){
   let l=j*9+k,q=new T.Vector3().fromBufferAttribute(v,l).lerp(p,1-a*(1+.043*Math.sin(k*3.93+t*7)))
   v.setXYZ(l,q.x,q.y,q.z)
  }
 }
 g.computeVertexNormals();put(g,color,0,0,0);return path
}
function streetCraft(){
 let seed=413
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const iron=mat(0x49463e,.55,.45),zinc=mat(0xbcb9a6,.57,.21),leaf=new T.SphereGeometry(1,7,5)
 if(!id){
  // Projecting enamel sign, cast lettering and two wall brackets.
  for(let y of [134,200])box(iron,-84,y,-608,2,2,32)
  box(0x652922,-84,167,-591,19,80,5)
  for(let d of [-1,1])box(brass,-84+d*8.5,167,-588,.6,78,.7)
  Array.from('長安茶樓').forEach((ch,j)=>put(new T.ExtrudeGeometry(contours(ch,-84,192-j*17,14),{depth:.56,bevelSize:.12,bevelThickness:.14}),mat(0xe8c882,.42,.32),0,0,-588))
  for(let d of [-1,1]){
   box(0x978975,d*561,92,-703,109,250,142)
   for(let h of [14,127,193]){
    box(0x424442,d*550,h,-630,66,55,8)
    for(let k=-2;k<=2;k++)box(zinc,d*550+12*k,h,-625,1,52,2)
    box(0xbdaf94,d*550,h+30,-623,82,4,17)
   }
  }
  const bark=mat(0x625646,.86)
  for(const pts of [[[-157,56,-422],[-148,70,-421],[-116,103,-418],[-89,127,-416]],[[154,69,-473],[140,85,-467],[116,122,-459],[88,157,-450]]]){
   const path=limb40(bark,pts,4.6,.29)
   for(let j=1;j<=5;j++){
    let {x,y,z}=path.getPointAt(.34+j*.117),a=pts[0][0]<0?1:-1,d=j%2?1:-1
    const twig=limb40(bark,[[x,y,z],[x+a*5,y+6,z+d*6],[x+a*11,y+12,z+d*9],[x+a*(14+j),y+19,z+d*19]],1.64)
    for(let k=0;k<32;k++){
     let p=twig.getPointAt(.62+rand()*.38)
     put(leaf,[0x48572f,0x283f23,0x788350][k%3],p.x+rand()*12-6,p.y+rand()*9-4,p.z+rand()*14-7,1.28,3.1,.24,rand()*3,rand()*5,rand()*6)
    }
   }
  }
  for(let [x,y,z,w] of [[-195,174,-604,55],[12,185,-612,37],[199,146,-602,48]]){
   const fabric=mat(0x9a8059,.97)
   for(let k=0;k<13;k++)box(fabric,x,y-k*1.9,z,w,.94,2.75,.31)
   for(let a of [-1,1])rod(iron,x+a*w*.44,y-12,z+1,.29,25)
  }
  for(let [x,y,z] of [[42,191,-611],[-193,196,-592],[174,181,-601],[-287,147,-607]]){
   box(iron,x,y,z-4,37,23,7)
   box(zinc,x,y,z,34,20,13)
   put(tube,iron,x-5,y,z+6.6,8.6,.7,8.6,pi/2)
   for(let k=1;k<=5;k++)put(new T.TorusGeometry(k*1.62,.22,5,32),zinc,x-5,y,z+7.1)
   for(let k=-1;k<=1;k++)box(zinc,x-5,y,z+7.4,.42,17,.45,0,0,k*pi/3)
   for(let k=-6;k<=6;k++)box(iron,x+10,y+k,z+6.6,7,.47,.5)
   for(let d of [-12,12])box(iron,x+d,y-11,z,2,2,18)
   rod(zinc,x+20,y-19,z-4,.8,40)
   box(zinc,x+18,y,z-4,5,1.6,1.6)
  }
  for(let x of [-58,-40,7,116,215,-177]){
   let z=x>80?-580:x<-80?-565:-590
   put(new T.CylinderGeometry(6,4,9,20),0x91583d,x,110,z)
   rod(0x653e2e,x,114,z,6.4,2)
   for(let j=0;j<38;j++){
    let a=rand()*6.28,b=rand()*1.4
    put(leaf,[0x495c29,0x667943,0x344933][j%3],x+6*Math.cos(a),115+6*Math.cos(b),z+6*Math.sin(a),1.5,7,.55,b*Math.sin(a),a,-b*Math.cos(a))
   }
  }
  for(let i=-7;i<=7;i++){
   let h=309+rand()*162,z=-870+rand()*26
   box([0xb8b7ae,0xb0aaa0,0xa7a7a2][Math.abs(i)%3],i*86,h-120,z,83,240,54)
   box(0x948e82,i*86+rand()*34-17,h+5,z,19+rand()*27,12,26)
   box(zinc,i*86,h,z,86,3,59)
   for(let a=0;a<8;a++)for(let b=-2;b<=2;b++)box(rand()<.38?0x8a9393:0x606e74,i*86+b*15,h-13-a*21,z+28,10,13,3)
  }
 }else if(id===4){
  for(let i=0;i<42;i++)box(mat(i%3?0xf4c783:0x96c5cb,.4,.13,.7),rand()*380-190,44.78,-235-rand()*163,.7+rand()*5,.22,.5)
 }else if(id===5){
  for(let i=0;i<13;i++){
   let x=91+rand()*44,z=-155-rand()*32
   rod(0x536732,x,109,z,1.7,181)
   for(let k=0;k<7;k++){
    let y=52+k*23+rand()*4
    rod(0x86904a,x,y,z,2,1.5)
    for(let a of [-1,1])put(leaf,0x455e2c,x+a*6,y+4,z,1.4,10,.55,.3,rand(),a*-.98)
   }
  }
 }else if(id===3){
  for(let x of [-78,78])for(let j=0;j<4;j++){
   let y=158-j*21,z=-136
   rod(iron,x,y,z,.45,22)
   orb(mat(0xb22210,.63,0,.68),x,y,z,7,8,7)
   for(let d of [-7,7])rod(brass,x,y+d,z,3,1.6)
   for(let a=-2;a<=2;a++)rod(0xc3822b,x+a*.62,y-11,z,.32,6)
  }
 }else{
  // Folded blades with distinct silhouettes, attached along the twigs.
  const blade=autumnBlade
  const colors=(id===2?[0xe3ad35,0xb4771e,0x978227,0xd89d32]:[0xa33114,0x762118,0xc6551a,0x9b4026]).map(c=>{
   const m=mat(c,.78,0,.065);m.side=T.DoubleSide;return m
  })
  for(let side of [-1,1])for(let j=0;j<7;j++){
   let x=side*(75+rand()*40),z=-235-rand()*67,y=125+rand()*64
   let u=x-side*23
   limb40(0x493622,[[x,0,z],[x+side*3,54,z-7],[x-side*12,y-36,z+4],[u,y,z]],2.38,.29)
   for(let k=0;k<10;k++){
    let a=rand()*6.28,b=12+rand()*19
    let dx=b*Math.cos(a),dy=rand()*19-5,dz=b*Math.sin(a)
    const branch=limb40(0x493622,[[u,y,z],[u+.45*dx,y+.6*dy+2,z+.4*dz],[u+dx,y+dy,z+dz]],.42)
    for(let n=0;n<15;n++){
     const t=.22+.78*rand(),size=.8+rand()*.95
     let q=branch.getPointAt(t);put(blade,colors[Math.floor(rand()*4)],q.x,q.y,q.z,size,size,size,rand()*2-.85,rand()*2-1,rand()*6.28)
    }
   }
  }
 }
}
