function opening() {
  const scene = document.createElement("div");
  scene.id = "opening";
  const army = start()
    .map((p, j) =>
      p === "."
        ? ""
        : `<div class="cell" style="${position(j)};animation-delay:${1.05 + Math.abs(X(j) - 4) * 0.12 + Math.min(Y(j), 9 - Y(j)) * 0.14}s">${disk(p)}</div>`,
    )
    .join("");
  scene.innerHTML = `<div class="valley"></div><div class="fog"></div>
    <div class="fore"><div class="board">${grid()}${army}</div></div>
    ${seq(32)
      .map(
        (i) =>
          `<i style="left:${Math.random() * 100}%;animation-delay:-${i * 0.13}s"></i>`,
      )
      .join("")}
    <div class="inscription">楚汉棋院<b>弈</b></div><button>跳过　›</button>`;
  document.body.append(scene);
  app.inert = $("header").inert = true;
  function dismiss() {
    scene.remove();
    app.inert = $("header").inert = false;
  }
  scene.querySelector("button").onclick = dismiss;
  scene.addEventListener("animationend", (e) => {
    if (e.target === scene) dismiss();
  });
  setTimeout(dismiss, 5100);
}

function burst(j) {
  const root = document.createElement("div");
  root.className = "splatter";
  root.style.cssText = position(j);
  $(".board").append(root);
  for (let i = 0; i < 26; i++) {
    const drop = document.createElement("i");
    root.append(drop);
    const angle = i * 2.4,
      radius = 380 + Math.random() * 720;
    drop.animate(
      [
        { transform: "scale(.4)" },
        {
          transform: `rotate(${angle}rad) translateX(${radius}%) scale(1.2)`,
          offset: 0.22,
        },
        {
          transform: `rotate(${angle}rad) translateX(${radius * 2}%) scale(.15)`,
          opacity: 0,
        },
      ],
      { duration: 460 + Math.random() * 200, fill: "forwards" },
    );
  }
  setTimeout(() => root.remove(), 680);
}

// 按落点处原棋子的字色和木纹切出八块碎片。
function fracture(j, p) {
  const board = $(".stage .board");
  for (let i = 0; i < 8; i++) {
    const fragment = document.createElement("div"),
      a = (i * Math.PI) / 4;
    fragment.className = "cell";
    fragment.style.cssText = position(j) + ";pointer-events:none";
    fragment.innerHTML = disk(p);
    const point = (r) => `${50 + 76 * Math.cos(r)}% ${50 + 76 * Math.sin(r)}%`;
    fragment.style.clipPath = `polygon(50% 50%,${point(a - 0.4)},${point(a + 0.4)})`;
    board.append(fragment);
    const dx = Math.cos(a) * 180,
      dy = Math.sin(a) * 180;
    fragment.animate(
      [
        { transform: "translateZ(17px)" },
        {
          transform: `translate3d(${dx}%,${dy}%,58px) rotate(${i * 40}deg)`,
          offset: 0.52,
        },
        {
          transform: `translate3d(${dx * 1.5}%,${dy * 1.4 + 120}%,24px) rotate(320deg)`,
          opacity: 0,
        },
      ],
      { duration: 720, easing: "ease-out" },
    ).onfinish = () => fragment.remove();
  }
}
