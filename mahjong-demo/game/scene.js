function startTable() {
  app.innerHTML =
    '<article class="felt"><div class="strip">' +
    btn("‹ 大厅", "home()") +
    "<b>" +
    (M.san?"东"+han[M.round.dealer]+" · "+M.round.honba+"本 · 棒"+M.round.pot/1000:games[game]) +
    "</b>" +
    btn("规则", "mrules()") +
    btn("摄像头", "toggleLens()", "lensBtn") +
    btn(M.san?"新东场":"重开", "restartTable()") +
    '</div><div id="front"></div></article>';
  mount();
  renderTable("", "");
  effect("洗牌");RoundFX.play(26,M.h[0].slice(0,1));
  effect("骰子", null, 835);
  timer = setTimeout(() => {
    effect("发牌");if(M.flowers[0].length)RoundFX.flowers(M.flowers[0]);else RoundFX.play(7,M.h[0]);
    if([3,4].includes(game)&&M.flowers.flat().length){
      const i=M.flowers.findIndex(f=>f.length);
      tip(seats[i]+" · 补花 "+M.flowers[i].map(t=>"春夏秋冬梅兰菊竹"[t-34]).join("、"));
    }
    $(".commands").textContent = "发 牌";
    timer = setTimeout(() => {if(game===5){M.mode="lack";showM()}else draw(M.round.dealer)}, 1020);
  }, 1760);
}
function renderTable(cmd, listen, detail="") {
  const { turn, h, open, river, mode, w } = M;
  const deal = mode === "deal";
  const flowerSeat = M.afterDraw && M.source==="flower-replacement" &&
    (mode==="play" || mode==="bot") ? turn : -1;
  if(M.san) $(".strip b").textContent="东"+han[M.round.dealer]+" · "+M.round.honba+"本 · 棒"+M.round.pot/1000;
  const bank=i=>{
    const last=M.latest&&M.last?.[0]===i;
    return '<span class="wind'+(last?' hot':'')+'">'+seats[i][0]+" "+M.round.points[i]+'</span>';
  };
  const dial='<div>'+(M.san?'东'+han[M.round.dealer]+' · '+M.round.honba+'本':bank(2))+'</div>'+
    '<div>'+bank(M.san?2:3)+(M.san?'':'<strong>余 '+w.length+'</strong>')+bank(1)+'</div>'+
    (M.san?'<small>余 '+w.length+' · 宝指 '+indicators().map(tn).join(' ')+'</small>':'')+
    '<div>'+bank(0)+(M.latest&&M.last?'<b class="lastFace">'+tn(M.last[1])+'</b>':'')+'</div>';
  $("#front").innerHTML =
    seq(M.n)
      .map(
        (i) =>
          '<div class="seat s' +
          i +
          (i === turn ? " current" : "") +
          '">' +
          avatar(seats[i]) +
          "<span>" +
          (game===5?seats[i][0]+" · "+(M.out.includes(i)?han[M.out.indexOf(i)]+"胡":!i&&["deal","lack"].includes(mode)?"待定":"缺"+"万筒条"[M.lack[i]]):seats[i]) +
          "<small>" +
          (i===flowerSeat?'<strong class="petal">补花 · '+"春夏秋冬梅兰菊竹"[M.flowers[i].at(-1)-34]+'</strong> ×'+M.flowers[i].length:M.san?num(M.round.points[i])+"点 · "+h[i].length+"张":h[i].length+"张"+(game===5?" · "+M.round.points[i]+"点":"")+(M.flowers[i].length?" 花×"+M.flowers[i].length:"")) +
          (M.north[i]?" 北×"+M.north[i]:"")+(M.ready[i]?" 立直":"")+
          "</small></span></div>",
      )
      .join("") +
    '<div class="left '+(M.san?'pine':M.chi?'lake':'bronze')+'">'+(studio.ok?dial:'余 '+w.length)+'</div>'+'<div class="commands">' +
    (detail || (listen
      ? "听 " + listen + (M.san && mode==="play" && mayReady(0)?" · 可立直":"")
      : deal
        ? "洗 牌"
        : mode === "play"
          ? M.sel < 0
            ? "滑动选牌 · 上推出牌"
            : "已选 " + tn(h[0][M.sel])
          : mode === "ask"
            ? (M.options.includes("碰")&&navigator.maxTouchPoints?"双击桌面碰 · ":"打出 ") + tn(M.last[1])
            : M.info || "")) +
    cmd +
    '</div><div class="tools">' +
    btn("常用语", "talk()") +
    btn("提示", "hint()") +
    btn(
      M.auto ? "取消托管" : "托管",
      "M.auto=!M.auto;showM()",
      M.auto ? "chosen" : "",
    ) +
    "</div>";
  if (!studio.ok) {
    $("#front").insertAdjacentHTML(
      "beforeend",
      '<section class="basic">' +
        seq(M.n)
          .map(
            (i) =>
              "<p>" +
              seats[i] +
              "　" +
              open[i]
                .map((g) => (g.closed ? "暗杠" : g.map(tn).join("")))
                .join(" ") +
              "</p>" +
              river[i].map((t,k)=>M.latest && M.last[0]===i && k===river[i].length-1?"<mark>"+tn(t)+"</mark>":tn(t)).join(" "),
          )
          .join("") +
        '</section><div class="hand">' +
        h[0].map((t, i) => tile(t, i)).join("") +
        "</div>",
    );
    $(".hand").onclick = (e) => {
      let k = e.target.closest(".tile")?.dataset.index;
      if (k != null) pick(+k);
    };
  } else studio.invalidate();
  if (deal || mode==="lack" || mode==="reach") {
    $(".tools button:last-child").disabled = true;
    return;
  }
  if (mode === "end") return;
  if (listen && !M.listening && M.take == null)
    effect("听牌", {
      faces: listen.split(" ").map((s) => seq(34).find((t) => tn(t) === s)),
    });
  M.listening = !!listen;
  if (M.fetch != null && M.take == null) effect("摸牌", { seat: turn });
  if (M.fresh) {
    effect("打牌", { seat: M.last[0] });
    M.fresh = false;
  }
  if (M.take != null) {
    let seat = M.take,
      [word, t] = M.move;
    let group =
      word === "补杠"
        ? open[seat].find((g) => g[0] === t && g.length === 4)
        : open[seat].at(-1);
    effect(word, {
      seat,
      group,
      faces: group.closed ? group.map(() => -1) : group,
      extra: seat ? -1 : M.newTile,
    });
    delete M.move;
    delete M.take;
  }
  delete M.fetch;
}
function victory(j, self, caption, onSettle) {
  closeLens(true);
  
  let faces = j < 0 ? [27, 28, 29, 30] : M.h[j].concat(M.open[j].flat());
  resultView(game===5&&j<0?M.h[M.out.at(-1)??0]:faces);
  modal.classList.add("reveal");
  modal.onclose = () => {
    modal.classList.remove("reveal");
  };
  if (j < 0) {
    effect("流局", { faces });
    effect("结算", null, scores.流局, onSettle);
    return;
  }
  const tile = self ? M.newTile : M.h[j].at(-1);
  const dragons=[31,32,33].filter(n=>faces.reduce((v,x)=>v+(x===n),0)>=3)
  const winningIndex=self&&j===0?M.drawIndex:M.h[j].length-1
  if(window.FxService && faces[winningIndex]===tile){
    RoundFX.settle(faces,winningIndex);const tri=dragons.length===3
    const fx=FxService.play({eventId:String(performance.now()),effectId:tri?"FX11":game===5&&faces.some(t=>t>=18&&t<27)?"FX06":"FX04",seed:M.serial,quality:innerWidth<600?"low":"high",reducedMotion:quietView.matches,params:tri?{dragonSlots:dragons}:{orderedTiles:faces,winningIndex,suitedIndices:faces.flatMap((t,k)=>t>=18&&t<27?[k]:[])}})
    modal.append(document.querySelector('[data-skip29]')||document.createElement("span"))
    modal.onclose=()=>{fx.cancel();modal.classList.remove("reveal")}
    const owner=modal.querySelector(".settle"), round=M, generation=epoch
    fx.finished.then(reason=>{
      if(reason!=="cancelled" && M===round && generation===epoch &&
         modal.open && owner && modal.contains(owner)) effect("结算",null,0,onSettle)
    })
    return
  }
  effect("胡", { faces, caption, tile, seat: j });
  // 从第二段真正开始时计时，慢帧也给自摸留足完整时长。
  effect(self ? "自摸" : "点炮", {
    faces: [tile],
    seat: self ? j : M.last[0],
  }, scores.胡, () => effect("结算", null, scores.自摸 + 10, onSettle));
}
