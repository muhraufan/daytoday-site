// The words the page's JavaScript writes, in English: the source for every other language.
// Keys match web/lang/strings.md. Times in the demo data are 24-hour "HH:MM"; `time()` formats them.

const time = (hhmm, { ampm = true } = {}) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}${ampm ? (h < 12 ? " AM" : " PM") : ""}`;
};
const day = (d) => `${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;

export default {
  lang: "en",
  name: "English",

  // How the sentence is put together (sentence.js).
  grammar: {
    spaced: true,         // words split on spaces, a space between every box
    and: "and",           // "A and B", "A, B, and C"
    comma: ",",
    stop: ".",
    timeWord: "at",       // "dentist at 3:00 PM"
  },
  s: {
    wokeUp: "Woke up",
    how: "how?",
    question: "How did you wake up?",
    want: "I want to",
    wanted: "Wanted to",
    dontForget: "Don’t forget",
    remembered: "Remembered",
    ended: "Ended",
    pillLabel: (w) => `Woke up ${w}. Change the weather`,
    pillLabelEmpty: "Choose how you woke up",
  },

  weather: { sunny: "sunny", clear: "clear", cloudy: "cloudy", hazy: "hazy", snowy: "snowy", rainy: "rainy", stormy: "stormy" },
  meaning: {
    sunny: "bright, energised", clear: "steady, settled", cloudy: "neutral, meh", hazy: "foggy, tired",
    snowy: "slow, still", rainy: "low, sad", stormy: "overwhelmed",
  },

  time,
  clock: (hhmm) => time(hhmm, { ampm: false }),     // the phone's status bar and the Lock Screen
  day,
  dayShort: (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
  dayLabel: (d) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
  month: (d) => d.toLocaleDateString("en-GB", { month: "long" }),
  weekdays: ["M", "T", "W", "T", "F", "S", "S"],    // Monday first

  phone: {
    yesterday: (d) => `${day(d)} · yesterday`,
    written: (t) => `Written ${time(t)}`,
    writtenDone: (t, done, total) => `Written ${time(t)} · ${done} of ${total} done`,
    sealed: (t, end) => `Written ${time(t)} · settled at ${time(end)}`,
  },
  cal: {
    soFar: (n) => `${n} ${n === 1 ? "day" : "days"} so far`,
    written: (n, w) => `${n} days written${w ? ` · mostly ${w}` : ""}`,
    stops: "The calendar stops at today.",
    cellBlank: (d) => `${d}, no sentence`,
    cellToday: (d) => `${d}, today`,
    cellDay: (d, from, to) => `${d}, ${from}${to ? ` to ${to}` : ""}`,
  },
  dv: {
    today: (d) => `${d} · today`,
    written: (d, t) => `${d} · written ${t}`,
    lookingBack: "Looking back",
  },
  // The Android waitlist form (join.js). Words: brand/copy/android-waitlist.md §1.
  android: {
    joined: "You’re on the list.",
    exists: "You’re already on the list.",
    noteJoined: "A welcome note is on its way. I’ll write again when Day to Day is on Google Play.",
    noteExists: "You’ll hear from me when Day to Day is on Google Play.",
    error: {
      email: "That email doesn’t look right. Check it and try again.",
      busy: "Too many tries from here. Try again in an hour.",
      server: "Couldn’t reach the list. Try again in a moment.",
      closed: "The waitlist is closed. Day to Day is on Google Play.",
    },
  },
  glance: {
    allDone: "All done",
    count: (n, done) => `${n} things · ${done} done`,
  },

  // Today as a card (card.js). The app's own words: brand/copy/today-card.md, photo-stickers.md.
  share: {
    hintToday: "Tap share to turn today into a card.",
    hintCard: "Tap a sticker to show its words on the card, or a photo to add it.",
    shareToday: "Share today",
    addPhoto: "Add a photo",
    photo: (n, total) => `Photo ${n} of ${total}`,
  },
  // The Supporter Pack (pack.js). Names: brand/copy/sky-palette-names.md.
  pack: {
    names: { classic: "Original", film: "Film", riso: "Ink", earth: "Earth", sorbet: "Sorbet", rain: "Rain", storm: "Storm", snow: "Snow" },
    question: "How did you wake up?",
    feels: (w) => `Woke up ${w}`,
    // The sentence is the app's own for the month in pack.js (PosterLine.swift, pattern 6): change both together.
    // The sample month's title (grey: the year) and sentence (a weather is { w }).
    posterTitle: ["November", { grey: "2026" }],
    posterLine: ["November started and ended", { w: "clear" }, ", with a", { w: "sunny" }, " middle."],
  },

  // The demo: the user's own words.
  demo: {
    hero: [
      { id: "h-mom", text: "call Mom", glyph: "phone" },
      { id: "h-run", text: "go for a run", glyph: "shoe" },
    ],
    story: {
      intentions: [
        { id: "deck", text: "finish the pitch deck", glyph: "document" },
        { id: "mom", text: "call Mom", glyph: "phone" },
        { id: "run", text: "go for a run", glyph: "shoe" },
      ],
      remembers: [
        { id: "gift", text: "Rina’s gift", glyph: "gift", kind: "remember" },
        { id: "dent", text: "dentist", glyph: "tooth", time: "15:00", kind: "remember" },
      ],
      reflection: "Long, but good. Mom sounded happy.",
    },
    // Today as a card. Two photos go on it (card.js).
    card: {
      intentions: [
        { id: "c-deck", text: "finish the deck", glyph: "document" },
        { id: "c-water", text: "water the plants", glyph: "leaf" },
        { id: "c-mom", text: "call Mom", glyph: "phone", done: true },
      ],
      remembers: [{ id: "c-dent", text: "dentist", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    widget: {
      intentions: [
        { id: "w-mom", text: "call Mom", glyph: "phone", done: true },
        { id: "w-run", text: "go for a run", glyph: "shoe" },
      ],
      remembers: [{ id: "w-dent", text: "dentist", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    // The seven weather cards: [intention frame, thing]. The opening is s.wokeUp.
    cards: {
      sunny: ["I want to", "go for a run"],
      clear: ["Hoping to", "read before bed"],
      cloudy: ["I’d like to", "water the plants"],
      hazy: ["Planning to", "go slow"],
      snowy: ["I want to", "make soup"],
      rainy: ["I want to", "call Mom"],
      stormy: ["I’d like to", "take one thing at a time"],
    },
    // The calendar's sample days: i = things to do, r = to remember (with an optional time), refl = the evening line.
    days: [
      { i: [["finish the pitch deck", "document"], ["call Mom", "phone"], ["go for a run", "shoe"]], r: [["Rina’s gift", "gift"], ["dentist", "tooth", "15:00"]], refl: "Long, but good. Mom sounded happy.", look: "The deck got approved. Worth it." },
      { i: [["water the plants", "leaf"], ["read before bed", "book"]], r: [["parking B3", "pin"]], refl: "Slow morning. I liked it." },
      { i: [["send the invoice", "money"], ["cook something new", "fork"]], r: [["bins out tonight", "home"]], refl: "The new recipe needs more salt." },
      { i: [["write the first page", "pen"], ["walk Biscuit", "paw"]], r: [], refl: "One page is still a page." },
      { i: [["book the flights", "plane"], ["call Dad back", "phone"], ["tidy the desk", "home"]], r: [["passport renewal", "document"]], refl: "Flights booked. Desk still a mess." },
      { i: [["get groceries", "cart"], ["make soup", "cup"]], r: [["vitamins", "pill"]], refl: "Soup was the right call." },
      { i: [["lift at the gym", "dumbbell"], ["reply to Sam", "mail"]], r: [["haircut", "scissors", "17:30"]], refl: "Felt strong today." },
      { i: [["practise piano", "music"], ["finish the book", "book"]], r: [], refl: "Twenty minutes of scales. Fine." },
      { i: [["ship the fix", "code"], ["stretch", "heart"]], r: [["standup", "clock", "09:30"]], refl: "Fixed it before lunch, broke something after." },
      { i: [["coffee with Lea", "cup"], ["post the parcel", "send"]], r: [["Lea’s birthday next week", "gift"]], refl: "Lea is moving to Lisbon." },
      { i: [["rest", "moon"]], r: [], refl: "Did nothing, on purpose." },
      { i: [["go for a run", "shoe"], ["clean the bike", "car"]], r: [["return library books", "book"]], refl: "" },
    ],
    looks: ["Still the best soup of the winter.", "Lea sent a photo of the new flat.", "The flights got cheaper a week later. Oh well."],
  },
};
