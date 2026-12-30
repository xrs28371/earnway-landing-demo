import * as T from './three.module.min.js'
if(!art.getContext("webgl2",{alpha:true,antialias:true})){art.style.background="url(knot.webp) center/contain no-repeat";controls.style.display="none";art.style.touchAction="auto";art.style.cursor="auto"}else{
let start,last,dirty=true
const renderer=new T.WebGLRenderer({canvas:art,alpha:true,antialias:true})
const camera=new T.PerspectiveCamera(32,1,.1,100), scene=new T.Scene()
function resize(){
 const w=art.clientWidth,h=art.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.position.z=8.32/Math.min(camera.aspect,1);camera.updateProjectionMatrix();dirty=true
}
new ResizeObserver(resize).observe(art);resize()
const material=new T.ShaderMaterial({
 uniforms:{open:{value:0}},
 vertexShader:`
 varying vec3 n,v; varying vec2 u;
 uniform float open;
 void main(){
 u=uv;
 float a=uv.x*144.;
 vec3 pos=position+normal*(.009*cos(6.283185*a)-.23*open);
 pos.z+=open*.55*sin(uv.x*18.84956);
 vec4 p=modelViewMatrix*vec4(pos,1.);
 v=p.xyz;n=normalMatrix*normal;
 gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying vec3 n,v; varying vec2 u;
 float band(float x,float a,float b){return smoothstep(a-.055,a+.055,x)-smoothstep(b-.055,b+.055,x);}
 void main(){
 vec3 N=normalize(n);
 vec3 tangent=normalize(cross(N,dFdx(v)*dFdy(u.x)-dFdy(v)*dFdx(u.x)));
 float a=u.x*144.*6.283185;
 N=normalize(N+.11*sin(a)*tangent);
 vec3 r=reflect(normalize(v),N);
 float y=r.y+.23*r.x;
 float f=.13+.73*smoothstep(-.15,.86,y)+.48*band(y,-.85,-.43)+.52*band(y,.04,.19)-.42*band(y,.48,.62);
 f+=.54*band(r.x,-.88,-.77)+.34*band(r.x,.36,.43);
 f*=.79+.21*smoothstep(-1.,-.35,cos(a));
 f*=.76+.24*smoothstep(-8.6,-6.6,v.z);
 vec3 col=mix(vec3(.025,.058,.112),vec3(1.,1.05,1.12),f);
 if(abs(u.x-.17)<.011||abs(u.x-.67)<.011)col*=vec3(.16,.43,1.1);
 col+=.036*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5);
 gl_FragColor=vec4(col,1.);
 }`})
const knot=new T.Mesh(new T.TorusKnotGeometry(1,.43,864,48,2,3),material)
scene.add(knot)
let x=0,y=0,down=false,expanded=false,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,playing=!reduce
art.onpointerdown=e=>{down=true;art.setPointerCapture(e.pointerId)}
art.onlostpointercapture=()=>down=false
art.onpointermove=e=>{if(down){dirty=true;x+=e.movementY*.012;y+=e.movementX*.012}}
function toggle(){spin.textContent=playing?'Ⅱ':'▷';spin.ariaLabel=playing?'Pause rotation':'Resume rotation'}
toggle();spin.onclick=()=>{playing=!playing;toggle()}
split.onclick=()=>{dirty=true;expanded=!expanded;split.textContent=expanded?'−':'⤢';split.ariaLabel=expanded?'Collapse sculpture':'Expand sculpture'}
function frame(t){
 start??=t;const dt=Math.min(.08,(t-(last??t))/1000);last=t
 const k=reduce?0:Math.pow(Math.max(0,1-(t-start)/2000),3)
 if(playing&&!down)y+=dt*.095
 knot.rotation.set(.23+x+k*2,-.32+y-k*3.6,1.39+k)
 knot.scale.setScalar(1+1.7*k)
 knot.position.y=.11
 material.uniforms.open.value+=((expanded?1:0)-material.uniforms.open.value)*(reduce?1:dt*7)
 if(!drawer.open && scrollY<hero.offsetHeight && (playing||down||k||Math.abs(material.uniforms.open.value-Number(expanded))>.0001||dirty)){renderer.render(scene,camera);dirty=false}requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
