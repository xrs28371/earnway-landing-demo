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
uniform float glyphId;
out vec3 p,c,n,q;
void ma` +
  `in(){
 mat3 turn=mat3(pose.x,pose.y,0.,-pose.y,pose.x,0.,0.,0.,1.);
 p=offset+turn*pos*pose.z;
 n=turn*norm;
 c=col;q=uv;
 if(q.z==3.)q.xy=(vec2(6.+mod(glyphId,2.),floor(glyphId/2.))+q.xy)/8.;
 // 降低相机与棋盘之间的前景，避免旋转时遮住近侧棋子。
 if((q.z>=4.&&q.z<=8.||q.z==0.)&&eye.y>8.){
 float nearSide=smoothstep(5.6,7.1,dot(p.xz,normalize(eye.xz)));
 p.y=mix(p.y,min(p.y,.035),nearSide);}
 vec3 a=p-eye;float z=-dot(a,vw);
 gl_Position=vec4(vec2(dot(a,rt),dot(a,up))*proj.xy+proj.zw*z,z*1.002-.2,z);
}`;
const fragment =
  `#version 300 es
precision highp float;
in vec3 p,c,n,q;
uniform sampler2D ink,dust,mirror;
uniform highp sampler2DShadow sun;
uniform vec2 screen;
uniform vec3 eye,flash,accent;
uniform float tm;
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


 if(k>8.5){
 float r=length(q.xy*2.-1.);
 if(k<9.5)alpha=.76*pow(max(0.,1.-r*r),2.);
 else if(k<10.5)alpha=smoothstep(.81,.88,r)*(1.-smoothstep(.96,1.,r));
 else alpha=pow(max(0.,1.-r*r),2.)*fb(st*.63+tm*.06);
 result=vec4(base,alpha*pose.w);return;}
 if(k==1.||k==3.){
 base=texture(ink,q.xy).rgb;shine=.14;
 if(k==3.){
 vec2 stepUV=vec2(.0013,0.);
 float dx=texture(ink,q.xy+stepUV).g-texture(ink,q.xy-stepUV).g;
 float dz=texture(ink,q.xy+stepUV.yx).g-texture(ink,q.xy-stepUV.yx).g;
 N=normalize(N-vec3(dx,0.,dz)*.72);
 }}
 if(k>=1.&&k<=3.){
 vec2 w=vec2(st.x*.86,st.y*15.+1.2*sin(st.x*1.5+st.y)+fb(st*2.)*3.);
 float g=fb(w);
 base*=.86+.21*g+.05*sin(w.y*4.+8.*g)+.08*noise2(w*6.);
 }else if(k==4.||k==5.){
 float m=fb(st*1.25),h=fb(st*7.+m*3.);
 base*=.29+.69*m+.57*h+.31*noise2(st*62.)+.13*sin(p.y*31.+m*17.);
 if(k==5.)base=mix(base,vec3(.23,.32,.13)*(.55+h),smoothstep(.42,.75,N.y*.43+m*.6+(h-.5)*.6));
 N=normalize(N+.24*(vec3(m,h,noise2(st*20.))-.5));
 }else if(k==6.){
 vec2 w=p.xz;float a=fb(w*.66+vec2(tm*.12,0.));
 vec2 flow=vec2(w.x*3.+a*6.,w.y*13.-tm*2.6+a*5.);
 float b=fb(flow),e=fb(flow+13.);
 float rip=min(length(w-vec2(-8.28,-3.54)),length(w-vec2(7.13,-3.47)))+a*.27;
 b+=.23*sin(32.*rip-9.*tm)*exp(-rip);
 N=normalize(vec3((b-.5)*.68,1.,(e-.5)*.76));
 vec3 R=reflect(-V,N);
 float sky=smoothstep(.08,.91,R.y+.34*sin(R.x*9.+a*2.));
 base=mix(vec3(.016,.14,.145),vec3(.23,.53,.49),a)+mix(vec3(.04,.11,.09),vec3(.77,.91,.88),sky)*(.09+.6*pow(1.-max(0.,dot(V,N)),2.));
 base+=vec3(.95,.99,.93)*smoothstep(.765,.91,b);
 vec3 env=texture(mirror,gl_FragCoord.xy/screen+N.xz*.067).rgb;
 base=mix(base,env,.29+.2*pow(1.-max(0.,dot(V,N)),2.));
 base+=vec3(.66,.8,.77)*(smoothstep(.25,.72,b)*exp(-rip*1.3)+.18*pow(max(0.,cos(19.*rip-5.*tm)),6.)*exp(-rip*.52));
 shine=.34;
 }else if(k==7.){
 float f=fb(vec2(q.x*43.+.31*sin(q.y*8.+tm),q.y*4.-tm*5.));
 base=mix(vec3(.23,.55,.57),vec3(1.),smoothstep(.16,.8,f+noise2(vec2(q.x*100.,q.y-tm))*.26));
 }else if(k==8.)base*=.36+.78*fb(st*14.)+.51*noise2(st*54.);
 vec3 lit=base*(vec3(.53,.61,.65)+vec3(.59,.52,.39)*max(0.,dot(N,L)));
 lit+=vec3(1.,.93,.72)*shine*pow(max(0.,dot(normalize(L+V),N)),k==6.?95.:36.);
 vec2 coord=.5+(p.xz+p.y*vec2(.62,.48))/34.;
 if(max(abs(coord.x-.5),abs(coord.y-.5))<.49){
 float shadow=texture(sun,vec3(coord,.5-(p.y+.047)/38.));
 lit*=mix(vec3(.58,.68,.76),vec3(1.),shadow);
 }
 if(k==0.&&c.r>1.)lit=c*(.94+.06*sin(tm*5.+p.x));
 lit+=accent*exp(-.68*length(p-flash));
 float fog=1.-exp(-max(0.,length(p.xz)-8.)*.058-max(0.,-p.y-2.)*.13);
 fog+=.11*smoothstep(8.,17.,length(p.xz))*fb(st*.29+tm*.035);
 result=vec4(mix(lit,vec3(.85,.91,.87),min(1.,fog)),1.);
}`;
function surfaceBook(g) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 2048;
  const pen = sheet.getContext("2d");
  function bindTex(id, size, src) {
    g.activeTexture(g.TEXTURE0 + id);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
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
    t.resetTransform();
    t.fillStyle = "#e9bc7c";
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
    t.lineWidth = 0.024;
    t.strokeStyle = "#fff0bb";
    t.save();
    t.translate(0.014, 0.02);
    t.stroke(path);
    t.restore();
    t.strokeStyle = t.fillStyle = "#542707";
    t.stroke(path);
    t.lineWidth = 0.052;
    t.strokeRect(-0.105, -0.105, 8.21, 9.21);
    t.font = '106px "Ma Shan Zheng",serif';
    t.save();
    t.scale(1 / 160, 1 / 160);
    [..."楚河汉界"].forEach((v, i) =>
      t.fillText(v, [1.18, 2.54, 5.46, 6.82][i] * 160, 725),
    );
    t.font = "bold 34px serif";
    for (let i = 0; i < 9; i++) {
      t.fillText(i + 1, i * 160, -76);
      t.fillText(han[8 - i], i * 160, 1520);
    }
    t.restore();
    t.resetTransform();
    [...glyphs].forEach((v, i) => {
      t.save();
      t.translate(1664 + (i % 2) * 256, 128 + Math.floor(i / 2) * 256);
      t.fillStyle = i < 7 ? "#edd8b0" : "#ffdfa0";
      t.fillRect(-128, -128, 256, 256);
      t.strokeStyle = t.fillStyle = i < 7 ? "#101e22" : "#a30e06";
      t.shadowColor = "#fff4cd";
      t.shadowOffsetY = 3;
      for (let r of [104, 114]) {
        t.lineWidth = r === 104 ? 5 : 2;
        t.beginPath();
        t.arc(0, 0, r, 0, 2 * PI);
        t.stroke();
      }
      t.font = 'bold 168px "Ma Shan Zheng",serif';
      t.fillText(v, 0, 9, 181);
      t.restore();
    });
    bindTex(0, 2048, sheet);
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
  for (let key of "ink dust eye rt up vw offset proj pose glyphId tm flash accent sun mirror screen".split(
    " ",
  ))
    slot[key] = g.getUniformLocation(pr, key);
  g.uniform1i(slot.dust, 1);
  surfaceBook(g);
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
    roof = [0.12, 0.195, 0.19],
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
      48,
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
    patch(48, 1, wood, y > 0.1 ? 3 : 2, (u, v) => {
      const x = v * cos(2 * PI * u),
        z = v * sin(2 * PI * u);
      return [
        [x * 0.35, y, z * 0.35],
        [0, 1, 0],
        [0.5 + 0.49 * x, 0.5 + 0.49 * z],
      ];
    });
  const man = mesh();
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
  box(0, -0.42, 0, 10.24, 0.86, 11.26, rock, 4);
  box(0, -0.39, 0, 10.38, 0.17, 11.4, [0.53, 0.54, 0.46], 4);
  for (const [y, w, h, c] of [
    [-0.29, 9.91, 0.17, wood],
    [-0.26, 9.85, 0.035, gold],
    [-0.08, 9.83, 0.18, [0.31, 0.13, 0.06]],
    [-0.022, 9.89, 0.065, wood],
    [-0.01, 9.68, 0.02, gold],
    [-0.005, 9.59, 0.01, wood],
  ])
    box(0, y, 0, w, h, w + 1, c, 2);
  patch(1, 1, wood, 1, (u, v) => [
    [(u - 0.5) * 9.3, 0, (v - 0.5) * 10.3],
    [0, 1, 0],
    [(1 + u * 1486) / 2048, (1 + v * 1646) / 2048],
  ]);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      box(i * 4.795, 0.005, j * 4.91, 0.15, 0.23, 1, gold);
      box(i * 4.43, 0.006, j * 5.295, 0.88, 0.23, 0.15, gold);
    }
  const board = mesh();
  function mound(x, y, z, w, h, l, c = rock, k = 5, res = 17, rough = 0.135) {
    let a = rnd() * 42;
    patch(res, Math.ceil(res * 0.66), c, k, (u, v) => {
      let t = 2 * PI * u,
        b =
          sin(t * 5 + a) +
          0.6 * cos(t * 9 - a) +
          0.48 * sin(t * 15 + v * 3) +
          0.35 * sin(t * 3 + v * 15);
      let r =
        (1 + rough * b + 0.05 * sin(t * 19 + v * 11)) *
        (1 - v ** (h > 6 ? 6 : 3)) ** 0.48 *
        (1 + 0.2 * (1 - v));
      if (h > 6) r *= 1 + 0.08 * sin(v * 34 + a) + 0.15 * cos(v * 7 + a);
      if (k === 8) r *= 1 + 0.16 * sin(t * 23 + v * 18);
      return [
        [
          x + w * cos(t) * r,
          y +
            h * (v - 1) +
            h * (h > 6 ? 0.065 : 0.04) * sin(t * 7 + a) * sin(PI * v),
          z + l * r * sin(t),
        ],
      ];
    });
  }
  function pine(x, y, z, s) {
    const bark = [0.22, 0.14, 0.085];
    ring(x, y - 0.4, z, 0.037 * s, s + 0.4, bark, 0, 6);
    for (let i = 0; i < 7; i++) {
      let a = i * 2.4,
        r = (0.39 - i * 0.05) * s,
        h = s * (0.41 + i * 0.096);
      let dx = r * cos(a),
        dz = r * sin(a);
      patch(5, 1, bark, 0, (u, v) => [
        [
          x + dx * v + 0.023 * s * cos(u * 6.28),
          y + h + s * v * 0.2,
          z + dz * v + 0.023 * s * sin(u * 6.28),
        ],
      ]);
      let green = rnd() * 0.1;
      mound(
        x + dx,
        y + h + s * 0.32,
        z + dz,
        s * 0.32,
        s * 0.18,
        s * 0.27,
        [0.085 + green, 0.23 + green, 0.134],
        8,
        11,
        0.265,
      );
    }
  }
  function cliff(x, y, z, r, far = false) {
    mound(
      x,
      y,
      z,
      r,
      y + 10,
      r * 0.84,
      far ? [0.13, 0.29, 0.27] : rock,
      5,
      far ? 10 : 26,
    );
    for (let j = 0; j < (far ? 2 : 10); j++) {
      let a = rnd() * 6.28,
        w = r * (0.12 + rnd() * 0.27),
        h = y - rnd() * Math.min(y + 3, r * 1.6);
      let dx = x + cos(a) * r * 0.88,
        dz = z + sin(a) * r * 0.77;
      mound(
        dx,
        h,
        dz,
        w,
        h + 10,
        w * 1.03,
        [0.28, 0.34, 0.31],
        5,
        far ? 9 : 13,
      );
      if (!far && j % 2 === 0) pine(dx, h - 0.14, dz, 0.6 + rnd());
    }
  }
  for (let i = 0; i < 24; i++) {
    let a = i * 2.4,
      r = 22 + rnd() * 26;
    cliff(r * cos(a), rnd() * 18 + 1, r * sin(a), 2.4 + rnd() * 4, true);
  }
  for (let i = 0; i < 15; i++) {
    let a = i * 2.4,
      r = 14 + rnd() * 4;
    if (sin(a) > 0.28 && abs(cos(a)) < 0.67) continue;
    cliff(r * cos(a), rnd() * 8 + 1, r * sin(a), 1.5 + rnd() * 2);
  }
  patch(1, 1, [0.08, 0.45, 0.41], 6, (u, v) => [
    [(u - 0.5) * 60, -1.68, (v - 0.5) * 60],
    [0, 1, 0],
  ]);
  for (let j of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      let z = rnd() * 18 - 9,
        x = j * (9 + sin(z * 0.78 + j) * 1.37 + rnd() * 1.8),
        h = rnd() * 1.52 - 1.34,
        w = 0.31 + rnd() * 1.21;
      mound(x, h, z, w, 3, w, rock, 5, 12);
      if (i % 4 === 0) pine(x, h - 0.09, z, 0.7 + rnd() * 1.65);
    }
    for (let i = 0; i < 64; i++) {
      let t = rnd() - 0.5,
        w = 0.14 + rnd() * 0.51;
      let x = i % 2 ? j * 5.05 : t * 10,
        z = i % 2 ? t * 11 : j * 5.56;
      mound(x, -0.5 - rnd(), z, w, 2, w, rock, 5, 10);
      if (i % 7 === 0)
        mound(x, -0.38, z, w * 0.76, 0.45, w * 0.87, [0.29, 0.4, 0.13], 8, 9);
    }
  }
  function falls(x, y, z, width, dir) {
    for (let i = -1; i <= 1; i++) {
      let w = width * (i === 0 ? 0.66 : 0.24),
        dx = x + i * width * 0.47;
      patch(16, 14, [1, 1, 1], 7, (u, v) => {
        let t = v * v,
          h = (y + 1.7) * t;
        return [
          [
            dx + w * (u - 0.5) * (1 + t * 0.31),
            y - h,
            z +
              dir *
                (v * 0.89 + 0.044 * sin(u * 29) + 0.035 * cos(u * 16 + v * 8)),
          ],
        ];
      });
      for (let j = 0; j < 8; j++)
        mound(
          dx + w * (rnd() - 0.5),
          -1.52 - rnd() * 0.13,
          z + dir * (0.83 + rnd() * 0.37),
          0.24,
          0.29,
          0.29,
          [0.77, 0.96, 0.94],
          8,
          8,
        );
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
        ring(a, y + 0.24, b, 0.093, 1.83, red);
        ring(a, y + 0.24, b, 0.145, 0.25, rock);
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
          box(x + v, y + 0.7, b, 0.046, 0.44, 0.046, red);
          box(a, y + 0.7, z + v, 0.046, 0.44, 0.046, red);
        }
        for (let h of [0.49, 0.74, 1.84, 2.03]) {
          box(x, y + h, b, 2.65, 0.083, 0.095, red);
          box(a, y + h, z, 0.095, 0.083, 2.65, red);
        }
      }
    for (let t of [0, 1]) {
      let w = t ? 1.54 : 2.14,
        h = y + 2.03 + t * 0.78;
      box(x, h, z, w * 1.36, 0.29, w * 1.36, wood);
      for (let s of [-1, 1])
        for (let flip of [0, 1]) {
          for (let l of [0, 1])
            patch(72, 8, l ? gold : roof, 0, (u, v, i) => {
              let a = u * 2 - 1,
                r = w * (1 - v * (t ? 0.99 : 0.59)),
                b = 0.52 * a ** 4 * (1 - v) ** 2 + 0.99 * v * v;
              let yy = h + b + (l ? -0.078 + v * 0.018 : (i % 2) * 0.032);
              return [[x + r * (flip ? a : s), yy, z + r * (flip ? s : a)]];
            });
        }
    }
    ring(x, y + 3.65, z, 0.085, 0.5, gold);
  }
  cliff(7.58, 2.38, -6.9, 2.82);
  box(7.58, 2.37, -6.9, 3.64, 0.73, 3.64, rock, 4);
  pavilion(7.58, 2.42, -6.9);
  cliff(-8.91, 4.3, -7, 2.6);
  for (let [x, y, z, w] of [
    [-8.28, 3.45, -4.47, 1.6],
    [7.13, 2.12, -4.39, 1.58],
    [-6.6, 1.4, -6, 0.6],
    [10.7, 3.4, -3.9, 0.76],
  ]) {
    box(x, y - 0.02, z - 0.53, w * 1.14, y + 2, 1.07, rock, 5);
    falls(x, y, z, w, 1);
  }
  const land = mesh();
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
      board.raw();
      land.raw();
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.useProgram(pr);
    };
  }
  g.uniform1i(slot.sun, 2);
  g.uniform1i(slot.mirror, 3);
  pass(2, 1536, true)();
  const reflection = pass(3, 384, false);

  patch(1, 1, [0.9, 0.96, 0.91], 11, (u, v) => [
    [(u - 0.5) * 2, (v - 0.5) * 0.42, 0],
  ]);
  const cloud = mesh();
  // 用连续采样剔除切页或偶发停顿，保持拾取坐标始终是逻辑像素。
  let quality = 1,
    lastFrame = 0,
    slow = 0,
    fast = 0;
  function tune(now) {
    const ms = now - lastFrame;
    lastFrame = now;
    if (document.hidden) return;
    if (ms > 42) {
      fast = 0;
      slow++;
    } else {
      slow = 0;
      fast = ms < 22 ? fast + 1 : 0;
    }
    if (slow >= 12) {
      quality = Math.max(0.68, quality - 0.16);
      slow = 0;
    }
    if (fast >= 120) {
      quality = Math.min(1, quality + 0.08);
      fast = 0;
    }
  }
  function begin(cam, w, h, t, flash = [0, 0, 0], accent = [0, 0, 0]) {
    let ratio =
      Math.min(devicePixelRatio, 2, Math.sqrt(2000000 / (w * h))) * quality;
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    if (!cam.medal) reflection(cam, w, h);
    g.uniform2f(slot.screen, canvas.width, canvas.height);
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    for (let [key, val] of Object.entries({
      eye: cam.eye,
      rt: cam.r,
      up: cam.u,
      vw: cam.v,
      flash,
      accent,
    }))
      g.uniform3fv(slot[key], val);
    g.uniform4f(
      slot.proj,
      (cam.f * 2) / w,
      (cam.f * 2) / h,
      (cam.x * 2) / w - 1,
      1 - (cam.y * 2) / h,
    );
    g.uniform1f(slot.tm, t);
  }
  function mist(t) {
    g.enable(g.BLEND);
    g.depthMask(false);
    for (let j = 0; j < 20; j++) {
      let a = j * 2.4,
        r = 10 + (j % 12);
      cloud(
        [cos(a) * r + sin(t * 0.13 + j) * 2, (j % 7) - 1, sin(a) * r],
        5 + (j % 5),
        0,
        0,
        0.54,
      );
    }
    g.depthMask(true);
    g.disable(g.BLEND);
  }
  return { tune, begin, board, land, man, marks, shadow, mist, g };
}
