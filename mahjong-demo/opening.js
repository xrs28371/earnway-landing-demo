function opening() {
  const layer = document.createElement("div");
  layer.id = "intro";
  layer.innerHTML = '<video autoplay muted playsinline preload="auto" aria-label="云间雀舍雨巷开场"></video>' +
    btn("跳过　›", "closeIntro()", "skip");
  document.body.append(layer);
  const clip = layer.querySelector("video");
  const header = $("header");
  app.inert = header.inert = true;
  let closing = false, timer, url;
  const scripts = [];
  function onKey(event) {
    if (event.key === "Escape") closeIntro();
  }
  window.closeIntro = () => {
    if (closing) return;
    closing = true;
    for (const script of scripts) {
      script.onload = script.onerror = null;
      script.remove();
      delete script.part;
    }
    clearTimeout(timer);
    document.removeEventListener("keydown", onKey);
    clip.pause();
    layer.style.opacity = "0";
    setTimeout(() => {
      layer.remove();
      app.inert = header.inert = false;
      clip.removeAttribute("src");
      clip.load();
      if (url) URL.revokeObjectURL(url);
    }, 480);
  };
  function watch() {
    if (closing) return;
    clearTimeout(timer);
    timer = setTimeout(closeIntro, 6500);
  }
  document.addEventListener("keydown", onKey);
  clip.onended = clip.onerror = closeIntro;
  clip.ontimeupdate = watch;
  watch();
  clip.muted = true;
  clip.onplaying = () => layer.classList.add("playing");

  // Keep each payload on its own script so downloads can finish in any order.
  function loadPart(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      scripts.push(script);
      script.src = name;
      script.onerror = reject;
      script.onload = () => {
        if (!script.part) return reject(new Error(name));
        const data = script.part;
        delete script.part;
        script.remove();
        watch();
        resolve(data);
      };
      document.head.append(script);
    });
  }
  Promise.all(["video-1.js", "video-2.js"].map(loadPart)).then(parts => {
    if (closing) return;
    const bytes = parts.map(part => {
      const raw = atob(part);
      const buffer = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) buffer[i] = raw.charCodeAt(i);
      return buffer;
    });
    url = URL.createObjectURL(new Blob(bytes, {type:"video/mp4"}));
    clip.src = url;
    return clip.play();
  }).catch(closeIntro);
}
