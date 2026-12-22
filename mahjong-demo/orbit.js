const quietView = matchMedia("(prefers-reduced-motion: reduce)");
const clampView = (x, a, b) => Math.max(a, Math.min(b, x));
let lightView = false;
function monitorView() {
  let prev = performance.now(),
    slow = 0,
    good = 0;
  function sample(t) {
    const dt = t - prev;
    prev = t;
    if (!page) {
      setTimeout(() => requestAnimationFrame(sample), 350);
      return;
    }
    if (dt > 34 && dt < 600) {
      slow++;
      good = 0;
    } else if (dt > 0 && dt <= 24) {
      good++;
      slow = Math.max(0, slow - 1);
    }
    if (slow >= 6 || good >= 100) {
      lightView = slow >= 6;
      document.documentElement.classList.toggle("economy", lightView);
      slow = good = 0;
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
function orbit(root, node, state, draw, game, base, delay = 0) {
  const points = new Map(),
    exhibit = !game;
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
      (spring?.playState === "running" && blocked > 0),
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
    if (spring && spring.playState === "running") {
      const t = spring.currentTime / spring.effect.getTiming().duration;
      const frame = spring.effect.getComputedTiming().progress ?? t;
      for (const key of ["rot", "tilt", "z"])
        state[key] =
          spring.from[key] + (spring.to[key] - spring.from[key]) * frame;
      spring.cancel();
      draw();
    }
  }
  function glide(to, duration) {
    const from = { rot: state.rot, tilt: state.tilt, z: state.z },
      first = node.style.transform;
    Object.assign(state, to);
    draw();
    if (quietView.matches) return;
    spring = node.animate(
      [{ transform: first }, { transform: node.style.transform }],
      { duration, easing: "cubic-bezier(.22,.78,.28,1.08)" },
    );
    Object.assign(spring, { from, to });
  }
  const home = { rot: 0, tilt: base, z: 1 };
  node.reset = () => {
    take();
    Object.assign(state, home);
    draw();
    blocked = 0;
  };
  node.adjust = (d) => {
    take();
    state.z = clampView(state.z + d, 0.72, game?.max || 1.2);
    draw();
    blocked = performance.now() + 450;
  };
  function release() {
    if (exhibit || root.querySelector(".returnView")?.ariaPressed === "true")
      pending = setTimeout(
        () => {
          state.rot = (((state.rot % 360) + 540) % 360) - 180;
          glide({ ...home, z: exhibit ? 1 : state.z }, 590);
        },
        exhibit ? 850 : 380,
      );
  }
  draw();
  if (!exhibit) {
    const controls = document.createElement("div");
    controls.className = "lens";
    controls.innerHTML =
      '<button class="returnView" aria-pressed="false">保持视角</button><button title="视角复位">复位</button>';
    root.append(controls);
    const toggle = controls.firstChild;
    toggle.title = "切换松手后的视角 · 拖动旋转 · 双指或滚轮缩放";
    toggle.onclick = () => {
      const yes = toggle.ariaPressed !== "true";
      toggle.ariaPressed = String(yes);
      toggle.textContent = yes ? "自动回正" : "保持视角";
      clearTimeout(pending);
      release();
    };
    controls.lastChild.onclick = node.reset;
    if (!quietView.matches) {
      Object.assign(state, { rot: -24, tilt: base + 12, z: 0.78 });
      draw();
      glide(home, 1150);
    }
  } else if (node.closest("dialog") && !quietView.matches) {
    pending = setTimeout(() => {
      if (!node.isConnected || !modal.open || manual()) return;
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
    take();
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
      last: e,
      v: 0,
      w: 0,
      hit: game?.hit(e),
    };
  };
  root.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    points.set(e.pointerId, e);
    if (points.size >= 2) {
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
    if (d.item) return d.item.move(e);
    const dt = Math.max(12, e.timeStamp - d.last.timeStamp);
    d.v = clampView(((e.clientX - d.last.clientX) * 5) / dt, -14, 14);
    d.w = clampView(((d.last.clientY - e.clientY) * 4) / dt, -6, 6);
    d.last = e;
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
    if (e.timeStamp - d.last.timeStamp < 90 && !exhibit && !quietView.matches)
      glide(
        {
          rot: state.rot + d.v,
          tilt: clampView(state.tilt + d.w, 10, 59),
          z: state.z,
        },
        310,
      );
    release();
  }
  root.onpointerup = (e) => finish(e, false);
  root.onpointercancel = root.onlostpointercapture = (e) => finish(e, true);
}
function exhibit3D(node, delay = 0) {
  if (!node) return;
  const s = { rot: 0, tilt: 0, z: 1 };
  node.classList.add("exhibit");
  node.title = "拖动赏玩 · 双指缩放";
  orbit(
    node,
    node,
    s,
    () => {
      node.style.transform = `perspective(850px) rotateX(${s.tilt}deg) rotateY(${s.rot}deg) scale(${s.z})`;
    },
    null,
    0,
    delay,
  );
}
