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
  let monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  if (user.week !== monday.toDateString())
    Object.assign(user, {
      week: monday.toDateString(),
      weekly: [0, 0],
      pa\u0069d: [],
    });
  if (user.date !== today())
    Object.assign(user, { date: today(), done: [], taken: [] });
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
  modal.innerHTML = (html.includes('class="settle ')?"":btn("×", "modal.close()", "close")) + `<h2>${t}</h2>` + html;
  modal.showModal();
}
modal.oncancel=e=>{if(modal.querySelector(".settle"))e.preventDefault()};
modal.onclick = (e) => {
  if (!modal.querySelector(".settle") && e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    modal.close();
};
const coin = '<i class="coin">◆</i>',
  avatar = (n = nameKey) => '<i class="avatar">' + Array.from(n)[0] + "</i>";
function head() {
  $("header").innerHTML =
    `<div class="bar"><button class="brand" onclick="home()"><svg width="38" height="38" viewBox="0 0 40 40" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="20" cy="20" r="18"/><path d="M3 25L16 10L29 26H10L24 12L37 25M13 31H27"/></svg>云间雀舍</button>${btn("游戏大厅", "home()", page ? "" : "active")}${btn("会员中心", "member()")}<span class="grow"></span>${btn(localStorage.mahjongQuiet === "1" ? "静音" : "♫ 音效", "mute()", "sound")}${btn(coin + num(user.points), "ledger()", "gold")}${btn(avatar() + nameKey, "member()", "profile")}</div>`;
}
function enter(p) {
  closeLens(true);document.body.classList.remove("inspect");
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
  if (!/^[\p{L}\p{N}_-]{1,10}$/u.test(n)
  )
    return ($("form p").textContent = "昵称不可用，请更换昵称。");
  localStorage.mahjongName = nameKey = n;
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
  const completed = !user.done[1] || user.weekly[0]===4;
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
    `<div class="row">${avatar()}${nameKey} ${coin}${num(user.points)}</div><p>麻将完局 ${user.m}　本地模拟榜 第 ${ranks().findIndex((r) => r[2]) + 1} 名</p>${progression()}${btn("每日一局 · 每周五局","missions()")}<div class="row">${btn("积分流水", "ledger()")}${btn("排行榜", "ranking()")}${btn("登录 / 注册", "login()")}</div>`,
  );
}
function home() {
  enter("");
  app.innerHTML = `<article class="lobby"><section class="suite">
  <h1><canvas id="plaque" aria-label="云间雀舍">云间雀舍</canvas><span>云间雀舍</span><i>雅集</i></h1>
  <div class="tables">
  ${btn("<em>主推　·　三人快局</em>日式三麻　›<span class=fan>"+tile(30)+tile(18)+"</span><small>东场 35000 点　拔北 / 立直</small>","mah(0)","primary")}
  ${btn("<em>简单 · 新手</em>广东推倒胡<span class=fan>"+tile(9)+tile(9)+"</span><small>轻松开桌 · 不吃可碰</small>","mah(1)")}
  ${btn("<em>难 · 高手</em>国标麻将<span class=fan>"+tile(31)+tile(32)+"</span><small>81 番种 · 8 分起和</small>","mah(2)")}</div>
  <p>电脑陪打　每日一局领 30、每周五局领 100 演示积分</p></section>
  <button class="inspectBtn" onclick="inspectTiles(this)">赏牌</button><nav>${btn("每日一局 · 每周五局", "missions()")}${btn("演示榜", "ranking()")}${btn("积分流水", "ledger()")}${btn("登录", "login()")}</nav></article>`;
  mount();
}