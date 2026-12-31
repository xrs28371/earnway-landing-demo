const rooms = ["新手场", "进阶场", "高手场"],
  fees = [0, 800, 2000],
  multi = [1, 2, 4];
let room = [0, 0],
  limit = 0,
  clockId,
  autoId,
  ctx;
function level(i) {
  let v = user.rating,
    step = 100;
  return (
    ["业余", "棋士", "棋师", "大师", "国手"][
      Math.min(4, Math.max(0, Math.floor(v / step)))
    ] +
    " " +
    "★".repeat(1 + Math.floor(((Math.max(0, v) % step) * 3) / step)) +
    " · " +
    v +
    (i ? " 段位分" : " 胜")
  );
}
function allowed(r) {
  if (user.points >= fees[r]) return true;
  sound("非法");
  tip("入场需 " + fees[r] + " 积分，当前 " + user.points + " 分");
  return false;
}
function selectRoom(i, r) {
  if (allowed(r)) {
    sound("选场");
    room[i] = r;
    $(".suite").animate(
      [
        { opacity: 0.72, scale: ".99" },
        { opacity: 1, scale: "1" },
      ],
      320,
    );
    let suite = $(".suite");
    suite.querySelector("label").textContent = rooms[r] + "入座　⟶";
    suite
      .querySelectorAll(".tabs button")
      .forEach((b, j) => b.classList.toggle("chosen", j === r));
  }
}
function cards() {
  const i = 1;
  return `<div class="suite"><button class="game g1" onclick="chess()"><div class="copy"><small>弈 隐 山 河　 /　楚 汉 棋 院</small><h1>${[..."中国象棋"].map((t, j) => '<i style="animation-delay:' + j * 0.115 + 's">' + t + "</i>").join("")}<span>对弈</span></h1><small>${level(i)}</small><label>${rooms[room[i]]}入座　⟶</label></div><i class="shine"></i></button><div class="tabs">${rooms.map((n, r) => btn(n + "　×" + multi[r] + "<small>" + (r ? num(fees[r]) + " 分起" : "不限积分") + "</small>", "selectRoom(" + i + "," + r + ")", r === room[i] ? "chosen" : "")).join("")}</div></div>`;
}
function welfare() {
  refreshDay();
  pop(
    "每日福利",
    `<div class="row">每日签到 ${sign()}</div><h3>续局赠礼</h3><p>低于 800 积分时，每日最多领取两次。<br>余额 ${num(user.points)} 分 · 今日已领 ${user[helpKey]}/2</p><button class="primary" onclick="relief()" ${user.points >= 800 || user[helpKey] >= 2 ? "disabled" : ""}>领取救济金 +300</button>`,
  );
}
function relief() {
  refreshDay();
  if (user.points >= 800 || user[helpKey] >= 2) return;
  user[helpKey]++;
  earn("救济金", 300);
  home();
  welfare();
  sound("救济");
  tip("积分 +300");
}
function bar(v, n) {
  return '<progress value="' + v + '" max="' + n + '"></progress>';
}
function missions() {
  refreshDay();
  pop(
    "楚汉赏金令",
    `<div class="pass"><strong>第 ${1 + Math.floor(user.xp / 100)} 级</strong>　${user.xp % 100} / 100 经验${bar(user.xp % 100, 100)}<small>每日任务 +20 经验 · 每周任务 +50 经验</small>${levelGift()}</div><h3>每日任务 <small>${user.done.filter(Boolean).length}/3</small></h3>${taskList(true)}<h3>每周任务 <small>周一更新</small></h3>${[
      "完成五局象棋",
      "赢得两局象棋",
    ]
      .map((t, i) => {
        let n = [5, 2][i],
          v = Math.min(user.weekly[i], n);
        return `<div class="row"><span class="grow">${t}　${v}/${n} ${bar(v, n)}</span><b>+100</b>${user[bonusKey][i] ? "已领取" : v === n ? btn("领取", "weekly(" + i + ")", "mini") : "进行中"}</div>`;
      })
      .join("")}`,
  );
}
function weekly(i) {
  refreshDay();
  if (user[bonusKey][i] || user.weekly[i] < [5, 2][i]) return;
  user[bonusKey][i] = true;
  user.xp += 50;
  earn("每周任务", 100);
  if (!page) home();
  missions();
  effect("任务完成");
  tip("积分 +100");
}
function roll(v) {
  const el = $("#total"),
    t = performance.now();
  function frame(now) {
    let u = Math.min(1, (now - t) / 1650);
    el.textContent = (v >= 0 ? "+" : "") + Math.round(v * (1 - (1 - u) ** 3));
    if (u < 1 && el.isConnected) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function levelGift() {
  let n = Math.floor(user.xp / 100) - (user.gifts || 0);
  return n > 0
    ? btn("领取升级礼 +" + 50 * n, "takeGift()", "mini")
    : "<small>每升一级可领 50 积分</small>";
}
function takeGift() {
  let n = Math.floor(user.xp / 100) - (user.gifts || 0);
  if (n <= 0) return;
  user.gifts = Math.floor(user.xp / 100);
  earn("赏金令升级礼", 50 * n);
  if (!page) home();
  missions();
  sound("升级礼");
}
