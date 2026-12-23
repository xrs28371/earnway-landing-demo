// 右手坐标，Y 向上。每个实例传入三根带缩放的轴、中心、色值与材质编号。
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  clip = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
const studio = (() => {
  const canvas = $("#world"),
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  if (!gl) return { begin() {}, ok: false, invalidate() {} };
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
  function shader(type, s) {
    const a = gl.createShader(type);
    gl.shaderSource(a, "#version 300 es\n" + s.replace("ENTRY", entry));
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
layout(location=0) in vec3 pt;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 x;
layout(location=3) in vec3 y;
layout(location=4) in vec3 z;
layout(location=5) in vec3 origin;
layout(location=6) in vec4 tint;
uniform mat3 axes;
uniform vec3 eye;
uniform vec4 proj;
out vec3 local,N,P,lit;
flat out vec3 extent;
uniform vec3 lamp;
uniform float time;
flat out vec4 ink;
void ENTRY(){
 local=pt;
 extent=vec3(length(x),length(y),length(z));
 P=origin+mat3(x,y,z)*pt;
 N=mat3(normalize(x),normalize(y),normalize(z))*norm;
 ink=tint;
 vec3 n=normalize(N),v=normalize(eye-P);
 vec3 l=normalize(vec3(-.55,.91,-.42));
 vec3 d=lamp*vec3(sign(P.x),1.,1.)-P;
 float warm=(1.+.085*sin(time*1.7))/(1.+.092*dot(d,d));
 lit=vec3(.50,.525,.54)+n.y*.15+vec3(.37,.405,.44)*max(0.,dot(l,n));
 lit+=vec3(1.,.52,.176)*(.24+.76*max(0.,dot(normalize(d),n)))*warm;
 lit+=vec3(.39,.32,.24)*max(0.,dot(n,normalize(vec3(.24,.28,1.))));
 vec3 refl=reflect(-v,n);
 float spec=pow(max(0.,dot(normalize(l+v),n)),38.)+.46*pow(max(0.,dot(normalize(v+vec3(.4,.6,.7)),n)),41.);
 spec+=.26*smoothstep(.83,.91,abs(refl.z))+.6*pow(max(0.,1.-abs(dot(v,n))),4.);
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
in vec3 local,N,P,lit;
flat in vec3 extent;
flat in vec4 ink;
uniform sampler2D signs,wood,wool,shore,fiber,reed,boneTex,stone,boards,studioTex;
uniform sampler2D woodN,woolN,fiberN,reedN,boneTexN;
uniform float sweep;
vec3 windowLight(vec3 point,vec3 q,float center){
 float d=point.x-.38*point.y-center;
 float band=exp(-5.*d*d)+.6*exp(-55.*(d-.64)*(d-.64));
 float rim=smoothstep(.39,.5,max(abs(q.x),abs(q.y)));
 return vec3(.24,.19,.118)*band*(.58+rim*1.55);
}

vec3 studioLight(vec3 r,float blur){
 vec2 e=vec2(.5+atan(r.z,r.x)*.159155,.5-asin(clamp(r.y,-1.,1.))*.31831);
 vec3 c=textureLod(studioTex,e,blur).rgb;
 return c*c;
}
uniform float time;
uniform vec3 eye,lamp;
uniform vec2 size;
out vec4 frag;
vec3 distanceView(vec2 uv){
 vec2 fold=1.-abs(mod(uv,2.)-1.);
 return texture(shore,clamp(fold,.002,.998),-.58).rgb;
}
void ENTRY(){
 vec3 n=normalize(N),v=normalize(eye-P),col=ink.rgb;
 float m=ink.w,a=1.;
 vec2 uv=vec2(local.x,-local.y)+.5;
 vec3 L=normalize(vec3(-.55,.91,-.42));
 vec3 D=lamp*vec3(sign(P.x),1.,1.)-P;
 float heat=(1.+.07*sin(time*1.7))/(1.+.071*dot(D,D));
 vec3 amber=vec3(1.,.48,.15);
 float gloss=.028, shine=24., oc=1.;
 vec2 screen=gl_FragCoord.xy/size-.5;
 float vign=1.-.44*dot(screen,screen);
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
 vec2 t=vec2(P.x/99.+.56,.64-(P.y+7.)/53.);
 if(m==6.){
 vec2 q=P.xz;
 vec3 flow=textureLod(fiber,q*.034+vec2(time*.003,0.),2.).rgb-.5;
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
 vec3 dust=texture(boneTex,surfaceUV).rgb-.5;
 vec3 micro=texture(boneTexN,surfaceUV).rgb;
 float edge=smoothstep(.414,.5,max(abs(local.x),abs(local.y)));
 float foot=smoothstep(.26,.5,-local.y)*(1.-smoothstep(.3,.75,n.y));
 oc=1.-.32*foot-.195*smoothstep(.34,.5,abs(local.x));
 col=col*vec3(.985,1.005,1.055)*(1.+dust.r*.42);
 float through=pow(1.-abs(dot(n,v)),2.)*max(0.,dot(-L,v));
 col+=edge*(.04+dust.g*.11+.17*through)*vec3(1.,.8,.46);
 col*=1.-.045*local.x+.055*local.y;
 n=normalize(n+vec3((micro.rg-.5)*.105,0.));
 shine=125.;gloss=.34-.11*micro.b;

 if(m>=44.&&m<50.){
 vec3 q=abs(local);
 vec2 face=q.z>=max(q.x,q.y)?local.xy:q.x>=q.y?local.zy:local.xz;
 float id=q.z>=max(q.x,q.y)?(local.z>0.?m-10.:83.-m):q.x>=q.y?(local.x>0.?34.:39.):(m==47.?(local.y>0.?35.:38.):(local.y>0.?36.:37.));
 col*=textureLod(signs,(vec2(mod(id,8.),floor(id/8.))+face+.5)/8.,0.).rgb;
 }else if(local.z<-.18){
 vec2 bamboo=vec2(local.y,local.x+local.z*.3);
 vec2 b=bamboo*vec2(.48,.56);
 vec3 streak=texture(reed,b).rgb;
 vec3 splitN=texture(reedN,b).rgb;
 n=normalize(n+vec3((splitN.xy-.5)*.42,0.));
 col=vec3(.72,.45,.206)*(1.+(streak.g-.68)*5.2);
 gloss=.28-.12*splitN.b;shine=58.;
 float ed=max(abs(local.x),abs(local.y));
 col*=1.-.26*smoothstep(.36,.4,ed);
 if(local.z<-.485) col+=.074*(1.-smoothstep(.002,.017,abs(ed-.36)));
 }
 else if(local.z<-.145)col=vec3(.55,.33,.158);
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 vec2 st=(offset+clamp(uv,.012,.988))/8.;
 vec3 dye=texture(signs,st).rgb;
 vec2 cut=vec2(.00105,.00122);
 float upper=textureLod(signs,st-cut,1.1).g,lower=textureLod(signs,st+cut,1.1).g;
 upper=mix(lower,upper,smoothstep(.001,.006,abs(dFdx(st.x))*-1.+.006));
 float depth=1.-dye.g;
 col*=dye*(1.-.23*depth);
 float slope=lower-upper;
 vec2 side=vec2(.00086,0.);
 float flank=textureLod(signs,st+side,.9).g-textureLod(signs,st-side,.9).g;
 col+=vec3(.62,.49,.36)*slope*(.66+.34*depth);
 n=normalize(n+vec3(-.72*flank,.77*slope-.44*flank,0.));
 oc*=1.-.31*depth*(1.-lower);
 gloss*=1.-.68*depth;
 }
 
 }
 else if(m==1.){
 bool floorBoard=P.y< -18.6 && n.y>.7;
 vec2 u=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy;
 if(floorBoard || (abs(n.y)>.6 && extent.z>extent.x) || (abs(n.y)<.6 && extent.y>max(extent.x,extent.z)))u=u.yx;
 float plank=floor(u.y*.44);
 if(floorBoard)u.x+=plank*3.82;
 u*=vec2(.081,.31);
 vec3 pores=texture(woodN,u).rgb;
 vec3 tree=floorBoard?texture(boards,P.xz*.052).rgb:texture(wood,u).rgb;
 float bevel=smoothstep(.43,.5,max(max((.5-abs(n.x)*.5)*abs(local.x)*2.,(.5-abs(n.y)*.5)*abs(local.y)*2.),(.5-abs(n.z)*.5)*abs(local.z)*2.));
 if(!floorBoard)col+=vec3(.08,.047,.023)*bevel;
 col*=.33+tree*vec3(1.62,2.84,4.0);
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
 oc*=1.-.35*smoothstep(.34,.5,abs(local.y))*(1.-abs(n.y));
 }
 }
 else if(m==2.){
 vec2 st=P.xz*vec2(.128,.169);
 vec3 fuzz=texture(woolN,st*.62).rgb-.5;
 float cloth=texture(wool,st*.62).r;
 n=normalize(n+.31*vec3(fuzz.r,0.,fuzz.g));
 col*=.39+cloth*1.22+.34*fuzz.r+.35*fuzz.g;
 float edge=max(abs(P.x),abs(P.z));
 oc=(1.-.29*smoothstep(4.,10.,length(P.xz)))*(1.-.38*smoothstep(9.46,10.14,edge));
 float light=P.x+.54*P.z;
 col*=.65+.61*(1.-smoothstep(-4.,8.,light));
 col*=1.-.23*exp(-pow(abs(light+4.)*.93,2.))-.16*exp(-pow(abs(light-3.)*.7,2.));
 col+=vec3(.038,.078,.074)*pow(1.-abs(v.y),2.)*(1.+.47*v.x+fuzz.g);
 gloss=.024-.022*fuzz.b;shine=7.;
 }
 else if(m==3.){
 bool glaze=col.g>col.r;
 gloss=glaze?.46:.31;shine=glaze?112.:64.;
 float reflection=reflect(-v,n).y;
 col*=.62+.39*abs(reflection)+.056*textureLod(fiber,P.xy*.24,1.5).r;
 if(glaze){
 col*=(.93+.22*texture(stone,(P.xy+P.z)*.18).g)*(.72+.28*smoothstep(-.4,.22,local.y));
 col+=vec3(.16,.20,.22)*smoothstep(.59,.78,reflection);
 }
 }
 else if(m==4.){
 vec2 sheet=P.xy+vec2(P.z,0.);
 float tissue=texture(fiber,sheet*.091).g-.5+.55*(texture(fiberN,sheet*.091).r-.5);
 if(col.r>.95){
 float rim=abs(dot(n,v));
 float angle=atan(local.z,local.x);
 float ribs=abs(sin(angle*6.));
 float slat=abs(sin(local.y*22.));
 float glow=pow(rim,.67)*(1.-.69*pow(abs(local.y),2.))+.032*sin(time*1.7);
 float pulp=texture(fiber,vec2(angle*.32,local.y*.48)).g-.5;
 col=mix(vec3(.65,.045,.018),vec3(1.32,.69,.21),glow);
 col*=1.+.65*pulp+.37*tissue+.045*cos(angle*12.);
 col*=.73+.27*smoothstep(.01,.21+fwidth(ribs)*.25,ribs);
 col*=.84+.16*smoothstep(.02,.33,slat);
 if(abs(local.y)>.84)col=mix(col,vec3(.51,.075,.022),.58);
 if(abs(abs(local.y)-.855)<.016)col=vec3(1.,.68,.21);
 }else{
 float grid=abs(fract(P.y/1.06+.03)-.5);
 col=col*(1.-.35*smoothstep(.34,.5,abs(local.y)))*vec3(.85,.91,.99)*(.74+.23*smoothstep(.0,.24,grid)+.79*tissue)+amber*heat*.5;
 }
 frag=vec4(col*vign,1.);return;
 }
 else if(m==6.5)col*=.43+.94*texture(stone,(P.xy+P.z)*.12).rgb;
 else if(m==6.6){
 col*=.19+texture(reed,P.yx*.47).g+.24*cos(atan(local.z,local.x)*7.);
 gloss=.14;shine=29.;
 }
 else if(m==6.7){
 if(n.z<0.)n=-n;
 col*=.85+.31*local.x+.22*texture(reed,local.xz*2.).g;
 col+=vec3(.14,.13,.035)*(1.-smoothstep(.0,.026,abs(local.z-.09*local.x*local.x)));
 gloss=.086;
 }
 else if(m==9.5){
 float polish=.61+.57*studioLight(reflect(-v,n),1.8).g+.26*texture(stone,P.xy*.053).r;
 frag=vec4(col*polish+vec3(.14,.093,.034),1.);return;
 }
 vec3 R=reflect(-v,n);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float spec=pow(max(dot(n,normalize(v+L)),0.),shine);
 float pane=smoothstep(.72,.92,abs(R.z))*smoothstep(-.1,.21,R.y);
 float strip=smoothstep(.35,.48,abs(fract(R.x*4.)-.5));
 vec3 env=vec3(.41,.455,.486)+n.y*.135+vec3(.39,.458,.51)*max(0.,dot(n,L));
 env+=vec3(.46,.395,.296)*max(0.,dot(n,normalize(vec3(.31,.28,1.))));
 env+=amber*heat*(.32+.81*max(0.,dot(normalize(D),n)));
 col*=env*oc;
 col+=gloss*(vec3(.82,.93,1.)*(spec+pane*(.53-.31*strip)+.62*fres)+amber*heat*pow(max(dot(R,normalize(D)),0.),18.));
 if(gloss>.025){
 vec3 glint=studioLight(R,clamp(4.1-8.*gloss,1.,4.));
 col+=gloss*(glint-.38)*(.83+fres);
 if(m>=10.)col+=windowLight(P,local,sweep)*gloss*3.;
 }
 vec3 high=max(col-.79,0.);
 col=min(col,vec3(.79))+high/(1.+high*4.8)+.009;
 col=mix(col,vec3(.65,.75,.73),smoothstep(34.,75.,-P.z)*.16);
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
in vec3 local,N,P,lit;
flat in vec4 ink;
uniform sampler2D signs,reed;
out vec4 frag;
void ENTRY(){
 vec3 col=ink.rgb;
 float m=ink.w;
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
 }else if(local.z<-.18){
 col=vec3(.72,.45,.206)*(1.+(textureLod(reed,vec2(local.y,local.x+local.z*.3)*vec2(.48,.56),.9).g-.68)*5.2);
 float ed=max(abs(local.x),abs(local.y));
 col*=1.-.26*smoothstep(.36,.4,ed);
 if(local.z<-.485) col+=.074*(1.-smoothstep(.002,.017,abs(ed-.36)));
 }else if(local.z<-.145)col=vec3(.55,.33,.158);
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 col*=texture(signs,(offset+clamp(vec2(local.x,-local.y)+.5,.006,.994))/8.).rgb;
 }
 }else if(m==3.)col*=.84;
 vec3 radiance=col*min(lit,vec3(1.05));
 vec3 hot=max(radiance-.81,0.);
 frag=vec4(min(radiance,vec3(.81))+hot/(1.+hot*5.2),1.);
}`,
  );
  gl.linkProgram(simple);
  if (!gl.getProgramParameter(simple, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(simple));
  const motionSource = `
precision highp float;
in vec3 P,lit,local;
flat in vec4 ink;
uniform sampler2D shore,wood,wool;
#ifdef SHOW
uniform sampler2D signs,reed,boneTex,studioTex;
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
out vec4 frag;
void ENTRY(){
 float m=ink.w;
 vec3 col=ink.rgb;
#ifdef SHOW
 if(m>=10.){
 if(m>=44.&&m<50.){
 vec3 q=abs(local);
 vec2 face=q.z>=max(q.x,q.y)?local.xy:q.x>=q.y?local.zy:local.xz;
 float id=q.z>=max(q.x,q.y)?(local.z>0.?m-10.:83.-m):q.x>=q.y?(local.x>0.?34.:39.):(m==47.?(local.y>0.?35.:38.):(local.y>0.?36.:37.));
 col*=textureLod(signs,(vec2(mod(id,8.),floor(id/8.))+face+.5)/8.,0.).rgb;
 }else if(local.z<-.18){
 col=vec3(.72,.45,.206)*(1.+(textureLod(reed,vec2(local.y,local.x+local.z*.3)*vec2(.48,.56),.9).g-.68)*5.2);
 float ed=max(abs(local.x),abs(local.y));
 col*=1.-.26*smoothstep(.36,.4,ed);
 if(local.z<-.485) col+=.074*(1.-smoothstep(.002,.017,abs(ed-.36)));
 }else if(local.z<-.145)col=vec3(.55,.33,.158);
 else if(local.z>.485&&m<90.){
 float id=m-10.;
 vec2 offset=vec2(mod(id,8.),floor(id/8.));
 col*=texture(signs,(offset+clamp(vec2(local.x,-local.y)+.5,.006,.994))/8.).rgb;
 }
 }else if(m==3.)col*=.84;
 if(m>=10.){
 col*=.78+.43*textureLod(boneTex,(local.xy+local.z*.42)*.29,.5).r;
 vec3 r=reflect(normalize(P-eye),normalize(N));
 vec3 c=textureLod(studioTex,vec2(.5+atan(r.z,r.x)*.159155,.5-asin(clamp(r.y,-1.,1.))*.31831),1.8).rgb;
 col+=.21*(c*c-.38)+windowLight(P,local,sweep)*1.;
 }
 if(m==9.){frag=vec4(col,.14);return;}
#endif
 if(m==5.||m==6.){
 vec2 uv=vec2(P.x/99.+.56,.64-(P.y+7.)/53.);
 col=texture(shore,clamp(1.-abs(mod(uv,2.)-1.),.002,.998),-.48).rgb;
 frag=vec4(m==6.?mix(col,vec3(.16,.31,.31),.55):col,1.);return;
 }
 if(m==4.){frag=vec4(col*(1.-.43*abs(local.y)),1.);return;}

 if(m==7.||m==8.) {
   float f=1.-smoothstep(.18,.5,length(local.xz));
   frag=m==7.?vec4(.04,.02,.01,col.r*f):vec4(col,.22*f);return;
 }
 if(m==2.) col*=(.56+.96*textureLod(wool,P.xz*.13,2.).r)*(1.-.41*smoothstep(3.,10.,length(P.xz)));
 if(m==1.)col*=.39+1.43*textureLod(wood,(P.xz+P.y)*vec2(.081,.31),2.).r;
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
  function cube(r = 0) {
    let a = [],
      dims = [1, 1.35, 0.63];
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
    function v(i, j) {
      const u = (i * 2 * PI) / U,
        b = (j * PI) / V - PI / 2;
      let x = C(u),
        z = S(u),
        y = S(b),
        r = C(b);
      if (type === 1) {
        r = j === 0 || j === V ? 0 : 1;
        y = j < V / 2 ? -1 : 1;
        a.push((x * r) / 2, y / 2, (z * r) / 2, x * r, y * (1 - r), z * r);
      } else if (type === 2) {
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
  function ceramic(profile) {
    const data = [];
    function point(i, j) {
      const [r, y] = profile[j],
        [a, b] = profile[Math.max(0, j - 1)],
        [c, d] = profile[Math.min(profile.length - 1, j + 1)],
        t = (i * PI) / 16;
      data.push(r * C(t), y, r * S(t), (d - b) * C(t), a - c, (d - b) * S(t));
    }
    for (let i = 0; i < 32; i++)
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
  const leaf = round(0, 5, 4),
    block = cube(),
    bone = cube(0.085),
    orb = round(0, 14, 9),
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
  function put(g, x, y, z, w, h, d, color, m = 0, Y = 0, X = 0, Z = 0) {
    if (moving) {
      if (g === orb || g === cup || g === lid) g = smallOrb;
      else if (g === hoop) g = smallRing;
      else if (g === rod || g === leaf || (g === bone && m === 90)) g = block;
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
  function piece(t, x, y, z, u, Y = 0, X = 0, Z = 0, floor = 0) {
    put(
      bone,
      x,
      y,
      z,
      u,
      1.35 * u,
      0.63 * u,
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
    p = atlas.getContext("2d");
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
    if (img) update(img);
    else {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([141, 155, 147, 255]),
      );
      let a = new Image();
      a.onload = () => {
        update(a);
        saved = "";
        dirty = true;
      };
      const src = getComputedStyle(document.documentElement).getPropertyValue(
        "--img-" + name,
      );
      a.src = src.slice(src.indexOf('"') + 1, src.lastIndexOf('"'));
    }
    return update;
  }
  let dirty = true;
  const upload = texture(0, "signs", atlas);
  [
    "wood",
    "wool",
    "shore",
    "fiber",
    "reed",
    "boneTex",
    "stone",
    "boards",
    "studioTex",
    "woodN",
    "woolN",
    "fiberN",
    "reedN",
    "boneTexN",
  ].forEach((n, i) => texture(i + 1, n));
  function lettering() {
    const red = "#b51710",
      blue = "#0c2745",
      green = "#005d42";
    for (let i = 0; i < 64; i++) {
      p.save();
      p.translate((i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 64);
      p.fillStyle = "#fff";
      p.fillRect(-64, -64, 128, 128);
      function label(s, c, y, size) {
        p.fillStyle = c;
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
        label(han[i], blue, -30, 64);
        label("萬", red, 28, 67);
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
            let r = n === 1 ? 42 : n <= 5 ? 21 : 15;
            p.fillStyle = dice
              ? n === 4 || n === 1
                ? red
                : blue
              : [green, blue, red][(n > 5 ? Math.floor(q / 3) : j) % 3];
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
              p.fillRect(-r * 0.5, -r, r, r * 2);
              for (let k = -1; k <= 1; k++)
                p.fillRect(
                  -r * 0.68,
                  r * k * 0.84 - r * 0.17,
                  r * 1.36,
                  r * 0.34,
                );
              p.fillStyle = "#fff9ce";
              p.fillRect(-r * 0.28, -r * 0.87, r * 0.13, r * 1.74);
            }
            p.restore();
          });
      } else if (i === 33) {
        p.lineWidth = 9;
        p.strokeStyle = blue;
        p.strokeRect(-39, -46, 78, 92);
      } else if (i < 33)
        label(tn(i), i === 31 ? red : i === 32 ? green : blue, 2, 110);
      else if (i < 44) {
        p.fillStyle = "#37241d";
        p.fillRect(-64, -64, 128, 128);
        label("中国麻将"[i - 40], "#ffe5a8", 2, 111);
      } else if (i < 48) {
        label("东南西北"[i - 44], red, 0, 97);
      } else if (i === 48) {
        p.fillStyle = "#9a2c16";
        p.fillRect(-64, -64, 128, 128);
        label("结算", "#ffe5a8", 0, 60);
      }
      p.restore();
    }
    upload(atlas);
    dirty = true;
  }
  lettering();
  document.fonts.load("60px brush", "中国麻将").then(() => {
    lettering();
    cutTitle();
    if ($("#plaque")) $("#plaque").last = null;
  });
  function flush() {
    for (const g of [
      frond,
      paper,
      splint,
      kettle,
      spout,
      bowl,
      bone,
      cup,
      lid,
      leaf,
      orb,
      rod,
      hoop,
      smallOrb,
      smallRing,
      block,
      plane,
    ])
      if (g.num) {
        if (g === block || g === bone) gl.enable(gl.CULL_FACE);
        else gl.disable(gl.CULL_FACE);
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
          narrow ? 10.3 : 11.15,
          narrow ? 7.62 : 3.25,
          narrow ? -15 : -13.25,
          narrow ? 1.54 : 1.22,
        ]
      : narrow
        ? [2.94, 4.03 - 1.92 * short, -4, 0.62 - 0.17 * short]
        : [7.9, 5.15, -4, 1];
    gl.uniform3f(loc("lamp"), pos[0], pos[1], pos[2]);
    return pos;
  }
  // 相机绕桌时移除靠镜头一面的墙，保留对面的窗格。
  function wallMask() {
    const [x, , z] = view.eye;
    return (x > 13 ? 1 : x < -13 ? 2 : 0) | (z > 13 ? 4 : z < -10 ? 8 : 0);
  }
  function roomModel(t, game, narrow) {
    const mask = game ? wallMask() : 0;
    const quick = moving || program === glide;
    if (mask & 8) lamps(game, narrow);
    const z = game ? -23 : -7,
      span = game ? 17 : narrow ? 5.7 : 12,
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
        const cx = -6.8,
          cz = z + 1.83;
        box(cx, -10.8, cz, 3.25, 15.92, 2.67, ink, 1);
        box(cx, -2.83, cz, 4.34, 0.24, 3.53, oak, 1);
        put(quick ? orb : cup, cx, -1.68, cz, 4.08, 2.39, 3.21, 0x236257, 3);
        put(hoop, cx, -1.05, cz, 4.19, 1.17, 3.31, 0xc9904f, 3);
        put(rod, cx, -1.04, cz, 3.82, 0.07, 2.92, 0x362617, 1);
      }
      // 竹节随主竿逐段转向，枝叶从节上生出。
      for (let j = 0; j < (quick ? 4 : 8); j++) {
        let x = (game ? -6.8 : narrow ? -4.4 : -9.4) + (j - 3.5) * 0.33,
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
        let x = s * lx,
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
          y = -2.52 - 0.018 * x * x,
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
        const x = s * (narrow ? 10.35 : 14.62),
          z = narrow ? -13.6 : -5.35,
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
    box(0, -19.05, 4.5, 72, 0.6, 55, 0x46271d, 1);
    box(0, -7.03, -45.5, 195, 0.08, 45, 0xffffff, 6);
    box(0, 0, -68, 240, 124, 0.1, 0xffffff, 5);
  }
  function board() {
    // 一单位约四厘米，桌面距地 75 厘米。
    box(0, -0.052, 0, 20.2, 0.1, 20.2, 0x226455, 2);
    box(0, -0.58, 0, 21.7, 1, 21.7, oak, 1);
    for (let i = 0; i < 4; i++) {
      let a = (i * PI) / 2;
      function rim(r, y, w, h, d, c, m) {
        box(S(a) * r, y, C(a) * r, w, h, d, c, m, a);
      }
      rim(10.4, 0.01, 21.54, 0.39, 0.72, oak, 1);
      if (moving) {
        rim(10.09, 0.198, 20.26, 0.045, 0.14, 0xad8244, 3);
      } else {
        rim(10.09, 0.198, 20.26, 0.045, 0.065, gold, 3);
        rim(10.68, 0.199, 21.39, 0.023, 0.032, gold, 3);
        rim(9.77, 0.003, 19.54, 0.012, 0.059, 0xcca867, 3);
        rim(9.66, 0.003, 19.33, 0.011, 0.036, 0xcca867, 3);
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
        -9.65,
        C(a + 0.785) * 13.75,
        1.28,
        18.2,
        1.28,
        oak,
        1,
      );
      for (let k = 0; k < (moving ? 1 : 3); k++)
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
    const x = narrow ? 0 : -3.18,
      u = narrow ? 1.13 : 2.09;
    const sec = window.reel ?? 8;
    function ease(start, len) {
      const k = clip((sec - start) / len);
      return k * k * (3 - 2 * k);
    }
    const macro = 1 - ease(0.32, 1.48);
    const pull =
      0.065 * ease(1.7, 1.1) +
      (narrow ? 0.385 : 0.29) * ease(2.84, narrow ? 1.49 : 1.67) +
      (narrow ? 0.55 : 0.645) * ease(4.93, 2.48);
    const join = (a, b) => a + (b - a) * pull;
    const margin = narrow ? ease(2.82, 0.91) * (1 - ease(5.38, 1.5)) : 0;
    const w =
      0.46 * margin +
      join(u * Math.max(1.41, 1.59 * ratio) * (1 - 0.42 * macro), span);
    camera(
      -0.11 * margin + join(x + u * 0.24 * macro, narrow ? 0 : 1.35),
      join(
        (0.715 + 0.31 * macro) * u,
        narrow ? -1.1 - Math.max(0, (790 - innerHeight) * 0.011) : 1.72,
      ),
      0,
      join(
        -0.57 + 0.76 * ease(0, 2.83) - 0.38 * ease(3.05, 2.48),
        orbitState.y + S(t * 0.28) * 0.027,
      ),
      join(0.055 + 0.3 * macro + 0.14 * ease(3, 1.7), tilt + orbitState.x),
      w,
      w / ratio,
      join(u * (3.2 - 1.42 * macro), 13 / orbitState.zoom),
    );

    box(0, -0.46, 4, 29, 0.89, 13, oak, 1);
    box(0, -0.03, 4, 28, 0.08, 11, 0x184139, 2);
    for (let j = 0; j < 2; j++)
      box(0, 0.02, -1.37 + j * 0.11, 28, 0.02, 0.029, gold, 3);
    for (let i = -1; i <= 1; i++) {
      const drop = sec - (i < 0 ? 3.76 : 4.37);
      if (i && drop < -0.88) continue;
      const descent = clip(1 + drop / 0.88);
      const lift = i ? 1 - descent * descent : 0;
      const bounce =
        i && drop >= 0
          ? Math.abs(S(drop * 18)) * Math.exp(-drop * 10) * 0.15
          : 0;
      piece(
        [31, 9, 32][i + 1],
        x + i * ((i < 0 ? 1.25 : 1.15) + lift * 0.9) * u,
        (0.663 + lift * 2.6 + bounce) * u,
        Math.abs(i) * -0.68,
        u,
        -i * (0.46 + lift * 0.9) + (i ? 0 : PI * (1 - ease(0.86, 1.96))),
        -0.085,
        i * (0.028 + lift * 0.32 + bounce * 0.6),
        0.01,
      );
    }
    // 盖碗、茶托与黄铜边
    for (let i = 0; i < 2; i++) {
      const X = x + (narrow ? (i ? 2.45 : -2.44) : (i ? 2.8 : -3.2) * u),
        Z = narrow ? (i ? -0.98 : 0.16) : i ? -1 : 1.4,
        k = narrow ? 0.54 : i ? 1.23 : 1.24;
      shade(X, Z, 3 * k, 2 * k);
      put(orb, X, 0.14, Z, 2.35 * k, 0.21, 2.35 * k, 0x628b78, 3);
      put(
        cup,
        X,
        0.63 * k + 0.035,
        Z,
        1.51 * k,
        1.12 * k,
        1.51 * k,
        0x92b6a1,
        3,
      );
      put(rod, X, 0.92 * k, Z, 1.61 * k, 0.042, 1.61 * k, gold, 3);
      put(lid, X, 1 * k, Z, 1.54 * k, 0.41, 1.54 * k, 0xb4c9aa, 3);
    }
    roomModel(t, false, narrow);
  }
  function place(i, x, z) {
    let a = (i * PI) / 2;
    return [C(a) * x + S(a) * z, C(a) * z - S(a) * x, a];
  }
  function riverSpot(i, k, n) {
    let cols = n <= 18 ? 6 : n <= 21 ? 7 : n <= 24 ? 6 : Math.ceil(Math.sqrt(n * 1.36)),
      u = Math.min(1.22, 7.5 / cols, (M.open[i].length ? 4.63 : 5.52) / (1.4 * Math.ceil(n / cols)));
    let [x, z, a] = place(
      i,
      ((k % cols) + 0.5) * u * 1.034 - 1.42,
      1.49 + (Math.floor(k / cols) + 0.5) * u * 1.4,
    );
    return { x, z, a, u };
  }
  // 低帧率设备复用同一视角的室内静物颜色缓冲。相机变化即重绘。
  const still = gl.createFramebuffer(),
    colorBuf = gl.createRenderbuffer(),
    depth = gl.createRenderbuffer();
  let saved = "",
    until = 0,
    dimensions = "",
    sceneryTris = 0;
  function backdrop(t, narrow, key, now) {
    if (moving) {
      // 只缓存世界坐标实例，每个角度仍重新投影并做深度测试。
      if (
        !sceneCache ||
        sceneCache.narrow !== narrow ||
        sceneCache.mask !== wallMask()
      ) {
        board();
        roomModel(0, true, narrow);
        sceneCache = {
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
      board();
      roomModel(t, true, narrow);
      return;
    }
    let w = canvas.width,
      h = canvas.height;
    if (saved !== key || now > until) {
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
      board();
      roomModel(t, true, narrow);
      flush();
      sceneryTris = tris - before;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      saved = key;
      until = now + (quietView.matches ? Infinity : verySlow ? 8500 : 3600);
    } else lamps(true, narrow);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, still);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  }
  function table(t, ratio, now) {
    let { y, x, zoom } = orbitState;
    const narrow = ratio < 1;
    const h = canvas.clientHeight, w = h * ratio;
    const wide = ratio > 1.85;
    const inset = narrow ? 104 : wide ? 10 : 60;
    const rackHeight = handHeight(w, h);
    const space = Math.max(h * 0.42, h - rackHeight - inset - (narrow ? 47 : 0));
    const turn = Math.abs(S(2*y));
    const width = Math.max(21.75, (narrow ? 20.3 : wide ? 16.3 : 18.4) * w / space) * (1 + turn * 0.31) / zoom,
      height = width / ratio;
    const center = inset + space / 2 + (narrow ? 8 : -3);
    $(".left").style.top = center + "px";
    const setTableCamera = () => camera(
      0, 0, 0, y,
      Math.min(1.54, (narrow ? 1.29 : wide ? 0.91 : 1.02) + x),
      width, height, wide ? 56 : 44, 0, 1 - 2 * center / h,
    );
    setTableCamera();
    backdrop(
      t,
      narrow,
      [x, y, zoom, width, center, ratio, canvas.width, canvas.height].join(),
      now,
    );
    if (economy && cues.length) {
      polishAt = now + 210;
      clearTimeout(polishTimer);
      polishTimer = setTimeout(() => (dirty = true), 230);
    }
    if (moving || (economy && now < polishAt)) {
      program = simple;
      gl.useProgram(program);
      gl.uniform1i(loc("reed"), 5);
      gl.uniform1f(loc("time"), t);
      lamps(true, narrow);
      setTableCamera();
    }
    put(rod, 0, 0.11, 0, 2.83, 0.22, 2.83, ink, 1);
    put(hoop, 0, 0.23, 0, 2.74, 0.62, 2.74, gold, 3);
    for (let i = 0; i < 4; i++) {
      let [X, Z, a] = place(i, 0, 1);
      put(
        bone,
        X,
        0.242,
        Z,
        0.62,
        0.62,
        0.059,
        i === M.turn ? 0xffcb71 : 0xa4b2a1,
        54 + i,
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
          ((M.mode === "deal" && !deal ? 136 : M.w.length) + 3 - i) / 4,
        );
        const scale = M.open[i].length ? 0.82 : Math.min(1, 14 / Math.ceil(left / 2));
        for (let k = 0; k < left; k++) {
          let [x, z, a] = place(
            i,
            (Math.floor(k / 2) - (Math.ceil(left / 2) - 1) / 2) *
              (scale + 0.022),
            M.open[i].length ? 8.04 : 7.97,
          );
          piece(
            -1,
            x,
            scale * (0.318 + (k % 2) * 0.633),
            z,
            scale,
            a,
            PI / 2,
            0,
            k % 2 ? null : 0,
          );
        }
        if (i && (!M.mode.startsWith("deal") || deal)) {
          hand.forEach((_, k) => {
            let [x, z, a] = place(i, (k - 6) * 1.064, 9.29);
            let b = quietView.matches
              ? 1
              : deal
                ? clip((deal.ms - 194 * Math.floor(k / 4) - 29 * i) / 242)
                : fetch && fetch.seat === i && k === hand.length - 1
                  ? clip(fetch.ms / 248)
                  : 1;
            if (b > 0) {
              let offset = deal ? ((k % 4) - 1.5) * 0.99 : 0;
              piece(
                -1,
                x * b + C(a) * offset * (1 - b),
                0.71 + S(PI * b),
                z * b - S(a) * offset * (1 - b),
                1.04,
                a,
                0.045 + (1 - b) * 1.7,
              );
            }
          });
        }
        river.forEach((t, k) => {
          let { x, z, a, u } = riverSpot(i, k, river.length);
          let recent = M.latest && M.last?.[0] === i && k === river.length - 1;
          if (recent && cast && cast.seat === i && !quietView.matches) {
            let b = clip(cast.ms / 271),
              r = 1 - b,
              [X, Z] = place(
                i,
                ((M.origin?.k ?? 6) - 6) * 0.94 +
                  ((M.origin?.dx || 0) * 15) / innerWidth,
                9.25 + clip(((M.origin?.dy || 0) * 13) / innerHeight, -3, 0),
              );
            let bounce =
              cast.ms < 271
                ? 0
                : Math.abs(S(((cast.ms - 271) * PI) / 60)) *
                  0.28 *
                  Math.exp(-(cast.ms - 271) / 54);
            piece(
              t,
              x * b + X * r,
              u * 0.315 + 4 * S(b * PI) + r + bounce,
              z * b + Z * r,
              u + r * 0.21,
              a,
              (-b * PI) / 2,
              S(b * PI) * 0.26,
            );
          } else piece(t, x, 0.315 * u, z, u, a, -PI / 2);
          if (recent) box(x, 0.014, z, 1.12 * u, 0.022, 1.47 * u, gold, 3, a);
        });
        const sets = M.open[i],
          sum = sets.flat().length,
          u = Math.min(0.733, 12.8 / (sum + sets.length * 0.32));
        let k = 0;
        sets.forEach((set, j) => {
          for (let t of set) {
            let [x, z, a] = place(
              i,
              (k++ + j * 0.32 - sum / 2 + 0.5) * u * 1.045,
              6.785,
            );
            let cue = cues.find((f) => f.group === set);
            if (cue && cue.u < 0.73) continue;
            const f = cue && !quietView.matches ? clip((1 - cue.u) / 0.27) : 0;
            const idx = k - 1 - sets.slice(0, j).flat().length,
              mid = (idx - (set.length - 1) / 2) * 1.65;
            piece(
              set.closed ? -1 : t,
              x * (1 - f) + mid * f,
              0.316 * u + 1.73 * f + 0.58 * S(f * PI),
              z * (1 - f) + f,
              u + (1.55 - u) * f,
              a * (1 - f),
              (set.closed ? PI / 2 : -PI / 2) * (1 - f) - 0.52 * f,
            );
          }
        });
      }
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
  }

  let hits = [],
    economy = false,
    verySlow = false,
    slow = 0,
    last = 0,
    lastDraw = 0,
    frames = 0;
  function rack(now, w, h, result, extra = 0) {
    let tiles = result ? result.faces : M.h[0],
      n = tiles.length;
    const big = !result && orbitState.large && w < 700 && innerHeight > w;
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
        ? Math.max(8.52, (w / h) * 3.92)
        : Math.max(16.1, (w / h) * 2.33);
    let zoom = result ? result.zoom : clip(orbitState.zoom, 0.91, 1.021);
    let dist = (result ? 39 : big ? 12 : 21) / zoom;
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
      box(0, -0.01, 0, 60, 0.034, 2.86, 0x15453b, 2);
      box(0, 0.018, 1.28, 60, 0.028, 0.035, gold, 3);
      if (big && n > 7) {
        box(0, 0.6, -1.46, 11, 1.19, 1.53, oak, 1);
        box(0, 1.21, -1.46, 11, 0.04, 1.46, 0x215444, 2);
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
          (!result && M.drawn && k === n - 1 ? 0.175 : 0),
        y = 0.69,
        z = 0;
      let base = 0;
      if (big) {
        x = ((k % 7) - (Math.min(7, n) - 1) / 2) * 1.045;
        if (k < 7 && n > 7) {
          base = 1.24;
          y += base;
          z = -1.42;
        }
      }
      const lift = !result && held?.k === k;
      let sel = !result && M.sel === k;
      const turn = result
        ? 0
        : -x * (big ? 0.028 : 0.013) + 0.014 * S(k * 22.3);
      if (!result) {
        z += x * x * (big ? 0.018 : 0.009) + 0.022 * C(k * 4);
        y += 0.016;
        if (big && M.drawn && k === n - 1) x += 0.16;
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
            : draw && k === n - 1 && M.drawn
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
                : 0.081 + 0.018 * C(17 * k)) +
          (1 - b) * PI,
        roll = 0.08 * S(PI * b) + (lift ? -0.09 : 0);
      piece(
        t,
        x + (1 - b) * (deal ? 0 : 0.124),
        y + S(b * PI) * 0.187,
        z - (1 - b) * 0.85,
        1 - 0.16 * (1 - b),
        angle,
        tilt,
        roll,
        result ? null : base,
      );
      if (!result) hits.push({ x, y, z, k, basis: axes(angle, tilt, roll) });
    });
    if (!result) handView = { ...view, w, h, height: (span * h) / w };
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
    if (!handView) return;
    let { b, eye, width, height, dist, w, h } = handView;
    y += innerHeight - canvas.getBoundingClientRect().bottom;
    const X = (x / w - 0.5) * width,
      Y = (0.5 - (y - innerHeight + h) / h) * height;
    if (y < innerHeight - h) return;
    const d = eye.map((_, i) => b[i] * X + b[i + 3] * Y - b[i + 6] * dist);
    let best = Infinity,
      index;
    for (let o of hits) {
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
    [..."中国麻将"].forEach((v, i) => pen.fillText(v, i * 128 + 64, 68, 124));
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
      ? Math.min(0.526 * w, h * 0.31)
      : Math.min(w * 0.18, h * 0.264);
  }
  function render(now) {
    let w = innerWidth,
      h = canvas.clientHeight,
      ratio = w / h;
    const pose = [orbitState.x, orbitState.y, orbitState.zoom].join();
    const changed = pose !== previous;
    previous = pose;
    moving = !!page && economy && changed && !modal.open;
    if (moving) {
      clearTimeout(settle);
      settle = setTimeout(() => (dirty = true), 125);
    }
    const px = page
      ? moving
        ? Math.min(
            devicePixelRatio + 0.2,
            Math.sqrt((verySlow ? 137000 : 445000) / w / h),
          )
        : Math.min(
            Math.max(1.3, devicePixelRatio),
            economy ? 2.5 : 3,
            Math.sqrt((economy ? 1900000 : 3700000) / w / h),
          )
      : Math.min(
          Math.max(1.19, devicePixelRatio * 1.18),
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
    gl.uniform1i(loc("wood"), 1);
    gl.uniform1i(loc("wool"), 2);
    tris = 0;
    tickCues(now);
    let t = quietView.matches ? 0 : now / 1000;
    gl.uniform1f(loc("time"), t);
    gl.uniform2f(loc("size"), W, H);
    if (!page && (window.reel ?? 8) > 6 && $("#plaque"))
      plaque($("#plaque"), t, W, H);
    let res = $("#showTiles");
    if (res && modal.open) {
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
    if (page) table(t, ratio, now);
    else {
      saved = "";
      cover(t, ratio);
    }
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
    frames++;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || window.loadingSet) return;
    if (software && !page && !dirty && window.reel == null) return;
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
    lastDraw = now;
    dirty = false;
    render(now);
  }
  function begin() {
    new MutationObserver(() => (dirty = true)).observe(document.body, {
      childList: true,
    });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      studio.ok = false;
      document.body.classList.add("flat");
      if (page) showM();
    });
    canvas.addEventListener("webglcontextrestored", () => location.reload());
    addEventListener("resize", () => (dirty = true));
    requestAnimationFrame(frame);
  }
  return {
    ok: true,
    begin,
    render,
    ray,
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
})();
