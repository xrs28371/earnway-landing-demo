const quietView = matchMedia("(prefers-reduced-motion: reduce)");
const clampView = (x, a, b) => Math.max(a, Math.min(b, x));
function orbit(root, node, state, draw, game, base, delay = 0) {
  const points = new Map(),
    exhibit = !game;
  let free = exhibit;
  let drag,
    span,
    startZ,
    spring,
    pending,
    blocked = 0;
  const manual = () =>
    Boolean(
      points.size ||
      performance.now() < blocked ||
      quietView.matches ||
      (spring && blocked > 0),
    );
  node.manual = manual;
  if (exhibit) {
    root.addEventListener(
      "click",
      (e) => {
        if (performance.now() < blocked) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
  }
  function take() {
    clearTimeout(pending);
    node.push?.cancel();
    cancelAnimationFrame(spring);
    spring = 0;
  }
  function glide(to, duration) {
    const from = { rot: state.rot, tilt: state.tilt, z: state.z },
      begin = performance.now();
    cancelAnimationFrame(spring);
    function step(now) {
      let u = quietView.matches ? 1 : clampView((now - begin) / duration, 0, 1);
      for (let k in from) state[k] = to[k] + (from[k] - to[k]) * (1 - u) ** 3;
      draw();
      spring = u < 1 ? requestAnimationFrame(step) : 0;
    }
    step(begin);
  }
  const home = { rot: 0, tilt: base, z: 1 };
  node.reset = () => {
    take();
    Object.assign(state, home);
    draw();
    blocked = 0;
  };
  node.adjust = (d) => {
    if (!free) return;
    take();
    state.z = clampView(state.z + d, 0.72, game?.max || 1.2);
    draw();
    blocked = performance.now() + 450;
  };
  function release() {
    if (exhibit) pending = setTimeout(() => glide(home, 590), 850);
  }
  draw();
  if (!exhibit) {
    const controls = document.createElement("div");
    controls.className = "lens";
    controls.innerHTML =
      '<button aria-pressed="true">固定视角</button><button aria-pressed="false" title="拖空处旋转，双指或滚轮缩放">3D 旋转</button>';
    root.append(controls);
    const [fixed, rotate] = controls.children;
    fixed.onclick = rotate.onclick = e => {
      const next = e.currentTarget === rotate;
      if (free === next) return;
      take();
      drag?.item?.cancel();
      points.clear();
      drag = null;
      window.turning = false;
      free = next;
      fixed.ariaPressed = String(!free);
      rotate.ariaPressed = String(free);
      if (!free) {
        state.rot = ((state.rot % 360 + 540) % 360) - 180;
        glide(home, 460);
      }
    };
  } else if (node.closest("dialog") && !quietView.matches) {
    pending = setTimeout(() => {
      if (
        !node.closest("dialog") ||
        !node.isConnected ||
        !modal.open ||
        manual()
      )
        return;
      state.rot = -36;
      state.tilt = 18;
      state.z = 0.83;
      draw();
      glide(home, 1900);
    }, delay);
  }
  function distance() {
    const [a, b] = points.values();
    return Math.max(
      5,
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    );
  }
  root.oncontextmenu = (e) => e.preventDefault();
  root.onwheel = (e) => {
    if ((e.target.closest("button") && !exhibit) || points.size) return;
    e.preventDefault();
    node.adjust(-Math.sign(e.deltaY) * 0.09);
    release();
  };
  root.onpointerdown = (e) => {
    if (
      e.button !== 0 ||
      (!exhibit && e.target.closest("button,select,.talk,.commands"))
    )
      return;
    if (free) take();
    points.set(e.pointerId, e);
    const item = game?.pick(e);
    root.setPointerCapture(e.pointerId);
    if (points.size > 1) {
      drag?.item?.cancel();
      drag = null;
      span = distance();
      startZ = state.z;
      return;
    }
    drag = {
      item,
      x: e.clientX,
      y: e.clientY,
      r: state.rot,
      t: state.tilt,
      hit: game?.hit(e),
    };
  };
  root.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    if (e.pointerType === "mouse" && !(e.buttons & 1)) return finish(e, true);
    points.set(e.pointerId, e);
    if (points.size >= 2) {
      if (!free) return;
      window.turning=true;
      state.z = clampView((startZ * distance()) / span, 0.72, game?.max || 1.2);
      draw();
      return;
    }
    if (!drag) return;
    const d = drag,
      x = e.clientX - d.x,
      y = e.clientY - d.y;
    if (!d.moved && Math.hypot(x, y) < 7) return;
    d.moved = true;
    if (!free && !d.item) return;
    window.turning=true;
    if (d.item) return d.item.move(e);
    if (!exhibit && d.hit != null && C.b[d.hit] !== ".") return;
    state.rot = exhibit ? clampView(d.r + x * 0.34, -44, 44) : d.r + x * 0.34;
    state.tilt = clampView(
      d.t - y * 0.26,
      exhibit ? -26 : 6,
      exhibit ? 32 : 62,
    );
    draw();
  };
  function finish(e, cancel) {
    if (!points.delete(e.pointerId) || points.size) return;
    window.turning=false;
    const d = drag;
    drag = null;
    if (!d) {
      blocked = performance.now() + 450;
      release();
      return;
    }
    if (cancel) {
      d.item?.cancel();
      release();
      return;
    }
    if (!d.moved) {
      game?.tap(d.hit);
      release();
      return;
    }

    if (d.item) return d.item.drop(e);
    blocked = performance.now() + 700;
    release();
  }
  root.onpointerup = (e) => finish(e, false);
  root.onpointercancel = root.onlostpointercapture = (e) => finish(e, true);
}
