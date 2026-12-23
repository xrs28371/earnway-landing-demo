const vista = $("#vista"),
  world = workshop(vista),
  army = start(),
  codes = "rheakcpRHEAKCP";
let cam,
  showcase,
  film,
  hover = -1,
  carried;
function gallery() {
  showcase = { rot: 0, tilt: 0, z: 1 };
  orbit($(".game"), $(".game"), showcase, () => {}, null, 0);
}
function point(e, h = 0) {
  const b = vista.getBoundingClientRect(),
    r = cam.ray(e.clientX - b.left, e.clientY - b.top);
  return add(cam.eye, r, (h - cam.eye[1]) / r[1]);
}
function pick(e) {
  if (C.garden) return;
  const p = point(e, 0.26),
    a = point(e);
  if (C.sel >= 0 && !carried) {
    const lifted = point(e, 0.6);
    if (Math.hypot(lifted[0] + 4 - X(C.sel), lifted[2] + 4.5 - Y(C.sel)) < 0.41)
      return C.sel;
  }
  for (const i of squares)
    if (
      C.b[i] !== "." &&
      carried?.i !== i &&
      Math.hypot(p[0] + 4 - X(i), p[2] + 4.5 - Y(i)) < 0.44
    )
      return i;
  let x = Math.round(a[0] + 4),
    z = Math.round(a[2] + 4.5);
  if (x >= 0 && x <= 8 && z >= 0 && z <= 9) return z * 9 + x;
}
function connectBoard() {
  const stage = $(".stage");
  hover = -1;
  carried = null;
  stage.addEventListener("pointermove", (e) => {
    hover = e.buttons || e.pointerType !== "mouse" ? -1 : pick(e);
  });
  stage.onpointerleave = () => (hover = -1);
  orbit(
    stage,
    stage,
    C,
    () => {},
    {
      max: 1.45,
      hit: pick,
      tap(j) {
        if (j != null) choose(j);
      },
      pick(e) {
        let i = pick(e);
        if (i == null || C.end || C.busy || C.s !== 1 || side(C.b[i]) !== 1)
          return;
        return {
          move(e) {
            if (C.busy || C.end) return;
            if (!carried) {
              C.sel = i;
              renderInfo();
              effect("选中", i);
            }
            carried = { i, p: point(e, 0.55), j: pick(e) };
          },
          cancel() {
            carried = null;
            if (!C.busy) {
              C.sel = -1;
              renderInfo();
            }
          },
          drop(e) {
            let j = pick(e);
            carried = null;
            if (
              !C.end &&
              !C.busy &&
              C.s === 1 &&
              moves(C.b, 1, i).some((m) => m[1] === j)
            )
              play(i, j, true);
            else {
              effect("非法", j??i,0,i);
              this.cancel();
            }
          },
        };
      },
    },
    27,
  );
}
const beat = (i) =>
  2340 + army.slice(0, i).filter((p) => p !== ".").length * 53;
function opening() {
  if (quietView.matches) return;
  const root = document.createElement("div");
  root.id = "opening";
  root.innerHTML =
    "<div>弈 隐 山 河<strong>楚汉棋院</strong><small>点按画面开启声音</small></div><button>跳过　›</button>";
  document.body.append(root);
  app.inert = $("header").inert = true;
  if (localStorage.xiangqiQuiet === "1")
    root.querySelector("small").textContent = "已静音 · 点此开启声音";
  film = {
    root,
    time: performance.now(),
    end() {
      root.remove();
      film = null;
      app.inert = $("header").inert = false;
      stopSound();
    },
  };
  root.querySelector("button").onclick = film.end;
  root.onpointerdown = (e) => {
    if (
      e.target.closest("button") ||
      film.audio ||
      (localStorage.xiangqiQuiet === "1" && !e.target.matches("small"))
    )
      return;
    if (!film.ready) {
      film.ready = true;
      film.time = performance.now();
    }
    film.audio = true;
    localStorage.xiangqiQuiet = "0";
    head();
    sound("开场", performance.now() - film.time);
    root.querySelector("small").textContent = "山 高 水 长";
  };
}
let fence;
function frame(now) {
  if (!showcase) return requestAnimationFrame(frame);
  const game = !!page,
    w = innerWidth,
    stage = $(game ? ".stage" : ".game"),
    narrow = game && w > 800 && stage.clientWidth < Math.max(790,1.42*Math.max(430,innerHeight-210)),
    layout = stage.classList.toggle("stacked", narrow),
    b = stage.getBoundingClientRect(),
    top = b.y + scrollY,
    h = film ? innerHeight : Math.ceil(top + b.height + (game ? 0 : 95)),
    mobile = w <= 800;
  vista.style.height = h + "px";
  if (film && !film.ready) {
    film.time = performance.now();
    film.ready = true;
  }
  let t = quietView.matches ? 0 : now / 1000,
    ms = film ? now - film.time : 5000,
    flash,
    accent;
  pruneEffects(now);
  if (film) {
    film.root.querySelector("strong").style.letterSpacing =
      0.025 + 0.15 * (1 - ease(ms / 1300)) + "em";
  }
  if (film && ms >= 5100) {
    film.end();
    return frame(now);
  }
  if (game) {
    let a = C.rot,
      d = 20,
      tilt = mobile ? Math.max(6,C.tilt-20) : C.tilt,
      z = C.z,
      center = [0, 0, 0];
    let shot = fx.findLast((e) =>
      ["吃子", "将军", "应将", "将死", "困毙", "结算"].includes(e.word),
    );
    if (shot) {
      let { word: k, u, j, outcome: o } = shot,
        v = sin(sat(u) * PI),
        focus = k === "结算" ? [0, 0, 0] : xyz(j);
      flash = focus;
      if(k==="吃子")v=ease(u*6)*(1-ease((u-.29)/.71));
      if(k==="将军")v=ease(u*3.1)*(1-ease((u-.51)/.49));
      accent = (
        k==="将军"||k==="将死"?[.9,.02,-1]:
        k === "应将"
          ? [0.02, 0.31, 0.33]
          : k === "困毙"
            ? [-0.29, -0.21, -0.18]
            : k === "结算"
              ? o === "胜"
                ? [0.6, 0.32, 0.08]
                : o === "负"
                  ? [-0.3, -0.14, -0.04]
                  : [0.1, 0.16, 0.16]
              : [0.87, 0.09, 0.02]
      ).map((x) => x * v);
    }
    // 用同一投影拟合木框四角，给上下操作条留出空间。
    const view = lens(center, a, tilt, d, d, 0, 0);
    const corners = [-4.95,4.95].flatMap(x =>
      [-5.45,5.45].map(y => view.project([x,0,y])));
    const xs = corners.map(p=>p[0]), ys = corners.map(p=>p[1]);
    const low = Math.min(...ys), high = Math.max(...ys);
    const above = mobile || layout,
      extra = layout ? 154 : mobile ? 0 : 49;
    const scale = Math.min(
      (b.width - 8) / (2 * Math.max(...xs.map(abs))),
      (b.height - extra - (mobile ? 80 : 60)) / (high - low)
    );
    // 盘面贴近操作条，宽屏把横向余量留给左岸。
    const margin = Math.max(0,b.width/2-scale*Math.max(...xs.map(abs))),
      shift = above ? 0 : margin*.57,
      gap = b.height-scale*(high-low),
      lift = above ? Math.max(10, gap-79) : gap/2-9;
    cam = lens(center,a,tilt,d,d*scale*z,b.x+b.width/2+shift,
      top+lift-scale*low);
    const span = above ? Math.min(w/13,Math.max(10,lift/6.45)) : clampView(margin*1.39/11.8,10,42);
    // 宽屏转动时让取景中心从左岸平滑移到台下水面，避免近岸穿到台底。
    const turn = above ? 0 : ease(Math.hypot(2*sin(a*rad/2), (C.tilt-27)*rad, z-1)/.32);
    const pitch = clampView(55+(C.tilt-27)*.45-6*turn,42,70);
    const heading = above || abs(a)<=180 ? a : ((a%360+540)%360)-180;
    cam.scenery = lens([0,0,mix(-10,0,turn)],heading*mix(.42,1,turn),pitch,
      48,48*mix(span,scale*1.18,turn)*z,
      above ? b.x+b.width/2 : mix(b.x+margin*.78,cam.x,turn),
      above ? top+lift*.54 : mix(top+b.height*.37,cam.y,turn));
    cam.scenery.remote = true;
    if (!C.rot && C.tilt === 27 && C.z === 1) {
      const left = cam.project([-4.95,0,0])[0];
      cam.valley = above
        ? [0,0,(top-9)/h,Math.max(112,lift+9)/h]
        : [left/w,(2*cam.x-left)/w,(top-25)/h,1-(top-25)/h];
    }
  } else {
    let pitch = clampView(48 + showcase.tilt, 25, 74),
      rot = -10 + showcase.rot + sin(t * 0.22) * 3;
    let sz =
      Math.min(w / (mobile ? 15 : 21), b.height / (mobile ? 17 : 12.85)) *
      showcase.z;
    let x = w * (mobile ? 0.505 : 0.654),
      y = top + b.height * (mobile ? 0.69 : 0.645);
    if (film) {
      let e = ease(ms / 2450),
        v = ease((ms - 2380) / 2500);
      cam = lens(
        [mix(-3, 0, e), mix(4.4, 0, e), mix(-7, 0, e)],
        mix(-44, -21, e) + v * 12,
        mix(79, 49, e) + v * 13,
        mix(9, 22, e),
        Math.min(w * 1.48, h * 2.02) * (1 - 0.35 * v) * (0.57 + 0.43 * e),
        w * 0.5,
        h * (0.49 - 0.06 * e),
      );
    } else
      cam = lens([0, 0, 0], rot, pitch, 22, sz * 22, x, y + sin(t * 0.55) * 3);
  }
  for(let e of fx)lettering(e,b);
  const { begin, man, marks, shadow, mist, g } = world;
  // 镜头和拾取已更新。所有页面只允许一帧在途，下一次提交直接取最新状态。
  const viewKey = game && [w,h,cam.x,cam.y,cam.f,...cam.eye].join(",");
  if (fence) {
    if (!g.isContextLost() &&
        g.getSyncParameter(fence, g.SYNC_STATUS) === g.UNSIGNALED) {
      return requestAnimationFrame(frame);
    }
    g.deleteSync(fence);
    fence = null;
  }
  world.tune(now);
  if (prize && modal.open && prize.root.isConnected && now >= prize.time) {
    const { pen, s, id } = prize,
      cv = pen.canvas;
    const l = Math.min(240, vista.width, vista.height),
      u = quietView.matches ? 1 : ease((now - prize.time) / 1170),
      draw = C.end === "和棋";
    const key = [s.rot, s.tilt, s.z, u, l].join(",");
    if (l >= 1 && key !== prize.key) {
      prize.key = key;
      if (cv.width !== l) cv.width = cv.height = l;
      const view = lens(
        [0, 0.13, 0],
        s.rot,
        clampView(30 + s.tilt, 1, 68),
        3,
        702 * s.z,
        120,
        120,
      );
      view.medal = true;
      g.clearColor(0.085, 0.18, 0.164, 1);
      begin(view, w, h, t);
      g.clearColor(0.82, 0.89, 0.86, 1);
      g.viewport(0, 0, l, l);
      g.uniform4f(
        g.getUniformLocation(g.getParameter(g.CURRENT_PROGRAM), "proj"),
        5.85 * s.z,
        5.85 * s.z,
        0,
        0,
      );
      if (draw) {
        man([-0.208, 0.066, 0], 0.45, 0.23 * (1 - u), 11);
        man([0.208, 0.066, 0], 0.45, -0.23 * (1 - u), 4);
      } else if (id === 11)
        man([0, -0.31 * (1 - u), 0], 0.8 + 0.2 * u, 0.82 * (1 - u), id);
      else man([0, 0.28 * (1 - u), 0], 0.9, -0.52 * (1 - u), id);
      pen.drawImage(vista, 0, vista.height - l, l, l, 0, 0, l, l);
    }
  }
  begin(cam, w, h, t, flash, accent);
  world.backdrop(game && !C.garden && viewKey,cam,w,h,flash,accent);
  const pieces = [],
    bdr = game ? C.b : army;
  let flight = game && C.flight,
    back = game && C.back,
    last = game && C.hist[(C.step ?? C.hist.length) - 1];
  for (let i of squares) {
    let p = bdr[i];
    if (p === ".") continue;
    let pos = xyz(i),
      ang = 0,
      size = 1;
    if (film) {
      let gap = beat(i) - ms;
      if (gap > 530) continue;
      pos[1] =
        gap > 0
          ? 9 * (gap / 530) ** 2
          : abs(sin(gap * 0.027)) * 0.15 * sat(1 + gap / 220);
      ang = 1.4 * sat(gap / 530);
    } else if (game) {
      if (
        C.step == null &&
        C.end?.includes("将死") &&
        p === (C.s === 1 ? "K" : "k") &&
        C.settled && !fx.some(a=>a.word==="吃子"||a.word==="将死")
      ) {
        ang = -1.45;
        pos[1] = 0.419;
      }
      if (carried?.i === i) {
        pos = carried.p;
        ang = -0.18;
      } else if (flight?.i === i) {
        let u = sat((now - flight.time) / 330),
          v = flight.dragged ? 1 : flight.dest ? u**(flight.cannon?2.4:1.72) : ease(u);
        pos = add(pos, add(xyz(flight.j), pos, -1), v);
        pos[1] =
          (flight.dragged ? 0.55 : 0.33) * (1 - u) +
          (flight.dragged ? .31 : flight.cannon?1.93:flight.dest?.56:.72)*4*u*(1-u);
        ang = 0.24 * sin(2 * PI * u);
      } else if (C.sel === i && !flight) {
        pos[1] = 0.34 + 0.035 * sin(t * 5);
        ang = -0.126;
      } else if (hover === i && side(p) === 1 && !C.end) {
        pos[1] = 0.13;
        ang = 0.068;
      }
      if (back && !flight && C.sel<0) {
        back.turns.forEach(({ move: [from, to] }, k) => {
          if (from !== i) return;
          const u = sat((now - back.time - k * 180) / 380);
          pos = add(pos, add(xyz(to), pos, -1), 1 - ease(u));
          pos[1] = sin(PI * u) * 0.52;
          ang = -0.49 * sin(u * PI);
        });
        if (now - back.time > 570) C.back = null;
      }
      for(let e of fx)if(e.word==="非法"&&e.caption===i)pos[0]+=.12*sin(6*PI*e.u)*(1-e.u);
      for (let a of fx)
        if (a.j === i) {
          let u = sat(a.u);
          if (a.word === "选中" && !flight && !carried && C.sel === i)
            pos[1] *= ease(u * 2.6);
          
          if (["落地", "吃子"].includes(a.word))
            pos[1] += abs(sin(PI * 2 * u)) * 0.21 * (1 - u) ** 3;
          if (a.word === "将死") {
            ang = -1.45 * ease(u * 2.64);
            pos[1] += 0.42 * abs(sin(ang));
          }
          if (a.word === "困毙") ang = 0.07 * sin(PI * u * 7) * (1 - u);
        }
    }
    pieces.push([pos, size, ang, codes.indexOf(p)]);
  }
  if (game) {
    for (let a of fx)
      if (a.word === "吃子") {
        const u=sat((a.u-.065)/.935),d=unit(add(xyz(a.j),xyz(a.fromCell),-1)),
          lift=(a.cannon?2.36:1.37)*sin(u*PI);
        pieces.push([
          add(xyz(a.j,.32+lift),[d[0]+.63,0,d[2]*.69],(a.cannon?2.26:1.68)*u),
          1-ease((u-.38)/.43),u*(a.cannon?9.4:6),codes.indexOf(a.caption)
        ]);
        const n=mobile?11:18;
        for(let i=0;i<n;i++){
          const v=sat((a.u-.182)*1.38),theta=i*2.4,r=(.28+v*(2+i%5*.61))*(a.cannon?1.16:.82);
          if(v>0&&v<1)world.burst.splinter(add(xyz(a.j,.14+sin(PI*v)*(.54+i%4*.43)),[cos(theta),0,sin(theta)],r),
            (1-v)*(.69+i%3*.47),theta+v*10);
        }
      }
  }
  g.enable(g.BLEND);
  g.depthMask(false);
  for (let [[x, y, z]] of pieces) {
    shadow(
      [x + 0.109 + y * 0.6, 0.009, z + 0.086 + y * 0.45],
      1.13 + y * 0.54,
      0,
      0,
      0.59 / (1 + 2 * y),
    );
    shadow([x, 0.011, z], 1.04, 0, 0, 0.92 / (1 + 9 * y));
  }
  if (film)
    for (let i of squares)
      if (army[i] !== ".") {
        let u = (ms - beat(i)) / 235;
        if (u > 0 && u < 1)
          marks[3](xyz(i, 0.02), 0.86 + u * 0.65, 0, 0, 1 - u);
      }
  if (game) {
    const mark = (i, k, s, o = 1, height = 0.014) =>
      marks[k](xyz(i, height), s, 0, 0, o);
    if (last && !flight) for (let i of last.move) mark(i, 0, 1.08);
    if (C.sel >= 0 && !flight){
      world.burst.halo(xyz(C.sel,.018),1.95,0,0,.67+.22*sin(5*t));
      mark(C.sel,3,1.13+.08*sin(5*t));
    }
    if(flight?.cannon) {
      const u=sat((now-flight.time)/330);
      world.burst.wave(xyz(flight.i,.021),1+2*u,0,0,1-u);
      world.burst.fire(xyz(flight.j,.019),1.38,0,0,u);
    }
    for (let i of C.spots || [])
      mark(
        i,
        carried?.j === i ? 3 : C.b[i] === "." ? 1 : 2,
        C.b[i] === "." ? 0.46 : 1.14,
      );
    if (check(C.b, C.s)) mark(C.b.indexOf(C.s === 1 ? "K" : "k"), 2, 1.1);
    for (let a of fx) {
      let u = sat(a.u);
      const f=world.burst,at=(fn,size,alpha,h=.028)=>fn(xyz(a.j,h),size,0,0,alpha);
      if(a.word==="落地")shadow(xyz(a.j,.023),1.18+u*1.1,0,0,.67*(1-u)**2);
      if(a.word==="吃子"){
        const v=Math.sqrt(sat((u-.058)*1.1)),size=a.cannon?6.2:4.25;
        at(f.wave,1+size*v,1-u);
        at(f.goldRay,a.cannon?1.57:.86,1.3*(1-u)**3);
        if(a.cannon)at(f.wave,.58+size*v*v,1-u);
      }
      if(a.word==="将军"){
        at(f.vortex,2.6+4*(1-u)**3,1-ease((u-.62)/.38));
        at(f.fire,2.28,1.06*sin(PI*u));
        mark(a.j,2,1.3+.24*sin(u*PI*6),1-u);
      }
      if(a.word==="应将")at(f.jade,1+u*5,1-u);
      if(a.word==="非法")at(f.crossMark,1.1,1-u*u,.38);
      if(a.word==="将死"){
        at(f.goldRay,2.24,1-ease((u-.54)/.46));
        at(f.vortex,1+u*6,1-u);
      }
      if(a.word==="困毙")at(f.inkFog,2.7,1-u);
      if (a.word === "困毙")
        for (let i = 0; i < 4; i++)
          mark(a.j, 4, 1.07 + (1 - u) ** 4 * 3, 0.9, i * 0.09 + 0.03);
      if (a.word === "应将") mark(a.j, 1, 1 + u * 2, 1 - u);
      if (a.word === "将军") mark(a.j, 2, 1.03 + (1 - u) ** 3 * 2, 0.89);
      if (a.word === "吃子" || a.word === "落地")
        mark(
          a.j,
          3,
          0.9 + Math.sqrt(u) * (a.word === "吃子" ? 2.5 : 0.7),
          (1 - u) ** 3,
        );
    }
  }
  g.disable(g.BLEND);
  g.depthMask(true);
  for (let args of pieces) man(...args);
  mist(t);
  if(game){
    g.enable(g.BLEND);g.depthMask(false);
    const f=world.burst;
    for(let e of fx){
      let {u,j,word:k,cannon}=e;
      if(k==="吃子"||k==="将死"||k==="困毙"){
        const capture=k==="吃子";
        for(let i=0;i<7;i++){
          const a=i*2.4,r=(.24+u*(i%3+1))*(capture?1.6:1);
          (capture?f.smoke:f.inkFog)(add(xyz(j,.09),[cos(a),0,sin(a)],r),1.34+1.8*u,0,0,.87*sin(PI*u));
        }
        if(capture){
          g.blendFunc(g.SRC_ALPHA,g.ONE);
          for(let i=0;i<(mobile?12:22);i++){
            let a=i*2.4,r=(.33+Math.sqrt(u)*(1+i%6*.47))*(cannon?1.32:.86);
            f.spark(add(xyz(j,.4+sin(u*PI)*(i%4)*.91),[cos(a),0,sin(a)],r),(.63+i%4*.28)*(1-u),a);
          }
          g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
        }
      }
    }
    g.depthMask(true);g.disable(g.BLEND);
  }
  fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
  g.flush();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
