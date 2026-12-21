const han = "一二三四五六七八九",
  hon = "东南西北中發白",
  tn = (t) =>
    t >= 27 ? hon[t - 27] : han[t % 9] + "万筒条"[Math.floor(t / 9)];
function tile(t, i) {
  let n = (t % 9) + 1,
    red = "#af2820",
    green = "#09654e",
    blue = "#173856",
    letter = (v, y, c, size) =>
      `<text x="36" y="${y}" font-family="var(--calligraphy)" font-size="${size}" fill="${c}" text-anchor="middle">${v}</text>`,
    face = "";
  if (t >= 27)
    face =
      t === 33
        ? '<rect x="12" y="17" width="48" height="62" rx="4" fill="none" stroke="#245583" stroke-width="6"/>'
        : letter(tn(t), 71, t === 31 ? red : t === 32 ? green : blue, 63);
  else if (t < 9)
    face = letter(han[t], 41, blue, 44) + letter("萬", 85, red, 46);
  else {
    let positions = [
      [4],
      [0, 8],
      [0, 4, 8],
      [0, 2, 6, 8],
      [0, 2, 4, 6, 8],
      [0, 2, 3, 5, 6, 8],
      [0, 1, 2, 4, 6, 7, 8],
      [0, 1, 2, 3, 5, 6, 7, 8],
      seq(9),
    ][n - 1];
    positions.forEach((p, k) => {
      let x = 36 + ((p % 3) - 1) * (n <= 6 ? 15 : 21),
        y = 48 + (Math.floor(p / 3) - 1) * (n <= 5 ? 21 : 28),
        c = [green, blue, red][
          (n === 1 ? 0 : n <= 5 ? k : Math.floor(p / 3)) % 3
        ];
      face += `<g transform="translate(${x} ${y}) scale(${n === 1 ? 2.7 : n <= 4 ? 1.37 : 1})" fill="${c}">${t < 18 ? '<circle r="10"/><circle r="6" fill="none" stroke="#f8e9ba" stroke-width="1.6"/><circle r="2" fill="#fceac9"/>' : '<path d="M-6 -11H6V-7H4V-2H6V2H4V7H6V11H-6V7H-4V2H-6V-2H-4V-7H-6Z"/><path stroke="white" d="M-2 -9V9"/>'}</g>`;
    });
  }
  return `<span class="tile ${i != null && M.sel === i ? "selected" : ""}" title="${tn(t)}" ${i == null ? "" : `onclick="pick(${i})"`}><svg viewBox="0 0 72 96">${face}</svg></span>`;
}
let M;
const seats = ["东 · 我", "南 · 清风", "西 · 明月", "北 · 竹影"],
  sortHand = (a) => a.sort((x, y) => x - y),
  tiles = (a) => a.map((t) => tile(t)).join("");
function mah() {
  if (!allowed(room[0])) return;
  enter("m");
  let w = wall();
  M = {
    r: room[0],
    w,
    h: seq(4).map(() => sortHand(w.splice(0, 13))),
    open: seq(4).map(() => []),
    river: seq(4).map(() => []),
    sel: -1,
    turn: 0,
  };
  app.innerHTML =
    gameBar("中国麻将", "mrules", "mah") + '<main class="felt"></main>';
  draw(0);
}
function mrules() {
  pop(
    "麻将规则",
    "<p>四人使用 136 张牌，无花牌。东家先摸，依东南西北轮流摸打。点牌抬起，再点一次或按出牌。可碰、明杠、暗杠，不吃、不补杠。杠后从墙尾补牌。</p><p>四组顺子或刻子（杠算一组）加一对将为 1 番，门清七对为 4 番，四张相同可作两对。自摸、每杠各加 1 番。胡牌优先，多人可胡时按顺序取首家。牌墙摸尽无人胡则流局。</p><p>胡牌每番奖励 20 积分乘场次倍率，每胜三局晋级，其余不扣分。听牌提示按牌型计算，不扣除桌上已见牌。</p>",
  );
}
function waits(a) {
  if (a.length % 3 !== 1) return "";
  return seq(34)
    .filter(
      (t) => count(a, t) + count(M.open[0].flat(), t) < 4 && win([...a, t]),
    )
    .map(tn)
    .join(" ");
}
function showM() {
  let { h, open, turn, sel, river, w, mode } = M,
    hand = h[0],
    my = mode === "play",
    listen = waits(hand.filter((_, i) => i !== sel)),
    cmd = "";
  if (my) {
    if (win(hand)) cmd += btn("自摸胡", "endM(0,true)", "primary");
    if (w.length)
      for (let t of new Set(hand))
        if (count(hand, t) === 4)
          cmd += btn("暗杠 " + tn(t), "kong(0," + t + ")", "mini");
    cmd += btn("出牌", "pick(M.sel)", "primary");
  }
  if (mode === "ask")
    cmd =
      M.options.map((t) => btn(t, `respond('${t}')`, "primary")).join("") +
      btn("过", "passM()", "mini");
  let group = (i) =>
    open[i].map((a) => "<span>" + tiles(a) + "</span>").join("");
  $(".felt").innerHTML =
    seq(4)
      .map(
        (i) =>
          `<div class="seat s${i} ${i === turn ? "current" : ""}"><div>${seats[i]}　${h[i].length} 张</div><div class="backs">${i ? "<i></i>".repeat(h[i].length) : ""}</div><div class="groups">${group(i)}</div></div><div class="river r${i}">${tiles(river[i])}</div>`,
      )
      .join("") +
    `
 <div class="hub"><small>余牌</small><big>${w.length}</big><small>${mode === "end" ? "已结束" : mode === "ask" ? "可响应" : turn ? "思考中" : "请出牌"}</small>${M.last ? "<div>" + seats[M.last[0]].split(" ")[0] + " " + tn(M.last[1]) + "</div>" : ""}</div>
 <div class="dock"><div class="commands"><span>${listen ? "听 " + listen : my ? (sel < 0 ? "点选手牌，再点出牌" : "已选 " + tn(hand[sel])) : mode === "ask" ? "打出 " + tn(M.last[1]) : M.info || ""}</span>${cmd}</div><div class="hand ${M.drawn ? "drawn" : ""}">${hand.map((t, i) => tile(t, i)).join("")}</div></div>`;
  $(".felt").insertAdjacentHTML(
    "beforeend",
    `<div class="tools"><small>${rooms[M.r]} ×${multi[M.r]}</small>${btn("☺ 常用语", "talk()")}${btn("提示", "hint()")}${btn(M.auto ? "取消托管" : "托管", "M.auto=!M.auto;showM()", M.auto ? "chosen" : "")}</div>`,
  );
  clearTimeout(autoId);
  if (M.auto && (my || mode === "ask"))
    autoId = setTimeout(() => {
      if (my) {
        if (win(hand)) endM(0, true);
        else drop(0, recommend());
      } else if (M.options.includes("胡")) respond("胡");
      else passM();
    }, 780);
  if (M.fresh) {
    let target = $(".r" + M.last[0] + " .tile:last-child");
    if (target && M.origin) {
      let rect = target.getBoundingClientRect(),
        o = M.origin;
      target.style.setProperty(
        "--dx",
        o.x + o.width / 2 - rect.x - rect.width / 2 + "px",
      );
      target.style.setProperty(
        "--dy",
        o.y + o.height / 2 - rect.y - rect.height / 2 + "px",
      );
      target.classList.add("fly");
    }
    tone(445, 0.19);
    M.fresh = false;
  }
}
function draw(i, back = false) {
  let m = M,
    a = m.h[i];
  if (!m.w.length) return endM(-1);
  a.push(back ? m.w.shift() : m.w.pop());
  m.drawn = i === 0;
  m.turn = i;
  m.mode = i ? "bot" : "play";
  m.info = seats[i] + " 摸牌";
  showM();
  if (i)
    timer = setTimeout(() => {
      if (win(a)) return endM(i, true);
      let t = a.find((t) => count(a, t) === 4);
      if (t != null && m.w.length) return kong(i, t);
      drop(i, discard(a));
    }, 620);
}
function kong(i, t) {
  flash("杠");
  let a = M.h[i];
  M.h[i] = a.filter((v) => v !== t);
  M.open[i].push(Array(4).fill(t));
  draw(i, true);
}
function pick(i) {
  if (M.mode !== "play") return;
  if (i < 0) return tip("请先选牌");
  if (M.sel === i) drop(0, i);
  else {
    M.sel = i;
    showM();
  }
}
function drop(i, k) {
  let m = M,
    a = m.h[i],
    t = a.splice(k, 1)[0];
  let source = i ? $(".s" + i) : document.querySelectorAll(".hand .tile")[k];
  m.origin = source?.getBoundingClientRect();
  sortHand(a);
  m.river[i].push(t);
  m.last = [i, t];
  m.sel = -1;
  m.fresh = true;
  m.drawn = false;
  m.mode = "wait";
  m.info = seats[i] + " 打出 " + tn(t);
  m.queue = [];
  for (let action of ["胡", "杠", "碰"])
    for (let d = 1; d < 4; d++) {
      let j = (i + d) % 4,
        h = m.h[j];
      if (
        action === "胡"
          ? win([...h, t])
          : action === "杠"
            ? count(h, t) === 3 && m.w.length
            : count(h, t) >= 2
      )
        m.queue.push([j, action]);
    }
  showM();
  timer = setTimeout(passM, 360);
}
function passM() {
  let m = M;
  if (!m.queue.length) return draw((m.last[0] + 1) % 4);
  let [j, a] = m.queue.shift();
  if (j) return respond(a, j);
  m.options = [a, ...m.queue.filter((e) => !e[0]).map((e) => e[1])];
  m.queue = m.queue.filter((e) => e[0]);
  m.mode = "ask";
  showM();
}
function respond(action, j = 0) {
  let m = M,
    [i, t] = m.last,
    a = m.h[j];
  m.river[i].pop();
  if (action === "胡") {
    a.push(t);
    return endM(j, false);
  }
  flash(action);
  let n = action === "碰" ? 3 : 4;
  for (let k = 1; k < n; k++) a.splice(a.indexOf(t), 1);
  m.open[j].push(Array(n).fill(t));
  m.turn = j;
  m.info = seats[j] + " " + action + " " + tn(t);
  if (n === 4) return draw(j, true);
  m.mode = j ? "bot" : "play";
  showM();
  if (j) timer = setTimeout(() => drop(j, discard(a)), 700);
}
function endM(j, self) {
  let m = M;
  if (m.mode === "end") return;
  m.mode = "end";
  m.info = "本局结束";
  let base = j < 0 ? 0 : win(m.h[j]),
    g = j < 0 ? 0 : m.open[j].filter((a) => a.length === 4).length,
    f = base + g + (self ? 1 : 0),
    v = j === 0 ? 20 * f * multi[m.r] : 0;
  finish("m", v, v ? "麻将胡牌" : "麻将完局");
  showM();
  let rows = [
    [base === 4 ? "七对" : "平胡", base],
    ["自摸", self ? 1 : 0],
    ["杠牌", g],
  ].filter((a) => a[1]);
  pop(
    j < 0 ? "流局" : seats[j] + (self ? " · 自摸" : " · 胡牌"),
    `<div class="settle"><small>${rooms[m.r]}　/　场次倍率 ×${multi[m.r]}</small>
 ${j < 0 ? "牌墙已空" : '<div class="result">' + tiles(m.h[j].concat(m.open[j].flat())) + "</div>" + rows.map(([n, x], i) => `<div class="row fan" style="animation-delay:${0.35 + i * 0.24}s">${n}<b>+${x} 番</b></div>`).join("")}
 <div class="row"><span>本局积分<small>共 ${f} 番 · 每番 ${20 * multi[m.r]} 分</small></span><strong id="total">+0</strong></div></div>` +
      btn("再来一局", "mah()", "primary") +
      btn("返回大厅", "home()"),
  );
  roll(v);
  if (v) celebrate("胡");
}
function recommend() {
  let h = M.h[0],
    best = -1,
    max = 0;
  h.forEach((t, i) => {
    let s = waits(h.filter((_, k) => k !== i));
    if (s && s.split(" ").length > max) {
      best = i;
      max = s.split(" ").length;
    }
  });
  return best < 0 ? discard(h) : best;
}
function hint() {
  if (M.mode !== "play") return tip("轮到自己出牌时可提示");
  if (win(M.h[0])) return tip("可以自摸胡牌");
  M.sel = recommend();
  showM();
  tip("建议打出 " + tn(M.h[0][M.sel]));
}
function talk() {
  let box = $(".talk");
  if (box) return box.remove();
  app.insertAdjacentHTML(
    "beforeend",
    '<div class="talk">' +
      ["👏 好牌", "🍵 请喝茶", "承让了", "快点呀"]
        .map((t, i) => btn(t, "say(" + i + ",this.textContent)"))
        .join("") +
      "</div>",
  );
}
function say(i, t) {
  $(".talk").remove();
  let m = M;
  tip("我　" + t);
  setTimeout(() => {
    if (page === "m" && M === m)
      tip(
        "竹影　" +
          ["多谢夸奖！", "好茶，回敬一杯", "再切磋一局！", "马上就好"][i],
      );
  }, 1100);
}
