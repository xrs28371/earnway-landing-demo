const han = "一二三四五六七八九";
const glyphs = "车马象士将砲卒车马相仕帅炮兵",
  glyph = (p) => glyphs["rheakcpRHEAKCP".indexOf(p)];
let C,
  difficulty = [1,2,3,4,5].includes(+localStorage.xqStrength) ? +localStorage.xqStrength : 3;
const strengths = ["入门","初级","中级","高级","大师"];
function setStrength(n) {
  difficulty = n;
  localStorage.xqStrength = n;
  document.querySelectorAll(".strength button").forEach((b,i)=>b.setAttribute("aria-pressed",i+1===n));
}
function replyMove(c) {
  const board = c.b;
  const done = move => {
    c.worker?.terminate();
    c.worker = null;
    if (C===c && c.b===board && page==="c" && c.s===-1 && !c.end) play(...move);
  };
  try {
    const w = c.worker = new Worker("opponent.js?v=1231r14");
    w.onmessage = e=>done(e.data);
    w.onerror = ()=>done(best(board,-1,c.strength));
    w.postMessage([board,c.strength]);
  } catch { done(best(board,-1,c.strength)); }
}
function crules() {
  pop(
    "象棋规则",
    "<p>红方先行。车直走，马走日且不能蹩腿，象走田不过河且不能塞眼。士斜行一步，将帅直行一步，均限九宫。炮隔一子吃，兵卒过河后可横行。</p><p>不能送将或将帅照面。被将且无解为将死，未被将但无路为困毙，均判负。同方第三次回到同一局面，单方长将判负，其次判单方持续追捉同一无根子负，其余和棋。连续六十回合未吃子和棋。</p><p>点击棋子再点目标。选择 3D 旋转后拖动空处调整视角，双指或滚轮缩放。悔棋退回到上次红方行动前。胜局 +60 积分乘场次倍率，段位胜 +30、负 −15，每 100 分晋级。进阶场与高手场负局分别扣 40、80 积分。</p>",
  );
}
function chess(puzzle = null) {
  if (puzzle == null && !allowed(room[1])) return;
  enter("c");
  C = {
    puzzle,
    strength: puzzle == null ? difficulty : 4,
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
    tilt: 27,
    rot: 0,
    z: 1,
  };
  app.innerHTML =
    gameBar("中国象棋 · 3D", "crules", "chess") +
    `<div class="arena"><div class="stage"><div class="rival"><b>將</b><span>黑方</span></div></div>
 <aside class="side"><div class="seal">${puzzle == null ? rooms[C.r] + " · ×" + multi[C.r] + "　" + level(1) : "第" + han[puzzle] + "关 · " + puzzles[puzzle][0]}</div><div id="clock"></div><div id="review"></div>${puzzle != null ? btn("切换关卡", "levels()", "mini") : `<div class="row"><span>对手难度</span><select aria-label="对手难度" onchange="sound('难度');setStrength(+this.value);C.strength=difficulty;renderInfo()">${strengths.map((n,i)=>`<option value="${i+1}" ${C.strength===i+1?"selected":""}>${n}</option>`).join("")}</select></div><div>${btn("残局闯关", "levels()", "link")}${btn("限时对战", "timing()", "link")}</div>`}
 <div id="status"></div><div id="losses"></div><h3>棋谱<small id="turns"></small></h3><div id="record"></div>
 <div class="controls">${btn("↶ 悔棋", "undo()", "mini")}</div><small>点按或拖子 · 3D 模式可拖空处旋转、双指或滚轮缩放</small></aside></div>`;
  $(".gamebar button:last-child").onclick = () => chess(puzzle);
  if (limit && puzzle == null) {
    C.ms = [limit * 1000, limit * 1000];
    C.stamp = performance.now();
    clockId = setInterval(tick, 80);
    tick();
  }
  connectBoard();
  renderInfo();
}
function zoom(d) {
  $(".stage").adjust(d);
}
function resetView() {
  $(".stage").reset();
}
function renderInfo() {
  let { b, s, hist, sel, end } = C,
    last = hist[(C.step ?? hist.length) - 1],
    spots = sel < 0 ? [] : moves(b, s, sel).map((a) => a[1]),
    danger = check(b, s);
  C.spots = spots;
  $(".rival span").textContent = s === -1 && !end ? "思考中" : "黑方 · " + strengths[C.strength-1];
  $(".rival").classList.toggle("thinking", s === -1 && !end);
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
    if (C.sel >= 0) effect("选中", j);
    else sound("放回");
    renderInfo();
  } else if (sel >= 0 && moves(b, s, sel).some((a) => a[1] === j)) play(sel, j);
  else {
    if (sel >= 0) effect("非法", j,0,sel);
    C.sel = -1;
    renderInfo();
  }
}
function play(i, j, dragged = false) {
  tick();
  if (C.end || C.busy) return;
  let c = C,
    { b, s, hist } = c,
    p = b[i],
    n = (x) => (s === 1 ? han[x - 1] : x),
    file = (k) => n(s === 1 ? 9 - X(k) : X(k) + 1),
    dy = Y(i) - Y(j);
  c.back=null;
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
  const defending = check(b, s),
    dest = b[j] !== ".";
  c.flight = { i, j, time: performance.now(), dragged, dest, cannon:dest&&p.toLowerCase()==="c" };
  c.spots = [];
  sound("走子",j,c.flight.cannon?"炮":"");
  timer = setTimeout(() => {
    c.sel = -1;
    c.b = moved(b, i, j);
    c.s = -s;
    c.busy = false;
    c.stamp = performance.now();
    c.flight = null;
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
    renderInfo();
    effect(dest ? "吃子" : "落地", j, 0, b[j]);
    let lead = dest ? 730 : 0;
    if (defending && !c.end) {
      const king = c.b.indexOf(s === 1 ? "K" : "k");
      effect("应将", king, lead);
      lead += 630;
    }
    if (c.end) return settle();
    if (check(c.b, c.s)) effect("将军", null, lead);
    if (c.s === -1)
      timer = setTimeout(
        () => replyMove(c),
        check(c.b, c.s) ? lead + 1050 : Math.max(450, lead - 200),
      );
  }, 330);
}
function undo() {
  let c = C;
  if (c.ms || c.end || !c.hist.length)
    return (sound("非法"), tip("当前无法悔棋"));
  c.worker?.terminate();
  clearTimeout(timer);
  c.flight = null;
  clearEffects();
  effect("悔棋");
  const turns = c.hist.splice(c.hist.length % 2 ? -1 : -2);
  const r = turns[0];
  Object.assign(c, { b: r.b, sel: -1, s: 1, busy: false });
  renderInfo();
  c.back = { turns: turns.reverse(), time: performance.now() };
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
  c.worker?.terminate();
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
  renderInfo();
  if (c.puzzle == null)
    $(".seal").textContent = rooms[c.r] + " · ×" + multi[c.r] + "　" + level(1);
  $("#review").innerHTML = btn("棋谱复盘", "review(0)", "mini");
  pop(
    c.end,
    `<div class="scorecard ${ok ? "won" : c.end==="和棋"?"draw":"lost"}"><small>${c.puzzle != null ? puzzles[c.puzzle][0] : rooms[c.r] + "　×" + multi[c.r]}　·　共 ${c.hist.length} 手</small><strong id="total">0</strong><span>本局积分　/　${c.puzzle != null ? "残局挑战" : "段位分 " + (d > 0 ? "+" : "") + d}</span></div>` +
      btn("棋谱复盘", "review(0)", "primary") +
      btn("再来一局", "chess(C.puzzle)") +
      btn(
        c.puzzle != null ? "选关" : "返回大厅",
        c.puzzle != null ? "levels()" : "home()",
      ),
  );
  $(".scorecard").insertAdjacentHTML(
    "afterbegin",
    '<div class="trophy"></div>',
  );
  const sheet = modal.querySelector("#total");
  const reason = ["将死", "困毙", "超时"].find((w) => c.end.includes(w));
  let delay = c.hist.at(-1)?.text.endsWith("×") ? 640 : 0;
  if (reason && reason !== "超时") {
    effect(reason, null, delay, c.end.slice(0, 3));
    delay += lives[reason] - 130;
  }
  if (ok && c.puzzle != null) {
    effect("残局通关", null, delay);
    delay += 960;
  }
  award(ok, delay);
  modal.style.setProperty("--lag","0ms");
  if(delay){
    sheet.classList.add("pending");
    later(()=>sheet.classList.remove("pending"),delay);
  }
  later(() => {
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
  renderInfo();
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
