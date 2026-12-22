const rooms = ["新手场", "进阶场", "高手场"],
  fees = [0, 800, 2000],
  multi = [1, 2, 4];
let room = [0, 0],
  limit = 0,
  clockId,
  autoId,
  ctx;
function tone(hz = 540, d = 0.16) {
  try {
    if (localStorage.mahjongQuiet === "1" || !window.AudioContext) return;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
      return;
    }
    let o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    o.frequency.value = hz;
    o.frequency.exponentialRampToValueAtTime(hz * 0.65, t + d);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(t + d);
  } catch {
    /* 无音频设备时继续画面 */
  }
}
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,.tile,.cell")) tone(780, 0.09);
});
function drum() {
  if (localStorage.mahjongQuiet === "1" || ctx?.state !== "running") return;
  try {
    const hit = ctx.createOscillator(),
      envelope = ctx.createGain(),
      now = ctx.currentTime;
    hit.frequency.setValueAtTime(182, now);
    hit.frequency.exponentialRampToValueAtTime(46, now + 0.19);
    envelope.gain.setValueAtTime(0.24, now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.73);
    hit.connect(envelope).connect(ctx.destination);
    hit.start(now);
    hit.stop(now + 0.75);
  } catch {
    /* 设备被系统收回 */
  }
}
function mute() {
  localStorage.mahjongQuiet = localStorage.mahjongQuiet === "1" ? "0" : "1";
  head();
  tone();
}
function level(i) {
  let v = user.wins,
    step = 3;
  return (
    ["初入", "熟手", "雅士", "名家", "雀圣"][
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
  tip("入场需 " + fees[r] + " 积分，当前 " + user.points + " 分");
  return false;
}
function selectRoom(i, r) {
  if (allowed(r)) {
    room[i] = r;
    $(".suite").animate([{opacity:.72,scale:".99"},{opacity:1,scale:"1"}],320);
    let suite = $(".suite");
    suite.querySelector("label").textContent = rooms[r] + "入座　⟶";
    suite
      .querySelectorAll(".tabs button")
      .forEach((b, j) => b.classList.toggle("chosen", j === r));
  }
}
function welfare() {
  daily();
  pop(
    "每日福利",
    `<div class="row">每日签到 ${sign()}</div><h3>续局赠礼</h3><p>低于 800 积分时，每日最多领取两次。<br>余额 ${num(user.points)} 分 · 今日已领 ${user.aidCount}/2</p><button class="primary" onclick="relief()" ${user.points >= 800 || user.aidCount >= 2 ? "disabled" : ""}>领取救济金 +300</button>`,
  );
}
function relief() {
  daily();
  if (user.points >= 800 || user.aidCount >= 2) return;
  user.aidCount++;
  earn("救济金", 300);
  home();
  welfare();
  tip("积分 +300");
}
function bar(v, n) {
  return '<progress value="' + v + '" max="' + n + '"></progress>';
}
function missions() {
  daily();
  pop(
    "云间赏金令",
    `<div class="pass"><strong>第 ${1 + Math.floor(user.xp / 100)} 级</strong>　${user.xp % 100} / 100 经验${bar(user.xp % 100, 100)}<small>每日任务 +20 经验 · 每周任务 +50 经验</small>${levelGift()}</div><h3>每日任务 <small>${user.done.filter(Boolean).length}/3</small></h3>${taskList(true)}<h3>每周任务 <small>周一更新</small></h3>${[
      "完成五局麻将",
      "赢得两局麻将",
    ]
      .map((t, i) => {
        let n = [5, 2][i],
          v = Math.min(user.weekly[i], n);
        return `<div class="row"><span class="grow">${t}　${v}/${n} ${bar(v, n)}</span><b>+100</b>${user.paid[i] ? "已领取" : v === n ? btn("领取", "weekly(" + i + ")", "mini") : "进行中"}</div>`;
      })
      .join("")}`,
  );
}
function weekly(i) {
  daily();
  if (user.paid[i] || user.weekly[i] < [5, 2][i]) return;
  user.paid[i] = true;
  user.xp += 50;
  earn("每周任务", 100);
  if (!page) home();
  missions();
  effect("任务完成");
  tip("积分 +100");
}
function roll(v, delay = 0) {
  const el = $("#total"),
    t = performance.now() + delay;
  function frame(now) {
    let u = Math.max(0, Math.min(1, (now - t) / 900));
    el.textContent = "+" + Math.round(v * (1 - (1 - u) ** 3));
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
}
