// The words the page's JavaScript writes, in Traditional Chinese (zh-Hant, Taiwan usage). Keys match web/lang/strings.md.
// Source: the app's zh-Hant words (brand/copy/zh-Hant/README.md §4–§5, brand/copy/zh-Hant/strings.json). The sentence
// follows the zh-Hant engine: every lead-in for the things is a label ending in "：", the things follow joined by "、",
// nothing is conjugated, and there are no spaces between Chinese and Latin letters or digits, except before a
// thing's time ("牙醫 15:00").
// The language expert, 20 December 2026, approved on the owner's delegation. Not seen by a native reader.

const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
const time = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};
// The app's format: "12月5日 星期六".
const day = (d) => `${d.getMonth() + 1}月${d.getDate()}日 星期${WEEK[d.getDay()]}`;

export default {
  lang: "zh-Hant",
  name: "繁體中文",

  grammar: {
    spaced: false,        // a frame or a thing is one box; no spaces, except before a time
    and: null,            // "A、B、C": no word for "and"
    comma: "、",
    stop: "。",
    timeWord: null,       // "牙醫 15:00"
  },
  s: {
    wokeUp: "今天是",
    wokeUpPast: "一開始是",
    cardOpening: "醒來是",
    how: "什麼天氣？",
    question: "今天的心情，是什麼天氣？",
    want: "想做的：",
    wanted: "那天想做的：",
    dontForget: "別忘了：",
    remembered: "那天記著的：",
    ended: "最後是",
    pillLabel: (w) => `今天是${w}。更改天氣`,
    pillLabelEmpty: "選擇天氣",
  },

  weather: { sunny: "晴天", clear: "多雲", cloudy: "陰天", hazy: "霧天", snowy: "雪天", rainy: "雨天", stormy: "雷雨" },
  meaning: {
    sunny: "明朗、有勁", clear: "平穩、心裡有底", cloudy: "普通、還可以", hazy: "迷糊、有點累",
    snowy: "慢下來、不想動", rainy: "低落、難過", stormy: "喘不過氣",
  },

  time,
  clock: time,
  day,
  dayShort: (d) => `${d.getMonth() + 1}月${d.getDate()}日`,
  dayLabel: day,
  month: (d) => `${d.getMonth() + 1}月`,
  weekdays: ["一", "二", "三", "四", "五", "六", "日"],

  phone: {
    yesterday: (d) => `昨天·${day(d)}`,                                       // app: Yesterday · %@
    written: (t) => `寫於${time(t)}`,                                         // app: Written %@
    writtenDone: (t, done, total) => `寫於${time(t)}·${total}件中做完${done}件`, // app
    sealed: (t, end) => `寫於${time(t)}·${time(end)}變成一小片天空`,
  },
  cal: {
    soFar: (n) => `這個月寫了${n}天`,                                         // app
    written: (n, w) => `寫了${n}天${w ? `·大多是${w}` : ""}`,                  // app
    stops: "月曆只到今天。",
    cellBlank: (d) => `${d}。沒寫`,
    cellToday: (d) => `${d}，今天`,
    cellDay: (d, from, to) => `${d}，${from}${to ? `轉${to}` : ""}`,          // 晴天轉陰天, as a forecast says it
  },
  dv: {
    today: (d) => `${d}·今天`,
    written: (d, t) => `${d}·寫於${t}`,                                       // app: · written %@
    lookingBack: "回顧",                                                      // app
  },
  glance: {
    allDone: "都做完了",
    count: (n, done) => `${n}件·做完${done}件`,
  },

  // Today as a card (card.js) and the Supporter Pack (pack.js). Words: brand/copy/site-card-and-pack-languages.md; the rest are the app's.
  share: {
    hintToday: "點一下分享按鈕，把今天做成卡片。",
    hintCard: "點一下貼紙，卡片上會顯示你寫的字；\n點一下照片，就會把照片放上去。",
    shareToday: "分享今天",
    addPhoto: "加入照片",
    photo: (n, total) => `照片，第${n}張，共${total}張`,
  },
  pack: {
    names: { classic: "經典", film: "底片", riso: "墨水", earth: "大地", sorbet: "雪酪", rain: "雨天", storm: "雷雨", snow: "雪天" },
    question: "今天的心情，是什麼天氣？",
    feels: (w) => `今天是${w}`,
    posterTitle: [{ grey: "2026年" }, "11月"],
    posterLine: ["11月初和月底|都是", { w: "clear" }, "，|月中是", { w: "sunny" }, "。"],
  },

  // The demo: the user's own words, as someone in Taiwan types them. Calling someone is 打電話給媽媽 (Taiwan's order).
  demo: {
    hero: [
      { id: "h-mom", text: "打電話給媽媽", glyph: "heart" },
      { id: "h-run", text: "跑步", glyph: "shoe" },
    ],
    story: {
      intentions: [
        { id: "deck", text: "把簡報做完", glyph: "document" },
        { id: "mom", text: "打電話給媽媽", glyph: "heart" },
        { id: "run", text: "跑步", glyph: "shoe" },
      ],
      remembers: [
        { id: "gift", text: "給麗娜的禮物", glyph: "gift", kind: "remember" },
        { id: "dent", text: "牙醫", glyph: "tooth", time: "15:00", kind: "remember" },
      ],
      reflection: "很長的一天，但還不錯。媽媽聽起來很開心。",
    },
    card: {
      intentions: [
        { id: "c-deck", text: "把簡報做完", glyph: "document" },
        { id: "c-water", text: "澆花", glyph: "leaf" },
        { id: "c-mom", text: "打電話給媽媽", glyph: "heart", done: true },
      ],
      remembers: [{ id: "c-dent", text: "牙醫", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    widget: {
      intentions: [
        { id: "w-mom", text: "打電話給媽媽", glyph: "heart", done: true },
        { id: "w-run", text: "跑步", glyph: "shoe" },
      ],
      remembers: [{ id: "w-dent", text: "牙醫", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    cards: {
      sunny: ["想做的：", "跑步"],
      clear: ["有空的話：", "睡前看書"],
      cloudy: ["想做的：", "澆花"],
      hazy: ["打算：", "慢慢來"],
      snowy: ["想做的：", "燉蘿蔔排骨湯"],
      rainy: ["想做的：", "打電話給媽媽"],
      stormy: ["有空的話：", "一件一件來"],
    },
    // The calendar's sample days. Names: 媽媽, 爸爸, 麗娜, 小雅 (Lea), 老王 (Sam), 餅乾 the dog (Biscuit).
    days: [
      { i: [["把簡報做完", "document"], ["打電話給媽媽", "heart"], ["跑步", "shoe"]], r: [["給麗娜的禮物", "gift"], ["牙醫", "tooth", "15:00"]], refl: "很長的一天，但還不錯。媽媽聽起來很開心。", look: "提案過了。沒白忙。" },
      { i: [["澆花", "leaf"], ["睡前看書", "book"]], r: [["停車B3", "pin"]], refl: "慢悠悠的早上。這樣也不錯。" },
      { i: [["把發票寄出去", null], ["試個新食譜", null]], r: [["今晚倒垃圾", "bin"]], refl: "新食譜，鹽還得再多放一點。" },
      { i: [["寫第一頁", null], ["帶餅乾散步", "shoe"]], r: [], refl: "一頁也是一頁。" },
      { i: [["訂機票", "plane"], ["回電話給爸爸", "heart"], ["收拾桌子", "broom"]], r: [["換護照", "plane"]], refl: "機票訂好了。桌子還是亂的。" },
      { i: [["買菜", "cart"], ["燉蘿蔔排骨湯", "fork"]], r: [["維他命", "pill"]], refl: "燉湯，選對了。" },
      { i: [["去健身房", "dumbbell"], ["回老王訊息", "phone"]], r: [["剪頭髮", "scissors", "17:30"]], refl: "今天身體狀態不錯。" },
      { i: [["練琴", "music"], ["把小說看完", "book"]], r: [], refl: "練了二十分鐘音階。嗯，還可以。" },
      { i: [["修bug上線", "code"], ["伸展", "dumbbell"]], r: [["晨會", "person", "09:30"]], refl: "午餐前修好了，午餐後又弄壞了別的。" },
      { i: [["和小雅喝咖啡", "cup"], ["寄包裹", "parcel"]], r: [["下週小雅生日", "gift"]], refl: "小雅好像要搬去台南了。" },
      { i: [["休息", "moon"]], r: [], refl: "刻意什麼都沒做。" },
      { i: [["跑步", "shoe"], ["擦腳踏車", "bike"]], r: [["還圖書館的書", "book"]], refl: "" },
    ],
    looks: ["這個冬天最好喝的一鍋湯。", "小雅傳來了新家的照片。", "機票晚一週買更便宜。算了。"],
  },
  // The Android waitlist form (join.js).
  android: {
    joined: "你已加入名單。",
    exists: "你已經在名單上了。",
    noteJoined: "歡迎信已經寄出。Day to Day在Google Play上架時，我會再寫信給你。",
    noteExists: "Day to Day在Google Play上架時，我會通知你。",
    error: {
      email: "這個Email地址好像不對。請檢查後再試一次。",
      busy: "這個網路的嘗試次數太多了。請一小時後再試。",
      server: "無法加入名單。請稍後再試一次。",
      closed: "等候名單已經關閉。Day to Day已在Google Play上架。",
    },
  },
};
