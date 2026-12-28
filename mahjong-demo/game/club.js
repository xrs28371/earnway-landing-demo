let clockId, autoId, ctx;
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
function bar(v, n) {
  return '<progress value="' + v + '" max="' + n + '"></progress>';
}
function missions(){
  newDay();
  pop("常驻活动",["每日一局","每周五局"].map((name,i)=>{
    const n=i?5:1, v=i?Math.min(5,user.weekly[0]):+!!user.done[1];
    return `<div class="row"><span>${name}　${v}/${n}${bar(v,n)}</span>+${i?100:30} 分 ${(i?user.pa\u0069d[0]:user.taken[1])?"已领取":v===n?btn("领取","claimGift("+i+")","mini"):"进行中"}</div>`;
  }).join("")+"<p>六桌共计，流局也算，中途退出不计。按本机时间每日零点、周一零点重置。积分仅保存在当前浏览器。</p>");
}
function claimGift(i){
  newDay();
  if(i){
    if(user.pa\u0069d[0] || user.weekly[0]<5) return;
    user.pa\u0069d[0]=true;
  }else{
    if(user.taken[1] || !user.done[1]) return;
    user.taken[1]=true;
  }
  earn(i?"每周五局":"每日一局",i?100:30);
  missions();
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

