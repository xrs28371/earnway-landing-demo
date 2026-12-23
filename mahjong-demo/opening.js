function opening() {
  if (!studio.ok || quietView.matches) return;
  const layer = document.createElement("div"),
    header = $("header");
  layer.id = "intro";
  layer.setAttribute("aria-label", "一筒开局");
  const sun = document.createElement("b");
  layer.append(sun);
  for (let i = 0; i < 34; i++) {
    const dot = document.createElement("i");
    dot.style.cssText =
      "left:" +
      ((i * 37) % 101) +
      "%;top:" +
      ((i * 61) % 97) +
      "%;animation-delay:-" +
      i * 0.37 +
      "s;--r:" +
      ((i % 6) + 1) +
      "px";
    layer.append(dot);
  }
  document.body.append(layer);
  app.inert = header.inert = true;
  const root = document.body.style;
  window.reel = 0;
  let start;
  window.loadingSet = true;
  root.setProperty("--veil", 0);
  let queue = [
    [0.48, "发牌"],
    [2.54, "摸牌"],
    [3.49, "打牌", -0.42],
    [4.14, "碰", 0.42],
    [5.16, "听牌"],
    [6.52, "签到"],
  ];
  function end() {
    if (!layer.isConnected) return;
    window.loadingSet = false;
    window.reel = null;
    root.removeProperty("--veil");
    layer.remove();
    app.inert = header.inert = false;
    studio.invalidate();
    clearTimeout(timer);
  }
  let timer = setTimeout(end, 12600);
  function step(now) {
    if (!layer.isConnected) return;
    const t = (window.reel = Math.max(0, (now - start) / 1000));
    if (t >= 7.8 || quietView.matches || !studio.ok) return end();
    while (queue.length && queue[0][0] <= t) {
      const [at, key, pos] = queue.shift();
      if (t - at < 0.42) playCue(key, pos);
    }
    const reveal = clip((t - 6.28) / 1.44);
    root.setProperty("--veil", reveal);
    layer.style.opacity = 1 - reveal;
    sun.style.transform =
      "translateX(" + (-90 + 158 * clip((t - 3.9) / 2.5)) + "%)";
    requestAnimationFrame(step);
  }
  function run() {
    if (!layer.isConnected || !window.loadingSet) return;
    window.loadingSet = false;
    start = performance.now();
    clearTimeout(timer);
    timer = setTimeout(end, 7800);
    layer.classList.add("lit");
    step(start);
  }
  addEventListener("load", run, { once: true });
  setTimeout(run, 3600);
}
