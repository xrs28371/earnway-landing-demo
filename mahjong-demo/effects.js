const scores = {
  摸牌: 440,
  打牌: 480,
  吃: 1090,
  碰: 960,
  明杠: 1040,
  暗杠: 1130,
  补杠: 990,
  听牌: 900,
  胡: 2010,
  自摸: 1420,
  点炮: 810,
  流局: 1200,
  洗牌: 900,
  发牌: 990,
  骰子: 980,
  结算: 810,
  晋级: 1560,
  签到: 1090,
  任务完成: 1040,
};
let cues = [],
  epoch = 0;
function clearEffects() {
  epoch++;
  hush();
  for (const f of cues) f.tag?.remove();
  cues = [];
}
function effect(word, data, delay = 0) {
  if (delay) {
    const id = epoch,
      owner = modal.open ? modal.firstChild : null;
    return setTimeout(() => {
      if (id === epoch && (!owner || (owner.isConnected && modal.open)))
        effect(word, data);
    }, delay);
  }
  const f = { word, ms: 0, u: 0, start: performance.now(), ...data };
  if (word === "结算") {
    modal.classList.remove("reveal");
    if (!quietView.matches)
      modal.querySelector(".settle")?.animate(
        [
          { translate: "0 24px", opacity: 0.2 },
          { opacity: 1, translate: "0 0" },
        ],
        220,
      );
  }
  if (word === "骰子" && $(".commands")) $(".commands").textContent = "骰 子";
  if (!["摸牌", "打牌", "洗牌", "骰子", "发牌", "结算"].includes(word)) {
    let tag = (f.tag = document.createElement("b"));
    tag.className = "caption";
    tag.textContent = word;
    if (f.caption) {
      let sub = document.createElement("small");
      sub.textContent = f.caption;
      tag.append(sub);
    }
    (modal.open && !modal.matches(".reveal") ? modal : app).append(tag);
    if (!studio.ok) setTimeout(() => tag.remove(), scores[word]);
  }
  playCue(word, [0, 0.61, 0.07, -0.61][f.seat] || 0, f.faces?.length);
  if (studio.ok) {
    cues.push(f);
    studio.invalidate();
  }
  return f;
}
function tickCues(now) {
  cues = cues.filter((f) => {
    f.ms = Math.max(0, now - f.start);
    f.u = clip(f.ms / scores[f.word]);
    if (f.u === 1) {
      f.tag?.remove();
      return false;
    }
    if (quietView.matches) {
      f.u = 0.81;
      f.ms = f.u * scores[f.word];
    }
    return true;
  });
}
function worldCue(f, g) {
  let {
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
  } = g;
  let { word, ms: m, u, faces = [] } = f;
  const lift = (when, len = 230) => clip((when - m) / len),
    fade = clip((1 - u) * 5),
    wave = S(PI * u);
  const ring = (x, y, z, d, c, X = 0, w = 0.7) =>
    put(hoop, x, y, z, d, w, d, c, 3, 0, X);
  const sides = [-1, 1],
    fall = (ms) => Math.max(0, ms - m) ** 2 / 11000;
  const hero = (t, x, y, z, size = 1.65, Y = 0, X = -0.48, Z = 0) => {
    if (!f.group || u < 0.73) piece(t, x, y, z, size * fade, Y, X, Z, 0.25);
  };
  switch (word) {
    case "洗牌":
      for (let i = 0; i < 36; i++) {
        const pack = clip((u-.54)/.33)**2;
        let r = 2.1 + (i % 6) * 0.79,
          a = i * 2.4 + u * (i % 2 ? 1 : -1) * 3.2;
        piece(
          -1,
          S(a)*r*(1-pack)+((i%9)-4)*1.1*pack,
          0.49 + 0.14 * S(i + u * 12),
          C(a)*r*(1-pack)+(Math.floor(i/9)-1.5)*1.46*pack,
          clip((.87-u)*14),
          (a + u * 4)*(1-pack),
          PI / 2,
        );
      }
      break;
    case "骰子":
      for (let s of sides) {
        let t = m - (s > 0 ? 45 : 0),
          beats = [0, 141, 302, 409, 476, 517],
          h = 0;
        for (let i = 1; i < beats.length; i++)
          if (t >= beats[i - 1] && t < beats[i]) {
            let v = (t - beats[i - 1]) / (beats[i] - beats[i - 1]);
            h = i === 1 ? 4 * (1 - v * v) : (3.6 * S(v * PI)) / i ** 2;
          }
        let r = clip(1 - t / 517),
          x = s * (0.85 + 2 * r),
          z = -2.6 * r;
        put(
          bone,
          x,
          1 + h,
          z,
          1.45 * fade,
          1.45 * fade,
          1.45 * fade,
          0xfff4d4,
          s < 0 ? 47 : 45,
          s * (r * 9 + 0.13),
          -0.91 - r * 11,
        );
        shade(x, z, 2.3, 2.3, 0.26, 0.69 / (1 + h));
      }
      break;
    case "吃":
    case "碰":
    case "明杠":
    case "暗杠":
    case "补杠": {
      // 从动作各自的落点过渡到副露接手时的同一组坐标。
      const settle = clip((.73-u)/.19);
      faces.forEach((t,i) => {
        const side = i-(faces.length-1)/2;
        let x = side*1.65, y = 1.96, z = 1, yaw = 0, tilt = -.52, roll = 0;
        if (word === "碰") {
          const slide = lift(230)**2;
          const kick = Math.max(0,S(PI*clip((m-230)/112)));
          x += side*(5.1*slide+.32*kick);
          y += side ? .21*kick : 3.6*slide;
          yaw = side*(.52*slide+.12*kick);
          roll = side*.11*kick;
        } else if (word === "吃") {
          const sweep = lift(281+i*90,280);
          x -= 6*sweep;
          z -= 3*sweep;
          roll = -.38*sweep;
          y += S(PI*sweep);
        } else if (word === "明杠") {
          const beat = 202+47*i;
          y += fall(beat)+.23*S(PI*clip((m-beat)/78));
          tilt -= .63*lift(beat);
        } else if (word === "暗杠") {
          const fold = lift(449,410);
          z -= 4*fold;
          x *= 1+.7*fold;
          yaw = side*fold*.64;
          tilt += fold*1.92;
        } else {
          const latch = lift(498,245);
          if (i===3) {
            x -= 3.3*latch;
            y += 2.4*latch;
            tilt -= latch;
          } else x += .82*latch;
        }
        hero(t,x,y,z,1.55,yaw,tilt,roll);
      });
      if (word==="明杠" && m>370)
        hero(f.extra,4.9,2+fall(641),1,1.25*settle,lift(641)*PI);
      break;
    }
    case "听牌":
      faces.forEach((t,i) => {
        const d = i-(faces.length-1)*.5, open = 1-lift(397,397)**2;
        hero(t,d*Math.min(1.8,12/faces.length)*open,
          1.25+wave*1.2,.6-.09*d*d,Math.min(1.6,11/faces.length),-.08*d,-.64,.07*d*open);
      });
      break;
    case "胡": {
      const spread = (1-lift(390,390)**3)*fade;
      // 胡牌时先展漆木托板，再按手牌顺序翻开两列。
      box(0,.96,0,13.3*spread,.42,6.5,oak,1);
      for (const side of sides) {
        box(0,1.19,side*3.03,12.96*spread,.042,.055,gold,3);
        box(side*6.36*spread,1.19,0,.055,.042,6.1*spread,gold,3);
      }
      const cols = Math.ceil(faces.length/2);
      faces.forEach((t,i)=>{
        const r = lift(390+32*i,295), col = i%cols;
        const x = (col-(cols-1)/2)*Math.min(1.62,12/cols);
        const z = i<cols ? -1.34 : 1.39;
        const size = Math.min(1.48,11.5/cols);
        if (m<95+32*i) return;
        shade(x,z,2.25,2.7,1.21,.67*(1-r));
        hero(t,x,1.98+3.4*r*r+.19*wave,z+2*r,size*(1-r),0,-1.04+PI*r);
      });
      break;
    }
    case "自摸":
      shade(0,1.2,5,6,.27,.64);
      hero(
        faces[0],
        0,
        2.4 + wave,
        1.23,
        2.64,
        PI * lift(317, 317),
        -0.51,
        0.14,
      );
      break;
    case "点炮":
      shade(0,1.73,3,3.6,.27,.71);
      hero(faces[0], 0, 2.55 + fall(246) - u * u * 2, 1.73, 1.67, 0, -0.43, -u);
      break;
    case "流局":
      for (let i = 0; i < 5; i++)
        put(
          plane,
          5 * S(i * 17) - u * 5,
          1 + i * 0.58,
          -i * 0.53,
          16,
          1,
          2.5,
          0xcadfd9,
          8,
          0,
          PI / 2,
        );
      faces.forEach((t, i) =>
        hero(
          t,
          (i - 1.5) * 1.9,
          1.01 + lift(209 + i * 155) * 1.41,
          1.48,
          1.74,
          0,
          -PI / 2 + lift(209 + i * 155) * 1.51,
        ),
      );
      break;
    case "结算":
      box(-lift(184) * 6, 1, 0, 7 * fade, 0.17, 4.5, 0xf3dfb1);
      for (let s of sides)
        put(
          rod,
          s * 3.5 - lift(184) * 6,
          1,
          0,
          0.34,
          4.9 * fade,
          0.34,
          oak,
          1,
          0,
          PI / 2,
        );
      put(bone, 1.46, 1.73 + fall(602), 0.42, 1.71, 1.27, 1.71, red, 1);
      break;
  }
}
