// 坐标以棋格为单位，Y 轴向上。相机基向量同时用于投影与拾取。
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]),
  dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0),
  cross = (a, b) =>
    a.map(
      (_, i) =>
        a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3],
    ),
  unit = (a) => a.map((v) => v / Math.hypot(...a)),
  { sin, cos, PI, abs } = Math,
  rad = PI / 180,
  xyz = (i, y = 0) => [X(i) - 4, y, Y(i) - 4.5],
  mix = (a, b, t) => a + (b - a) * t,
  sat = (x) => clampView(x, 0, 1),
  ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
function lens(target, rot, tilt, d, f, x, y) {
  const a = rot * rad,
    b = tilt * rad,
    r = [cos(a), 0, -sin(a)],
    v = [sin(a) * sin(b), cos(b), cos(a) * sin(b)],
    u = cross(v, r),
    eye = add(target, v, d);
  return {
    eye,
    r,
    u,
    v,
    f,
    x,
    y,
    project(p) {
      let w = add(p, eye, -1),
        z = -dot(w, v);
      return [x + (dot(w, r) * f) / z, y - (dot(w, u) * f) / z];
    },
    ray(px, py) {
      return add(add(v, r, (x - px) / f), u, (py - y) / f).map((n) => -n);
    },
  };
}
const vertex =
  `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 col;
layout(location=2) in vec3 norm;
layout(location=3) in vec3 uv;
uniform vec3 eye,rt,up,vw,offset;
uniform vec4 proj,pose;
uniform float glyphId,tm;
out vec3 p,c,n,q;
void ma` +
  `in(){
 mat3 turn=mat3(pose.x,pose.y,0.,-pose.y,pose.x,0.,0.,0.,1.);
 p=offset+turn*pos*pose.z;
 n=turn*norm;
 c=col;q=uv;
 if(q.z==8.){
   float wind=sin(tm*1.47+p.z*.63+p.x*.48)+.35*sin(tm*3.2-p.x);
   p.x+=wind*(.014+.009*max(p.y,0.)+.055*uv.x);
   p.y+=.035*uv.x*sin(tm*2.4+p.x*2.);
 }
 if(q.z==18.){
   float beat=sin(tm*8.+glyphId)*smoothstep(-.7,.2,sin(tm*1.74+glyphId));
   p.y+=abs(pos.x)*pose.z*beat*.64;
   p.x-=pos.x*pose.z*beat*beat*.18;
 }
 if(q.z==7. && norm.y<.5){
   p.x+=uv.y*.043*sin(tm*5.-uv.y*9.+floor(uv.x));
   p.z+=uv.y*.065*sin(tm*6.-uv.y*13.+pos.x*5.);
 }
 if(q.z==3.)q.xy=(vec2(6.+mod(glyphId-1.,2.),floor((glyphId-1.)/2.))+q.xy)/8.;
 // 降低相机与棋盘之间的前景，避免旋转时遮住近侧棋子。
 if((q.z>=4.&&q.z<=8.||q.z==0.)&&eye.y>8.&&!(q.z==8.&&p.x>14.&&eye.z>27.)){
 float nearSide=smoothstep(5.6,7.1,dot(p.xz,normalize(eye.xz)));
 p.y=mix(p.y,min(p.y,.035),nearSide);}
 vec3 a=p-eye;float z=-dot(a,vw);
 gl_Position=vec4(vec2(dot(a,rt),dot(a,up))*proj.xy+proj.zw*z,z*1.002-.2,z);
}`;
const fragment =
  `#version 300 es
precision highp float;
in vec3 p,c,n,q;
uniform sampler2D ink,dust,mirror,plank,relief,trimTex,trimMap;
uniform vec3 offset;
uniform highp sampler2DShadow sun;
uniform vec2 screen;
uniform vec3 eye,flash,accent;
uniform float tm,glyphId;
uniform vec4 pose;
out vec4 result;
float noise2(vec2 v){return textureLod(dust,v/256.,0.).r;}
float fb(vec2 v){return textureLod(dust,v/32.,0.).g;}
void ma` +
  `in(){
 vec3 V=normalize(eye-p),N=length(n)>.1?normalize(n):normalize(cross(dFdx(p),dFdy(p)));
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.62,1.,-.48)),base=c;
 float k=round(q.z),alpha=1.,shine=.08;
 vec2 st=p.xz+p.y*vec2(.38,1.7);


 // 盘上冲击波、聚气、解围、拒绝、烟柱
 if(k==18.){result=vec4(c,1.);return;}
 if(k>=12.){
 vec2 d=q.xy*2.-1.;
 float r=length(d),u=pose.w;
 float a=atan(d.y,d.x+.00001);
 float m=fb(d*4.+u*2.);
 float w=abs(r-.76+.078*(m-.5));
 if(k==12.){
 float rays=pow(.5+.5*sin(27.*a+m*4.),8.);
 alpha=(.56+.49*m)*exp(-w*28.)+.94*exp(-r*2.7)+rays*max(0.,1.-r)*.86;
 base=mix(c,vec3(1.,.98,.72),exp(-w*38.)+.6*exp(-r*6.));
 }else if(k==13.){
 float arc=sin(3.*a+9.*r+u*5.);
 alpha=exp(-w*39.)+.85*pow(max(0.,arc),4.)*smoothstep(0.,.35,r)*(1.-smoothstep(.37,.98,r))+.39*exp(-r*2.);
 base+=vec3(.54,.59,.19)*exp(-w*48.);
 }else if(k==14.){
 alpha=(1.-smoothstep(.09,.24,abs(abs(d.x)-abs(d.y))))*(1.-smoothstep(.79,.92,r));
 }else if(k==15.){
 float v=abs(d.x);
 alpha=(1.-q.y)*(.92*exp(-v*4.)+.58*pow(m,3.)+.29*pow(.5+.5*sin(d.x*52.),6.))*(1.-smoothstep(.58,1.,v));
 base+=.55*exp(-v*9.);
 }else{
 alpha=smoothstep(.25,.74,m)*(1.-smoothstep(.12,1.,r));
 }
 result=vec4(base,clamp(alpha*u,0.,1.));return;
 }
 if(k>8.5){
 float r=length(q.xy*2.-1.);
 if(k<9.5)alpha=c.r>.98?exp(-4.8*r*r):.79*(1.-smoothstep(.44,1.,r));
 else if(k<10.5){
 alpha=smoothstep(.76,.84,r)*(1.-smoothstep(.94,1.,r));
 if(c.g<.4&&c.r<.1){
 alpha+=1.-smoothstep(.38,.56,r);
 base=mix(base,vec3(1.,.83,.42),smoothstep(.34,.49,r));
 }else base+=.23*(1.-q.y);
 }
 else alpha=pow(max(0.,1.-r*r),2.)*fb(st*.63+tm*.06);
 result=vec4(base,alpha*pose.w);return;}
 if(k>=1.&&k<=3.){
 bool top=k==1., face=k==3., token=face||(k==2.&&glyphId>0.);
 bool dark=glyphId<=7., metal=k==2.&&c.r>.9;
 vec3 local=(p-offset)/pose.z;
 vec2 uv=top?p.xz/10.7+.5:token?local.xz*.22+glyphId*vec2(.371,.219):
 (abs(p.x)>abs(p.z)-.5?p.xz:p.zx)*.143+p.y*.21;
 float v=top||token?texture(plank,uv).r:texture(trimTex,uv).r;
 vec3 pores=top||token?texture(relief,uv).rgb:texture(trimMap,uv).rgb;
 if(metal){
   vec2 m=token?local.xz:p.xz;
   float patina=fb(m*17.);
   v=.52+.16*(patina-.5);
   pores=vec3(.5,.5,.56-.24*patina);
 }
 float rim=min(4.65-abs(p.x),5.15-abs(p.z));
 float wear=token?smoothstep(.31,.41,length(local.xz)):top?1.-smoothstep(.0,.38,rim):smoothstep(3.6,4.8,min(abs(p.x),abs(p.z)));
 float rough=clamp((top?.46:metal?.39:.36)+.45*(pores.b-.5)-.085*wear,.23,.68);
 base=(top?vec3(.794,.622,.424):face?vec3(.989,.833,.585):
 metal?vec3(.686,.464,.213):token?(dark?vec3(.174,.116,.083):vec3(.491,.147,.064)):vec3(.357,.139,.067));
 base*=1.+(v-.52)*(face?.66:top?.93:1.39)+.11*wear;
 if(top&&c.r<.9)base*=.62+.38*smoothstep(0.,.19,rim);
 vec2 bump=(pores.rg-.5)*vec2(.28,-.28);
 if(top||face){
 vec3 dye=texture(ink,q.xy).rgb;
 float cut=clamp(1.-dye.g,0.,1.);
 vec2 du=vec2(face?.00096:.00049,0.);
 vec2 slope=vec2(texture(ink,q.xy+du).g-texture(ink,q.xy-du).g,
 texture(ink,q.xy+du.yx).g-texture(ink,q.xy-du.yx).g);
 bump-=slope*(face?.68:.52);
 base=mix(base,vec3(max(0.,dye.r-dye.g),.042*cut,.012*cut)+.038,cut);
 if(top&&c.r>.9){
 float r=length(fract(q.xy*vec2(2048./96.)-vec2(0.,1728./96.))-.5);
 base=mix(vec3(.184,.081,.036),vec3(1.,.814,.504),cut);
 if(r>.44)base=vec3(.69,.48,.25);
 }
 rough+=.12*cut;
 }
 N=normalize(N+vec3(bump.x,0.,bump.y));
 float nh=max(0.,dot(N,normalize(V+L))),nv=max(.0,dot(N,V));
 float a2=pow(rough,4.);
 float dist=a2/pow(1.+nh*nh*(a2-1.),2.);
 float f0=metal?.49:.04;
 shine=(f0+(1.-f0)*pow(1.-nv,5.))*(.05+.074*dist);
 base+=min(.38,shine)*(metal?vec3(1.,.78,.44):vec3(1.,.95,.87));
 shine=0.;
 }else if(k==4.||k==5.){
 vec3 face=abs(normalize(cross(dFdx(p),dFdy(p))));
 vec2 uv=face.y>max(face.z,face.x)?p.xz:vec2(face.x>face.z?p.z:p.x,p.y);
 uv+=fb(st*.76)*.18;
 float m=fb(uv*1.37),h=fb(uv*6.+m),fleck=noise2(uv*98.);
 float stratum=fb(uv*vec2(2.,17.)+m*1.7);
 float seam=abs(fb(uv*vec2(4.,1.)+h*.34)-.48);
 float wet=fb(uv*vec2(9.,.74));
 float crack=smoothstep(.007,.041,seam);
 base*=.21+.53*m+.39*h+.32*fleck+.53*stratum;
 if(k==5.){
 base*=mix(.69,1.09,crack)*(.78+.37*wet);
 float moss=smoothstep(.63,.93,N.y*.28+.61*m+.32*h+.18*fleck);
 base=mix(base,vec3(.221,.298,.125)*(.22+1.35*h+.4*fleck),moss);
 N=normalize(mix(N,normalize(cross(dFdx(p),dFdy(p))),.46));
 }else{
 base*=.64+.39*smoothstep(0.,.09,min(q.y,q.x)*(1.-q.y)*(1.-q.x)*5.);
 base=mix(base,vec3(.22,.285,.096),smoothstep(.63,.83,m*.7+h*.3+.15*(1.-q.y)));
 }
 base*=.55+.48*smoothstep(-1.68,-1.13,p.y);
 N=normalize(N+vec3(h-.5,stratum-.5,wet-.5)*.54);
 shine=.04+.15*(1.-wet);
 if(k==4.&&abs(p.z)<5.76&&abs(p.x)<5.26){
 float edge=max(abs(p.x)-4.94,abs(p.z)-5.44);
 base*=.47+.58*smoothstep(-.02,.21,edge);
 base+=.12*smoothstep(.63,.86,h+.26*fleck)*smoothstep(.1,.25,edge);
 shine+=.24*h;
 }
 }else if(k==6.){
 vec2 w=p.xz;
 float a=fb(w*.56+tm*.035),channel=abs(w.x+1.4*sin(w.y*.72+a));
 vec2 flow=vec2(w.x*2.4+a*2.,w.y*11.-tm*2.6+a*5.+channel*.69);
 float b=fb(flow),e=fb(flow*1.7+vec2(tm*.45,0.));
 vec2 drop=w-vec2(-3.52,-8.19);
 float rip=length(vec2(max(abs(drop.x)-.84,0.),drop.y))+.19*(a-.5)+.11*(e-.5);
 float crest=cos(12.*rip-5.6*tm+e*1.4)*exp(-rip*.56);
 N=normalize(vec3((b-.5)*.54,1.,(e-.5)*.63+.29*crest));
 float bank=abs(abs(w.x)-9.);
 float shallow=1.-smoothstep(.13,1.47,min(bank,8.6-channel)+a-.41);
 vec2 bed=w+N.xz*.58;
 vec3 pool=mix(vec3(.024,.135,.163),vec3(.129,.415,.391),smoothstep(.23,.86,a+.084*sin(w.y+channel)));
 if(shallow>0.)pool=mix(pool,vec3(.43,.438,.274)*(.16+.82*fb(bed*4.)+.55*fb(bed*21.)),shallow);
 vec3 env=texture(mirror,gl_FragCoord.xy/screen+N.xz*vec2(.046,.127)).rgb;
 float fres=pow(1.-max(0.,dot(V,N)),2.);
 base=mix(pool,env,.26+.69*fres)+vec3(.13,.19,.19)*(b+e-.8);
 base*=.44+.65*smoothstep(0.,.73,bank);
 base+=vec3(1.,.97,.81)*smoothstep(.806,.984,b+.21*(e-.5));
 base=mix(base,vec3(.89,.98,.94),clamp((b+e+.36)*exp(-rip*.97)+.46*max(0.,crest),0.,1.));
 shine=.78;
 }else if(k==7.){
 float u=fract(q.x),v=q.y;
 float lane=floor(q.x);
 float travel=(n.y>.5?(p.z+9.83)*.41:v)-tm*(.94+.106*sin(lane*2.4));
 float x=p.x+.047*sin(8.*travel+lane)*v;
 float sheet=fb(vec2(x*4.2,travel*3.6));
 float strand=fb(vec2(x*26.,travel*6.2+lane));
 float froth=fb(vec2(x*13.,travel*17.));
 float aeration=smoothstep(.16,1.,v);
 float light=.52*sheet+.29*strand+.19*froth;
 if(n.y<.5){
 float edge=min(u,1.-u)+.38*(strand-.54)+aeration*.32*(froth-.5);
 alpha=smoothstep(-.09,.24,edge)*(.38+.61*light+.19*aeration);
 base=mix(vec3(.28,.46,.49),vec3(1.09,1.13,1.11),smoothstep(.21,.8,light+.16*aeration));
 }else{
 base=mix(vec3(.07,.25,.25),vec3(.88,.99,.98),smoothstep(.18,.8,light)*(.34+.72*v*v));
 }
 }else if(k==8.)base*=.6+.58*fb(st*14.)+.33*noise2(st*54.);
 else if(k==0.){
 float fleck=fb(vec2(st.x*33.,p.y*.83));
 base*=.76+.38*fleck+.12*noise2(st*63.);
 shine=.21;
 }
 vec3 lit=base*(vec3(.53,.61,.65)+vec3(.59,.52,.39)*max(0.,dot(N,L)));
 lit+=vec3(1.,.93,.72)*shine*pow(max(0.,dot(normalize(L+V),N)),k==6.?95.:36.);
 vec2 coord=.5+(p.xz+p.y*vec2(.62,.48))/34.;
 if(max(abs(coord.x-.5),abs(coord.y-.5))<.49){
 float shadow=texture(sun,vec3(coord,.5-(p.y+.047)/38.));
 vec2 d=vec2(.0012,.00064);
 for(int i=0;i<4;i++){
 shadow+=texture(sun,vec3(coord+d,.5-(p.y+.067)/38.));
 d=vec2(-d.y,d.x);
 }
 lit*=mix(vec3(.49,.596,.68),vec3(1.),shadow*.2);
 if(k==7.)lit=mix(lit,base,.72);
 if(k==6.)lit=mix(lit,base,.61);
 }
 if(k==0.||k==4.){
 vec3 t=vec3(abs(p.x-3.36),p.y-.02,abs(p.z+10.14));
 float l=length(t-vec3(1.49,1.78,1.49));
 lit+=vec3(.97,.37,.056)*exp(-l*3.5);
 lit*=1.-.52*exp(-5.*length(t-vec3(1.21,.26,1.21)));
 }
 if(k==0.&&c.r>1.)lit=c*(.94+.06*sin(tm*5.+p.x));
 float range=length(p-flash);
 if(accent.r>0.&&accent.b<0.){
 float power=-accent.b;
 lit*=1.-power*smoothstep(.45,5.6,range)*vec3(.51,.79,.81);
 lit+=vec3(.73,.021,.001)*power*exp(-range*.39);
 }else lit+=accent*exp(-.68*range);
 float dist=length(p.xz);
 if(k==8. && p.x>16.)dist=10.;
 float fog=1.-exp(-max(0.,dist-11.)*.036-max(0.,dist-14.)*.075*exp(-.28*max(0.,p.y+1.)));
 fog+=.23*smoothstep(10.,19.,length(p.xz))*fb(st*.29+tm*.035);
 result=vec4(mix(lit,vec3(.74,.843,.806),min(1.,fog)),alpha);
}`;
function surfaceBook(g, changed) {
  const lettering=g.createTexture();
  const sheet = document.createElement("canvas");
  const res=navigator.hardwareConcurrency>2&&g.getParameter(g.MAX_TEXTURE_SIZE)>=4096?2:1;
  sheet.width = sheet.height = 2048*res;
  const pen = sheet.getContext("2d");
  function bindTex(id, size, src) {
    g.activeTexture(g.TEXTURE0 + id);
    g.bindTexture(g.TEXTURE_2D, id?g.createTexture():lettering);
    if (id)
      g.texImage2D(
        g.TEXTURE_2D,
        0,
        g.RG8,
        size,
        size,
        0,
        g.RG,
        g.UNSIGNED_BYTE,
        src,
      );
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  }
  const noise = new Uint8Array(131072);
  for (let i = 0; i < 65536; i++) noise[i * 2] = Math.random() * 256;
  for (let i = 0; i < 65536; i++) {
    let tot = 0;
    for (let s of [1, 2, 4, 8]) {
      let x = i % 256,
        y = i >> 8,
        a = (x % s) / s,
        b = (y % s) / s;
      const at = (u, v) =>
        noise[
          2 *
            (((y - (y % s) + v * s) % 256) * 256 +
              ((x - (x % s) + u * s) % 256))
        ];
      tot +=
        (mix(mix(at(0, 0), at(1, 0), a), mix(at(0, 1), at(1, 1), a), b) * s) /
        15;
    }
    noise[i * 2 + 1] = tot;
  }
  bindTex(1, 256, noise);
  function print() {
    let t = pen;
    t.setTransform(res,0,0,res,0,0);
    t.fillStyle = "#ffffff";
    t.fillRect(0, 0, 2048, 2048);
    t.scale(160, 160);
    t.translate(0.65, 0.65);
    t.textAlign = "center";
    t.textBaseline = "middle";
    let path = new Path2D("M0 0H8V9H0Z M3 0L5 2M5 0L3 2M3 9L5 7M5 9L3 7");
    for (let i = 1; i <= 8; i++) {
      path.moveTo(0, i);
      path.lineTo(8, i);
      if (i < 8) {
        path.moveTo(i, 0);
        path.lineTo(i, 4);
        path.moveTo(i, 5);
        path.lineTo(i, 9);
      }
    }
    for (let j of [19, 25, 64, 70, 27, 29, 31, 33, 35, 54, 56, 58, 60, 62])
      for (let x of [-1, 1])
        for (let y of [-1, 1])
          if (X(j) + x >= 0 && X(j) + x <= 8) {
            path.moveTo(X(j) + x * 0.2, Y(j) + y * 0.06);
            path.lineTo(X(j) + x * 0.07, Y(j) + y * 0.06);
            path.lineTo(X(j) + x * 0.07, Y(j) + y * 0.2);
          }
    t.lineJoin="round";
    t.lineWidth=.034;
    t.strokeStyle="#230000";
    t.stroke(path);
    t.lineWidth=.054;
    t.strokeRect(-.115,-.115,8.23,9.23);
    // 河心一方山字朱文小印
    t.strokeStyle="#810000";
    t.lineWidth=.026;
    t.strokeRect(3.823,4.315,.354,.37);
    t.lineWidth=.037;
    t.stroke(new Path2D("M3.898 4.422V4.604H4.102V4.417 M4.003 4.369V4.602"));
    t.font = '125px "Ma Shan Zheng",serif';
    t.save();
    t.scale(1 / 160, 1 / 160);
    t.fillStyle="#610000";
    [..."楚河汉界"].forEach((v, i) =>
      t.fillText(v, [1.23, 2.48, 5.52, 6.77][i] * 160, 725),
    );
    t.restore();
    t.setTransform(res,0,0,res,0,0);
    t.fillStyle="#000000";
    t.font='bold 69px "Ma Shan Zheng",serif';
    for(let i=0;i<9;i++){
      t.fillText(i+1,i*96+48,1781,67);
      t.fillText(han[8-i],i*96+48,1872,74);
    }
    [...glyphs].forEach((v, i) => {
      t.save();
      t.translate(1664 + (i % 2) * 256, 128 + Math.floor(i / 2) * 256);
      t.fillStyle = "#ffffff";
      t.fillRect(-128, -128, 256, 256);
      t.strokeStyle = t.fillStyle = i < 7 ? "#080000" : "#ad0000";
      for (let r of [104, 114]) {
        t.lineWidth = r === 104 ? 5 : 2;
        t.beginPath();
        t.arc(0, 0, r, 0, 2 * PI);
        t.stroke();
      }
      t.font = 'bold 168px "Ma Shan Zheng",serif';
      if(v==="砲"){
        t.fill(new Path2D("M-93 -39L-29 -52L-21 -37L-50 -31Q-68 12 -97 24L-75 -25L-92 -22Z M-77 5L-31 -7L-25 3L-32 47L-47 50L-45 40L-63 44L-67 53L-78 48Z M-62 15L-61 31L-46 27L-44 10Z"),"evenodd");
        t.beginPath();t.rect(-22,-92,126,184);t.clip();
        t.fillText("炮",-.5,9,174);
      }else t.fillText(v, 0, 9, 181);
      t.restore();
    });
    bindTex(0, 2048, sheet);changed();
  }
  print();
  document.fonts.load('70px "Ma Shan Zheng"').then(print);
}
function workshop(canvas) {
  const g = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!g) throw Error("需要 WebGL 2");
  const pr = g.createProgram();
  for (const [type, src] of [
    [g.VERTEX_SHADER, vertex],
    [g.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = g.createShader(type);
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(sh));
    g.attachShader(pr, sh);
  }
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS))
    throw Error(g.getProgramInfoLog(pr));
  g.useProgram(pr);
  const slot = {};
  for (let key of "plank relief trimTex trimMap ink dust eye rt up vw offset proj pose glyphId tm flash accent sun mirror screen".split(
    " ",
  ))
    slot[key] = g.getUniformLocation(pr, key);
  g.uniform1i(slot.dust, 1);
  let revision=0;
  surfaceBook(g,()=>revision++);
  window.woodReady=Promise.all(stock.map((url,i)=>{
    const tex=g.createTexture(), unit=6+i;
    g.uniform1i(slot[["plank","relief","trimTex","trimMap"][i]],unit);
    g.activeTexture(g.TEXTURE0+unit);
    g.bindTexture(g.TEXTURE_2D,tex);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([132,128,128,255]));
    const img=new Image();
    img.src=url;
    return img.decode().then(()=>{
    g.activeTexture(g.TEXTURE0+unit);
    g.bindTexture(g.TEXTURE_2D,tex);
    let src=img;
    const limit=Math.min(navigator.hardwareConcurrency<=2?1024:4096,g.getParameter(g.MAX_TEXTURE_SIZE));
    if(img.width>limit){
      src=document.createElement("canvas");
      src.width=src.height=limit;
      src.getContext("2d").drawImage(img,0,0,limit,limit);
    }
    if(i%2)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
    else g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,src);
    g.generateMipmap(g.TEXTURE_2D);
    revision++;});
  }));
  g.enable(g.DEPTH_TEST);
  g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
  g.clearColor(0.82, 0.89, 0.86, 1);
  let pts = [],
    idx = [],
    seed = 932;
  const rnd = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function mesh() {
    const vao = g.createVertexArray(),
      count = idx.length;
    g.bindVertexArray(vao);
    for (const [target, data] of [
      [g.ARRAY_BUFFER, new Float32Array(pts)],
      [g.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx)],
    ]) {
      g.bindBuffer(target, g.createBuffer());
      g.bufferData(target, data, g.STATIC_DRAW);
    }
    for (let i = 0; i < 4; i++) {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, 3, g.FLOAT, false, 48, i * 12);
    }
    pts = [];
    idx = [];
    const draw = (place = [0, 0, 0], s = 1, angle = 0, id = 0, opacity = 1) => {
      g.bindVertexArray(vao);
      g.uniform3fv(slot.offset, place);
      g.uniform4f(slot.pose, cos(angle), sin(angle), s, opacity);
      g.uniform1f(slot.glyphId, id);
      g.drawElements(g.TRIANGLES, count, g.UNSIGNED_INT, 0);
    };
    draw.raw = () => {
      g.bindVertexArray(vao);
      g.drawElements(g.TRIANGLES, count, g.UNSIGNED_INT, 0);
    };
    return draw;
  }
  function patch(w, h, col, k, fn) {
    let base = pts.length / 12;
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        let u = i / w,
          v = j / h,
          a = base + j * (w + 1) + i,
          b = a + w + 1;
        let [p, n = [0, 0, 0], uv = [u, v], c = col] = fn(u, v, i, j);
        pts.push(...p, ...c, ...n, ...uv, k);
        if (i < w && j < h) idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  const gold = [0.94, 0.68, 0.31],
    wood = [0.44, 0.205, 0.099],
    rock = [0.34, 0.39, 0.34],
    roof = [0.175, 0.26, 0.26],
    red = [0.64, 0.15, 0.06];
  function box(x, y, z, w, h, l, col, k = 0) {
    const pt = (u, v, t) => [
      x + w * (u - 0.5),
      y + h * (v - 1),
      z + l * (t - 0.5),
    ];
    patch(1, 1, col, k, (u, v) => [pt(u, 1, v)]);
    for (let i of [0, 1]) {
      patch(1, 1, col, k, (u, v) => [pt(u, v, i)]);
      patch(1, 1, col, k, (u, v) => [pt(i, v, u)]);
    }
  }
  function ring(x, y, z, r, h, col, k = 0, m = 12) {
    patch(m, 1, col, k, (u, v) => [
      [x + r * cos(u * 2 * PI), y + v * h, z + r * sin(u * 2 * PI)],
    ]);
  }
  // 分段车床轮廓，凹槽、铜圈、肩和底足各自变法线。
  let profile = [
    [0.35, 0.003],
    [0.39, 0.013],
    [0.424, 0.051],
    [0.429, 0.084],
    [0.425, 0.106],
    [0.427, 0.19],
    [0.43, 0.21],
    [0.42, 0.24],
    [0.39, 0.269],
    [0.365, 0.274],
    [0.356, 0.265],
    [0.35, 0.261],
  ];
  for (let j = 1; j < profile.length; j++) {
    const [r, y] = profile[j - 1],
      [s, h] = profile[j];
    patch(
      96,
      1,
      j === 4 || j === 9
        ? gold
        : j < 3
          ? [0.49, 0.25, 0.12]
          : [0.82, 0.58, 0.31],
      2,
      (u, v) => {
        const a = u * PI * 2,
          w = mix(r, s, v);
        return [
          [w * cos(a), mix(y, h, v), w * sin(a)],
          unit([(h - y) * cos(a), r - s, (h - y) * sin(a)]),
        ];
      },
    );
  }
  for (let y of [0.003, 0.261])
    patch(96, 1, wood, y > 0.1 ? 3 : 2, (u, v) => {
      const x = v * cos(2 * PI * u),
        z = v * sin(2 * PI * u);
      return [
        [x * 0.35, y, z * 0.35],
        [0, 1, 0],
        [0.5 + 0.49 * x, 0.5 + 0.49 * z],
      ];
    });
  const tokenMesh=mesh(), man=(p,s,a,id)=>tokenMesh(p,s,a,id+1);
  function plane(col, k) {
    patch(1, 1, col, k, (u, v) => [[u - 0.5, 0, v - 0.5]]);
    return mesh();
  }
  const shadow = plane([0.095, 0.04, 0.014], 9),
    marks = [
      gold,
      [0.03, 0.37, 0.33],
      [1, 0.16, 0.04],
      [1, 0.98, 0.64],
      [0.12, 0.22, 0.23],
    ].map((c) => plane(c, 10));
  // 连续斜肩与包边
  function bevel(w,y,d,h,col,k){
    for(let a of [-1,1])for(let flip of [0,1])
      patch(1,1,col,k,(u,v)=>{
       let r=w+d*v,x=(r+(flip?.5:0))*(2*u-1),z=a*(r+(flip?0:.5));
       return [flip?[z,y-v*h,x]:[x,y-v*h,z]];
      });
  }
  bevel(5.12,-.375,.09,.07,[.53,.55,.49],4);
  const rimWood = [.36,.142,.071], brass = [.93,.655,.32];
  // 榫框连续截面，从内唇到下沿。
  bevel(4.65,0,.045,-.058,rimWood,2);
  bevel(4.695,.058,.038,-.008,brass,2);
  bevel(4.733,.066,.134,-.012,rimWood,2);
  bevel(4.867,.078,.047,.018,wood,2);
  bevel(4.914,.060,.031,.062,rimWood,2);
  bevel(4.945,-.002,0,.172,rimWood,2);
  bevel(4.945,-.174,-.032,.042,wood,2);
  bevel(4.913,-.216,.032,.027,brass,2);
  bevel(4.945,-.243,0,.05,rimWood,2);
  bevel(4.945,-.293,-.06,.032,rimWood,2);
  box(0,-1.08,0,10.12,1.36,11.1,rock,4);
  box(0, -0.42, 0, 10.24, 0.19, 11.26, rock, 4);
  box(0, -0.39, 0, 10.38, 0.17, 11.4, [0.53, 0.54, 0.46], 4);
  patch(1, 1, wood, 1, (u, v) => [
    [(u - 0.5) * 9.3, 0, (v - 0.5) * 10.3],
    [0, 1, 0],
    [(1 + u * 1486) / 2048, (1 + v * 1646) / 2048],
  ]);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      // 齐平铜角，短边收口，铆钉单独起弧。
      for(let flip of [0,1]){
        patch(1,1,brass,2,(u,v)=>{
          let r=4.74+.12*v, t=r-u*(.66-.08*v);
          return [[i*(flip?r:t),.071+.011*v,j*(.5+(flip?t:r))]];
        });
        for(let n of [.21,.49]){
          let x=i*(4.8-(flip?0:n)),z=j*(5.3-(flip?n:0));
          patch(12,1,brass,2,(u,v)=>[[x+.035*v*cos(2*PI*u),.098-.02*v,z+.035*v*sin(2*PI*u)]]);
        }
      }
    }
  for(let j=0;j<2;j++)for(let i=0;i<9;i++)
    patch(48,1,gold,1,(u,v)=>{
      const x=v*cos(2*PI*u),z=v*sin(2*PI*u);
      return [[i-4+.166*x,.101-.013*v,(2*j-1)*5.25+.166*z],[0,1,0],
        [(i*96+48+47*x)/2048,(1776+j*96+47*z)/2048]];
    });
  for (let sign of [-1, 1]) {
    // 分层砌筑的台基，水线局部堆积卵石。
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 8; i++) {
        let x = (i - 3.5) * 1.29,
          z = (i - 3.5) * 1.43;
        box(
          x,
          -0.56 - j * 0.39,
          sign * (5.52 + 0.06 * j),
          1.278,
          0.383,
          0.38,
          rock,
          4,
        );
        box(
          sign * (4.99 + 0.06 * j),
          -0.56 - j * 0.39,
          z,
          0.38,
          0.383,
          1.416,
          rock,
          4,
        );
      }
    }
  }
  // 小屏只收进石座两侧，木框和落子坐标保持原宽。
  const narrowPts = pts.slice(), narrowIdx = idx.slice();
  const wideBoard = mesh();
  pts = narrowPts;
  idx = narrowIdx;
  for(let i=0;i<pts.length;i+=12) if(pts[i+11]===4) pts[i]*=.95;
  const narrowBoard = mesh();
  const currentBoard = () => innerWidth<=800 ? narrowBoard : wideBoard;
  const board = (...args) => currentBoard()(...args);
  board.raw = () => currentBoard().raw();
  const wave=plane([1,.36,.018],12), vortex=plane([1,.044,.008],13),
    jade=plane([.1,1,.87],13), crossMark=plane([1,.05,.014],14),
    halo=plane([1,.77,.19],9);
  function veil(col,k){
    patch(1,1,col,k,(u,v)=>[[u-.5,v*(k===15?2.6:.59),0]]);
    return mesh();
  }
  const goldRay=veil([1,.45,.03],15), fire=veil([1,.085,.01],15),
    smoke=veil([.18,.112,.068],16), inkFog=veil([.024,.071,.08],16);
  function chip(col,len){
    patch(3,2,col,2,(u,v)=>{
      let r=v===.5?.083:.005;
      return [[len*(v-.43),r*cos(2*PI*u),r*sin(2*PI*u)]];
    });
    return mesh();
  }
  const splinter=chip([.6,.22,.049],.37), spark=chip([2,1.37,.33],.67);
  const burst={wave,vortex,jade,crossMark,halo,goldRay,fire,smoke,inkFog,splinter,spark};
  // 断崖由连续变径截面构成。山脚外展并伸入水下。
  function stone(x, y, z, w, h, l, m = 12, col = rock) {
    const phase = rnd() * 6.28,
      tall = h > 3;
    patch(m, tall ? 18 : 5, col, 5, (u, v) => {
      let a = u * PI * 2,
        f = a + phase,
        top = v ** (tall ? 7 : 3);
      let r =
        Math.sqrt(1 - top) *
        (1 +
          (tall ? 0.64 : 0.2) * (1 - v) ** 2 +
          0.091 * sin(3 * f) +
          0.068 * cos(7 * f + v) +
          0.056 * sin(11 * f + v * 4) +
          0.041 * cos(21 * f + v * 9) +
          0.074 * sin(17 * v + phase) +
          0.038 * cos(49 * v + 3 * a));
      return [
        [
          x + w * cos(a) * r,
          y - h * (1 - v) + Math.min(h * 0.1, 0.26) * sin(5 * f) * sin(v * PI),
          z + l * sin(a) * r,
        ],
        unit([cos(a), 0.2 + top * 4, sin(a)]),
      ];
    });
  }
  function twig(a, b, r, s, c, k = 0) {
    let d = unit(add(b, a, -1)),
      e = unit(cross(d, abs(d[1]) > 0.93 ? [1, 0, 0] : [0, 1, 0])),
      f = cross(d, e);
    patch(6, 1, c, k, (u, v) => {
      const n = add(
        e.map((t) => t * cos(2 * PI * u)),
        f,
        sin(2 * PI * u),
      );
      return [add(v ? b : a, n, v ? s : r), n];
    });
  }
  // 每簇针叶沿枝梢散开，顶梢受光。
  function spray(x, y, z, s, count, grass = false) {
    for (let i = 0; i < count; i++) {
      let a = rnd() * 6.28,
        b = rnd(),
        r = s * (grass ? 0.34 : b),
        h = s * (grass ? 0.5 + rnd() : 0.4 - 0.42 * b * b + 0.25 * rnd()),
        dx = cos(a),
        dz = sin(a),
        w = s * (grass ? 0.06 : 0.156),
        g = 0.6 + 0.64 * rnd() + (h / s) * 0.44,
        c = (grass ? [0.36, 0.42, 0.13] : [0.11, 0.254, 0.128]).map(
          (t) => t * g,
        ),
        base = pts.length / 12;
      for (let j of [-1, 1, 0]) {
        let d = j ? r * 0.39 : r + s * 0.28;
        pts.push(
          x + d * dx + j * w * dz,
          y + (j ? 0 : h),
          z + d * dz - j * w * dx,
          ...c.map((t) => (j ? t * 0.57 : t * 1.26)),
          dx,
          0.8,
          dz,
          j?0:1,
          0,
          8,
        );
      }
      idx.push(base, base + 1, base + 2);
    }
  }
  function pine(x, y, z, s) {
    let a = [x, y - 0.85, z],
      bark = [0.245, 0.147, 0.088],
      t = rnd() * 6;
    for (let i = 0; i < 9; i++) {
      let b = [
        x + s * (0.13 * sin(t + i * 0.74) + 0.021 * i),
        y + s * (0.16 + i * 0.102),
        z + 0.085 * s * cos(i + t),
      ];
      twig(a, b, s * (0.052 - 0.005 * i), s * (0.047 - 0.005 * i), bark);
      a = b;
      if (i < 2) continue;
      for (let j = 0; j < 2; j++) {
        let angle = i * 2.4 + j * PI + t,
          len = (0.56 - i * 0.052) * s * (0.65 + rnd() * 0.6),
          mid = add(a, [cos(angle), 0.14, sin(angle)], len * 0.61);
        twig(a, mid, s * 0.02, s * 0.01, bark);
        for (let k of [-1, 0, 1]) {
          let tip = add(
            mid,
            [cos(angle + k), 0.23 + rnd() * 0.52, sin(angle + k)],
            len * 0.52,
          );
          twig(mid, tip, s * 0.011, 0.003, bark);
          spray(...tip, s * (0.128 + 0.098 * rnd()), s > 1.3 ? 36 : 16);
        }
      }
    }
    spray(...a, s * 0.18, 32);
  }
  // 连绵山脊，近水处逐渐展宽。
  for (let layer = 0; layer < 3; layer++) {
    let phase = layer * 5;
    patch(640, 24, [0.155, 0.269, 0.247], 5, (u, v) => {
      let a = 2 * PI * u,
        f = a + phase,
        r =
          17 +
          layer * 11 +
          v * 6 +
          2 * sin(f * 7) +
          1.3 * cos(f * 13) +
          0.47 * sin(f * 37 + v * 6) +
          0.29 * cos(v * 23 + f * 21),
        h =
          6 +
          layer * 5 +
          3.4 * sin(f * 8) +
          2 * cos(f * 17) +
          1.2 * sin(39 * f) +
          0.6 * cos(73 * f)+.31*sin(168*f)+.15*cos(291*f);
      return [[r * cos(a), -3 + v * (h + 3), r * sin(a)]];
    });
  }
  for (let i = 0; i < 23; i++) {
    let a = i * 2.4,
      r = 16 + rnd() * 5,
      h = 2 + rnd() * 9;
    if (sin(a) < -0.82) continue;
    stone(
      r * cos(a),
      h,
      r * sin(a),
      2 + rnd(),
      h + 3,
      2,
      32,
      [0.24, 0.32, 0.29],
    );
  }
  function shore(x, y, z, w, l) {
    stone(x, y, z, w, y + 2.6, l, 26);
    for (let i = 0; i < 10; i++) {
      let a = i * 2.4,
        b = x + cos(a) * w,
        d = z + sin(a) * l,
        r = w * (0.09 + 0.26 * rnd()),
        h = mix(-1.62, y, rnd() ** 2);
      stone(b, h, d, r, h + 2.1, r * 0.9);
      if (i % 2) spray(b, h - 0.04, d, 0.13 + rnd() * 0.21, 17, true);
    }
  }
  for (let sign of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      let z = -10 + i * 2.1,
        x = sign * (10 + 1.2 * sin(z * 0.64 + sign)),
        y = rnd() ** 2 * 3 - 0.93;
      shore(x, y, z, 1.4 + rnd(), 1.9);
      if (i % 2 === 0) pine(x, y - 0.08, z, 1 + rnd() * 2.3);
    }
    for (let j = 0; j < 5; j++) {
      let x = sign * (2 + rnd() * 3),
        z = j % 2 ? 5.76 : -5.76;
      for (let i = 0; i < 14; i++) {
        let b = x + rnd() * 1.8 - 0.9,
          d = z + rnd() * 0.7 - 0.35,
          w = 0.09 + 0.41 * rnd(),
          h = -1.72 + w * (0.3 + rnd() * 1.26);
        stone(b, h, d, w * 1.28, 1, w * 0.77, 9);
        if (i % 4 === 0) spray(b, h - 0.06, d, 0.22 + rnd() * 0.29, 15, true);
      }
    }
  }
  function falls(x, y, z, width) {
    for (let i = 0; i < 23; i++) {
      let dx = x + width * (i / 22 - 0.5),
        w = width * (0.026 + 0.105 * rnd() ** 2),
        drift = rnd() * 0.3 - 0.15,
        speed = 1.03 + 0.57 * rnd(),
        height = y + 0.07 * rnd();
      patch(3, 12, [1, 1, 1], 7, (u, v) => {
        let t = v * v;
        return [
          [
            dx +
              drift * t +
              w * (u - 0.5) * (1 + t * 0.75) +
              0.033 * sin(i + v * 12) * v,
            height - (height + 2.26) * t,
            z -
              0.49 * Math.exp(-v * 10) +
              v * speed +
              0.037 * sin(u * 6 + i + v * 6) +
              0.13 * cos(i) - .15 * v,
          ],
          [0, 0, 1],
          [u + i, v],
        ];
      });
    }
  }
  // 亭前岩阶、飞瀑、双檐攒尖顶。
  function pavilion(x, y, z) {
    for (let i = 0; i < 3; i++)
      box(
        x,
        y + i * 0.13,
        z,
        3.5 - i * 0.22,
        0.16,
        3.5 - i * 0.22,
        [0.55, 0.51, 0.41],
        4,
      );
    for (let j of [-1, 1])
      for (let i of [-1, 1]) {
        let a = x + i * 1.21,
          b = z + j * 1.21;
        for (let axis of [0, 1]) {
          twig(
            [a, y + 1.39, b],
            [a - i * 0.48 * axis, y + 1.86, b - j * 0.48 * (1 - axis)],
            0.057,
            0.073,
            wood,
          );
          for (let d of [0.17, 0.33, 0.49]) {
            let px = a - i * d * axis,
              pz = b - j * d * (1 - axis);
            box(px, y + 1.85, pz, 0.061, 0.46 - d * 0.82, 0.061, gold);
          }
        }
        ring(a, y + 0.24, b, 0.093, 1.83, red);
        ring(a, y + 0.24, b, 0.145, 0.25, rock, 4);
        box(a, y + 0.37, b, 0.39, 0.13, 0.39, rock, 4);
        for (let n = 0; n < 3; n++) {
          let len = 0.37 + n * 0.215;
          box(a, y + 1.8 + n * 0.108, b, len, 0.092, 0.21, wood);
          box(a, y + 1.85 + n * 0.108, b, 0.21, 0.092, len, red);
        }
        for (let n = 0; n < 8; n++) {
          let ang = (n * PI) / 4;
          ring(
            a + i * 0.28 + 0.124 * cos(ang),
            y + 1.48,
            b + j * 0.28 + 0.124 * sin(ang),
            0.009,
            0.29,
            wood,
            0,
            5,
          );
        }
        for (let h of [1.46, 1.75])
          ring(a + i * 0.28, y + h, b + j * 0.28, 0.133, 0.035, gold);
        ring(a + i * 0.28, y + 1.29, b + j * 0.28, 0.022, 0.17, red);

        for (let h of [0.51, 1.78, 1.95]) ring(a, y + h, b, 0.113, 0.065, gold);
        box(a, y + 2.02, b, 0.41, 0.18, 0.41, wood);
        ring(
          a + i * 0.28,
          y + 1.48,
          b + j * 0.28,
          0.124,
          0.29,
          [1.45, 0.49, 0.09],
        );
        ring(a + i * 0.28, y + 1.77, b + j * 0.28, 0.016, 0.45, gold);
        for (let m = 0; m < 7; m++) {
          let v = m * 0.39 - 1.17;
          if (i === 1 && m % 2 === 1) {
            box(x + v, y + 0.84, b, 0.087, 0.58, 0.087, wood);
            box(x + v, y + 0.86, b, 0.096, 0.044, 0.096, gold);
          }
          box(x + v, y + 0.7, b, 0.046, 0.44, 0.046, red);
          box(a, y + 0.7, z + v, 0.046, 0.44, 0.046, red);
        }
        for (let h of [0.35, 0.49, 0.74, 1.84, 2.03]) {
          box(x, y + h, b, 2.65, 0.083, 0.095, red);
          box(a, y + h, z, 0.095, 0.083, 2.65, red);
        }
      }
    for (let t of [0, 1]) {
      let w = t ? 1.32 : 1.82,
        h = y + 2.03 + t * 0.78;
      box(x, h, z, w * 1.36, 0.29, w * 1.36, wood);
      for (let s of [-1, 1])
        for (let flip of [0, 1]) {
          for (let n = 0; n < 36; n++) {
            let a = (n + 0.5) / 18 - 1;
            let pt = (r, h) => [
              x + r * (flip ? a : s),
              h,
              z + r * (flip ? s : a),
            ];
            let yy = h + 0.34 * a ** 4;
            twig(
              pt(w - 0.048, yy),
              pt(w + 0.048, yy - 0.017),
              0.047,
              0.048,
              roof,
            );
            twig(
              pt(w + 0.048, yy - 0.017),
              pt(w + 0.055, yy - 0.017),
              0.038,
              0,
              [0.43, 0.43, 0.32],
            );
          }
          for (let l of [0, 1])
            patch(72, 8, l ? wood : roof, 0, (u, v, i) => {
              let a = u * 2 - 1,
                r = w * (1 - v * (t ? 0.99 : 0.59)),
                b = 0.34 * a ** 4 * (1 - v) ** 2 + 0.91 * v * v;
              let yy = h + b + (l ? -0.078 + v * 0.018 : (i % 2) * 0.032);
              return [[x + r * (flip ? a : s), yy, z + r * (flip ? s : a)]];
            });
        }
    }
    ring(x, y + 3.65, z, 0.115, 0.23, gold);
    twig([x, y + 3.85, z], [x, y + 4.36, z], 0.116, 0.009, gold);
  }
  const rearStart = pts.length;
  shore(3.36, 0.09, -11.05, 3.06, 2.97);
  box(3.36, 0.14, -11.05, 3.58, 1.92, 3.58, rock, 4);
  const hut = pts.length;
  pavilion(3.36, 0.16, -11.05);
  for (let i = hut; i < pts.length; i += 12) {
    let y = pts[i + 1] - 0.16;
    pts[i + 1] += 0.48 * ease((y - 0.7) / 0.83) - 0.45 * Math.max(y - 2.03, 0);
  }
  pine(5.86, -0.35, -11.64, 2.65);
  pine(1.18, -0.37, -10.74, 1.46);
  for (let i = 0; i < 6; i++)
    box(
      3.36,
      0.14 - i * 0.21,
      -9.23 + i * 0.29,
      1.62,
      0.44,
      0.39,
      [0.53, 0.52, 0.44],
      4,
    );
  shore(-3.68, 2.34, -12.82, 3.28, 1.66);
  for (let i = 0; i < 14; i++) {
    let x = -5.17 + 0.25 * i;
    stone(x, 2.26 + rnd() * 0.09, -10.89, 0.49, 4.6, 0.58);
  }
  const waterSeed = seed;
  for (let i = 0; i < 68; i++) rnd();
  for (let [x, y, z, w, s] of [
    [-6, 3.6, -11.34, 1.45, 2.8],
    [-1.42, 2.72, -11.24, 0.78, 1.8],
    [-5.72, 0.46, -9.42, 1.05, 1.35],
    [-0.68, -0.63, -9.1, 0.88, 1.1],
    [6.64, 2.64, -12.61, 1.42, 3.2],
  ]) {
    shore(x, y, z, w, w);
    pine(x, y - 0.08, z, s);
  }
  // 上游河床与被水切开的石脊。
  for (let i = 0; i < 16; i++) {
    let sign = i % 2 ? 1 : -1,
      z = -11.1 - 0.24 * i,
      x = -3.52 + sign * (1.53 + rnd() * 0.45);
    stone(x, 2.58 + rnd() * 0.89, z, 0.54 + rnd() * 0.55, 5.6, 0.92);
    if (i % 3 === 0) spray(x, 2.73, z, 0.41, 25, true);
  }
  stone(-3.65, 2.27, -14, 2.2, 4.8, 2);
  pine(-5.22, 2.93, -13.7, 1.95);
  for (let i = 0; i < 42; i++) {
    let x = -5.22 + rnd() * 3.42,
      z = -9.66 + rnd() * 0.77;
    stone(x, -1.96 + rnd() * 0.38, z, 0.115 + rnd() * 0.27, 1, 0.23, 9);
  }
  for (let i = rearStart; i < pts.length; i += 12) {
    pts[i + 2] += 0.91;
    pts[i + 1] = -0.7 + (pts[i + 1] + 0.7) * 0.84;
  }
  // 右岸松林，近处的竹叶分节生长。
  for(let i=0;i<13;i++){
    const x=23+i*1.36,z=-4+sin(i*.68)*2.1,y=-1.1+rnd()*2.5;
    stone(x,y,z,2,4,2.3,22);
    if(i%3===1) pine(x,y,z,2+rnd()*3);
    spray(x,y,z,.62,38,true);
  }
  function bamboo(x,y,z,s,lean){
    const pt=t=>[x+s*(lean*t-.14*t*t),y+t*s,z+.26*t];
    for(let i=0;i<11;i++){
      let a=pt(i/11),b=pt((i+1)/11),r=s*(.009-.00058*i);
      twig(a,b,r,r*.93,[.21,.32,.15],8);
      twig(a,add(a,[0,.038,0]),r*1.25,r,[.42,.49,.24],8);
      if(i<3)continue;
      let d=i%3===0?1:-1;
      let end=add(b,[d*(.12+rnd()*.19),.12,.04],s);
      twig(b,end,.019,.005,[.19,.27,.13],8);
      for(let j=0;j<15;j++){
        let start=add(b,add(end,b,-1),.23+.77*rnd());
        let dx=d*(.03+.09*rnd())*s,dy=(rnd()-.7)*s*.18,dz=rnd()*.55-.27;
        patch(1,5,[.13+rnd()*.1,.29+rnd()*.14,.16],8,(u,v)=>{
          let w=(u-.5)*s*.017*sin(PI*v);
          return [add(start,[dx*v,dy*v+.09*sin(v*PI)+w,dz*v+w]),[.2,.8,.4],[v,0]];
        });
      }
    }
  }
  for(let i=0;i<6;i++)bamboo(22+rnd()*2,0,6+i*.28,13+rnd()*3,-rnd()*.15);
  for(let i=0;i<4;i++)bamboo(7+rnd(),0,-10+i*.29,5+rnd()*2,-.12);
  // 将受风网格从静态地形分出，按原索引保留枝叶连接。
  const leaves=[],branches=[],ground=[];
  const remap=new Map();
  for(const i of idx){
    if(pts[i*12+11]!==8){ground.push(i);continue;}
    if(!remap.has(i)){
      remap.set(i,leaves.length/12);
      leaves.push(...pts.slice(i*12,i*12+12));
    }
    branches.push(remap.get(i));
  }
  idx=ground;
  const land=mesh();
  pts=leaves;idx=branches;
  const foliage=mesh();
  const feather=[.105,.18,.18];
  for(const side of [-1,1]){
    patch(10,2,feather,18,(u,v)=>[
      [side*u,.26*sin(PI*u)-.09*u-.12*v*(1-u),.36*v*(1-u*u)-.2*u]
    ]);
  }
  twig([-.18,0,.13],[.26,0,0],.069,.022,feather,18);
  const swift=mesh();
  patch(1, 1, rock, 6, (u, v) => [
    [(u - 0.5) * 92, -1.68, (v - 0.5) * 92],
    [0, 1, 0],
  ]);
  const poolMesh=mesh();
  patch(18, 14, rock, 7, (u, v) => [
    [
      -3.52 + (u - 0.5) * 2.84,
      1.93 + 0.035 * sin(21 * u + 14 * v),
      -12.99 + 3.16 * v,
    ],
    [0, 1, 0],
    [u, v],
  ]);
  const surface = mesh();
  // 透明水丝最后混合，后方岩石可透过水帘看到。
  seed = waterSeed;
  falls(-3.52, 2.41, -10.42, 2.95);
  for (let i = 0; i < pts.length; i += 12) {
    pts[i + 2] += 0.91;
    pts[i + 1] = -0.7 + (pts[i + 1] + 0.7) * 0.84;
  }
  const cascade = mesh();
  // 静态日照深度图与以水面为轴的镜像相机。
  function pass(id, size, depth) {
    const f = g.createFramebuffer(),
      program = g.createProgram();
    for (let [kind, body] of [
      [
        g.VERTEX_SHADER,
        depth
          ? "layout(location=0) in vec3 p;void ma" +
            "in(){gl_Position=vec4((p.xz+p.y*vec2(.62,.48))/17.,-p.y/19.,1.);}"
          : "layout(location=0) in vec3 p;layout(location=1) in vec3 color;uniform vec3 e,r,u,v;uniform vec4 scale;out vec3 c;out float y;void ma" +
            "in(){y=p.y;vec3 a=vec3(p.x,-3.36-p.y,p.z)-e;float z=-dot(a,v);gl_Position=vec4(vec2(dot(a,r),dot(a,u))*scale.xy+scale.zw*z,z*1.002-.2,z);c=color;}",
      ],
      [
        g.FRAGMENT_SHADER,
        depth
          ? "void ma" + "in(){}"
          : "precision highp float;in vec3 c;in float y;out vec4 pixel;void ma" +
            "in(){if(y< -1.66)discard;pixel=vec4(c,1.);}",
      ],
    ]) {
      let sh = g.createShader(kind);
      g.shaderSource(sh, "#version 300 es\n" + body);
      g.compileShader(sh);
      g.attachShader(program, sh);
    }
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS))
      throw Error(g.getProgramInfoLog(program));
    g.activeTexture(g.TEXTURE0 + id);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    const set = (k, v) => g.texParameteri(g.TEXTURE_2D, k, v);
    set(g.TEXTURE_MIN_FILTER, g.LINEAR);
    set(g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    set(g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    if (depth) {
      g.texImage2D(
        g.TEXTURE_2D,
        0,
        g.DEPTH_COMPONENT24,
        size,
        size,
        0,
        g.DEPTH_COMPONENT,
        g.UNSIGNED_INT,
        null,
      );
      set(g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
      g.drawBuffers([g.NONE]);
      g.readBuffer(g.NONE);
    } else {
      g.texImage2D(
        g.TEXTURE_2D,
        0,
        g.RGBA,
        size,
        size,
        0,
        g.RGBA,
        g.UNSIGNED_BYTE,
        null,
      );
      g.bindRenderbuffer(g.RENDERBUFFER, g.createRenderbuffer());
      g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, size, size);
      g.framebufferRenderbuffer(
        g.FRAMEBUFFER,
        g.DEPTH_ATTACHMENT,
        g.RENDERBUFFER,
        g.getParameter(g.RENDERBUFFER_BINDING),
      );
    }
    g.framebufferTexture2D(
      g.FRAMEBUFFER,
      depth ? g.DEPTH_ATTACHMENT : g.COLOR_ATTACHMENT0,
      g.TEXTURE_2D,
      g.getParameter(g.TEXTURE_BINDING_2D),
      0,
    );
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE)
      throw Error("离屏缓冲不可用");
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    let key;
    return (cam, w, h) => {
      const hash = JSON.stringify([cam, w, h]);
      if (key === hash) return;
      key = hash;
      g.useProgram(program);
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.viewport(0, 0, size, size);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      if (cam) {
        for (let [k, v] of Object.entries({
          e: cam.eye,
          r: cam.r,
          u: cam.u,
          v: cam.v,
        }))
          g.uniform3fv(g.getUniformLocation(program, k), v);
        g.uniform4f(
          g.getUniformLocation(program, "scale"),
          (cam.f * 2) / w,
          (cam.f * 2) / h,
          (cam.x * 2) / w - 1,
          1 - (cam.y * 2) / h,
        );
      }
      if (!cam?.remote) board.raw();
      land.raw();
      foliage.raw();
      if (cam) cascade.raw();
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.useProgram(pr);
    };
  }
  g.uniform1i(slot.sun, 2);
  g.uniform1i(slot.mirror, 3);
  pass(2, 1536, true)();
  const reflection = pass(3, 640, false);

  patch(1, 1, [0.9, 0.96, 0.91], 11, (u, v) => [
    [(u - 0.5) * 2, (v - 0.5) * 0.42, 0],
  ]);
  const cloud = mesh();
  patch(1, 1, [1, 0.48, 0.09], 9, (u, v) => [[u - 0.5, v - 0.5, 0]]);
  const glow = mesh();
  // 用连续采样剔除切页或偶发停顿，保持拾取坐标始终是逻辑像素。
  let quality = 1,
    lastFrame = 0,
    slow = 0,
    fast = 0;
  function tune(now) {
    const ms = now - lastFrame;
    lastFrame = now;
    if (document.hidden || devicePixelRatio < 1) return;
    if (ms > 35) {
      fast = 0;
      slow++;
    } else {
      slow = 0;
      fast = ms < 22 ? fast + 1 : 0;
    }
    if (slow >= 6) {
      quality = Math.max(0.64, quality - 0.16);
      slow = 0;
    }
    if (fast >= 120) {
      quality = Math.min(1, quality + 0.08);
      fast = 0;
    }
  }
  function begin(cam, w, h, t, flash = [0, 0, 0], accent = [0, 0, 0]) {
    let ratio =
      Math.min(devicePixelRatio>=1?Math.max(devicePixelRatio,1.35):devicePixelRatio, 3, Math.sqrt((film ? 1750000 : 3200000) / (w * h))) * (carried||window.turning ? quality*.72 : quality);
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    if (!cam.medal) reflection(cam.scenery || cam, w, h);
    g.uniform2f(slot.screen, canvas.width, canvas.height);
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    tableView = cam;
    waterTime=t;
    sceneView = cam.scenery;
    useView = view => setView(view,w,h);
    useView(cam);
    g.uniform3fv(slot.flash,flash);
    g.uniform3fv(slot.accent,accent);
    g.uniform1f(slot.tm, t);
  }
  let waterTime=0, sceneView, useView, tableView;
  function setView(cam,w,h) {
    for (let [key, val] of Object.entries({
      eye: cam.eye,
      rt: cam.r,
      up: cam.u,
      vw: cam.v,
    }))
      g.uniform3fv(slot[key], val);
    g.uniform4f(
      slot.proj,
      (cam.f * 2) / w,
      (cam.f * 2) / h,
      (cam.x * 2) / w - 1,
      1 - (cam.y * 2) / h,
    );
  }
  // 缓存静止视角的颜色和深度。按原投影反解位置，逐帧叠加局部光照。
  const layer = g.createFramebuffer(), textures = [g.createTexture(),g.createTexture()];
  const composite = g.createProgram();
  for (const [kind,src] of [
    [g.VERTEX_SHADER,`#version 300 es
void ma`+`in(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`],
    [g.FRAGMENT_SHADER,`#version 300 es
precision highp float;
uniform highp sampler2D base,depthMap;
uniform vec3 eye,rt,up,vw,flash,accent;
uniform vec4 proj,waterProj;
uniform vec3 waterEye,waterR,waterU,waterV;
uniform float clockSec;
uniform sampler2D grain;
uniform float stoneWidth;
float swell(vec2 p){return textureLod(grain,p/32.,0.).g;}
out vec4 result;
void ma`+`in(){
 ivec2 xy=ivec2(gl_FragCoord.xy);
 float d=texelFetch(depthMap,xy,0).r;
 gl_FragDepth=d;
 vec3 lit=texelFetch(base,xy,0).rgb;
 // 由缓存深度还原潭面坐标。只在水面扰动折射和倒影，保留岸石轮廓。
 vec2 size=vec2(textureSize(base,0));
 vec2 nd=gl_FragCoord.xy*2./size-1.;
 vec2 ray=(nd-waterProj.zw)/waterProj.xy;
 vec3 wp=waterEye+(waterR*ray.x+waterU*ray.y-waterV)*(.1/(1.001-d));
 // 根据可见表面的深度叠加两层过谷云气。
 float distanceZ=.1/(1.001-d);
 if(distanceZ>32.){
   vec2 air=vec2(wp.x*.11,wp.y*.39);
   float vapor=swell(air-vec2(.16,.014)*clockSec);
   float veil=swell(air*2.8-vec2(.27,.04)*clockSec+vapor);
   float fog=smoothstep(.34,.76,.64*vapor+.36*veil);
   lit=mix(lit,vec3(.87,.935,.90),fog*.54*smoothstep(47.,60.,distanceZ));
   lit*=vec3(.83,.91,.94)+.13*vapor;
 }
 if(abs(wp.y+1.68)<.003 && d<1.){
   vec2 w=wp.xz;
   float t=clockSec;
   vec2 delta=w-vec2(-3.52,-8.19);
   float dist=length(vec2(max(abs(delta.x)-.84,0.),delta.y));
   float a=sin(w.y*18.-3.2*t+sin(w.x*3.7+w.y*4.-t));
   float b=sin(w.x*8.+w.y*31.-4.6*t+1.8*a);
   float wave=cos(12.*dist-5.6*t+.53*b)*exp(-dist*.54);
   vec2 drift=vec2(.87*b,1.26*a+.65*b+wave*3.3);
   vec2 st=(gl_FragCoord.xy+drift*size.y*.0017)/size;
   float z=texture(depthMap,st).r;
   if(abs(z-d)<.00009)lit=mix(lit,texture(base,st).rgb,.62);
   lit+=vec3(.7,.94,1.)*(.021*a+.014*b+.092*wave);
   lit+=vec3(.11,.095,.07)*smoothstep(1.79,2.,a+b)*smoothstep(.41,.68,swell(w*.8+clockSec*.12));
   lit=mix(lit,vec3(.88,.97,.94),clamp((.34+.21*b+wave*.4)*exp(-dist*.85),0.,1.));
 }
 // 近水与石台共用投影。射线交点决定水线，淹没下层石砖。
 vec2 uv=(nd-proj.zw)/proj.xy;
 vec3 dir=rt*uv.x+up*uv.y-vw;
 float depth=(eye.y+.69)/max(.001,-dir.y);
 float surfaceDepth=1.001-.1/depth;
 if(d>surfaceDepth){
   vec2 w=eye.xz+dir.xz*depth;
   vec2 edge=abs(w)-vec2(stoneWidth,5.71);
   float gap=length(max(edge,0.));
   float t=clockSec;
   float broad=swell(w*.61+vec2(.04*t,0.));
   vec2 flow=w*vec2(2.4,11.)+vec2(broad*2.,broad*5.-1.65*t);
   float a=swell(flow), b=swell(flow*1.87+vec2(.51*t,1.3*a));
   float ripple=cos(gap*23.-3.4*t+2.*a+1.1*b);
   vec3 pool=mix(vec3(.028,.21,.24),vec3(.23,.54,.52),smoothstep(.17,.82,broad));
   pool+=vec3(.26,.31,.32)*(a+b-.87);
   // 以沿台法线镜像的屏幕采样形成随波破碎的石纹和木框倒影。
   vec2 normal=sign(w)*max(edge,0.)/max(.001,gap);
   vec3 reflected=vec3(w.x,-.69,w.y)-eye;
   reflected.xz-=normal*(gap+.04+.13*b);
   reflected.y+=gap*1.65+.46*(a+b-1.);
   vec2 mirrorUV=.5+.5*(proj.zw+proj.xy*vec2(dot(reflected,rt),dot(reflected,up))/-dot(reflected,vw));
   vec3 echo=texture(base,mirrorUV+vec2(.009*(b-.5),0.)).rgb;
   pool=mix(pool,echo,.64*exp(-gap*2.2));
   pool*=.48+.52*smoothstep(0.,.39,gap+.09*(a-.5));
   pool+=vec3(.61,.88,.86)*(.24*smoothstep(.68,1.,ripple)*exp(-gap*1.38)+.46*smoothstep(1.43,1.68,a+b));
   vec2 shore=(nd-waterProj.zw)/waterProj.xy*48.;
   float blend=max(1.-smoothstep(.0,.42,gap+.08*broad),smoothstep(5.62,6.6,w.y));
   lit=mix(lit,pool,blend);

   if(blend>.99)gl_FragDepth=surfaceDepth;
 }
 if(dot(accent,accent)==0.){result=vec4(lit,1.);return;}

 vec3 p=eye+(rt*uv.x+up*uv.y-vw)*(.1/(1.001-d));
 float range=length(p-flash);
 if(accent.r>0.&&accent.b<0.){
   float power=-accent.b;
   lit*=1.-power*smoothstep(.45,5.6,range)*vec3(.51,.79,.81);
   lit+=vec3(.73,.021,.001)*power*exp(-range*.39);
 }else lit+=accent*exp(-.68*range);
 float fog=1.-exp(-max(0.,length(p.xz)-11.)*.054-max(0.,length(p.xz)-14.)*.11*exp(-.28*max(0.,p.y+1.)));
 result=vec4(mix(lit,texelFetch(base,xy,0).rgb,fog),1.);
}`]
  ]) {
    const sh=g.createShader(kind);
    g.shaderSource(sh,src);
    g.compileShader(sh);
    g.attachShader(composite,sh);
  }
  g.linkProgram(composite);
  if(!g.getProgramParameter(composite,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(composite));
  const loc = {};
  for(const k of "stoneWidth grain base depthMap eye rt up vw flash accent proj clockSec waterProj waterEye waterR waterU waterV".split(" "))
    loc[k]=g.getUniformLocation(composite,k);
  let stored, width, height, usable;
  function backdrop(key,cam,w,h,flash=[0,0,0],accent=[0,0,0]){
    function drawGround(){
      board();

      if(sceneView) useView(sceneView);
      land();
      poolMesh();
      if(sceneView) useView(cam);
    }
    if(key && sceneView) key += JSON.stringify(sceneView);
    if(!key){drawGround();return;}
    if(width!==canvas.width||height!==canvas.height){
      width=canvas.width;height=canvas.height;
      stored=null;
      g.bindFramebuffer(g.FRAMEBUFFER,layer);
      textures.forEach((tex,i)=>{
        g.activeTexture(g.TEXTURE4+i);
        g.bindTexture(g.TEXTURE_2D,tex);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
        g.texImage2D(g.TEXTURE_2D,0,i?g.DEPTH_COMPONENT24:g.RGBA8,width,height,0,
          i?g.DEPTH_COMPONENT:g.RGBA,i?g.UNSIGNED_INT:g.UNSIGNED_BYTE,null);
        g.framebufferTexture2D(g.FRAMEBUFFER,i?g.DEPTH_ATTACHMENT:g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
      });
      usable=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
      g.bindFramebuffer(g.FRAMEBUFFER,null);
    }
    if(!usable){drawGround();return;}
    key+=":"+revision;
    if(stored!==key){
      g.bindFramebuffer(g.FRAMEBUFFER,layer);
      g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.uniform3f(slot.accent,0,0,0);
      drawGround();
      g.uniform3fv(slot.accent,accent);
      g.bindFramebuffer(g.FRAMEBUFFER,null);
      stored=key;
    }
    g.useProgram(composite);
    const shore=sceneView||cam;
    g.uniform1f(loc.clockSec,waterTime);
    g.uniform1f(loc.stoneWidth,innerWidth<=800?5.19*.95:5.19);
    g.uniform4f(loc.waterProj,2*shore.f/w,2*shore.f/h,2*shore.x/w-1,1-2*shore.y/h);
    g.uniform3fv(loc.waterEye,shore.eye);
    g.uniform3fv(loc.waterR,shore.r);
    g.uniform3fv(loc.waterU,shore.u);
    g.uniform3fv(loc.waterV,shore.v);
    g.uniform1i(loc.grain,1);
    g.uniform1i(loc.base,4);
    g.uniform1i(loc.depthMap,5);
    for(const [k,v] of Object.entries({eye:cam.eye,rt:cam.r,up:cam.u,vw:cam.v,flash,accent}))
      g.uniform3fv(loc[k],v);
    g.uniform4f(loc.proj,2*cam.f/w,2*cam.f/h,2*cam.x/w-1,1-2*cam.y/h);
    g.depthFunc(g.ALWAYS);
    g.drawArrays(g.TRIANGLES,0,3);
    g.depthFunc(g.LESS);
    g.useProgram(pr);
  }
  function mist(t) {

    g.enable(g.BLEND);
    g.depthMask(false);
    if(sceneView) useView(sceneView);
    g.depthMask(true);
    foliage();
    for(let i=0;i<5;i++){
      const x=(t*1.38+4+i*.73)%48-17;
      swift([x,(innerWidth<=800?1.08:4.7)+.47*sin(t*.91+i*2.4)+i*.16,-14-i*.82],.34+i*.025,.24*sin(t+i),i*2.1);
    }
    surface();
    g.depthMask(false);
    cascade();
    for(let i=0;i<4;i++){
      cloud([24+4*sin(.14*t+i),3+i*1.6,-6+i],6+i,0,0,.52);
    }
    for (let j = 0; j < 20; j += sceneView ? 2 : 1) {
      let a = j * 2.4,
        r = 10 + (j % 12);
      cloud(
        [cos(a) * r + sin(t * 0.13 + j) * 2, (j % 7) - 1, sin(a) * r],
        5 + (j % 5),
        0,
        0,
        0.46,
      );
    }
    for (let i = 0; i < 14; i += 2)
      cloud(
        [
          -5.06 + i * 0.24 + .28*sin(t*1.6+i),
          -1.32 + 0.27 * sin(t * 2 + i),
          -7.74 + 0.27 * cos(i),
        ],
        2.32 + 0.79 * sin(i * 3.5 + t),
        0,
        0,
        0.81,
      );
    for (let i of [-1, 1])
      for (let j of [1])
        glow(
          [3.36 + 1.49 * i, 1.79, -10.14 + 1.49 * j + 0.13],
          1.32,
          0,
          0,
          .42+.19*sin(t*1.93+i+j*.4),
        );
    if(sceneView) useView(tableView);
    g.depthMask(true);
    g.disable(g.BLEND);
  }
  return { backdrop, burst, tune, begin, board, land, man, marks, shadow, mist, g };
}
