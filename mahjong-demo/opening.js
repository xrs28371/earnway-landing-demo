function opening() {
  if (!studio.ok || quietView.matches) return;
  const layer = document.createElement("div"),
    header = $("header");
  layer.id = "intro";
  layer.addEventListener("pointerup", unlock, { once: true });
  layer.setAttribute("aria-label", "一筒开局");
  document.body.append(layer);
  app.inert = header.inert = true;
  const root = document.body.style;
  window.reel = 0;
  let start;
  window.loadingSet = true;
  root.setProperty("--veil", 0);
  let queue = [
    [.78, "翻竹", -.22],
    [2.56, "摸牌"],
    [3.53, "落子", -.46],
    [4.14, "落子", .46],
    [5.28, "余韵"],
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
    // 使用音频时钟预排节拍，避免慢帧延迟落子声。
    if (queue.length && ctx?.state === "running" && bus) {
      const elapsed = (performance.now() - start) / 1000;
      for (const [at, key, pos] of queue)
        if (at >= elapsed - .1) playCue(key, pos, 14, Math.max(0, at - elapsed));
      queue.length = 0;
    }
    const k = clip((t - 6.12) / 1.58);
    const reveal = k * k * (3 - 2 * k);
    root.setProperty("--veil", reveal);
    layer.style.opacity = 1 - reveal;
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
