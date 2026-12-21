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
  daily();
  save();
}
function save() {
  localStorage.setItem("mahjong:" + nameKey, JSON.stringify(user));
}
function daily() {
  user.wins ??= 0;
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
    `<div class="bar"><button class="brand" onclick="home()"><svg width="38" height="38" viewBox="0 0 40 40" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="20" cy="20" r="18"/><path d="M3 25L16 10L29 26H10L24 12L37 25M13 31H27"/></svg>云间雀舍</button>${btn("游戏大厅", "home()", page ? "" : "active")}${btn("会员中心", "member()")}<span class="grow"></span>${btn(localStorage.mahjongQuiet === "1" ? "静音" : "♫ 音效", "mute()", "sound")}${btn(coin + num(user.points), "ledger()", "gold")}${btn(avatar() + nameKey, "member()", "profile")}</div>`;
}
function enter(p) {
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
  daily();
  user[k]++;
  user.weekly[0]++;
  if (won) {
    user.weekly[1]++;
    user.wins++;
  }
  user.done[1] = true;
  if (won) user.done[2] = true;
  earn(t, v);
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
    (title === "云间赏金令"
      ? missions
      : title === "每日福利"
        ? welfare
        : member)();
  tip("积分 +" + (reward[i] || 20));
}
function taskList(full = false) {
  return tasks
    .map(
      (t, i) =>
        `<div class="row"><span>${t}　<b>+${reward[i]}</b>${full ? bar(+!!user.done[i], 1) : ""}</span>${user.taken[i] ? "<small>已领取</small>" : user.done[i] ? btn("领取", "claim(" + i + ")", "mini") : i ? btn("去对局 ›", "mah()", "link") : btn("去签到 ›", "claim(-1)", "link")}</div>`,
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
        `<div class="row ${me ? "gold" : ""}"><span><em>${i + 1}</em>${n}${me ? "（我）" : ""}</span><b>${num(v)}</b></div>`,
    )
    .join("");
}
function ranking() {
  pop("积分排行榜", rankList() + "<p>本地会员与演示牌友同榜</p>");
}
function sign() {
  return user.done[0]
    ? "<small>今日已签到</small>"
    : btn("签到 +20", "claim(-1)", "mini");
}
function member() {
  daily();
  pop(
    "会员中心",
    `<div class="row">${avatar()}${nameKey} ${coin}${num(user.points)}${sign()}</div><p>麻将完局 ${user.m}　排名 第 ${ranks().findIndex((r) => r[2]) + 1} 名</p><p>麻将 ${level(0)}</p><h3>每日任务${btn("赏金令 ›", "missions()")}</h3>${taskList()}<div class="row">${btn("积分流水", "ledger()")}${btn("排行榜", "ranking()")}${btn("登录 / 注册", "login()")}</div>`,
  );
}
function hills() {
  let seed = 247,
    r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    s = "";
  for (let k = 0; k < 6; k++) {
    let y = 0,
      d = "M0 400";
    for (let i = 0; i <= 1500; i += 2) {
      y = y * 0.95 + r() * 8 - 4;
      d +=
        "L" +
        i +
        " " +
        Math.round(
          185 +
            k * 34 +
            48 * Math.cos(i / 109 + k * 0.8) +
            22 * Math.sin(i / 39 + k) +
            y -
            70 * Math.cos(i / 250 + 1),
        );
    }
    s += `<path fill="${["#85948a", "#647d76", "#47615b", "#2a4946", "#1a3533", "#102322"][k]}" d="${d}V400Z"/>`;
  }
  return `<svg class="hills" viewBox="0 0 1500 400" preserveAspectRatio="none"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#233735"/><stop offset=".6" stop-color="#aaa38a"/></linearGradient><filter id="grain"><feTurbulence baseFrequency=".6" numOctaves="3"/></filter></defs><path fill="url(#sky)" d="M0 0H1500V400H0Z"/><circle cx="1220" cy="115" r="74" fill="#f6db9f"/>${s}
<g fill="#172c29" transform="translate(1300 162) scale(.76)">
<path d="M-195 100Q-98 76 -81 19L-46 12L-12 -4L36 4L49 23L94 42L160 95Z"/>
<path d="M-2 -126L2 -126L5 -90H-5Z"/>
${seq(4)
  .map(
    (i) =>
      `<g transform="translate(0 ${-87 + i * 24}) scale(${0.76 + i * 0.12} 1)"><path d="M-42 0Q-25 6 0 -15Q25 6 42 0L33 6L19 9V29H-19V9L-33 6Z"/>${seq(
        5,
      )
        .map(
          (k) =>
            `<rect x="${k * 7 - 16}" y="10" width="3" height="7" fill="#f2ce88"/>`,
        )
        .join("")}</g>`,
  )
  .join("")}
${[-70, -46, 56, 68, 93].map((x, i) => `<path transform="translate(${x} ${i * 5 + 5}) scale(${1 + i * 0.15})" d="M0 -42L8 -23L4 -25L12 -12L7 -15L16 0L4 -3L2 32H-2L-4 -3L-16 0L-7 -15L-12 -12L-4 -25L-8 -23Z"/>`).join("")}</g>
<path filter="url(#grain)" opacity=".33" d="M0 0H1500V400H0Z"/><g fill="#14211e">${seq(
    9,
  )
    .map(
      (i) =>
        `<path transform="translate(${770 + i * 23} ${100 + 28 * Math.sin(i * 0.6) + 20 * r()}) scale(${0.4 + r()})" d="M-12 -5 Q-4 -5 0 0Q6 -7 13 -6Q4 -3 0 3Z"/>`,
    )
    .join("")}</g></svg>`;
}
app.addEventListener("pointermove", (e) => {
  if (page || e.pointerType !== "mouse") return;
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
 <nav>${btn("福　每日福利", "welfare()")}${btn("令　赏金令 · Lv." + (1 + Math.floor(user.xp / 100)), "missions()")}</nav>
 <section class="panels"><article><h3>会员名片${btn("登录 / 注册 ›", "login()")}</h3><div class="row identity">${avatar()}<div class="grow">${nameKey}<small>积分榜 · 第 ${ranks().findIndex((r) => r[2]) + 1} 名</small></div>${sign()}</div><div class="row"><span>${coin}<big>${num(user.points)}</big></span>${btn("积分流水 ›", "ledger()")}</div></article><article><h3>每日任务<small>${user.done.filter(Boolean).length} / 3</small></h3>${taskList()}</article><article><h3>积分排行榜${btn("查看全部 ›", "ranking()")}</h3>${rankList(true)}</article></section></main>`;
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
