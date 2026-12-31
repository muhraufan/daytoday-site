// Today as a card (index.html #share): one sheet of paper that starts as Today, with its words and a
// photo on it, and turns into the card the app shares. The words fold into their stickers, the sky
// settles into a band, and "daytoday" comes in at the foot. On the card, a tap on a sticker turns it
// over to its words, and a tap on a photo puts it on the card, as in the app (design/today-card.md).

import { palette, css, blend, FEELING_GLYPH } from "./color.js?v=141e08e7f6";
import { glyphSVG, stickerSVG, reduceMotion, weatherWord, SETTLE, OUT } from "./sentence.js?v=141e08e7f6";
import { T } from "./i18n.js?v=141e08e7f6";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Two free photos (CC0), cut out with Vision and given the app's white rim by web/tools/photo_sticker.py:
// "Pot plant" by Yu-Chan Chen, flickr.com/photos/73080909@N03/14564004742 (its wooden stand trimmed off)
// "Croissant" by Petr Kratochvil, commons.wikimedia.org/wiki/File:Croissant-Petr_Kratochvil.jpg
const PHOTOS = [
  { src: "/assets/photo-bonsai.webp", w: 473, h: 383, tilt: -5 },
  { src: "/assets/photo-croissant.webp", w: 473, h: 240, tilt: 6 },
];

const G = T.grammar;
const sp = G.spaced ? " " : "";
const split = (s) => (G.spaced ? s.split(" ").filter(Boolean) : [s]);

// The blank sticker by the +, with its curl and a camera (Photos/PhotoCanvas.swift).
const BLANK = `<svg viewBox="0 0 58 58" aria-hidden="true">
  <path d="M9 0H49Q58 0 58 9V40.6L40.6 58H9Q0 58 0 49V9Q0 0 9 0Z" fill="#fff"/>
  <path d="M14.4 6H43.6Q52 6 52 14.4V38.2L38.2 52H14.4Q6 52 6 43.6V14.4Q6 6 14.4 6Z" fill="none" stroke="#1F1B16" stroke-opacity=".38" stroke-width="1.6" stroke-dasharray="3.5 3"/>
  <path d="M58 40.6Q41.5 41.5 40.6 58Z" fill="#EFE8DC"/></svg>${glyphSVG("camera", 2)}`;

function markup(feeling) {
  const lead = (s) => split(s).map((w) => `<span class="fl lead">${esc(w)}</span>`).join(sp);
  const punct = (p) => `<span class="fl lead">${p}</span>`;
  const { intentions, remembers } = T.demo.card;
  const thing = (it) => `<button type="button" class="th${it.done ? " is-done" : ""}" data-id="${it.id}" aria-label="${esc(it.text)}">`
    + `<span class="fl art"><span class="own">${stickerSVG(it.glyph)}</span>${it.done ? `<span class="tick">${stickerSVG("check")}</span>` : ""}</span>`
    + `<span class="words"><span class="words-t">${esc(it.text)}</span>${it.done ? `<span class="label-tick">${stickerSVG("check")}</span>` : ""}</span></button>`;
  const list = (items) => items.map((it, i) => {
    const last = i === items.length - 1;
    const time = it.time ? `${sp}${G.timeWord ? `<span class="fl lead">${G.timeWord}</span>${sp}` : " "}<b class="fl time">${T.time(it.time).replace(" ", "&nbsp;")}</b>` : "";
    const comma = !last && (!G.and || items.length > 2) ? punct(G.comma) : "";
    const and = G.and && i === items.length - 2 ? `${sp}<span class="fl lead">${G.and}</span>` : "";
    // A thing and the mark after it stay on one line.
    return `<span class="nw">${thing(it)}${time ? "" : comma + (last ? punct(G.stop) : "")}</span>${time}${time ? comma + (last ? punct(G.stop) : "") : ""}${and}`;
  }).join(sp);
  return `
    <div class="tc-sky" aria-hidden="true"></div>
    <div class="tc-top"><p class="tc-date"></p><button type="button" class="tc-share" aria-label="${T.share.shareToday}">${glyphSVG("share", 1.8)}</button></div>
    <p class="tc-sent">${lead(T.s.wokeUp)}${sp}<span class="nw"><span class="fl tcw"><span class="tcw-g">${glyphSVG(FEELING_GLYPH[feeling], 2.6)}</span><b>${weatherWord(feeling)}</b></span>${punct(G.stop)}</span>${sp}${lead(T.s.want)}${sp}${list(intentions)}${sp}${lead(T.s.dontForget)}${sp}${list(remembers)}</p>
    <div class="tc-photos">${PHOTOS.map((p, i) => `<button type="button" class="photo fl" data-photo="${i}" style="--tilt:${p.tilt}deg" hidden><img src="${p.src}" width="${p.w}" height="${p.h}" alt="" draggable="false"></button>`).join("")}
      <button type="button" class="tc-blank fl" aria-label="${T.share.addPhoto}">${BLANK}</button></div>
    <div class="tc-foot"><svg viewBox="0 0 624 646" aria-hidden="true"><use href="#mark"/></svg><span lang="en">daytoday</span></div>`;
}

export function initCard({ page, onFeeling }) {
  const section = document.querySelector("[data-share]");
  if (!section || !T.demo.card) return;
  const card = section.querySelector("[data-card]");
  const hint = section.querySelector("[data-card-hint]");
  const chips = [...section.querySelectorAll("[data-show]")];
  card.innerHTML = markup(page.feeling);
  const $ = (s) => card.querySelector(s), $$ = (s) => [...card.querySelectorAll(s)];
  const photos = $$(".photo"), blank = $(".tc-blank"), share = $(".tc-share");
  $(".tc-date").textContent = T.day(new Date());

  const state = { show: "today", added: 0, open: null, busy: false, next: null, touched: false };
  const isCard = () => state.show !== "today";

  // One move at a time. A tap in the middle of one waits its turn, and the last tap wins, as in the app.
  async function move(run) {
    if (state.busy) { state.next = run; return; }
    state.busy = true;
    await run();
    state.busy = false;
    const next = state.next;
    state.next = null;
    if (next) await move(next);
  }
  // Reduce Motion: nothing moves, the new state fades in.
  const fadeIn = (...els) => els.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease" }));

  function paintSky() {
    const p = palette(page.feeling);
    $(".tc-sky").style.background = `radial-gradient(85% 90% at 0% 100%, ${css(p.leftDeep)}, transparent 72%),
      radial-gradient(85% 90% at 100% 100%, ${css(p.rightDeep)}, transparent 72%),
      linear-gradient(to top, ${css(blend(p.glow, p.glow, 0.5))}, transparent 95%)`;
  }
  paintSky();
  onFeeling((f) => {
    paintSky();
    $(".tcw-g").innerHTML = glyphSVG(FEELING_GLYPH[f], 2.6);
    $(".tcw b").textContent = weatherWord(f);
    fit();
  });

  // The sentence steps down until it and the photos clear the foot, as the app's card does. Here one size has
  // to fit whichever sticker is turned over, so a turn never changes the size of everything else.
  let fitted = "";
  const lay = (open) => $$(".th").forEach((th) => th.classList.toggle("is-open", th.dataset.id === open));
  function fit() {
    if (!card.offsetWidth) return;
    const key = [state.show, state.added, page.feeling, card.offsetWidth, document.fonts?.status].join();
    if (key === fitted) return;
    fitted = key;
    const room = $(".tc-foot").offsetTop - card.offsetWidth * 0.03;
    const bottom = () => { const p = $(".tc-photos"); return p.offsetTop + p.offsetHeight; };
    let k = 1;
    card.style.setProperty("--k", k);
    for (const open of isCard() ? [null, ...$$(".th").map((th) => th.dataset.id)] : [null]) {
      lay(open);
      while (bottom() > room && k > 0.62) card.style.setProperty("--k", (k *= 0.94).toFixed(3));
    }
    lay(state.open);
  }

  function sync() {
    card.dataset.show = state.show;
    card.classList.toggle("is-card", isCard());
    chips.forEach((c) => c.setAttribute("aria-pressed", c.dataset.show === state.show));
    hint.textContent = isCard() ? T.share.hintCard : T.share.hintToday;
    share.tabIndex = isCard() ? -1 : 0;
    $$(".th").forEach((th) => {
      th.classList.toggle("is-open", state.open === th.dataset.id);
      th.tabIndex = isCard() ? 0 : -1;
      th.setAttribute("aria-pressed", state.open === th.dataset.id);
    });
    photos.forEach((p, i) => {
      p.hidden = i >= state.added;
      if (isCard()) { p.style.translate = ""; p.setAttribute("aria-pressed", p.classList.contains("is-on")); }
      else p.removeAttribute("aria-pressed");
      p.setAttribute("aria-label", T.share.photo(i + 1, state.added));
    });
    blank.hidden = isCard() || state.added >= PHOTOS.length;
    fit();
  }

  // ---- Moving between two layouts: every piece glides and grows from where it was ----

  const seen = (el) => el.offsetParent !== null && el.offsetWidth > 0;
  function morph(change, { duration = 560 } = {}) {
    if (!card.offsetWidth) { change(); return Promise.resolve(); }
    const box = card.getBoundingClientRect();
    const first = new Map($$(".fl").filter(seen).map((el) => [el, el.getBoundingClientRect()]));
    const words = $$(".words").filter(seen).map((el) => ({ el, r: el.getBoundingClientRect(), font: getComputedStyle(el).fontSize }));
    $$(".fl").forEach((el) => el.getAnimations().forEach((a) => a.id === "morph" && a.cancel()));
    change();
    const to = card.getBoundingClientRect();
    const runs = [];
    const run = (el, frames, opts) => { const a = el.animate(frames, opts); a.id = "morph"; runs.push(a.finished.catch(() => {})); };
    for (const el of $$(".fl").filter(seen)) {
      const a = first.get(el), b = el.getBoundingClientRect();
      if (!a) { run(el, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { duration: 420, easing: SETTLE, fill: "backwards", delay: 120 }); continue; }
      const dx = (a.left - box.left) - (b.left - to.left), dy = (a.top - box.top) - (b.top - to.top), k = a.height / b.height;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(k - 1) < 0.01) continue;
      run(el, [{ transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transformOrigin: "0 0", transform: "none" }], { duration, easing: SETTLE });
    }
    // Words that have gone fold into the sticker beside them; words that are back come out of it.
    const still = new Set($$(".words").filter(seen));
    for (const { el, r, font } of words) {
      if (still.has(el)) continue;
      const g = el.querySelector(".words-t").cloneNode(true);
      g.className = `ghost${el.closest(".is-done") ? " is-done" : ""}`;
      g.style.cssText = `left:${r.left - box.left}px;top:${r.top - box.top}px;font-size:${font};line-height:${r.height}px`;
      card.append(g);
      g.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-.5em) scaleX(.4)" }], { duration: 260, easing: OUT, fill: "forwards" }).onfinish = () => g.remove();
    }
    for (const el of still) if (!words.some((w) => w.el === el)) {
      run(el, [{ opacity: 0, transform: "translateX(-.4em)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: OUT, delay: 200, fill: "backwards" });
    }
    return Promise.all(runs);
  }

  const show = (next) => move(async () => {
    if (next === state.show) return;
    if (next !== "today" && !state.added) state.added = PHOTOS.length;
    const resize = next === "story" || state.show === "story";
    if (reduceMotion.matches) {
      state.show = next; if (next === "today") state.open = null;
      sync();
      fadeIn($(".tc-sky"), $(".tc-sent"), $(".tc-photos"));
    } else if (resize) {
      // Post and Story are two shapes: the preview crossfades, as in the app.
      await card.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.98 }], { duration: 120, easing: OUT, fill: "forwards" }).finished;
      state.show = next; if (next === "today") state.open = null;
      sync();
      card.getAnimations().forEach((a) => a.cancel());
      await card.animate([{ opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1 }], { duration: 230, easing: OUT }).finished;
    } else {
      const done = morph(() => { state.show = next; state.open = null; sync(); });
      await Promise.race([done, wait(420)]);
    }
  });

  // ---- On the card: a sticker turns over to its words ----

  // The app's turn (design/today-card.md §4): edge-on in 0.16 s, everything changes in that frame, then up
  // again in 0.16 s. What moves along its own line slides. What changes line dims, jumps edge-on and comes
  // back. What only goes up or down (the photos) slides into empty room: down in the fold, up in the unfold.

  const FOLD = 160, EDGE = "cubic-bezier(.5, 0, .75, 0)", UP = "cubic-bezier(.2, .8, .2, 1)", ACROSS = "cubic-bezier(.77, 0, .175, 1)";
  const thing = (id) => card.querySelector(`.th[data-id="${id}"]`);
  const side = (id, open) => thing(id).querySelector(open ? ".words" : ".art");
  const places = () => new Map($$(".fl").filter(seen).map((el) => { const r = el.getBoundingClientRect(); return [el, { x: r.left, y: r.top, h: r.height }]; }));

  const turn = (id) => move(async () => {
    if (!isCard()) return;
    const last = state.open, next = last === id ? null : id;
    if (reduceMotion.matches) {
      state.open = next; sync();
      fadeIn(...[last, next].filter(Boolean).map((x) => side(x, x === next)));
      return;
    }
    const turning = [last, next].filter(Boolean).map((x) => [x, x === last]);

    // Where everything is, and where it will be: both read before anything is drawn.
    $$(".fl").forEach((el) => el.getAnimations().forEach((m) => m.id === "morph" && m.cancel()));
    const before = places();
    lay(next);
    const after = places();
    lay(last);
    const dim = [], along = [], down = [], up = [];
    // Only words on a turned thing's own line slide sideways; on other lines they'd cross the words landing there.
    const lines = turning.map(([x]) => { const r = thing(x).getBoundingClientRect(); return [r.top, r.bottom]; });
    const beside = (p) => lines.some(([t, b]) => p.y + p.h / 2 > t && p.y + p.h / 2 < b);
    for (const [el, a] of before) {
      const b = after.get(el);
      if (!b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, sized = Math.abs(b.h - a.h) > 1;
      if (sized || (Math.abs(dy) > 1 && Math.abs(dx) > 1)) dim.push(el);
      else if (Math.abs(dy) > 1) (dy > 0 ? down : up).push([el, dy]);
      else if (Math.abs(dx) > 1) beside(a) ? along.push([el, dx]) : dim.push(el);
    }

    const play = (el, frames, easing) => el.animate(frames, { duration: FOLD, easing, fill: "both" });
    const all = (runs) => Promise.all(runs.map((a) => a.finished));
    const tip = (deg) => `perspective(${card.offsetWidth * 0.9}px) rotateY(${deg}deg)`;
    const fold = [
      ...turning.map(([x, open]) => play(side(x, open), [{ transform: tip(0) }, { transform: tip(90) }], EDGE)),
      ...dim.map((el) => play(el, [{ opacity: 1 }, { opacity: 0.35 }], EDGE)),
      ...down.map(([el, dy]) => play(el, [{ transform: "none" }, { transform: `translateY(${dy}px)` }], ACROSS)),
    ];
    await all(fold);
    fold.forEach((a) => a.cancel());
    state.open = next;
    sync();
    const unfold = [
      ...turning.map(([x, open]) => play(side(x, !open), [{ transform: tip(-90) }, { transform: tip(0) }], UP)),
      ...dim.map((el) => play(el, [{ opacity: 0.35 }, { opacity: 1 }], OUT)),
      ...along.map(([el, dx]) => play(el, [{ transform: `translateX(${-dx}px)` }, { transform: "none" }], UP)),
      ...up.map(([el, dy]) => play(el, [{ transform: `translateY(${-dy}px)` }, { transform: "none" }], ACROSS)),
    ];
    await all(unfold);
    unfold.forEach((a) => a.cancel());
  });

  // ---- Photos ----

  function addPhoto() {
    if (state.added >= PHOTOS.length) return;
    const el = photos[state.added];
    if (reduceMotion.matches) { state.added += 1; sync(); fadeIn(el); return; }
    morph(() => { state.added += 1; sync(); }, { duration: 420 });
    el.getAnimations().forEach((a) => a.cancel());
    // It's pressed on: a little big and crooked, then flat.
    el.animate([{ opacity: 0, scale: 1.7, rotate: "14deg" }, { opacity: 1, scale: 0.95, rotate: "-2deg", offset: 0.6 }, { opacity: 1, scale: 1, rotate: "0deg" }], { duration: 460, easing: "cubic-bezier(.3, .7, .3, 1)" });
  }
  function toggle(p) {
    const on = p.classList.toggle("is-on");
    p.setAttribute("aria-pressed", on);
    if (on && !reduceMotion.matches) p.animate([{ scale: 1.06 }, { scale: 0.99, offset: 0.6 }, { scale: 1 }], { duration: 320, easing: OUT });
  }
  // On Today a photo goes where you drag it, inside the page.
  for (const p of photos) {
    let from = null;
    p.addEventListener("pointerdown", (e) => {
      if (isCard()) return;
      const [x = 0, y = 0] = (p.style.translate || "0 0").split(" ").map(parseFloat);
      const b = p.getBoundingClientRect(), c = card.getBoundingClientRect();
      from = { px: e.clientX, py: e.clientY, x, y, minX: x - (b.left - c.left), maxX: x + (c.right - b.right), minY: y - (b.top - c.top), maxY: y + (c.bottom - b.bottom) };
      p.setPointerCapture(e.pointerId);
      p.classList.add("is-held");
    });
    p.addEventListener("pointermove", (e) => {
      if (!from) return;
      const x = Math.min(from.maxX, Math.max(from.minX, from.x + e.clientX - from.px)), y = Math.min(from.maxY, Math.max(from.minY, from.y + e.clientY - from.py));
      p.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    for (const end of ["pointerup", "pointercancel"]) p.addEventListener(end, () => { from = null; p.classList.remove("is-held"); });
  }

  // ---- Taps ----

  const touch = () => { state.touched = true; };
  section.addEventListener("pointerdown", (e) => { if (e.target.closest("[data-card], [data-card-chips]")) touch(); }, true);
  card.addEventListener("click", (e) => {
    touch();
    if (e.target.closest(".tc-share")) return void show("post");
    if (e.target.closest(".tc-blank")) return void addPhoto();
    if (!isCard()) return;
    const th = e.target.closest(".th"), ph = e.target.closest(".photo");
    if (th) turn(th.dataset.id);
    else if (ph) toggle(ph);
  });
  chips.forEach((c) => c.addEventListener("click", () => { touch(); show(c.dataset.show); }));

  // ---- Once, as it comes into view: two photos land, then today becomes the card ----

  photos[0].classList.add("is-on"); // the other waits for a tap
  if (reduceMotion.matches) { state.added = PHOTOS.length; state.show = "post"; }
  sync();
  new ResizeObserver(fit).observe(card);
  document.fonts?.ready.then(fit);
  if (reduceMotion.matches) return;
  new IntersectionObserver(async (entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const step = async (ms, fn) => { await wait(ms); if (state.touched) return false; await fn(); return true; };
    if (state.added === 0) await step(500, addPhoto);
    if (state.added === 1) await step(650, addPhoto);
    if (!await step(1700, () => { share.classList.add("is-pressed"); })) { share.classList.remove("is-pressed"); return; }
    await wait(180);
    share.classList.remove("is-pressed");
    if (state.touched) return;
    await show("post");
    await step(1500, () => turn(T.demo.card.intentions[1].id));
  }, { threshold: 0.6 }).observe(card);
}
