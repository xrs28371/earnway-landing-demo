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
    `<div class="bar"><button class="brand" onclick="home()"><svg width="38" height="38" viewBox="0 0 40 40" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="20" cy="20" r="18"/><path d="M3 25L16 10L29 26H10L24 12L37 25M13 31H27"/></svg>云雀牌局</button>${btn("游戏大厅", "home()", page ? "" : "active")}${btn("会员中心", "member()")}<span class="grow"></span>${btn(localStorage.mahjongQuiet === "1" ? "静音" : "♫ 音效", "mute()", "sound")}${btn(coin + num(user.points), "ledger()", "gold")}${btn(avatar() + nameKey, "member()", "profile")}</div>`;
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
const trips=[
 ["京都","松风和室","拔北加番 · 门清立直",108,[30,18,31],"#843e32"],
 ["广州","西关茶楼","不吃可碰 · 一番起胡",136,[9,9,9],"#356047"],
 ["赛场","国标公开赛","八分起和 · 花分另计",144,[31,32,33],"#27455c"],
 ["台北","庙口骑楼","十六张牌 · 见花即补",144,[2,3,4],"#973c28"],
 ["香港","维港雀馆","三番起胡 · 可吃上家",144,[32,32,32],"#145556"],
 ["成都","蓉城茶院","先定缺 · 血战到底",108,[20,21,22],"#725225"]
];
let region=1, crossing=false;
function vista(i){
 const [city,place,rule,n,faces,tint]=trips[i];
 if(page||crossing)return;
 region=i;
 document.body.dataset.region=i;
 document.body.style.setProperty("--view","url(room"+(i+1)+".webp)");
 document.body.style.setProperty("--tint",tint);
 document.querySelectorAll(".slip").forEach((el,k)=>el.setAttribute("aria-pressed",i===k));
 $(".dest").innerHTML='<small>'+city+'　／　'+place+'</small><strong>'+games[i]+'</strong><span>'+(i?4:3)+' 人　·　'+n+' 张　｜　'+rule+'</span>';
 if(!quietView.matches)$("#world").animate([{filter:"brightness(.86)"},{filter:"brightness(1.08)",offset:.53},{filter:"none"}],{duration:680});
 $(".dest").animate([{opacity:.25,translate:"0 7px"},{}],{duration:350});
 studio.invalidate();ambience(i);
}
function travel(i){
 if(crossing)return;
 vista(i);crossing=true;
 const scene=document.createElement('iframe')
 scene.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#190e08'
 scene.title='六馆入席'
 scene.src='tour/?hall='+[1,0,2,3,4,5][i]
 function receive(e){
   if(e.source!==scene.contentWindow||!Number.isInteger(e.data?.tour))return
   const n=e.data.tour
   window.removeEventListener('message',receive)
   scene.remove()
   crossing=false
   if(n>=0&&n<6&&!page){vista(n);mah(n)}
 }
 window.addEventListener('message',receive)
 document.body.append(scene)
}
function emblem(i){
 const motif=[
 '<path d="M0 69L43 16L88 69M32 30L45 36L55 31L66 46L43 41L18 53" fill-rule="evenodd"/><path d="M10 32Q35 40 60 32L57 38H13M14 43H56V46H14M20 37H24V74H20M47 37H51V74H47"/>',
 '<path d="M7 34Q25 39 47 20Q65 38 91 32L80 41H17M13 48Q48 50 48 38Q53 49 84 46L77 53H18M23 52H28V76H23M66 52H71V76H66M34 54H60V69H34"/>',
 '<path d="M13 31L47 44L85 31L77 39L47 51L21 40M22 44H26V69H22M68 44H72V69H68M31 49V65H63V49L47 57M10 68H86V71H10"/>',
 '<path d="M45 8H47V24L60 21L57 35L62 32L59 46L64 43L61 57H65V76H28V57H32L29 43L34 46L31 32L36 35L33 21L45 24"/>',
 '<path d="M9 59V39H20V59M23 60V26L39 11V59M42 60V34H55V59M58 59V21L72 40V59M75 59V43H87V59M13 63H81L70 65H8M32 69H94L44 71"/>',
 '<path d="M12 44Q47 56 84 44Q78 70 49 69Q20 68 12 44M10 41Q48 22 86 41Q43 49 10 41M40 26H55L51 33H44M5 66Q48 75 91 66Q49 86 5 66"/><path d="M47 21Q29 15 50 6Q40 14 47 21"/>'
 ][i];
 return '<svg class="print" viewBox="0 0 96 84"><circle cx="65" cy="24" r="16" fill="#cb5937"/><path opacity=".27" d="M0 38L31 56L60 44L96 31V84H0"/><path opacity=".45" d="M0 71L39 50L66 71L96 51V84H0"/>'+motif+'</svg>';
}
function home(){
 enter("");
 app.innerHTML='<article class="atlas"><div class="moon"></div><h1>云雀牌局<sup>雅集</sup></h1><section class="silk">'+trips.map(([city,place,r,n,f,c],i)=>`<button aria-label="${games[i]}" class="slip" style="--d:${[2,1,0,0,1,2][i]};--ink:${c}" onpointerdown="if(event.pointerType==='touch'){this.press=event.timeStamp;vista(${i})}" onpointerup="this.long=this.press&&event.timeStamp-this.press>=520;this.press=0" onpointercancel="this.press=0;this.long=false" onpointerenter="if(event.pointerType==='mouse')vista(${i})" onfocus="vista(${i})" onclick="if(!this.long||!event.detail)travel(${i});this.long=false"><small>${city}</small><b>${games[i]}</b>${emblem(i)}</button>`).join("")+'</section><div class="ticket"><div class="dest"></div>'+btn("玩法","pop(games[region],'<p>'+guide(region)+'</p>')")+btn("入 席　›","travel(region)","go")+'</div><footer>'+btn("每日雅集","missions()")+btn("赏牌","inspectTiles(this)","inspectBtn")+btn("排行榜","ranking()")+btn("登录","login()")+'</footer></article>';
 mount();vista(region);
}
