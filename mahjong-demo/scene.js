const sparrow = (i) =>
  `<svg viewBox="0 0 100 70" style="transform:scaleX(${i % 4 === 0 ? -1 : 1})"><path fill="#392c26" d="M54 40L99 23 86 36 97 36 59 51"/><ellipse cx="46" cy="44" rx="28" ry="14" fill="#d6bc94"/><path fill="#422f29" d="M0 39L18 33 32 40 24 52 17 42"/><circle cx="23" cy="34" r="12" fill="#eee1be"/><path fill="#885030" d="M10 36Q15 9 40 32L33 41 29 32Z"/><circle cx="18" cy="34" r="3"/><circle cx="27" cy="39" r="4"/><g><path fill="#513932" d="M29 40Q29 20 79 1L69 13 81 8 71 21 79 18Q57 56 29 40"/><path fill="#a47042" d="M30 37Q32 27 60 16L50 27 62 23Q52 43 30 37"/></g></svg>`;
function opening() {
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML = `<div class="painting"><div class="gate"><i></i><i></i></div><b>云间雀舍</b>
 <div class="rain">${seq(80)
   .map(
     () =>
       `<i style="left:${Math.random() * 105}%;animation-delay:-${Math.random()}s"></i>`,
   )
   .join("")}</div>
 ${seq(12)
   .map(
     (i) =>
       `<div class="bird" style="--x:${i % 4 === 0 ? 40 : -90 + Math.random() * 40}vw;--y:${-60 + Math.random() * 104}vh;animation-delay:${2.57 + i * 0.095}s">${sparrow(i)}</div>`,
   )
   .join("")}</div>
 <div class="title">云间雀舍<small>中国麻将</small></div>${btn("跳过　›", "closeIntro()", "skip")}`;
  document.body.append(layer);
  app.inert = $("header").inert = true;
  window.closeIntro = () => {
    layer.remove();
    app.inert = $("header").inert = false;
  };
  layer.addEventListener("animationend", (e) => {
    if (e.target === layer) closeIntro();
  });
  setTimeout(closeIntro, 6300);
}
function sound(notes, step = 95) {
  let m = M;
  notes.forEach((n, i) =>
    setTimeout(() => {
      if (page && M === m) tone(n, 0.35);
    }, i * step),
  );
}
function victory(j, self, caption) {
  if (j < 0) effect("流局");
  else {
    const scene = effect("胡", null, 0, caption);
    scene.insertAdjacentHTML(
      "beforeend",
      seq(19)
        .map(
          (i) =>
            `<div class="bird flock" style="--x:${(i % 4 === 0 ? 1 : -1) * (36 + Math.random() * 54)}vw;--y:${-66 + Math.random() * 116}vh;animation-delay:${i * 0.043}s">${sparrow(i)}</div>`,
        )
        .join(""),
    );
    effect(self ? "自摸" : "点炮", null, 1750);
    document.querySelectorAll(".result .tile").forEach((el, i) =>
      el.animate(
        [
          { transform: "perspective(240px) rotateY(98deg)", opacity: 0 },
          { filter: "brightness(2.8)", offset: 0.65 },
          { transform: "none", filter: "brightness(1)" },
        ],
        { duration: 440, delay: 2000 + i * 80, fill: "backwards" },
      ),
    );
  }
  effect("结算", null, j < 0 ? 1100 : 3330);
}
function camera() {
  const table = $(".table");
  let drag,
    rx = innerWidth < 760 ? 25 : 32,
    rz = 0;
  table.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, rx, rz];
    table.setPointerCapture(e.pointerId);
  };
  table.onpointermove = (e) => {
    if (!drag) return;
    rx = Math.max(8, Math.min(56, drag[2] + (drag[1] - e.clientY) * 0.23));
    rz = Math.max(-28, Math.min(28, drag[3] + (e.clientX - drag[0]) * 0.16));
    table.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;
  };
  table.onlostpointercapture = () => (drag = null);
  table.ondblclick = () => {
    rx = innerWidth < 760 ? 25 : 32;
    rz = 0;
    table.style.transform = "";
  };
}
function startTable() {
  app.innerHTML = `<main class="felt"><div class="rail">${btn("‹ 大厅", "home()")}<b>${rooms[M.r]} ×${multi[M.r]}</b>${btn("规则", "mrules()")}${btn("重开", "mah()")}</div><div class="table"><div class="cloth"></div><div id="surface"></div></div><div id="front"></div></main>`;
  camera();
  renderTable("", "");
  effect("洗牌");
  effect("骰子", null, 835);
  let deck = $("#surface");
  deck.insertAdjacentHTML(
    "beforeend",
    '<div class="mix">' +
      seq(40)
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
      seq(13).map((i) => 680 + i * 18),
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
  if (!el) return;
  const tableTop = topOffset ?? $(".felt").getBoundingClientRect().top;
  const from = origin || $(".hub").getBoundingClientRect();
  const copy = el.cloneNode(true);
  copy.removeAttribute("onclick");
  copy.classList.add("flight");
  if (!delay && origin) {
    const tail = copy.cloneNode(true);
    tail.classList.add("afterglow");
    tail.style.cssText = `position:absolute;left:${from.left}px;top:${from.top - tableTop}px;width:${from.width}px;height:${from.height}px;pointer-events:none;z-index:8`;
    $(".felt").append(tail);
    tail.animate(
      [
        { opacity: 0.55 },
        {
          opacity: 0,
          transform: `translate(${box.left - from.left}px,${box.top - from.top}px)`,
        },
      ],
      duration + 85,
    ).onfinish = () => tail.remove();
  }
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
  copy.style.boxShadow = "0 5px 8px #23140477,0 0 9px #ffdf86";
  copy.animate(
    [
      {
        opacity: 0,
        transform: `translate(${dx}px,${dy}px) rotateX(120deg) scale(.6)`,
      },
      { opacity: 1, offset: 0.12 },
      {
        transform: `translate(${dx * 0.45}px,${dy * 0.45 - 42}px) rotateX(56deg) scale(1.18)`,
        offset: 0.55,
      },
      { transform: "none" },
    ],
    { duration, delay, fill: "backwards", easing: "ease-out" },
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
 <div class="river r${i}">${tiles(river[i])}</div>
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
              ? "点选手牌，再点出牌"
              : "已选 " + tn(h[0][M.sel])
            : mode === "ask"
              ? "打出 " + tn(M.last[1])
              : M.info || ""
    }${cmd}</div>
 <div class="hand ${M.drawn ? "drawn" : ""}">${h[0].map((t, i) => tile(t, i)).join("")}</div></div>
 <div class="tools">${btn("常用语", "talk()")}${btn("提示", "hint()")}${btn(M.auto ? "取消托管" : "托管", "M.auto=!M.auto;showM()", M.auto ? "chosen" : "")}</div>`;
  if (deal) {
    $(".tools button:last-child").disabled = true;
    return;
  }
  if (listen && !M.listening) effect("听牌");
  M.listening = !!listen;
  if (M.fetch != null) {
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
    M.fresh = false;
  }
  if (M.claim != null) {
    document
      .querySelectorAll(".g" + M.claim + " span:last-child .tile")
      .forEach((el, i) => fly(el, M.origin, i * 55));
    delete M.claim;
  }
}
