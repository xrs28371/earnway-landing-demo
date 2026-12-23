function startTable() {
  app.innerHTML =
    '<article class="felt"><div class="strip">' +
    btn("‹ 大厅", "home()") +
    "<b>" +
    (M.chi ? "可吃 · " : "") +
    rooms[M.r] +
    " ×" +
    multi[M.r] +
    "</b>" +
    btn("规则", "mrules()") +
    btn("重开", "mah()") +
    '</div><div id="front"></div></article>';
  mount();
  renderTable("", "");
  effect("洗牌");
  effect("骰子", null, 835);
  timer = setTimeout(() => {
    effect("发牌");
    $(".commands").textContent = "发 牌";
    timer = setTimeout(() => draw(0), 1020);
  }, 1760);
}
function renderTable(cmd, listen) {
  const { turn, h, open, river, mode, w } = M;
  const deal = mode === "deal";
  $("#front").innerHTML =
    seq(4)
      .map(
        (i) =>
          '<div class="seat s' +
          i +
          (i === turn ? " current" : "") +
          '">' +
          avatar(seats[i]) +
          "<span>" +
          (i ? seats[i].slice(4) : nameKey) +
          "<small>" +
          (i ? h[i].length + " 张" : num(user.points) + " 分") +
          "</small></span></div>",
      )
      .join("") +
    '<div class="left">余牌 <b>' +
    (deal ? 136 : w.length) +
    '</b></div><div class="commands">' +
    (listen
      ? "听 " + listen
      : deal
        ? "洗 牌"
        : mode === "play"
          ? M.sel < 0
            ? "点两次或上拖出牌"
            : "已选 " + tn(h[0][M.sel])
          : mode === "ask"
            ? "打出 " + tn(M.last[1])
            : M.info || "") +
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
        seq(4)
          .map(
            (i) =>
              "<p>" +
              seats[i] +
              "　" +
              open[i]
                .map((g) => (g.closed ? "暗杠" : g.map(tn).join("")))
                .join(" ") +
              "</p>" +
              river[i].map(tn).join(" "),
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
  if (deal) {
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
  let faces = j < 0 ? [27, 28, 29, 30] : M.h[j].concat(M.open[j].flat());
  resultView(faces);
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
  effect("胡", { faces, caption, tile, seat: j });
  // 从第二段真正开始时计时，慢帧也给自摸留足完整时长。
  effect(self ? "自摸" : "点炮", {
    faces: [tile],
    seat: self ? j : M.last[0],
  }, scores.胡, () => effect("结算", null, scores.自摸 + 10, onSettle));
}
