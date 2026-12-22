const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("dialog"),
  btn = (t, f, c = "") => `<button class="${c}" onclick="${f}">${t}</button>`,
  num = (n) => n.toLocaleString("en-US");
let timer,
  tipTimer,
  page = "",
  nameKey = localStorage.mahjongName || "云游客",
  user;
function today() {
  return new Date().toLocaleDateString();
}
function loadUser() {
  user = JSON.parse(localStorage.getItem("mahjong:" + nameKey) || "null") || {
    points: 1200,
    m: 0,
    log: [["入社赠礼", 1200, new Date().toLocaleString()]],
  };
  newDay();
  save();
}
function save() {
  localStorage.setItem("mahjong:" + nameKey, JSON.stringify(user));
}
function newDay() {
  user.wins ??= 0;
  user.xp ??= 0;
  user.a\u0069dCount ??= 0;
  let monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  if (user.week !== monday.toDateString())
    Object.assign(user, {
      week: monday.toDateString(),
      weekly: [0, 0],
      pa\u0069d: [],
    });
  if (user.date !== today())
    Object.assign(user, { date: today(), a\u0069dCount: 0, done: [], taken: [] });
}
loadUser();
function tip(t) {
  $("#toast").textContent = t;
  $("#toast").className = "on";
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => ($("#toast").className = ""), 2200);
}
function pop(t, html) {
  modal.classList.remove("reveal");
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
    `<div class="bar"><button class="brand" onclick="home()"><svg width="38" height="38" viewBox="0 0 40 40" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="20" cy="20" r="18"/><path d="M3 25L16 10L29 26H10L24 12L37 25M13 31H27"/></svg>云间雀舍</button>${btn("游戏大厅", "home()", page ? "" : "active")}${btn("会员中心", "member()")}<span class="grow"></span>${btn(localStorage.mahjongQuiet === "1" ? "静音" : "♫ 音效", "mute()", "sound")}${btn(coin + num(user.points), "ledger()", "gold")}${btn(avatar() + nameKey, "member()", "profile")}</div>`;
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
  newDay();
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
  localStorage.mahjongName = nameKey = n;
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
  newDay();
  const completed =
    !user.done[1] ||
    (won && !user.done[2]) ||
    user.weekly[0] === 4 ||
    (won && user.weekly[1] === 1);
  user[k]++;
  user.weekly[0]++;
  if (won) {
    user.weekly[1]++;
    user.wins++;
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
const tasks = ["每日签到", "完成一局麻将", "赢得一局麻将"],
  reward = [10, 30, 50];
function take(i) {
  newDay();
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
    (title === "云间赏金令"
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
        `<div class="row"><span>${t}　<b>+${reward[i]}</b>${full ? bar(+!!user.done[i], 1) : ""}</span>${user.taken[i] ? "<small>已领取</small>" : user.done[i] ? btn("领取", "take(" + i + ")", "mini") : i ? btn("去对局 ›", "mah()", "link") : btn("去签到 ›", "take(-1)", "link")}</div>`,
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
  pop("积分排行榜", rankList() + "<p>本地模拟榜 · 本地会员与演示牌友同榜</p>");
}
function sign() {
  return user.done[0]
    ? "<small>今日已签到</small>"
    : btn("签到 +20", "take(-1)", "mini");
}
function progression() {
  const score = user.wins,
    step = 3;
  const grade = Math.min(4, Math.floor(Math.max(0, score) / step));
  const goal = (grade + 1) * step;
  const next =
    grade === 4 ? "已达最高段位" : "距下一段还差 " + (goal - score) + " 胜";
  return `<section class="progression"><strong>${level(0)}</strong>${bar(grade === 4 ? step : Math.max(0, score - grade * step), step)}<small>${next}</small></section>`;
}
function member() {
  newDay();
  pop(
    "会员中心",
    `<div class="row">${avatar()}${nameKey} ${coin}${num(user.points)}${sign()}</div><p>麻将完局 ${user.m}　本地模拟榜 第 ${ranks().findIndex((r) => r[2]) + 1} 名</p>${progression()}<h3>每日任务${btn("赏金令 ›", "missions()")}</h3>${taskList()}<div class="row">${btn("积分流水", "ledger()")}${btn("排行榜", "ranking()")}${btn("登录 / 注册", "login()")}</div>`,
  );
}
function home() {
  enter("");
  room = room.map((r) => (fees[r] > user.points ? 0 : r));
  app.innerHTML = `<article class="lobby"><section class="suite">
  <div class="sample">${tiles([31, 9, 32])}</div>
  <div class="variants">${[false, true].map((v) => btn(v ? "可吃场" : "经典场", "chiMode=" + v + ";home()", chiMode === v ? "chosen" : "")).join("")}</div>
  <h1><canvas id="plaque" aria-label="中国麻将">中国麻将</canvas><span>中国麻将</span><i>雅集</i></h1>
  <div class="tabs">${rooms.map((n, r) => btn(n + " <b>×" + multi[r] + "</b><small>" + (r ? num(fees[r]) + " 分起" : "不限积分") + "</small>", "selectRoom(0," + r + ")", r === room[0] ? "chosen" : "")).join("")}</div>
  <button class="primary start" onclick="mah()"><label>${rooms[room[0]]}入座　⟶</label></button>
  <p>${level(0)}</p></section>
  <nav>${btn("每日福利", "welfare()")}${btn("赏金令 · Lv." + (1 + Math.floor(user.xp / 100)), "missions()")}${btn("积分排行榜", "ranking()")}${btn("积分流水", "ledger()")}${btn("登录 / 注册", "login()")}</nav></article>`;
  mount();
}
