const sparrow = (i) =>
  `<svg viewBox="0 0 100 70" style="transform:scaleX(${i % 4 === 0 ? -1 : 1})"><path fill="#392c26" d="M54 40L99 23 86 36 97 36 59 51"/><ellipse cx="46" cy="44" rx="28" ry="14" fill="#d6bc94"/><path fill="#422f29" d="M0 39L18 33 32 40 24 52 17 42"/><circle cx="23" cy="34" r="12" fill="#eee1be"/><path fill="#885030" d="M10 36Q15 9 40 32L33 41 29 32Z"/><circle cx="18" cy="34" r="3"/><circle cx="27" cy="39" r="4"/><g><path fill="#513932" d="M29 40Q29 20 79 1L69 13 81 8 71 21 79 18Q57 56 29 40"/><path fill="#a47042" d="M30 37Q32 27 60 16L50 27 62 23Q52 43 30 37"/></g></svg>`;
function sound(notes, step = 95) {
  let m = M;
  notes.forEach((n, i) =>
    setTimeout(() => {
      if (page && M === m) tone(n, 0.35);
    }, i * step),
  );
}
function victory(j, self, caption) {
  exhibit3D($(".result") || $(".settle .sample"), j < 0 ? 1300 : 3600);

  if (j < 0) effect("流局");
  else {
    const scene = effect("胡", null, 0, caption);
    tableShot(scene, $(j ? ".rack" + j : ".axis0 .wall") || $(".hub"), true);
    stageTiles(
      scene,
      M.h[j].concat(M.open[j].flat()).map((t) => tile(t)),
      "胡",
      [],
      M.h[j].length - 1,
    );
    effect(self ? "自摸" : "点炮", null, 2010, tile(M.h[j].at(-1)));
    document.querySelectorAll(".result .tile").forEach((el, i) =>
      el.animate(
        [
          { transform: "perspective(240px) rotateY(98deg)", opacity: 0 },
          { filter: "brightness(1.12)", offset: 0.65 },
          { transform: "none", filter: "brightness(1)" },
        ],
        { duration: 440, delay: 1380 + i * 31, fill: "backwards" },
      ),
    );
  }
  effect("结算", null, j < 0 ? 1200 : 3440);
}
function camera() {
  const root = $(".felt"),
    table = $(".table"),
    s = { rot: 0, tilt: 26, z: 1 };
  function drawView() {
    const fit = 1 + 0.14 * Math.abs(Math.sin((s.rot * Math.PI) / 90));
    table.style.setProperty("--sun", (130-s.rot)+"deg");
    depthView(root,s.rot,s.tilt,s.z);
    table.style.transform = `rotateX(${s.tilt}deg) rotateZ(${s.rot}deg) scale(${s.z / fit})`;
  }
  orbit(
    root,
    table,
    s,
    drawView,
    {
      max: 1.53,
      hit: (e) => e.target.closest(".hand .tile"),
      tap(el) {
        if (el?.isConnected) pick([...el.parentElement.children].indexOf(el));
        else if (!el && M.sel >= 0) {
          M.sel = -1;
          showM();
        }
      },
      pick(e) {
        const el = e.target.closest(".hand .tile");
        if (!el || M.mode !== "play" || M.auto) return;
        const i = [...el.parentElement.children].indexOf(el);
        const hint = document.createElement("div");
        hint.className = "throwZone";
        hint.textContent = "拖到此处出牌";
        function inside(p) {
          const b = hint.getBoundingClientRect();
          return (
            p.clientX > b.left &&
            p.clientX < b.right &&
            p.clientY > b.top &&
            p.clientY < b.bottom
          );
        }
        function clear() {
          hint.remove();
          el.style.transform = "";
          el.classList.remove("held");
        }
        return {
          move(p) {
            if (!el.isConnected) return clear();
            if (!hint.isConnected) {
              root.append(hint);
              el.classList.add("held");
            }
            hint.classList.toggle("armed", inside(p));
            hint.textContent = inside(p) ? "松手出牌" : "拖到此处出牌";
            el.style.transform = `translate3d(${p.clientX - e.clientX}px,${p.clientY - e.clientY - 12}px,8px) rotateX(-18deg) rotateY(10deg) scale(1.19)`;
          },
          cancel: clear,
          drop(p) {
            const valid =
              el.isConnected && inside(p) && M.mode === "play" && !M.auto;
            const origin = el.getBoundingClientRect();
            clear();
            if (valid) drop(0, i, origin);
            else if (el.isConnected) {
              M.sel = -1;
              showM();
            }
          },
        };
      },
    },
    26,
  );
}
function tableShot(layer, target, win = false) {
  const node = $(".table");
  if (node.manual()) return;
  node.push?.cancel();
  const r = target.getBoundingClientRect(),
    b = $(".felt").getBoundingClientRect();
  const x = (b.x + b.width / 2 - r.x - r.width / 2) * 0.65,
    y = (b.y + b.height * 0.44 - r.y - r.height / 2) * 0.65;
  const close = {
    translate: `calc(-50% + ${x*.38}px) calc(-50% + ${y*.38}px)`,
    scale: win ? "1.17" : ({"明杠":"1.12","补杠":"1.06","暗杠":".94"}[layer.dataset.action]),
  };
  const rest = { translate: "-50% -50%", scale: "1" };
  layer.push = node.push = node.animate(
    [rest, { ...close, offset: 0.26 }, { ...close, offset: 0.54 }, rest],
    { duration: scores[layer.dataset.action][3], easing: "ease-in-out" },
  );
  node.push.pause();
}
function startTable() {
  app.innerHTML = `<main class="felt"><div class="rail">${btn("‹ 大厅", "home()")}<b>${M.chi ? "可吃 · " : ""}${rooms[M.r]} ×${multi[M.r]}</b>${btn("规则", "mrules()")}${btn("重开", "mah()")}</div><div class="table"><div class="cloth"><i class="latticeLight"></i></div><div id="surface"></div></div><div id="front"></div></main>`;
  teahouse($(".felt"));
  camera();
  renderTable("", "");
  effect("洗牌");
  effect("骰子", null, 835);
  let deck = $("#surface");
  deck.insertAdjacentHTML(
    "beforeend",
    '<div class="mix">' +
      seq(lightView ? 14 : 26)
        .map(
          (i) =>
            `<i class="back" style="--angle:${i * 137}deg;--radius:${3 + Math.random() * 11}em;animation-delay:-${Math.random()}s"></i>`,
        )
        .join("") +
      "</div>",
  );
  sound(
    seq(14).map(() => 250 + Math.random() * 560),
    86,
  );
  timer = setTimeout(() => {
    $(".mix").remove();
    effect("发牌");
    $(".felt").classList.add("dealing");
    $(".commands").textContent = "发 牌";
    sound(
      seq(quietView.matches ? 0 : 2).map((i) => 680 + i * 18),
      76,
    );
    const origin = $(".hub").getBoundingClientRect();
    const targets = Array.from(
      document.querySelectorAll(".rack .back,.hand .tile"),
      (el) => [el, el.getBoundingClientRect()],
    );
    const offset = $(".felt").getBoundingClientRect().top;
    targets.forEach(([el, box], i) =>
      fly(
        el,
        origin,
        (i % 13) * 75 + Math.floor(i / 13) * 17,
        455,
        box,
        offset,
      ),
    );
    timer = setTimeout(() => {
      $(".felt").classList.remove("dealing");
      document.querySelectorAll(".felt .flight").forEach((el) => el.remove());
      draw(0);
    }, 1470);
  }, 1400);
}
function fly(
  el,
  origin,
  delay = 0,
  duration = 330,
  box = el?.getBoundingClientRect(),
  topOffset,
) {
  if (!el || quietView.matches) return;
  const tableTop = topOffset ?? $(".felt").getBoundingClientRect().top;
  const from = origin || $(".hub").getBoundingClientRect();
  const copy = el.cloneNode(true);
  copy.removeAttribute("onclick");
  copy.classList.add("flight");
  copy.classList.remove("selected");
  Object.assign(copy.style, {
    position: "absolute",
    left: box.left + "px",
    top: box.top - tableTop + "px",
    width: box.width + "px",
    height: box.height + "px",
    margin: 0,
    pointerEvents: "none",
    zIndex: 10,
  });
  $(".felt").append(copy);
  const dx = from.left + from.width / 2 - box.left - box.width / 2,
    dy = from.top + from.height / 2 - box.top - box.height / 2;
  el.animate([{ opacity: 0 }, { opacity: 0 }], duration + delay);
  copy.style.visibility = "visible";
  const deal=duration===455, discard=!!origin&&!deal;
  const height=deal?17:discard?54:35;
  const shade=document.createElement("i");
  shade.style.cssText="position:absolute;pointer-events:none;border-radius:14%;background:#071812;z-index:8";
  for(const prop of ["left","top","width","height"])shade.style[prop]=copy.style[prop];
  $(".felt").append(shade);
  shade.animate([[0,1,0],[.5,.45,height],[.82,0,0],[.9,0,4],[1,0,0]].map(([offset,f,z])=>({
    offset,transform:`translate(${dx*f+z*.28+2}px,${dy*f+z*.38+4}px)`,opacity:offset===0?0:.52-z*.007,
    filter:"blur("+Math.min(9,1.2+z*.16)+"px)"
  })),{duration,delay,fill:"backwards",easing:"ease-in-out"}).onfinish=()=>shade.remove();
  copy.style.boxShadow="0 2px 1px #b49a69,0 5px 1px #145347";
  copy.animate(
    [
      {
        opacity: 0,
        transform: `translate(${dx}px,${dy}px) rotateX(${discard?12:deal?54:148}deg) scale(.6)`,
      },
      { opacity: 1, offset: 0.12 },
      {
        transform: `translate3d(${dx * 0.45}px,${dy * 0.45 - height}px,54px) rotateX(${discard?-24:deal?16:56}deg) rotateZ(${discard?9:-4}deg) scale(${deal?1:1.14})`,
        offset: 0.5,filter:"none",easing:"ease-in",
      },
      {transform:"none",filter:"none",offset:.82},
      {transform:"translateZ(5px) translateY(-3px) rotateX(4deg)",offset:.9},
      { transform: "none" },
    ],
    { duration, delay, fill: "backwards", easing: "ease-in-out" },
  ).onfinish = () => copy.remove();
}
function renderTable(cmd, listen) {
  const { h, open, w, river, mode, turn } = M,
    deal = mode === "deal";
  $("#surface").innerHTML =
    `<div class="hub"><div><span><i>⚃</i><i>⚁</i></span><b>${deal ? 136 : w.length}</b><small>余牌</small></div>${[..."东南西北"].map((c, i) => `<em class="wind${i} ${turn === i ? "lit" : ""}">${c}</em>`).join("")}</div>` +
    seq(4)
      .map(
        (
          i,
        ) => `<div class="axis axis${i}" style="--dir:${-90 * i}deg"><div class="rack rack${i}">${i ? '<i class="back"><i class="depth"></i></i>'.repeat(h[i].length) : ""}</div>
 <div class="wall">${seq(Math.ceil(Math.max(0, w.length - 21 * i) / 2))
   .slice(0, 11)
   .map(
     (_, k) =>
       '<i class="back ' +
       (w.length - 21 * i > 2 * k + 1 && k < 10 ? "double" : "") +
       '"><i class="depth"></i></i>',
   )
   .join("")}</div>
 <div class="river r${i} ${M.last?.[0] === i && M.latest ? "recent" : ""}">${tiles(river[i])}</div>
 <div class="groups g${i}">${open[i].map((a) => "<span>" + tiles(a) + "</span>").join("")}</div></div>`,
      )
      .join("");
  $("#front").innerHTML =
    seq(4)
      .map(
        (i) =>
          `<div class="seat s${i} ${i === turn ? "current" : ""}">${avatar(seats[i])}<span>${i ? seats[i].slice(4) : nameKey}<small>${i ? h[i].length + " 张" : num(user.points) + " 分"}</small></span></div>`,
      )
      .join("") +
    `<div class="dock"><div class="commands">${
      listen
        ? '<div class="listen">听 ' +
          listen
            .split(" ")
            .map((n) => tile(seq(34).find((t) => tn(t) === n)))
            .join("") +
          "</div>"
        : deal
          ? "洗 牌"
          : mode === "play"
            ? M.sel < 0
              ? "点两次或上拖出牌"
              : "已选 " + tn(h[0][M.sel])
            : mode === "ask"
              ? "打出 " + tn(M.last[1])
              : M.info || ""
    }${cmd}</div>
 <div class="hand ${M.drawn ? "drawn" : ""}">${h[0].map((t, i) => tile(t, i)).join("")}</div></div>
 <div class="tools">${btn("常用语", "talk()")}${btn("提示", "hint()")}${btn(M.auto ? "取消托管" : "托管", "M.auto=!M.auto;showM()", M.auto ? "chosen" : "")}</div>`;
  $(".felt").dataset.phase = mode;
  if (deal) {
    $(".tools button:last-child").disabled = true;
    return;
  }
  if (listen && !M.listening && M.mode !== "end" && M.claim == null) {
    const layer = effect("听牌");
    stageTiles(
      layer,
      [...document.querySelectorAll(".listen .tile")].map((el) => el.outerHTML),
      "听牌",
    );
  }
  M.listening = !!listen;
  if (M.fetch != null && M.claim == null) {
    fly(
      $(turn ? ".rack" + turn + " .back:last-child" : ".hand .tile:last-child"),
    );
    effect(
      "摸牌",
      $(turn ? ".rack" + turn + " .back:last-child" : ".hand .tile:last-child"),
    );
    delete M.fetch;
  }
  if (M.fresh) {
    fly($(".r" + M.last[0] + " .tile:last-child"), M.origin);
    effect("打牌", $(".r" + M.last[0] + " .tile:last-child"));
    if (!quietView.matches)
      $(".r" + M.last[0] + " .tile:last-child").animate(
        [
          { transform: "translateZ(12px)" },
          { transform: "rotateX(-3deg)" },
          { transform: "translateZ(4px)" },
          { transform: "none" },
        ],
        { delay: 310, duration: 190 },
      );
    M.fresh = false;
  }
  if (M.claim != null) {
    const seat = M.claim,
      [word, t] = M.move;
    const group =
      word === "补杠"
        ? M.open[seat].findIndex((a) => a.length === 4 && a[0] === t)
        : M.open[seat].length - 1;
    const targets = [
      ...document.querySelectorAll(
        `.g${seat} span:nth-child(${group + 1}) > .tile`,
      ),
    ];
    const layer = effect(word);
    const faces = targets.map((_, i) =>
      seat && word === "暗杠" ? hiddenFace() : tile(M.open[seat][group][i]),
    );
    if (word.endsWith("杠")) {
      tableShot(layer, targets[0] || $(".hub"));
      faces.push(seat ? hiddenFace() : tile(M.h[0].at(-1)));
      targets.push(
        $(
          seat
            ? ".rack" + seat + " .back:last-child"
            : ".hand .tile:last-child",
        ),
      );
    }
    stageTiles(layer, faces, word, targets);
    // 在真实副露位置压桌，随桌面相机一起转动。
    if(!quietView.matches) targets.slice(0,4).forEach((tile,i)=>tile?.animate([
      {transform:"translateZ(1.6em) rotateX(15deg)",easing:"ease-in"},
      {transform:"none",offset:.53},{transform:"translateZ(.25em)",offset:.72},{transform:"none"}
    ],{delay:scores[word][3]*.78+(word==="吃"?i*30:0),duration:210}));
    delete M.fetch;
    delete M.move;
    delete M.claim;
  }
}

function teahouse(root) {
  const lamp = '<i class="lamp"><b>雀</b></i>';
  root.insertAdjacentHTML("afterbegin",`<div class="salon">
    <div class="canal"></div>
    <div class="window"><i></i><i></i></div>
    <div class="eaves">${lamp}${lamp}</div>
    <div class="sill"><i></i></div>
  </div>`);
}
function depthView(root,rot,tilt,z){
  const x=Math.sin(rot*Math.PI/180), y=(tilt-26)/36;
  for(const [i,el] of [...root.querySelector(".salon").children].entries()){
    const d=[.14,.48,.8,1][i];
    el.style.transform=`translate3d(${-d*x*6}vw,${d*y*2}vh,0) scale(${1+(z-1)*d*.32})`;
  }
}
