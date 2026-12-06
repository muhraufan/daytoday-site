import { FEELINGS, MEANING, FEELING_GLYPH, palette, isDark, swatch, css, blend } from "./color.js?v=3b84773168";
import { makeSky, makeBand } from "./sky.js?v=3b84773168";
import { Sentence, glyphSVG, stickerSVG, reduceMotion } from "./sentence.js?v=3b84773168";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Small art in the markup ----------

for (const el of $$("[data-glyph]")) el.innerHTML = glyphSVG(el.dataset.glyph, +(el.dataset.stroke || 2.2));
for (const el of $$("[data-sticker]")) el.innerHTML = stickerSVG(el.dataset.sticker);

// ---------- Today, for real ----------

const now = new Date();
const hourNow = now.getHours() + now.getMinutes() / 60;
const fmtDay = (d) => `${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
const fmtClock = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
$("[data-today-date]").textContent = fmtDay(now);

// ---------- The page's weather: chosen in the hero, carried through the page ----------

const page = { feeling: "sunny", listeners: new Set() };
function setFeeling(f) {
  if (f === page.feeling) return;
  page.feeling = f;
  for (const fn of page.listeners) fn(f);
}
const onFeeling = (fn) => page.listeners.add(fn);
const endingFor = (f) => (f === "cloudy" ? "clear" : "cloudy");

// ---------- Nav ----------

const nav = $("[data-nav]");

// ---------- The weather picker (a popover) ----------

function weatherGrid(selected, { dimmed = false } = {}) {
  return FEELINGS.map((f) => `
    <button type="button" class="wx${f === selected ? " is-on" : ""}" data-f="${f}" role="option" aria-selected="${f === selected}">
      <span class="wx-sw" style="background:${swatch(f)};color:${isDark(f) ? "#fff" : "var(--ink)"}">${glyphSVG(FEELING_GLYPH[f], 2)}</span>
      <span><span class="wx-word">${f}</span><span class="wx-mean">${MEANING[f]}</span></span>
    </button>`).join("") + (dimmed ? "" : "");
}

let openPopover = null;
function closePopover() {
  if (!openPopover) return;
  const p = openPopover;
  openPopover = null;
  p.el.classList.add("is-leaving");
  setTimeout(() => p.el.remove(), 180);
  document.removeEventListener("pointerdown", p.outside, true);
  document.removeEventListener("keydown", p.key, true);
  p.returnFocus?.focus({ preventScroll: true });
}

function pickWeather(anchor, { title, current, choose }) {
  if (openPopover) { closePopover(); return; }
  const el = document.createElement("div");
  el.className = "popover";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", title);
  el.innerHTML = `<p class="popover-title">${title}</p><div class="grid7${current ? " dimmed" : ""}" role="listbox">${weatherGrid(current)}</div>`;
  document.body.appendChild(el);
  // Place it from the pill's drawn shape (its ::before), which reaches past the
  // pill's box, so it never touches the pill. Scaled for a transformed sentence.
  const box = anchor.getBoundingClientRect();
  const shape = getComputedStyle(anchor, "::before");
  const k = anchor.offsetHeight ? box.height / anchor.offsetHeight : 1;
  const r = {
    left: box.left, width: box.width,
    bottom: box.bottom - (parseFloat(shape.bottom) || 0) * k,
  };
  const w = el.offsetWidth;
  const left = clamp(r.left + scrollX - 12, 16 + scrollX, innerWidth - w - 16 + scrollX);
  el.style.left = `${left}px`;
  el.style.top = `${r.bottom + scrollY + 12}px`;
  el.style.setProperty("--ox", `${r.left + r.width / 2 - left + scrollX}px`);
  // Keep it on screen.
  const bottom = r.bottom + 12 + el.offsetHeight;
  if (bottom > innerHeight - 12) scrollBy({ top: bottom - innerHeight + 24, behavior: reduceMotion.matches ? "auto" : "smooth" });

  el.addEventListener("click", async (e) => {
    const b = e.target.closest(".wx");
    if (!b) return;
    $$(".wx", el).forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b); });
    el.querySelector(".grid7").classList.add("dimmed");
    choose(b.dataset.f);
    await wait(380); // like the app: see the choice land, then close
    closePopover();
  });
  const outside = (e) => { if (!el.contains(e.target) && !anchor.contains(e.target)) closePopover(); };
  const key = (e) => {
    if (e.key === "Escape") { e.preventDefault(); closePopover(); }
    if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      const items = $$(".wx", el);
      const i = items.indexOf(document.activeElement);
      const step = { ArrowDown: 2, ArrowUp: -2, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      items[clamp((i < 0 ? 0 : i + step), 0, items.length - 1)].focus();
      e.preventDefault();
    }
  };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", key, true);
  openPopover = { el, outside, key, returnFocus: anchor };
  (el.querySelector(".wx.is-on") || el.querySelector(".wx")).focus({ preventScroll: true });
}

// ---------- 1. Hero ----------

const heroSky = makeSky($('[data-sky="hero"]'), { leading: "sunny", reach: 0, hour: hourNow });
const heroHint = $("[data-hero-hint]");
const heroSentence = new Sentence($("[data-hero-sentence]"), {
  onPill: (pill) => {
    heroHint.classList.remove("is-shown");
    pickWeather(pill, { title: "How did you wake up?", current: page.feeling, choose: setFeeling });
  },
});
const hero = {
  feeling: "sunny",
  intentions: [],
  pill: true,
};
const HERO_ITEMS = [
  { id: "h-mom", text: "call Mom", glyph: "phone" },
  { id: "h-run", text: "go for a run", glyph: "shoe" },
];
const drawHero = (opts) => heroSentence.render({ ...hero, feeling: page.feeling }, opts);
const heroReach = () => {
  const done = hero.intentions.filter((i) => i.done).length;
  return (innerWidth < 640 ? 0.42 : 0.5) + done * 0.1;
};

async function playHero() {
  if (reduceMotion.matches) {
    hero.intentions = HERO_ITEMS.map((it, i) => ({ ...it, done: i === 0 }));
    drawHero({ instant: true });
    heroSky?.set({ reach: heroReach(), instant: true });
    heroHint.classList.add("is-shown");
    return;
  }
  await wait(380);
  drawHero({ stagger: 70 });
  await wait(260);
  heroSky?.set({ reach: heroReach() });
  await wait(820);
  hero.intentions = [HERO_ITEMS[0]];
  drawHero({ stagger: 60 });
  await wait(760);
  hero.intentions = [...HERO_ITEMS];
  drawHero({ stagger: 60 });
  await wait(1100);
  hero.intentions = hero.intentions.map((it) => (it.id === "h-mom" ? { ...it, done: true } : it));
  drawHero();
  await wait(260);
  heroSky?.set({ reach: heroReach() });
  await wait(900);
  heroHint.classList.add("is-shown");
}
document.fonts.ready.then(playHero);

onFeeling((f) => {
  drawHero();
  heroSky?.set({ leading: f, trailing: f });
});

// ---------- 2. The story ----------

const story = $("[data-story]");
const stage = $("[data-stage]");
const phoneWrap = $("[data-phone-wrap]");
const phone = $("[data-phone]");
const phoneSky = makeSky($('[data-sky="phone"]'), { leading: "sunny", reach: 0, hour: 7.7 });
const phoneSentence = new Sentence($("[data-phone-sentence]"));
const picker = $("[data-picker]");
const stepEls = $$(".step");
const clockEls = $$("[data-clock] li");
const BEATS = 12;
story.style.setProperty("--beats", BEATS);

const ITEMS = [
  { id: "deck", text: "finish the pitch deck", glyph: "document" },
  { id: "mom", text: "call Mom", glyph: "phone" },
  { id: "run", text: "go for a run", glyph: "shoe" },
];
const REMS = [
  { id: "gift", text: "Rina’s gift", glyph: "gift", kind: "remember" },
  { id: "dent", text: "dentist", glyph: "tooth", time: "3:00 PM", kind: "remember" },
];
const TIMES = ["7:41", "7:42", "7:42", "7:43", "7:43", "7:44", "7:44", "2:15", "5:52", "9:30", "9:31", "8:05"];
const HOURS = [7.7, 7.7, 7.7, 7.7, 7.7, 7.7, 7.7, 14.25, 17.9, 21.5, 21.5, null];
const STEP_OF = (b) => (b <= 1 ? 0 : b <= 6 ? 1 : b <= 8 ? 2 : b <= 10 ? 3 : 4);
const REFLECTION = "Long, but good. Mom sounded happy.";

function storyState(b) {
  const f = page.feeling;
  return {
    feeling: b >= 1 ? f : null,
    intentions: ITEMS.slice(0, clamp(b - 1, 0, 3)).map((it) => ({
      ...it, done: (it.id === "mom" && b >= 7) || (it.id === "deck" && b >= 8),
    })),
    remembers: REMS.slice(0, clamp(b - 4, 0, 2)),
    past: b >= 11,
    asksEnding: b === 9,
    ending: b >= 10 ? endingFor(f) : null,
  };
}

picker.innerHTML = `<div class="grid7">${weatherGrid(null)}</div>`;
picker.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));

let beat = -1;
let typing = null;
const reflectionEl = $("[data-phone-reflection]");
const typedEl = reflectionEl.querySelector(".typed");

function typeReflection(on, settled) {
  reflectionEl.classList.toggle("is-settled", settled);
  if (!on) {
    clearInterval(typing); typing = null;
    typedEl.textContent = "";
    reflectionEl.classList.remove("has-text");
    return;
  }
  if (typing || typedEl.textContent === REFLECTION) return;
  reflectionEl.classList.add("has-text");
  if (reduceMotion.matches) { typedEl.textContent = REFLECTION; return; }
  let i = typedEl.textContent.length;
  typing = setInterval(() => {
    i += 1;
    typedEl.textContent = REFLECTION.slice(0, i);
    if (i >= REFLECTION.length) { clearInterval(typing); typing = null; }
  }, 34);
}

let pickerTimer = null;
function setBeat(b, { force = false } = {}) {
  if (b === beat && !force) return;
  const prev = beat;
  beat = b;
  const s = storyState(b);
  phoneSentence.render(s, { stagger: prev < 0 ? 0 : 50, instant: prev < 0 });

  // Steps and the clock
  const step = STEP_OF(b);
  stepEls.forEach((el, i) => {
    el.classList.toggle("is-on", i === step);
    el.classList.toggle("is-gone", i < step);
    el.setAttribute("aria-hidden", i !== step);
  });
  clockEls.forEach((el, i) => { el.classList.toggle("is-on", i === step); el.classList.toggle("is-past", i < step); });

  // The compose sheet: up while asking; on a choice, ring it, then let it go down.
  clearTimeout(pickerTimer);
  const chosen = b >= 1 ? page.feeling : null;
  $$(".wx", picker).forEach((x) => x.classList.toggle("is-on", x.dataset.f === chosen));
  picker.querySelector(".grid7").classList.toggle("dimmed", !!chosen);
  if (b === 0) picker.classList.add("is-up");
  else if (prev === 0 && b === 1) pickerTimer = setTimeout(() => picker.classList.remove("is-up"), 420);
  else picker.classList.remove("is-up");

  // Phone chrome
  $("[data-phone-time]").textContent = TIMES[b];
  const done = s.intentions.filter((i) => i.done).length;
  const meta = $("[data-phone-meta]");
  meta.textContent = b >= 11 ? "Written 7:42 AM · sealed at 4:00 AM"
    : b >= 2 ? `Written 7:42 AM${s.intentions.length ? ` · ${done} of ${s.intentions.length} done` : ""}` : "";
  $("[data-phone-date]").textContent = b >= 11 ? "Saturday, 5 December · yesterday" : "Saturday, 5 December";
  $("[data-phone-rule]").classList.toggle("is-hidden", !(b >= 9 && b < 11));
  $("[data-phone-evening]").classList.toggle("is-hidden", !(b >= 9 && b < 11));
  typeReflection(b >= 9 && b < 11, b >= 10);
  $(".add", phone).classList.toggle("is-hidden", b === 0 || b >= 11);

  // The sky
  const reach = b === 0 ? 0 : b >= 11 ? 0.3 : 0.42 + done * 0.1 + (b >= 9 ? 0.04 : 0);
  phoneSky?.set({
    leading: page.feeling,
    trailing: b >= 10 ? endingFor(page.feeling) : page.feeling,
    reach, hour: HOURS[b],
  });
  if (phoneSky) phoneSky.live = b < 11;
}

onFeeling(() => { if (beat >= 0) setBeat(beat, { force: true }); });

// Fit the phone to the screen.
const svhProbe = document.createElement("div");
svhProbe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
document.body.append(svhProbe);
function fitPhone() {
  // The screen's height with the browser's bars showing (100svh), so the phone is whole either way.
  // innerHeight grows when the bars hide, and a phone sized to it ran past the bottom.
  const vh = svhProbe.offsetHeight || innerHeight, vw = innerWidth;
  // The steps sit on top of each other; give their box the tallest one's height.
  const stepsEl = $("[data-steps]");
  stepsEl.style.height = "";
  stepsEl.style.height = `${Math.max(...stepEls.map((el) => el.offsetHeight))}px`;
  let s;
  if (vw <= 980) {
    // Below the copy: whatever height is left, minus a margin.
    s = Math.min((vh - phoneWrap.offsetTop - 18) / 880, (vw - 40) / 421, 0.86);
  } else {
    s = Math.min((vh - 110) / 880, 0.92);
  }
  phoneWrap.style.setProperty("--s", Math.max(0.3, s).toFixed(4)); // small rather than cut off
}
// Phones resize as the address bar comes and goes; only refit on real changes.
let fitted = [0, 0];
addEventListener("resize", () => {
  if (innerWidth !== fitted[0] || Math.abs(innerHeight - fitted[1]) > 110) { fitted = [innerWidth, innerHeight]; fitPhone(); }
});
fitted = [innerWidth, innerHeight];
fitPhone();
// And whenever the copy above it changes height: when Jakarta loads (fonts.ready can resolve before it
// has), the steps wrap differently and push the phone down.
new ResizeObserver(() => fitPhone()).observe($(".story-copy"));

// ---------- The band and Before ----------

const before = $("[data-before]");
const bandCanvas = $("[data-band]");
const band = makeBand(bandCanvas, page.feeling, { tight: 64 });
onFeeling((f) => band?.setFeeling(f));

// Two handovers, both like the app's Today ↔ calendar sweep: the story slides
// up over the pinned hero, then Before slides up over the pinned story. The
// foil band rides the top edge of whichever section is arriving, and the one
// underneath eases back as it's covered.
const heroEl = $("[data-hero]");

function easeBack(el, edge) {
  const cover = clamp(1 - edge, 0, 1);
  el.style.transform = cover > 0 && !reduceMotion.matches ? `translateY(${-cover * 6}vh) scale(${1 - cover * 0.05})` : "";
  el.style.opacity = cover > 0 ? String(1 - cover * 0.5) : "";
}

function rideBand(edges) {
  const edge = edges.find((e) => e > -0.2 && e < 1.2);
  if (edge === undefined || reduceMotion.matches || !band) { bandCanvas.style.opacity = ""; return; }
  const travel = clamp(1 - edge, 0, 1);
  // Fade in over the first few percent, so a section resting at the bottom edge
  // shows no band, and out as the crest passes the top, so it doesn't linger.
  bandCanvas.style.opacity = String(0.92 * clamp(travel / 0.06, 0, 1) * clamp((edge + 0.2) / 0.2, 0, 1));
  band.set({ crest: edge, travel });
}

// ---------- One frame per scroll: read every position first, then write ----------

const glance = $("[data-glance]");
const depthEls = $$("[data-depth]", glance);
const closingEl = $("#get");
const footer = $(".footer");
let closingSky = null;

let queued = false;
function requestFrame() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
function frame() {
  queued = false;
  const vh = innerHeight, vw = innerWidth;
  // Read
  const sy = scrollY;
  const storyTop = story.getBoundingClientRect().top;
  const edge = before.getBoundingClientRect().top / vh;
  const heroH = heroEl.offsetHeight;
  const g = glance.getBoundingClientRect();
  const c = closingEl.getBoundingClientRect();
  // Write
  nav.classList.toggle("is-scrolled", sy > 12);
  setBeat(clamp(Math.floor((-storyTop + vh * 0.18) / (0.52 * vh)), 0, BEATS - 1));

  // A hero taller than the screen pins with its bottom showing.
  heroEl.style.top = heroH > vh ? `${vh - heroH}px` : "";
  heroSky?.hold(storyTop <= 0); // covered: stop drawing it
  rideBand([storyTop / vh, edge]);
  easeBack(heroEl, storyTop / vh);
  easeBack(stage, edge);

  // Widgets drift at different depths.
  const still = reduceMotion.matches || vw <= 980;
  const gp = (g.top + g.height / 2 - vh / 2) / vh; // 0 when centred
  depthEls.forEach((el) => { el.style.transform = still ? "" : `translate3d(0, ${(gp * +el.dataset.depth * 420).toFixed(1)}px, 0)`; });

  // The closing sky rises as you arrive; the footer sits on it.
  closingSky?.set({ reach: clamp(0.15 + clamp(1 - c.top / vh, 0, 1.4) * 0.5, 0, 0.72), instant: true });
}
addEventListener("scroll", requestFrame, { passive: true });
addEventListener("resize", requestFrame);

// ---------- 3. Before: the calendar of small skies ----------

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rand = rng(20261205);
const pick = (weights) => {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (const [k, w] of Object.entries(weights)) { if ((r -= w) <= 0) return k; }
  return Object.keys(weights)[0];
};

const DAYS = [
  { i: [["finish the pitch deck", "document"], ["call Mom", "phone"], ["go for a run", "shoe"]], r: [["Rina’s gift", "gift"], ["dentist", "tooth", "3:00 PM"]], refl: "Long, but good. Mom sounded happy.", look: "The deck got approved. Worth it." },
  { i: [["water the plants", "leaf"], ["read before bed", "book"]], r: [["parking B3", "pin"]], refl: "Slow morning. I liked it." },
  { i: [["send the invoice", "money"], ["cook something new", "fork"]], r: [["bins out tonight", "home"]], refl: "The new recipe needs more salt." },
  { i: [["write the first page", "pen"], ["walk Biscuit", "paw"]], r: [], refl: "One page is still a page." },
  { i: [["book the flights", "plane"], ["call Dad back", "phone"], ["tidy the desk", "home"]], r: [["passport renewal", "document"]], refl: "Flights booked. Desk still a mess." },
  { i: [["get groceries", "cart"], ["make soup", "cup"]], r: [["vitamins", "pill"]], refl: "Soup was the right call." },
  { i: [["lift at the gym", "dumbbell"], ["reply to Sam", "mail"]], r: [["haircut", "scissors", "5:30 PM"]], refl: "Felt strong today." },
  { i: [["practise piano", "music"], ["finish the book", "book"]], r: [], refl: "Twenty minutes of scales. Fine." },
  { i: [["ship the fix", "code"], ["stretch", "heart"]], r: [["standup", "clock", "9:30 AM"]], refl: "Fixed it before lunch, broke something after." },
  { i: [["coffee with Lea", "cup"], ["post the parcel", "send"]], r: [["Lea’s birthday next week", "gift"]], refl: "Lea is moving to Lisbon." },
  { i: [["rest", "moon"]], r: [], refl: "Did nothing, on purpose." },
  { i: [["go for a run", "shoe"], ["clean the bike", "car"]], r: [["return library books", "book"]], refl: "" },
];
const LOOKS = ["Still the best soup of the winter.", "Lea sent a photo of the new flat.", "The flights got cheaper a week later. Oh well."];

const MORNING_W = { sunny: 3, clear: 4, cloudy: 3, hazy: 2, snowy: 1.2, rainy: 1.4, stormy: 0.6 };
const near = (f) => {
  const i = FEELINGS.indexOf(f);
  const j = clamp(i + Math.round((rand() - 0.5) * 3), 0, 6);
  return FEELINGS[j];
};

function buildDays() {
  const days = [];
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  let tpl = 0;
  for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 1)) {
    const isToday = d.toDateString() === now.toDateString();
    const date = new Date(d);
    if (isToday) { days.push({ date, today: true }); continue; }
    if (rand() < 0.17) { days.push({ date, quiet: true }); continue; }
    const morning = pick(MORNING_W);
    const evening = rand() < 0.72 ? near(morning) : null;
    const t = DAYS[tpl++ % DAYS.length];
    const hh = 6 + Math.floor(rand() * 4), mm = Math.floor(rand() * 60);
    days.push({
      date, morning, evening,
      written: `${hh}:${String(mm).padStart(2, "0")} AM`,
      intentions: t.i.map(([text, glyph], k) => ({ id: `${+date}-i${k}`, text, glyph, done: rand() < 0.68 })),
      remembers: t.r.map(([text, glyph, time], k) => ({ id: `${+date}-r${k}`, text, glyph, time, kind: "remember" })),
      reflection: evening ? t.refl : "",
      look: t.look || (rand() < 0.14 ? LOOKS[Math.floor(rand() * LOOKS.length)] : ""),
    });
  }
  return days;
}
const days = buildDays();

const calendarEl = $("[data-calendar]");
function mostly(list) {
  const count = {};
  list.forEach((d) => { if (d.morning) count[d.morning] = (count[d.morning] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return top ? `mostly ${top[0]}` : "";
}

function renderCalendar() {
  const months = new Map();
  for (const d of days) {
    const k = `${d.date.getFullYear()}-${d.date.getMonth()}`;
    if (!months.has(k)) months.set(k, []);
    months.get(k).push(d);
  }
  let html = "";
  let idx = 0;
  for (const list of months.values()) {
    const first = list[0].date;
    const name = first.toLocaleDateString("en-GB", { month: "long" });
    const written = list.filter((d) => d.morning || d.today).length;
    const isCurrent = first.getMonth() === now.getMonth();
    const summary = isCurrent ? `${written} ${written === 1 ? "day" : "days"} so far` : `${written} days written · ${mostly(list)}`;
    const lead = (first.getDay() + 6) % 7; // Monday first
    html += `<div class="month"><h3>${name}</h3><p class="meta">${summary}</p><div class="month-grid">`;
    html += ["M", "T", "W", "T", "F", "S", "S"].map((w) => `<span class="wd" aria-hidden="true">${w}</span>`).join("");
    for (let i = 0; i < lead; i++) html += `<span class="cell blank" aria-hidden="true"></span>`;
    for (const d of list) {
      const n = d.date.getDate();
      const delay = `--d:${(idx++ * 0.012).toFixed(3)}s`;
      const label = d.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
      if (d.quiet) { html += `<span class="cell quiet" style="${delay}" aria-label="${label}, no sentence"><span class="n">${n}</span></span>`; continue; }
      const f = d.today ? page.feeling : d.morning;
      const bg = d.today ? swatch(page.feeling) : swatch(d.morning, d.evening);
      html += `<button type="button" class="cell written${d.today ? " today" : ""}${isDark(f) ? " dark" : ""}" style="${delay};background:${bg}" data-i="${days.indexOf(d)}" aria-label="${label}${d.today ? ", today" : `, ${d.morning}${d.evening && d.evening !== d.morning ? ` to ${d.evening}` : ""}`}"><span class="n">${n}</span></button>`;
    }
    html += `</div>${isCurrent ? `<p class="month-end">${glyphSVG("arrowDown", 2)} The calendar stops at today.</p>` : ""}</div>`;
  }
  calendarEl.innerHTML = html;
  $$(".month-end svg", calendarEl).forEach((s) => { s.style.width = "14px"; s.style.height = "14px"; });
}
renderCalendar();

const dayview = $("[data-dayview]");
const dvSky = makeSky($('[data-sky="dayview"]'), { leading: "sunny", reach: 0.34, live: false });
const dvSentence = new Sentence($("[data-dv-sentence]"));
let selected = -1;
let swapTimer = null;

function selectDay(i, { instant = false } = {}) {
  if (i === selected) return;
  selected = i;
  const d = days[i];
  $$(".cell.is-sel", calendarEl).forEach((c) => c.classList.remove("is-sel"));
  $(`.cell[data-i="${i}"]`, calendarEl)?.classList.add("is-sel");
  dayview.classList.add("is-swapping");
  const fill = () => {
    if (d.today) {
      $("[data-dv-date]").textContent = `${fmtDay(d.date)} · today`;
      dvSentence.render({ feeling: page.feeling, intentions: HERO_ITEMS.map((it, k) => ({ ...it, done: k === 0 })) }, { instant });
      $("[data-dv-reflection]").textContent = "";
      $("[data-dv-lookback]").innerHTML = "";
      dvSky?.set({ leading: page.feeling, trailing: page.feeling, reach: 0.4, hour: hourNow, instant });
      if (dvSky) dvSky.live = true;
    } else {
      $("[data-dv-date]").textContent = `${fmtDay(d.date)} · written ${d.written}`;
      dvSentence.render({ feeling: d.morning, ending: d.evening, past: true, intentions: d.intentions, remembers: d.remembers }, { instant });
      $("[data-dv-reflection]").textContent = d.reflection || "";
      const later = new Date(d.date); later.setDate(later.getDate() + 3 + (i % 9));
      $("[data-dv-lookback]").innerHTML = d.look && later <= now
        ? `<h4>Looking back</h4><p><i>${later.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</i>${d.look}</p>` : "";
      dvSky?.set({ leading: d.morning, trailing: d.evening || d.morning, reach: 0.34, hour: null, instant });
      if (dvSky) dvSky.live = false;
    }
  };
  clearTimeout(swapTimer);
  if (instant) { fill(); dayview.classList.remove("is-swapping"); return; }
  swapTimer = setTimeout(() => { fill(); requestAnimationFrame(() => dayview.classList.remove("is-swapping")); }, 140);
}

calendarEl.addEventListener("click", (e) => {
  const c = e.target.closest(".cell.written");
  if (c) selectDay(+c.dataset.i);
});
// Hovering previews on devices with a pointer.
if (matchMedia("(hover: hover)").matches) {
  let t;
  calendarEl.addEventListener("pointerover", (e) => {
    const c = e.target.closest(".cell.written");
    clearTimeout(t);
    if (c) t = setTimeout(() => selectDay(+c.dataset.i), 90);
  });
}
// Start on the most recent day with a look-back, else yesterday.
{
  let start = days.length - 2;
  for (let i = days.length - 2; i >= 0; i--) if (days[i].look && !days[i].quiet) { start = i; break; }
  while (start > 0 && days[start].quiet) start--;
  selectDay(start, { instant: true });
}

onFeeling((f) => {
  const t = days.findIndex((d) => d.today);
  const cell = $(`.cell[data-i="${t}"]`, calendarEl);
  if (cell) { cell.style.background = swatch(f); cell.classList.toggle("dark", isDark(f)); }
  $("[data-legend-today]").style.background = swatch(f);
  if (selected === t) { selected = -1; selectDay(t); }
});
$("[data-legend-today]").style.background = swatch(page.feeling);

// ---------- 4. Seven weathers ----------

const LINES = {
  sunny: ["Woke up", "sunny", "I want to", "go for a run"],
  clear: ["Woke up", "clear", "Hoping to", "read before bed"],
  cloudy: ["Woke up", "cloudy", "I’d like to", "water the plants"],
  hazy: ["Woke up", "hazy", "Planning to", "go slow"],
  snowy: ["Woke up", "snowy", "I want to", "make soup"],
  rainy: ["Woke up", "rainy", "I want to", "call Mom"],
  stormy: ["Woke up", "stormy", "I’d like to", "take one thing at a time"],
};
const row = $("[data-weather-row]");
row.innerHTML = FEELINGS.map((f, i) => {
  const p = palette(f);
  const bg = [
    `radial-gradient(70% 55% at 18% 104%, ${css(p.leftDeep)}, transparent 72%)`,
    `radial-gradient(70% 55% at 88% 100%, ${css(p.rightDeep)}, transparent 72%)`,
    `radial-gradient(90% 60% at 50% 58%, ${css(p.glow, 0.9)}, transparent 70%)`,
    `linear-gradient(180deg, ${css(blend(p.glow, p.left, 0.35))} 0%, ${css(p.left)} 45%, ${css(p.right)} 100%)`,
  ].join(",");
  const [l1, w, l2, item] = LINES[f];
  return `<button type="button" class="wcard${isDark(f) ? " dark" : ""}${f === "sunny" ? " is-open" : ""}" data-f="${f}" role="listitem" style="--d:${(i * 0.06).toFixed(2)}s" aria-label="${f}, ${MEANING[f]}">
    <span class="wbg" style="background:${bg}"></span><span class="grain"></span>
    <span class="winner">
      <span class="wglyph">${glyphSVG(FEELING_GLYPH[f], 2)}</span>
      <span class="wname">${f}</span>
      <span class="wmean">${MEANING[f]}</span>
      <span class="wline"><span class="lead">${l1}</span> ${w}<span class="lead">. ${l2}</span> ${item}<span class="lead">.</span></span>
    </span>
  </button>`;
}).join("");
function openCard(card) { $$(".wcard", row).forEach((c) => c.classList.toggle("is-open", c === card)); }
row.addEventListener("click", (e) => { const c = e.target.closest(".wcard"); if (c) { openCard(c); setFeeling(c.dataset.f); } });
if (matchMedia("(hover: hover)").matches) row.addEventListener("pointerover", (e) => { const c = e.target.closest(".wcard"); if (c) openCard(c); });
onFeeling((f) => openCard($(`.wcard[data-f="${f}"]`, row)));

// ---------- 5. Widgets and nudges ----------

const glanceSky = makeSky($('[data-sky="glance"]'), { leading: "sunny", reach: 1, hour: 9.7, grain: 0.05 });
$("[data-lock-date]").textContent = fmtDay(now);
$("[data-lock-time]").textContent = fmtClock(now).replace(/\s?[AP]M/, "");
$("[data-widget-date]").textContent = fmtDay(now);
const widgetSentence = new Sentence($("[data-widget-sentence]"));
const widget = { intentions: [
  { id: "w-mom", text: "call Mom", glyph: "phone", done: true },
  { id: "w-run", text: "go for a run", glyph: "shoe" },
] , remembers: [{ id: "w-dent", text: "dentist", glyph: "tooth", time: "3:00 PM", kind: "remember" }] };
const drawWidget = () => widgetSentence.render({ feeling: page.feeling, ...widget });
function widgetSky(f) {
  const p = palette(f);
  $("[data-widget-sky]").style.background = `radial-gradient(70% 70% at 15% 120%, ${css(p.leftDeep, 0.95)}, transparent 70%), radial-gradient(70% 70% at 90% 115%, ${css(p.rightDeep, 0.9)}, transparent 70%), linear-gradient(180deg, transparent 38%, ${css(p.glow, 0.85)} 100%)`;
  const done = widget.intentions.filter((i) => i.done).length;
  $(".lock-widget").innerHTML = `<span class="lock-glyph">${glyphSVG(FEELING_GLYPH[f], 2)}</span><span><b>${widget.intentions.find((i) => !i.done)?.text || "All done"}</b><br><span class="dim">${widget.intentions.length + widget.remembers.length} things · ${done} done</span></span>`;
}
$("[data-widget]").addEventListener("click", (e) => {
  const w = e.target.closest(".w.tok[data-owner]");
  if (!w) return;
  const it = widget.intentions.find((i) => i.id === w.dataset.owner);
  if (!it) return;
  it.done = !it.done;
  drawWidget();
  widgetSky(page.feeling);
});
$("[data-note-weathers]").innerHTML = FEELINGS.map((f) => `<span style="background:${swatch(f)};color:${isDark(f) ? "#fff" : "var(--ink)"}" title="${f}">${glyphSVG(FEELING_GLYPH[f], 2)}</span>`).join("");
drawWidget();
widgetSky(page.feeling);
onFeeling((f) => { drawWidget(); widgetSky(f); glanceSky?.set({ leading: f, trailing: f }); });

// ---------- Reveals ----------

const revealer = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    e.target.classList.add("is-in");
    revealer.unobserve(e.target);
    if (e.target === calendarEl) setTimeout(() => calendarEl.classList.add("is-settled"), 1300);
  }
}, { threshold: 0.18 });
[...$$("[data-reveal]"), calendarEl, row].forEach((el) => revealer.observe(el));

// ---------- 7. Closing ----------

closingSky = makeSky($('[data-sky="closing"]'), { leading: "sunny", reach: 0.2, hour: hourNow });
const closing = { feeling: null, ask: true, pill: true };
const footerOn = (f) => footer.classList.toggle("on-dark", isDark(f));
const closingSentence = new Sentence($("[data-closing-sentence]"), {
  onPill: (pill) => pickWeather(pill, {
    title: "How did you wake up?", current: closing.feeling,
    choose: (f) => { closing.feeling = f; closingSentence.render(closing); closingSky?.set({ leading: f, trailing: f }); footerOn(f); },
  }),
});
closingSentence.render(closing, { instant: true });
onFeeling((f) => { if (!closing.feeling) { closingSky?.set({ leading: f, trailing: f }); footerOn(f); } });
footerOn(page.feeling);
// The closing sky runs on under the footer: make it as much taller as the footer is.
new ResizeObserver(() => closingEl.style.setProperty("--foot-h", `${footer.offsetHeight}px`)).observe(footer);

// ---------- In-page links ----------
// Every "#…" link glides to its section (a jump with Reduce Motion). "Join the beta" then puts the cursor in
// the email field, on devices with a mouse only, so a phone's keyboard doesn't cover the form.

function whenScrollStops(done) {
  let last = -1, still = 0;
  const tick = () => {
    if (Math.abs(scrollY - last) < 1) still++; else still = 0;
    last = scrollY;
    if (still >= 6) done(); else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]:not(.skip)');
  if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  const id = link.getAttribute("href").slice(1);
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  // The closing section fills the screen, so it lines up with the top; the others leave room for the nav.
  const top = id === "top" ? 0 : target.getBoundingClientRect().top + scrollY - (id === "get" ? 0 : pad);
  scrollTo({ top, behavior: reduceMotion.matches ? "instant" : "smooth" });
  history.replaceState(null, "", `#${id}`);
  if (link.hasAttribute("data-join-link") && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    whenScrollStops(() => joinForm.classList.contains("is-done") || joinForm.elements.email.focus({ preventScroll: true }));
  }
});

// ---------- The beta list ----------
// Posts to the Worker in server/ (daytoday.muhraufan.com/api/*). Anywhere else, such as the local
// preview, it uses `wrangler dev` on port 8787.

const joinForm = $("[data-join]");
const joinNote = $("[data-join-note]");
const JOIN_API = /(^|\.)muhraufan\.com$/.test(location.hostname) ? "/api/join" : "http://localhost:8787/api/join";
const JOIN_SAY = {
  joined: "We’ll email you when the TestFlight beta opens.",
  exists: "We’ll email you when the TestFlight beta opens.",
  email: "That email doesn’t look right. Check it and try again.",
  busy: "Too many tries from here. Try again in an hour.",
  failed: "Couldn’t reach the list. Check your connection and try again.",
};
function joinSay(key, error) {
  joinNote.textContent = JOIN_SAY[key];
  joinNote.classList.toggle("is-error", Boolean(error));
}
joinForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (joinForm.classList.contains("is-sending") || joinForm.classList.contains("is-done")) return;
  const input = joinForm.elements.email;
  const email = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { joinSay("email", true); input.focus(); return; }
  joinForm.classList.add("is-sending");
  let key = "failed";
  try {
    const res = await fetch(JOIN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, website: joinForm.elements.website.value, source: new URLSearchParams(location.search).get("ref") || "site" }),
    });
    const out = await res.json().catch(() => ({}));
    key = out.status || out.error || "failed";
  } catch { key = "failed"; }
  joinForm.classList.remove("is-sending");
  if (key === "joined" || key === "exists") {
    const done = joinForm.querySelector(".join-done");
    done.textContent = key === "joined" ? "You’re on the list." : "Already on the list.";
    joinForm.classList.add("is-done");
    done.removeAttribute("aria-hidden");
    done.focus({ preventScroll: true });
    joinSay(key);
  } else {
    joinSay(JOIN_SAY[key] ? key : "failed", true);
  }
});

requestFrame();
