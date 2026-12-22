const quietView = matchMedia("(prefers-reduced-motion: reduce)");
let orbitState, held;
function mount() {
  let root = app.firstElementChild;
  orbitState = { x: 0, y: 0, zoom: 1, manual: false };
  held = null;
  document.body.classList.toggle("flat", !studio.ok);
  if (!studio.ok) {
    root.insertAdjacentHTML(
      "beforeend",
      '<small class="notice">设备未开启 WebGL 2，已切换基础牌桌</small>',
    );
    return;
  }
  studio.invalidate();
  function fit() {
    root.style.setProperty(
      "--rackH",
      Math.min(innerWidth * 0.18, root.clientHeight * 0.238) + "px",
    );
  }
  fit();
  const observer = new ResizeObserver(() => {
    if (!root.isConnected) observer.disconnect();
    else fit();
  });
  observer.observe(root);
  let state = orbitState,
    points = new Map(),
    start,
    resetId,
    dist,
    zoom;
  const reset = () => {
    Object.assign(state, { x: 0, y: 0, zoom: 1, manual: false });
    studio.invalidate();
  };
  let toggle;
  if (page) {
    root.insertAdjacentHTML(
      "beforeend",
      '<div class="lens"><button aria-pressed="false">保持视角</button><button title="视角复位">复位</button></div>',
    );
    toggle = $(".lens button");
    toggle.onclick = () => {
      let on = toggle.ariaPressed !== "true";
      toggle.ariaPressed = String(on);
      toggle.textContent = on ? "自动回正" : "保持视角";
      if (on) reset();
    };
    toggle.nextSibling.onclick = reset;
    const large = document.createElement("button");
    large.textContent = "大牌";
    large.className = "enlarge";
    large.onclick = () => {
      state.large = !state.large;
      large.textContent = state.large ? "单行" : "大牌";
      root.classList.toggle("wide", state.large);
      studio.invalidate();
    };
    toggle.parentNode.append(large);
  }
  function release() {
    if (!page || toggle?.ariaPressed === "true")
      resetId = setTimeout(reset, 930);
  }
  function span() {
    let [a, b] = points.values();
    return Math.max(
      3,
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    );
  }
  root.onwheel = (e) => {
    if (!page && root.scrollHeight > innerHeight) return;
    e.preventDefault();
    clearTimeout(resetId);
    state.zoom = clip(
      state.zoom - Math.sign(e.deltaY) * 0.08,
      0.8,
      page ? 1.59 : 1.22,
    );
    studio.invalidate();
    release();
  };
  root.onpointerdown = (e) => {
    if (e.button || e.target.closest("button,.talk,.commands")) return;
    clearTimeout(resetId);
    points.set(e.pointerId, e);
    root.setPointerCapture(e.pointerId);
    if (points.size > 1) {
      held = start = null;
      $(".throwZone")?.remove();
      dist = span();
      zoom = state.zoom;
      return;
    }
    let k =
      page && M.mode === "play" && !M.auto
        ? studio.ray(e.clientX, e.clientY)
        : undefined;
    start = { x: e.clientX, y: e.clientY, k, X: state.x, Y: state.y };
  };
  root.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    points.set(e.pointerId, e);
    if (points.size > 1) {
      state.zoom = clip((zoom * span()) / dist, 0.8, page ? 1.59 : 1.22);
      studio.invalidate();
      return;
    }
    if (!start) return;
    let dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 7) return;
    start.moved = true;
    if (start.k != null) {
      held = { k: start.k, dx, dy };
      if (!$(".throwZone"))
        root.insertAdjacentHTML("beforeend", '<div class="throwZone"></div>');
      $(".throwZone").textContent = dy < -48 ? "松手出牌" : "向上拖动出牌";
    } else {
      state.manual = true;
      state.y = clip(
        start.Y - dx * 0.005,
        page ? -PI : -0.43,
        page ? PI : 0.43,
      );
      state.x = clip(
        start.X - dy * 0.004,
        page ? -0.48 : -0.16,
        page ? 0.49 : 0.21,
      );
    }
    studio.invalidate();
  };
  function finish(e, cancel) {
    if (!points.delete(e.pointerId) || points.size) return;
    $(".throwZone")?.remove();
    if (!cancel && page && start && !M.auto && M.mode === "play") {
      if (held && held.dy < -48) drop(0, held.k, held);
      else if (!start.moved) {
        if (start.k != null) pick(start.k);
        else if (M.sel >= 0) {
          M.sel = -1;
          showM();
        }
      }
    }
    start = held = null;
    studio.invalidate();
    release();
  }
  root.onpointerup = (e) => finish(e, false);
  root.onpointercancel = root.onlostpointercapture = (e) => finish(e, true);
}
function resultView(faces) {
  if (!studio.ok) return;
  const host = $(".settle .sample") || $(".settle .result");
  host.innerHTML = '<canvas id="showTiles" title="拖动赏玩"></canvas>';
  const el = host.firstChild;
  Object.assign(el, { faces, yaw: 0, pitch: 0, zoom: 1 });
  let prev;
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    prev = e;
  };
  el.onpointermove = (e) => {
    if (!prev) return;
    el.yaw = clip(el.yaw - (e.clientX - prev.clientX) * 0.006, -0.68, 0.68);
    el.pitch = clip(el.pitch + (prev.clientY - e.clientY) * 0.005, -0.48, 0.56);
    prev = e;
    studio.invalidate();
  };
  el.onpointerup = el.onpointercancel = () => (prev = null);
  el.onwheel = (e) => {
    e.preventDefault();
    el.zoom = clip(el.zoom - Math.sign(e.deltaY) * 0.08, 0.8, 1.45);
    studio.invalidate();
  };
  studio.invalidate();
}
