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
  return `<span class="tile ${i != null && M.sel === i ? "selected" : ""}" title="${tn(t)}" ${i == null ? "" : `data-index="${i}"`}><i class="depth"></i><svg viewBox="0 0 72 96">${face}</svg></span>`;
}
let M,
  chiMode = false;
function runs(hand, t) {
  if (t >= 27) return [];
  return [t - 2, t - 1, t].filter(
    (n) =>
      n >= 0 &&
      Math.floor(n / 9) === Math.floor(t / 9) &&
      Math.floor((n + 2) / 9) === Math.floor(t / 9) &&
      [n, n + 1, n + 2].every((x) => x === t || hand.includes(x)),
  );
}
const seats = ["东 · 我", "南 · 清风", "西 · 明月", "北 · 竹影"],
  sortHand = (a) => a.sort((x, y) => x - y),
  tiles = (a) => a.map((t) => tile(t)).join("");
let autoSort = localStorage.getItem("mj.sort") !== "off";
function handOrder(t) {
  return t < 9 || t >= 27 ? t : t < 18 ? t + 9 : t - 9;
}
function arrange() {
  const hand = M.h[0];
  const order = hand.map((t,i) => ({t, id:M.ids[i]}));
  const selected = M.ids[M.sel];
  order.sort((a,b) => (autoSort && handOrder(a.t)-handOrder(b.t)) || a.id-b.id);
  M.ids = order.map(v=>v.id);
  M.h[0] = order.map(v=>v.t);
  M.sel = M.ids.indexOf(selected);
  M.drawIndex = M.ids.indexOf(M.serial);
}
function removeAt(i,k) {
  if (!i) M.ids.splice(k,1);
  return M.h[i].splice(k,1)[0];
}
function mah() {
  if (!allowed(room[0])) return;
  enter("m");
  let w = wall();
  M = {
    chi: chiMode,
    r: room[0],
    w,
    h: seq(4).map(i => i ? sortHand(w.splice(0,13)) : w.splice(0,13)),
    ids: seq(13), serial: 12,
    open: seq(4).map(() => []),
    river: seq(4).map(() => []),
    sel: -1,
    turn: 0,
  };
  arrange();
  M.mode = "deal";
  startTable();
}
function mrules() {
  pop(
    "麻将规则",
    "<p>四人使用 136 张牌，无花牌。东家先摸，依东南西北轮流摸打。点牌抬起，再点一次或按出牌。可碰、明杠、暗杠，碰后可补杠。经典场不吃；可吃场仅可吃上家数牌组成顺子，胡、杠、碰优先。杠后从墙尾补牌。</p><p>四组顺子或刻子（杠算一组）加一对将为 1 番，门清七对为 4 番，四张相同可作两对。自摸、每杠各加 1 番。胡牌优先，多人可胡时按顺序取首家。牌墙摸尽无人胡则流局。</p><p>胡牌每番奖励 20 积分乘场次倍率，每胜三局晋级，其余不扣分。听牌提示按牌型计算，不扣除桌上已见牌。</p>",
  );
}
function outs(a) {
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
    listen = outs(hand.filter((_, i) => i !== sel)),
    cmd = "";
  if (my) {
    if (win(hand)) cmd += btn("自摸胡", "endM(0,true)", "primary");
    if (w.length)
      for (let t of new Set(hand))
        if (count(hand, t) === 4)
          cmd += btn("暗杠 " + tn(t), "kong(0," + t + ")", "mini");
    if (w.length)
      for (const group of open[0]) {
        const t = group[0];
        if (group.length === 3 && group[1] === t && hand.includes(t))
          cmd += btn("补杠 " + tn(t), "extendKong(" + t + ")", "mini");
      }
    cmd += btn("出牌", "pick(M.sel)", "primary");
  }
  if (mode === "ask")
    cmd =
      M.options
        .map((t) =>
          btn(
            t.startsWith("吃")
              ? "吃 " + tn(+t.slice(1)) + "–" + tn(+t.slice(1) + 2)
              : t,
            `respond('${t}')`,
            "primary",
          ),
        )
        .join("") + btn("过", "passM()", "mini");
  renderTable(cmd, listen);
  clearTimeout(autoId);
  if (M.auto && (my || mode === "ask"))
    autoId = setTimeout(() => {
      if (my) {
        if (win(hand)) endM(0, true);
        else drop(0, recommend());
      } else if (M.options.includes("胡")) respond("胡");
      else passM();
    }, 780);
}
function draw(i, back = false) {
  let m = M,
    a = m.h[i];
  if (!m.w.length) return endM(-1);
  a.push(back ? m.w.shift() : m.w.pop());
  m.newTile = a.at(-1);
  if (!i) {
    m.ids.push(++m.serial);
    arrange();
  }
  m.drawn = i === 0;
  m.turn = i;
  m.mode = i ? "bot" : "play";
  m.info = seats[i] + " 摸牌";
  m.fetch = i;
  showM();
  if (i)
    timer = setTimeout(() => {
      if (win(a)) return endM(i, true);
      let t = a.find((t) => count(a, t) === 4);
      if (t != null && m.w.length) return kong(i, t);
      drop(i, discard(a));
    }, 620);
}
function extendKong(t) {
  const group = M.open[0].find(
      (a) => a.length === 3 && a.every((v) => v === t),
    ),
    k = M.h[0].indexOf(t);
  if (M.mode !== "play" || !M.w.length || !group || k < 0) return;
  group.push(removeAt(0,k));
  M.sel = -1;
  M.take = 0;
  M.move = ["补杠", t];
  draw(0, true);
}
function kong(i, t) {
  M.move = ["暗杠", t];
  M.sel = -1;
  M.take = i;
  let a = M.h[i];
  if (!i) M.ids = M.ids.filter((_,k) => a[k] !== t);
  M.h[i] = a.filter((v) => v !== t);
  const set = Array(4).fill(t);
  set.closed = true;
  M.open[i].push(set);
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
function drop(i, k, origin) {
  let m = M,
    a = m.h[i],
    t = removeAt(i,k);
  m.origin = origin || { k };
  if (i) sortHand(a);
  m.river[i].push(t);
  m.last = [i, t];
  m.sel = -1;
  m.latest = m.fresh = true;
  m.drawn = false;
  m.mode = "pending";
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
  if (m.chi) {
    const j = (i + 1) % 4;
    for (const n of runs(m.h[j], t)) m.queue.push([j, "吃" + n]);
  }
  showM();
  timer = setTimeout(passM, 360);
}
function passM() {
  let m = M;
  if (!m.queue.length) return draw((m.last[0] + 1) % 4);
  let [j, a] = m.queue.shift();
  if (j) return respond(a, j);
  m.options = [a];
  while (m.queue.length && !m.queue[0][0]) m.options.push(m.queue.shift()[1]);
  m.mode = "ask";
  showM();
}
function respond(action, j = 0) {
  let m = M,
    [i, t] = m.last,
    a = m.h[j];
  const run = action.startsWith("吃") ? Number(action.slice(1)) : null;
  if (run !== null) {
    if (!m.chi || j !== (i + 1) % 4 || !runs(a, t).includes(run)) return;
    action = "吃";
  }
  m.latest = false;
  m.river[i].pop();
  if (action === "胡") {
    a.push(t);
    return endM(j, false);
  }
  m.move = [action === "杠" ? "明杠" : action, t];
  m.take = j;
  let n = action === "杠" ? 4 : 3;
  const group = run === null ? Array(n).fill(t) : [run, run + 1, run + 2];
  const needed = group.slice();
  needed.splice(needed.indexOf(t), 1);
  for (const v of needed) removeAt(j,a.indexOf(v));
  m.open[j].push(group);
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
  m.sel = -1;
  m.info = "本局结束";
  let base = j < 0 ? 0 : win(m.h[j]),
    g = j < 0 ? 0 : m.open[j].filter((a) => a.length === 4).length,
    f = base + g + (self ? 1 : 0),
    v = j === 0 ? 20 * f * multi[m.r] : 0;
  const before = level(0).split(" ")[0];
  const completed = finish("m", v, v ? "麻将胡牌" : "麻将完局");
  showM();
  let rows = [
    [base === 4 ? "七对" : "平胡", base],
    ["自摸", self ? 1 : 0],
    ["杠牌", g],
  ].filter((a) => a[1]);
  pop(
    j < 0
      ? "流局"
      : seats[j] +
          (self ? " · 自摸" : " · 胡牌 · " + seats[m.last[0]] + " 点炮"),
    `<div class="settle ${j === 0 ? "victor" : "quiet"}"><small>${rooms[m.r]}　/　场次倍率 ×${multi[m.r]}</small>
 ${j < 0 ? '<div class="sample">' + tiles([27, 28, 29, 30]) + "</div>牌墙已空" : '<div class="result">' + tiles(m.h[j].concat(m.open[j].flat())) + "</div>" + rows.map(([n, x], i) => `<div class="row fan" style="animation-delay:${2.15 + i * 0.28}s">${n}<b>+${x} 番</b></div>`).join("")}
 <div class="row"><span>本局积分<small>共 ${f} 番 · 每番 ${20 * multi[m.r]} 分</small></span><strong id="total">+0</strong></div></div>` +
      btn("再来一局", "mah()", "primary") +
      btn("返回大厅", "home()"),
  );
  const promoted = before !== level(0).split(" ")[0];
  victory(
    j,
    self,
    j < 0
      ? ""
      : seats[j] + (self ? " · 自摸" : " · " + seats[m.last[0]] + " 点炮"),
    () => {
      roll(v, 60);
      let delay = j < 0 ? 800 : 830;
      if (promoted) {
        effect("晋级", null, delay);
        delay += 1500;
      }
      if (completed) effect("任务完成", null, delay);
    },
  );
}
function recommend() {
  let h = M.h[0],
    best = -1,
    max = 0;
  h.forEach((t, i) => {
    let s = outs(h.filter((_, k) => k !== i));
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
