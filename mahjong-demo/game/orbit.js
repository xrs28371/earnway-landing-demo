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
      studio.loading ? '' : '<small class="notice">设备未开启 WebGL 2，已切换基础牌桌</small>',
    );
    return;
  }
  studio.invalidate();
  function fit() {
    root.style.setProperty(
      "--rackH",
      (orbitState.large && innerWidth<700 && innerHeight>innerWidth ? Math.min(innerWidth*.39,(root.clientHeight-54)*.23) : Math.min(innerWidth*.133,(root.clientHeight-54)*.194)) + "px",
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
  let free = !page, spring;
  if (page) {
    root.insertAdjacentHTML(
      "beforeend",
      '<div class="lens"><button aria-pressed="true">固定视角</button><button aria-pressed="false" title="拖动旋转，双指或滚轮缩放">3D 旋转</button></div>',
    );
    const [fixed, rotate] = root.querySelector(".lens").children;
    fixed.onclick = rotate.onclick = e => {
      const next = e.currentTarget === rotate;
      if (free === next) return;
      cancelAnimationFrame(spring);
      free = next;
      fixed.ariaPressed = String(!free);
      rotate.ariaPressed = String(free);
      points.clear();
      held = start = null;
      $(".throwZone")?.remove();
      if (free) return;
      const { x, y, zoom } = state, begin = performance.now();
      function step(now) {
        if (state !== orbitState) return;
        const r = quietView.matches ? 0 : (1 - clip((now - begin) / 460)) ** 3;
        Object.assign(state, { x: x*r, y: y*r, zoom: 1+(zoom-1)*r });
        studio.invalidate();
        if (r) spring = requestAnimationFrame(step);
      }
      spring = requestAnimationFrame(step);
    };
    const large = document.createElement("button");
    state.large = false;
    fit();
    root.classList.remove("wide");
    large.textContent = "双排大牌";
    large.className = "enlarge";
    large.onclick = () => {
      state.large = !state.large;
      large.textContent = state.large ? "改单行" : "双排大牌";
      root.classList.toggle("wide", state.large);
      fit();
      studio.invalidate();
    };
    const sort = document.createElement("button");
    const label = () => {
      sort.ariaPressed = String(autoSort);
      sort.textContent = "自动排序" + (autoSort ? "开" : "关");
    };
    label();
    sort.onclick = () => {
      if (M.mode === "end") return;
      autoSort = !autoSort;
      try { localStorage.setItem("mj.sort",autoSort ? "on" : "off"); } catch {}
      label();
      arrange();
      if (M.mode === "deal") studio.invalidate();
      else showM();
    };
    fixed.parentNode.append(large,sort);
  }
  function release() {
    if (!page)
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
    if (!free || (!page && root.scrollHeight > innerHeight)) return;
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
  let lastTap;
  root.onpointerdown = (e) => {
    if (e.button || e.target.closest("button,.talk,.commands")) return;
    if(window.FxService?.active && document.querySelector("canvas[data-fx]")){FxService.active.skip();lastTap=null;return}
    clearTimeout(resetId);
    points.set(e.pointerId, e);
    root.setPointerCapture(e.pointerId);
    if (points.size > 1) {
      held = start = null;
      lastTap = null;
      $(".throwZone")?.remove();
      dist = span();
      zoom = state.zoom;
      return;
    }
    let k =
      page && M.mode === "play" && !M.auto
        ? studio.ray(e.clientX, e.clientY)
        : undefined;
    start = { centers:k==null?[]:studio.rowCenters(k), window:$(".commands"), x: e.clientX, y: e.clientY, k, X: state.x, Y: state.y };
  };
  root.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    points.set(e.pointerId, e);
    if (points.size > 1) {
      if (!free) return;
      state.zoom = clip((zoom * span()) / dist, 0.8, page ? 1.59 : 1.22);
      studio.invalidate();
      return;
    }
    if (!start) return;
    let dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < (e.pointerType==="touch"?11:7)) return;
    start.moved = true;
    lastTap = null;
    if (start.k != null) {
      if(start.window!==$(".commands"))return;
      if(start.centers.length && Math.abs(dy)<28 && Math.abs(dx)>7){
        const next=start.centers.reduce((a,b)=>Math.abs(a.x-e.clientX)<Math.abs(b.x-e.clientX)?a:b).k;
        if(next!=null && (!M.ready[0]||next===M.drawIndex)){
          start.k=next;start.slide=true;start.x=e.clientX;
          dx=0;
        }
      }
      held = { k:start.k, dx:start.slide?0:dx, dy };
      if (!$(".throwZone"))
        root.insertAdjacentHTML("beforeend", '<div class="throwZone"></div>');
      $(".throwZone").textContent = dy < -48 ? "松手出牌" : "向上拖动出牌";
    } else {
      if (!free) return;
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
    if (cancel) lastTap = null;
    $(".throwZone")?.remove();
    if(!cancel && page && start && start.window===$(".commands") && !M.auto && !modal.open){
      if(M.mode==="ask" && e.pointerType==="touch" && !start.moved && M.options.includes("碰")){
        if(lastTap && lastTap.window===start.window && e.timeStamp-lastTap.time<420 &&
           Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<35){
          lastTap=null;playMotion("碰");
        }else lastTap={...start,time:e.timeStamp};
      }else if(M.mode==="play"){
      if (held && held.dy < -48 && (!M.ready[0]||held.k===M.drawIndex)) drop(0, held.k, held);
      else if(start.slide){M.sel=start.k;showM()}
      else if (!start.moved) {
        if (start.k != null) pick(start.k);
        else if (M.sel >= 0) {
          M.sel = -1;
          showM();
        }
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
