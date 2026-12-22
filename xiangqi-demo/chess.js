const han = "一二三四五六七八九";
const glyphs = "车马象士将砲卒车马相仕帅炮兵",
  glyph = (p) => glyphs["rheakcpRHEAKCP".indexOf(p)];
function disk(p, real = false) {
  return `<span class="disk ${side(p) > 0 ? "red" : ""}">${
    real
      ? seq(19)
          .map((i) => `<i style="transform:translateZ(${i * 0.174}cqw)"></i>`)
          .join("")
      : ""
  }<span>${glyph(p)}</span></span>`;
}
let C,
  normal = true;
function grid() {
  let d = "M0 0H8V9H0Z M3 0L5 2M5 0L3 2M3 9L5 7M5 9L3 7";
  for (let i = 1; i < 9; i++)
    d += "M0 " + i + "h8" + (i < 8 ? "M" + i + " 0v4m0 1v4" : "");
  for (let j of [19, 25, 64, 70, 27, 29, 31, 33, 35, 54, 56, 58, 60, 62])
    for (let x of [-1, 1])
      for (let y of [-1, 1])
        if (X(j) + x >= 0 && X(j) + x <= 8)
          d += `M${X(j) + x * 0.2} ${Y(j) + y * 0.06}h${-x * 0.14}v${y * 0.14}`;
  return `<svg class="grid" viewBox="-.65 -.65 9.3 10.3"><g fill="none" stroke="#6b361b" stroke-width=".021"><path d="M3 4.5H3.59L4 4.16 4.41 4.5H5M3.59 4.5 4 4.84 4.41 4.5"/><circle cx="4" cy="4.5" r=".19"/><path d="M0 .029H8 M0 0H8V9H0Z ${d}" transform="translate(.014 .022)" stroke="#fff2ba"/></g><path d="${d}" fill="none" stroke="#58280f" stroke-width=".022"/><rect x="-.09" y="-.09" width="8.18" height="9.18" stroke="#58280f" stroke-width=".05" fill="none"/><g font-size=".6" font-family="var(--calligraphy)" fill="#68341a"><text x="1" y="4.71">楚　河</text><text x="5.3" y="4.71">汉　界</text></g></svg>`;
}
function crules() {
  pop(
    "象棋规则",
    "<p>红方先行。车直走，马走日且不能蹩腿，象走田不过河且不能塞眼。士斜行一步，将帅直行一步，均限九宫。炮隔一子吃，兵卒过河后可横行。</p><p>不能送将或将帅照面。被将且无解为将死，未被将但无路为困毙，均判负。同方第三次回到同一局面，单方长将判负，其次判单方持续追捉同一无根子负，其余和棋。连续六十回合未吃子和棋。</p><p>点击棋子再点目标。拖动棋盘调整视角，滚轮或加减缩放。悔棋退回到上次红方行动前。胜局 +60 积分乘场次倍率，段位胜 +30、负 −15，每 100 分晋级。进阶场与高手场负局分别扣 40、80 积分。</p>",
  );
}
function chess(puzzle = null) {
  if (puzzle == null && !allowed(room[1])) return;
  enter("c");
  C = {
    puzzle,
    r: room[1],
    b:
      puzzle == null
        ? start()
        : Object.assign(
            Array(90).fill("."),
            { 4: "k", 49: "P", 85: "K" },
            puzzles[puzzle][1],
          ),
    s: 1,
    hist: [],
    sel: -1,
    tilt: 41,
    rot: 0,
    z: 1,
  };
  app.innerHTML =
    gameBar("中国象棋 · 3D", "crules", "chess") +
    `<main class="arena"><div class="stage"><div class="rival"><b>將</b><span>黑方</span></div><div class="board">${crag()}${seq(
      15,
    )
      .map(
        (i) =>
          `<div class="wood" style="transform:translateZ(-${i + 1}px)"></div>`,
      )
      .join(
        "",
      )}${grid()}<div class="riverWords"><span>楚　河</span><span>汉　界</span></div>${["123456789", [...han].reverse()].map((row, k) => `<div class="filebar line${k}">${Array.from(row, (n) => "<b>" + n + "</b>").join("")}</div>`).join("")}<div id="pieces"></div></div></div>
 <aside class="side"><div class="seal">${puzzle == null ? rooms[C.r] + " · ×" + multi[C.r] + "　" + level(1) : "第" + han[puzzle] + "关 · " + puzzles[puzzle][0]}</div><div id="clock"></div><div id="review"></div>${puzzle != null ? btn("切换关卡", "levels()", "mini") : `<div class="row"><span>对手难度</span><select onchange="normal=this.value==='普通'"><option>简单</option><option ${normal ? "selected" : ""}>普通</option></select></div><div>${btn("残局闯关", "levels()", "link")}${btn("限时对战", "timing()", "link")}</div>`}
 <div id="status"></div><div id="losses"></div><h3>棋谱<small id="turns"></small></h3><div id="record"></div>
 <div class="controls">${btn("↶ 悔棋", "undo()", "mini")}${btn("−", "zoom(-.1)")}${btn("＋", "zoom(.1)")}${btn("视角复位", "resetView()", "mini")}</div><small>拖空处旋转 · 双指缩放 · 点按或拖子</small></aside></main>`;
  $(".gamebar button:last-child").onclick = () => chess(puzzle);
  if (limit && puzzle == null) {
    C.ms = [limit * 1000, limit * 1000];
    C.stamp = performance.now();
    clockId = setInterval(tick, 80);
    tick();
  }
  const stage = $(".stage"),
    board = $(".board");
  function hit(e) {
    const cell = (
      e.type === "pointerdown"
        ? e.target
        : document.elementFromPoint(e.clientX, e.clientY)
    )?.closest("[data-j]");
    if (cell) return +cell.dataset.j;
    let d = 0.37,
      index;
    for (const el of stage.querySelectorAll("[data-j]")) {
      const b = el.getBoundingClientRect();
      const delta =
        ((e.clientX - b.x) / b.width - 0.5) ** 2 +
        ((e.clientY - b.y) / b.height - 0.5) ** 2;
      if (delta < d) {
        index = +el.dataset.j;
        d = delta;
      }
    }
    return index;
  }
  orbit(
    stage,
    board,
    C,
    view,
    {
      max: 1.45,
      hit,
      tap: (j) => {
        if (j != null) choose(j);
      },
      pick(e) {
        const i = hit(e);
        if (i == null || C.busy || C.end || C.s !== 1 || side(C.b[i]) !== 1)
          return;
        const el = $("#pieces").children[i],
          diskEl = el.firstChild;
        let started = false;
        function clear() {
          diskEl.style.transform = "";
          el.classList.remove("held");
          stage.querySelector(".aimed")?.classList.remove("aimed");
        }
        return {
          move(p) {
            if (C.end || C.busy) return clear();
            if (!started) {
              started = true;
              C.sel = i;
              paint();
              el.classList.add("held");
            }
            // 将指针射线与抬起的棋盘平面相交，再逆转方位角。
            const b = stage.getBoundingClientRect(),
              style = getComputedStyle(stage);
            const [ox, oy] = style.perspectiveOrigin.split(" ").map(parseFloat);
            const dist = parseFloat(style.perspective),
              a = (C.tilt * Math.PI) / 180,
              r = (C.rot * Math.PI) / 180;
            const h = board.offsetWidth * 0.064,
              px = p.clientX - b.x - ox,
              py = p.clientY - b.y - oy;
            const cx = board.offsetLeft + board.offsetWidth / 2 - ox,
              cy = board.offsetTop + board.offsetHeight / 2 - oy;
            const v =
              (py * (1 - (h * Math.cos(a)) / dist) - cy + h * Math.sin(a)) /
              (Math.cos(a) + (py * Math.sin(a)) / dist);
            const u =
              px * (1 - (v * Math.sin(a) + h * Math.cos(a)) / dist) - cx;
            const x =
              (u * Math.cos(r) + v * Math.sin(r)) / C.projected -
              ((X(i) - 4) * board.offsetWidth) / 9.3;
            const y =
              (v * Math.cos(r) - u * Math.sin(r)) / C.projected -
              ((Y(i) - 4.5) * board.offsetHeight) / 10.3;
            diskEl.style.transform = `translate3d(${x}px,${y}px,${h}px) rotateX(-10deg)`;
            stage.querySelector(".aimed")?.classList.remove("aimed");
            $("#pieces").children[hit(p)]?.classList.add("aimed");
          },
          cancel() {
            clear();
            if (started && !C.busy) {
              C.sel = -1;
              paint();
            }
          },
          drop(p) {
            const j = hit(p);
            clear();
            if (
              !C.end &&
              !C.busy &&
              C.s === 1 &&
              moves(C.b, 1, i).some((a) => a[1] === j)
            )
              play(i, j, true);
            else this.cancel();
          },
        };
      },
    },
    41,
  );
  paint();
}
function view() {
  const board = $(".board"),
    sun = ((36 + C.rot) * Math.PI) / 180;
  board.style.setProperty("--sun", 144 - C.rot + "deg");
  board.style.setProperty("--dx", Math.sin(sun) * Math.min(9,board.offsetWidth*.012) + "px");
  board.style.setProperty("--dy", Math.cos(sun) * Math.min(9,board.offsetWidth*.012) + "px");
  // 斜向时留出近角与棋子厚度，缩放仍由玩家控制。
  const diagonal = Math.abs(Math.sin((C.rot * Math.PI) / 90));
  C.projected = C.z / (1 + 0.31 * diagonal + 0.004 * Math.max(0, 41 - C.tilt));
  board.style.transform = `rotateX(${C.tilt}deg) rotateZ(${C.rot}deg) scale(${C.projected})`;
}
function zoom(d) {
  $(".board").adjust(d);
}
function resetView() {
  $(".board").reset();
}
function position(j) {
  return `left:${((X(j) + 0.65) / 9.3) * 100}%;top:${((Y(j) + 0.65) / 10.3) * 100}%`;
}
function paint() {
  let { b, s, hist, sel, end } = C,
    last = hist[(C.step ?? hist.length) - 1],
    spots = sel < 0 ? [] : moves(b, s, sel).map((a) => a[1]),
    danger = check(b, s);
  const pieces = $("#pieces");
  $(".rival span").textContent = s === -1 && !end ? "思考中" : "黑方";
  $(".rival").classList.toggle("thinking", s === -1 && !end);
  if (!pieces.children.length)
    pieces.innerHTML = squares
      .map((j) => `<div data-j="${j}" style="${position(j)}"></div>`)
      .join("");
  for (const j of squares) {
    const el = pieces.children[j];
    const style = `cell ${sel === j ? "lift" : ""} ${spots.includes(j) ? "spot" : ""} ${last?.move.includes(j) ? "last" : ""} ${danger && b[j] === (s === 1 ? "K" : "k") ? "danger" : ""}`;
    if (el.className !== style) el.className = style;
    if (el.dataset.piece !== b[j] || el.style.transition) {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.cssText = position(j);
      el.dataset.piece = b[j];
      el.innerHTML = b[j] === "." ? "" : disk(b[j], true);
    }
  }
  $("#status").innerHTML =
    end ||
    (sel >= 0 ? "红" + glyph(b[sel]) + " · " + spots.length + " 处可走" : "") ||
    (s === 1 ? "红方 · 请走棋" : "黑方 · 思考中") + (danger ? "　将军！" : "");
  if (C.puzzle != null)
    $("#clock").textContent =
      "红先 · " +
      (C.puzzle + 1) +
      " 步内将死　已走 " +
      Math.ceil((C.step ?? hist.length) / 2) +
      " 步";
  const taken = hist
    .slice(0, C.step ?? hist.length)
    .map((r) => r.b[r.move[1]])
    .filter((p) => p !== ".");
  $("#losses").innerHTML = [1, -1]
    .map((team) => {
      const men = taken.filter((p) => side(p) === -team);
      return `<div>${team === 1 ? "红" : "黑"}方吃子<b>${men.length}</b><span>${men.map(glyph).join("")}</span></div>`;
    })
    .join("");
  $("#turns").textContent = hist.length + " 手";
  $("#record").innerHTML =
    hist
      .map(
        (r, i) => `<div>${i % 2 ? "黑" : i / 2 + 1 + ". 红"}　${r.text}</div>`,
      )
      .join("") || "<small>红方先行，执红为您</small>";
  $("#record").scrollTop = 99999;
}
function choose(j) {
  let { b, s, sel, busy, end } = C;
  if (busy || end || s !== 1) return;
  if (side(b[j]) === 1) {
    C.sel = sel === j ? -1 : j;
    if (C.sel >= 0) effect("选中", $('[data-j="' + j + '"]'));
    paint();
  } else if (sel >= 0 && moves(b, s, sel).some((a) => a[1] === j)) play(sel, j);
  else {
    C.sel = -1;
    paint();
  }
}
function play(i, j, dragged = false) {
  tick();
  if (C.end) return;
  let c = C,
    { b, s, hist } = c,
    p = b[i],
    n = (x) => (s === 1 ? han[x - 1] : x),
    file = (k) => n(s === 1 ? 9 - X(k) : X(k) + 1),
    dy = Y(i) - Y(j);
  c.busy = true;
  hist.push({
    b,
    move: [i, j],
    text:
      glyph(p) +
      file(i) +
      (dy ? (s * dy > 0 ? "进" : "退") : "平") +
      (X(i) === X(j) ? n(Math.abs(dy)) : file(j)) +
      (b[j] !== "." ? " ×" : ""),
  });
  let el = $('[data-j="' + i + '"]'),
    dest = $('[data-j="' + j + '"] .disk');
  if (dest)
    dest.animate(
      [{ opacity: 1 }, { transform: "translateZ(4px) rotateX(12deg)", opacity: 0 }],
      { duration: 195, delay: 120, fill: "forwards" },
    );
  const defending = check(b, s);
  effect("走子", el);
  const lift = s === 1 ? el.offsetWidth * 0.55 : 0;
  const flight = (f, z) =>
    `translate3d(${(X(j) - X(i)) * 107.53 * f}%,${-dy * 107.53 * f}%,${z}px)`;
  const path = dragged
    ? [
        [1, el.offsetWidth * 0.64],
        [1, 24],
        [1, 8],
        [1, 2],
        [1, 0],
      ]
    : [
        [0, lift],
        [0.06, 37],
        [0.5, 92],
        [0.96, 32],
        [1, 0],
      ];
  for (let k = 1; k <= (dragged ? 0 : 7); k++) {
    let ghost = el.cloneNode(false);
    ghost.innerHTML = disk(p, true);
    ghost.className = "cell echo";
    ghost.removeAttribute("data-j");
    ghost.style.pointerEvents = "none";
    el.parentNode.append(ghost);
    ghost.animate(
      path.map(([f, z], index) => ({
        transform: flight(f, z),
        opacity: index === 0 || index === 4 ? 0 : quietView.matches || lightView ? 0 : (8-k)*.009,
      })),
      { duration: 320, delay: k * 2, fill: "both" },
    ).onfinish = () => ghost.remove();
  }
  el.classList.remove("lift");
  document
    .querySelectorAll(".spot")
    .forEach((flag) => flag.classList.remove("spot"));
  el.style.cssText = position(j) + ";transition:none";
  const ground=document.createElement("i");
  ground.style.cssText=position(j)+";border-radius:50%;background:#260f07;pointer-events:none";
  ground.className="cell";
  $(".stage .board").append(ground);
  ground.animate(path.map(([f,z])=>({transform:flight(f-1,0),translate:(z*.26)+"px "+(z*.4)+"px",opacity:.48-z*.0036,filter:"blur("+Math.min(9,1+z*.09)+"px)"})),320).onfinish=()=>ground.remove();
  el.animate(
    path.map(([f, z]) => ({
      transform: flight(f - 1, z),
      filter: z>40 && !quietView.matches && !dragged ? "blur(1.2px)" : "none",
    })),
    320,
  );
  timer = setTimeout(() => {
    c.sel = -1;
    c.b = moved(b, i, j);
    c.s = -s;
    c.busy = false;
    c.stamp = performance.now();
    tone(dest ? 170 : 325, 0.26);
    if (!moves(c.b, -s).length)
      c.end =
        (s === 1 ? "红方胜" : "黑方胜") +
        " · " +
        (check(c.b, -s) ? "将死" : "困毙");
    else if (c.puzzle != null && hist.length >= 2 * c.puzzle + 1)
      c.end = "步数已尽";
    else {
      c.end = repetition(hist, c.b);
      if (
        !c.end &&
        hist.length >= 120 &&
        hist.slice(-120).every(({ b, move }) => b[move[1]] === ".")
      )
        c.end = "和棋";
    }
    paint();
    const landed = $('[data-j="' + j + '"] .disk');
    landed.animate(
      [
        { transform:"rotateX(-3deg)",easing:"ease-out"},
        { transform:"translateZ(.94cqw) rotateX(2deg)",offset:.29,easing:"ease-in"},
        { transform:"none",offset:.58},
        { transform:"translateZ(.19cqw)",offset:.76},
        { transform: "none" },
      ],
      210,
    );
    drum();
    effect("落地", $('[data-j="' + j + '"]'));
    tone(dest ? 470 : 930, 0.066);
    if (dest) {
      fracture(j, b[j]);
      effect("吃子", $('[data-j="' + j + '"]'));
    }
    let lead = dest ? 730 : 0;
    if (defending && !c.end) {
      const king = c.b.indexOf(s === 1 ? "K" : "k");
      $('[data-j="' + king + '"]').classList.add("ward");
      effect("应将", null, lead);
      lead += 630;
    }
    if (c.end) return settle();
    if (check(c.b, c.s)) effect("将军", null, lead);
    if (dest) $(".last[data-j='" + j + "']").classList.add("strike");
    if (c.s === -1)
      timer = setTimeout(
        () => play(...best(c.b, -1, normal)),
        check(c.b, c.s) ? lead + 1050 : Math.max(450, lead - 200),
      );
  }, 330);
}
function undo() {
  $(".stage .board")?.push?.cancel();
  let c = C;
  if (c.ms || c.end || !c.hist.length) return tip("当前无法悔棋");
  clearTimeout(timer);
  $("#pieces").replaceChildren();
  clearEffects();
  effect("悔棋");
  const turns = c.hist.splice(c.hist.length % 2 ? -1 : -2);
  const r = turns[0];
  Object.assign(c, { b: r.b, sel: -1, s: 1, busy: false });
  paint();
  turns.reverse().forEach(({ move: [i, j] }, k) => {
    const cell = $('[data-j="' + i + '"]');
    cell.animate(
      [
        {
          transform: `translate3d(${(X(j) - X(i)) * 107.53}%,${(Y(j) - Y(i)) * 107.53}%,10px)`,
        },
        {
          transform: `translate3d(${(X(j) - X(i)) * 54}%,${(Y(j) - Y(i)) * 54}%,70px) rotateZ(-45deg)`,
        },
        { transform: "none" },
      ],
      { duration: 380, delay: k * 180, fill: "backwards" },
    );
  });
}
const puzzles = [
  ["双车锁关", { 3: "a", 13: "a", 33: "R", 40: "R" }],
  ["马踏长安", { 0: "r", 3: "a", 15: "R", 40: "H" }],
  ["隔山鸣炮", { 0: "C", 1: "H", 3: "a", 14: "R" }],
];
function levels() {
  pop(
    "残局闯关",
    "<p>执红先行，在指定步数内将死。首通每关奖励 80 分，闯关不计段位。</p>" +
      puzzles
        .map(
          ([n], i) =>
            `<div class="row"><span>${han[i]}　${n}</span><b>${i + 1} 步杀</b>${btn(user.cleared[i] ? "已过 · 重温" : "挑战", "chess(" + i + ")", "mini")}</div>`,
        )
        .join(""),
  );
}
function timing() {
  pop(
    "限时对战",
    "<p>双方独立计时，超时判负，限时局不可悔棋。</p>" +
      [0, 60, 180, 300]
        .map((n) =>
          btn(
            n ? n + " 秒" : "不限时",
            "limit=" + n + ";chess()",
            limit === n ? "primary" : "",
          ),
        )
        .join(""),
  );
}
function tick() {
  let c = C;
  if (!c.ms || c.end || c.busy) return;
  let now = performance.now(),
    i = c.s === 1 ? 0 : 1;
  c.ms[i] -= now - c.stamp;
  c.stamp = now;
  $("#clock").textContent = c.ms
    .map(
      (t, k) => (k ? "黑 " : "红 ") + Math.max(0, t / 1000).toFixed(1) + " 秒",
    )
    .join("　");
  c.warned ??= [];
  $("#clock").classList.toggle("urgent", c.ms[i] <= 10000);
  if (c.ms[i] > 0 && c.ms[i] <= 10000 && !c.warned[i]) {
    c.warned[i] = true;
    effect("限时", null, 0, "最后十秒");
  }
  if (c.ms[i] <= 0) {
    c.end = (i ? "红" : "黑") + "方胜 · 超时";
    settle();
  }
}
function settle() {
  let c = C;
  if (c.settled) return;
  c.settled = true;
  c.sel = -1;
  clearInterval(clockId);
  clearTimeout(timer);
  const before = level(1).split(" ")[0];
  let ok = c.end.startsWith("红"),
    v = 0,
    d = 0;
  if (c.puzzle != null) {
    ok = ok && c.end.includes("将死");
    if (ok && !user.cleared[c.puzzle]) {
      user.cleared[c.puzzle] = true;
      v = 80;
    }
    c.end += ok ? " · 过关" : " · 未过关";
  } else {
    v = ok ? 60 * multi[c.r] : c.end === "和棋" ? 0 : [0, -40, -80][c.r];
    d = ok ? 30 : c.end === "和棋" ? 0 : -15;
    user.rating += d;
  }
  const completed = finish("c", v, c.end, ok);
  paint();
  if (c.puzzle == null)
    $(".seal").textContent = rooms[c.r] + " · ×" + multi[c.r] + "　" + level(1);
  $("#review").innerHTML = btn("棋谱复盘", "review(0)", "mini");
  pop(
    c.end,
    `<div class="scorecard ${ok ? "won" : "lost"}"><small>${c.puzzle != null ? puzzles[c.puzzle][0] : rooms[c.r] + "　×" + multi[c.r]}　·　共 ${c.hist.length} 手</small><strong id="total">0</strong><span>本局积分　/　${c.puzzle != null ? "残局挑战" : "段位分 " + (d > 0 ? "+" : "") + d}</span></div>` +
      btn("棋谱复盘", "review(0)", "primary") +
      btn("再来一局", "chess(C.puzzle)") +
      btn(
        c.puzzle != null ? "选关" : "返回大厅",
        c.puzzle != null ? "levels()" : "home()",
      ),
  );
  $(".scorecard").insertAdjacentHTML(
    "afterbegin",
    '<div class="trophy art">' + disk(ok ? "K" : "k", true) + "</div>",
  );

  const sheet = modal.querySelector("#total");
  const reason = ["将死", "困毙", "超时"].find((w) => c.end.includes(w));
  let delay = c.hist.at(-1)?.text.endsWith("×") ? 640 : 0;
  if (reason && reason !== "超时") {
    effect(reason, null, delay, c.end.slice(0, 3));
    delay += scores[reason][3] - 130;
  }
  if (ok && c.puzzle != null) {
    effect("残局通关", null, delay);
    delay += 960;
  }
  exhibit3D($(".trophy"), delay + 470);
  modal.style.setProperty("--wait", delay + "ms");
  setTimeout(() => {
    if (sheet.isConnected && modal.open) roll(v);
  }, delay + 480);
  effect("结算", null, delay);
  delay += 920;
  if (d > 0 && before !== level(1).split(" ")[0]) {
    effect("晋级", null, delay);
    delay += 1500;
  }
  if (completed) effect("任务完成", null, delay);
}
function review(k) {
  clearEffects();
  modal.close();
  let c = C;
  if (!c.end || k < 0 || k > c.hist.length) return;
  c.final ??= c.b;
  c.b = c.hist[k]?.b || c.final;
  c.s = k % 2 ? -1 : 1;
  c.step = k;
  paint();
  $("#status").textContent = "复盘 · " + k + " / " + c.hist.length;
  $("#review").innerHTML =
    btn("上一步", "review(" + (k - 1) + ")", "mini") +
    btn("下一步", "review(" + (k + 1) + ")", "mini") +
    btn("终局", "review(C.hist.length)");
  let el = $("#record").children[k - 1];
  if (el) {
    el.className = "gold";
    $("#record").scrollTop = el.offsetTop - $("#record").offsetTop - 40;
  } else $("#record").scrollTop = 0;
}
