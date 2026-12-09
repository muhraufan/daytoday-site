// The sentence: a small port of the app's grammar (Grammar.swift) and a renderer
// that moves words like the app does. Every word is its own box with a stable
// key, so when commas, "and" or the tense change, words already on screen glide
// to their new places (FLIP), new ones settle in from below, and old ones fade.

import { GLYPHS, STICKERS } from "../assets/art.js?v=c2c4403a77";
import { FEELING_GLYPH } from "./color.js?v=c2c4403a77";
import { T } from "./i18n.js?v=c2c4403a77";

export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// --- Art --------------------------------------------------------------------

export function glyphSVG(name, stroke = 2.4, cls = "gly") {
  const g = GLYPHS[name];
  if (!g) return "";
  const body = g.filled
    ? `<path d="${g.d}" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="${((stroke - 1.5) * g.thicken).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`
    : `<path d="${g.d}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

export function stickerSVG(name, cls = "stk") {
  const s = STICKERS[name];
  if (!s) return glyphSVG(name);
  return `<svg class="${cls}" viewBox="0 0 24 24" style="--tilt:${s.tilt}deg" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${s.svg}</g></svg>`;
}

// --- The feeling pill, spaced by its ink --------------------------------------
// The pill holds a weather glyph (or nothing), the word and a chevron. Spacing by boxes alone looks off:
// the glyphs sit in their 24-unit squares with different margins, a "y" reaches past its letter's width,
// and the round ends curve in at the top, so a tall stem looks closer to the edge than the small chevron
// at mid-height does. So each pill measures its ink and sets every gap from that. All values in em.
const PILL = {
  edgeText: 0.3,    // edge → a word's first stroke (tall stems want more room)
  edgeGlyph: 0.25,  // edge → the weather glyph
  glyphWord: 0.2,   // glyph → word: a glyph's gap anywhere in the sentence
  wordChev: 0.13,   // word → chevron
  edgeChev: 0.21,   // chevron → edge (small and centred, so it wants less)
  around: 0.14,     // ascender → top edge, and descender → bottom edge: centred on the lowercase body
  clear: 0.08,      // the shape → the ink of the lines above and below
  corner: 0.18,     // a tall first or last letter's corner → the round end's curve
};

const inkCache = new Map();
function ink(font, text) {
  const k = `${font}|${text}`;
  if (!inkCache.has(k)) {
    const c = (ink.ctx ||= document.createElement("canvas").getContext("2d"));
    c.font = font;
    const m = c.measureText(text);
    inkCache.set(k, {
      left: -m.actualBoundingBoxLeft / 100,               // where the ink starts, from the origin
      right: (m.actualBoundingBoxRight - m.width) / 100,   // how far the ink runs past the advance
      ascent: m.actualBoundingBoxAscent / 100,
      descent: m.actualBoundingBoxDescent / 100,
      fontAscent: m.fontBoundingBoxAscent / 100,
      fontDescent: m.fontBoundingBoxDescent / 100,
    });
  }
  return inkCache.get(k);
}

// Crops an inline svg to its drawn width (keeping its height and scale). Returns the path's vertical
// centre in viewBox units, for lining the chevron up with the pill's middle.
function cropToInk(svg) {
  const path = svg.querySelector("path");
  if (!path) return 12;
  const b = path.getBBox();
  const pad = (parseFloat(path.getAttribute("stroke-width")) || 0) / 2;
  const x = b.x - pad, w = b.width + pad * 2;
  svg.setAttribute("viewBox", `${x.toFixed(3)} 0 ${w.toFixed(3)} 24`);
  svg.style.width = `${(w / 24) * (parseFloat(getComputedStyle(svg).height) / parseFloat(getComputedStyle(svg).fontSize))}em`;
  return b.y + b.height / 2;
}

export function fitPill(pill) {
  const cs = getComputedStyle(pill);
  const fs = parseFloat(cs.fontSize);
  const word = pill.querySelector(".pill-word");
  if (!fs || !word || !pill.isConnected) return;
  const font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  const ls = (parseFloat(cs.letterSpacing) || 0) / fs;
  const w = ink(font, word.textContent);
  const ref = ink(font, "dhklbt");
  const desc = ink(font, "gjpqy").descent;
  const em = (v) => `${v.toFixed(3)}em`;

  // Every word's shape is the same height: ascender to descender, with room either side. It's centred on
  // the lowercase body, or on the word's own ink where that sits higher: a word with no descender ("how?",
  // "clear") would otherwise have all the spare room below its baseline and its ascenders near the top.
  const H = ref.ascent + desc + 2 * PILL.around;
  const middle = Math.max((ref.ascent - desc) / 2, (w.ascent - w.descent) / 2); // above the baseline
  const top = middle + H / 2, bottom = H / 2 - middle; // the shape's edges, from the baseline

  // The ends are round, so a tall letter's corner meets the curve long before its stem meets the edge.
  // Room from the edge to a letter's ink: at least `min`, and enough to keep its corners `corner` clear.
  const R = H / 2;
  const edge = (letter, min) => {
    const k = ink(font, letter);
    const dy = Math.max(k.ascent - middle, middle + k.descent), r = R - PILL.corner;
    return Math.max(min, r > dy ? R - Math.sqrt(r * r - dy * dy) : R);
  };
  const text = [...word.textContent.trim()];

  const glyph = pill.querySelector(":scope > .gly");
  const chevBox = pill.querySelector(".chev");
  const chev = chevBox && chevBox.getClientRects().length ? chevBox.querySelector("svg") : null;
  const glyphY = glyph ? cropToInk(glyph) : 0;
  const overhang = w.right - ls; // ink past the word's box (its box includes the last letter's spacing)

  // Across.
  pill.style.paddingLeft = em(glyph ? PILL.edgeGlyph : edge(text[0], PILL.edgeText) - w.left);
  if (glyph) glyph.style.marginRight = em(PILL.glyphWord - w.left);
  if (chev) chevBox.style.marginLeft = em(PILL.wordChev + overhang);
  // No chevron (the link preview): mirror the left edge, so the ink sits evenly.
  pill.style.paddingRight = em(chev ? PILL.edgeChev : edge(text.at(-1), glyph ? PILL.edgeGlyph : PILL.edgeText) + overhang);

  // Up and down: the shape from `top` and `bottom` above (every pill the same height, as in the app's
  // FeelingPill). Room below the baseline instead (the first rule) left short words like "sunny" sitting
  // low. The shape is drawn by ::before, which can reach past the line where padding can't, so the line
  // keeps its own height.
  const lh = parseFloat(cs.lineHeight) / fs || 1.1;
  pill.classList.add("is-fit");
  // The baseline, from the box top: measured with an empty marker where it can be, else from the font.
  // offsetTop, not the client rects, so a pill caught mid-animation (scaled or moving) measures the same.
  let base = (lh - (ref.fontAscent + ref.fontDescent)) / 2 + ref.fontAscent;
  if (pill.offsetHeight) {
    const mark = document.createElement("span");
    mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    word.after(mark);
    if (mark.offsetParent === pill) base = mark.offsetTop / fs; // .is-fit is position: relative
    mark.remove();
  }
  pill.style.setProperty("--pill-top", em(base - top));
  // From the pill's own height: as a <button> its box can be shorter than the line.
  const boxH = pill.offsetHeight ? pill.offsetHeight / fs : lh;
  pill.style.setProperty("--pill-bottom", em(boxH - base - bottom));

  // The shape is taller than the site's lines (1.256 em on a 1.1 line), so on its own it would touch the
  // descenders of the line above and the ascenders of the line below (and, last in the sentence, the
  // text after it). Margins give the pill's line just the room it needs, measured from baseline to
  // baseline; every other line keeps its spacing. The line's own room either side of its baseline:
  let up = (lh - (ref.fontAscent + ref.fontDescent)) / 2 + ref.fontAscent, down = lh - up;
  const host = pill.closest(".w")?.parentNode;
  if (host && pill.offsetHeight) {
    // Measured from a plain word in the same line, as the browser lays it out.
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;position:relative;visibility:hidden;white-space:nowrap";
    probe.innerHTML = 'x<span style="display:inline-block;width:0;height:0;vertical-align:baseline"></span>';
    host.appendChild(probe);
    up = probe.lastChild.offsetTop / fs;
    down = probe.offsetHeight / fs - up;
    probe.remove();
  }
  // Baseline to the neighbouring line's ink, past the shape: its descenders above, its ascenders below.
  const reachUp = top + PILL.clear + desc, reachDown = bottom + PILL.clear + ref.ascent;
  const boxDown = boxH - base;
  pill.style.marginTop = em(Math.max(0, reachUp - down - base));
  pill.style.marginBottom = em(Math.max(0, reachDown - up - boxDown));

  // The glyph's ink and the chevron on the pill's middle line.
  const centre = (svg, cy) => {
    const h = parseFloat(getComputedStyle(svg).height) / fs;
    svg.style.verticalAlign = em(middle - ((24 - cy) / 24) * h);
  };
  if (glyph) centre(glyph, glyphY);
  if (chev) centre(chev, cropToInk(chev));
}

// Measured with the real font: re-fit once Jakarta has loaded. (fonts.ready alone can resolve before
// the font has even started loading, which left the first pill measured in the fallback font.)
const sentences = new Set();
const refit = () => { inkCache.clear(); sentences.forEach((s) => s.fitPills()); };
document.fonts?.load('600 1em "Jakarta"', T.s.how).then(refit, () => {});
document.fonts?.addEventListener("loadingdone", refit);

// A spring as a CSS linear() easing: duration 0.42 s, bounce 0.12 (Animation.settle).
function springEasing(bounce = 0.12, steps = 40) {
  const zeta = 1 - bounce, omega = 2 * Math.PI / 0.42 * 1.0;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 0.42 * 1.25;
    const wd = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
    const v = 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
    pts.push(+v.toFixed(4));
  }
  pts[pts.length - 1] = 1;
  return `linear(${pts.join(", ")})`;
}
export const SETTLE = CSS.supports("animation-timing-function", "linear(0, 1)") ? springEasing() : "cubic-bezier(.2,.9,.3,1.04)";
export const OUT = "cubic-bezier(.23, 1, .32, 1)";

// --- Grammar ----------------------------------------------------------------

// The words and joins come from the page's language (js/lang/*.js). English splits lead-ins and things
// into words and joins with commas and "and"; Japanese keeps each frame and thing whole and joins with
// 「、」 (brand/copy/ja/sentence.md).
const G = T.grammar;

/** Joins items: "A", "A and B", "A, B, and C"; or 「A、B、C」. Returns { it, after, andBefore }[]. */
function joined(items) {
  return items.map((it, i) => {
    const n = items.length;
    if (!G.and) return { it, after: i < n - 1 ? G.comma : "", andBefore: false };
    let after = "";
    if (n >= 3 && i < n - 2) after = G.comma;
    if (n >= 3 && i === n - 2) after = G.comma;
    return { it, after, andBefore: n >= 2 && i === n - 1 };
  });
}

const words = (s) => (G.spaced ? s.split(" ").filter(Boolean) : [s]);
export const weatherWord = (f) => T.weather[f] || f;

/**
 * state: {
 *   feeling, ending, asksEnding, past, ask,
 *   intentions: [{ id, text, glyph, done }], remembers: [{ id, text, glyph, time }],
 *   pill: true to show the feeling as a tappable pill
 * }
 * Returns a flat list of word boxes.
 */
export function compose(state) {
  const out = [];
  const lead = (key, text) => words(text).forEach((w, i) => out.push({ key: `${key}:${w}:${i}`, kind: "lead", text: w }));
  const punct = (p) => { if (p && out.length) out[out.length - 1].punct = (out[out.length - 1].punct || "") + p; };
  const S = T.s;

  // Feeling. "Woke up sunny." reads the same today and once the day is past, so
  // the words keep one key and stay put when the tense turns.
  if (!state.feeling && state.ask) {
    lead("feel", S.wokeUp);
    out.push({ key: `pill`, kind: "pill", feeling: null, interactive: !!state.pill });
  } else if (!state.feeling) {
    lead("q", S.question);
  } else if (!state.past && state.pill) {
    lead("feel", S.wokeUp);
    out.push({ key: `pill`, kind: "pill", feeling: state.feeling, interactive: true });
    punct(G.stop);
  } else {
    // A language may open a past day differently (Japanese: 今日は today, 始まりは once past).
    lead("feel", state.past ? S.wokeUpPast ?? S.wokeUp : S.wokeUp);
    out.push({ key: `feelword`, kind: "word", glyph: FEELING_GLYPH[state.feeling], text: weatherWord(state.feeling) });
    punct(G.stop);
  }

  // Intentions
  const ints = state.intentions || [];
  if (ints.length) {
    lead("int", state.past ? S.wanted : S.want);
    for (const { it, after, andBefore } of joined(ints)) {
      if (andBefore) lead(`and-${it.id}`, G.and);
      token(out, it, state.past);
      punct(after);
    }
    punct(G.stop);
  }

  // Remember
  const rems = state.remembers || [];
  if (rems.length) {
    lead("rem", state.past ? S.remembered : S.dontForget);
    for (const { it, after, andBefore } of joined(rems)) {
      if (andBefore) lead(`and-${it.id}`, G.and);
      token(out, it, state.past);
      if (it.time) {
        if (G.timeWord) lead(`at-${it.id}`, G.timeWord);
        words(T.time(it.time)).forEach((w, i) => out.push({ key: `${it.id}-time:${i}`, kind: "word", text: w, owner: it.id, faded: false, spaceBefore: i === 0 }));
      }
      punct(after);
    }
    punct(G.stop);
  }

  // Ending. In the evening the sentence asks ("Ended how?"), as the app does; once
  // chosen it reads the same today and in the past, so the words stay put.
  if (state.ending) {
    lead("ended", S.ended);
    out.push({ key: `endword`, kind: "word", glyph: FEELING_GLYPH[state.ending], text: weatherWord(state.ending) });
    punct(G.stop);
  } else if (state.asksEnding) {
    lead("ended", S.ended);
    out.push({ key: `endpill`, kind: "pill", feeling: null, interactive: false });
    punct(G.stop);
  }
  return out;
}

function token(out, it, past) {
  const ws = words(it.text);
  const done = !!it.done;
  const letGo = past && !done && it.kind !== "remember";
  ws.forEach((w, i) => {
    out.push({
      key: `${it.id}:${i}`, kind: "word", text: w, owner: it.id,
      sticker: i === 0 && !letGo ? (done ? "check" : it.glyph) : null,
      letGo: i === 0 && letGo,
      done: done && !past, checked: done && past, muted: (done && !past) || letGo,
      strikeIndex: i, strikeCount: ws.length, strikeLen: ws.slice(0, i).join(" ").length, strikeTotal: it.text.length,
    });
  });
}

// Between two boxes: a space in English. In Japanese none, except before a sign (a sticker, a glyph,
// the pill) and before a time (「歯医者 15:00」), so they don't touch the words around them.
function gap(w) {
  if (G.spaced) return " ";
  return w.spaceBefore || w.kind === "pill" || w.sticker || w.glyph || w.letGo ? " " : "";
}

// --- Rendering ----------------------------------------------------------------

export class Sentence {
  constructor(el, { onPill } = {}) {
    this.el = el;
    this.el.classList.add("sentence-flow");
    this.nodes = new Map();
    this.onPill = onPill;
    sentences.add(this);
    el.addEventListener("click", (e) => {
      const pill = e.target.closest(".pill.is-interactive");
      if (pill && this.onPill) this.onPill(pill, e);
    });
  }

  innerFor(w) {
    if (w.kind === "pill") {
      const chev = w.interactive ? `<span class="chev">${glyphSVG("chevronDown", 2.6)}</span>` : "";
      const tag = w.interactive ? "button" : "span";
      const label = w.feeling ? T.s.pillLabel(weatherWord(w.feeling)) : T.s.pillLabelEmpty;
      const glyph = w.feeling ? glyphSVG(FEELING_GLYPH[w.feeling]) : "";
      const p = w.punct ? `<span class="punct">${w.punct}</span>` : "";
      return `<${tag} class="pill ${w.interactive ? "is-interactive" : ""}" ${w.interactive ? `type="button" aria-label="${label}" aria-haspopup="dialog"` : ""}>${glyph}<span class="pill-word">${w.feeling ? weatherWord(w.feeling) : T.s.how}</span>${chev}</${tag}>${p}`;
    }
    let pre = "";
    if (w.sticker) pre = `<span class="mark-slot">${stickerSVG(w.sticker)}</span>`;
    else if (w.letGo) pre = `<span class="mark-slot letgo">${glyphSVG("tilde", 2.4)}</span>`;
    else if (w.glyph) pre = `<span class="mark-slot plain">${glyphSVG(w.glyph)}</span>`;
    const p = w.punct ? `<span class="punct">${w.punct}</span>` : "";
    const cont = w.strikeCount && w.strikeIndex < w.strikeCount - 1 ? " cont" : "";
    return `${pre}<span class="t">${w.text}<i class="strike${cont}"></i></span>${p}`;
  }

  fitPills() { this.el.querySelectorAll(".pill").forEach(fitPill); }

  /** Renders a new state, animating from the current one. */
  render(state, { instant = false, stagger = 0 } = {}) {
    const list = compose(state);
    const el = this.el;
    const animate = !instant && !reduceMotion.matches && el.isConnected;
    const box = el.getBoundingClientRect();
    const scale = el.offsetWidth ? box.width / el.offsetWidth : 1;

    // First: where each word is now, including any motion in flight.
    const first = new Map();
    if (animate) for (const [k, n] of this.nodes) {
      const r = n.getBoundingClientRect();
      first.set(k, { x: (r.left - box.left) / scale, y: (r.top - box.top) / scale });
    }

    // Leaving words: hold them where they were and fade them.
    const keep = new Set(list.map((w) => w.key));
    for (const [k, n] of this.nodes) {
      if (keep.has(k)) continue;
      this.nodes.delete(k);
      if (!animate) { n.remove(); continue; }
      const f = first.get(k);
      n.getAnimations().forEach((a) => a.cancel());
      n.classList.add("leaving");
      n.style.left = `${f.x}px`; n.style.top = `${f.y}px`;
      const a = n.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4px)" }], { duration: 200, easing: OUT, fill: "forwards" });
      a.onfinish = () => n.remove();
    }

    // Update or create, then put them in order.
    const created = [];
    const frag = [];
    for (const w of list) {
      let n = this.nodes.get(w.key);
      const sig = JSON.stringify([w.kind, w.text, w.strikeIndex < w.strikeCount - 1, w.punct, w.sticker, w.glyph, w.letGo, w.feeling, w.interactive]);
      if (!n) {
        n = document.createElement("span");
        n.className = "w";
        n.dataset.key = w.key;
        this.nodes.set(w.key, n);
        created.push(n);
      }
      if (n.dataset.sig !== sig) {
        const hadSticker = n.querySelector(".mark-slot .stk")?.outerHTML;
        n.innerHTML = this.innerFor(w);
        n.dataset.sig = sig;
        const now = n.querySelector(".mark-slot .stk")?.outerHTML;
        if (animate && hadSticker && now && hadSticker !== now) n.querySelector(".mark-slot").classList.add("pop");
      }
      n.className = `w ${w.kind === "lead" ? "lead" : w.kind === "pill" ? "has-pill" : "tok"}${w.muted ? " muted" : ""}${w.checked ? " checked" : ""}`;
      if (w.owner) n.dataset.owner = w.owner;
      // The strike: the pen moves across the token's words in order.
      const strike = n.querySelector(".strike");
      if (strike) {
        const total = Math.max(1, w.strikeTotal || 1);
        const dur = 340 + total * 9;
        const start = ((w.strikeLen || 0) / total) * dur;
        const len = (w.text.length / total) * dur;
        strike.style.transitionDuration = w.done ? `${len}ms` : "200ms";
        strike.style.transitionDelay = w.done ? `${start}ms` : "0ms";
        // One pen stroke across the token's words: steady from word to word (an
        // ease on each word made it stutter), slowing only as it reaches the end.
        const last = w.strikeIndex === w.strikeCount - 1;
        strike.style.transitionTimingFunction = !w.done ? OUT
          : w.strikeCount === 1 ? "cubic-bezier(.45, 0, .25, 1)"
          : last ? "cubic-bezier(.3, .45, .45, 1)" : "linear";
        n.classList.toggle("is-done", !!w.done);
      }
      frag.push(n);
    }
    // Put words in order, moving only those out of place (moving a node restarts its
    // transitions), then a space between each. Leaving words are absolutely placed.
    for (const c of [...el.childNodes]) if (c.nodeType === 3) c.remove();
    let cursor = el.firstElementChild;
    for (const n of frag) {
      while (cursor && cursor.classList.contains("leaving")) cursor = cursor.nextElementSibling;
      if (cursor === n) { cursor = cursor.nextElementSibling; continue; }
      el.insertBefore(n, cursor);
    }
    frag.forEach((n, i) => { const g = i < frag.length - 1 && gap(list[i + 1]); if (g) n.after(document.createTextNode(g)); });
    this.fitPills();

    if (!animate) return;

    // Last and invert: glide existing words; settle new ones in.
    for (const n of frag) {
      const k = n.dataset.key;
      if (created.includes(n)) {
        n.animate(
          [{ opacity: 0, transform: "translateY(0.33em) scale(.96)" }, { opacity: 1, transform: "none" }],
          { duration: 520, easing: SETTLE, fill: "backwards", delay: 40 + created.indexOf(n) * stagger }
        );
        continue;
      }
      const f = first.get(k);
      if (!f) continue;
      n.getAnimations().forEach((a) => { if (a.id === "flip") a.cancel(); });
      const r = n.getBoundingClientRect();
      const x = (r.left - box.left) / scale, y = (r.top - box.top) / scale;
      const dx = f.x - x, dy = f.y - y;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      const a = n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 460, easing: SETTLE });
      a.id = "flip";
    }
  }
}
