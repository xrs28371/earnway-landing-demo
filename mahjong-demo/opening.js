function opening() {
  const base = "opening/upper";
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML = '<video autoplay muted playsinline disablepictureinpicture aria-label="云间雀舍雨巷开场"></video>';
  const clip = layer.firstElementChild;
  const header = $("header");
  app.inert = header.inert = true;
  document.body.append(layer);

  let timer, url, pending;
  let lastTime = 0;
  window.introData = { video: "" };
  function enter() {
    if (!layer.isConnected) return;
    clearTimeout(timer);
    pending?.remove();
    delete window.introData;
    layer.remove();
    app.inert = header.inert = false;
    clip.removeAttribute("src");
    clip.load();
    if (url) URL.revokeObjectURL(url);
  }
  function watchProgress() {
    clearTimeout(timer);
    timer = setTimeout(enter, 15000);
  }
  layer.onclick = clip.onended = clip.onerror = enter;
  clip.ontimeupdate = () => {
    if (layer.isConnected && clip.currentTime > lastTime) {
      lastTime = clip.currentTime;
      watchProgress();
    }
  };
  watchProgress();
  clip.muted = true;
  const parts = ["poster", 1, 2, 3];
  function next() {
    if (!layer.isConnected) return;
    watchProgress();
    if (parts.length) {
      const part = parts.shift();
      pending = document.createElement("script");
      pending.src = base + "-" + part + ".js?v=1222u2";
      pending.onerror = enter;
      pending.onload = () => {
        if (!layer.isConnected) return;
        pending.remove();
        if (part === "poster") {
          clip.poster = window.introData.poster;
          layer.style.setProperty("--still", "url(" + clip.poster + ")");
        }
        next();
      };
      document.head.append(pending);
      return;
    }
    try {
      const raw = atob(window.introData.video);
      delete window.introData;
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      url = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
      clip.src = url;
      clip.play().catch(enter);
    } catch {
      enter();
    }
  }
  next();
}
