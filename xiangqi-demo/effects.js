let epoch = 0,
  fx = [],
  prize;
const lives = {
  选中: 360,
  落地: 270,
  吃子: 740,
  将军: 1060,
  应将: 690,
  将死: 1460,
  困毙: 1270,
  悔棋: 620,
  非法: 220,
  残局通关: 870,
  限时: 940,
  结算: 1250,
  晋级: 1430,
  签到: 910,
  任务完成: 840,
};
function clearEffects() {
  epoch++;
  fx = [];
  prize = null;
  stopSound();
  document.querySelectorAll(".spectacle").forEach((el) => el.remove());
}
function effect(word, j, delay = 0, caption = "") {
  const version = epoch,
    owner = modal.open ? modal.querySelector("h2") : null;
  if (delay)
    return setTimeout(() => {
      if (epoch === version && (!owner || (owner.isConnected && modal.open)))
        effect(word, j, 0, caption);
    }, delay);
  const life = lives[word],
    outcome =
      C?.end?.startsWith("红") && !C.end.includes("未过关")
        ? "胜"
        : C?.end === "和棋"
          ? "和"
          : "负";
  if (["将军", "将死", "困毙"].includes(word))
    j = C.b.indexOf(C.s === 1 ? "K" : "k");
  fx.push({ word, j, caption, life, time: performance.now(), outcome });
  sound(word === "结算" ? outcome : word, j, outcome);
  if (["选中", "落地", "非法", "结算"].includes(word)) return;
  const el = document.createElement("div");
  el.className = "spectacle";
  el.dataset.action = word;
  el.popover = "manual";
  el.textContent = word === "吃子" ? "吃" : word;
  if (caption && word !== "吃子") {
    let sub = document.createElement("small");
    sub.textContent = caption;
    el.append(sub);
  }
  (modal.open ? modal : document.body).append(el);
  el.showPopover?.();
  const from =
    {
      吃子: "rotate(-16deg) scale(1.6)",
      将军: "scale(2)",
      应将: "translateX(-60%)",
      将死: "translateY(-80%)",
      困毙: "scaleX(.1)",
      悔棋: "translateX(60%)",
      签到: "rotate(40deg)",
      晋级: "translateY(70%)",
    }[word] || "scale(.64)";
  el.animate(
    [
      { transform: quietView.matches ? "none" : from, opacity: 0 },
      { transform: "none", opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.68 },
      { opacity: 0 },
    ],
    { duration: life, fill: "both" },
  ).onfinish = () => el.remove();
}
function award(ok, delay) {
  const root = $(".trophy"),
    cv = document.createElement("canvas");
  root.append(cv);
  const s = { rot: 0, tilt: 0, z: 1 };
  prize = {
    s,
    root,
    pen: cv.getContext("2d"),
    id: ok ? 11 : 4,
    time: performance.now() + delay,
  };
  orbit(root, root, s, () => {}, null, 0, delay);
}
