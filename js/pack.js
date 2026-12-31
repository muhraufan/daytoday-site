// The Supporter Pack (index.html #supporter-pack): the five extras as tabs, each shown beside the list,
// and the palettes under it. A palette recolours the poster, the Lock Screen and the skies at once, as
// in the app. Palettes are the app's own (assets/skies.js), and so are the stickers and icons.

import { FEELINGS, FEELING_GLYPH, readPalette, swatch, css, blend } from "./color.js?v=141e08e7f6";
import { glyphSVG, stickerSVG, reduceMotion, weatherWord, OUT } from "./sentence.js?v=141e08e7f6";
import { SKIES } from "../assets/skies.js?v=141e08e7f6";
import { T } from "./i18n.js?v=141e08e7f6";

const SETS = Object.keys(SKIES);
const inSet = (set) => (f) => readPalette(SKIES[set][f]);
const dark = (set, f) => readPalette(SKIES[set][f]).isDark;

// The designer's sample month (brand/export/skies/poster-month-4x5.png): morning, evening. null = no sentence.
const MONTH = [["clear"], ["clear", "cloudy"], ["sunny"], ["cloudy"], ["clear"], ["clear"], ["sunny", "clear"],
  ["hazy"], ["clear"], ["cloudy", "rainy"], ["sunny", "clear"], ["rainy", "clear"], ["snowy"], null,
  ["hazy", "clear"], ["clear"], ["sunny"], ["stormy", "cloudy"], ["cloudy"], ["clear", "sunny"], ["snowy", "clear"],
  ["clear"], ["sunny"], ["clear", "sunny"], ["hazy"], ["clear"], null, ["sunny", "hazy"], ["clear"], ["cloudy", "clear"]];
// November 2026 starts on a Sunday, so the poster has no empty squares before the 1st.
const POSTER_STICKERS = ["cup", "videoCall", "book", "pizza", "laundry"];

const PACK_STICKERS = ("meeting videoCall presentation deadline chart briefcase checklist idea folder bug calculator note "
  + "bed bath cook vacuum sofa fridge candle bills diy clothes mailbox baking "
  + "puzzle headphones records film tickets karaoke pizza drinks party painting bowling campfire "
  + "walk swim tennis basketball golf hike yoga skate volleyball gym stopwatch trophy").split(" ");


const ICONS = ["original", "film", "ink", "earth", "sorbet", "rain", "storm", "snow"];
const ICON_NAME = { original: "classic", ink: "riso" }; // the names are keyed by palette
const ICON_OF = { classic: "original", film: "film", riso: "ink", earth: "earth", sorbet: "sorbet" };

const POP = "cubic-bezier(.34, 1.4, .64, 1)"; // --pop in styles.css

export function initPack() {
  const section = document.querySelector("[data-pack]");
  if (!section) return;
  const stage = section.querySelector("[data-pack-stage]");
  const chipsEl = section.querySelector("[data-palette-chips]");
  const tabs = [...section.querySelectorAll("[data-extra]")];
  const P = T.pack;
  const state = { extra: "posters", set: "classic", lock: null };

  // ---- What's on the stage ----

  const wx = (f) => `<span class="p-wx">${glyphSVG(FEELING_GLYPH[f], 2.6)}<b>${weatherWord(f)}</b></span>`;
  // In Japanese and Chinese, "|" marks the only places the line may break (brand/copy/<lang>/poster-lines.md).
  const lineHTML = P.posterLine.map((x) => (x.w ? `${T.grammar.spaced ? " " : ""}${wx(x.w)}` : x)).join("");
  const posterLine = lineHTML.includes("|") ? lineHTML.split("|").map((x) => `<span class="nw">${x}</span>`).join("<wbr>") : lineHTML;
  const poster = `<div class="view v-posters" data-view="posters">
    <div class="poster poster-year" aria-hidden="true"><p class="p-title">${P.posterTitle.find((x) => x.grey).grey}</p><div class="p-year">${yearMarkup()}</div></div>
    <div class="poster poster-month">
      <p class="p-title">${P.posterTitle.map((x) => (x.grey ? `<span>${x.grey}</span>` : x)).join(T.grammar.spaced ? " " : "")}</p>
      <p class="p-line">${posterLine}</p>
      <div class="p-stickers" aria-hidden="true">${POSTER_STICKERS.map((s) => stickerSVG(s)).join("")}</div>
      <div class="p-grid" aria-hidden="true">${[T.weekdays[6], ...T.weekdays.slice(0, 6)].map((d) => `<i class="p-wd">${d}</i>`).join("")}${MONTH.map((d, i) => `<i class="p-day${d ? "" : " is-blank"}" data-d="${i}">${i + 1}</i>`).join("")}</div>
      <div class="p-foot"><svg viewBox="0 0 624 646" aria-hidden="true"><use href="#mark"/></svg><span lang="en">daytoday</span></div>
    </div></div>`;
  const lock = `<div class="view v-lock" data-view="lock"><div class="lk">
      <span class="lk-island"></span>
      <p class="lk-inline"></p>
      <p class="lk-time">${T.clock("07:40")}</p>
      <div class="lk-slots"><div class="lk-rect"><p class="lk-q" aria-live="polite"></p>
        <div class="lk-row">${FEELINGS.map((f) => `<button type="button" data-lk="${f}" aria-label="${weatherWord(f)}">${glyphSVG(FEELING_GLYPH[f], 2.2)}</button>`).join("")}</div></div>
        <div class="lk-circ" aria-hidden="true"><i></i><span></span></div></div>
    </div></div>`;
  const palettes = `<div class="view v-palettes" data-view="palettes">${FEELINGS.map((f) => `<div class="band-sky" data-f="${f}"><span>${glyphSVG(FEELING_GLYPH[f], 2.2)}<b>${weatherWord(f)}</b></span></div>`).join("")}</div>`;
  const stickers = `<div class="view v-stickers" data-view="stickers" aria-hidden="true">${PACK_STICKERS.map((s, i) => `<span style="--i:${i}">${stickerSVG(s)}</span>`).join("")}</div>`;
  const icons = `<div class="view v-icons" data-view="icons">${ICONS.map((n, i) => `<figure data-icon="${n}" style="--i:${i}"><img src="/assets/icons/${n}.webp" width="180" height="180" alt=""><figcaption>${P.names[ICON_NAME[n] || n]}</figcaption></figure>`).join("")}</div>`;
  stage.innerHTML = `${poster}${lock}${palettes}${stickers}${icons}`;

  chipsEl.innerHTML = SETS.map((s) => `<button type="button" class="pal" data-set="${s}"><span class="pal-sw">${["sunny", "clear", "cloudy", "rainy"].map((f) => `<i style="background:${swatch(f, null, inSet(s))}"></i>`).join("")}</span><span>${P.names[s]}</span></button>`).join("");

  // The marks beside the names, as on the Settings card.
  const mark = (k, html) => { section.querySelector(`[data-extra="${k}"] .extra-mark`).innerHTML = html; };
  mark("posters", `<span class="mk mk-poster">${MONTH.slice(0, 9).map((d) => `<i data-m="${d.join(",")}"></i>`).join("")}</span>`);
  mark("lock", `<span class="mk mk-lock"><i></i><i></i></span>`);
  mark("palettes", `<span class="mk mk-pal"></span>`);
  mark("stickers", stickerSVG("heart"));
  mark("icons", `<span class="mk mk-icon"><img src="/assets/icons/original.webp" width="180" height="180" alt=""></span>`);

  const $ = (s) => section.querySelector(s), $$ = (s) => [...section.querySelectorAll(s)];

  // ---- Colours ----

  // A new colour fades in over the old one, which stays whole underneath until it's covered, so the paper
  // never shows through. Quick taps stack, and each layer goes once the one above it is in.
  function tint(host, style, instant) {
    const old = [...host.querySelectorAll(":scope > .tint")];
    const el = document.createElement("i");
    el.className = "tint";
    Object.entries(style).forEach(([k, v]) => el.style.setProperty(k, v));
    if (old.length) old.at(-1).after(el); else host.prepend(el);
    const clear = () => old.forEach((o) => o.remove());
    if (instant || !old.length) return clear();
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduceMotion.matches ? 200 : 500, easing: "ease" }).finished.then(clear, () => {});
  }

  // The month changes square by square, like the walk through the palettes in the app. The first time it's
  // seen, that's how it fills in.
  let waves = [], waiting = !reduceMotion.matches && "IntersectionObserver" in window;
  const days = $$(".p-day[data-d]");
  function fillDays({ wave = true, step = 34 } = {}) {
    const pal = inSet(state.set);
    waves.forEach(clearTimeout); waves = [];
    days.forEach((el, i) => {
      const d = MONTH[i];
      if (!d) return;
      const fill = () => { el.style.background = swatch(d[0], d[1], pal); el.classList.toggle("is-dark", dark(state.set, d[0])); el.classList.remove("is-waiting"); };
      if (!wave || reduceMotion.matches) return fill();
      waves.push(setTimeout(() => {
        fill();
        el.animate([{ scale: 0.8 }, { scale: 1 }], { duration: 380, easing: POP });
      }, (Math.floor(i / 7) + (i % 7)) * step));
    });
  }
  if (waiting) {
    days.forEach((el, i) => MONTH[i] && el.classList.add("is-waiting"));
    new IntersectionObserver((entries, io) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (waiting) { waiting = false; fillDays({ step: 55 }); }
    }, { threshold: 0.5 }).observe(stage);
  }

  function paint({ instant = false } = {}) {
    const set = state.set, pal = inSet(set);
    chipsEl.querySelectorAll(".pal").forEach((b) => b.setAttribute("aria-pressed", b.dataset.set === set));
    const s = pal("sunny"), c = pal("cloudy");
    tint(stage, { background: `radial-gradient(75% 60% at 0% 100%, ${css(s.leftDeep)}, transparent 75%), radial-gradient(75% 60% at 100% 100%, ${css(c.rightDeep)}, transparent 75%), linear-gradient(to top, ${css(blend(s.glow, c.glow, 0.4))}, ${css(blend(s.glow, c.glow, 0.5), 0.25)} 78%, transparent), #F8F2E8` }, instant);
    $$(".band-sky").forEach((b) => {
      tint(b, { background: swatch(b.dataset.f, null, pal) }, instant);
      b.classList.toggle("is-dark", dark(set, b.dataset.f));
    });
    tint($(".lk"), { "--a": css(s.leftDeep), "--b": css(c.rightDeep) }, instant);
    if (!instant) waiting = false;
    if (!waiting) fillDays({ wave: !instant });
    $$(".p-year i[data-m], .mk-poster i").forEach((el) => { const [m, e] = el.dataset.m.split(","); el.style.background = swatch(m, e, pal); });
    $(".mk-pal").style.background = swatch("sunny", "cloudy", pal);
    $(".mk-icon img").src = `/assets/icons/${ICON_OF[set]}.webp`;
    $$("[data-icon]").forEach((f) => f.classList.toggle("is-on", f.dataset.icon === ICON_OF[set]));
  }

  // ---- The Lock Screen: a tap sets the morning's weather ----

  // The old words go up as the new ones come in from below. The old ones are a copy, on their way out.
  function swap(el, change) {
    if (reduceMotion.matches) { change(); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease" }); return; }
    const ghost = el.cloneNode(true), host = el.parentElement;
    ghost.removeAttribute("aria-live");
    ghost.setAttribute("aria-hidden", "true");
    ghost.classList.add("lk-ghost");
    ghost.style.cssText = `left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${el.offsetWidth}px`;
    host.querySelectorAll(":scope > .lk-ghost").forEach((g) => g.remove());
    change();
    host.append(ghost);
    ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-7px)" }], { duration: 130, easing: OUT, fill: "forwards" }).finished.then(() => ghost.remove(), () => {});
    el.animate([{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: OUT, delay: 50, fill: "backwards" });
  }

  function drawLock({ instant = false } = {}) {
    const f = state.lock, set = instant ? (_, change) => change() : swap;
    set($(".lk-q"), () => { $(".lk-q").textContent = f ? P.feels(weatherWord(f)) : P.question; });
    set($(".lk-inline"), () => { $(".lk-inline").innerHTML = f ? `${glyphSVG(FEELING_GLYPH[f], 2.4)}${P.feels(weatherWord(f))}` : P.question; });
    set($(".lk-circ span"), () => { $(".lk-circ span").innerHTML = f ? glyphSVG(FEELING_GLYPH[f], 2.2) : `<svg viewBox="0 0 624 646"><path d="M0 312A312 312 0 0 1 624 312Z" fill="currentColor"/><path d="M0 334A312 312 0 0 0 624 334Z" fill="currentColor" opacity=".7"/></svg>`; });
    $$("[data-lk]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lk === f));
    $(".lk-row").classList.toggle("is-set", !!f);
    $(".lk-circ").classList.toggle("is-set", !!f);
  }

  // ---- Tabs ----

  function select(extra, { focus = false } = {}) {
    state.extra = extra;
    tabs.forEach((t) => {
      const on = t.dataset.extra === extra;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    stage.setAttribute("aria-labelledby", `extra-${extra}`);
    $$("[data-view]").forEach((v) => { const on = v.dataset.view === extra; v.classList.toggle("is-on", on); v.inert = !on; });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t.dataset.extra));
    t.addEventListener("keydown", (e) => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(tabs[(to + tabs.length) % tabs.length].dataset.extra, { focus: true });
    });
  });
  chipsEl.addEventListener("click", (e) => { const b = e.target.closest("[data-set]"); if (b && b.dataset.set !== state.set) { state.set = b.dataset.set; paint(); } });
  stage.addEventListener("click", (e) => { const b = e.target.closest("[data-lk]"); if (b && b.dataset.lk !== state.lock) { state.lock = b.dataset.lk; drawLock(); } });

  paint({ instant: true });
  drawLock({ instant: true });
  select("posters");
}

// The year behind the month: twelve small months, the same every time.
function yearMarkup() {
  let seed = 2026;
  const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bag = "sunny sunny sunny sunny clear clear clear clear clear cloudy cloudy cloudy hazy hazy snowy rainy".split(" ");
  let out = "";
  for (let m = 0; m < 12; m++) {
    const days = new Date(2026, m + 1, 0).getDate(), lead = new Date(2026, m, 1).getDay();
    out += `<div>${"<i></i>".repeat(lead)}`;
    for (let d = 0; d < days; d++) {
      if (rand() < 0.1) { out += `<i class="is-blank"></i>`; continue; }
      const a = rand() < 0.03 ? "stormy" : bag[Math.floor(rand() * bag.length)], b = rand() < 0.5 ? bag[Math.floor(rand() * bag.length)] : "";
      out += `<i data-m="${a}${b ? `,${b}` : ""}"></i>`;
    }
    out += "</div>";
  }
  return out;
}
