// The words the page's JavaScript writes, in Simplified Chinese (zh-Hans). Keys match web/lang/strings.md.
// Source: the app's approved Chinese (DayToDay/Resources/Localizable.xcstrings, brand/copy/zh-Hans/) and
// brand/copy/zh-Hans/site.md (the site's). The sentence follows brand/copy/zh-Hans/sentence.md: every
// lead-in for the things is a label ending in "：", the things follow joined by "、", nothing is conjugated,
// and there are no spaces between words, except before a sign or a time ("牙医 15:00").
// From brand/copy/zh-Hans/site.md (the language expert, 9 December 2026), with the app's approved words.

const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
const time = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};
// The app's format: "12月5日 星期六".
const day = (d) => `${d.getMonth() + 1}月${d.getDate()}日 星期${WEEK[d.getDay()]}`;

export default {
  lang: "zh",
  name: "简体中文",

  grammar: {
    spaced: false,        // a frame or a thing is one box; no spaces, except before a sign or a time
    and: null,            // "A、B、C": no word for "and"
    comma: "、",
    stop: "。",
    timeWord: null,       // "牙医 15:00"
  },
  s: {
    wokeUp: "今天是",                 // the app's usual opening
    wokeUpPast: "一开始是",
    cardOpening: "醒来是",            // the weather cards, one of the app's rotating openings
    how: "什么天气？",
    question: "今天的心情，是什么天气？",
    want: "想做的：",
    wanted: "那天想做的：",
    dontForget: "别忘了：",
    remembered: "那天记着的：",
    ended: "最后是",
    pillLabel: (w) => `今天是${w}。更改天气`,
    pillLabelEmpty: "选择天气",
  },

  weather: { sunny: "晴天", clear: "多云", cloudy: "阴天", hazy: "雾天", snowy: "雪天", rainy: "雨天", stormy: "雷雨" },
  meaning: {
    sunny: "明朗、有劲", clear: "平稳、心里有底", cloudy: "一般、还行", hazy: "迷糊、有点累",
    snowy: "慢下来、不想动", rainy: "低落、难过", stormy: "喘不过气",
  },

  time,
  clock: time,
  day,
  dayShort: (d) => `${d.getMonth() + 1}月${d.getDate()}日`,
  dayLabel: day,
  month: (d) => `${d.getMonth() + 1}月`,
  weekdays: ["一", "二", "三", "四", "五", "六", "日"],

  phone: {
    yesterday: (d) => `昨天·${day(d)}`,                                         // app: Yesterday · %@
    written: (t) => `写于 ${time(t)}`,                                          // app: Written %@
    writtenDone: (t, done, total) => `写于 ${time(t)}·${total} 件中做完 ${done} 件`, // app
    sealed: (t, end) => `写于 ${time(t)}·${time(end)} 变成一小片天空`,
  },
  cal: {
    soFar: (n) => `这个月写了 ${n} 天`,                                         // app (changed 9 Dec)
    written: (n, w) => `写了 ${n} 天${w ? `·大多是${w}` : ""}`,                  // app
    stops: "日历只到今天。",
    cellBlank: (d) => `${d}。没写`,
    cellToday: (d) => `${d}，今天`,
    cellDay: (d, from, to) => `${d}，${from}${to ? `转${to}` : ""}`,            // 晴天转阴天, as a forecast says it
  },
  dv: {
    today: (d) => `${d}·今天`,
    written: (d, t) => `${d}·写于 ${t}`,                                        // app: · written %@
    lookingBack: "回顾",                                                        // app
  },
  glance: {
    allDone: "都做完了",
    count: (n, done) => `${n} 件·做完 ${done} 件`,
  },

  // Today as a card (card.js) and the Supporter Pack (pack.js). Words: brand/copy/site-card-and-pack-languages.md; the rest are the app's.
  share: {
    hintToday: "轻点共享按钮，把今天做成卡片。",
    hintCard: "轻点贴纸，卡片上会显示你写的字；\n轻点照片，就会把照片放上去。",
    shareToday: "共享今天",
    addPhoto: "添加照片",
    photo: (n, total) => `照片，第 ${n} 张，共 ${total} 张`,
  },
  pack: {
    names: { classic: "经典", film: "胶片", riso: "油墨", earth: "大地", sorbet: "冰沙", rain: "雨天", storm: "雷雨", snow: "雪天" },
    question: "今天的心情，是什么天气？",
    feels: (w) => `今天是${w}`,
    posterTitle: [{ grey: "2026年" }, "11月"],
    posterLine: ["11月初和月底|都是", { w: "clear" }, "，|月中是", { w: "sunny" }, "。"],
  },

  // The demo: the user's own words, as a Chinese user types them (site.md §9). Stickers as noted there.
  demo: {
    hero: [
      { id: "h-mom", text: "给妈妈打电话", glyph: "heart" },
      { id: "h-run", text: "跑步", glyph: "shoe" },
    ],
    story: {
      intentions: [
        { id: "deck", text: "幻灯片收尾", glyph: "document" },
        { id: "mom", text: "给妈妈打电话", glyph: "heart" },
        { id: "run", text: "跑步", glyph: "shoe" },
      ],
      remembers: [
        { id: "gift", text: "给丽娜的礼物", glyph: "gift", kind: "remember" },
        { id: "dent", text: "牙医", glyph: "tooth", time: "15:00", kind: "remember" },
      ],
      reflection: "很长的一天，但挺好。妈妈听起来很开心。",
    },
    card: {
      intentions: [
        { id: "c-deck", text: "幻灯片收尾", glyph: "document" },
        { id: "c-water", text: "浇花", glyph: "leaf" },
        { id: "c-mom", text: "给妈妈打电话", glyph: "heart", done: true },
      ],
      remembers: [{ id: "c-dent", text: "牙医", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    widget: {
      intentions: [
        { id: "w-mom", text: "给妈妈打电话", glyph: "heart", done: true },
        { id: "w-run", text: "跑步", glyph: "shoe" },
      ],
      remembers: [{ id: "w-dent", text: "牙医", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    cards: {
      sunny: ["想做的：", "跑步"],
      clear: ["有空的话：", "睡前看书"],
      cloudy: ["想做的：", "浇花"],
      hazy: ["打算：", "慢慢来"],
      snowy: ["想做的：", "炖萝卜排骨汤"],
      rainy: ["想做的：", "给妈妈打电话"],
      stormy: ["有空的话：", "一件一件来"],
    },
    // The calendar's sample days. Names: 妈妈, 爸爸, 丽娜, 小雅 (Lea), 老王 (Sam), 饼干 the dog (Biscuit).
    days: [
      { i: [["幻灯片收尾", "document"], ["给妈妈打电话", "heart"], ["跑步", "shoe"]], r: [["给丽娜的礼物", "gift"], ["牙医", "tooth", "15:00"]], refl: "很长的一天，但挺好。妈妈听起来很开心。", look: "方案过了。没白忙。" },
      { i: [["浇花", "leaf"], ["睡前看书", "book"]], r: [["停车 B3", "pin"]], refl: "慢悠悠的早上。这样也不错。" },
      { i: [["把发票发出去", null], ["试个新菜谱", null]], r: [["今晚倒垃圾", "bin"]], refl: "新菜谱，盐还得再多放点。" },
      { i: [["写第一页", null], ["带饼干散步", "shoe"]], r: [], refl: "一页也是一页。" },
      { i: [["订机票", "plane"], ["给爸爸回电话", "heart"], ["收拾桌子", "broom"]], r: [["换护照", "plane"]], refl: "机票订好了。桌子还是乱的。" },
      { i: [["买菜", "cart"], ["炖萝卜排骨汤", "fork"]], r: [["维生素", "pill"]], refl: "炖汤，选对了。" },
      { i: [["去健身房", "dumbbell"], ["给老王回消息", "phone"]], r: [["理发", "scissors", "17:30"]], refl: "今天身体状态不错。" },
      { i: [["练琴", "music"], ["把小说看完", "book"]], r: [], refl: "练了二十分钟音阶。嗯，还行。" },
      { i: [["上线修复", "code"], ["拉伸", "dumbbell"]], r: [["早会", "person", "09:30"]], refl: "午饭前修好了，午饭后又弄坏了别的。" },
      { i: [["和小雅喝咖啡", "cup"], ["寄快递", "parcel"]], r: [["下周小雅生日", "gift"]], refl: "小雅好像要搬去成都了。" },
      { i: [["休息", "moon"]], r: [], refl: "特意什么都没做。" },
      { i: [["跑步", "shoe"], ["擦自行车", "bike"]], r: [["还图书馆的书", "book"]], refl: "" },
    ],
    looks: ["这个冬天最好喝的一锅汤。", "小雅发来了新家的照片。", "机票晚一周买更便宜。算了。"],
  },
  // The Android waitlist form (join.js). Words: brand/copy/zh-Hans/site.md, "Android waitlist".
  android: {
    joined: "你已加入名单。",
    exists: "你已经在名单上了。",
    noteJoined: "欢迎邮件已经发出。Day to Day 上架 Google Play 时，我会再写信给你。",
    noteExists: "Day to Day 上架 Google Play 时，我会告诉你。",
    error: {
      email: "这个邮箱地址好像不对。请检查后再试一次。",
      busy: "这个网络的尝试次数太多了。请一小时后再试。",
      server: "没能加入名单。请稍后再试一次。",
      closed: "等候名单已经关闭。Day to Day 已上架 Google Play。",
    },
  },
};
