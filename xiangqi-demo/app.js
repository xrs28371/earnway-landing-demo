const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("dialog"),
  btn = (t, f, c = "") => `<button class="${c}" onclick="${f}">${t}</button>`,
  num = (n) => n.toLocaleString("en-US");
let timer,
  tipTimer,
  page = "",
  nameKey = localStorage.xiangqiName || "云游客",
  user;
function today() {
  return new Date().toLocaleDateString();
}
function loadUser() {
  user = JSON.parse(localStorage.getItem("xiangqi:" + nameKey) || "null") || {
    points: 1200,
    c: 0,
    log: [["入社赠礼", 1200, new Date().toLocaleString()]],
  };
  daily();
  save();
}
function save() {
  localStorage.setItem("xiangqi:" + nameKey, JSON.stringify(user));
}
function daily() {
  user.rating ??= 0;
  user.cleared ??= [];
  user.xp ??= 0;
  user.aidCount ??= 0;
  let monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  if (user.week !== monday.toDateString())
    Object.assign(user, {
      week: monday.toDateString(),
      weekly: [0, 0],
      paid: [],
    });
  if (user.date !== today())
    Object.assign(user, { date: today(), aidCount: 0, done: [], taken: [] });
}
loadUser();
function tip(t) {
  $("#toast").textContent = t;
  $("#toast").className = "on";
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => ($("#toast").className = ""), 2200);
}
function pop(t, html) {
  modal.scrollTop = 0;
  modal.innerHTML = btn("×", "modal.close()", "close") + `<h2>${t}</h2>` + html;
  modal.showModal();
}
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    modal.close();
};
const coin = '<i class="coin">◆</i>',
  avatar = (n = nameKey) => '<i class="avatar">' + Array.from(n)[0] + "</i>";
function head() {
  $("header").innerHTML =
    `<div class="bar"><button class="brand" onclick="home()"><svg width="38" height="38" viewBox="0 0 40 40" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="20" cy="20" r="18"/><path d="M10 10H30V30H10ZM10 10L30 30M10 30L30 10M20 5V35M5 20H35"/></svg>楚汉棋院</button>${btn("游戏大厅", "home()", page ? "" : "active")}${btn("会员中心", "member()")}<span class="grow"></span>${btn(localStorage.xiangqiQuiet === "1" ? "静音" : "♫ 音效", "mute()", "sound")}${btn(coin + num(user.points), "ledger()", "gold")}${btn(avatar() + nameKey, "member()", "profile")}</div>`;
}
function enter(p) {
  clearEffects();
  clearTimeout(tipTimer);
  $("#toast").className = "";
  clearTimeout(timer);
  clearInterval(clockId);
  clearTimeout(autoId);
  modal.close();
  page = p;
  daily();
  head();
  window.scrollTo(0, 0);
}
function login() {
  pop(
    "会员登录",
    `<form onsubmit="event.preventDefault();switchUser(this.nick.value.trim())"><p>输入昵称即可登录，新昵称将创建本地会员。切换会员会结束当前对局。</p><input name="nick" placeholder="昵称（1–10 个字）" maxlength="10" required><button class="primary">登录 / 注册</button></form>`,
  );
}
function switchUser(n) {
  if (
    /\u0061\u0069|\u0061\u0067\u0065\u006e\u0074|\u006d\u0075\u0073\u0065|\u0063\u006f\u0064\u0065\u0078|\u81ea\u52a8\u5316/i.test(
      n,
    ) ||
    !/^[\p{L}\p{N}_-]{1,10}$/u.test(n)
  )
    return ($("form p").textContent = "昵称不可用，请更换昵称。");
  localStorage.xiangqiName = nameKey = n;
  room = [0, 0];
  limit = 0;
  loadUser();
  home();
  tip("欢迎入座，" + n);
}
function earn(t, v) {
  user.points += v;
  user.log.unshift([t, v, new Date().toLocaleString()]);
  save();
  head();
}
function finish(k, v, t, won = v > 0) {
  daily();
  const completed =
    !user.done[1] ||
    (won && !user.done[2]) ||
    user.weekly[0] === 4 ||
    (won && user.weekly[1] === 1);
  user[k]++;
  user.weekly[0]++;
  if (won) {
    user.weekly[1]++;
  }
  user.done[1] = true;
  if (won) user.done[2] = true;
  earn(t, v);
  return completed;
}
function ledger() {
  pop(
    "积分流水",
    `<h3>当前余额　${coin}${num(user.points)}</h3>` +
      user.log
        .map(
          ([t, v, d]) =>
            `<div class="row"><span>${t}<small>${d}</small></span><b>${v >= 0 ? "+" : ""}${v}</b></div>`,
        )
        .join(""),
  );
}
const tasks = ["每日签到", "完成一局象棋", "赢得一局象棋"],
  reward = [10, 30, 50];
function claim(i) {
  daily();
  if (i < 0) {
    if (user.done[0]) return;
    user.done[0] = true;
    earn("签到奖励", 20);
  } else {
    if (user.taken[i] || !user.done[i]) return;
    user.taken[i] = true;
    user.xp += 20;
    earn(tasks[i] + "任务", reward[i]);
  }
  let title = modal.querySelector("h2")?.textContent,
    open = modal.open;
  if (!page) home();
  if (open)
    (title === "楚汉赏金令"
      ? missions
      : title === "每日福利"
        ? welfare
        : member)();
  effect(i < 0 ? "签到" : "任务完成");
  tip("积分 +" + (reward[i] || 20));
}
function taskList(full = false) {
  return tasks
    .map(
      (t, i) =>
        `<div class="row"><span>${t}　<b>+${reward[i]}</b>${full ? bar(+!!user.done[i], 1) : ""}</span>${user.taken[i] ? "<small>已领取</small>" : user.done[i] ? btn("领取", "claim(" + i + ")", "mini") : i ? btn("去对局 ›", "chess()", "link") : btn("去签到 ›", "claim(-1)", "link")}</div>`,
    )
    .join("");
}
function ranks() {
  return [
    ["松风客", 2860],
    ["江南听雨", 2150],
    ["青山", 1580],
    ["一叶知秋", 1190],
    ["长安", 960],
    [nameKey, user.points, true],
  ].sort((a, b) => b[1] - a[1]);
}
function rankList(short = false) {
  return ranks()
    .slice(0, short ? 3 : 6)
    .map(
      ([n, v, me], i) =>
        `<div class="row standing ${me ? "gold" : ""}"><span><em>${i + 1}</em>${n}${me ? "（我）" : ""}</span><b>${num(v)}</b></div>`,
    )
    .join("");
}
function ranking() {
  pop("积分排行榜", rankList() + "<p>本地模拟榜 · 本地会员与演示棋友同榜</p>");
}
function sign() {
  return user.done[0]
    ? "<small>今日已签到</small>"
    : btn("签到 +20", "claim(-1)", "mini");
}
function progression() {
  const score = user.rating, step = 100;
  const grade = Math.min(4,Math.floor(Math.max(0,score)/step));
  const goal = (grade+1)*step;
  const next = grade===4 ? "已达最高段位" : "距下一段还差 "+ (goal-score) +" 段位分";
  return `<section class="progression"><strong>${level(1)}</strong>${bar(grade===4?step:Math.max(0,score-grade*step),step)}<small>${next}</small></section>`;
}
function member() {
  daily();
  pop(
    "会员中心",
    `<div class="row">${avatar()}${nameKey} ${coin}${num(user.points)}${sign()}</div><p>象棋完局 ${user.c}　本地模拟榜 第 ${ranks().findIndex((r) => r[2]) + 1} 名</p>${progression()}<h3>每日任务${btn("赏金令 ›", "missions()")}</h3>${taskList()}<div class="row">${btn("积分流水", "ledger()")}${btn("排行榜", "ranking()")}${btn("登录 / 注册", "login()")}</div>`,
  );
}
function hills() {
  return '<div class="hills"></div>';
}
app.addEventListener("pointermove", (e) => {
  if (page || e.buttons || quietView.matches || e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - 0.5,
    y = e.clientY / innerHeight - 0.5;
  $(".hills").style.translate = -x * 24 + "px " + -y * 10 + "px";
  for (let card of document.querySelectorAll(".game")) {
    let rect = card.getBoundingClientRect();
    card.style.transform = card.matches(":hover")
      ? "perspective(950px) rotateY(" +
        ((e.clientX - rect.x) / rect.width - 0.5) * 10 +
        "deg) rotateX(" +
        (0.5 - (e.clientY - rect.y) / rect.height) * 9 +
        "deg)"
      : "";
    card.querySelector(".art").style.translate = card.matches(":hover")
      ? ((e.clientX - rect.x) / rect.width - 0.5) * 20 +
        "px " +
        ((e.clientY - rect.y) / rect.height - 0.5) * 16 +
        "px"
      : "0px";
  }
});
function home() {
  enter("");
  room = room.map((r) => (fees[r] > user.points ? 0 : r));
  app.innerHTML = `<main class="lobby">
 <section class="games">${cards()}</section>
 <nav>${btn("福　每日福利", "welfare()")}${btn("令　赏金令 · Lv." + (1 + Math.floor(user.xp / 100)), "missions()")}${btn("局　残局闯关", "levels()")}${btn("时　" + (limit ? limit + " 秒赛" : "限时对战"), "timing()")}</nav>
 <section class="panels"><article><h3>会员名片${btn("登录 / 注册 ›", "login()")}</h3><div class="row identity">${avatar()}<div class="grow">${nameKey}<small>本地模拟榜 · 第 ${ranks().findIndex((r) => r[2]) + 1} 名</small></div>${sign()}</div><div class="row"><span>${coin}<big>${num(user.points)}</big></span>${btn("积分流水 ›", "ledger()")}</div></article><article><h3>每日任务<small>${user.done.filter(Boolean).length} / 3</small></h3>${taskList()}</article><article><h3>本地模拟榜${btn("查看全部 ›", "ranking()")}</h3>${rankList(true)}</article></section></main>`;
  exhibit3D($(".art"));
}
app.addEventListener("pointerleave", () => {
  for (let card of app.querySelectorAll(".game")) {
    card.style.transform = "";
    card.querySelector(".art").style.translate = "0px";
  }
});
function gameBar(t, rule, restart) {
  return `<div class="gamebar">${btn("‹ 返回大厅", "home()")}<h2>${t}</h2><span class="grow"></span>${btn("规则", rule + "()")}${btn("重开", restart + "()", "mini")}</div>`;
}
