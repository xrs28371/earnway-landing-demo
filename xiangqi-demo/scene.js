function opening() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scene = document.createElement("div");
  scene.id = "opening";
  const army = start().map((p,j) => p === "." ? "" :
    `<div class="cell" style="${position(j)};animation-delay:${1.05+Math.abs(X(j)-4)*.12+Math.min(Y(j),9-Y(j))*.14}s">${disk(p)}</div>`).join("");
  scene.innerHTML = `<div class="valley"></div><div class="fog"></div>
    <div class="fore"><div class="board">${grid()}${army}</div></div>
    ${seq(32).map(i=>`<i style="left:${Math.random()*100}%;animation-delay:-${i*.13}s"></i>`).join("")}
    <div class="inscription">楚汉棋院<b>弈</b></div><button>跳过　›</button>`;
  document.body.append(scene);
  app.inert = $("header").inert = true;
  function dismiss(){
    scene.remove();
    app.inert = $("header").inert = false;
  }
  scene.querySelector("button").onclick = dismiss;
  setTimeout(dismiss, 4580);
}

function burst(j) {
  const root = document.createElement("div");
  root.className = "splatter";
  root.style.cssText = position(j);
  $(".board").append(root);
  for(let i=0;i<26;i++){
    const drop = document.createElement("i");
    root.append(drop);
    const angle = i * 2.4, radius = 380 + Math.random()*720;
    drop.animate([
      {transform:"scale(.4)"},
      {transform:`rotate(${angle}rad) translateX(${radius}%) scale(1.2)`,offset:.22},
      {transform:`rotate(${angle}rad) translateX(${radius*2}%) scale(.15)`,opacity:0}
    ],{duration:460+Math.random()*200,fill:"forwards"});
  }
  setTimeout(()=>root.remove(),680);
}
