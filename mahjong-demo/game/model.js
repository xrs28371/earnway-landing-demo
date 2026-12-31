// 右手坐标，Y 向上。每个实例传入三根带缩放的轴、中心、色值与材质编号。
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  clip = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
function createTableRenderer() {
  const xiguan = new URLSearchParams(location.search).get("seat")==="1";
  const canvas = $("#GameCanvas"),
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  if (!gl) return { begin() {}, ok: false, invalidate() {}, ray() {} };
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    info &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const rich = gl.createProgram(),
    simple = gl.createProgram(),
    travel = gl.createProgram(),
    glide = gl.createProgram(),
    entry = "ma" + "in";
  let program = rich;
  const surfaceResponse=`
#if XIGUAN
// Interpolate four fibre samples together to avoid repeating the grain at each knot.
float fibreAt(vec2 q){
 vec2 f=fract(q),p=floor(q);
 vec4 x=fract((p.x+vec4(0,1,0,1))*.1031);
 vec4 y=fract((p.y+vec4(0,0,1,1))*.11369);
 vec4 z=fract((p.x+vec4(0,1,0,1))*.13787);
 vec4 a=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
 vec4 h=fract((x+y+2.*a)*(z+a));
 f=f*f*(3.-2.*f);
 vec2 row=mix(h.xz,h.yw,f.x);
 return mix(row.x,row.y,f.y)-.5;
}
vec4 grainColor(vec2 q){
 float u=fract(52.982*fract(dot(q,vec2(67.11,5.84))))-.5;
 return vec4(.5+vec3(.022,-.008,.019)*u,1.);
}
#else
vec4 grainColor(vec2 q){
 float v=.5+.004*sin(q.y*129.+2.*sin(q.x*8.))+.014*(fract(52.982*fract(dot(q,vec2(67.11,5.84))))-.5);
 return vec4(v,v,v,1.);
}
#endif`;
  function shader(type, s) {
    const a = gl.createShader(type);
    gl.shaderSource(a, "#version 300 es\n#define XIGUAN " + Number(xiguan) + "\n" + s.replace("ENTRY", entry));
    gl.compileShader(a);
    if (!gl.getShaderParameter(a, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(a));
    gl.attachShader(program, a);
    if (type === gl.VERTEX_SHADER) {
      gl.attachShader(simple, a);
      gl.attachShader(travel, a);
      gl.attachShader(glide, a);
    }
  }
  shader(
    gl.VERTEX_SHADER,
    `
precision highp float;
vec4 ambientColor(vec2 q){
 return vec4(mix(vec3(.96,.74,.47),vec3(.18,.094,.06),smoothstep(.1,.9,q.y)),1.);
}
vec4 ambientColor(vec2 q,float bias){return ambientColor(q);}
${surfaceResponse}
vec4 grainColor(vec2 q,float bias){return grainColor(q);}

layout(location=0) in vec3 pt;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 x;
layout(location=3) in vec3 y;
layout(location=4) in vec3 z;
layout(location=5) in vec3 origin;
layout(location=6) in vec4 tint;
uniform mat3 axes;
uniform sampler2D signs;
uniform vec3 eye;
uniform vec4 proj;
out vec3 local,N,P,lit;
flat out vec3 extent,across,upward;
uniform vec3 lamp,sourceColor;
uniform float time;
flat out vec4 ink;
void ENTRY(){
 local=tint.w==9.875?norm:pt;
 across=normalize(x);upward=normalize(y);
 extent=vec3(length(x),length(y),length(z));
 // 近景正面细分网格按漆槽深度沿牌轴内收，外圈保持与倒角连续。
 vec3 cut=pt;
 if(pt.z>.4999 && tint.w>=10. && tint.w<44. && (XIGUAN==1 || extent.x>1.9)){
   float id=tint.w-10.;
   vec2 st=(vec2(mod(id,8.),floor(id/8.))+vec2(pt.x,-pt.y)+.5)/8.;
   float inset=textureLod(signs,st,.5).a;
   cut.z-=(XIGUAN==1?.019:.014)*inset*(1.-smoothstep(.37,.396,abs(pt.x)))*(1.-smoothstep(.40,.422,abs(pt.y)));
 }
 P=origin+mat3(x,y,z)*cut;
 N=mat3(normalize(x),normalize(y),normalize(z))*norm;
 if(tint.w>=10. && (tint.w<44. || tint.w==90.)){
   vec3 axis=mat3(normalize(x),normalize(y),normalize(z))*vec3(pt.xy,0.);
   N=normalize(N+.046*axis*smoothstep(.92,1.,norm.z));
 }
 ink=tint;
 vec3 n=normalize(N),v=normalize(eye-P);
 vec3 l=normalize(vec3(-.55,.91,-.42));
 vec3 d=lamp*vec3(sign(P.x),1.,1.)-P;
 float warm=(1.+.085*sin(time*1.7))/(1.+.092*dot(d,d));
 lit=vec3(.50,.525,.54)+n.y*.15+vec3(.37,.405,.44)*max(0.,dot(l,n));
 lit+=sourceColor*(.24+.76*max(0.,dot(normalize(d),n)))*warm;
 lit+=vec3(.39,.32,.24)*max(0.,dot(n,normalize(vec3(.24,.28,1.))));
 vec3 refl=reflect(-v,n);
 float spec=pow(max(0.,dot(normalize(l+v),n)),38.)+.46*pow(max(0.,dot(normalize(v+vec3(.4,.6,.7)),n)),41.);
 spec+=.26*smoothstep(.83,.91,abs(refl.z))+.6*pow(max(0.,1.-abs(dot(v,n))),4.);
 if(tint.w>=10. && (tint.w<44. || tint.w==90.)){
   float side=1.-smoothstep(.55,.995,abs(norm.z));
   float seam=1.-smoothstep(.002,.015,abs(pt.z+.178));
   lit*=1.-.16*side-.18*seam-.115*smoothstep(.29,.49,-pt.y);
   lit+=vec3(1.,.92,.77)*side*(.05+.28*pow(max(0.,dot(refl,normalize(vec3(-.7,.65,.28)))),12.));
 }
 lit+=vec3(spec*(tint.w==3.?.31:tint.w>=10.?.18:.073));
 
 vec3 r=(P-eye)*axes;
 float w=-r.z;
 gl_Position=vec4(r.xy*proj.xy+w*proj.zw,w*1.00008-.202,w);
}`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
precision highp float;
vec4 ambientColor(vec2 q){
 return vec4(mix(vec3(.96,.74,.47),vec3(.18,.094,.06),smoothstep(.1,.9,q.y)),1.);
}
vec4 ambientColor(vec2 q,float bias){return ambientColor(q);}
${surfaceResponse}
vec4 grainColor(vec2 q,float bias){return grainColor(q);}

in vec3 local,N,P,lit;
flat in vec3 extent,across,upward;
flat in vec4 ink;
uniform vec4 framing;

uniform vec3 dye,lightKey;
uniform int hallId;
vec3 vistaLight(vec3 p){
 vec2 uv=abs(p.z)>abs(p.x)?p.xy:p.zy;
 uv=vec2(.5+uv.x/69.,.56-uv.y/39.);
 return ambientColor(clamp(uv,.002,.998),1.18).rgb*(.91-.23*abs(uv.x-.5));
}
uniform sampler2D signs;

uniform float sweep;
vec3 windowLight(vec3 point,vec3 q,float center){
 float d=point.x-.38*point.y-center;
 float band=exp(-5.*d*d)+.6*exp(-55.*(d-.64)*(d-.64));
 float rim=smoothstep(.39,.5,max(abs(q.x),abs(q.y)));
 return vec3(.24,.19,.118)*band*(.58+rim*1.55);
}

vec3 studioLight(vec3 r,float blur){
 vec2 e=vec2(.5+atan(r.z,r.x)*.159155,.5-asin(clamp(r.y,-1.,1.))*.31831);
 vec3 c=ambientColor(e,blur).rgb;
 return c*c;
}
uniform float time;
uniform vec3 eye,lamp,sourceColor;
uniform vec2 size;
uniform sampler2D arcade;
out vec4 frag;
vec3 distanceView(vec2 uv){
 vec2 fold=1.-abs(mod(uv,2.)-1.);
 return ambientColor(clamp(fold,.002,.998),-.58).rgb;
}
void ENTRY(){
 vec3 n=normalize(N),v=normalize(eye-P),col=ink.rgb;
 float m=ink.w;
 if(m==9.875){
   vec3 facadeColor=local;
   frag=vec4(facadeColor*vec3(.90,.93,.95)+vec3(.067,.06,.051),1.);
   return;
 }float a=1.;
 vec2 uv=vec2(local.x,-local.y)+.5;
 vec3 L=normalize(vec3(-.55,.91,-.42));
 vec3 D=lamp*vec3(sign(P.x),1.,1.)-P;
 float heat=(1.+.07*sin(time*1.7))/(1.+.071*dot(D,D));
 vec3 amber=sourceColor;
 float gloss=.028, shine=24., oc=1.;
 vec2 screen=gl_FragCoord.xy/size-.5;
 float vign=1.-.44*dot(screen,screen);
 if(m==5.75){frag=vec4(vistaLight(P)*vign,1.);return;}
 if(m==8.5){
   // 两侧墙面在本地坐标铺砌，避免把正面景物沿四面墙重复投影。
   vec2 side=P.zy;
   float pool=.5+.5*cos(.74*P.z+sign(P.x));
   float vertical=smoothstep(-8.,5.,P.y);
   float pith=grainColor(side*.096).g;
   float stoneGrain=grainColor(side*.18).r;
   if(hallId==0){
     vec2 slat=abs(fract(side/vec2(1.74,2.84))-.5);
     float shadow=smoothstep(.31,.496,max(slat.x,slat.y));
     col=vec3(.83,.748,.615)*(.43+.36*pith+.18*pool+.18*vertical-.21*shadow);
     col=mix(col,vec3(.185,.106,.071),smoothstep(.45,.475,max(slat.x,slat.y)));
   }else if(hallId==1){
     vec2 beam=fract(side/vec2(1.87,6.4));
     vec3 grain=grainColor(side.yx*vec2(.082,.42)).rgb;
     col=vec3(.48,.185,.091)*(.54+grain.r*1.38)*(.56+.44*vertical);
     col*=.48+.52*smoothstep(.018,.082,min(beam.x,beam.y));
   }else if(hallId==2){
     float flute=fract(P.z*.97);
     float spot=pow(pool,4.)*vertical;
     col=vec3(.13,.217,.338)*(.76+.49*pith+.74*spot);
     col*=.64+.36*smoothstep(.04,.20,flute);
   }else{
     vec2 cell=side/vec2(3.,1.45);
     if(hallId!=4)cell.x+=.5*mod(floor(cell.y),2.);
     vec2 edge=abs(fract(cell)-.5);
     float joint=smoothstep(.46,.491,max(edge.x,edge.y));
     float patina=.87+.13*sin(dot(floor(cell),vec2(19.31,78.66)));
     col=(hallId==3?vec3(.59,.23,.13):hallId==4?vec3(.095,.38,.304):vec3(.42,.44,.40))*patina*(.45+stoneGrain);
     if(hallId==4)col+=vec3(.12,.16,.17)*pool*vertical;
     col=mix(col,vec3(.36,.33,.28),joint);
   }
   frag=vec4(col*vign*lightKey*(.69+.24*vertical),1.);return;
 }
 if(m==9.5){
  vec2 tile=fract(P.xz*.32)-.5;
  float ring=length(tile),flower=abs(cos(4.*atan(tile.y,tile.x)));
  float motif=smoothstep(.01,.035,abs(ring-.16-.14*flower));
  if(hallId==4){
    col*=.82+.09*sign(sin(P.x*1.005)*sin(P.z*1.005));
  }else if(hallId==3){
    vec2 brick=P.xz*vec2(.247,.49);
    brick.x+=.5*mod(floor(brick.y),2.);
    tile=fract(brick)-.5;
    col*=.96+.1*sin(dot(floor(brick),vec2(2.53,3.14)));
  }else if(hallId==1){
    vec2 slab=P.xz*vec2(.155,.18);
    tile=fract(slab)-.5;
    col=vec3(.315,.344,.319)*(.96+.08*grainColor(floor(slab)).g);
  }else col=mix(vec3(.87,.68,.43),col,motif);
  col*=.62+.5*grainColor(P.xz*.17).g;
  col*=1.-.64*smoothstep(.476,.496,max(abs(tile.x),abs(tile.y)));
 }
 if(m==9.625){
   vec2 st=local.xy;
   float seam=abs(max(abs(st.x),abs(st.y))-.431);
   float thread=grainColor(st*vec2(1.6,1.1)).r;
   float twill=sin((st.x+st.y)*246.)*(1.-smoothstep(.002,.024,fwidth(st.x)));
   col*=.81+.36*thread+.014*twill;
   col*=1.-.36*(1.-smoothstep(.004,.018+fwidth(seam),seam));
   col*=.85+.24*smoothstep(-.48,.23,st.y);
   gloss=.043;shine=12.;
 }
 if(m==9.75){
  float cloth=grainColor(P.xz*.21).r;
  float nap=grainColor(P.xz*vec2(.55,1.45)+.37).g;
  col*=.85+.32*cloth+.12*(nap-.5)*(1.-smoothstep(.02,.11,length(fwidth(P.xz))));
 }
 if(m==8.25){
  vec2 q=P.xy;
  float spot=pow(max(0.,cos(q.x*.63)),6.)*smoothstep(-3.,10.,q.y);
  col*=.65+.51*grainColor(q*.057).r;
  col+=spot*vec3(.28,.30,.32);
 }
 if(m>8.&&m<10.&&m!=9.){
  col*=.78+.22*cos(P.x*.21+P.z*.07);
  if(n.y>.7){
    float poolLight=smoothstep(-.5,.74,cos(P.x*.58+P.z*.27));
    col*=.77+.23*poolLight;
    col*=.68+.32*smoothstep(9.,18.,length(P.xz));
  }
 }
 if(m==7.){
 vec2 q=abs(local.xz)*2.;
 float f=length(max(vec2(0),q-.37));
 frag=vec4(.04,.019,.009,col.r*(1.-smoothstep(.04,.65,f)));return;
 }
 if(m==8.){
 float f=length(local.xz)*2.;
 frag=vec4(col,pow(max(0.,1.-f),2.)*.49);return;
 }
 if(m==9.){
 frag=vec4(col,.33*(1.-smoothstep(.15,.5,abs(local.z))));return;
 }
 if(m==5.||m==6.){
 vec2 t=P.xy*framing.xy+framing.zw;
 if(m==6.){
 vec2 q=P.xz;
 vec3 flow=grainColor(q*.034+vec2(time*.003,0.),2.).rgb-.5;
 float ripple=flow.g*2.+sin(q.y*19.+sin(q.x*4.+time)+time)+.6*sin(q.y*33.-time*2.+q.x);
 vec3 r=reflect(-v,normalize(n+vec3(flow.r*.029,0.,ripple*.018)));
 t=vec2((P.x+r.x*(-68.-P.z)/min(-.01,r.z))/99.+.56,.64-r.y*(-68.-P.z)/min(-.01,r.z)/53.);
 t+=vec2(.003,.012)*ripple;
 vec3 under=vec3(.08,.22,.21)+.13*distanceView(q*.011+.5+flow.rg*.02);
 col=mix(under,distanceView(t),.37+.55*pow(1.-abs(v.y),2.))+.017*ripple+.08*studioLight(r,2.);
 }else col=distanceView(t)*vec3(.97,1.04,1.08);
 frag=vec4(col*vign,1.);return;
 }
 if(m>=10.){
 vec2 surfaceUV=(local.xy+local.z*.42)*.29;
 vec3 dust=grainColor(surfaceUV).rgb-.5;
 vec3 micro=grainColor(surfaceUV).rgb;
 float edge=smoothstep(.414,.5,max(abs(local.x),abs(local.y)));
 float foot=smoothstep(.26,.5,-local.y)*(1.-smoothstep(.3,.75,n.y));
 oc=1.-.23*foot-.125*smoothstep(.34,.5,abs(local.x));
 col=col*vec3(.964,.987,1.044)*(1.+dust.r*.17);
 float through=pow(1.-abs(dot(n,v)),2.)*max(0.,dot(-L,v));
 col+=edge*(.04+dust.g*.11+.23*through)*vec3(1.,.8,.46);
 col*=1.-.045*local.x+.055*local.y;
 n=normalize(n+vec3((micro.rg-.5)*.048,0.));
#if XIGUAN
 // Polished bone. Retain warm absorption at the foot, broad sky at the crown.
 col*=vec3(.976,1.026,1.085);
 col+=vec3(.022,.013,.006)*edge*(1.-foot);
#else
 float grain=local.y*105.+local.x*26.+2.3*sin(local.x*8.+local.z*5.)+dust.r*6.;
 col+=vec3(.007,.009,.012)*(dust.g-.5);
#endif
 col+=edge*vec3(.14,.084,.026)*pow(1.-abs(dot(n,v)),1.4);
 float rimF=pow(1.-clamp(dot(n,v),0.,1.),4.);
 vec3 windowRay=reflect(-v,n);
 float strip=(1.-smoothstep(.025,.065,abs(windowRay.y-.52)))*smoothstep(.1,.35,abs(windowRay.x));
 col+=vec3(1.,.92,.77)*(.065+.24*rimF)*strip;
 // Polished resin, warm bevel transmission and cool reflected skylight
 float pane=(1.-smoothstep(.009,.031,abs(windowRay.x+.19*windowRay.y-.28)))*smoothstep(.15,.48,windowRay.y);
 col+=vec3(.72,.87,1.)*pane*(.08+.24*rimF);
 col+=vec3(.053,.026,.005)*edge*through;
 col*=1.-.085*foot*edge;
 shine=85.+64.*micro.g;gloss=.215-.065*micro.b;
 n=normalize(n+.013*(across*(micro.r-.5)+upward*(micro.b-.5)));
 col*=1.-.045*edge*(1.-micro.g);
 float slat=abs(fract((windowRay.x+.22*windowRay.y)*8.)-.5);
 col+=vec3(.81,.92,1.)*(1.-smoothstep(.05,.19,abs(windowRay.y-.49)))*(.042+.18*rimF)*smoothstep(.025,.08,slat);
 col*=1.-.075*edge*foot;
 float softbox=1.-smoothstep(.045,.14,abs(windowRay.y-.65));
 col+=vec3(1.,.94,.84)*softbox*(.052+.19*rimF)*smoothstep(.08,.25,abs(windowRay.x));
 col*=1.-.115*smoothstep(.38,.5,-local.y);
 n=normalize(n+.034*(across*local.x+upward*local.y)*(1.-edge));

 if(m>=44.&&m<50.){
 vec3 q=abs(local);
 vec2 face=q.z>=max(q.x,q.y)?local.xy:q.x>=q.y?local.zy:local.xz;
 float id=q.z>=max(q.x,q.y)?(local.z>0.?m-10.:83.-m):q.x>=q.y?(local.x>0.?34.:39.):(m==47.?(local.y>0.?35.:38.):(local.y>0.?36.:37.));
 col*=textureLod(signs,(vec2(mod(id,8.),floor(id/8.))+face+.5)/8.,0.).rgb;
 }else if(local.z<-.129){
 // 竹丝沿牌长方向延伸，端面露出榫口。
#if XIGUAN
 float seamDist=local.z+.184;
 float seam=1.-smoothstep(.001,.012+min(.026,fwidth(local.z)*.5),abs(seamDist));
 float back=1.-smoothstep(-.008,.008,seamDist);
 float lateral=local.x+.18*local.z+.005*local.y;
 float node=local.y-.105+.016*lateral+.012*fibreAt(vec2(lateral*6.,local.z));
 float width=max(.012,fwidth(node));
 float ridge=exp(-abs(node)/width)*.012/width;
 float lip=exp(-abs(node-.031)/width)*.012/width;
 float thin=fibreAt(vec2(lateral*65.,local.y*2.4))*(1.-smoothstep(.006,.026,fwidth(lateral)));
 float streak=fibreAt(vec2(lateral*17.,local.y*1.5));
 vec3 cane=dye*(.69+.072*streak+.043*thin-.124*ridge+.079*lip);
 n=normalize(n+back*(upward*(ridge-lip)*.106+across*.026*thin));
 col=mix(col,cane,back)*(1.-.39*seam);
 gloss=mix(gloss,.119,back)*(1.-seam);
 shine=mix(shine,62.,back);
#else
 float endFace=smoothstep(.463,.496,abs(local.y));
 float key=endFace*(1.-smoothstep(.15,.164,abs(local.x)+.36*(local.z+.18)));
 float joint=local.z+.192-.058*key;
 vec2 b=vec2(local.y+.21*local.z,local.x+.39*local.z)*vec2(.34,.62);
 vec3 streak=grainColor(b).rgb;
 vec3 splitN=grainColor(b).rgb;
 float silk=grainColor(b*vec2(.73,3.7)+.31).g;
 float back=1.-smoothstep(-.009,.009,joint);
 vec3 cane=dye*clamp(1.+(streak.g-.68)*1.08+(silk-.68)*.46,.63,1.32);
 float rim=smoothstep(.395,.49,max(abs(local.x),abs(local.y)));
 float jointY=local.y-.115+.013*sin(13.*local.x+7.*local.z)+.006*(silk-.5);
 float ridge=exp(-abs(jointY)*92.);
 float band=exp(-abs(jointY-.023)*125.);
 cane*=1.-.125*rim-.23*ridge+.12*band-.14*exp(-abs(jointY+.032)*175.);
 cane*=1.+.077*(silk-.5)*(1.-smoothstep(.002,.019,length(fwidth(b))));
 n=normalize(n+upward*back*(ridge-band)*.23);
 n=normalize(n+back*.049*(across*(splitN.x-.5)+upward*(splitN.y-.5)));
 col=mix(col,cane,back);
 float seam=1.-smoothstep(.001,.013,abs(joint));
 col*=1.-.47*seam;
 col+=.064*(1.-smoothstep(.002,.016,abs(joint-.016)));
 gloss=mix(gloss,.122,back)*(1.-seam);shine=mix(shine,74.,back);
#endif
 }
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 vec2 st=(offset+clamp(uv,.012,.988))/8.;
 // 以局部切线定位槽壁，随牌转动。
 vec4 enamel=texture(signs,st,-.09);
 vec2 delta=vec2(.00125,0.);
 vec2 slope=vec2(textureLod(signs,st+delta,.8).a-textureLod(signs,st-delta,.8).a,
                 textureLod(signs,st-delta.yx,.8).a-textureLod(signs,st+delta.yx,.8).a);
 float resolve=1.-smoothstep(XIGUAN==1?.0036:.003,XIGUAN==1?.011:.008,max(fwidth(st.x),fwidth(st.y)));
 float depth=enamel.a;
 n=normalize(n+resolve*1.24*(across*slope.x+upward*slope.y));
 col*=enamel.rgb;
 col+=resolve*vec3(.36,.30,.24)*(-.42*slope.x+.74*slope.y)*(.49+.51*depth);
 oc*=1.-.19*depth-.29*resolve*depth*max(0.,slope.y-slope.x);
 col+=resolve*vec3(.18,.112,.053)*max(0.,slope.x-slope.y)*(1.-depth);
 gloss=mix(gloss,.074,depth);
 shine=mix(shine,86.,depth);
 }
 
 }
 else if(m==1.){
 bool floorBoard=P.y< -18.6 && n.y>.7;
 vec2 u=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy;
 if(floorBoard || (abs(n.y)>.6 && extent.z>extent.x) || (abs(n.y)<.6 && extent.y>max(extent.x,extent.z)))u=u.yx;
 if(abs(P.x)>33.9 && !floorBoard)u+=vec2(P.x*.36+extent.y*.32,extent.z*.7+sign(P.x));
 float plank=floor(u.y*.44);
 if(floorBoard)u.x+=plank*3.82;
 u*=vec2(.081,.31);
 vec3 pores=grainColor(u).rgb;
 vec3 tree=floorBoard?grainColor(P.xz*.052).rgb:grainColor(u).rgb;
 float bevel=smoothstep(.43,.5,max(max((.5-abs(n.x)*.5)*abs(local.x)*2.,(.5-abs(n.y)*.5)*abs(local.y)*2.),(.5-abs(n.z)*.5)*abs(local.z)*2.));
 if(!floorBoard)col+=vec3(.08,.047,.023)*bevel;
#if XIGUAN
 float line=fibreAt(u*vec2(1.35,12.));
 float filament=fibreAt(u*vec2(4.5,63.)+.56*line)*(1.-smoothstep(.004,.021,fwidth(u.y)));
 col*=vec3(1.09,1.54,1.93)*(.98+.081*line+.043*filament);
#else
 col*=.33+tree*vec3(1.62,2.84,4.0);
#endif
 n=normalize(n+vec3(pores.r-.5,.0,pores.g-.5)*.34);
 gloss=.22-.19*pores.b;shine=64.;
 if(floorBoard){
 float rim=smoothstep(8.,15.,max(abs(P.x),abs(P.z)));
 oc=(.33+.61*rim)*(.48+.52*smoothstep(.0,.034,abs(fract(P.x*.44))));
 oc*=.51+.49*smoothstep(0.,2.5,abs(abs(P.x)-14.)+max(0.,abs(P.z+3.)-3.));
 col*=.93+.09*sin(plank*42.);
 float pool=exp(-.037*pow(abs(P.z+18.),2.));
 col+=vec3(.12,.15,.17)*pool*(.78+.22*cos(P.x*.8));
 oc*=.68+.32*smoothstep(0.,3.,min(abs(P.z+23.),abs(abs(P.x)-36.)));
 }else{
 oc=.48+.52*smoothstep(-.9,.45,P.y);
 if(abs(P.x)>33.9){
 float recess=smoothstep(34.6,35.7,abs(P.x));
 oc=(.86-.48*recess)*(.64+.36*smoothstep(-18.,-4.,P.y));
 col*=.95+.21*smoothstep(1.,22.,-P.z);
 col+=vec3(.13,.091,.056)*(1.-recess)*max(0.,-n.z);
 }
 oc*=1.-.35*smoothstep(.34,.5,abs(local.y))*(1.-abs(n.y));
 }
 }
 else if(m==2.){
 vec2 st=P.xz*vec2(.128,.169);
 vec3 fuzz=grainColor(st*.62).rgb-.5;
 float cloth=grainColor(st*.62).r;
 n=normalize(n+.31*vec3(fuzz.r,0.,fuzz.g));
#if XIGUAN
 float pile=fibreAt(P.xz*vec2(39.,46.))*(1.-smoothstep(.009,.039,length(fwidth(P.xz))));
 col*=vec3(.863,1.016,1.16)*(1.+.52*fuzz.r+.78*fuzz.g+.037*pile);
#else
 col*=.39+cloth*1.22+.34*fuzz.r+.35*fuzz.g;
#endif
 float edge=max(abs(P.x),abs(P.z));
 oc=(1.-.29*smoothstep(4.,10.,length(P.xz)))*(1.-.38*smoothstep(9.46,10.14,edge));
 // 蚀损与短绒压痕集中在经常推牌的四边，避开正中牌河。
 float worn=exp(-pow(abs(edge-8.82)*1.66,2.));
 float nap=grainColor(st*vec2(1.05,3.8)).r;
 col*=1.+.10*worn*(.46+nap)+.16*(nap-.5);
 float light=P.x+.54*P.z;
 col*=.65+.61*(1.-smoothstep(-4.,8.,light));
#if XIGUAN
 col*=1.-.099*exp(-pow(abs(light+4.)*.55,2.))-.065*exp(-pow(abs(light-3.)*.42,2.));
#else
 col*=1.-.23*exp(-pow(abs(light+4.)*.93,2.))-.16*exp(-pow(abs(light-3.)*.7,2.));
#endif
 col+=vec3(.038,.078,.074)*pow(1.-abs(v.y),2.)*(1.+.47*v.x+fuzz.g);
 gloss=.024-.022*fuzz.b;shine=7.;
 }
 else if(m==3.){
 bool glaze=col.g>col.r;
 gloss=glaze?.46:.31;shine=glaze?112.:64.;
 float reflection=reflect(-v,n).y;
 col*=.62+.39*abs(reflection)+.056*grainColor(P.xy*.24,1.5).r;
 if(glaze){
 col*=(.93+.22*grainColor((P.xy+P.z)*.18).g)*(.72+.28*smoothstep(-.4,.22,local.y));
 col+=vec3(.16,.20,.22)*smoothstep(.59,.78,reflection);
 }
 }
 else if(m==4.){
 vec2 sheet=P.xy+vec2(P.z,0.);
 float tissue=grainColor(sheet*.091).g-.5+.55*(grainColor(sheet*.091).r-.5);
 if(col.r>.9 && col.b>.56 && col.b<.72 && extent.y>3.){
   float rib=abs(sin(local.y*72.));
   float angle=atan(local.z,local.x);
   float edge=pow(abs(dot(n,v)),.69);
   col=vec3(.985,.814,.528)*(.61+.56*edge+.45*tissue);
   col*=.78+.22*smoothstep(.035,.41,rib);
   col*=.79+.21*smoothstep(.02,.17,abs(sin(angle*6.)));
 }else if(col.r>.95 && col.b<.54){
 float rim=abs(dot(n,v));
 float angle=atan(local.z,local.x);
 float ribs=abs(sin(angle*6.));
 float slat=abs(sin(local.y*22.));
 float glow=pow(rim,.67)*(1.-.69*pow(abs(local.y),2.))+.032*sin(time*1.7);
 float pulp=grainColor(vec2(angle*.32,local.y*.48)).g-.5;
 col=mix(vec3(.65,.045,.018),vec3(1.32,.69,.21),glow);
 col*=1.+.65*pulp+.37*tissue+.045*cos(angle*12.);
 col*=.73+.27*smoothstep(.01,.21+fwidth(ribs)*.25,ribs);
 col*=.84+.16*smoothstep(.02,.33,slat);
 if(abs(local.y)>.84)col=mix(col,vec3(.51,.075,.022),.58);
 if(abs(abs(local.y)-.855)<.016)col=vec3(1.,.68,.21);
 }else{
 if(abs(P.x)>35.5 && abs(P.x)<36.){
 vec2 uv=P.zy;
 float pulpNoise=grainColor(uv*.19).g-.5;
 float shade=grainColor(uv*.029+sign(P.x)*.3).r;
 float edge=min((.5-abs(local.z))*6.1,(.5-abs(local.y))*18.);
 float bars=abs(fract((P.z+19.5625-.14)/.92+.5)-.5);
 float veil=(.62+.38*smoothstep(.15,.86,edge))*(.72+.28*smoothstep(.0,.27,bars));
 col*=veil*(.57+.35*smoothstep(-6.,9.,P.y)+.35*shade+.36*pulpNoise+.13*cos(P.z*.57+P.x+P.y*.29));
 frag=vec4(col*vign,1.);return;
 }
 float grid=abs(fract(P.y/1.06+.03)-.5);
 col=col*(1.-.35*smoothstep(.34,.5,abs(local.y)))*vec3(.85,.91,.99)*(.74+.23*smoothstep(.0,.24,grid)+.79*tissue)+amber*heat*.5;
 }
 frag=vec4(col*vign,1.);return;
 }
 else if(m==6.5){
   vec2 face=abs(n.y)>.8?P.xz:P.xy+P.z;
   col*=.43+.94*grainColor(face*.12).rgb;
   if(hallId==5 && n.y>.95 && P.y< -7.8){
     vec2 grid=P.xz*vec2(.23,.41);
     grid.x+=.5*mod(floor(grid.y),2.);
     vec2 edges=abs(fract(grid)-.5);
     col*=.92+.095*sin(dot(floor(grid),vec2(6.81,23.51)));
     col*=1.-.48*smoothstep(.46,.495,max(edges.x,edges.y));
     col*=.75+.28*grainColor(face*.037).g;
   }
 }
 else if(m==6.6){
 col*=.19+grainColor(P.yx*.47).g+.24*cos(atan(local.z,local.x)*7.);
 gloss=.14;shine=29.;
 }
 else if(m==6.7){
 if(n.z<0.)n=-n;
 col*=.85+.31*local.x+.22*grainColor(local.xz*2.).g;
 col+=vec3(.14,.13,.035)*(1.-smoothstep(.0,.026,abs(local.z-.09*local.x*local.x)));
 gloss=.086;
 }
 else if(m==7.75){
   float trace=grainColor((local.xy+local.z*.32)*.78).r;
   float rings=sin(local.y*229.+trace*5.);
   col*=.79+.44*trace+.025*rings;
   col*=.6+.45*smoothstep(0.,.41,local.y);
   if(local.y>1.12 && length(local.xz)<.248)col*=.41;
   if(abs(local.y-1.316)<.012 || local.y<.064)col*=vec3(.68,.45,.31);
   gloss=.129;shine=79.;
 }
 else if(m==7.625){
   float pulp=grainColor(local.xy+local.z*.23).r;
   col*=.862+.275*pulp+.065*n.y;
   col*=.71+.29*smoothstep(.01,.31,local.y);
   gloss=.014;shine=19.;
 }
 else if(m==6.75){
 // 釉下青花双弦线，沿旋坯方向保留细微起伏。
 float a=atan(local.z,local.x);
 float turn=local.y+.0025*sin(7.*a);
 float rings=abs(abs(turn-.20)-.029);
 float slip=grainColor(vec2(a*.32,turn*.76)).r-.5;
 float stroke=1.-smoothstep(.005,.017+fwidth(turn),rings);
 float band=1.-smoothstep(.006,.016+fwidth(turn),abs(turn+.06+.045*sin(a*9.)));
 col=mix(col,vec3(.055,.22,.36),(.81*stroke+.61*band)*smoothstep(.31,.4,length(local.xz)));
 col*=.97+.19*slip+.026*sin(194.*turn);
 n=normalize(n+vec3(.0,.012*sin(turn*154.)+.04*slip,.0));
 gloss=.31;shine=120.;
 }
 else if(m==6.875){
 // 茶水边缘弯月面，暖色透射随液深衰减。
 float radius=length(local.xz);
 float lip=smoothstep(.42,.497,radius);
 col*=.66+.46*lip+.08*grainColor(P.xz*.45).r;
 n=normalize(n-vec3(local.x,0.,local.z)*.67*lip);
 gloss=.184;shine=142.;
 }
 else if(m==7.25){
 // 蒸笼的竹篾顺着圆周排布，收口用窄藤缚紧。
 float angle=atan(local.z,local.x)*.159155;
 vec2 st=vec2(angle*4.,local.y*.42);
 float fibre=grainColor(st).g-.62;
 float lap=abs(fract(angle*37.+.5)-.5);
 float tie=smoothstep(.418,.454,abs(local.y));
 col*=clamp(.91+1.48*fibre+.012*sin(local.y*121.),.51,1.35);
 col*=.73+.27*smoothstep(.00,.05+fwidth(lap),lap);
 col*=1.-.31*tie;
 gloss=.095;shine=39.;
 }
 else if(m==7.5){
 // 酥面沿菱格开裂，边缘烘焙颜色更深。
 vec2 st=vec2(local.x+local.z,local.x-local.z)*5.;
 vec3 crumb=grainColor(local.xz*1.7).rgb;
 vec2 cell=abs(fract(st+.13*crumb.rg)-.5);
 float crust=smoothstep(.375,.475,max(cell.x,cell.y));
 col*=.68+.52*crumb.g+.33*n.y-.41*crust;
 n=normalize(n+.23*(crumb-.5));
 gloss=.067;shine=21.;
 }
 else if(m==9.5){
 float polish=.61+.57*studioLight(reflect(-v,n),1.8).g+.26*grainColor(P.xy*.053).r;
 vec2 uvR=vec2(.5+.015*P.x,.64-.013*P.z)+grainColor(P.xz*.16).rg*.018;
 frag=vec4(mix(col*polish,ambientColor(uvR,4.).rgb,.24)*(.56+.44*smoothstep(7.,19.,length(P.xz))),1.);return;
 }
 vec3 R=reflect(-v,n);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float spec=pow(max(dot(n,normalize(v+L)),0.),shine);
 float pane=smoothstep(.72,.92,abs(R.z))*smoothstep(-.1,.21,R.y);
 float strip=smoothstep(.35,.48,abs(fract(R.x*4.)-.5));
 vec3 env=vec3(.41,.455,.486)+n.y*.135+vec3(.39,.458,.51)*max(0.,dot(n,L));
 env+=vec3(.46,.395,.296)*max(0.,dot(n,normalize(vec3(.31,.28,1.))));
 env+=amber*heat*(.32+.81*max(0.,dot(normalize(D),n)));
 // GGX 微表面镜面项，金属基色决定正入射反射。
 float metal=m==3.&&col.r>col.g?.78:0.;
 float rough=clamp(sqrt(2./(shine+2.))+.235,.32,.85);
 float nv=max(.002,dot(n,v)),nl=max(.002,dot(n,L));
 vec3 halfV=normalize(v+L);
 float nh=max(.0,dot(n,halfV)),vh=clamp(dot(halfV,v),0.,1.);
 float a2=pow(rough,4.),k=(rough+1.)*(rough+1.)*.125;
 float den=nh*nh*(a2-1.)+1.;
 vec3 F0=mix(vec3(.04),col,metal);
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
 vec3 ggx=F*a2*nl/(12.566*den*den*mix(nv,1.,k)*mix(nl,1.,k));
 col*=env*oc*lightKey*(1.-metal*.33);
 if(gloss>.028){
 vec3 scene=ambientColor(vec2(.5)+R.xy*vec2(.47,-.47),rough*7.).rgb;
 col+=min(ggx,vec3(.34))*.53+gloss*(scene-.23)*(.46+fres);
 }
 col+=gloss*(vec3(.82,.93,1.)*(spec+pane*(.53-.31*strip)+.62*fres)+amber*heat*pow(max(dot(R,normalize(D)),0.),18.));
 if(gloss>.025){
 vec3 glint=studioLight(R,clamp(4.1-8.*gloss,1.,4.));
 col+=gloss*(glint-.38)*(.83+fres);
 if(m>=10.)col+=windowLight(P,local,sweep)*gloss*3.;
 }
 vec3 high=max(col-.79,0.);
 col=min(col,vec3(.79))+high/(1.+high*4.8)+.009;
 col=mix(col,vec3(.65,.75,.73),smoothstep(13.,54.,length(P.xz))*.24);
 frag=vec4(col*vign,a);
}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  // 慢帧时前景不采样窗景、水面和木纹，仍保留光照、视线反射、骨牌图集与阴影。
  program = simple;
  shader(
    gl.FRAGMENT_SHADER,
    `
precision highp float;
vec4 ambientColor(vec2 q){
 return vec4(mix(vec3(.96,.74,.47),vec3(.18,.094,.06),smoothstep(.1,.9,q.y)),1.);
}
vec4 ambientColor(vec2 q,float bias){return ambientColor(q);}
${surfaceResponse}
vec4 grainColor(vec2 q,float bias){return grainColor(q);}

in vec3 local,N,P,lit;
flat in vec4 ink;
uniform sampler2D signs;
uniform vec3 dye,lightKey;
uniform int hallId;
uniform sampler2D arcade;
out vec4 frag;
void ENTRY(){
 vec3 col=ink.rgb;
 float m=ink.w;
 if(m==9.875){
   vec3 facadeColor=local;
   frag=vec4(facadeColor*vec3(.90,.93,.95)+vec3(.067,.06,.051),1.);
   return;
 }
 if(m==7.){
 vec2 q=abs(local.xz)*2.;
 float f=length(max(vec2(0),q-.37));
 frag=vec4(.04,.019,.009,col.r*(1.-smoothstep(.04,.65,f)));return;
 }
 if(m==8.){
 float f=length(local.xz)*2.;
 frag=vec4(col,pow(max(0.,1.-f),2.)*.49);return;
 }
 if(m>=10.){
 if(m>=44.&&m<50.){
 vec3 q=abs(local);
 vec2 face=q.z>=max(q.x,q.y)?local.xy:q.x>=q.y?local.zy:local.xz;
 float id=q.z>=max(q.x,q.y)?(local.z>0.?m-10.:83.-m):q.x>=q.y?(local.x>0.?34.:39.):(m==47.?(local.y>0.?35.:38.):(local.y>0.?36.:37.));
 col*=textureLod(signs,(vec2(mod(id,8.),floor(id/8.))+face+.5)/8.,0.).rgb;
 }else if(local.z<-.192){
#if XIGUAN
 col=dye*(.675+.09*fibreAt(vec2(local.x*18.,local.y*1.9))-.12*exp(-abs(local.y-.105)*42.));
#else
 col=dye*(1.+(grainColor(vec2(local.y,local.x+local.z*.3)*vec2(.34,.62),.9).g-.68)*1.75);
 float ed=max(abs(local.x),abs(local.y));
 float fibre=local.y*82.+.6*sin(local.x*13.+local.z*4.);
 col*=.98+.071*sin(fibre)+.043*sin(fibre*2.3)-.14*exp(-abs(local.x-.19)*96.);
 col*=1.-.125*smoothstep(.395,.49,ed);
#endif

 }else if(local.z<-.178)col=dye*.52;
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 col*=texture(signs,(offset+clamp(vec2(local.x,-local.y)+.5,.006,.994))/8.).rgb;
 }
 }else if(m==3.)col*=.84;
 vec3 radiance=col*lightKey*min(lit,vec3(1.05));
 vec3 hot=max(radiance-.81,0.);
 frag=vec4(min(radiance,vec3(.81))+hot/(1.+hot*5.2),1.);
}`,
  );
  gl.linkProgram(simple);
  if (!gl.getProgramParameter(simple, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(simple));
  const motionSource = `
precision highp float;
vec4 ambientColor(vec2 q){
 return vec4(mix(vec3(.96,.74,.47),vec3(.18,.094,.06),smoothstep(.1,.9,q.y)),1.);
}
vec4 ambientColor(vec2 q,float bias){return ambientColor(q);}
${surfaceResponse}
vec4 grainColor(vec2 q,float bias){return grainColor(q);}

in vec3 P,lit,local;
flat in vec4 ink;

uniform vec3 dye,lightKey;
uniform int hallId;
vec3 vistaLight(vec3 p){
 vec2 uv=abs(p.z)>abs(p.x)?p.xy:p.zy;
 uv=vec2(.5+uv.x/69.,.56-uv.y/39.);
 return ambientColor(clamp(uv,.002,.998),1.18).rgb*(.91-.23*abs(uv.x-.5));
}

uniform vec4 framing;
#ifdef SHOW
uniform sampler2D signs;
uniform float sweep;
vec3 windowLight(vec3 point,vec3 q,float center){
 float d=point.x-.38*point.y-center;
 float band=exp(-5.*d*d)+.6*exp(-55.*(d-.64)*(d-.64));
 float rim=smoothstep(.39,.5,max(abs(q.x),abs(q.y)));
 return vec3(.24,.19,.118)*band*(.58+rim*1.55);
}

uniform vec3 eye;
in vec3 N;
#endif
uniform sampler2D arcade;
out vec4 frag;
void ENTRY(){
 float m=ink.w;
 if(m==9.875){
   vec3 facadeColor=local;
   frag=vec4(facadeColor*vec3(.90,.93,.95)+vec3(.067,.06,.051),1.);
   return;
 }
 vec3 col=ink.rgb;
 if(m==5.75){frag=vec4(vistaLight(P),1.);return;}
 if(m==8.5){frag=vec4(col*(.77+.23*cos(P.z*.71)),1.);return;}
#ifdef SHOW
 if(m>=10.){
 if(m>=44.&&m<50.){
 vec3 q=abs(local);
 vec2 face=q.z>=max(q.x,q.y)?local.xy:q.x>=q.y?local.zy:local.xz;
 float id=q.z>=max(q.x,q.y)?(local.z>0.?m-10.:83.-m):q.x>=q.y?(local.x>0.?34.:39.):(m==47.?(local.y>0.?35.:38.):(local.y>0.?36.:37.));
 col*=textureLod(signs,(vec2(mod(id,8.),floor(id/8.))+face+.5)/8.,0.).rgb;
 }else if(local.z<-.192){
#if XIGUAN
 col=dye*(.675+.09*fibreAt(vec2(local.x*18.,local.y*1.9))-.12*exp(-abs(local.y-.105)*42.));
#else
 col=dye*(1.+(grainColor(vec2(local.y,local.x+local.z*.3)*vec2(.34,.62),.9).g-.68)*1.75);
 float ed=max(abs(local.x),abs(local.y));
 float fibre=local.y*82.+.6*sin(local.x*13.+local.z*4.);
 col*=.98+.071*sin(fibre)+.043*sin(fibre*2.3)-.14*exp(-abs(local.x-.19)*96.);
 col*=1.-.125*smoothstep(.395,.49,ed);
#endif

 }else if(local.z<-.178)col=dye*.52;
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 col*=texture(signs,(offset+clamp(vec2(local.x,-local.y)+.5,.006,.994))/8.).rgb;
 }
 }else if(m==3.)col*=.84;
 if(m>=10.){
 col*=.89+.21*grainColor((local.xy+local.z*.42)*.29,.5).r;
 vec3 r=reflect(normalize(P-eye),normalize(N));
 vec3 c=ambientColor(vec2(.5+atan(r.z,r.x)*.159155,.5-asin(clamp(r.y,-1.,1.))*.31831),1.8).rgb;
 col+=.21*(c*c-.38)+windowLight(P,local,sweep)*1.;
 }
 if(m==9.){frag=vec4(col,.14);return;}
#endif
 if(m==5.||m==6.){
 vec2 uv=P.xy*framing.xy+framing.zw;
 col=ambientColor(clamp(1.-abs(mod(uv,2.)-1.),.002,.998),-.48).rgb;
 frag=vec4(m==6.?mix(col,vec3(.16,.31,.31),.55):col,1.);return;
 }
 if(m==4.){frag=vec4(col*(1.-.43*abs(local.y)),1.);return;}

 if(m==7.||m==8.) {
   float f=1.-smoothstep(.18,.5,length(local.xz));
   frag=m==7.?vec4(.04,.02,.01,col.r*f):vec4(col,.22*f);return;
 }
 if(m==2.) col*=(.56+.96*grainColor(P.xz*.13,2.).r)*(1.-.41*smoothstep(3.,10.,length(P.xz)));
 if(m==1.)col*=.39+1.43*grainColor((P.xz+P.y)*vec2(.081,.31),2.).r;
 if(m==1.&&P.y< -3.8)col*=.65;
 vec3 radiance=col*lit;
 vec3 hot=max(radiance-.81,0.);
 frag=vec4(min(radiance,vec3(.81))+hot/(1.+hot*5.2),1.);
}`;
  program = glide;
  shader(gl.FRAGMENT_SHADER, "#define SHOW\n" + motionSource);
  gl.linkProgram(glide);
  if (!gl.getProgramParameter(glide, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(glide));
  program = travel;
  shader(gl.FRAGMENT_SHADER, motionSource);
  gl.linkProgram(travel);
  if (!gl.getProgramParameter(travel, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(travel));
  program = rich;
  const loc = (n) => gl.getUniformLocation(program, n);
  let groups = [],
    tris = 0;
  function mesh(vertices, blend = false) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    for (let i = 0; i < 7; i++) {
      if (i === 2) gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(
        i,
        i === 6 ? 4 : 3,
        gl.FLOAT,
        false,
        i < 2 ? 24 : 64,
        (i < 2 ? i : i - 2) * 12,
      );
      if (i >= 2) gl.vertexAttribDivisor(i, 1);
    }
    let g = {
      vao,
      buf,
      data: new Float32Array(16 * 4096),
      num: 0,
      count: vertices.length / 6,
      blend,
    };
    groups.push(g);
    return g;
  }
  function cube(r = 0, fine = false, engraved = false, dims = [1, 1.35, 0.63]) {
    let a = [];
    for (let k = 0; k < 3; k++)
      for (let sign of [-1, 1]) {
        const s = r
          ? [
              -0.5,
              -0.5 + r / dims[(k + 1) % 3],
              0.5 - r / dims[(k + 1) % 3],
              0.5,
            ]
          : [-0.5, 0.5];
        const t = r
          ? [
              -0.5,
              -0.5 + r / dims[(k + 2) % 3],
              0.5 - r / dims[(k + 2) % 3],
              0.5,
            ]
          : s;
        if (fine) {
          for (const list of [s,t]) {
            list.splice(3,0,list[2]+.414214*(.5-list[2]));
            list.splice(1,0,list[1]-.414214*(.5-list[2]));
          }
        }
        if(engraved && k===2 && sign===1){
          for(const list of [s,t]){
            const count=list===s?112:152;
            list.splice(3,0,...Array.from({length:count-1},(_,j)=>list[2]*(1-2*(j+1)/count)));
          }
        }
        function v(i, j) {
          let p = [];
          p[k] = sign * 0.5;
          p[(k + 1) % 3] = s[i];
          p[(k + 2) % 3] = t[j];
          let b = p.map((x, i) =>
              clip(x, -0.5 + r / dims[i], 0.5 - r / dims[i]),
            ),
            n = p.map((x, i) => (x - b[i]) * dims[i]);
          if (!r) n[k] = sign;
          let l = Math.hypot(...n);
          a.push(
            ...b.map((x, i) => x + ((n[i] / l) * r) / dims[i]),
            ...n.map((x) => x / l),
          );
        }
        for (let i = 1; i < s.length; i++)
          for (let j = 1; j < t.length; j++) {
            if (sign === 1) {
              v(i - 1, j - 1);
              v(i, j - 1);
              v(i, j);
              v(i, j);
              v(i - 1, j);
              v(i - 1, j - 1);
            } else {
              v(i - 1, j - 1);
              v(i, j);
              v(i, j - 1);
              v(i, j);
              v(i - 1, j - 1);
              v(i - 1, j);
            }
          }
      }
    return mesh(a);
  }
  function round(type, U, V) {
    let a = [];
    if(type===1){
      // 端面与筒壁共用位置、分离法线，茶面不会折出锥形的室内倒影。
      const end=(i,y)=>a.push(.5*C(i),y*.5,.5*S(i),0,y,0);
      const side=(i,y)=>a.push(.5*C(i),y*.5,.5*S(i),C(i),0,S(i));
      for(let i=0;i<U;i++){
        const u=i*2*PI/U,v=(i+1)*2*PI/U;
        a.push(0,-.5,0,0,-1,0);end(v,-1);end(u,-1);
        a.push(0,.5,0,0,1,0);end(u,1);end(v,1);
        side(u,-1);side(v,-1);side(u,1);
        side(v,-1);side(v,1);side(u,1);
      }
      return mesh(a);
    }
    function v(i, j) {
      const u = (i * 2 * PI) / U,
        b = (j * PI) / V - PI / 2;
      let x = C(u),
        z = S(u),
        y = S(b),
        r = C(b);
      if (type === 2) {
        let f = 2 * b,
          R = 0.466 + 0.034 * C(f);
        a.push(x * R, 0.034 * S(f), z * R, x * C(f), S(f), z * C(f));
      } else a.push((x * r) / 2, y / 2, (z * r) / 2, x * r, y, z * r);
    }
    for (let i = 0; i < U; i++)
      for (let j = 0; j < V; j++) {
        v(i, j);
        v(i + 1, j);
        v(i, j + 1);
        v(i + 1, j);
        v(i + 1, j + 1);
        v(i, j + 1);
      }
    return mesh(a);
  }
  function ceramic(profile,pleated=false) {
    const data = [], slices=pleated?60:32;
    function point(i, j) {
      const [r, y] = profile[j],
        [a, b] = profile[Math.max(0, j - 1)],
        [c, d] = profile[Math.min(profile.length - 1, j + 1)],
        t = (i * PI*2) / slices;
      const f=pleated?clip((y-.125)*2.1):0, fold=10*t+5*y;
      const radius=r*(1-.143*f*(1+C(fold))), angle=t-.74*f*S(fold);
      data.push(radius*C(t),y,radius*S(t),(d-b)*C(angle),a-c,(d-b)*S(angle));
    }
    for (let i = 0; i < slices; i++)
      for (let j = 1; j < profile.length; j++) {
        point(i, j - 1);
        point(i, j);
        point(i + 1, j);
        point(i + 1, j);
        point(i + 1, j - 1);
        point(i, j - 1);
      }
    return mesh(data);
  }
  const vase=ceramic([
    [0,0],[.48,0],[.49,.055],[.53,.088],[.73,.18],[.91,.32],[1,.47],[.98,.57],[.90,.7],[.74,.81],[.55,.90],[.36,1],[.28,1.11],[.27,1.26],[.32,1.31],[.31,1.34],[.242,1.34],[.22,1.29],[.22,1.11],[0,1.06]
  ]), bun=ceramic([
    [0,0],[.31,0],[.43,.065],[.494,.17],[.51,.27],[.48,.39],[.37,.54],[.24,.66],[.177,.71],[.087,.704],[.04,.64],[0,.62]
  ],true);
  const cup = ceramic([
      [0, -0.43],
      [0.21, -0.43],
      [0.23, -0.42],
      [0.23, -0.33],
      [0.32, -0.27],
      [0.4, -0.11],
      [0.46, 0.12],
      [0.5, 0.25],
      [0.5, 0.27],
      [0, 0.27],
    ]),
    lid = ceramic([
      [0, -0.23],
      [0.5, -0.23],
      [0.49, -0.14],
      [0.4, -0.04],
      [0.34, 0.16],
      [0.22, 0.31],
      [0.08, 0.36],
      [0.095, 0.57],
      [0.14, 0.72],
      [0.14, 0.81],
      [0.1, 0.8],
      [0.06, 0.54],
      [0, 0.52],
    ]);
  // 叶片沿主脉折面，梢部下垂。
  function blade() {
    const a = [];
    function vertex(i, s) {
      const f = i / 5,
        w = Math.pow(Math.max(0, S(PI * f)), 0.78);
      a.push(
        f,
        0.35 * f - 0.81 * f * f + w * 0.081 * (1 - Math.abs(s)),
        0.14 * s * w + 0.09 * f * f,
        1.62 * f - 0.35,
        1,
        s * 0.72 + f * 0.24,
      );
    }
    for (let i = 0; i < 5; i++)
      for (let s = -1; s < 1; s++) {
        vertex(i, s);
        vertex(i + 1, s);
        vertex(i, s + 1);
        vertex(i, s + 1);
        vertex(i + 1, s);
        vertex(i + 1, s + 1);
      }
    return mesh(a);
  }
  function fillet(profile) {
    const data = [];
    function vertex(i, k) {
      const [r, y] = profile[i],
        a = (k * PI) / 3;
      data.push(0.017 * S(a), y, r + 0.008 + 0.017 * C(a), S(a), 0, C(a));
    }
    for (let i = 1; i < profile.length - 2; i++)
      for (let k = 0; k < 6; k++) {
        vertex(i, k);
        vertex(i + 1, k);
        vertex(i, k + 1);
        vertex(i + 1, k);
        vertex(i + 1, k + 1);
        vertex(i, k + 1);
      }
    return mesh(data);
  }
  const frond = blade(),
    ribsProfile = [
      [0, -1],
      [0.49, -1],
      [0.64, -0.91],
      [0.83, -0.75],
      [0.96, -0.49],
      [1, -0.25],
      [1, 0],
      [1, 0.25],
      [0.96, 0.49],
      [0.83, 0.75],
      [0.64, 0.91],
      [0.49, 1],
      [0, 1],
    ],
    paper = ceramic(ribsProfile),
    splint = fillet(ribsProfile),
    kettle = ceramic([
      [0, 0],
      [0.47, 0],
      [0.5, 0.08],
      [0.5, 0.14],
      [0.73, 0.22],
      [0.91, 0.44],
      [0.95, 0.62],
      [0.89, 0.87],
      [0.72, 1.04],
      [0.49, 1.12],
      [0.5, 1.22],
      [0, 1.22],
    ]),
    spout = ceramic([
      [0.26, 0],
      [0.24, 0.19],
      [0.13, 0.55],
      [0.11, 0.79],
      [0.14, 0.86],
      [0.1, 0.86],
      [0.07, 0.73],
      [0, 0.39],
    ]),
    bowl = ceramic([
      [0, 0],
      [0.22, 0],
      [0.23, 0.09],
      [0.34, 0.17],
      [0.44, 0.31],
      [0.5, 0.62],
      [0.47, 0.62],
      [0.4, 0.33],
      [0.29, 0.21],
      [0, 0.15],
    ]);
  // Replace only the flat front triangles. Shared edge positions match the
  // original Blender bevel and the mask is sampled by the vertex shader.
  function intaglio(){
    const a=[]
    for(let i=0;i<ivory.length;i+=18){
      if(ivory[i+2]>.4999 && ivory[i+8]>.4999 && ivory[i+14]>.4999)continue
      a.push(...ivory.slice(i,i+18))
    }
    const cols=36,rows=48
    function point(i,j){
      const x=i*2/cols-1,y=j*2/rows-1
      a.push(.411*x,.434074*y,.5,.080187*x**7,.080187*y**7,.993549)
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      point(i,j);point(i+1,j);point(i+1,j+1)
      point(i,j);point(i+1,j+1);point(i,j+1)
    }
    return a
  }
  const leaf = round(0, 5, 4),
    block = cube(),
    rail = cube(.094,true,false,[21.54,.39,.72]),
    lip = cube(.041,true,false,[15,.108,.15]),
    bone = cube(0.104),
    polished = mesh(ivory),
    carved = mesh(xiguan?intaglio():ivory),
    orb = round(0, 20, 12),
    turned = round(1, 40, 3),
    rod = round(1, 10, 3),
    hoop = round(2, 26, 4),
    smallOrb = round(0, 8, 5),
    smallRing = round(2, 12, 3);
  let moving = false,
    previous = "",
    polishAt = 0,
    polishTimer,
    settle = 0,
    sceneCache;
  const plane = mesh(
    [
      -0.5, 0, -0.5, 0, 1, 0, 0.5, 0, -0.5, 0, 1, 0, -0.5, 0, 0.5, 0, 1, 0, 0.5,
      0, 0.5, 0, 1, 0, -0.5, 0, 0.5, 0, 1, 0, 0.5, 0, -0.5, 0, 1, 0,
    ],
    true,
  );
  function axes(y = 0, x = 0, z = 0) {
    const a = C(y),
      b = S(y),
      c = C(x),
      d = S(x),
      e = C(z),
      f = S(z);
    return [
      a * e + b * d * f,
      c * f,
      -b * e + a * d * f,
      -a * f + b * d * e,
      c * e,
      b * f + a * d * e,
      b * c,
      -d,
      a * c,
    ];
  }
  const tableRoot=new ccm.Node("牌桌"), pool=[], q=new ccm.Quat()
  let cursor=0
  function tileMatrix(x,y,z,Y,X,Z,w,h,d){
    let node=pool[cursor++]
    if(!node){node=new ccm.Node("麻将"+cursor);tableRoot.addChild(node);pool.push(node)}
    ccm.Quat.fromAxisAngle(q,ccm.Vec3.UNIT_Y,Y)
    ccm.Quat.rotateX(q,q,X)
    ccm.Quat.rotateZ(q,q,Z)
    node.setRotation(q)
    node.setPosition(x,y,z)
    node.setScale(w,h,d)
    return node.worldMatrix
  }
  function put(g, x, y, z, w, h, d, color, m = 0, Y = 0, X = 0, Z = 0) {
    // 远处由房间反射图承接，保留实物灯具、竹林和壁龛。
    if (building && (Math.abs(x)>25 || Math.abs(z)>25)) return;
    // 绕桌缓存要覆盖后续视角。静止时只提交视锥内的陈设，按外接球保守判断。
    if(building && !moving && !g.fullRoom){
      const {eye,b,dist,width,height,dx,dy}=view;
      const X=x-eye[0],Y=y-eye[1],Z=z-eye[2];
      const depth=-(X*b[6]+Y*b[7]+Z*b[8]);
      const r=(g===paper || g===vase || g===bun || g===frond || g===lid || g===spout || g===bowl ? 1.15 : .51)*Math.hypot(w,h,d);
      const u=width/(2*dist), v=height/(2*dist);
      if(depth+r<0 ||
        Math.abs(X*b[0]+Y*b[1]+Z*b[2]+depth*dx*u)>depth*u+r*(1+u*(1+Math.abs(dx))) ||
        Math.abs(X*b[3]+Y*b[4]+Z*b[5]+depth*dy*v)>depth*v+r*(1+v*(1+Math.abs(dy))))return;
    }
    if (moving) {
      if (g === orb || g === cup || g === lid) g = smallOrb;
      else if (g === hoop) g = smallRing;
      else if (g === turned) g = rod;
      else if (g === rod || g === leaf || (g === bone && m === 90)) g = block;
    }
    if(g===bone||g===polished||g===carved){
      const a=tileMatrix(x,y,z,Y,X,Z,w,h,d)
      g.data.set([a.m00,a.m01,a.m02,a.m04,a.m05,a.m06,a.m08,a.m09,a.m10,a.m12,a.m13,a.m14,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,m],16*g.num++)
      return
    }
    let b = axes(Y, X, Z),
      k = g.num++ * 16,
      l = g.data;
    for (let i = 0; i < 9; i++) l[k + i] = b[i] * (i < 3 ? w : i < 6 ? h : d);
    l[k + 9] = x;
    l[k + 10] = y;
    l[k + 11] = z;
    l[k + 12] = (color >> 16) / 255;
    l[k + 13] = ((color >> 8) & 255) / 255;
    l[k + 14] = (color & 255) / 255;
    l[k + 15] = m;
  }
  function box(...a) {
    put(block, ...a);
  }
  function shade(x, z, w, d, y = 0.012, o = 0.72, Y = 0) {
    put(plane, x, y, z, w, 1, d, Math.floor(255 * o) << 16, 7, Y);
  }
  function piece(t, x, y, z, u, Y = 0, X = 0, Z = 0, floor = 0, close = false) {
    put(
      !moving && (u>1.9 || (xiguan && close)) && t>=0 && window.reel==null ? carved : !moving && (u > 1.9 || (floor === null && t >= 0) || close) ? polished : bone,
      x,
      y,
      z,
      u,
      1.35 * u,
      0.722 * u,
      0xfff5dc,
      t < 0 ? 90 : t + 10,
      Y,
      X,
      Z,
    );
    if (floor !== null) {
      const gap = Math.max(0, y - floor - u * (0.675 - 0.36 * Math.abs(S(X)))),
        f = 1 + gap * 0.45;
      if (!moving && gap < 0.04 && !page)
        shade(x, z + 0.09 * u, 1.33 * u, 1.09 * u, floor + 0.012, 0.87, Y);
      if (!moving && gap < 0.15)
        shade(
          x,
          z,
          1.45 * u,
          (1.04 + 0.85 * Math.abs(S(X))) * u,
          floor + 0.011,
          0.66,
          Y,
        );
      if (!moving && gap < 0.3 && u < 1.9)
        shade(
          x + 0.26 * u,
          z + 0.21 * u,
          1.88 * u,
          1.74 * u,
          floor + 0.007,
          0.31,
          Y,
        );
      if (u > 1.9)
        shade(
          x + 0.53,
          z + 0.4,
          u * 1.61,
          2.24 * u,
          floor + 0.008,
          0.32,
          Y - 0.4,
        );
      shade(
        x + gap * 0.22 + 0.068 * u,
        z + gap * 0.17 + 0.074 * u,
        1.95 * u * f,
        (1.62 + Math.abs(S(X)) * 0.64) * u * f,
        floor + 0.009,
        0.57 / f,
        Y,
      );
    }
  }
  const atlas = document.createElement("canvas"),
    p = atlas.getContext("2d",{willReadFrequently:true});
  atlas.width = atlas.height = 2048;
  p.scale(2, 2);
  function texture(i, name, img) {
    gl.activeTexture(gl.TEXTURE0 + i);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc(name), i);
    function update(src) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      const an = gl.getExtension("EXT_texture_filter_anisotropic");
      if (!software && an && i !== 9)
        gl.texParameterf(
          gl.TEXTURE_2D,
          an.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(4, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        );
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
    }
    update(img);
    return update;
  }
  let dirty = true;
 const finishes=[0x412b21,0x5d3628,0x582d22,0x511c14,0x124039,0xa5743e];
 const baize=[0x285356,0x496037,0x23574e,0x79322b,0x127258,0x69703a];
 let building=false;
  const upload = texture(0, "signs", atlas);
  let arcadeMesh
  if(new URLSearchParams(location.search).get("seat")==="1"){
    Promise.all(['street-0-0','street-0-1','street-0-2','street-1-0','street-1-1','street-2-0','street-2-1'].map(n=>fetch('../room/'+n+'.json?v=43').then(r=>r.json()))).then(p=>{const pos=p[0].concat(p[1],p[2]),rgb=p[3].concat(p[4]),idx=p[5].concat(p[6]);
      const a=[]
      for(const i of idx)a.push(pos[i*3],pos[i*3+1]-128,pos[i*3+2]+134,rgb[i*3]/255,rgb[i*3+1]/255,rgb[i*3+2]/255)
      arcadeMesh=mesh(a);arcadeMesh.fullRoom=true
      stamp=null;dirty=true
    })
  }
  // 牌面楷书轮廓，按墨迹外框居中。
  const marks = {
  "一": [
    502,
    374,
    "M110 383 837 420Q861 422 871 426Q881 430 887 430Q893 430 907 422Q921 413 932 400Q944 388 944 378Q944 362 921 360L148 320Q140 319 133 319H121Q101 319 91 326Q74 340 66 360Q59 380 59 385Q59 390 62 390Q66 390 78 386Q90 383 110 383Z"
  ],
  "二": [
    498,
    352,
    "M271 535Q263 534 256 534H240Q218 534 208 542Q197 551 189 569Q181 587 181 594Q181 602 188 602Q191 602 202 599Q212 596 238 596H251L672 621Q693 623 706 628Q719 632 725 632Q731 632 745 623Q781 600 781 578Q781 564 755 562ZM108 135 821 165Q848 167 862 172Q877 176 884 176Q890 176 905 167Q920 158 932 145Q944 132 944 122Q944 106 919 104L152 72Q142 71 134 71H120Q96 71 89 76Q82 82 67 99Q52 116 52 128Q52 141 58 141Q63 141 74 138Q85 135 108 135Z"
  ],
  "三": [
    504,
    354,
    "M252 595 221 594Q198 594 188 604Q177 613 170 634Q163 654 163 655Q163 662 170 662Q173 662 182 659Q192 656 220 656H233L714 684Q735 686 748 690Q761 695 768 695Q776 695 790 684Q803 674 813 662Q823 649 823 642Q823 627 796 625ZM321 327 292 326Q270 326 261 333Q254 340 243 358Q232 375 232 386Q232 397 239 397Q242 397 254 394Q266 390 292 390H302L668 408Q689 410 702 414Q715 419 722 419Q728 419 742 409Q756 399 766 386Q777 373 777 364Q777 349 750 347ZM114 81 827 105Q843 106 863 110Q883 115 890 115Q896 115 911 106Q926 97 938 84Q950 71 950 61Q950 43 924 41L157 15L130 14Q102 14 89 24Q76 35 67 53Q58 71 58 79Q58 87 64 87Q69 87 80 84Q91 81 114 81Z"
  ],
  "四": [
    496,
    310,
    "M857 123Q889 87 889 75Q889 63 879 62Q869 60 855 59L210 41L213 -21V-24Q213 -47 194 -47Q180 -47 160 -36Q141 -26 141 -7Q141 0 144 14Q147 28 147 54L117 568Q115 600 106 619Q98 638 98 641Q98 648 112 648Q126 648 183 628L833 666H844Q866 666 880 654Q895 641 895 631Q895 621 892 617Q890 613 889 608ZM822 606 597 594 595 390Q595 361 605 355Q615 349 656 349Q696 349 737 364Q743 366 748 366Q752 366 764 358Q798 338 798 322Q798 307 772 302Q711 290 660 290Q610 290 584 294Q558 298 544 318Q529 339 529 386V390L532 591L432 585Q429 491 413 422Q397 354 360 302Q323 249 256 202Q236 188 226 188Q216 188 216 198Q216 209 233 224Q307 295 336 380Q364 464 364 575V582L182 572L207 99L791 119Z"
  ],
  "五": [
    498,
    347,
    "M242 400 400 407 441 631 238 619Q230 618 223 618H208Q186 618 176 626Q165 635 156 650Q148 664 148 672Q148 681 155 681Q158 681 168 678Q179 675 205 675H218L729 706Q750 708 763 712Q776 717 782 717Q788 717 802 708Q816 699 827 687Q838 675 838 668Q838 655 812 653L512 635L470 411L717 423H723Q744 423 759 412Q774 402 774 390Q774 378 767 360L735 54L831 57Q847 58 867 62Q887 67 895 67Q903 67 918 56Q932 46 942 34Q953 21 953 14Q953 1 932 -1H929L142 -23H124Q87 -23 78 -15Q69 -7 56 7Q42 21 42 31Q42 41 48 41Q53 41 64 38Q75 35 98 35L121 36L334 42L390 350L277 345Q257 343 240 343Q222 343 211 354Q200 365 193 380Q186 395 186 399Q186 407 193 407Q196 407 206 404Q216 400 242 400ZM699 365 459 354 400 44 670 52Z"
  ],
  "六": [
    498,
    370,
    "M130 435 115 436Q96 442 82 467Q69 492 69 500Q69 508 77 508Q82 508 92 505Q102 502 128 502H140L457 518L455 714Q455 736 437 763Q434 768 434 771Q434 779 445 779Q456 779 475 776Q529 766 529 741L528 522L816 538Q848 541 857 544Q866 548 871 548Q876 548 890 540Q904 532 916 520Q928 507 928 496Q928 477 903 475L164 437Q144 435 130 435ZM107 8Q228 141 314 292Q325 310 325 332Q325 353 334 353Q343 353 360 341Q403 309 403 283Q403 277 401 275Q317 150 212 52Q166 9 134 -15Q101 -39 92 -39Q83 -39 83 -29Q83 -19 107 8ZM893 49Q902 37 902 28Q902 20 894 9Q875 -19 858 -19Q841 -19 829 -4Q699 170 589 287Q581 295 581 308Q581 321 596 331Q612 341 620 341Q629 341 654 316Q679 292 747 220Q815 147 893 49Z"
  ],
  "七": [
    502,
    364,
    "M459 341 457 156V144Q457 92 469 66Q481 41 518 32Q554 24 630 24Q707 24 770 34Q832 44 849 52Q866 60 872 60Q878 60 894 51Q911 42 925 30Q939 17 939 8Q939 -8 908 -13Q754 -39 609 -39Q539 -39 496 -32Q452 -24 428 -4Q405 15 396 50Q388 84 388 138V145L390 330L160 292Q120 285 106 285Q91 285 70 308Q50 330 50 338Q50 347 61 347H63Q68 346 74 346H83Q104 346 134 351L391 392L394 700Q394 729 380 752Q377 757 377 759Q377 767 390 767Q403 767 423 760Q463 748 463 730L460 403L804 458Q838 463 860 474Q881 485 889 485Q897 485 912 478Q928 470 940 458Q953 447 953 436Q953 422 928 418Z"
  ],
  "八": [
    514,
    350,
    "M975 28Q987 21 987 16Q987 11 976 -1Q945 -35 930 -35Q925 -35 896 -13Q867 9 824 56Q780 102 730 176Q610 350 542 590Q519 674 508 686Q498 699 483 709Q468 719 468 727Q468 735 500 735Q531 735 548 730Q564 725 570 716Q577 707 581 692Q585 678 592 655Q598 632 612 584Q626 537 658 458Q690 379 736 300Q837 124 975 28ZM323 590Q323 602 333 602Q343 602 360 594Q376 587 390 575Q403 563 403 554Q403 544 401 536Q363 360 286 217Q210 74 79 -18Q59 -32 50 -32Q40 -32 40 -26Q40 -14 60 6Q228 169 298 422Q315 481 321 518Q327 555 327 560Q327 566 323 590Z"
  ],
  "九": [
    504,
    364,
    "M134 512Q158 506 176 506H202Q208 506 215 507L411 525Q424 613 427 714V720Q427 743 420 765Q413 787 413 790Q413 799 425 799Q437 799 459 791Q481 783 492 774Q503 766 503 753V751Q499 641 483 532L673 550L688 551Q706 551 720 540Q735 528 735 517Q735 506 732 498Q730 490 729 483L688 94Q686 76 686 62Q686 48 692 37Q704 15 765 15Q826 15 849 21Q872 27 882 40Q891 54 905 92Q919 131 927 184Q935 238 948 238Q962 238 963 187V167Q963 88 955 44Q947 -1 926 -21Q905 -41 868 -46Q831 -51 758 -51Q684 -51 652 -27Q619 -3 619 52V64Q619 71 620 78L661 489L473 472Q450 354 418 276Q386 199 342 142Q298 84 251 44Q204 3 162 -22Q120 -47 92 -59Q63 -71 54 -71Q45 -71 45 -64Q45 -55 67 -40Q178 35 244 116Q310 196 346 284Q382 371 400 465L219 449Q209 448 201 447Q193 446 180 446Q166 446 154 459Q141 472 136 486Q130 499 129 500Q128 502 128 507Q128 512 134 512Z"
  ],
  "萬": [
    501,
    366,
    "M472 429 296 421 301 348 471 356ZM711 440 529 432 528 358 702 366ZM473 540 289 532 293 466 472 474ZM725 551 530 543 529 477 717 486ZM879 -25 881 -53Q881 -65 868 -77Q855 -89 844 -89Q834 -89 826 -86Q818 -83 785 -73Q752 -63 710 -42Q669 -20 646 -1Q622 18 622 24Q622 30 632 30Q641 30 682 15Q722 0 815 -19L819 215L526 203L525 101Q607 112 649 121Q634 138 622 148Q610 159 610 166Q610 173 622 182Q635 192 644 192Q652 192 691 152Q730 112 763 69Q769 63 769 54Q769 45 756 33Q743 21 735 21Q727 21 717 35Q707 49 698 61Q690 73 680 85Q514 48 338 25Q307 21 298 21Q288 21 274 28Q260 35 252 72V74Q252 80 260 80Q274 77 304 77Q334 77 468 93L469 200L211 189V-69Q211 -91 195 -91Q185 -91 165 -79Q145 -65 145 -56V-52Q150 -17 150 3L151 179Q151 215 144 232Q138 250 138 256Q138 261 150 261Q161 261 218 237L470 247V312L304 305L305 291V290Q305 278 288 278Q271 278 257 288Q243 297 243 307V310Q245 322 245 341V354L235 518Q234 550 226 567Q217 584 217 588Q217 593 230 593Q244 593 292 576L739 597L752 598Q760 598 775 588Q790 578 790 570Q790 562 787 558Q784 554 783 549L758 371Q788 343 788 332Q788 326 768 324L527 314V250L839 263L854 264Q874 264 881 251Q888 238 888 236L882 213ZM135 702 354 714 349 741Q345 764 326 779Q319 786 319 790Q319 799 350 799Q401 799 404 770L413 717L589 727L594 754Q597 771 597 782Q597 794 592 804Q586 813 586 818Q586 822 596 822Q605 822 622 815Q665 797 665 776Q665 771 664 768L651 730L801 738Q831 739 846 744Q860 749 868 749Q876 749 887 741Q914 721 914 704Q914 694 892 692L629 678Q616 650 601 624Q586 598 571 598Q561 598 561 612Q561 625 577 675L421 667L429 615L430 608Q430 591 412 591Q393 591 378 601Q364 611 364 625V648Q364 656 362 664L170 654Q163 653 158 653H147Q122 653 112 662Q103 670 96 684Q88 697 88 702Q88 707 95 707Q98 707 107 704Q116 702 135 702Z"
  ],
  "东": [
    502,
    358,
    "M298 217Q298 232 306 232Q313 232 329 224Q373 201 373 180Q373 174 369 169Q300 92 238 48Q175 4 137 -12Q99 -28 92 -28Q86 -28 86 -20Q86 -11 106 5Q170 54 234 116Q298 179 298 212ZM367 629Q374 643 379 657Q421 764 421 778Q421 787 418 797Q417 800 417 804Q417 811 425 811Q434 811 450 804Q466 798 480 788Q493 778 493 768Q493 765 447 652Q444 642 440 633L775 651Q796 652 810 656Q824 660 831 660Q838 660 852 652Q885 632 885 612Q885 600 859 597L414 574Q361 456 291 340L495 350L494 459Q494 483 486 496Q478 509 478 514Q478 523 496 523Q513 523 543 510Q558 503 558 489L559 353L714 361Q747 363 760 368Q773 372 780 372Q786 372 798 362Q829 339 829 324Q829 313 806 311L559 299L561 -17L562 -47Q562 -64 550 -80Q539 -96 522 -96Q506 -96 472 -80Q439 -65 392 -31Q345 3 345 16Q345 22 356 22Q366 22 410 4Q455 -14 497 -22L495 296L320 287Q301 287 281 282Q247 275 237 276Q227 277 211 294Q195 310 195 321Q195 329 205 336Q216 343 224 352Q231 361 245 385Q303 489 341 570L210 563Q204 562 199 562H190Q165 562 150 574Q136 586 131 600Q126 613 126 619Q126 625 132 625Q139 625 150 622Q162 619 183 619H192ZM858 12Q748 109 645 176Q637 181 637 187Q637 193 643 203Q657 228 672 228Q687 228 765 173Q843 118 903 69Q917 58 917 44Q917 30 903 16Q889 1 878 1Q868 1 858 12Z"
  ],
  "南": [
    500,
    364,
    "M852 3 853 -31Q853 -63 836 -77Q818 -91 806 -91Q794 -91 756 -73Q718 -55 660 -14Q603 27 603 46Q603 53 612 53Q621 53 666 33Q710 13 787 -9V481L220 451L217 -71Q217 -96 199 -96Q195 -96 182 -92Q168 -87 156 -77Q145 -67 145 -57V-42Q145 -38 148 -12Q152 14 152 52L157 412V427Q157 478 150 500Q142 522 142 528Q142 535 154 535Q166 535 228 504L460 517L462 622L210 607Q186 605 168 605Q151 605 134 624Q117 642 117 654Q117 665 122 665Q127 665 136 662Q145 660 166 660L462 677L463 753Q463 788 451 812Q450 814 450 818Q450 823 460 823Q471 823 489 816Q507 810 518 802Q528 793 528 779L525 680L763 694Q796 696 810 701Q823 706 833 706Q843 706 856 697Q868 688 876 677Q884 666 884 660Q884 648 860 646L523 626L520 520L801 535H813Q834 535 846 524Q859 513 859 504Q859 496 856 491Q853 486 853 483ZM451 6Q459 54 459 92V132L325 126L296 125Q274 125 261 137Q248 149 242 162Q237 175 237 176Q237 184 246 184Q250 184 262 180Q275 177 301 177H313L459 184V257L355 253L327 252Q306 252 300 265Q280 285 280 299Q280 304 287 304H289Q319 299 336 299H343L496 306Q572 399 578 450Q581 463 588 463Q596 463 608 454Q640 432 640 416Q640 399 606 361Q573 323 559 309L616 312Q641 313 652 317Q664 321 672 321Q679 321 690 312Q700 303 706 293Q713 283 713 279Q713 267 697 267L516 260L517 186L645 192Q678 194 692 199Q705 204 714 204Q723 204 736 196Q748 189 756 178Q765 167 765 158Q765 145 742 143L518 134L520 -15Q520 -34 503 -34Q484 -34 468 -19Q451 -4 451 6ZM339 403Q332 410 332 415Q332 420 342 433Q351 446 360 446Q369 446 385 432Q401 418 419 400Q437 381 450 365Q463 349 463 342Q463 336 450 324Q436 312 426 312Q417 312 400 336Q383 361 339 403Z"
  ],
  "西": [
    504,
    330,
    "M823 518 833 519Q841 519 854 512Q885 496 885 473Q885 466 882 460Q879 455 878 450L843 90Q883 56 883 40Q883 25 852 25L239 13L243 -46V-50Q243 -72 226 -72Q204 -72 186 -57Q169 -42 169 -32Q169 -21 172 -8Q174 5 174 30Q174 55 171 83L145 388Q137 469 124 502Q122 505 122 507Q122 514 135 514Q148 514 210 485L372 494L373 551Q373 594 371 642L208 632Q200 631 193 631H180Q160 631 151 639Q138 652 130 668Q122 685 122 690Q122 695 130 695H134Q164 688 187 688H193L754 721Q783 723 796 728Q809 733 814 733Q820 733 834 726Q847 718 858 707Q869 696 869 686Q869 671 843 669L617 656L614 507ZM437 645Q437 563 435 497L550 503L553 652ZM812 459 613 449 610 308V299Q610 278 618 268Q627 258 662 258Q697 258 725 273Q729 275 734 275Q740 275 752 268Q783 248 783 229Q783 213 761 210Q701 201 664 201Q626 201 600 207Q546 219 546 296V303L549 446L432 440Q425 343 394 272Q362 200 291 143Q272 128 264 128Q256 128 256 136Q256 145 271 164Q358 271 370 437L208 429L234 70L780 85Z"
  ],
  "北": [
    506,
    343,
    "M929 239Q943 239 943 156Q943 73 939 38Q935 3 916 -16Q898 -35 855 -42Q812 -49 740 -49Q669 -49 628 -42Q587 -36 568 -12Q549 11 549 63L552 704Q552 729 534 756Q531 761 531 765Q531 773 545 773L556 772Q618 762 618 735L616 392Q707 447 773 511Q793 531 798 559Q803 570 811 570Q819 570 832 556Q844 543 854 526Q863 509 863 500Q863 492 859 489Q750 403 616 332L614 68Q614 47 620 35Q627 23 652 18Q676 14 734 14Q792 14 822 19Q853 24 862 30Q871 36 878 52Q893 83 910 192Q918 239 929 239ZM350 141Q269 103 204 80Q140 58 128 58Q115 58 100 71Q86 84 77 98Q68 113 68 120Q68 126 84 126Q101 127 140 136Q212 152 274 172Q335 193 351 198L352 420L202 408Q186 406 170 406Q133 406 117 457Q116 459 116 463Q116 467 122 467Q137 464 160 464L186 465L352 476V679Q352 704 342 720Q331 735 331 741Q331 747 340 747Q350 747 368 742Q417 730 417 709L416 -61Q416 -88 396 -86Q369 -86 350 -66Q343 -57 343 -48Q343 -39 346 -20Q350 -1 350 32Z"
  ],
  "中": [
    502,
    357,
    "M454 -73Q460 -31 460 -4L461 254L243 245L246 215V212Q246 193 227 193Q215 193 196 202Q177 211 177 232V240Q179 256 179 270Q179 283 177 297L159 515Q157 547 146 566Q134 584 134 591Q134 598 148 598Q162 598 215 577L463 592L464 764Q464 785 456 800Q449 814 449 821Q449 828 456 828Q464 828 481 825Q530 816 530 788L529 596L799 612Q806 613 812 613H821Q856 613 866 586Q870 576 870 570Q870 565 866 558Q862 552 861 545L833 329Q861 297 861 286Q861 275 851 273Q841 271 827 270L527 257L525 -89Q525 -114 505 -114Q483 -114 468 -101Q454 -88 454 -73ZM795 552 529 537 527 315 771 326ZM463 533 220 519 239 302 462 312Z"
  ],
  "發": [
    509,
    357,
    "M487 234Q511 230 517 230L738 241L752 242Q779 242 792 220Q797 212 797 210Q797 208 784 184Q747 119 682 54Q750 14 888 -39Q902 -45 902 -50Q902 -51 894 -60Q871 -88 853 -88Q850 -88 817 -74Q729 -39 642 19Q558 -49 467 -76Q435 -86 425 -86Q415 -86 415 -79Q415 -69 452 -51Q529 -13 603 48Q585 60 547 94Q509 129 509 140Q509 150 522 158Q534 167 540 167Q547 167 553 160Q594 115 640 82Q695 139 719 191L553 182L533 181Q523 181 508 188Q492 194 483 225Q482 227 482 230Q482 234 487 234ZM381 197 391 198Q401 198 418 186Q435 174 435 164Q435 153 432 147Q428 141 426 123Q416 35 392 -32Q374 -82 337 -82Q320 -82 310 -75Q300 -68 282 -56Q265 -44 242 -28Q186 14 186 32Q186 39 196 39Q205 39 238 20Q272 2 328 -14H331Q335 -14 337 -9Q362 60 370 146L261 140Q246 139 240 136Q233 133 226 133Q218 133 204 140Q189 148 189 161Q189 165 190 170Q191 174 192 179L215 291Q219 307 219 319V335Q219 339 218 343V350Q218 358 228 358Q238 358 281 331L367 336L382 425L317 421Q309 420 302 420H290Q264 420 251 437Q176 380 83 338Q70 332 60 332Q50 332 50 340Q50 350 70 363Q192 441 274 527Q219 583 172 617Q159 627 159 637Q159 647 170 658Q181 669 188 669Q196 669 234 640Q273 612 313 572Q361 629 403 705L269 693Q253 691 238 691Q222 691 210 702Q198 714 192 727Q187 740 187 743Q187 751 195 751Q199 751 206 748Q214 746 232 746L433 761H442Q459 761 473 750Q487 739 487 726Q487 723 472 696Q456 669 428 630Q360 531 288 468H291L395 475H403Q414 475 431 464Q448 454 448 445Q448 436 445 431Q442 426 440 420L422 336Q446 311 446 302Q446 294 438 292Q431 290 419 289L270 281L252 190ZM632 628Q650 608 693 571Q785 645 803 678Q811 693 814 702Q816 712 822 712Q827 712 838 704Q870 682 870 664Q870 638 736 537Q834 465 952 414Q968 407 968 400Q968 397 960 386Q939 357 921 357Q916 357 840 399Q843 390 843 376V321Q843 282 816 273Q789 264 759 264Q729 264 712 267Q672 274 672 317V320L674 431L584 425Q584 374 577 342Q570 311 551 290Q532 268 510 255Q489 242 472 236Q456 231 454 231Q446 231 446 238Q446 244 459 254Q497 283 512 314Q528 346 528 401L527 429Q525 460 519 472Q513 483 513 488Q513 493 525 493Q537 493 586 473L679 479H691Q700 479 717 471Q734 463 734 448L730 431L728 337Q728 326 731 322Q734 317 744 316L758 315Q776 315 786 318Q796 321 802 336Q808 352 812 378Q817 403 822 410Q677 496 574 607Q533 651 513 680Q493 709 493 715Q493 721 505 732Q517 742 524 742Q531 742 540 735Q548 728 595 667Q698 754 702 792Q703 802 712 802Q721 802 733 794Q763 774 763 758Q763 743 726 710Q648 641 632 628Z"
  ]
};
  function lettering() {
    const red = "#cf3021",
      blue = "#133d62",
      green = "#007654";
    for (let i = 0; i < 64; i++) {
      p.save();
      p.translate((i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 64);
      p.fillStyle = "#fff";
      p.fillRect(-64, -64, 128, 128);
      function label(s, c, y, size) {
        p.fillStyle = c;
        if (i < 34) {
          const [cx, cy, path] = marks[s];
          const shape = new Path2D(path);
          p.save();
          p.translate(0,y);
          p.scale(size/1000, -size/1000);
          p.translate(-cx,-cy);
          p.lineJoin = "round";
          p.lineWidth = s === "萬" || s === "發" ? 24 : 40;
          p.strokeStyle = c;
          p.stroke(shape);
          p.fill(shape);
          p.restore();
          return;
        }
        p.font = "bold " + size + "px brush,serif";
        p.textAlign = "center";
        p.textBaseline = "middle";
        p.fillText(s, 0, y, 116);
      }
      if (i < 34) {
        p.translate(0, -1.5);
        p.scale(0.93, 0.91);
      }
      if (i < 9) {
        label(han[i], blue, -30, 61);
        label("萬", red, 29, 66);
      } else if (i === 18) {
        // 幺鸡
        const plume = (c, path) => {
          p.fillStyle = c;
          p.fill(new Path2D(path));
        };
        plume(blue, "M-23 2 Q-40 15 -53 51 Q-25 39 -6 17 L4 26 Q23 19 29 -3 Z");
        plume(green, "M-39 15 Q-17 -19 7 -15 Q16 -16 10 -30 Q1 -46 21 -49 Q38 -50 37 -32 L48 -27 L35 -25 Q26 -26 30 -9 Q39 14 8 23 L-9 15 Z");
        plume(red, "M12 -42 Q-3 -57 12 -54 L19 -50 Q25 -61 30 -51 L32 -44 Z M-6 21 L1 21 L-5 39 L12 43 L-16 44 Z M12 21 L19 18 L22 34 L34 37 L16 38 Z");
        plume("#fff","M-29 10 Q-9 -17 19 -6 Q7 17 -29 10 M13 -35 Q23 -48 32 -35 Q23 -25 13 -35 M-38 37 L-20 16 L-13 18 Z");
        plume(blue,"M-18 6 Q-9 -5 11 -4 Q1 7 -18 6 M19 -35 Q23 -43 27 -35 Q23 -28 19 -35");
      } else if (i < 27 || (i >= 34 && i < 40)) {
        const dice = i >= 34,
          n = dice ? i - 33 : (i % 9) + 1;
        [
          "",
          "4",
          "08",
          "048",
          "0268",
          "02468",
          "023568",
          "0124678",
          "01235678",
          "012345678",
        ][n]
          .split("")
          .forEach((q, j) => {
            p.save();
            p.translate(
              ((q % 3) - 1) * (n > 6 ? 35 : 27),
              (Math.floor(q / 3) - 1) * (n > 5 ? 35 : 28),
            );
            let r = n === 1 ? 46 : n <= 5 ? 22 : 15;
            if (!dice && n === 2) { p.translate(q == 0 ? 27 : -27, 0); r = 28; }
            if (!dice && n === 3) { p.translate(0, (j-1)*8); r = 18; }
            if (i >= 18 && !dice) r *= n > 5 ? 1 : .94;
            p.fillStyle = dice
              ? n === 4 || n === 1
                ? red
                : blue
              : [green, blue, red][(n > 5 ? Math.floor(q / 3) : j) % 3];
            if (!dice) {
              if (n === 4 || n === 8) p.fillStyle = blue;
              if (n === 5) p.fillStyle = q == 4 ? red : green;
              if (n === 2) p.fillStyle = green;
              if (n === 6) p.fillStyle = q < 3 ? green : red;
            }
            if (i < 18 || dice) {
              if (!dice) p.scale(1, 0.76);
              p.beginPath();
              p.arc(0, 0, r, 0, PI * 2);
              p.fill();
              if (!dice) {
                p.strokeStyle = "#fff0c7";
                p.lineWidth = r * 0.16;
                p.beginPath();
                p.arc(0, 0, r * 0.6, 0, PI * 2);
                p.stroke();
                p.beginPath();
                p.arc(0, 0, r * 0.21, 0, PI * 2);
                p.fillStyle = "#fff0ca";
                p.fill();
                if (n === 1) {
                  p.save();

                  p.fillStyle = red;
                  p.beginPath();
                  p.arc(0, 0, 12, 0, PI * 2);
                  p.fill();
                  p.strokeStyle = "#ffecc3";
                  p.lineWidth = 1.3;
                  for (let k = 0; k < 16; k++) {
                    p.rotate(PI / 8);
                    p.beginPath();
                    p.ellipse(0, 32, 3.1, 6, 0.28, 0, PI * 2);
                    p.stroke();
                  }
                  p.restore();
                }
              }
            } else {
              p.scale(r/16, r/16);
              p.beginPath();
              p.roundRect(-8,-15,16,30,4);
              p.fill();
              for (let k = -1; k <= 1; k++) {
                p.beginPath();
                p.roundRect(-10, k*13-3, 20, 6, 2.7);
                p.fill();
              }
              p.fillStyle = "#fff";
              for (const y of [-10,3]) {
                p.beginPath();
                p.roundRect(-5,y,4.6,7,1.6);
                p.fill();
              }
            }
            p.restore();
          });
      } else if (i === 33) {
        p.lineWidth = 9;
        p.strokeStyle = blue;
        p.beginPath();
        p.roundRect(-41,-47,82,94,6);
        p.stroke();
        p.lineWidth = 3;
        p.strokeRect(-31,-39,62,78);
      } else if (i < 33)
        label(tn(i), i === 31 ? red : i === 32 ? green : blue, 2, 110);
      else if (i >= 40 && i < 44) {
        p.fillStyle = "#37241d";
        p.fillRect(-64, -64, 128, 128);
        label("中国麻将"[i - 40], "#ffe5a8", 2, 111);
      } else if (i >= 44 && i < 48) {
        label("东南西北"[i - 44], red, 0, 97);
      } else if (i === 48) {
        p.fillStyle = "#9a2c16";
        p.fillRect(-64, -64, 128, 128);
        label("结算", "#ffe5a8", 0, 60);
      }
      p.restore();
    }
    p.save();
    p.resetTransform();p.textAlign="center";p.textBaseline="middle";
    ["風 雅","西 關 茶 樓","国 标 麻 将 公开赛","裁 判 席","01   02   03","清 心","廟 口 茶 館","維 港 雀 館","蓉 城 茶 院"].forEach((text,i)=>{
      const y=1320+i%6*114; p.save();if(i>=6){p.translate(1350,0);p.scale(.675,1)}
      p.fillStyle=["#dec99f","#461e12","#97261d","#153d4e","#101e27","#e4c995","#7e2616","#105340","#402615"][i];p.fillRect(0,y,1024,114);
      p.fillStyle=i===0||i===5?"#292821":"#ffe5a5";
      p.font="bold 83px serif";p.save();p.translate(512,y+57);p.scale(Math.min(2.25,847/p.measureText(text).width),1);
      p.fillText(text,0,0);p.restore();p.restore();
    });
    // 挂轴的水墨山峦，明暗靠多层干笔叠加。
    p.translate(1100,1320);
    p.fillStyle="#e2d1ad";p.fillRect(0,0,240,694);
    p.fillStyle="#b5412b";p.beginPath();p.arc(156,145,32,0,PI*2);p.fill();
    for(let j=0;j<5;j++){
      const brush=p.createLinearGradient(0,198+77*j,0,360+j*77);
      brush.addColorStop(0,"rgba(27,51,52,"+(.42+.14*j)+")");
      brush.addColorStop(1,"rgba(59,83,71,0)");
      p.fillStyle=brush;
      for(let x=0;x<240;x++){
        const y=236+j*81+49*S(x*.021+j*4)+13*S(x*.075+j)+3*S(x*1.28);
        p.fillRect(x,y,1,690-y);
      }
    }
    p.fillStyle="#3e3225";p.font="25px serif";
    [..."山水清音"].forEach((v,i)=>p.fillText(v,35,43+i*32));
    p.fillStyle="#ad3824";p.fillRect(26,149,17,22);
    p.restore();
    // 独立保存刻深。低分辨率和运动时仍沿用烘焙的槽内遮光。
    const pixels = p.getImageData(0, 0, 2048, 2048);
    const rgba = pixels.data, stride = 2048;
    const mask = new Float32Array(stride * 1280);
    for (let i = 0; i < mask.length; ++i) {
      const o = i * 4;
      mask[i] = clip((245 - Math.min(rgba[o], rgba[o+1], rgba[o+2])) / 212);
    }
    for (let y = 3; y < 1277; ++y) {
      const end = y < 1024 ? 2045 : 509;
      for (let x = 3; x < end; ++x) {
        const i = y * stride + x, o = 4*i, d = mask[i];
        const top = mask[i-2*stride-1], bottom = mask[i+2*stride+1];
        const sides = mask[i-2]+mask[i+2];
        const h = (4*d + top + bottom + sides) / 8;
        rgba[o+3] = 255*h;
        const lip = mask[i+3*stride+2], lower = mask[i-3*stride-2];
        const shadow = d*(.59*(1-top)+.145*(2-sides)) +
          (1-d)*(.39*lip+.105*sides);
        const bevel = .12*d*(1-bottom)+.22*(1-d)*lower;
        for (let k=0; k<3; ++k)
          rgba[o+k] = rgba[o+k]*(1-shadow)+bevel*(k===2?197:240);
      }
    }
    upload(pixels);
    dirty = true;
  }
  document.fonts.load("60px brush", "云雀牌局").catch(()=>{}).then(() => {
    lettering();
    cutTitle();
    if ($("#plaque")) $("#plaque").last = null;
  });
  function flush() {
    for (const g of [
      ...groups.filter(item=>item.fullRoom),
      frond,
      paper,
      splint,
      kettle,
      spout,
      bowl,
      bone,
      polished, carved,
      cup, vase, bun, palaceEave, palaceCrown,
      lid,
      leaf,
      orb,
      turned,
      rod,
      hoop,
      smallOrb,
      smallRing,
      block, rail, lip,
      plane,
    ])
      if (g.num) {
        if (g===frond || g===plane || g===splint) gl.disable(gl.CULL_FACE);
        else {
          gl.enable(gl.CULL_FACE);
          // 回转体纬线顺序与陶器坯体、倒角网格的绕序相反。
          gl.cullFace(g===orb || g===smallOrb || g===hoop || g===smallRing || g===rod || g===turned || g===leaf ? gl.FRONT : gl.BACK);
        }
        if (g.blend) gl.enable(gl.BLEND);
        else gl.disable(gl.BLEND);
        gl.depthMask(!g.blend);
        gl.bindVertexArray(g.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          g.data.subarray(0, g.num * 16),
          gl.DYNAMIC_DRAW,
        );
        gl.drawArraysInstanced(gl.TRIANGLES, 0, g.count, g.num);
        tris += (g.count / 3) * g.num;
        g.num = 0;
      }
    gl.depthMask(true);
  }
  let view;
  function camera(x, y, z, Y, X, width, height, dist, dx = 0, dy = 0) {
    let b = axes(Y, -X),
      eye = [x + b[6] * dist, y + b[7] * dist, z + b[8] * dist];
    gl.uniform3fv(loc("eye"), eye);
    gl.uniformMatrix3fv(loc("axes"), false, b);
    gl.uniform4f(loc("proj"), (dist * 2) / width, (dist * 2) / height, dx, dy);
    view = { b, eye, width, height, dist, dx, dy };
  }

  const gold = 0xe9b768,
    oak = 0x663823,
    ink = 0x301c16,
    jade = 0x287363,
    red = 0xab3821;
  function lamps(game, narrow) {
    const short = clip((790 - innerHeight) / 125);
    const pos = game
      ? [
          narrow ? 10.15 : 12,
          narrow ? 8.8 : 9,
          narrow ? -15 : -13.25,
          narrow ? 1.65 : 1.7,
        ]
      : narrow
        ? [2.94, 4.03 - 1.92 * short, -4, 0.62 - 0.17 * short]
        : [7.9, 5.15, -4, 1];
    if(game && region===2)pos.splice(0,3,10,10.35,-17.4);
    if(game && region===4)pos.splice(0,3,11,8.1,-14.55);
    gl.uniform3f(loc("lamp"), pos[0], pos[1], pos[2]);
    gl.uniform3fv(loc("sourceColor"),game ? [
      [1,.81,.57],[1,.49,.18],[.77,.91,1.13],[1,.39,.12],[.74,1,.96],[1,.86,.54]
    ][region] : [1,.53,.18]);
    return pos;
  }
  // 相机绕桌时移除靠镜头一面的墙，保留对面的窗格。
  function wallMask() {
    const [x, , z] = view.eye;
    return (x > 28 ? 1 : x < -28 ? 2 : 0) | (z > 27 ? 4 : z < -27 ? 8 : 0);
  }
  function venue(narrow){
    const japanese=M.san, match=M.chi, mask=wallMask(), floor=japanese?-6:-9;
    const [lx,ly,lz]=lamps(true,narrow);
    const beam=(...args)=>box(...args,oak,1);
    const plaque=(id,x,y,z,w,h)=>{
      box(x,y,z,w+.42,h+.42,.36,ink,1);
      box(x,y,z+.2,w+.18,h+.18,.08,gold,3);
      box(x,y,z+.26,w,h,.06,0x21433b,1);
      for(let j=-1;j<=1;j++)box(x+j*w*.22,y,z+.31,h*.33,h*.33,.06,gold,3,0,0,.785);
    };
    const chair=(x,z,y)=>{
      shade(x,z,6,5,y+.03,.84);
      for(const a of [-1,1])for(const b of [-1,1]){
        const h=b===1?5.8:2.6;
        box(x+a*1.54,y+h/2,z+b*1.38,.23,h,.25,match?0x697882:oak,match?3:1)
      }
      put(bone,x,y+2.62,z,3.65,.51,3.36,match?0x305071:oak,match?9.75:1);
      if(match){
        put(bone,x,y+4.74,z+1.56,3.72,2.48,.54,0x142942,9.625,0,.12);
        put(bone,x,y+4.76,z+1.31,3.42,2.29,.47,0x376082,9.625,0,.12);
        for(const d of [-1,1]){
          put(bone,x+d*1.74,y+3.72,z+.11,.39,.29,2.48,0x19293a,3);
          box(x+d*1.74,y+3.12,z-.72,.13,1.26,.23,0x6e848d,3);
          box(x+d*1.54,y+.15,z,.42,.22,3.29,0x172438,3);
        }
      }
      else{
        for(let k=-2;k<=2;k++)beam(x+k*.51,y+4.34,z+1.42,.17,3,.15);
        beam(x,y+5.85,z+1.42,3.94,.41,.44);
        box(x,y+5.87,z+1.655,3.42,.062,.018,gold,3);
      }
    };
    box(0,floor-.2,0,75,.4,76,match?0x625145:japanese?0xbba36a:0x306666,match||japanese?9.75:9.5);
    if(japanese){
      for(let i=-4;i<=4;i++){
        box(i*8,floor+.012,0,.28,.02,73,0x313f30);
        for(let k=-2;k<=2;k++)box(i*8+4,floor+.012,k*16+i%2*8,8,.02,.08,ink);
      }
      for(const s of [-1,1])for(const d of [-1,1]){
        const x=s*14,z=d*7;
        shade(x,z,9,9,floor+.05);
        put(bone,x,floor+.6,z,6.4,1.1,6.4,0x344454,9.75);
        box(x,floor+.67,z,6.45,.05,6.45,0xaa895a,3);
      }
    }
    shade(0,0,32,30,floor+.06,.94);
    for(const s of [-1,1]){
      if(!(mask&(s>0?1:2))){
        box(s*30,6,0,.4,32,62,match?0x4a2921:0xd7b684,match?8.25:4);
        for(let k=-6;k<=6;k++)beam(s*29.56,6,k*5,.6,32,.52);
        for(let k=-2;k<=5;k++)beam(s*29.51,k*3,0,.48,.19,62)
      }
      if(!(mask&(s>0?4:8))&&!(region===1&&s<0&&arcadeMesh)){
        box(0,6,s*29,61,32,.42,match?0x253d56:japanese?0xe3c88f:0xf2af69,match?8.25:4);
        for(let i=-5;i<=5;i++){
          const x=i*5.6;
          box(x,6,s*28.55,.52,32,.55,match?0x111f32:ink,1);
          if(!match)for(let j=1;j<5;j++)beam(x+j*1.12,6,s*28.62,.087,32,.14);
        }
        for(let k=-4;k<=10;k++)box(0,k*(japanese?2:1.55),s*28.39,60,k%4?.12:.35,.23,match?0x405165:oak,1);
      }
      if(!match){
        const x=s*lx;
        put(rod,x,ly+6,lz,.077,12,.077,ink);
        put(japanese?orb:paper,x,ly,lz,japanese?2.82:1.72,japanese?4.25:1.66,japanese?2.82:1.72,japanese?0xefd8a4:0xff5219,4);
        for(let u of [-1,1]){
          put(rod,x,ly+u*1.87,lz,1.52,.31,1.52,ink,1);
          put(rod,x,ly+u*1.76,lz,1.56,.059,1.56,gold,3)
        }
        for(let i=-2;i<=2;i++)beam(x+i*.068,ly-2.5,lz,.05,1.15,.05);
      }
    }
    if(mask&8)return;
    if(japanese){
      box(0,4,-27,11,20,1,0x8b5d3b,8.25);
      for(let a of [-1,1])beam(a*5.48,4,-25.8,.76,20,2.84);
      beam(0,-2.85,-25,11,1,5);
      box(0,5,-26.2,3.86,12,.18,0x374b3e,2);
      box(0,5,-26,3.32,10.48,.12,0xe9d4a6,2);
      put(rod,0,7,-25.88,1.1,.12,1.1,0xa1291a,1,0,1.571,0);
      for(let a of [-1,1])put(rod,0,5+a*6,-26, .27,4.32,.27,ink,1,0,0,1.571);
      shade(-3,-24,3.6,3.2,-2.34,.86);
      put(vase,-3,-2.34,-24,1.03,2.18,1.03,0x729f88,7.75);
      for(let i=0;i<3;i++){
        let x=-3,y=.17;
        for(let k=0;k<5;k++){
          const a=[.81,-.17,-1.12][i]+.29*S(k*1.98+i*23),h=[.81,.83,.69][i],d=.088-k*.013;
          put(rod,x-S(a)*h/2,y+C(a)*h/2,-24,d,h+.04,d,0x54351d,1,0,0,a);
          x-=S(a)*h;y+=C(a)*h;
          if(k<1)continue;
          const b=a+(k%2?-.85:.87), l=.42+.24*S(i*64+k);
          put(rod,x-S(b)*l/2,y+C(b)*l/2,-24,.043,l,.043,0x69482d,1,0,0,b);
          const bx=x-S(b)*l,by=y+C(b)*l;
          put(frond,x,y,-24,.77,.41,.68,0x4a6a3d,6.7,k*2.7+i,.43,.54);
          for(let j=0;j<5;j++){
            const t=j*1.257+i+.43*k;
            put(smallOrb,bx+.093*S(t),by+.093*C(t),-23.96,.149,.189,.089,i===1?0xf8ded3:0xb42b32,0,0,.39,-t);
          }
          put(smallOrb,bx,by,-23.91,.098,.098,.071,0xd68a32);
        }
      }
      for(let s of [-1,1]){
        for(let i=0;i<6;i++){
          const x=s*(7+i*3.58),z=-27+i*.34;
          put(rod,x,5,z,.27,22,.27,0x4d5836,1,0,0,.13*S(i));
          for(let j=0;j<12;j++){
            const y=j*1.28-2;
            put(leaf,x+S(j+i)*1.12-.13*S(i)*(y-5),y,z+.1,2.6,.34,.19,0x55613e,0,0,0,C(j*17+i)*.76)
          }
        }
        for(let x of [10,18])for(let h of [-.25,.4])beam(s*x,h-4,-18,6.7,.5,6.7);
      }
    }else if(match){
      box(0,6,-24.8,58,34,.21,0x9fb7ba,4)
      for(let side of [-1,1]){
        for(let k=0;k<9;k++)box(side*(10+k*1.88),4,-19,.22,26,.4,0x5c261b,1)
        for(let k=-2;k<9;k++)box(side*18,2*k,-19,16,.15,.35,0x58261a,1)
        chair(side*16,-13,floor)
        chair(side*21,-10,floor)
      }
    }else{
      plaque(1,0,7.2,-27,15,3.9);
      for(let i=-3;i<=3;i++){
        const x=i*7;if(arcadeMesh&&Math.abs(i)<2)continue;
        for(let d of [-1,1])for(let a of [-1,1])box(x+d*1.2,3+a*1.2,-27,.18,3.49,.29,oak,1,0,0,-d*a*.785);
      }
      for(let s of [-1,1]){
        for(let j=0;j<2;j++){
          let x=s*(10+j*8.5);
          chair(x,-22,floor);chair(x,-8,floor);
          shade(x,-15,9,10,floor+.05);
          put(turned,x,-5.1,-15,1.16,7.8,1.16,oak,1);
          put(turned,x,-8.79,-15,4.22,.41,4.22,oak,1);
          put(turned,x,-1.46,-15,5.62,.27,5.62,ink,1);
          put(turned,x,-1,-15,7.7,.7,7.7,oak,1);
          shade(x,-15,4.6,4.6,-.637,.76);
          put(hoop,x,-.91,-15,7.79,.91,7.79,gold,3);
          for(let i=0;i<3;i++){
            put(turned,x,-.29+i*.73,-15,3.35,.73,3.35,0xc38442,7.25);
            put(hoop,x,.09+i*.73,-15,3.49,1,3.49,0x89552a,1)
          }
          put(turned,x,1.54,-15,3.08,.04,3.08,0xf7e6b9,7.625);
          for(let i=0;i<5;i++){
            const X=x+C(i*1.257),Z=-15+S(i*1.257);
            shade(X,Z,1.4,1.33,1.568,.8);
            put(bun,X,1.56,Z,1.04,.93+.057*C(i*23),1.04,0xf9eedb,7.625,i*3.3);
          }
          for(let i=0;i<4;i++){
            let a=i*1.57+.6;
            shade(x+C(a)*2.7,-15+S(a)*2.7,1.88,1.88,-.632,.74);
            put(cup,x+C(a)*2.7,-.09,-15+S(a)*2.7,1.42,1.3,1.42,0xd9e2cf,6.75);
            put(turned,x+C(a)*2.7,.261,-15+S(a)*2.7,1.29,.017,1.29,0x82411b,6.875);
            put(hoop,x+C(a)*2.7,.23,-15+S(a)*2.7,1.43,.81,1.43,0x285077,3)
          }
        }
      }
      for(let i=-2;i<=2;i++){
        if(arcadeMesh)continue;put(orb,i*3,5,-22,1.27,1.46,1.27,0xff7744,4);
        beam(i*3,8,-22,.06,5,.06)
      }
    }
  }

  function teahouse(t,narrow){
    const tw=game===3,hk=game===4,sc=game===5;
    const mask=wallMask(),[lx,ly,lz]=lamps(true,narrow),timber=sc?0xb48542:0x673524;
    const beam=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,timber,1);
    const cane=(x,y,z,h,d=.26)=>{
      put(rod,x,y,z,d,h,d,timber,1);
      if(sc&&d>.2)for(let k=-1;k<2;k++)put(rod,x,y+k*h*.32,z,d*1.16,.085,d*1.16,0x80552c,1);
    };
    const lantern=(x,y,z,u)=>{
      put(rod,x,y+4,z,.08,8,.08,ink);
      put(paper,x,y,z,u,u,u,0xff4f12,4);
      for(const s of [-1,1]){
        put(rod,x,y+s*u*1.06,z,.94*u,.2*u,.94*u,ink,1);
        put(rod,x,y+s*u,z,u,.045*u,u,gold,3);
      }
      for(let i=-2;i<=2;i++)box(x+i*.074,y-u*1.48,z,.06,.79*u,.05,0xc33c17,1,0,0,i*.04)
    };
    box(0,-8.26,0,70,.5,70,sc?0x716655:hk?0x326458:0x7e5742,sc?6.5:9.5);
    shade(0,0,35,35,-7.98,.92);
    for(let s of [-1,1]){
      if(!(mask&(s===1?1:2))){
        box(30*s,6,0,.42,32,61,hk?0x266457:0x633d28,6.5);
        for(let k=-5;k<=5;k++){
          beam(29*s,6,k*5.5,.8,30,.95);
          for(let r=0;r<4;r++)beam(29*s,1+r*2.7,k*5.5,.9,.17,5.5);
        }
      }
      if(!(mask&(s===1?4:8))){
        box(0,5,s*33,68,33,.5,sc?0xc7c59e:0x13273e,sc?4:0);
        if(!sc)for(let j=-11;j<=11;j++){
          const h=10+9*S(j*43+4),x=j*2.76;
          box(x,h*.5-6,s*32,2.66,h+4,1,j%2?0x253747:0x1d2f38);
          for(let k=0;k<h;k+=1.32)for(let a=0;a<3;a++)
            if(C(j*354+k*56+a*9)>.36)box(x-.8+a*.8,k-5,s*31.43,.36,.48,.09,a?0xeac484:0x93b7bd,4);
        }
        for(let r=0;r<19;r++)for(let j=-10;j<=10;j++){
          const x=(j+(!hk&&r%2?.5:0))*3;
          if(r>=7&&r<15&&Math.abs(x)<(hk?18:13))continue;
          box(x,r*1.33-7.32,s*27.8,2.94,1.27,.56,hk?(j%2?0x27664d:0x397861):tw?(j%3?0xa2442c:0x853620):0x51574f,hk?3:6.5);
        }
        for(let a=-3;a<=3;a++)beam(a*6,5,s*26.8,.45,26,.8);
        for(let y of [1.38,12.32])beam(0,y,s*26.4,61,.61,.88);
        if(hk)for(let j=0;j<13;j++)box(0,12-j*.62,s*26,36,.16,.93,oak,1,0,.41);
      }
    }
    if(!(mask&8)){
      for(let s of [-1,1]){
        if(!hk){
          for(let j=0;j<3;j++){
            const x=s*(15+j*3.4),z=-22+j*9;
            put(rod,x,3,z,1.45,22,1.45,tw?0x8c3322:oak,1);
            for(let y of [-7,10,11])box(x,y,z,2.14,.82,2.14,0x463b31,6.5);
            beam(x,12,z,1.3,1.3,13);
          }
          for(let j=0;j<6;j++){
            const x=s*(11+j*.51)+(sc?s*2:0);
            put(rod,x,6,-25,.46,17,.53,oak,1,0,0,s*(.7-j*.15));
            if(tw)beam(x,9,-24.3,.046,6+j*.86,.06);
          }
          for(let j=0;j<92;j++){
            const x=s*(11+7*S(j*183)),y=11+3*C(j*4)+2*S(j*17)+(sc?S(j*2):0);
            put(frond,x,y,-23+C(j)*2,1.88,.82,2.71,[0x35462c,0x466336,0x939749][j%3],6.7,j,.3,S(j)*.84);
          }
          lantern(s*lx,ly,lz,1.56);
          for(let j=0;j<3;j++)lantern(s*(5+4*j),8.4+S(j),-24,tw?1:.65)
        }else{
          for(let k=0;k<2;k++){
            const x=s*(11+k*9);
            beam(x,9.72,-15,.055,8,.055);
            box(x,8.4,-15,7.3,.64,.82,ink,3);
            put(rod,x,8.1,-14.55,.36,6.92,.36,0xefe6b4,4,0,0,1.57);
          }
          const x=s*15;
          put(rod,x,10,-8,.2,8,.2,ink,3);
          put(orb,x,6.2,-8,1.6,.86,1.6,0x98a794,3);
          for(let j=0;j<3;j++){
            const a=j*2.094+t*1.21;
            box(x+C(a)*2.4,6.3,-8-S(a)*2.4,4.5,.18,1.36,0xadc2aa,3,a,.22);
          }
        }
      }
      const y=hk?7.2:8.13,z=hk?-17:-19;
      box(0,y,z,14,3.89,.54,oak,1);
      box(0,y,z+.31,13.58,3.51,.17,gold,3);
      box(0,y,z+.42,13.34,3.24,.09,0x20453d,1);
      for(let j=-2;j<=2;j++)box(j*2.3,y,z+.51,1.04,1.04,.1,gold,3,0,0,.785);
    }
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=s*(16.2+j*1.8+(hk?.65:0)),z=-11+j*12,y=-1-(j===1?.8:0);
      if((s<0&&j===2)||(s>0&&j===1))continue;
      shade(x,z,12,12,-7.96,.9);
      for(let a of [-1,1])for(let b of [-1,1])cane(x+a*2.7,(y-8.15)/2,z+b*2.5,8+y-.15,.51);
      if(sc)for(let k=-10;k<=10;k++){
        put(rod,x+k*.36,y,z,.39,7,.39,timber,6.6,0,1.57);
        put(rod,x+k*.36,y,z+S(2*k)*2.37,.418,.089,.418,0x936c31,1,0,1.57);
      }
      else box(x,y,z,8,.48,7,hk?0xe4daaf:oak,hk?3:1);
      beam(x,y-.45,z+3.4,7.9,.72,.29);
      for(let k of [-1,1]){
        const cz=z+k*5.7;
        shade(x,cz,6,6,-7.98);
        for(let a of [-1,1]){
          cane(x+a*1.8,-3.9,cz+k*1.65,8.2);
          cane(x+a*1.8,-6,cz-k*1.65,4);
        }
        if(hk){
          put(bone,x,-4,cz,4.13,.63,3.96,0xa04830,9.625);
          put(bone,x,-1.65,cz+k*1.65,4.18,3.81,.55,0x802f20,9.625,0,k*.066);
          for(let j=-2;j<=2;j++)put(bone,x+j*.78,-1.65,cz+k*1.65,.82,3.59,.68,0x9b462b,9.625,0,k*.066);
        }else if(tw){
          for(let j=0;j<3;j++)put(bone,x,-.19-j*1.02,cz+k*1.65,4,.57,.39,timber,1);
          put(bone,x,-4,cz,4,.43,3.72,timber,1);
        }else{
          for(let a=-4;a<=4;a++)cane(x+a*.4,-2,cz+k*1.65,4,.19);
          put(rod,x,.12,cz+k*1.65,.41,4.14,.41,timber,6.6,0,0,1.57);
          put(bone,x,-4,cz,4,.36,3.72,timber,9.75);
          for(let a of [-1,1])put(rod,x+a*1.8,-6,cz,.19,3.44,.19,timber,6.6,0,1.57);
        }
      }
      for(let a of [-1,1]){
        if(j===1&&a===1)continue;
        const X=x+2.13*a;
        shade(X,z+1.4,3.3,3,y+.27);
        put(turned,X,y+.325,z+1.4,2.31,.17,2.31,0xf6e6bf,6.75);
        shade(X,z+1.4,1.6,1.5,y+.417,.65);
        if(hk&&a===s){
          put(orb,X,y+.96,z+1.4,2.19,1.16,2.17,0xd78a31,7.5);

        }else{
          put(cup,X,y+1.185,z+1.4,1.71,1.81,1.71,0xffedcf,6.75);
          put(hoop,X,y+1.58,z+1.4,1.69,1,1.69,0x285575,3);
          put(turned,X,y+1.676,z+1.4,1.53,.02,1.53,hk?0xb96822:0x794324,6.875);
          if(hk)put(hoop,X+.83*a,y+1.11,z+1.4,1.02,2.36,.91,0xffedcf,6.75,0,1.57);
          if(tw)for(let k=0;k<2;k++)put(hoop,X-.1,y+.25,z+1.4,2.61+k*.02,.36,2.51+k*.04,0x6e361d,1);
          if(sc)put(lid,X,y+1.87,z+1.4,1.6,.91,1.6,0xfdecd6,6.75);
        }
      }
      if(sc&&j===0){
        put(bowl,x,y+.25,z-1,3.65,2.66,3.65,0xa26532,3);
        put(turned,x,y+1.87,z-1,3.27,.08,3.27,0x9c5420,6.875);
        for(let a=0;a<6;a++){
          const p=(t*.36+a*.167)%1;
          put(plane,x+S(a*2+p*3)*.81,y+2+p*3,z-1,2+p,1,2+p*3,0xc3bca5,8,0,1.57)
        }
      }else if(tw&&j!==1){
        shade(x,z-1,3.9,3.7,y+.25,.89);
        put(hoop,x-1.32,y+1.57,z-1,1.64,4.62,1.91,0x693220,1,0,1.57);
        put(orb,x,y+1.38,z-1,2.9,2.26,2.9,0x77402e,1);
        put(lid,x,y+2.5,z-1,1.88,1.3,1.88,0x633627,3);
        put(spout,x+1,y+1.2,z-1,2,2.42,2,0x754331,3,0,0,-.89);
      }
    }
  }
  const cityMeshes=new Map()
  const palaceEave=ceramic([[0,-.04],[.98,-.04],[1,0],[.94,.027],[.83,.09],[.71,.196],[.56,.41],[.4,.73],[.29,1],[0,1]])
  const palaceCrown=ceramic([[0,-.04],[1,0],[.81,.088],[.62,.22],[.45,.38],[.28,.59],[.12,.83],[.04,1],[0,1]])
  function roomModel(t, game, narrow) {
    if(game&&region!==2){
      const key=[1,0,2,3,4,5][region]
      if(!cityMeshes.has(key))cityMeshes.set(key,cityCraft[key].map(([color,v,f])=>{
        const a=[]
        for(let i=0;i<f.length;i+=3){
          const p=new THREE.Vector3().fromArray(v,f[i]*3),q=new THREE.Vector3().fromArray(v,f[i+1]*3),r=new THREE.Vector3().fromArray(v,f[i+2]*3)
          if(key===0&&p.z<-173)continue
          const n=q.clone().sub(p).cross(r.clone().sub(p)).normalize()
          for(const vertex of [p,q,r]){
            if(key===0){
              const left=vertex.x<0
              vertex.x+=left?-91:91
              vertex.y+=left?-4:22
            }
            a.push(vertex.x,vertex.y,vertex.z,n.x,n.y,n.z)}
        }
        const batch=mesh(a);batch.fullRoom=true;return [color,batch]
      }))
      for(const [color,g] of cityMeshes.get(key))put(g,0,key===0?-11:-10,key===0?-3:-9,key===0?.12:.14,key===0?.12:.14,key===0?.12:.077,color,color===0xffbf56?4:color===0xe8b35e?3:1)
    }
    if(game){
      const mask=wallMask();
      for(let s of [-1,1]){
       if(!(mask&(s>0?4:8))&&!(region===1&&s<0&&arcadeMesh)){
         box(0,6,s*33,67,42,.32,finishes[region],5.75);
         for(let j=-6;j<=6;j++)box(j*5,6,s*32.5,.36,40,.45,finishes[region],1);
         for(let h of [-6,9,15])box(0,h,s*32,66,.44,.44,finishes[region],1);
       }
       if(!(mask&(s>0?1:2))){
         box(s*33,6,0,.32,42,67,[0xb9a782,0x52352a,0x1d3650,0x893821,0x1a564d,0x64625a][region],8.5);
         const post=[0x51321c,0x7f3619,0x203753,0x942e18,0x274d44,0x624022][region];
         for(let j=-4;j<5;j++)box(s*32.47,6,j*7.3,.74,35,.67,post,region===2||region===4?3:1);
         for(const y of [-5,-4.4,9.8,10.55])box(s*32.23,y,0,.47,.43,66,post,region===2||region===4?3:1);
       }
      }
      if(region===1&&arcadeMesh&&!(mask&8)){
        put(arcadeMesh,0,7.4,-25,.052,.032,.025,0xffffff,9.875)
        for(let x of [-26,-18,-10,10,18,26])box(x,4,-24,.36,28,.53,0x503222,1)
        for(let y of [-2,10])box(0,y,-24,58,.37,.5,0x392718,1)
      }
      building=true;
      if(!(mask&8)){
        const z=-23.5
        if(region===1){
          for(let x of [16.2,20.75]){
            box(x,1,-20.5,.27,5,.38,oak,1)
            box(x,3.15,-21.6,.29,.24,3.5,oak,1)
          }
          for(let j=-8;j<=8;j++){
            if(arcadeMesh&&Math.abs(j)<4)continue;
            let x=j*3.1
            box(x,4.45,z,3,3.25,.23,[0x368e82,0xad452a,0x356493,0xbb903c][(j+8)%4],4)
            box(x,4.45,z+.19,1.89,1.89,.16,gold,3,0,0,.785)
            box(x,4.45,z+.31,1.55,1.55,.14,0xffda89,4,0,0,.785)
            box(x+1.53,2,z,.17,9,.3,oak,1)
          }
          for(let y of (arcadeMesh?[6.14]:[2.78,6.14]))box(0,y,z+.1,53,.24,.31,ink,1)
        }
        if(region===2){
          const Z=-22
          for(let j=0;j<3;j++){
            const R=6.8-j*1.22,Y=3.98+j*1.79
            put(j===2?palaceCrown:palaceEave,0,Y,Z,R,j===2?2.38:1.54,R,0x1d4667,6.75)
            put(rod,0,Y-.19,Z,R*1.78,.36,R*1.78,0x174c47,1)
            put(rod,0,Y-(j?.69:1.61),Z,R*1.47,j?.87:2.64,R*1.47,0x862f1c,1)
            for(let k=-10;k<=10;k++){
              let a=k*.145
              box(.84*R*S(a),Y-.19,Z+.84*R*C(a),.13,.39,.39,0xb38447,3,a)
              if(!j&&k%2===0)put(rod,5.2*S(a),2.37,Z+5.2*C(a),.32,2.72,.32,0x982118,1)
            }
          }
          put(orb,0,10.12,Z,.52,.83,.52,0xd3a148,3)
          for(let j=0;j<3;j++)put(rod,0,.86-j*.38,Z,15+j,.38,15+j,0xd5caba,6.5)
          for(let side of [-1,1]){
            put(rod,side*9.1,3,-15,1.07,22,1.07,0x792012,1)
            for(let y of [0,8.75,9.11])put(rod,side*9.1,y,-15,1.14,.106,1.14,0xc39a59,3)
            put(paper,side*7.66,7.47,-14.9,1.21,1.96,1.21,0xff9944,4)
            for(let y of [6.46,8.49])put(rod,side*7.66,y,-14.9,.8,.16,.8,0x633022,1)
            put(rod,side*7.66,9.41,-14.9,.068,1.76,.068,0x623321,1)
          }
          for(let j=-3;j<=3;j++)box(j*7,-8.98,0,.04,.02,56,0x33251d,1)
        }
        if(region===5)for(let j=-15;j<16;j++){
          let x=j*1.1
          put(rod,x,5,z,.33,20,.33,0x788739,1)
          for(let k=0;k<4;k++){
            put(rod,x,3*k,z,.37,.12,.37,0xb3b858,1)
            put(orb,x+.46*S(j+k),3*k+.32,z+.3,.22,1.8,.13,0x497040,1,0,0,S(j+k))
          }
        }
        if(region===4)for(let j=0;j<3;j++)for(let a of [-1,1])
          box(6,1+j*3,z,.12,5,.13,0x80f8ed,4,0,0,a*.92)
        if(region===0||region===3)for(let k=0;k<3;k++){
          const w=region===0?5-k:12-k
          for(let i=-w;i<=w;i++){
            let x=i*.86,y=1+2.35*k+1.42*(i/w)**4
            box(x,y,z,.89,.42,3,0x334048,1,.0,.27)
            put(rod,x,y-.18,z+1.44,.32,1,.32,0x627173,3,0,1.57)
          }
          box(0,k*2.35-.16,z,w*1.34,2.25,1,0x8e2a1b,1)
          for(let j=-2;j<=2;j++)box(j*w*.24,k*2.35-.16,z+.55,w*.16,1.5,.13,0xffca73,4)
        }
      }
      if(region>=3)teahouse(t,narrow);else venue(narrow);
      building=false;
      return
    }
    const mask = game ? wallMask() : 0;
    const quick = moving || program === glide;
    if (mask & 8) lamps(game, narrow);
    const z = game ? -23 : -7,
      span = game ? 16 : narrow ? 5.7 : 12,
      top = game ? 19 : 8.6;

    if (!(mask & 8)) {
      // 拖动时只绘三扇窗，用木板封住两端到侧墙的空隙。
      if (moving && game)
        for (const side of [-1, 1])
          box(side * 30.75, 0, z, 10.5, 38, 0.63, oak, 1);
      // 水榭三面开窗，格心留空。
      for (let i = quick ? -1 : -3; i <= (quick ? 1 : 3); i++) {
        let x = span * i;
        box(x, -9.75, z, span, 18.5, 0.63, oak, 1);
        for (let h of [-0.91, -0.39, top, top + 0.85]) {
          box(x, h, z, span, 0.43, 1.12, oak, 1);
          box(x, h + 0.18, z + 0.56, span, 0.045, 0.04, gold, 3);
        }
        for (let s of [-1, 1]) {
          let X = x + s * span * 0.5;
          if (s > 0 || i === (quick ? -1 : -3))
            put(rod, X, top * 0.5 - 9, z, 0.68, top + 20, 0.68, oak, 1);
          if (s > 0 || i === (quick ? -1 : -3))
            for (let y of [-0.32, 0.05, top - 0.36, top - 0.83])
              put(rod, X, y, z, 0.81, 0.14, 0.81, gold, 3);
          let W = span * 0.139;
          box(X - (s * W) / 2, top / 2, z - 0.18, W, top, 0.06, 0xc7af8b, 4);
          for (let k = 1; k <= 3; k++)
            box(X - (s * W * k) / 3, top / 2, z, 0.105, top, 0.18, ink, 1);
          for (let y = 0.5; y < top; y += quick ? 2.12 : 1.06)
            box(X - (s * W) / 2, y, z, W, 0.08, 0.21, ink, 1);
          box(
            X - s * (narrow && !game ? 0.62 : 1.16),
            top - (narrow && !game ? 0.62 : 1.04),
            z + 0.18,
            narrow && !game ? 1.76 : 3,
            0.24,
            0.32,
            oak,
            1,
            0,
            0,
            s * 0.78,
          );
        }
        if (!quick)
          for (let k = -4; k <= 4; k++)
            box(x + k * span * 0.079, top - 0.65, z, 0.097, 1.25, 0.12, ink, 1);
        box(x, top - 1.28, z, span, 0.18, 0.24, oak, 1);
      }
      if (game) {
        const cx = narrow ? -6 : -7,
          cz = z + 1.83;
        box(cx, -10.8, cz, 3.25, 15.92, 2.67, ink, 1);
        box(cx, -2.83, cz, 4.34, 0.24, 3.53, oak, 1);
        put(quick ? orb : cup, cx, -1.68, cz, 4.08, 2.39, 3.21, 0x236257, 3);
        put(hoop, cx, -1.05, cz, 4.19, 1.17, 3.31, 0xc9904f, 3);
        put(rod, cx, -1.04, cz, 3.82, 0.07, 2.92, 0x362617, 1);
      }
      // 竹节随主竿逐段转向，枝叶从节上生出。
      for (let j = 0; j < (quick ? 4 : 8); j++) {
        let x = (game ? (narrow ? -6 : -7) : narrow ? -4.4 : -9.4) + (j - 3.5) * 0.33,
          y = -1.7,
          Z = z + 1.8 + C(j * 4) * 0.65;
        for (let i = 0; i < 5 + (j % 4); i++) {
          const a = (j - 3.5) * 0.071 + 0.12 * S(i * 0.57 + j * 4),
            len = 1.36 - 0.055 * i,
            r = (0.205 - 0.013 * i) * (0.92 + 0.17 * C(j));
          put(
            rod,
            x + (S(a) * len) / 2,
            y + (C(a) * len) / 2,
            Z,
            r,
            len + 0.04,
            r,
            0x516f39,
            6.6,
            0,
            0,
            -a,
          );
          x += S(a) * len;
          y += C(a) * len;
          if (!quick) {
            put(rod, x, y, Z, r * 1.16, 0.085, r * 1.16, 0x324c26, 0, 0, 0, -a);
            put(
              rod,
              x,
              y + 0.025,
              Z,
              r * 1.19,
              0.034,
              r * 1.19,
              0xc5b87a,
              0,
              0,
              0,
              -a,
            );
          }
          if (i < 1 || (quick && i % 2)) continue;
          const s = S(j * 14 + i * 7) > 0 ? 1 : -1,
            rise = 0.32 + 0.25 * C(i * 32 + j);
          put(
            rod,
            x + s * 0.54 * C(rise),
            y + 0.54 * S(rise),
            Z,
            0.053,
            1.1,
            0.053,
            0x587435,
            0,
            0,
            0,
            s * (rise - PI / 2),
          );
          for (let k = 0; k < (quick ? 2 : 8); k++) {
            let f = 0.3 + 0.1 * k,
              l = 0.78 + 0.33 * C(j * 38 + i * 13 + k * 5) + 0.2 * f;
            put(
              frond,
              x + s * f * C(rise),
              y + f * S(rise),
              Z,
              l,
              l,
              l,
              [0x387543, 0x749645, 0x1c5438, 0x346430][(i + k + j) % 4],
              6.7,
              (s < 0 ? PI : 0) + S(k * 13 + i * 9 + j) * 1.21,
              0.67 * C(i * j + k * 5) + 0.42,
              rise + 0.56 * S(k * 4 + j),
            );
          }
        }
      }
      const [lx, ly, lz, u] = lamps(game, narrow);
      for (let s of [-1, 1]) {
        let x = s * lx + (game && !economy ? lampSwing : 0),
          y = ly + S(t * 1.3 + s) * 0.05;
        put(
          rod,
          x,
          (y + top) * 0.5,
          lz,
          0.083 * u,
          top - y,
          0.083 * u,
          0x572111,
        );
        if (!quick) {
          // 纵向篾骨顺着灯罩的截面弯折。
          for (let k = 0; k < 12; k++) {
            put(splint, x, y, lz, u, 1.09 * u, u, 0xc46e2d, 3, (k * PI) / 6);
          }
          for (let d of [-1, 1])
            put(
              rod,
              x + d * 0.23 * u,
              y + 1.53 * u,
              lz,
              0.04 * u,
              0.84 * u,
              0.04 * u,
              0x9e4022,
              0,
              0,
              0,
              d * 0.58,
            );
        }
        put(
          quick ? orb : paper,
          x,
          y,
          lz,
          quick ? 1.94 * u : u,
          quick ? 2.23 * u : 1.09 * u,
          quick ? 1.94 * u : u,
          0xff7328,
          4,
        );
        for (let d of [-1, 1]) {
          put(
            rod,
            x,
            y + d * 1.105 * u,
            lz,
            1.14 * u,
            0.21 * u,
            1.14 * u,
            ink,
            1,
          );
          for (let h of [1.04, 1.18])
            put(
              quick ? rod : hoop,
              x,
              y + d * h * u,
              lz,
              1.19 * u,
              (quick ? 0.039 : 0.54) * u,
              1.19 * u,
              gold,
              3,
            );
          put(
            orb,
            x,
            y + d * 1.25 * u,
            lz,
            0.39 * u,
            0.18 * u,
            0.39 * u,
            red,
            3,
          );
          put(
            orb,
            x,
            y + d * 1.39 * u,
            lz,
            0.24 * u,
            0.26 * u,
            0.24 * u,
            gold,
            3,
          );
        }
        for (let j = 0; j < (quick ? 4 : 23); j++) {
          const a = j * 2.4,
            len = 0.86 + 0.13 * S(j * 8 + t * 0.5);
          put(
            rod,
            x + 0.12 * u * C(a),
            y - (1.46 + len * 0.5) * u,
            lz + 0.12 * u * S(a),
            0.055 * u,
            len * u,
            0.055 * u,
            [0xeb5125, 0xab1911, 0xf58032, 0xad2815][j % 4],
            0,
            0,
            -0.15 * S(a),
            0.15 * C(a) + 0.06 * S(t),
          );
        }
        put(
          plane,
          x,
          y,
          lz + 0.86 * u,
          3.6 * u,
          1,
          3.6 * u,
          0xffad4e,
          8,
          0,
          PI / 2,
        );
      }
      for (let i = 0; i < (quick ? 0 : economy ? 165 : 235); i++) {
        let x = S(i * 63) * 19,
          y = 16 - ((i * 14.31 + t * 14) % 23);
        put(
          plane,
          x,
          y,
          z - 2 - (i % 12),
          0.034,
          1,
          0.84,
          0xe6fcfc,
          9,
          0,
          PI / 2,
          0.132,
        );
      }
    }
    for (let side of [-1, 1]) {
      if (mask & (side > 0 ? 1 : 2)) continue;
      let x = side * (game ? 36 : 19);
      if (game) {
        // 隔扇沿侧墙进深排列，格心退入边梃，压线与门槛向室内凸出。
        const beam = (d,y,z,w,h,l,c=oak,m=1) =>
          box(x-side*d,y,z,w,h,l,c,m);
        beam(.56,-18.14,4.5,2.24,1.23,55);
        beam(.88,-17.53,4.5,1.7,.16,55,0xad7042);
        beam(.48,15.5,4.5,1.48,7,55);
        for(let j=0;j<8;j++){
          const z=-23+(j+.5)*6.875, wood=(j+(side+1)/2)%3===0?0x814527:0x69361e;
          beam(0,0,z,.36,38,6.87,ink);
          beam(.26,3,z,.11,18,6.1,side<0?0xdec89f:0xb8b39f,4);
          beam(.38,-12,z,.42,11.2,6.13,wood);
          for(const sign of [-1,1]){
            beam(.75,-2.7,z+sign*3.14,1.05,29.6,.55,wood);
            beam(.85,-2.7,z+sign*2.81,.68,29,.13,0xa5693c);
            beam(.72,-12,z+sign*2.47,.46,8.77,.24,wood);
          }
          for(const y of [-16.95,-7.12,-5.79,11.5]){
            beam(.74,y,z,.94,1,5.76,wood);
            if(!quick)beam(1.24,y+.36,z,.11,.085,5.67,0x97613f);
          }
          for(let k=-2;k<=2;k++)
            beam(.56,2.85,z+k*.92,.21,16.42,.15,wood);
          for(const y of [-4.6,-3.81,.47,1.28,5.56,6.37,10.4])
            beam(.56,y,z,.25,.14,5.62,wood);
          if(!(j%2)){
            beam(1,-2.7,z-3.43,1.54,30,.34);
            if(!quick)for(const sign of [-1,1]){
              beam(1.32,-6.46,z+3.44+sign*.62,.15,1.13,.62,0x96703b,3);
              put(orb,x-side*1.53,-6.45,z+3.44+sign*.62,.46,.42,.42,gold,3);
            }
          }
        }
        continue;
      }
      box(x, 0, 4, 0.45, 38, 56, 0x704028, 1);
      for (let j = game ? -22 : -12; j < (game ? 33 : 20); j += 5) {
        box(x - side * 0.45, 0, j, 0.74, 38, 0.84, oak, 1);
        box(x - side * 0.32, 6, j + 2.4, 0.13, 9, 3.98, 0x977450, 4);
        for (let k = 0; k < 5; k++)
          box(x - side * 0.54, 6, j + 0.7 + 0.86 * k, 0.15, 9, 0.105, ink, 1);
        if (!game) box(x * 0.5, top + 1, j, 19, 0.72, 0.52, oak, 1);
      }
    }
    if (game) {
      // 窗外石拱桥，沿弧长铺栏杆，桥身下留船孔。
      for (let j = -18; j <= 18; j++) {
        let x = j * 0.86,
          y = (narrow ? -2.52 : -.94) - 0.018 * x * x,
          a = -0.036 * x;
        box(x, y, -37, 0.91, 0.63, 3.5, 0x70796e, 6.5, 0, 0, a);
        for (let side of [-1, 1]) {
          box(
            x,
            y + 0.84,
            -37 + side * 1.61,
            0.94,
            0.1,
            0.106,
            0x353e37,
            0,
            0,
            0,
            a,
          );
          if (!(j % 2))
            box(x, y + 0.47, -37 + side * 1.61, 0.14, 1.16, 0.15, 0x414b41);
        }
        if (Math.abs(j) > 9)
          box(x, y - 2.36, -37, 0.89, 4.33, 3.4, 0x53635b, 6.5);
        else
          box(
            x,
            y - 0.37 - x * x * 0.016,
            -37,
            0.93,
            0.63 + x * x * 0.036,
            3.39,
            0x53635b,
            6.5,
            0,
            0,
            a * 3,
          );
      }
      for (let s of [-1, 1]) {
        // 桌后两角的高足茶几
        const x = s * (narrow ? 9.4 : 12),
          z = -14.8,
          glaze = 0xc1e4d8;
        box(x, 0.18, z, 6.6, 0.49, 4.42, oak, 1);
        box(x, -0.15, z, 6.13, 0.22, 4.1, ink, 1);
        for (let j of [-1, 1])
          for (let k of [-1, 1]) {
            box(x + j * 2.84, -9.47, z + k * 1.77, 0.46, 18.62, 0.46, oak, 1);
            if (!quick)
              box(x + j * 2.84, -0.74, z + k * 1.77, 0.54, 0.12, 0.54, gold, 3);
          }
        if (quick) {
          put(orb, x - s * 1.19, 1.29, z - 0.34, 2.24, 1.72, 2.24, glaze, 3);
          put(orb, x + s * 1.49, 1.39, z - 0.59, 1.92, 1.79, 1.92, glaze, 3);
          for (let k of [-1, 1])
            put(rod, x + k * 0.82, 0.92, z + 1.12, 1.17, 0.87, 1.17, glaze, 3);
          continue;
        }
        box(x, 0.5, z, 6.17, 0.16, 3.97, ink, 1);
        for (let d of [-1, 1]) {
          box(x, 0.62, z + d * 1.91, 6.18, 0.18, 0.14, oak, 1);
          box(x + d * 3, 0.62, z, 0.15, 0.18, 3.78, oak, 1);
        }
        for (let k = -8; k <= 8; k++)
          box(x + k * 0.34, 0.59, z, 0.315, 0.04, 3.65, 0x996138, 1);
        const X = x - s * 1.19,
          Z = z - 0.34;
        shade(X, Z, 3.3, 3, 0.616, 0.93);
        put(kettle, X, 0.62, Z, 1.18, 1.18, 1.18, glaze, 3);
        put(lid, X, 2.17, Z, 1.31, 0.63, 1.31, glaze, 3);
        put(hoop, X, 2.07, Z, 1.31, 0.68, 1.31, gold, 3);
        put(hoop, X + s * 1.08, 1.51, Z, 1.23, 4.5, 1.24, glaze, 3, 0, PI / 2);
        put(
          spout,
          X - s * 0.82,
          1.23,
          Z,
          1.33,
          1.47,
          1.33,
          glaze,
          3,
          0,
          0,
          s * 0.81,
        );
        put(
          rod,
          X - s * 1.72,
          2.09,
          Z,
          0.23,
          0.022,
          0.23,
          ink,
          0,
          0,
          0,
          s * 0.81,
        );
        let bx = x + s * 1.49,
          bz = z - 0.59;
        shade(bx, bz, 2.7, 2.5, 0.62, 0.95);
        put(orb, bx, 0.73, bz, 2.15, 0.21, 2.15, glaze, 3);
        put(cup, bx, 1.47, bz, 1.92, 1.49, 1.92, glaze, 3);
        put(hoop, bx, 1.86, bz, 2, 0.57, 2, gold, 3);
        put(lid, bx, 2, bz, 1.77, 0.78, 1.77, glaze, 3);
        for (let k of [-1, 1]) {
          let cx = x + k * 0.82,
            cz = z + 1.12;
          shade(cx, cz, 1.57, 1.37, 0.62, 0.88);
          put(bowl, cx, 0.62, cz, 1.21, 1.04, 1.21, 0xe0f3e9, 3);
          put(hoop, cx, 1.26, cz, 1.24, 0.36, 1.24, gold, 3);
          put(hoop, cx, 1.166, cz, 1.096, 0.32, 1.096, 0xe69e38, 3);
          put(rod, cx, 1.155, cz, 1.056, 0.012, 1.056, 0xb55c12, 3);
        }
      }
    }
    if (game && !(mask & 4)) {
      // 转到对面也有完整的后墙与透光木格。
      box(0, 0, 32, 72, 38, 0.52, oak, 1);
      for (let j = -3; j <= 3; j++) {
        box(j * 5, 5, 31.6, 4.43, 10, 0.12, 0x987956, 4);
        for (let k = -2; k <= 2; k++)
          box(j * 5 + k * 0.87, 5, 31.48, 0.12, 10, 0.15, ink, 1);
      }
      for (let i = 0; i <= 10; i++) box(0, i, 31.37, 36, 0.1, 0.23, ink, 1);
    }
    box(0, -19.05, 4.5, game && (mask & 3) ? 146 : 72, 0.6, 55, 0x46271d, 1);
    box(0, -7.03, -45.5, 195, 0.08, 45, 0xffffff, 6);
    box(0, 0, -68, 240, 124, 0.1, 0xffffff, 5);
  }
  function board() {
    const oak=finishes[game],gold=[0xb69c72,0xdba652,0xc8a05a,0xd48345,0xe3eace,0xa37227][game];
    // 榻榻米矮桌与茶馆高桌共用牌河的有效面积。
    box(0, -0.052, 0, 20.2, 0.1, 20.2, baize[game], 2);
    for(const sign of [-1,1]){
      const brass=gold;if(game!==2&&game!==4)continue;
      for(const j of [-1,1]){
        box(sign*5.22,.018,j*3.24,4.78,.018,.047,brass,3);
        box(sign*2.79,.018,j*2.47,.047,.018,2,brass,3);
        box(sign*2.21,.018,j*2.72,1.15,.018,.044,brass,3);
      }
      put(hoop,0,.018,0,4.1+sign*.13,.16,4.1+sign*.13,brass,3);
    }
    box(0, -0.58, 0, 21.7, 1, 21.7, oak, 1);
    for (let i = 0; i < 4; i++) {
      let a = (i * PI) / 2;
      function rim(r, y, w, h, d, c, m) {
        box(S(a) * r, y, C(a) * r, w, h, d, c, m, a);
      }
      const trim=(along,r,y,w,h,d,tint,m,mesh=block)=>{
        const [x,z]=place(i,along,r);
        put(mesh,x,y,z,w,h,d,tint,m,a);
      };
      if(game===5){
        for(let u of [-1,1]){
          const r=10.37+.19*u;
          trim(0,r,.09,21.5,.32,.35,oak,1,rail);
          put(rod,S(a)*r,.11,C(a)*r,.39,21.42,.39,oak,6.6,a,0,1.571);
          for(let k=-2;k<=2;k++){
            const [x,z]=place(i,k*3.75+.28*S(k*31+u+i),r);
            put(rod,x,.11,z,.412,.095,.412,0x704827,1,a,0,1.571);
          }
        }
      }else trim(0,10.4,.01,21.54,.39,.72,oak,1,rail);
      switch(game){
        case 0:
          rim(10.56,.206,20.64,.012,.025,0x180d09,1);
          for(const s of [-1,1])trim(s*8.42,10.26,.208,1.42,.013,.116,0xae6939,1);
          break;
        case 1:
          for(let k=-1;k<=1;k++)rim(10.41+.215*k,.207,20.43,.011,.046,k?gold:jade,3);
          for(const s of [-1,1])trim(s*9.63,10.41,.223,.52,.068,.49,jade,3,bone);
          break;
        case 2:
          rim(10.42,.209,20,.012,.28,0x18483f,1)
          for(let j of [-1,1])rim(10.42+j*.16,.214,20,.013,.021,gold,3)
          if(i===0)for(let side of [-1,1]){
            const x=side*9.15,z=-9.02
            put(rod,x,.06,z,1.6,.09,1.6,0x43261a,1)
            put(cup,x,.69,z,1.3,1.35,1.3,0xe3e6db,6.75)
            put(rod,x,1.061,z,1.11,.016,1.11,0x954314,3)
            put(hoop,x,1.05,z,1.29,.23,1.29,0x325780,6.75)
          }
          break;
        case 3:
          for(let j=0;j<3;j++)rim(10.82,-.14-j*.17,21.6,.06,.08,0xb44622,1);
          for(const s of [-1,1])for(let j=0;j<4;j++){
            trim(s*(9.53-j*.53),10.4,.223,.36,.035,.314,j%2?0x9a2616:gold,j%2?1:3,bone);
          }
          break;
        case 4:
          rim(10.78,.07,21.6,.29,.12,0xc6d5db,3);
          rim(10.42,.206,20.66,.012,.33,0xe8e3bb,6.75);
          for(let j=-8;j<=8;j++)trim(j*1.21,10.42,.218,.032,.01,.341,0x567160,3);
          break;
      }
      if(game!==5){
        rim(10.18,.205,20.26,.022,.043,gold,3);
        if(game===1||game===3)rim(10.62,.206,21.1,.019,.032,gold,3);
      }
      if(game===2||game===4){
        rim(9.77,.003,19.54,.012,.059,gold,3);
        rim(9.66,.003,19.33,.011,.036,gold,3);
      }
      if (!moving) {
        rim(10.81, -0.24, 21.62, 0.15, 0.14, ink, 1);
        rim(10.72, -1.1, 21.46, 0.16, 0.24, oak, 1);
        rim(10.36, -1.49, 19.7, 0.64, 0.4, oak, 1);
        rim(10.57, -1.71, 19.55, 0.049, 0.05, 0xb47a43, 3);
      }
      rim(10.87, -0.58, 21.74, 0.15, 0.035, 0xad7242, 3);
      box(
        S(a + 0.785) * 13.75,
        M.san?-3.4:-9.65,
        C(a + 0.785) * 13.75,
        1.28,
        M.san?5.7:18.2,
        1.28,
        oak,
        1,
      );
      for (let k = 0; k < (game===1?3:game===3?1:0); k++)
        put(
          hoop,
          S(a + 0.785) * 12.88,
          0.017,
          C(a + 0.785) * 12.88,
          1 + k * 0.24,
          0.12,
          1 + k * 0.24,
          0xb29254,
          3,
        );
    }
  }
  function cover(t, ratio) {
    const narrow = ratio < 1,
      span = narrow ? 6.55 : Math.max(17, ratio * 11.5);
    const tilt = narrow ? 0.21 : 0.176;
    const x = 0,
      u = narrow ? 1.17 : 1.78;
    const sec = window.reel ?? 8;
    function ease(start, len) {
      const k = clip((sec - start) / len);
      return k * k * (3 - 2 * k);
    }
    if(document.body.classList.contains("inspect")){
      const width=Math.max(8.45,ratio*4.87);
      camera(0,1.46,0,orbitState.y,.205+orbitState.x,width,width/ratio,13);
      box(0,-.4,1,29,.77,12,oak,1);
      box(0,-.08,0,13,.17,2.65,0x163d31,2);
      for(const z of [1.36,1.45]) box(0,-.009,z,13,.012,.023,gold,3);
      piece(31,-2.52,1.492,-.28,2.2,1.03,-.024,0,.005);
      piece(18,.04,1.492,.08,2.2,.10,-.024,0,.005);
      piece(32,2.52,1.492,-.42,2.2,-.78,-.024,0,.005);
      roomModel(t,false,narrow);
      return;
    }
    const settle=ease(5.65,2.25), focus=1-settle;
    const w=span*settle+focus*(narrow?5.25:14.45);
    camera(
      -1.0*focus,
      narrow ? -1.95*settle+2.65*focus : 1.17+1.16*focus,
      0, orbitState.y+S(t*.28)*.027-.115*focus,
      tilt+orbitState.x-.068*focus,w,w/ratio,13/orbitState.zoom,
    );

    box(0, -0.46, 4, 29, 0.89, 13, oak, 1);
    box(0, -0.03, 4, 28, 0.08, 11, 0x184139, 2);
    for (let j = 0; j < 2; j++)
      box(0, 0.02, -1.37 + j * 0.11, 28, 0.02, 0.029, gold, 3);
    for (let i = -1; i <= 1; i++) {
      const drop = sec - (i < 0 ? 3.76 : 4.37);
      if (i && drop < -0.88) continue;
      const descent = clip(1 + drop / 0.88);
      const lift = i ? 1 - descent * descent : 1-ease(2.35,1.35);
      const bounce =
        i && drop >= 0
          ? Math.abs(S(drop * 18)) * Math.exp(-drop * 10) * 0.15
          : 0;
      piece(
        trips[region][4][i+1],
        x + i * ((i < 0 ? 1.25 : 1.15) + lift * 0.9) * u,
        (0.663 + lift * (i?.55:.23) + bounce) * u,
        Math.abs(i) * -0.68,
        u,
        -i * (0.46 + lift * 0.9) + (i ? 0 : PI * (1 - ease(2.35, 1.28))),
        -0.085,
        i * (0.028 + lift * 0.32 + bounce * 0.6),
        0.01,
      );
    }
    for(const z of [1.65,1.75])
      box(0,.017,z,28,.009,.025,0xc79951,3);
    if(region===1)for(const side of [-1,1]){
      const x=side*(narrow?3.24:4.35);
      put(rod,x,1.16,-2,1.44,2.32,1.44,oak,1);
      for(let k=0;k<4;k++){
        put(rod,x,2.3+k*.44,-2,1.52,.42,1.52,0xb67832,1);
        put(hoop,x,2.4+k*.44,-2,1.61,.45,1.61,0xc79752,1);
      }
      for(let k=-1;k<=1;k++)put(orb,x+k*.42,4.12,-2,.55,.47,.64,0xf6dca5);
    }
    if(region===2)for(const side of [-1,1]){
      const x=side*(narrow?3.1:4.36);
      box(x,3.4,-2,1.22,6.8,.19,0x1a385b,2);
      for(const a of [-1,1])box(x+a*.56,3.4,-1.88,.044,6.8,.05,gold,3);
      for(let i=0;i<3;i++)box(x,2+i*.38,-1.84,.74,.12,.04,gold,3,0,0,side*.4);
      put(hoop,x,4.26,-1.78,.93,.72,.93,gold,3,0,1.57);
    }
    if(region===3||region===5)for(const a of [-1,1]){
      const X=a*(narrow?3.37:4.79),Y=narrow?2.95:4.12;
      put(paper,X,Y,-3,.72,.72,.72,0xff5533,4);
      box(X,Y+2,-3,.04,3,.04,ink);
      put(rod,X,Y-.82,-3,.6,.18,.6,ink);
    }
    if(region===5)for(const side of [-1,1])for(let k=0;k<3;k++){
      const X=side*(narrow?3.18:4.21)+k*.23;
      put(rod,X,3,-2,.18,7,.18,0x5a7439,1,0,0,.053*k);
      for(let r=0;r<5;r++)put(leaf,X+S(r)*.32,1+r*.76,-1.75,1.04,.21,.12,0x7b983a,0,0,.23,C(r)*.75)
    }
    if(region===4)for(let k=0;k<16;k++)box(0,k*.43,-5,15,.096,.53,oak,1,0,.54);
    roomModel(t, false, narrow);
  }
  function place(i, x, z) {
    let a = (i * PI) / 2;
    return [C(a) * x + S(a) * z, C(a) * z - S(a) * x, a];
  }
  function riverSpot(i, k, n) {
    const side=M.san&&i===2?3:i;
    const lateral=side%2;
    const cols=lateral?(n>16?5:n>9?4:3):Math.min(9,Math.max(6,Math.ceil(n/2)));
    const rows=Math.ceil(n/cols);
    const u=lateral?Math.min(4.65/(cols*1.04),6.04/(1.4*rows)):Math.min(M.san?1.62:1.46,4.18/(1.4*rows));
    const row=Math.floor(k/cols),col=k%cols;
    const sign=side===2||side===3?-1:1;
    if(lateral)return {x:sign*(2.91+(col+.5)*1.04*u),z:(row-(Math.max(3,rows)-1)/2)*1.4*u,a:0,u};
    return {x:(col-(cols-1)/2)*1.04*u,z:sign*(3.49+(row+.5)*1.4*u),a:0,u};
  }
  // 低帧率设备复用同一视角的室内静物颜色缓冲。相机变化即重绘。
  const still = gl.createFramebuffer(),
    colorBuf = gl.createRenderbuffer(),
    depth = gl.createRenderbuffer();
  let saved = "",
    until = 0,
    dimensions = "",
    sceneryTris = 0;
  function backdrop(t, narrow, key, now, setTableCamera) {
    if (moving) {
      // 只缓存世界坐标实例，每个角度仍重新投影并做深度测试。
      if (
        !sceneCache ||
        sceneCache.mode !== game || sceneCache.narrow !== narrow ||
        sceneCache.mask !== wallMask()
      ) {
        roomModel(0, true, narrow);
        sceneCache = {mode:game,
          narrow,
          mask: wallMask(),
          data: groups.map((g) => g.data.slice(0, g.num * 16)),
        };
      } else {
        lamps(true, narrow);
        groups.forEach((g, i) => {
          g.data.set(sceneCache.data[i]);
          g.num = sceneCache.data[i].length / 16;
        });
      }
      flush();
      return;
    }
    if (!economy) {
      roomModel(t, true, narrow);
      flush();
      return;
    }
    let w = canvas.width,
      h = canvas.height;
    // 软件绘制时等连续摸打停下再更新静景，避免出牌时重绘整间茶室。
    if (software && cues.length) until = Math.max(until, now + 8500);
    if (saved !== key || (now > until && !cues.length)) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, still);
      if (dimensions !== w + "," + h) {
        dimensions = w + "," + h;
        for (let [r, type, attachment] of [
          [colorBuf, gl.RGBA8, gl.COLOR_ATTACHMENT0],
          [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
        ]) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, r);
          gl.renderbufferStorage(gl.RENDERBUFFER, type, w, h);
          gl.framebufferRenderbuffer(
            gl.FRAMEBUFFER,
            attachment,
            gl.RENDERBUFFER,
            r,
          );
        }
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      let before = tris;
      roomModel(t, true, narrow);
      flush();
      sceneryTris = tris - before;
      // 固定机位下桌框和绒面不随摸打改变，一并存入静景。
      gl.clear(gl.DEPTH_BUFFER_BIT);
      setTableCamera(0);
      board();
      flush();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      saved = key;
      until = now + (quietView.matches ? Infinity : verySlow ? 8500 : 3600);
    } else lamps(true, narrow);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, still);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  }
  function table(t, ratio, now, recoil) {
    let { y, x, zoom } = orbitState;
    const narrow = ratio < 1;
    const h = canvas.clientHeight, w = h * ratio;
    const usable = h - handHeight(w,h);
    // 拉远桌面镜头并缩小投影宽度，放大远端牌，同时保留两侧桌角。
    const orbitScale = (1+.31*Math.abs(S(2*y)))/zoom;
    const width = Math.max(narrow?24.95:23.3, (narrow ? 17 : 17.3)*w/usable)*orbitScale;
    const center = usable*(narrow ? .58 : .572);
    const pitch = clip((narrow ? .74 : .55)+x,.17,1.54);
    const disc=$(".left");
    disc.style.top=(center-(narrow?.34:.46)*w/width)+"px";
    disc.style.setProperty("--unit",w/width+"px");
    disc.hidden=!!(Math.abs(x)+Math.abs(y)>.19);
    if(!disc.hidden)disc.style.transform="scale("+Math.min(1,(narrow?4.56:h<460?5.3:4.54)*w/width/disc.offsetWidth)+")";
    let flying;
    const setTableCamera = (dy = recoil) => camera(0,0,0,y,pitch,width,width/ratio,53,0,1-2*(center+dy)/h);
    const roomWidth = Math.max(28, (narrow ? 24 : 23.6)*w/usable)*orbitScale;
    camera(0,0,0,y,clip((narrow ? .22 : .145)+x,.17,1.54),roomWidth,roomWidth/ratio,44,0,1-2*(center-(narrow ? 5 : 3.1)*w/roomWidth)/h);
    gl.uniform4f(loc("framing"),1/99,-1/53,.56,.64-7/53);
    if (lightLayer && lightLayer.isConnected) {
      function project(X,Y,Z) {
        const { b, dist, dy } = view;
        const k = w / roomWidth * dist / (dist-b[6]*X-b[7]*Y-b[8]*Z);
        return [w/2+k*(b[0]*X+b[1]*Y+b[2]*Z), h*(1-dy)/2-k*(b[3]*X+b[4]*Y+b[5]*Z),k];
      }
      lanterns = M.chi||game===4?[]:[-1,1].map(s => narrow ? project(s*10.15,8.8,-15) : project(s*12,9,-13.25));
    }
    backdrop(
      t,
      narrow,
      [game,x, y, zoom, width, center, ratio, canvas.width, canvas.height].join(),
      now,
      setTableCamera,
    );
    gl.clear(gl.DEPTH_BUFFER_BIT);
    setTableCamera();
    if (!economy || moving) board();
    if (economy && cues.length) {
      // 软件绘制时等连续摸打结束再恢复精细材质，避免在下一次落牌时重绘。
      const delay = software ? 1650 : 210;
      polishAt = now + delay;
      clearTimeout(polishTimer);
      polishTimer = setTimeout(() => (dirty = true), delay + 20);
    }
    if (moving || (economy && now < polishAt)) {
      flush();
      program = simple;
      gl.useProgram(program);
      gl.uniform1i(loc("reed"), 5);
      finishLight();
      gl.uniform1f(loc("time"), t);
      lamps(true, narrow);
      setTableCamera();
    }
    put(rod, 0, 0.11, 0, 2.83, 0.22, 2.83, ink, 1);
    put(hoop, 0, 0.23, 0, 2.74, 0.62, 2.74, gold, 3);
    for (let i = 0; i < M.n; i++) {
      let [X, Z, a] = place(M.san && i===2?3:i, 0, M.san ? .63 : 1);
      put(
        bone,
        X,
        0.242,
        Z,
        0.62,
        0.62,
        0.059,
        i === M.turn ? 0xffcb71 : 0xa4b2a1,
        54 + wind(i),
        a,
        -PI / 2,
      );
    }
    let deal = cues.find((f) => f.word === "发牌"),
      mix = cues.find((f) => f.word === "洗牌"),
      fetch = cues.find((f) => f.word === "摸牌"),
      cast = cues.find((f) => f.word === "打牌");
    if (!mix || mix.u >= 0.84)
      for (let i = 0; i < 4; i++) {
        const hand = M.h[i],
          river = M.river[i];
        const left = Math.floor(
          ((M.mode === "deal" && !deal ? (trips[game][3]) : M.w.length) + 3 - i) / 4,
        );
        // 在各家局部坐标中旋转整圈，右端向桌心偏移。
        const angle = 0, stacks = Math.ceil(left / 2);
        const scale = Math.min(.49, 13.77 / stacks - .022);
        for (let k = 0; k < left; k++) {
          const along = (Math.floor(k / 2) - (stacks - 1) / 2) * (scale + .022);
          const [x, z, a] = place(i, along*C(angle)+8.17*S(angle), 8.17*C(angle)-along*S(angle));
          piece(
            -1,
            x,
            scale * (0.34 + (k % 2) * 0.677),
            z,
            scale,
            a + angle,
            PI / 2,
            0,
            k % 2 ? null : 0,
          );
        }
        // 两侧副露靠近镜头，右家从本人左端排。为下一张摸牌预留空位，避免每次摸打改变副露大小。
        if(i>=M.n) continue;
        const side=M.san && i===2?3:i;
        const sets = M.open[i];
        const step = .856, edge = 8.02;
        if (i && (!M.mode.startsWith("deal") || deal)) {
          hand.forEach((_, k) => {
            const pos = !sets.length ? (k - (game===3?7.5:6)) * step
              : i === 1 ? edge - (hand.length - k - .5) * step
              : (k + .5) * step - edge;
            let [x, z, a] = place(side, pos, 9.18);
            let b = quietView.matches
              ? 1
              : deal
                ? clip((deal.ms - 194 * Math.floor(k / 4) - 29 * i) / 242)
                : fetch && fetch.seat === i && k === hand.length - 1
                  ? 1 - (1-clip(fetch.ms / 248))**2
                  : 1;
            if (b > 0) {
              let offset = deal ? ((k % 4) - 1.5) * 0.99 : 0;
              piece(
                -1,
                x * b + C(a) * offset * (1 - b),
                0.38 + S(PI * b),
                z * b - S(a) * offset * (1 - b),
                .83,
                a,
                1.42 + (1 - b) * .19,
              );
            }
          });
        }
        river.forEach((t, k) => {
          let { x, z, a, u } = riverSpot(i, k, river.length);
          let recent = M.latest && M.last?.[0] === i && k === river.length - 1;
          if(recent && (!cast || cast.ms>=282)){
            piece(t,x,.385*u,z,u,a,-PI/2);
            for(const sign of [-1,1]){
              box(x+sign*C(a)*.46*u,.71*u,z-sign*S(a)*.46*u,.082*u,.06,1.33*u,0xff7e13,3,a);
              box(x+sign*S(a)*.63*u,.71*u,z+sign*C(a)*.63*u,.97*u,.06,.08*u,0xff7e13,3,a);
            }
            for(let j=0;j<3;j++){
              const w=(.14+.16*j)*u;
              box(x,1.19*u+.12*j*u,z,w,.13*u,.13*u,0xff6c23,3,a);
            }
            return;
          }
          if (recent && cast && cast.seat === i && !quietView.matches) {
            flying = () => {
            const b = clip(cast.ms / 282), r = 1-b;
            const slot = M.origin?.k ?? 6;
            const lane = !i && orbitState.large && w < 700 ? slot % 7 - 3 : slot - 6;
            const [X,Z] = place(side, lane * .94 + (M.origin?.dx || 0)*15/w,
              9.25 + clip((M.origin?.dy || 0)*13/h,-3,0));
            // 匀速前抛，落点后短滑，两次回弹的高度与滞空时间均递减。
            const dt = Math.max(0,cast.ms-282);
            const q = dt < 72 ? dt/72 : clip((dt-72)/34);
            const hop = 4*q*(1-q)*(dt<72 ? .19 : .041);
            const height = r*(1.28+10.2*b)+hop;
            const drift = .028*Math.exp(-dt/29);
            const rx = x+(X-x)*(r+b*drift), rz = z+(Z-z)*(r+b*drift);
            const spin = S(b*PI);
            if (dt && dt < 128) {
              const pulse = dt < 72 ? dt/72 : (dt-72)/56;
              put(hoop,x,.06,z,(1.3+2*pulse)*u,.6*(1-pulse),(1.3+2*pulse)*u,gold,3);
              for(let j of [-1,1]) {
                const [sx,sz] = place(i,j*.46*u,.74*u);
                box(x+sx,.044,z+sz,.036*(1-pulse),.032,(1-pulse)*1.25,gold,3,a);
              }
            }
            if (spin>.1) for(let j of [-1,1]){
              const [sx,sz] = place(i,j*.48*u,.45);
              box(rx+sx,.32+height,rz+sz,.034*spin,.04,1.62*spin,0xffe9ac,3,a);
            }
            shade(rx,rz,1.52*u+.33*height,1.9*u+.39*height,.031,.72/(1+height*4),a);
            piece(t,rx,.338*u+height,rz,u+r*.18,a+.18*spin,
              -PI/2*(1-r*r)+hop*.41,spin*.19-hop*.23);
              if (cast.ms >= 282) box(x,.014,z,1.12*u,.022,1.47*u,gold,3,a);
            };
            return;
          } else piece(t, x, 0.338 * u, z, u, a, -PI / 2);
          if (recent && (!cast || cast.ms >= 282)) box(x, 0.014, z, 1.12 * u, 0.022, 1.47 * u, gold, 3, a);
        });
        if (!sets.length) continue;
        const sum = sets.flat().length;
        const reserved = i ? (14 - 3 * sets.length) * step + .18 : 0;
        const span = sum * 1.045 + (sets.length - 1) * .32;
        const u = Math.min(1, (2 * edge - reserved) / span);
        let cursor = i === 1 ? -edge : edge - span * u;
        sets.forEach((set) => {
          for (const [idx,t] of set.entries()) {
            const [x, z, a] = place(side, cursor + .5225 * u, 9.32);
            cursor += 1.045 * u;
            let cue = cues.find((f) => f.group === set);
            if (cue && cue.u < 0.73) continue;
            const f = cue && !quietView.matches ? clip((1 - cue.u) / 0.27) : 0;
            const mid = (idx - (set.length - 1) / 2) * 1.65;
            piece(
              set.closed ? -1 : t,
              x * (1 - f) + mid * f,
              0.316 * u + (1.96 - .316*u) * f + 0.58 * S(f * PI),
              z * (1 - f) + f,
              u + (1.55 - u) * f,
              a * (1 - f),
              (set.closed ? PI / 2 : -PI / 2) * (1 - f) - 0.52 * f,
            );
          }
          cursor += .32 * u;
        });
      }
    return () => {
      setTableCamera();
      flying?.();
      for (const f of cues)
      if (f.u < 1)
        worldCue(f, {
          piece,
          box,
          put,
          orb,
          rod,
          hoop,
          shade,
          plane,
          bone,
          red,
          gold,
          ink,
          oak,
          jade,
        });
    };
  }

  let hits = [],
    economy = false,
    verySlow = false,
    slow = 0,
    last = 0,
    lastDraw = 0,
    frames = 0;
  function rack(now, w, h, result, extra = 0) {
    const oak=finishes[game],rowSize=game===3?9:7;
    let tiles = result ? result.faces : M.h[0],
      n = tiles.length;
    const big = !result && orbitState.large && w < 700 && innerHeight > w;
    const single = !result && !big && w < innerHeight;
    let pitch = result
      ? 0.21 + result.pitch
      : clip(0.54 + orbitState.x * 0.12, 0.47, 0.59);
    let yaw = result ? result.yaw : Math.sin(orbitState.y) * 0.184;
    if (big) {
      pitch = 0.55 + 0.075 * orbitState.x;
      yaw *= 0.49;
    }
    let span = result
      ? Math.max(5, n * 1.12)
      : big
        ? Math.max(game===3?10.4:8.52, w/Math.min(.526*w,canvas.clientHeight*.31)*3.92)*(canvas.clientHeight>w*1.65?1.23:1.41)
        : Math.max(16.1, w/Math.min(.18*w,canvas.clientHeight*.264)*2.33) * (innerWidth<950 ? 1.52 : 1.71);
    // Keep the rack square to the player even when the table orbits.
    if (single) {
      pitch = .29;
      yaw = 0;
      span = Math.max(game===3 ? 19.2 : 15.85, n*1.037 + 1.25);
    }
    let zoom = result ? result.zoom : clip(orbitState.zoom, 0.91, 1.021);
    let dist = single ? 42 : (result ? 39 : big ? 12 : 21) / zoom;
    camera(
      0,
      big ? 1.47 : 0.69,
      0,
      yaw,
      pitch,
      span,
      (span * (h + extra)) / w,
      dist,
      0,
      -extra / (h + extra),
    );
    if (!result) {
      box(0, -0.25, 0, 60, 0.49, 5.2, oak, 1);
      box(0, -0.01, 0, 60, 0.034, 2.86, baize[game], 2);
      const length=Math.min(big?rowSize:17,n)*1.04+1;
      box(0,-.036,.15,length,.082,1.86,oak,1);
      if(game===5)put(rod,0,.04,1.02,.18,length,.18,oak,1,0,0,1.571);
      else put(lip,0,.041,1.02,length,.108,.15,oak,game===2||game===4?3:1);
      if(game===2)for(let j=1;j<n;j++){
        const x=(j-n*.5)*1.037;
        if(Math.abs(x)<length*.48)box(x,.099,1.02,.025,.009,.155,0xc8d2de,3);
      }
      if(game===4)box(0,.075,1.116,length,.029,.056,0xeaddb3,6.75);
      if(game===5)for(let j=-1;j<=1;j++)put(rod,length*j*.331,.04,1.02,.19,.068,.19,0x6d4d29,1,0,0,1.571);
      if(game===1||game===3)for(let s of [-1,1])put(bone,s*(length/2-.18),.11,.3,.28,.23,1.6,game===1?jade:gold,3);
      if(game===1||game===3)box(0,.097,1.03,length-.12,.006,.018,gold,3);
      if(game!==5)box(0,.018,1.28,length,.028,.035,game===0?ink:gold,game===0?1:3);
      if (big && n > rowSize) {
        box(0, 0.6, -1.46, 11, 1.19, 1.53, oak, 1);
        box(0, 1.21, -1.46, 11, 0.04, 1.46, baize[game], 2);
      }
      hits = [];
    }
    let deal = cues.find((f) => f.word === "发牌"),
      draw = cues.find((f) => f.word === "摸牌" && f.seat === 0);
    if (!result && M.mode === "deal" && !deal) {
      handView = null;
      return;
    }
    tiles.forEach((t, k) => {
      let x =
          (k - (n - 1) / 2) * 1.037 +
          (!result && !autoSort && M.drawn && k === n - 1 ? 0.175 : 0),
        y = 0.69,
        z = 0;
      let base = 0;
      if (big) {
        x = ((k % rowSize) - (Math.min(rowSize, n) - 1) / 2) * 1.045;
        if (k < rowSize && n > rowSize) {
          base = 1.24;
          y += base;
          z = -1.42;
        }
      }
      const lift = !result && held?.k === k;
      let sel = !result && M.sel === k;
      const turn = result || single
        ? 0
        : -x * (big ? 0.028 : 0.013) + 0.014 * S(k * 22.3);
      if (!result) {
        if (!single) z += x * x * (big ? 0.018 : 0.009) + 0.022 * C(k * 4);
        y += 0.016;
        if (big && !autoSort && M.drawn && k === n - 1) x += 0.16;
      }
      if (sel) {
        y += 0.365;
        z += 0.185;
        box(x, base + 0.035, z + 0.36, 0.88, 0.043, 0.089, gold, 3);
        put(hoop, x, base + 0.038, z + 0.36, 0.28, 0.52, 0.28, gold, 3);
      }
      let b =
        result || quietView.matches
          ? 1
          : deal
            ? clip((deal.ms - Math.floor(k / 4) * 194) / 242)
            : draw && k === M.drawIndex && M.drawn
              ? clip(draw.ms / 248)
              : 1;
      if (!b) return;
      if (!result && held?.k === k) {
        x += (held.dx * span) / w;
        y += clip((-held.dy * span) / w, 0, 0.86);
        z += 0.31;
      }
      const angle = turn + (lift ? 0.26 : sel ? 0.13 : 0),
        tilt =
          (result
            ? -0.115
            : lift
              ? 0.23
              : sel
                ? -0.056
                : single ? .081 : 0.081 + 0.018 * C(17 * k)) +
          (1 - b) * (deal ? PI : 1.28),
        roll = 0.08 * S(PI * b) + (lift ? -0.09 : 0);
      if (!result && draw && k===M.drawIndex && M.drawn && !quietView.matches) {
        const bounce = clip((draw.ms-248)/48);
        y += .09*4*bounce*(1-bounce);
        const trail = S(PI*b)+.75*(1-bounce)*b;
        if(trail>.01) for(const s of [-1,1])
          box(x+s*.49+.36*(1-b),y-.35,z+.33,.038*trail,1.45*trail,.035,0xffe4a3,3);
      }
      piece(
        t,
        x + (1 - b) * (deal ? 0 : .36),
        y + S(b * PI) * (deal ? .26 : .47),
        z - (1 - b) * (deal ? 2.2 : 1.1),
        1 - 0.16 * (1 - b),
        angle,
        tilt,
        roll,
        result ? null : base,
        true,
      );
      if (!result) {
        const rest=sel&&!lift?{x,y:y-.365,z:z-.185,k,basis:axes(turn,single?.081:.081+.018*C(17*k),0)}:null;
        hits.push({ x, y, z, k, basis: axes(angle, tilt, roll), rest });
      }
    });
    if (!result) handView = { ...view, owner:M, order:M.ids.join(), w, h, height: (span * h) / w };
    if (result && cues.some((f) => f.word === "结算")) {
      const f = cues.find((f) => f.word === "结算"),
        b = clip(f.ms / 602);
      flush();
      gl.viewport(0, 0, result.width, result.height);
      h = result.clientHeight;
      camera(0, 0, 0, 0, 0, w, h, 1000);
      put(
        bone,
        0,
        -h * 0.32,
        0,
        39 * (1.25 - b * 0.25),
        26 * (1.25 - b * 0.25),
        6,
        0xffffff,
        58,
        0,
        -0.08,
        0.18,
      );
    }
  }
  let handView;
  function ray(x, y) {
    if (!handView || handView.owner!==M || handView.order!==M.ids.join()) return;
    let { b, eye, width, height, dist, w, h } = handView;
    y += innerHeight - canvas.getBoundingClientRect().bottom;
    const X = (x / w - 0.5) * width,
      Y = (0.5 - (y - innerHeight + h) / h) * height;
    if (y < innerHeight - h*(M.sel>=0?1.46:1)) return;
    const d = eye.map((_, i) => b[i] * X + b[i + 3] * Y - b[i + 6] * dist);
    let best = Infinity,
      index;
    // 抬起后仍允许点原位，先判定实际牌体，防止遮抢相邻牌。
    const rest=hits.find(o=>o.rest)?.rest;
    for (let o of rest?[...hits,rest]:hits) {
      if(o===rest&&index!=null)break;
      let lo = 0,
        hi = Infinity;
      const delta = [o.x - eye[0], o.y - eye[1], o.z - eye[2]];
      for (let i = 0; i < 3; i++) {
        const project = (q) =>
          q.reduce((sum, c, j) => sum + c * o.basis[3 * i + j], 0);
        const r = [0.516, 0.699, 0.328][i],
          v = project(delta),
          dir = project(d);
        if (Math.abs(dir) < 1e-8) {
          if (Math.abs(v) > r) hi = -1;
          continue;
        }
        const a = (v - r) / dir,
          c = (v + r) / dir;
        lo = Math.max(lo, Math.min(a, c));
        hi = Math.min(hi, Math.max(a, c));
      }
      if (lo <= hi && lo < best) {
        best = lo;
        index = o.k;
      }
    }
    return index;
  }
  // 从毛笔字的实色行段挤出铜字，金面和深色侧壁分别成形。
  let strokes = [];
  function cutTitle() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 136;
    const pen = c.getContext("2d");
    pen.font = "118px brush,serif";
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    [..."云雀牌局"].forEach((v, i) => pen.fillText(v, i * 128 + 64, 68, 124));
    const raw = pen.getImageData(0, 0, 512, 136).data;
    strokes = [];
    for (let y = 0; y < c.height; y++) {
      let start = -1;
      for (let x = 0; x <= 512; x++) {
        const filled = x < 512 && raw[(y * 512 + x) * 4 + 3] > 106;
        if (filled && start < 0) start = x;
        if (!filled && start >= 0) {
          strokes.push([(x + start) / 2 - 256, 68 - y, x - start]);
          start = -1;
        }
      }
    }
  }
  function plaque(el, t, W, H) {
    if (!strokes.length) cutTitle();
    const w = el.clientWidth,
      h = el.clientHeight,
      scale = Math.min(2.25, W / w, H / h);
    if (!w || !h) return;
    let yaw = 0.08 + orbitState.y * 0.31 + 0.031 * S(t * 0.54);
    if (
      el.last &&
      Math.abs(el.last - yaw) < 0.008 &&
      el.p === orbitState.x &&
      el.w === w
    )
      return;
    el.last = yaw;
    el.p = orbitState.x;
    el.w = w;
    el.width = Math.round(w * scale);
    el.height = Math.round(h * scale);
    gl.viewport(0, 0, el.width, el.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(loc("size"), el.width, el.height);
    gl.uniform3f(loc("lamp"), 240, 72, 180);
    camera(0, 0, 0, yaw, 0.126 + orbitState.x * 0.41, 54, (54 * h) / w, 115);
    for (let [x, y, width] of strokes) {
      box(x / 10, y / 10, -0.51, width / 10, 0.112, 1.04, 0x94552c);
      box(x / 10, y / 10, 0.14, width / 10, 0.126, 0.26, 0xffe8ab, 9.5);
    }
    flush();
    el.getContext("2d").drawImage(
      canvas,
      0,
      H - el.height,
      el.width,
      el.height,
      0,
      0,
      el.width,
      el.height,
    );
    gl.uniform2f(loc("size"), W, H);
  }

  function handHeight(w, h) {
    return orbitState.large && w < 700 && innerHeight > w
      ? Math.min(0.39 * w, h * 0.23)
      : Math.min(w * 0.133, h * 0.194);
  }
  // 同一动作内只重画活动牌。底图含牌架，切换视角、选牌或改变牌序后立即失效。
  const frozen = gl.createFramebuffer(), plate = gl.createRenderbuffer();
  let overlay, stamp, previousCue, extent;
  function finishLight() {
    gl.uniform1i(loc("arcade"),12);gl.uniform1i(loc("hallId"),region);
    gl.uniform3fv(loc("dye"),[[.71,.56,.37],[.19,.47,.30],[.21,.42,.72],[.74,.22,.12],[.09,.52,.48],[.84,.64,.32]][region]);
    gl.uniform3fv(loc("lightKey"),[[1,.99,.95],[1.1,.96,.84],[.94,1,1.12],[1.13,.91,.81],[.91,1.06,1],[1.06,1.03,.9]][region]);
  }
  function render(now) {cursor=0;
    // 大厅采用不透明的六馆预览，只有赏牌和牌局会透出三维舞台。
    if (!page && !document.body.classList.contains("inspect") && $(".atlas")) {
      if(canvas.style.visibility!=="hidden"){
        canvas.style.visibility="hidden";
        saved="";
        previous="";
        previousCue=null;
        sceneryTris=0;
      }
      tris=0;
      frames++;
      return;
    }
    if(canvas.style.visibility==="hidden")canvas.style.removeProperty("visibility");
    let w = innerWidth,
      h = canvas.clientHeight,
      ratio = w / h;
    const pose = [orbitState.x, orbitState.y, orbitState.zoom].join();
    const changed = previous !== "" && pose !== previous;
    previous = pose;
    moving = !!page && (economy || ratio<1) && changed && !modal.open;
    if (moving) {
      clearTimeout(settle);
      settle = setTimeout(() => (dirty = true), 125);
    }
    const px = page
      ? moving
        ? Math.min(
            devicePixelRatio + 0.2,
            Math.sqrt((verySlow ? 137000 : 540000) / w / h),
          )
        : Math.min(
            // 软光栅保持原生像素密度，避免持续超采样和动作切换时重建静景。
            software ? (xiguan?1.28:1) : Math.max(1.3, devicePixelRatio),
            ratio<1 ? 1.65 : economy ? 2.5 : 3,
            Math.sqrt((software ? 1450000 : economy ? 1900000 : 3700000) / w / h),
          )
      : Math.min(
          document.body.classList.contains("inspect") ? 1.45 : software ? 1.12 : Math.max(1.19, devicePixelRatio * 1.18),
          economy ? 1.32 : 1.85,
          Math.sqrt(
            (window.reel != null && economy
              ? verySlow
                ? 255000
                : 440000
              : 2100000) /
              w /
              h,
          ),
        );
    let W = Math.round(w * px),
      H = Math.round(h * px);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    program = moving ? travel : economy && window.reel != null ? glide : rich;
    gl.useProgram(program);
    gl.uniform1f(
      loc("sweep"),
      window.reel == null
        ? 99
        : (ratio < 1 ? 0 : -3.18) +
            (ratio < 1 ? 1.13 : 2.09) *
              (window.reel < 2
                ? -0.98 + 1.38 * window.reel
                : -3 + 6 * clip((window.reel - 4.52) / 1.64)),
    );
    gl.uniform1i(loc("studioTex"), 9);
    gl.uniform1i(loc("boneTex"), 6);
    gl.uniform1i(loc("reed"), 5);
    gl.uniform1i(loc("shore"), 3);
    gl.uniform4f(loc("framing"),1/99,-1/53,.56,.64-7/53);
    gl.uniform1i(loc("wood"), 1);
    gl.uniform1i(loc("wool"), 2);
    tris = 0;
    tickCues(now);
    paintLight(canvas, handHeight(w,h), software);
    let t = quietView.matches ? 0 : now / 1000;
    const target=page?region+1:0;
    gl.uniform1i(loc("house"),15);
    finishLight();
    gl.uniform1f(loc("time"), t);
    gl.uniform2f(loc("size"), W, H);
    if (!page && (window.reel ?? 8) > 6 && $("#plaque"))
      plaque($("#plaque"), t, W, H);
    let res = $("#showTiles");
    if (res && modal.open && !modal.matches(".reveal")) {
      lamps(true,ratio<1);
      let a = res.clientWidth,
        b = res.clientHeight,
        r = Math.min(W / a, H / b, 2);
      res.width = Math.round(a * r);
      res.height = Math.round(b * r);
      gl.viewport(0, 0, res.width, res.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(loc("size"), res.width, res.height);
      if (cues.some((f) => f.word === "结算")) {
        const cut = Math.round(res.height * 0.36);
        gl.viewport(0, cut, res.width, res.height - cut);
        rack(now, a, b * 0.64, res);
      } else rack(now, a, b, res);
      flush();
      gl.uniform2f(loc("size"), W, H);
      res
        .getContext("2d")
        .drawImage(
          canvas,
          0,
          H - res.height,
          res.width,
          res.height,
          0,
          0,
          res.width,
          res.height,
        );
    }
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const active = cues[0];
    const reuse = page && economy && !moving && !held && !quietView.matches &&
      cues.length===1 && ["打牌","碰","吃","明杠","补杠","暗杠","胡","自摸","点炮","听牌"].includes(active.word)
      && !(active.group && active.u >= .73);
    const key = reuse && [W,H,pose,orbitState.large,M.sel,M.h[0].join(),M.mode,M.w.length].join("|");
    const hit = cues.find(f => f.word === "打牌");
    const elapsed = hit ? hit.ms - 282 : -1;
    const recoil = hit && !quietView.matches && elapsed >= 0
      ? 1.65*S(elapsed*.105)*Math.exp(-elapsed/44) : 0;
    if (reuse && previousCue === active && stamp === key) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frozen);
      gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      const offset = Math.round(recoil*px);
      if (offset) {
        const bottom = Math.floor(handHeight(w,h)*px), top = Math.floor(H*.74);
        gl.blitFramebuffer(0,bottom,W,top,0,bottom-offset,W,top-offset,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      gl.useProgram(program = simple);
      gl.uniform1i(loc("reed"),5);
      finishLight();
      lamps(true,ratio<1);
      overlay();
      flush();
      frames++;
      return;
    }
    previousCue = null;
    if (page) overlay = table(t, ratio, now, reuse ? 0 : recoil);
    else {
      saved = "";
      cover(t, ratio);
    }
    if (page && !reuse) overlay();
    flush();
    if (page) {
      const h2 = handHeight(w, h);
      $(".felt").style.setProperty("--rackH", h2 + "px");
      // 抬牌留出额外视口，不移动牌架和触摸坐标。
      const extra = M.sel >= 0 || held ? h2 * 0.46 : 0;
      gl.viewport(0, 0, W, Math.round((h2 + extra) * px));
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(loc("size"), W, h2 * px);
      rack(now, w, h2, null, extra);
      flush();
    }
    if (reuse) {
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,frozen);
      if (extent !== W+","+H) {
        extent = W+","+H;
        gl.bindRenderbuffer(gl.RENDERBUFFER,plate);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,W,H);
        gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,plate);
      }
      gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      gl.viewport(0,0,W,H);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(loc("size"),W,H);
      stamp = key;
      previousCue = active;
      overlay();
      flush();
    }
    frames++;
  }
  let pendingFrame, lost=false;
  function frame(now) {
    if(lost)return;
    requestAnimationFrame(frame);
    if (document.hidden || window.loadingSet) return;
    if (software && quietView.matches && page && M.mode === "deal") return;
    // 全屏画卷盖住牌桌时避免把软件光栅队列占满。
    if (software && document.getElementById("verse")) { dirty=true; return; }
    if(!dirty && !page && canvas.style.visibility==="hidden" && frames>=2)return;
    if (software && !dirty && window.reel == null && !cues.length && now-lastDraw < (page?8500:4200)) return;
    if (software && !frames) economy = true;
    let dt = now - last;
    last = now;
    if (dt > 38 && dt < 9000) {
      if (++slow > 3 || (dt > 174 && slow >= 2)) economy = true;
      if (slow >= 3 && dt > 105) verySlow = true;
    } else if (dt < 21 && slow > 0) slow--;
    if (
      window.reel == null &&
      !dirty &&
      !cues.length &&
      (quietView.matches ||
        now - lastDraw < (economy ? (page ? 900 : 340) : page ? 40 : 29))
    )
      return;
    if (pendingFrame) {
      if (gl["clientWa" + "itSync"](pendingFrame,0,0) === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(pendingFrame);
      pendingFrame = null;
    }
    lastDraw = now;
    dirty = false;
    render(now);
    if (software && tris) {
      pendingFrame = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
    }
  }
  // 使用与牌桌相同的世界实例，在相邻座位观察陈设。
  function detail(now=performance.now()) {cursor=0;
    if(!page) return false;
    const [x,y,z,yaw,pitch,width,distance] = [
      [-3, .97,-23.6,-.25,.083, 15.6,16],
      [10, .6,-15,.21,.46,12.3,13],
      [3.32,1.94,-19.68,-.28,.37,7.8,8.2],
      [16.2,.37,-11,-.23,.38,10.6,11],
      [16.85,.26,-11,-.28,.42,9.6,9],
      [16.2,.5,-11,.31,.42,10.8,11],
    ][game];
    const W = canvas.width, H = canvas.height;
    gl.useProgram(program=rich);
    gl.viewport(0,0,W,H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(loc("size"),W,H);
    gl.uniform1f(loc("sweep"),99);
    gl.uniform1f(loc("time"),now/1000);
    finishLight();
    moving=false;
    tris=0;
    camera(x,y,z,yaw,pitch,width,width*H/W,distance);
    roomModel(now/1000,true,false);
    flush();
    return true;
  }
  function begin() {
    const resize=()=>{dirty=true};
    const observer=new MutationObserver(resize);
    observer.observe(document.body, {
      childList: true,
    });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      lost=true;
      observer.disconnect();
      removeEventListener("resize",resize);
      studio.ok = false;
      document.body.classList.add("flat");
      if (page) showM();
    },{once:true});
    canvas.addEventListener("webglcontextrestored", () => {
      const next=createTableRenderer();
      if(!next.ok)return;
      studio=next;
      document.body.classList.remove("flat");
      mount();
      studio.begin();
      if(page)showM();
    },{once:true});
    addEventListener("resize", resize);
    requestAnimationFrame(frame);
  }
  return {
    ok: true,
    begin,
    render,
    detail,
    ray,
    // 固定按下时的同排牌心，避免被拖起的牌遮住下一格。
    rowCenters(k){
      const {eye,b,w,width,dist}=handView;
      const large=orbitState.large && w<700 && innerHeight>w, columns=game===3?9:7;
      return hits.filter(o=>!large || Math.floor(o.k/columns)===Math.floor(k/columns)).map(hit=>{
        const o=hit.rest||hit, x=o.x-eye[0], y=o.y-eye[1], z=o.z-eye[2];
        const depth=-(x*b[6]+y*b[7]+z*b[8]);
        return {k:o.k,x:w*(.5+(x*b[0]+y*b[1]+z*b[2])*dist/width/depth)};
      });
    },
    invalidate() {
      dirty = true;
    },
    get stats() {
      return {
        tris,
        sceneryTris,
        moving,
        frames,
        economy,
        verySlow,
        w: canvas.width,
        h: canvas.height,
      };
    },
    get hits() {
      return hits;
    },
  };

}
studio=createTableRenderer();
