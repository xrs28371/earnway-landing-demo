const film = [0, 2.3, 5.3, 7.2];
function opening() {
  const T = THREE,
    V = (...a) => new T.Vector3(...a),
    { sin, cos, PI, sqrt, exp, abs, max, min } = Math,
    TAU = PI * 2,
    rnd = (i) => abs(sin(71.317 * i + 3) * 43758) % 1,
    E = (x) => ((x = min(1, max(0, x))), x * x * (3 - 2 * x));
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML =
    '<canvas></canvas><canvas></canvas><div class="title">云间雀舍<small>中国麻将</small></div>' +
    btn("跳过　›", "closeIntro()", "skip");
  document.body.append(layer);
  app.inert = $("header").inert = true;
  const [view, fx] = layer.querySelectorAll("canvas"),
    g = fx.getContext("2d", { willReadFrequently: true }),
    title = layer.querySelector(".title"),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.04, 60);
  let frame, start, r, target, screen, reflection, clip, loader, limit;
  function caption(t) {
    title.style.opacity = E((t - 7.16) / 0.25);
    title.style.transform =
      "scale(" + (1 + 1.17 * exp(-10 * max(0, t - 7.17))) + ")";
    layer.dataset.shot = t < film[3] ? "alley" : "table";
    layer.dataset.time = Math.round(t * 1000);
    layer.style.opacity = 1 - E((t - 9.6) / 0.8);
  }
  // Decoding the same camera pass avoids dropping stride phases on CPU rasterizers.
  function replay() {
    clip = document.createElement("video");
    clip.muted = true;
    clip.playsInline = true;
    loader = document.createElement("script");
    loader.src = "replay.js";

    loader.onerror = closeIntro;
    clip.onerror = closeIntro;
    clip.onended = closeIntro;
    limit = setTimeout(closeIntro, 11900);
    loader.onload = () => {
      if (!layer.isConnected) return;
      clip.src = loader.movie;
      loader.movie = null;
      clip
        .play()
        .then(() => {
          if (!layer.isConnected) return;
          layer.dataset.mode = "replay";
          // The fallback keeps one complete camera frame across aspect ratios.
          layer.style.background =
            'linear-gradient(#06172983,#0e2637cd),url("' +
            window.riverView +
            '") center / cover';
          view.hidden = true;
          let last = -1;
          const tick = () => {
            if (!layer.isConnected) return;
            const w = innerWidth,
              h = innerHeight;
            const current = Math.floor(clip.currentTime * 20);
            if (current === last && fx.width === w && fx.height === h) {
              frame = requestAnimationFrame(tick);
              return;
            }
            last = current;
            if (fx.width !== w || fx.height !== h) {
              fx.width = w;
              fx.height = h;
            }
            const width = min(w, 1.6 * h),
              height = min(h, w * 1.14);
            const x = (w - width) / 2,
              y = (h - height) / 2;
            const sw = (500 * width) / height;
            g.clearRect(0, 0, w, h);
            g.drawImage(
              clip,
              (800 - sw) * 0.5,
              0,
              sw,
              500,
              x,
              y,
              width,
              height,
            );
            if (y > 0 || x > 0) {
              const mask =
                y > 0
                  ? g.createLinearGradient(0, y, 0, h - y)
                  : g.createLinearGradient(x, 0, w - x, 0);
              const feather = y > 0 ? 0.059 : 0.13;
              mask.addColorStop(0, "#0000");
              mask.addColorStop(feather, "#000");
              mask.addColorStop(1 - feather, "#000");
              mask.addColorStop(1, "#0000");
              g.globalCompositeOperation = "destination-in";
              g.fillStyle = mask;
              g.fillRect(0, 0, w, h);
              g.globalCompositeOperation = "source-over";
              g.strokeStyle = "#d7ecff42";
              g.beginPath();
              for (let i = 0; i < 170; i++) {
                const X = w * rnd(i),
                  Y =
                    h *
                    ((rnd(12 + i) +
                      clip.currentTime * (0.54 + 0.49 * rnd(i + 71))) %
                      1);
                if (
                  Y > y + height * 0.05 &&
                  Y < h - y - height * 0.05 &&
                  X > x &&
                  X < w - x
                )
                  continue;
                g.moveTo(X, Y);
                g.lineTo(X - 1, Y + 2 + 13 * rnd(i + 23));
              }
              g.stroke();
            }
            caption(clip.currentTime);
            frame = requestAnimationFrame(tick);
          };
          tick();
        })
        .catch(closeIntro);
    };
    document.head.append(loader);
  }

  window.closeIntro = () => {
    cancelAnimationFrame(frame);
    layer.remove();
    app.inert = $("header").inert = false;
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.bumpMap?.dispose();
      o.material?.roughnessMap?.dispose();
      o.material?.dispose();
    });
    reflection?.dispose();
    if (clip) {
      clearTimeout(limit);
      loader.remove();
      loader.onload = loader.onerror = null;
      clip.onerror = clip.onended = null;
      clip.pause();
      clip.removeAttribute("src");
      clip.load();
    }
    target?.dispose();
    screen?.geometry.dispose();
    screen?.material.dispose();
    r?.dispose();
  };
  const gl = view.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return replay();
  view.addEventListener("webglcontextlost", closeIntro, { once: true });
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const soft =
    debug &&
    /swiftshader|llvmpipe/i.test(
      gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    );
  const low = soft && !location.search.includes("fullres"),
    scale = low ? 0.53 : 1;
  if (low && !location.search.includes("live")) return replay();
  reflection = new T.WebGLRenderTarget(1, 1);
  const resolution = new T.Vector2();
  r = new T.WebGLRenderer({ canvas: view, context: gl });
  scene.background = new T.Color(0xc7e1db);
  scene.fog = new T.FogExp2(0x7096a6, 0.041);
  function put(parent, obj, x = 0, y = 0, z = 0) {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const group = (p, ...a) => put(p, new T.Group(), ...a),
    mat = (color, roughness = 0.58, metalness = 0.04, opts = {}) =>
      new T.MeshStandardMaterial({ color, roughness, metalness, ...opts }),
    flat = (color) => new T.MeshBasicMaterial({ color }),
    mesh = (p, geo, m, ...a) => put(p, new T.Mesh(geo, m), ...a),
    sphere = new T.SphereGeometry(1, low ? 10 : 26, low ? 7 : 18),
    cube = new T.BoxGeometry(),
    ball = (p, m, x, y, z, a, b, c) => {
      let o = mesh(p, sphere, m, x, y, z);
      o.scale.set(a, b, c);
      return o;
    },
    stick = (p, m, a, b, d) => {
      let l = b.clone().sub(a),
        o = mesh(
          p,
          new T.CylinderGeometry(d, d, l.length(), 8),
          m,
          ...a.clone().lerp(b, 0.5).toArray(),
        );
      o.quaternion.setFromUnitVectors(V(0, 1, 0), l.normalize());
      return o;
    };
  function texture(n, paint) {
    let c = document.createElement("canvas");
    c.width = c.height = n;
    paint(c.getContext("2d"), n);
    let t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  const grain = texture(512, (c, n) => {
    c.fillStyle = "#939598";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 39000; i++) {
      c.fillStyle = i % 2 ? "#ffffff22" : "#090e1e22";
      c.fillRect(
        rnd(i) * n,
        rnd(i + 1) * n,
        2 + 27 * rnd(i + 2),
        1 + 6 * rnd(i + 4),
      );
    }
  });
  const gold = mat(0xf5bb5f, 0.29, 0.45),
    wood = mat(0x361f21),
    slate = mat(0x223744),
    wall = mat(0xe5dbc8, 0.86, 0, { map: grain }),
    wet = mat(0x66818b, 0.25, 0.26, {
      map: grain,
      bumpMap: grain,
      bumpScale: 0.034,
    }),
    water = mat(0x275561, 0.19, 0.4, { bumpMap: grain, bumpScale: 0.023 }),
    lamp = flat(0xffb456),
    hot = flat(0xffedbd),
    red = mat(0xc12919, 0.5, 0, { emissive: 0x9f1e05 });
  const batches = new Map();
  const clock = { value: 0 };
  for (let material of [water, wet]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.seconds = clock;
      shader.uniforms.mirror = { value: reflection.texture };
      shader.uniforms.viewport = { value: resolution };
      shader.vertexShader =
        "varying vec3 xyz;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\n xyz=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;",
        );
      shader.fragmentShader =
        "varying vec3 xyz;uniform float seconds;uniform sampler2D mirror;uniform vec2 viewport;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
 vec3 eye=normalize(xyz-cameraPosition);
 float a=texture2D(bumpMap,xyz.xz*vec2(.37,1.4)).r;
 float b=texture2D(bumpMap,xyz.xz*vec2(.52,.82)).g;
 float u=xyz.x-eye.x*(1.7+xyz.y)/min(-.06,eye.y);
 float k=sin(104.*xyz.z+3.*seconds+47.*a+13.*b);
 float f=abs(abs(u+.27*k+1.8*(b-.26))-1.69);
 float lit=exp(-f*3.)*(.2+1.3*a)*(.62+.38*k);
 float puddle=smoothstep(.176,.39,b+.22*a);
 outgoingLight*=.65+a;
 outgoingLight+=puddle*(vec3(.12,.235,.295)*(.25+a)+vec3(1.,.36,.065)*lit*2.25);
 if(abs(xyz.y)<.002){
 vec2 uv=gl_FragCoord.xy/viewport+vec2((b-.29)*.028+.0018*k,.0035*k);
 vec4 image=texture2D(mirror,uv);
 float coat=(.46+.48*puddle)*(1.-smoothstep(.24,.85,abs(xyz.x)))*(.87+.13*k);
 outgoingLight=outgoingLight*(1.-coat*image.a)+image.rgb*coat*.73;
 }
 #include <opaque_fragment>`,
        );
    };
  }
  function box(m, x, y, z, w, h, d, angle = 0, tilt = 0) {
    if (!batches.has(m)) batches.set(m, []);
    let o = new T.Object3D();
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(angle, 0, tilt);
    o.updateMatrix();
    batches.get(m).push(o.matrix);
  }
  const halo = texture(128, (c) => {
    let l = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    l.addColorStop(0, "#ffdc85");
    l.addColorStop(0.19, "#ff812da0");
    l.addColorStop(0.56, "#ff60162b");
    l.addColorStop(1, "#ff500000");
    c.fillStyle = l;
    c.fillRect(0, 0, 128, 128);
  });
  const radiance = new T.SpriteMaterial({
    map: halo,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
  });

  function lantern(x, y, z) {
    box(wood, x, y + 0.37, z, 0.019, 0.55, 0.019);
    ball(scene, lamp, x, y, z, 0.155, 0.206, 0.155);
    for (let j of [-1, 1])
      ball(scene, red, x, y + j * 0.133, z, 0.129, 0.066, 0.129);
    put(scene, new T.Sprite(radiance), x, y, z + 0.235).scale.setScalar(1.47);
    for (let s of [-1, 1]) box(gold, x, y + s * 0.192, z, 0.13, 0.043, 0.13);
    box(red, x, y - 0.31, z, 0.035, 0.23, 0.035);
  }
  // Narrow causeway rising out of the canal
  for (let i = -14; i < 53; i++) {
    let z = -i * 0.43;
    for (let j = -1; j <= 1; j++)
      box(wet, j * 0.91 + (i % 2) * 0.15, -0.065, z, 0.905, 0.13, 0.424);
    for (let s of [-1, 1]) {
      box(slate, 1.36 * s, 0.026, z, 0.21, 0.18, 0.426);
      if (i % 5 === 0) {
        for (let [y, w, h] of [
          [0.2, 0.23, 0.17],
          [0.44, 0.16, 0.42],
          [0.65, 0.21, 0.06],
          [0.7, 0.185, 0.04],
        ])
          box(wet, s * 1.36, y, z, w, h, w);
        box(slate, s * 1.36, 0.49, z - 1.075, 0.104, 0.104, 2.15);
        box(slate, s * 1.36, 0.28, z - 1.075, 0.073, 0.081, 2.15);
      }
    }
  }
  box(water, 0, -0.32, -8, 42, 0.07, 38);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      let z = 1.7 - i * 3.8 + s * 0.84,
        x = s * (3.25 + 1.25 * rnd(i + 17 * s)),
        h = 2.36 + rnd(i + 27 * s) * 0.8;
      box(wall, x + s * 1.64, h - 0.4, z, 3.23, 2 * h, 3.71);
      for (let k = 0; k < 2; k++) {
        let y = h * (1 + k) - 0.24;
        box(wood, x, y - 0.09, z, 0.67, 0.22, 3.85);
        for (let j = -17; j <= 17; j++) {
          let d = j / 17;
          box(
            slate,
            x - 0.29 * s,
            y + 0.15 + 0.27 * d ** 4,
            z + d * 1.94,
            1.63,
            0.12,
            0.119,
            0,
            s * 0.29,
          );
          box(
            wood,
            x - 0.26 * s,
            y - 0.06 + 0.27 * d ** 4,
            z + d * 1.94,
            1.52,
            0.056,
            0.065,
            0,
            s * 0.29,
          );
        }
        for (let j = -2; j <= 2; j++) {
          let a = z + j * 0.74;
          box(wood, x - s * 0.09, y - 1.43, a, 0.13, 2.8, 0.088);
          if (j === 2) continue;
          box(
            rnd(i * j + 7 * s + k) > 0.38 ? lamp : wood,
            x - s * 0.04,
            y - 1.11,
            a + 0.37,
            0.071,
            1.32,
            0.66,
          );
          for (let b = 1; b < 7; b++)
            box(
              wood,
              x - s * 0.111,
              y - 1.11,
              a + b * 0.106,
              0.052,
              1.39,
              0.028,
            );
          for (let b of [-0.64, -0.39, 0.39, 0.64])
            box(wood, x - s * 0.11, y - 1.11 + b, a + 0.37, 0.06, 0.047, 0.75);
        }
        if (k === 0 || i % 2) lantern(x - s * 0.91, y - 0.48, z - 1.4);
      }
      if (i % 2 === 0) {
        let X = s * 1.66;
        box(wood, X, 1.13, z, 0.072, 2.87, 0.072);
        box(wood, X, 2.49, z, 0.12, 0.095, 0.91);
        lantern(X, 2.02, z + 0.35);
      }
    }
  }
  // Distant stone span across the approach
  for (let j = -40; j <= 40; j++) {
    let a = (j * 1.55) / 40;
    box(
      slate,
      5 * sin(a),
      3.19 * cos(a),
      -18,
      0.212,
      0.52,
      1.2,
      0,
      -Math.atan2(3.19 * sin(a), 5 * cos(a)),
    );
    if (!(j % 4))
      box(slate, 5 * sin(a), 3.19 * cos(a) + 0.55, -18, 0.11, 0.76, 0.12);
    box(wet, 5 * sin(a), 3.19 * cos(a) + 0.92, -18, 0.21, 0.1, 0.14, 0, -a);
  }
  if (typeof Image !== "undefined" && window.riverView) {
    const panorama = new T.TextureLoader().load(window.riverView);
    panorama.colorSpace = T.SRGBColorSpace;
    mesh(
      scene,
      new T.PlaneGeometry(42, 25),
      new T.MeshBasicMaterial({ map: panorama, fog: false }),
      0,
      3.65,
      -23,
    );
  }
  // Hanging willow sprays, individually curved and lit in world space
  const foliage = [mat(0x183834), mat(0x305348), mat(0x495d42)];
  for (let s of [-1, 1])
    for (let row = 0; row < 4; row++) {
      let z = 0.5 - row * 3.85 + s * 0.64;
      for (let i = 0; i < 13; i++) {
        let id = i + row * 29 + s * 121,
          x = s * (1.23 + 1.91 * rnd(id)),
          y = 3.89 + 0.75 * rnd(id + 7),
          len = 0.78 + 1.58 * rnd(id + 5);
        for (let j = 0; j < 20; j += low ? 2 : 1) {
          let u = j / 20,
            a = sin(3 * u + id),
            b = s * (j % 2 ? 1 : -1) * (0.42 + 0.72 * rnd(j + id)),
            X = x + 0.18 * a,
            Y = y - len * u,
            Z = z + 0.65 * sin(id) + 0.14 * u;
          box(
            wood,
            X,
            Y,
            Z,
            0.008,
            len / 19,
            0.008,
            0,
            (0.54 * cos(3 * u + id)) / len,
          );
          box(
            foliage[(j + i) % 3],
            X + b * 0.024,
            Y - 0.079,
            Z,
            0.032,
            0.208,
            0.013,
            0.48 * a,
            b * (0.27 + 0.19 * a),
          );
        }
      }
    }
  for (let [m, list] of batches) {
    let o = new T.InstancedMesh(
      foliage.includes(m) ? new T.OctahedronGeometry(0.55) : cube,
      m,
      list.length,
    );
    list.forEach((a, i) => o.setMatrixAt(i, a));
    scene.add(o);
  }
  scene.add(new T.HemisphereLight(0xd8f5ff, 0xb49b94, 1.24));
  put(scene, new T.DirectionalLight(0xffedd6, 1.48), -4, 6, 3);
  put(scene, new T.DirectionalLight(0xbceeff, 3.3), 3, 3, -4);
  const world = group(scene),
    body = group(world),
    head = group(body, 0, 1.55, 0),
    parasol = group(world);
  world.name = "Walker";
  parasol.name = "Parasol";
  put(world, new T.PointLight(0xff8a39, 4, 5), -1.37, 1.79, -0.43);
  put(world, new T.PointLight(0xffaf54, 2.3, 4), 1.29, 1.54, 0.32);
  function grid(p, m, N, M, fun) {
    let geo = new T.PlaneGeometry(1, 1, N, M),
      o = mesh(p, geo, m),
      attr = geo.attributes.position;
    o.frustumCulled = false;
    o.shape = (f) => {
      for (let j = 0; j <= M; j++)
        for (let i = 0; i <= N; i++)
          attr.setXYZ(j * (N + 1) + i, ...f(i / N, j / M));
      attr.needsUpdate = true;
      geo.computeVertexNormals();
    };
    if (fun) o.shape(fun);
    return o;
  }
  function silk(base, bloom, fan = false) {
    return texture(1024, (c, n) => {
      c.fillStyle = base;
      c.fillRect(0, 0, n, n);
      for (let i = 0; i < 1024; i++) {
        c.fillStyle = i % 2 ? "#ffffff09" : "#00000009";
        c.fillRect(0, i, n, 1);
      }
      if (fan)
        for (let i = 0; i < 32; i++) {
          let a = i * 32,
            l = c.createLinearGradient(a, 0, a + 32, 0);
          l.addColorStop(0, "#2b031585");
          l.addColorStop(0.42, "#ff914b44");
          l.addColorStop(1, "#38090544");
          c.fillStyle = l;
          c.fillRect(a, 0, 32, n);
        }
      for (let i = 0; i < (fan ? 9 : 13); i++) {
        c.save();
        c.translate(rnd(i + 15) * n, rnd(i + 40) * 1050);
        c.rotate(i * 4);
        for (let j = 0; j < 28; j++) {
          c.strokeStyle = "#ffd088a8";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(4, -11);
          c.stroke();
          c.translate(4, -11);
          c.rotate(sin(j * 2 + i) * 0.41);
          if (j % 3) continue;
          c.save();
          c.translate(26 * sin(j), 0);
          let size = 4 + 12 * rnd(i * 32 + j);
          for (let k = 0; k < 5; k++) {
            c.rotate(TAU / 5);
            c.fillStyle = (j + i) % 2 ? bloom : "#ffdf9cce";
            c.beginPath();
            c.ellipse(size * 0.84, 0, size, size * 0.58, 0, 0, TAU);
            c.fill();
          }
          c.restore();
        }
        c.restore();
      }
      c.fillStyle = "#f9cc74";
      for (let y of [4, 16, 1008, 1018]) c.fillRect(0, y, n, 4);
    });
  }
  const both = { side: T.DoubleSide },
    skin = mat(0xd69b80, 0.76, 0, both),
    ink = mat(0x1b1118, 0.46, 0.025, both),
    shoe = mat(0x491622, 0.32, 0.17),
    robe = mat(0xffffff, 0.57, 0.05, {
      ...both,
      map: silk("#07504f", "#ee8771"),
      bumpMap: grain,
      bumpScale: 0.00072,
      roughnessMap: grain,
    }),
    paper = mat(0xffffff, 0.72, 0, {
      ...both,
      map: silk("#b81326", "#ffb076", true),
      emissive: 0x440109,
    });
  if (typeof Image !== "undefined" && window.brocade) {
    const embroidery = new T.TextureLoader().load(window.brocade);
    embroidery.colorSpace = T.SRGBColorSpace;
    embroidery.anisotropy = 4;
    robe.map.dispose();
    robe.map = embroidery;
  }
  robe.onBeforeCompile = (q) => {
    q.fragmentShader = q.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\n roughnessFactor=.39+.29*roughnessFactor;",
      )
      .replace(
        "#include <opaque_fragment>",
        `
 vec3 warp=normalize(cross(normal,vec3(.01,1.,0.)));
 vec3 halfDir=normalize(normalize(vViewPosition)+vec3(-.86,.44,.19));
 float sheen=pow(max(dot(normal,halfDir),0.),5.)*exp(-24.*pow(abs(dot(warp,halfDir)),2.));
 outgoingLight+=vec3(.195,.164,.104)*sheen+vec3(.06,.19,.17)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 #include <opaque_fragment>`,
      );
  };
  const joint = (p, name) => {
    let a = put(p, new T.Bone());
    a.name = name;
    return a;
  };
  const pelvis = joint(world, "Pelvis"),
    spine = joint(pelvis, "Spine"),
    neck = joint(spine, "Neck");
  neck.position.set(0, 0.499, -0.02);
  // Stand collar, with a piped edge following the base of the neck.
  const binding = mat(0x093836, 0.57, 0, both);
  grid(neck, binding, 48, 8, (u, v) => [
    sin(TAU * u) * (0.061 + 0.015 * v),
    0.018 - 0.067 * v,
    cos(TAU * u) * (0.06 + 0.013 * v),
  ]);
  const braid = mesh(
    neck,
    new T.TorusGeometry(0.061, 0.0025, 6, 48),
    gold,
    0,
    0.018,
    0,
  );
  braid.rotation.x = PI / 2;
  ball(neck, skin, 0, 0.022, 0, 0.049, 0.094, 0.048);
  ball(neck, ink, 0, 0.148, -0.014, 0.102, 0.14, 0.114);
  ball(neck, ink, -0.019, 0.228, 0.082, 0.079, 0.068, 0.065);
  stick(neck, gold, V(-0.11, 0.205, 0.09), V(0.135, 0.255, 0.087), 0.0034);
  for (let i = 0; i < 9; i++)
    ball(
      neck,
      i % 3 ? red : gold,
      0.066 + 0.022 * cos(i * 2.4),
      0.213 + 0.023 * sin(i * 2.4),
      0.105,
      0.014,
      0.013,
      0.013,
    );
  robe.map.anisotropy = 4;
  paper.map.anisotropy = 4;
  const locks = Array.from({ length: 18 }, (_, i) =>
    grid(neck, i % 5 ? ink : mat(0x371e1a, 0.44, 0, both), 8, 24),
  );
  const wrap = grid(
    spine,
    mat(0xc75440, 0.68, 0, {
      ...both,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
    14,
    48,
  );
  const panels = [grid(pelvis, robe, 64, 92), grid(pelvis, robe, 64, 92)];
  const shape = new T.CatmullRomCurve3(
    [
      [0.507, 0.059, 0.057],
      [0.455, 0.069, 0.063],
      [0.417, 0.172, 0.084],
      [0.371, 0.18, 0.102],
      [0.294, 0.158, 0.111],
      [0.17, 0.123, 0.09],
      [0.115, 0.13, 0.101],
      [0.02, 0.169, 0.126],
      [-0.05, 0.178, 0.134],
      [-0.159, 0.17, 0.116],
      [-0.31, 0.157, 0.104],
      [-0.48, 0.171, 0.115],
      [-0.56, 0.182, 0.12],
    ].map((a) => V(...a)),
    false,
    "catmullrom",
    0.38,
  );
  const rows = Array.from({ length: 93 }, (_, i) => shape.getPointAt(i / 92));
  const limbs = [-1, 1].map((s) => {
    const hip = joint(pelvis, "Hip"),
      knee = joint(hip, "Knee"),
      foot = joint(world, "Shoe"),
      shoulder = joint(spine, "Shoulder"),
      elbow = joint(shoulder, "Elbow"),
      hand = joint(world, "Wrist");
    ball(foot, shoe, 0, 0.029, -0.09, 0.043, 0.029, 0.093);
    ball(foot, shoe, 0, 0.077, 0, 0.036, 0.039, 0.044);
    stick(foot, shoe, V(0, 0.005, 0.034), V(0, 0.083, 0.02), 0.008);
    ball(foot, skin, 0, 0.071, -0.045, 0.032, 0.029, 0.08).rotation.x = -0.45;
    // Roll on the actual support points of the outsole and heel.
    const sole = new T.Shape();
    sole.moveTo(-0.03, -0.156);
    sole.lineTo(0.03, -0.156);
    sole.quadraticCurveTo(0.051, -0.1, 0.032, -0.05);
    sole.lineTo(-0.032, -0.05);
    sole.quadraticCurveTo(-0.051, -0.1, -0.03, -0.156);
    const pad = mesh(
      foot,
      new T.ExtrudeGeometry(sole, { depth: 0.006, bevelEnabled: false }),
      shoe,
      0,
      0.006,
      0,
    );
    pad.rotation.x = PI / 2;
    mesh(foot, new T.BoxGeometry(0.015, 0.012, 0.022), shoe, 0, 0.006, 0.035);
    ball(foot, gold, 0, 0.104, 0, 0.035, 0.006, 0.041);
    if (s === 1) {
      // Hand space is aligned to the umbrella shaft. Fingers curl around it.
      ball(hand, skin, 0.015, -0.01, 0.018, 0.02, 0.04, 0.027);
      for (let j = 0; j < 4; j++) {
        const path = new T.CatmullRomCurve3(
          Array.from({ length: 8 }, (_, i) => {
            const a = -0.26 + i * 0.49;
            return V(
              0.02 * cos(a),
              0.021 - j * 0.015 - (0.004 * i) / 7,
              -0.017 * sin(a),
            );
          }),
        );
        mesh(
          hand,
          new T.TubeGeometry(path, 13, 0.008 - j * 0.00035, 7, false),
          skin,
        );
      }
      ball(hand, skin, -0.01, 0.007, 0.019, 0.011, 0.028, 0.011).rotation.z =
        -0.71;
      ball(hand, gold, 0.012, -0.039, 0.035, 0.024, 0.004, 0.025).rotation.x =
        -0.5;
    } else {
      ball(hand, skin, 0, -0.024, 0, 0.021, 0.046, 0.032);
      for (let j = 0; j < 4; j++)
        ball(
          hand,
          skin,
          0.005,
          -0.073 + 0.003 * (j - 1) ** 2,
          (j - 1.5) * 0.013,
          0.007,
          0.037,
          0.007,
        ).rotation.z = 0.19;
      ball(hand, skin, 0.014, -0.029, -0.026, 0.01, 0.031, 0.011).rotation.x =
        0.5;
      ball(hand, gold, 0, 0.007, 0, 0.028, 0.005, 0.03);
    }
    return {
      hip,
      knee,
      foot,
      shoulder,
      elbow,
      hand,
      leg: grid(world, skin, 26, 44),
      arm: grid(world, skin, 24, 36),
      sleeve: grid(world, robe, 30, 16),
    };
  });
  // Solve equal length segments in the plane of the bend pole.
  function bend(a, b, L, pole) {
    const d = b.clone().sub(a),
      h = sqrt(max(0, L * L - d.lengthSq() * 0.25));
    d.normalize();
    return a
      .clone()
      .lerp(b, 0.5)
      .addScaledVector(pole.addScaledVector(d, -pole.dot(d)).normalize(), h);
  }
  function limb(surface, a, b, c, radii) {
    const axis = new T.CatmullRomCurve3([
      a,
      a.clone().lerp(b, 0.84),
      b,
      b.clone().lerp(c, 0.16),
      c,
    ]);
    const n = surface.geometry.parameters.heightSegments,
      ring = [];
    for (let j = 0; j <= n; j++) {
      let u = j / n,
        p = axis.getPointAt(u),
        d = axis.getTangentAt(u),
        v = V(1, 0, 0).cross(d).normalize(),
        w = d.clone().cross(v);
      let k = u * (radii.length - 1),
        i = min(radii.length - 2, Math.floor(k)),
        r = radii[i] + (radii[i + 1] - radii[i]) * E(k - i);
      ring.push([p, v.multiplyScalar(r * 1.08), w.multiplyScalar(r)]);
    }
    surface.shape((u, v) => {
      let [p, x, y] = ring[Math.round(v * n)];
      return p
        .clone()
        .addScaledVector(x, cos(TAU * u))
        .addScaledVector(y, sin(TAU * u))
        .toArray();
    });
  }
  const roof = (u, v) => {
    let a = u * TAU,
      r = 0.591 * v,
      f = cos(a * 32);
    return [sin(a) * r, -0.126 * v - 0.094 * v * v + 0.007 * v * f, cos(a) * r];
  };
  grid(parasol, paper, 192, 30, roof);
  stick(parasol, wood, V(0, -0.98, 0), V(0, 0.038, 0), 0.011);
  ball(parasol, gold, 0, 0.026, 0, 0.017, 0.038, 0.017);
  for (let i = 0; i < 32; i++) {
    let u = i / 32;
    stick(parasol, gold, V(0, -0.274, 0), V(...roof(u, 0.57)), 0.002);
    stick(parasol, gold, V(...roof(u, 1)), V(...roof(u + 1 / 32, 1)), 0.0021);
  }
  function pose(t) {
    let phase = (t * TAU) / 1.36,
      wave = sin(phase - 0.14),
      lift = -0.017 * cos(phase * 2 - 0.28);
    world.position.z = gait(t, 0).root;
    pelvis.position.set(-0.041 * wave, 0.947 + lift, 0);
    pelvis.rotation.set(0, -0.116 * cos(phase), -0.049 * wave);
    spine.rotation.set(0.034, 0.204 * cos(phase - 0.26), 0.077 * wave);
    neck.rotation.set(-0.045, 0.076 * sin(phase - 0.65), -0.055 * wave);
    parasol.position.set(0.112 - 0.027 * wave, 2.037 + 0.6 * lift, -0.105);
    parasol.rotation.set(
      0.145 + 0.033 * sin(phase - 0.45),
      0.08 * sin(phase),
      0.205 + 0.034 * wave,
    );
    world.updateMatrixWorld(true);
    const loc = (p, v = V()) => world.worldToLocal(p.localToWorld(v));
    const joints = [];
    limbs.forEach(
      ({ hip, knee, foot, leg, shoulder, elbow, arm, sleeve, hand }, i) => {
        const s = i ? 1 : -1,
          f = gait(t, i);
        foot.position.set(f.x, f.y, f.z);
        foot.rotation.x = f.roll;
        hip.position.set(0.082 * s, 0, 0);
        let a = loc(hip),
          b = loc(foot, V(0, 0.107, 0)),
          m = bend(a, b, 0.434, V(0.091 * s, 0, -1));
        knee.position.copy(hip.worldToLocal(world.localToWorld(m.clone())));
        joints.push([knee.position.z, m.y, b.z]);
        limb(
          leg,
          a,
          m,
          b,
          [
            0.081, 0.083, 0.076, 0.066, 0.052, 0.05, 0.055, 0.046, 0.032, 0.024,
            0.027,
          ],
        );
        shoulder.position.set(0.164 * s, 0.371, 0);
        a = loc(shoulder);
        b = i
          ? loc(parasol, V(0.012, -0.724, 0.033))
          : V(
              a.x - 0.056,
              0.787 + lift + 0.034 * cos(phase) ** 2,
              -0.046 - 0.173 * cos(phase - 0.35),
            );
        m = bend(a, b, 0.278, i ? V(0.093, -1, 0.25) : V(-0.12, 0, 1));
        elbow.position.copy(
          shoulder.worldToLocal(world.localToWorld(m.clone())),
        );
        hand.position.copy(b);
        if (i) {
          hand.position.copy(loc(parasol, V(0, -0.693, 0)));
          hand.quaternion.copy(parasol.quaternion);
        } else hand.rotation.x = 0.2 + 0.26 * cos(phase);
        limb(
          arm,
          a,
          m,
          b,
          [0.051, 0.049, 0.044, 0.038, 0.032, 0.035, 0.031, 0.024, 0.021],
        );
        limb(
          sleeve,
          a.clone().add(V(-s * 0.019, 0.056, 0)),
          a.clone().lerp(m, 0.19),
          a.clone().lerp(m, 0.55),
          [0.016, 0.05, 0.058, 0.058, 0.055, 0.051],
        );
      },
    );
    // Sample the swept leg sections in pelvic coordinates. Keep each silk
    // cross section outside both calves, with room for the raised knee.
    const sections = rows.map(() => []);
    const inverse = pelvis.matrixWorld.clone().invert();
    const point = V();
    for (let { leg } of limbs) {
      const buf = leg.geometry.attributes.position;
      const trans = inverse.clone().multiply(leg.matrixWorld);
      for (let i = 0; i < buf.count; i += 2) {
        point.fromBufferAttribute(buf, i).applyMatrix4(trans);
        if (point.y < -0.61) continue;
        let lo = 0,
          hi = 92;
        while (hi - lo > 1) {
          let mid = (lo + hi) >> 1;
          if (rows[mid].x > point.y) lo = mid;
          else hi = mid;
        }
        for (let n = max(0, lo - 1); n <= min(92, hi + 1); n++)
          sections[n].push([point.x, point.z]);
      }
    }
    const envelope = sections.map((points) => {
      let [neg, pos] = [0.147, 0.147],
        front = 0.13,
        back = 0.13;
      for (let [x, z] of points) {
        neg = max(neg, -x + 0.013);
        pos = max(pos, x + 0.013);
        front = max(front, -z + 0.021);
        back = max(back, z + 0.019);
      }
      return [neg, pos, front, back];
    });
    const widths = envelope.map((_, n) => {
      const reach = [0, 0, 0, 0];
      for (let j = -3; j <= 3; j++) {
        const limit = envelope[min(92, max(0, n + j))];
        for (let h = 0; h < 4; h++) reach[h] += (limit[h] * (4 - abs(j))) / 16;
      }
      return reach;
    });
    panels.forEach((panel, i) =>
      panel.shape((u, v) => {
        let { x: y, y: w, z: r } = rows[Math.round(v * 92)],
          d = E((-y - 0.056) / 0.5),
          split = E((-y - 0.289) / 0.27),
          a = PI * (u - 0.5 + i),
          side = sin(a);
        a -= side * (i ? -1 : 1) * split * (0.22 + 0.14 * cos(phase) * side);
        let k = sin(a),
          l = cos(a),
          f = E((y - 0.062) / 0.35),
          rot = f * spine.rotation.y;
        let folds =
          0.0036 *
            sin(96 * y + 3 * k + sin(phase)) *
            exp(-((y - 0.115) ** 2) * 88) +
          d *
            (0.009 * sin(13 * a + 3 * y + sin(phase - 4 * d)) +
              0.004 * sin(23 * a - 5 * y));
        let x = (w + folds) * k - f * y * spine.rotation.z,
          z = (r + folds) * l + 0.014 * exp(-y * y * 104) - 0.027 * f;
        let [kz, my, bz] = joints[k > 0 ? 1 : 0];
        let blend = 0.5 * E(1 - abs(k) * 2);
        kz += (joints[k > 0 ? 0 : 1][0] - kz) * blend;
        bz += (joints[k > 0 ? 0 : 1][2] - bz) * blend;
        z +=
          d * (kz * 0.72 + split * (bz - kz) * 0.39) * (0.68 + 0.32 * abs(k)) +
          0.033 * d * sin(phase - 2 * d) * k;
        z += d * l * (0.061 + 0.06 * abs(cos(phase)));
        if (y < -0.012) {
          const drape = E((-y - 0.012) / 0.124),
            oldX = x,
            oldZ = z;
          const reach = widths[Math.round(v * 92)];
          const edge = reach[k > 0 ? 1 : 0];
          x = k * (max(w, edge + 0.009) + folds);
          const bezel = sqrt(max(0, 1 - k * k * k * k));
          z =
            (l > 0 ? 1 : -1) *
            max(abs(z), bezel * (reach[l > 0 ? 3 : 2] + folds + 0.012));
          x = oldX + (x - oldX) * drape;
          z = oldZ + (z - oldZ) * drape;
        }
        return [
          x * cos(rot) + z * sin(rot),
          y +
            0.021 * split * sin(a * 4 + phase - 0.74) +
            0.032 * split * abs(k),
          z * cos(rot) - x * sin(rot),
        ];
      }),
    );
    locks.forEach((o, i) =>
      o.shape((u, v) => {
        let a = TAU * u,
          b = i / 17 - 0.5,
          r =
            (0.015 + 0.005 * cos(i)) *
            sqrt(1 - v) *
            (0.54 + 0.46 * sin(PI * v));
        return [
          b * 0.094 -
            0.023 +
            0.018 * sin(7 * v + i) * v +
            0.071 * v * v * sin(phase - 3 * v) -
            0.04 * v * v +
            r * sin(a),
          0.218 - v * (0.324 + 0.094 * rnd(i)),
          0.102 + 0.04 * sin(v * PI) + 0.075 * v + 0.006 * sin(i) + r * cos(a),
        ];
      }),
    );
    wrap.shape((u, v) => [
      -0.104 -
        0.397 * v +
        0.081 * v * sin(phase - 7 * v) +
        0.087 * (u - 0.5) * sin(8 * v),
      0.431 -
        0.52 * v +
        0.109 * v * sin(7 * v - 3 * t) +
        0.104 * (u - 0.5) * cos(8 * v),
      0.079 + 0.63 * v + 0.09 * v * cos(phase - 6 * v) + 0.065 * u,
    ]);
  }
  let W, H;
  function project(v) {
    let a = v.clone().project(cam);
    return [((1 + a.x) * W) / 2, ((1 - a.y) * H) / 2, a.z];
  }
  function glow(x, y, r, c) {
    let l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, c);
    l.addColorStop(1, c.slice(0, 7) + "00");
    g.fillStyle = l;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function line(x, y, X, Y, c, w = 1) {
    g.beginPath();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  function paint(t) {
    const pulse = exp(-abs(t - 7.19) * 5),
      beat = max(0, cos((TAU * t) / 0.68)) ** 10,
      Z = world.position.z,
      S = min(H, W * 1.85);
    g.clearRect(0, 0, W, H);
    g.save();
    g.scale(1, 0.28);
    for (let i = 0; i < 15; i++) {
      let x = W * ((rnd(i) + 0.019 * t) % 1);
      if (abs(x - W * 0.5) > S * 0.19)
        glow(x, ((0.48 + 0.15 * rnd(i + 1)) * H) / 0.28, S * 0.36, "#bcf9ff25");
    }
    g.restore();
    g.globalCompositeOperation = "source-over";
    let [x, y] = project(V(0, 0, Z));
    g.save();
    g.translate(x, y);
    g.scale(1, 0.19);
    glow(0, 0, S * 0.151, "#011124bf");
    g.restore();
    for (let i = 0; i < 2; i++) {
      let f = gait(t, i),
        [X, Y] = project(V(f.x, 0, Z + f.z)),
        k = f.p * 3.85;
      g.save();
      g.translate(X, Y);
      g.scale(1, 0.31);
      glow(0, 0, S * 0.041, "#051021df");
      g.restore();
      if (k < 1) {
        g.strokeStyle = "rgba(202,252,255," + 0.78 * (1 - k) + ")";
        for (let j of [0.7, 1]) {
          g.beginPath();
          g.ellipse(X, Y, k * j * S * 0.125, k * j * S * 0.024, 0, 0, TAU);
          g.stroke();
        }
        for (let j = 0; j < 50; j++) {
          let a = j * 7.6,
            dx = k * S * 0.149 * sqrt(rnd(j)) * cos(a),
            dy = S * (k * 0.027 * sin(a) - k * (1 - k) * 0.204 * rnd(j + 1));
          line(
            X + dx,
            Y + dy,
            X + dx * 1.04,
            Y + dy + S * 0.005,
            "#dcfffdba",
            1.3 * k ** 0.35 * (1 - k),
          );
        }
      }
    }
    for (let i = 0; i < 465; i++) {
      let a = rnd(i),
        x = ((rnd(i + 1) + 8 - t * 0.07) % 1) * W,
        y = ((rnd(i + 3) + t * (0.68 + a)) % 1) * H;
      line(x, y, x - a * 2, y + a * a * H * 0.032, "#d9f6ff41", 0.4 + a * 0.64);
      if (i < 100) {
        let k = (a + t * 1.2) % 1,
          X = rnd(i + 5) * W,
          Y = (0.68 + 0.32 * rnd(i + 7)) * H;
        if (abs(X - W * 0.5) < S * 0.11) continue;
        g.beginPath();
        g.ellipse(X, Y, 14 * k, 2 * k, 0, 0, TAU);
        g.strokeStyle = "rgba(195,234,255," + 0.38 * (1 - k) + ")";
        g.stroke();
      }
      if (i < 145) {
        let v = 0.53 + 0.47 * rnd(i + 73),
          k = (a + t * 3.4) % 1,
          b = rnd(i + 91) * 0.5 - 0.25;
        let p = parasol.localToWorld(V(...roof(b, v))),
          [X, Y] = project(p);
        line(
          X,
          Y - S * 0.052 * k * (1 - k),
          X + 1,
          Y - S * 0.052 * k * (1 - k) + 2,
          "#edfcffd0",
          1.25,
        );
      }
    }
    // Beads grow at rib tips and break loose under gravity.
    for (let i = -8; i <= 8; i++) {
      const u = (t * (1.38 + 0.72 * rnd(i)) + rnd(i + 61)) % 1,
        fall = max(0, (u - 0.54) / 0.46);
      const p = parasol.localToWorld(V(...roof(i / 32, 1)));
      p.y -= 0.009 + 0.66 * fall * fall;
      p.x -= fall * 0.043;
      p.z += fall * 0.21;
      const [x, y] = project(p),
        size = S * 0.0026 * (0.45 + min(1, u * 2));
      g.globalAlpha = 1 - fall ** 3;
      line(x, y - size * (1 + fall * 4), x, y + size, "#a8e5f6c0", size * 0.76);
      line(x, y, x + 0.3, y + size, "#fffdfa", size * 0.52);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "lighter";
    let energy = 0.11 + 0.13 * beat + 0.91 * pulse + 0.36 * E((t - 5) / 2);
    for (let i = 0; i < 135; i++) {
      let a = TAU * rnd(i),
        d = (0.255 + ((t * 0.73 + rnd(i + 100)) % 1) * 0.7) * S,
        l = (0.01 + 0.37 * rnd(i + 37)) * S * energy;
      g.globalAlpha = min(1, energy * rnd(i + 27));
      line(
        W * 0.5 + d * cos(a),
        H * 0.48 + d * sin(a),
        W * 0.5 + (d + l) * cos(a),
        H * 0.48 + (d + l) * sin(a),
        "#ffe3a078",
        0.5 + rnd(i) * 1.6,
      );
    }
    g.globalAlpha = 1;
    // Tapered comet trails and concentric ink strokes around the title hit
    let flare = E((t - 5.48) / 1.5) * (1 - 0.76 * E((t - 7.34) / 1.41));
    if (flare > 0) {
      for (let i = 0; i < 225; i++) {
        let a = rnd(i + 467) * TAU,
          progress = (rnd(i + 173) + t * 0.86) % 1,
          rad = S * (0.119 + 0.67 * progress * progress),
          x = W / 2 + rad * cos(a),
          y = H * 0.48 + rad * sin(a),
          len = (0.012 + 0.125 * progress) * S * rnd(i + 44);
        g.globalAlpha = flare * sin(progress * PI) * 0.93;
        let color = i % 4 ? "#ffc46c" : "#7bffff";
        line(
          x,
          y,
          x + cos(a) * len,
          y + sin(a) * len,
          color,
          0.55 + 1.64 * rnd(i + 71),
        );
        if (i % 3 === 0) glow(x, y, S * 0.024, color + "ac");
      }
      g.globalAlpha = 1;
    }
    for (let j = 0; j < 6; j++) {
      let a = t * 1.89 + j * 1.047;
      g.save();
      g.translate(W * 0.5, H * 0.51);
      g.rotate(a);
      g.scale(1, 0.52 + 0.12 * sin(t + j));
      for (let n = 0; n < 5; n++) {
        g.beginPath();
        let radius = S * (0.288 + 0.119 * sin(j + 2 * t) + n * 0.006);
        g.arc(0, 0, radius, 0, 1.62);
        g.globalAlpha = (0.001 + flare * 0.92) / (1 + n);
        g.strokeStyle = j % 3 ? "#ffbe62" : "#63e5ef";
        g.lineWidth = n ? 1 : 3.1;
        g.stroke();
        if (!n) {
          glow(radius, 0, S * 0.072, "#ffe981cf");
          line(radius - 21, 0, radius + 23, 0, "#ffe590", 1.4);
          line(radius, -28, radius, 28, "#ffffff");
        }
      }
      g.restore();
    }
    g.globalAlpha = 1;
    for (let j = 0; j < 3; j++) {
      let phase = t * 2 + j * 2.08;
      for (let i = 0; i < 96; i++) {
        let a = phase + i * 0.013,
          b = 0.226 + 0.067 * cos(a * 0.54 + j),
          x = W * 0.5 + S * b * sin(a),
          y = H * 0.54 + S * (0.306 * cos(a * 0.68 + j) + 0.094 * sin(a * 2));
        if (abs(x - W * 0.5) < S * 0.104 && cos(a) < 0) continue;
        g.globalAlpha = (i / 96) ** 2 * min(1, energy * 1.8);
        let c = j ? "#ffc471" : "#72f5ef";
        line(
          x,
          y,
          x + S * 0.004 * cos(a),
          y - S * 0.0027 * sin(a * 0.68 + j) + S * 0.0024 * cos(a * 2),
          c,
          1.7,
        );
        if (i % 5 === 0) glow(x, y, S * 0.026, c + "88");
        if (i === 95) {
          glow(x, y, 36, c + "ab");
          line(x - 17, y, x + 17, y, "#ffefbd");
          line(x, y - 19, x, y + 19, "#fffedd");
        }
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 100; i++) {
      let a = rnd(i),
        u = (a + t * (0.074 + 0.09 * rnd(i + 2))) % 1,
        X = W * ((rnd(i + 6) + 2 - t * 0.084 + 0.09 * sin(7 * u + i)) % 1),
        Y = u * H;
      if (abs(X - W * 0.5) < S * 0.108 && i % 6) continue;
      g.save();
      g.translate(X, Y);
      g.rotate(t * 2 + i);
      let l = (0.003 + 0.011 * a ** 4) * S * (1 + pulse * 2);
      g.scale(l, l * (0.16 + 0.45 * abs(sin(t * 3 + i))));
      g.fillStyle = i % 4 ? "#ffa398df" : "#ffe09ddf";
      g.beginPath();
      g.moveTo(-1, 0);
      g.quadraticCurveTo(0.15, -1.8, 1, 0);
      g.quadraticCurveTo(0.2, 1.28, -1, 0);
      g.fill();
      if (i % 4 === 0) {
        line(-1.5, 0, 0.9, 0, "#783724", 0.078);
        for (let j = 0; j < 7; j++)
          line(j * 0.22 - 0.85, 0, j * 0.22 - 0.55, 0.58, "#be6936", 0.05);
      }
      g.restore();
    }
    // Pinwheel of tumbling petals on the title accent.
    const progress = E((t - 6.48) / 1.32);
    if (progress > 0 && progress < 1) {
      for (let j = 0; j < 152; j++) {
        const a = j * 2.39996 + progress * 1.38,
          radius = S * (0.1 + (0.17 + 0.81 * rnd(j)) * progress);
        const x = W * 0.5 + radius * cos(a),
          y = H * 0.48 + radius * 0.78 * sin(a);
        const l = S * (0.006 + 0.026 * rnd(j + 264) ** 3) * (0.5 + progress);
        g.save();
        g.translate(x, y);
        g.rotate(a + 0.56 * sin(j + t * 5));
        g.scale(l, l * (0.14 + 0.38 * abs(cos(t * 6 + j))));
        g.globalAlpha = sin(PI * progress) * 0.92;
        g.fillStyle = j % 3 ? "#ff867a" : "#ffde8d";
        g.beginPath();
        g.moveTo(-1, 0);
        g.bezierCurveTo(-0.4, -1.1, 1, -1, 1, 0);
        g.quadraticCurveTo(0.27, 1.28, -1, 0);
        g.fill();
        line(-0.95, 0, 0.72, -0.18, "#fff2cb", 0.08);
        g.restore();
      }
    }
    // Two counter-rotating calligraphic fans burst from behind the figure.
    const surge = E((t - 5.77) / 1.28) * (1 - E((t - 7.36) / 1.35));
    if (surge > 0) {
      g.save();
      g.translate(W * 0.5, H * 0.516);
      g.globalCompositeOperation = "lighter";
      for (let side of [-1, 1]) {
        g.save();
        g.scale(side, 1);
        for (let i = 0; i < 76; i++) {
          const u = i / 76,
            spin = 1.7 * (t - 7.2),
            a = -1.27 + 2.44 * u + spin * 0.42,
            length = S * (0.24 + 0.41 * rnd(i + 2)) * (0.36 + 0.64 * surge),
            x = length * cos(a),
            y = length * sin(a),
            trail = 0.016 * S * (1 - u) * (0.28 + rnd(i + 4));
          g.globalAlpha = surge * (0.13 + 0.55 * rnd(i + 5));
          g.fillStyle = i % 4 === 1 ? "#51d7ef" : i % 3 ? "#ffa739" : "#ffe7ae";
          g.beginPath();
          g.moveTo((0.091 + 0.047 * u) * S, (0.045 + 0.165 * u) * S);
          g.quadraticCurveTo(x * 0.71, y * 0.22 + S * 0.045, x, y);
          g.quadraticCurveTo(
            x * 0.71 + trail,
            y * 0.22 + S * 0.041,
            (0.091 + 0.047 * u) * S,
            (0.045 + 0.165 * u) * S,
          );
          g.fill();
          if (i % 6 === 0) glow(x, y, 0.051 * S, "#ffbc6255");
        }
        g.restore();
      }
      g.restore();
    }
    let vignette = g.createRadialGradient(
      W / 2,
      H * 0.42,
      S * 0.18,
      W / 2,
      H / 2,
      Math.hypot(W, H) * 0.61,
    );
    vignette.addColorStop(0, "#01122900");
    vignette.addColorStop(1, "#011226da");
    g.fillStyle = vignette;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,238,192," + 0.22 * pulse ** 3 + ")";
    g.fillRect(0, 0, W, H);
  }

  // Depth of field and highlight diffusion. Bypass on low resolution software playback.
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  if (scale === 1) {
    target = new T.WebGLRenderTarget(1, 1, {
      depthTexture: new T.DepthTexture(1, 1),
    });
    screen = mesh(
      post,
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: {
          picture: { value: target.texture },
          depth: { value: target.depthTexture },
          focus: { value: 4 },
          time: clock,
          altitude: { value: 1 },
          pixel: { value: new T.Vector2() },
        },
        vertexShader:
          "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: `varying vec2 v;
 uniform sampler2D picture,depth;
 uniform float focus,time,altitude;
 uniform vec2 pixel;
 void main(){
 float z=2.4/(60.-texture2D(depth,v).r*59.96);
 float radius=clamp(abs(z-focus)-.51,0.,4.)*1.13+.39;
 vec3 c=texture2D(picture,v).rgb*2.;
 vec3 glow=vec3(0.);
 for(int i=0;i<12;i++){
 float a=float(i)*2.39996;
 vec2 dp=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*pixel;
 vec3 sampleColor=texture2D(picture,v+dp*radius).rgb;
 c+=sampleColor;
 glow+=max(texture2D(picture,v+dp*14.).rgb-.68,0.);
 }
 c=c/14.+glow*.052;
 // Integrate low mist up to opaque scene depth.
 float haze=0.;
 float reach=min(z,20.);
 vec2 ray=(v-.5)*vec2(.612*pixel.y/pixel.x,.612);
 for(int j=0;j<8;j++){
 float d=reach*(float(j)+.5)/8.;
 float y=altitude+d*(ray.y+(1.-altitude)/focus);
 float w=.29*sin(ray.x*d*1.91+d*.87+time*.72)+.12*sin(2.6*d-time);
 haze+=smoothstep(3.,8.,d)*exp(-abs(y-.44+w)*2.3);
 }
 c=mix(c,vec3(.49,.78,.78),1.-exp(-haze*reach*.005));
 c=pow(max(vec3(0.),c-.009),vec3(1.05,1.035,1.02))*1.09;
 c+=.009*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
      }),
    );
  }
  // Project reflected walker into transparent film sampled by wet paving.
  world.traverse((o) => o.layers.enable(1));
  scene.children.filter((o) => o.isLight).forEach((o) => o.layers.enable(1));
  function renderScene(dist) {
    resolution.set(view.width, view.height);
    reflection.setSize(
      Math.ceil(view.width * 0.42),
      Math.ceil(view.height * 0.42),
    );
    const sky = scene.background;
    scene.background = null;
    cam.layers.set(1);
    world.scale.y = -1;
    r.setRenderTarget(reflection);
    r.render(scene, cam);
    world.scale.y = 1;
    cam.layers.set(0);
    scene.background = sky;
    r.setRenderTarget(null);
    if (!target) {
      r.render(scene, cam);
      return;
    }
    target.setSize(W, H);
    screen.material.uniforms.pixel.value.set(1 / W, 1 / H);
    screen.material.uniforms.focus.value = dist;
    screen.material.uniforms.altitude.value = cam.position.y;
    r.setRenderTarget(target);
    r.render(scene, cam);
    r.setRenderTarget(null);
    r.render(post, ortho);
  }
  // Step down after sustained misses, ignoring compilation and deterministic capture.
  let lastFrame,
    slowFrames = 0,
    quality = 1;
  const adaptive = !location.search.includes("fullres") && !low;
  function draw(now) {
    if (!layer.isConnected) return;
    start ??= now === 0 ? 0 : performance.now();
    let t = max(0, (now - start) / 1000);
    if (t >= 10.4) return closeIntro();
    if (adaptive && t > 0.35 && quality > 0.6) {
      let elapsed = now - lastFrame;
      slowFrames =
        elapsed > 42 && elapsed < 600 ? slowFrames + 1 : max(0, slowFrames - 1);
      if (slowFrames >= 5) {
        quality *= 0.77;
        slowFrames = 0;
      }
    }
    lastFrame = now;
    let ratio =
      quality *
      min(
        low ? 0.68 : 2,
        devicePixelRatio,
        1.6,
        1440 / innerWidth,
        1200 / innerHeight,
      );
    W = Math.round(innerWidth * ratio);
    H = Math.round(innerHeight * ratio);
    if (fx.width !== W || fx.height !== H) {
      fx.width = W;
      fx.height = H;
      r.setSize(W * scale, H * scale, false);
    }
    pose(t);
    clock.value = t;
    let turn =
        (0.206 + 0.075 * (1 - E(t / 2)) + 0.11 * E((t - 5) / 2)) *
        sin(t * 0.84 - 1.4),
      end = E((t - film[3] + 0.6) / 1.1),
      dist = max(
        4.23 +
          0.86 * (1 - E(t / film[1])) -
          0.23 * E((t - film[1]) / 3) +
          0.69 * end,
        (3.16 * H) / W,
      ),
      y = 1.08 + 0.31 * cos(t * 0.82) + 0.24 * E((t - film[2]) / 1.2);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    cam.position.set(
      min(4.25, dist) * sin(turn),
      y,
      world.position.z + dist * cos(turn),
    );
    cam.lookAt(
      0,
      1.019 + (W < H ? min(0.38, max(0, dist * 0.302 - 1.17)) * end : 0),
      world.position.z,
    );
    cam.updateMatrixWorld();
    renderScene(dist);

    paint(t);
    caption(t);
    frame = requestAnimationFrame(draw);
  }
  if (low) {
    r.setSize(96, 64, false);
    pose(0);
    cam.position.set(0, 1, 4);
    r.render(scene, cam);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }
  frame = requestAnimationFrame(draw);
}
