// What early users said, as a canvas you drag around (like a Figma board).
// Without this script the replies stay a plain grid (styles.css .voice-grid), so nothing is lost.
//
// - Layout: the long first reply sits in the middle; the rest spiral out from it in order,
//   each placed at the first spot where it touches nothing (measured, so every language fits).
// - Drag with a mouse or a finger, with momentum, and a rubber band at the edges.
//   On a touchscreen only sideways drags move the board (touch-action: pan-y), so a vertical
//   swipe still scrolls the page; the board is laid out wide and short there to fit.
// - A trackpad's sideways scroll (or shift + wheel) pans too; a plain vertical wheel scrolls the page.
// - Keyboard: the arrow keys pan the focused board, and tabbing to a name brings its bubble into view.
// - Replies pop in as they come into view (the reveal observer in main.js), from the middle outwards.
//   On the first look, once they're in, the board peeks sideways and back, to show it moves.

const root = document.querySelector("[data-voices]");
if (root) init(root);

function init(view) {
  const board = view.querySelector(".voice-grid");
  const all = [...board.querySelectorAll(".voice")];
  const lead = board.querySelector(".voice-lead");
  let cards = all;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  view.classList.add("is-on");
  view.tabIndex = 0;
  view.setAttribute("role", "region");
  const dots = document.createElement("div");  // the dot grid, its own layer
  dots.className = "voice-dots";
  dots.setAttribute("aria-hidden", "true");
  view.prepend(dots);

  let W = 0, H = 0;            // the view
  let bw = 0, bh = 0;          // the board
  let x = 0, y = 0;            // the board's offset in the view
  let raf = 0, vx = 0, vy = 0;

  // ---- layout ----
  function layout() {
    W = view.clientWidth;
    const touch = coarse.matches || W < 700;
    // on a phone the long first reply is taller than the canvas: it reads in full above it instead
    if (lead) {
      if (touch && lead.parentNode === board) { view.before(lead); lead.classList.add("voice-lead-out"); lead.style.left = lead.style.top = ""; }
      if (!touch && lead.parentNode !== board) { board.prepend(lead); lead.classList.remove("voice-lead-out"); lead.style.left = lead.style.top = ""; }
    }
    cards = touch ? all.filter((c) => c !== lead) : all;
    // on a desktop it fills the window below the header (about 72px), less a little room
    const maxH = touch ? Math.min(innerHeight * 0.68, 560) : Math.min(Math.max(innerHeight - 96, 560), 920);
    const sizes = cards.map((c) => [c.offsetWidth, c.offsetHeight]);
    // fill a rectangle of the right shape, growing it until every reply fits
    const gx = touch ? 18 : 34, gy = touch ? 22 : 40;
    const area = sizes.reduce((s, [w, h]) => s + (w + gx) * (h + gy), 0) / 0.6;
    let rh = touch ? maxH - 56 : Math.sqrt(area / 2.1), rw = area / rh;
    rw = Math.max(rw, sizes[0][0] + 2 * gx);
    let placed, box;
    for (let k = 0; k < 30; k++) {
      ({ placed, box } = place(sizes, rw, rh, gx, gy));
      if (placed) break;
      rw *= 1.07; if (!touch) rh *= 1.04;
    }
    const pad = touch ? 28 : 90;
    bw = box.w + pad * 2;
    bh = box.h + pad * 2;
    H = touch ? Math.min(maxH, bh) : Math.min(maxH, bh);
    view.style.height = H + "px";
    board.style.width = bw + "px";
    board.style.height = bh + "px";
    placed.forEach(([px, py], i) => {
      cards[i].style.left = px - box.x + pad + "px";
      cards[i].style.top = py - box.y + pad + "px";
      // the entrance ripples out from the middle
      cards[i].style.setProperty("--d", Math.min(7, Math.hypot(px + sizes[i][0] / 2, py + sizes[i][1] / 2) / 230).toFixed(2));
    });
    // start with the first reply in the middle of the view
    const [lx, ly] = placed[0];
    x = W / 2 - (lx - box.x + pad + sizes[0][0] / 2);
    y = H / 2 - (ly - box.y + pad + sizes[0][1] / 2);
    if (bh <= H) y = (H - bh) / 2;
    [x, y] = [clampX(x), clampY(y)];
    apply();
  }

  // in order, from the middle outwards along a spiral shaped like the rectangle (rw × rh, centred on 0);
  // each reply goes at the first spot inside it where it touches nothing. null if one doesn't fit.
  function place(sizes, rw, rh, gx, gy) {
    const rects = [], sx = rw / rh, L = -rw / 2, T = -rh / 2;
    for (const [i, [w, h]] of sizes.entries()) {
      let spot = null;
      if (i === 0) spot = [-w / 2, -h / 2];
      else for (let t = 0.3; t < 1400 && !spot; t += 0.04) {
        const r = 9 * t;
        const rx = Math.cos(t) * r * sx - w / 2, ry = Math.sin(t) * r - h / 2;
        if (Math.abs(Math.cos(t) * r * sx) > rw && Math.abs(Math.sin(t) * r) > rh) break;  // past every corner
        if (rx < L || ry < T || rx + w > -L || ry + h > -T) continue;
        if (!rects.some(([ax, ay, aw, ah]) => rx < ax + aw + gx && rx + w + gx > ax && ry < ay + ah + gy && ry + h + gy > ay)) spot = [rx, ry];
      }
      if (!spot) return { placed: null };
      rects.push([...spot, w, h]);
    }
    const x0 = Math.min(...rects.map((r) => r[0])), y0 = Math.min(...rects.map((r) => r[1]));
    const x1 = Math.max(...rects.map((r) => r[0] + r[2])), y1 = Math.max(...rects.map((r) => r[1] + r[3]));
    return { placed: rects.map((r) => [r[0], r[1]]), box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
  }

  // ---- moving ----
  const minX = () => Math.min(0, W - bw), minY = () => Math.min(0, H - bh);
  const clampX = (v) => (bw <= W ? (W - bw) / 2 : Math.min(0, Math.max(minX(), v)));
  const clampY = (v) => (bh <= H ? (H - bh) / 2 : Math.min(0, Math.max(minY(), v)));
  // past an edge the board gives, less the further you pull (iOS's curve), and springs back.
  // unrubber turns a stretched position back into the finger's, so catching it mid-bounce doesn't jump.
  const give = (d, D) => (1 - 1 / ((d * 0.55) / D + 1)) * D;
  const ungive = (r, D) => (D / 0.55) * (1 / (1 - Math.min(r / D, 0.98)) - 1);
  const rubber = (v, lo, hi, D) => (v > hi ? hi + give(v - hi, D) : v < lo ? lo - give(lo - v, D) : v);
  const unrubber = (v, lo, hi, D) => (v > hi ? hi + ungive(v - hi, D) : v < lo ? lo - ungive(lo - v, D) : v);
  const hiX = () => (bw <= W ? clampX(0) : 0), hiY = () => (bh <= H ? clampY(0) : 0);

  function apply() {
    board.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    dots.style.transform = `translate3d(${(((x % 26) + 26) % 26).toFixed(1)}px, ${(((y % 26) + 26) % 26).toFixed(1)}px, 0)`;
  }

  // a throw coasts to a stop; past an edge, a spring (critically damped, so no wobble) takes over
  // and carries the throw's speed into the bounce. All in px and ms, in 4 ms steps.
  const FRICTION = 0.9965, K = 0.00026, C = 2 * Math.sqrt(K);
  const axis = (p, v, target, h) => {
    if (p !== target) { v += (K * (target - p) - C * v) * h; p += v * h; }
    else { v *= Math.pow(FRICTION, h); p += v * h; }
    return [p, v];
  };
  function glide() {
    cancelAnimationFrame(raf);
    let last = performance.now();
    const step = (now) => {
      let dt = Math.min(64, now - last); last = now;
      while (dt > 0) {
        const h = Math.min(4, dt); dt -= h;
        [x, vx] = axis(x, vx, clampX(x), h);
        [y, vy] = axis(y, vy, clampY(y), h);
      }
      const tx = clampX(x), ty = clampY(y);
      const still = Math.abs(vx) < 0.01 && Math.abs(vy) < 0.01;
      if (still && Math.abs(tx - x) < 0.4 && Math.abs(ty - y) < 0.4) { x = tx; y = ty; vx = vy = 0; apply(); return; }
      if (still && x === tx && y === ty) { vx = vy = 0; apply(); return; }
      apply();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function panTo(nx, ny) {  // smoothly, for the keyboard
    cancelAnimationFrame(raf);
    const sx = x, sy = y, tx = clampX(nx), ty = clampY(ny), t0 = performance.now(), dur = reduce.matches ? 0 : 280;
    const step = (now) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 4);
      x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; apply();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // ---- dragging ----
  let drag = null, moved = false, held = null;
  view.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf);
    // caught mid-bounce: start from where the finger would be, so the board stays put under it
    const ox = unrubber(x, minX(), hiX(), W), oy = unrubber(y, minY(), hiY(), H);
    drag = { id: e.pointerId, px: e.clientX, py: e.clientY, ox, oy, hist: [[e.timeStamp, e.clientX, e.clientY]] };
    moved = false;
  });
  view.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // the button was let go outside the view before the drag began: never follow a loose mouse
    if (e.pointerType === "mouse" && !(e.buttons & 1)) return end(e);
    if (!moved && Math.hypot(e.clientX - drag.px, e.clientY - drag.py) < 6) return;
    if (!moved) {
      moved = true;
      cancelAnimationFrame(raf);  // nothing else moves the board while a hand holds it
      view.setPointerCapture(e.pointerId);
      view.classList.add("is-dragging", "was-dragged");
      // the reply you grabbed stays lifted in your hand, rather than dropping as the drag starts
      held = board.querySelector(".voice:hover");
      held?.classList.add("is-held");
      // start from here, so the board doesn't leap the 6px it took to tell a drag from a click
      drag.px = e.clientX; drag.py = e.clientY;
    }
    const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
    x = rubber(drag.ox + dx, minX(), hiX(), W);
    y = e.pointerType === "touch" ? y : rubber(drag.oy + dy, minY(), hiY(), H);
    drag.hist.push([e.timeStamp, e.clientX, e.clientY]);
    if (drag.hist.length > 12) drag.hist.shift();
    apply();
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    view.classList.remove("is-dragging");
    held?.classList.remove("is-held"); held = null;
    // the speed of the last 100 ms only: drag, stop, let go, and the board stays where it is
    const h = drag.hist.filter((s) => e.timeStamp - s[0] < 100), a = h[0], b = h[h.length - 1];
    const dt = h.length > 1 ? b[0] - a[0] : 0, fresh = h.length > 1 && e.timeStamp - b[0] < 50;
    const thrown = moved && fresh && dt > 0 && e.type === "pointerup";
    vx = thrown ? (b[1] - a[1]) / dt : 0;
    vy = thrown && e.pointerType !== "touch" ? (b[2] - a[2]) / dt : 0;
    const cap = 2.6, sp = Math.hypot(vx, vy);  // px per ms: a hard throw goes a fair way, not off the end
    if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
    if (reduce.matches) vx = vy = 0;
    drag = null;
    glide();
  };
  view.addEventListener("pointerup", end);
  view.addEventListener("pointercancel", end);
  // a drag that ends on a name doesn't open the post
  view.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  view.addEventListener("dragstart", (e) => e.preventDefault());

  // sideways trackpad scrolling, or shift + wheel
  // a gesture that starts sideways stays sideways until it pauses, so its wobble and momentum
  // never flip between panning the board and scrolling the page
  let wheelUntil = 0, wheelSide = false;
  view.addEventListener("wheel", (e) => {
    if (e.ctrlKey || drag) return;  // pinch zoom; or a hand is already on the board
    const now = e.timeStamp;
    if (now > wheelUntil) wheelSide = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2 || e.shiftKey;
    wheelUntil = now + 160;
    if (!wheelSide) return;
    e.preventDefault();
    cancelAnimationFrame(raf);
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? W : 1;
    x = clampX(x - unit * (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX));
    view.classList.add("was-dragged");
    apply();
  }, { passive: false });

  // ---- keyboard ----
  view.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!k || e.target !== view) return;
    e.preventDefault();
    panTo(x + k[0] * W * 0.4, y + k[1] * H * 0.4);
  });
  view.addEventListener("focusin", (e) => {
    const card = e.target.closest(".voice");
    // only for the keyboard: a mouse press on a name focuses it too, and must not pan the board
    if (!card || drag || !e.target.matches(":focus-visible")) return;
    view.scrollLeft = view.scrollTop = 0;  // focusing may scroll the clipped view itself
    const cx = card.offsetLeft + card.offsetWidth / 2, cy = card.offsetTop + card.offsetHeight / 2;
    panTo(W / 2 - cx, H / 2 - cy);
  });

  // ---- size ----
  let lastW = 0, timer = 0;
  const relayout = () => {
    if (view.clientWidth === lastW) return;
    lastW = view.clientWidth;
    layout();
  };
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(relayout, 120); }).observe(view);
  coarse.addEventListener("change", layout);
  // fonts change sizes: lay out again once they're in
  document.fonts?.ready.then(() => { lastW = 0; relayout(); });
  lastW = view.clientWidth;
  layout();

  // once a reply has come in, it answers hover at once (styles.css .is-settled)
  board.addEventListener("transitionend", (e) => {
    const c = e.target;
    if (c.classList?.contains("voice") && c.classList.contains("is-in") && (e.propertyName === "transform" || reduce.matches)) c.classList.add("is-settled");
  });

  // the ripple is for the first look; replies found later by dragging pop in at once
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    view.classList.add("is-seen");
    setTimeout(() => cards.forEach((c) => { if (!c.classList.contains("is-in")) c.style.setProperty("--d", "0"); }), 1800);
    setTimeout(peek, 2200);
  }, { threshold: 0.3 }).observe(view);

  // a nudge sideways and back, once, unless they've already found it moves (any grab cancels it)
  function peek() {
    if (reduce.matches || view.classList.contains("was-dragged") || drag || bw <= W) return;
    cancelAnimationFrame(raf);
    const x0 = x, dir = x0 - 70 >= minX() ? -1 : 1, t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.38 ? 1 - Math.pow(1 - k / 0.38, 3) : 1 - easeInOut((k - 0.38) / 0.62);
      x = x0 + dir * 70 * e; apply();
      if (k < 1) raf = requestAnimationFrame(step); else { x = x0; apply(); }
    };
    raf = requestAnimationFrame(step);
  }
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
}
