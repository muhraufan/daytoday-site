// The words the page's JavaScript writes, in Japanese. Keys match web/lang/strings.md.
// Source: brand/copy/ja/ (the app's approved Japanese) and brand/copy/ja/site.md (the site's).
// The sentence follows brand/copy/ja/sentence.md: every lead-in is a frame, the things follow as a
// list joined by 「、」, nothing is conjugated, and there are no spaces between words.
// From brand/copy/ja/site.md (the language expert, 9 December 2026), with the app's approved words.

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const time = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h}:${String(m).padStart(2, "0")}`;
};
// The app's format: 「12月5日 土曜日」.
const day = (d) => `${d.getMonth() + 1}月${d.getDate()}日 ${WEEK[d.getDay()]}曜日`;

export default {
  lang: "ja",
  name: "日本語",

  grammar: {
    spaced: false,        // a frame or a thing is one box; no spaces, except before a sign or a time
    and: null,            // 「A、B、C」: no word for "and"
    comma: "、",
    stop: "。",
    timeWord: null,       // 「歯医者 15:00」
  },
  s: {
    // site.md §9 (9 Dec): today 「今日は」 (the empty pill reads 「今日は［どう？］」, as the app),
    // a past day 「始まりは」, and the weather cards keep 「起きたら」, as the app rotates its openings.
    wokeUp: "今日は",
    wokeUpPast: "始まりは",
    cardOpening: "起きたら",
    how: "どう？",
    question: "今日の気分は、どんな天気？",   // the app's morning question
    want: "やりたいことは、",
    wanted: "やりたかったことは、",
    dontForget: "忘れずに、",
    remembered: "覚えておいたのは、",
    ended: "終わりは",
    pillLabel: (w) => `今日は${w}。天気を変える`,
    pillLabelEmpty: "天気を選ぶ",
  },

  weather: { sunny: "快晴", clear: "晴れ", cloudy: "くもり", hazy: "霧", snowy: "雪", rainy: "雨", stormy: "嵐" },
  meaning: {
    sunny: "明るい、元気", clear: "落ち着いてる、ぶれない", cloudy: "ふつう、まあまあ", hazy: "ぼんやり、疲れぎみ",
    snowy: "ゆっくり、じっと", rainy: "沈みぎみ、かなしい", stormy: "いっぱいいっぱい",
  },

  time,
  clock: time,
  day,
  dayShort: (d) => `${d.getMonth() + 1}月${d.getDate()}日`,
  dayLabel: day,
  month: (d) => `${d.getMonth() + 1}月`,
  weekdays: ["月", "火", "水", "木", "金", "土", "日"],

  phone: {
    yesterday: (d) => `きのう・${day(d)}`,
    written: (t) => `${time(t)}に書いた`,                                    // app: Written %@
    writtenDone: (t, done, total) => `${time(t)}に書いた・${total}件中${done}件完了`, // app
    sealed: (t, end) => `${time(t)}に書いた・${time(end)}に小さな空に`,
  },
  cal: {
    soFar: (n) => `いまのところ${n}日`,                                      // app
    written: (n, w) => `${n}日書いた${w ? `・おおむね${w}` : ""}`,            // app
    stops: "カレンダーは今日まで。",
    cellBlank: (d) => `${d}。書かなかった日`,                                // app
    cellToday: (d) => `${d}、今日`,
    cellDay: (d, from, to) => `${d}、${from}${to ? `から${to}` : ""}`,
  },
  dv: {
    today: (d) => `${d}・今日`,
    written: (d, t) => `${d}・${t}に書いた`,                                 // app
    lookingBack: "ふりかえり",                                               // app
  },
  glance: {
    allDone: "すべて完了",
    count: (n, done) => `${n}件・${done}件完了`,
  },

  // Today as a card (card.js) and the Supporter Pack (pack.js). Words: brand/copy/site-card-and-pack-languages.md; the rest are the app's.
  share: {
    hintToday: "共有ボタンをタップすると、今日がカードになります。",
    hintCard: "ステッカーをタップすると言葉が、\n写真をタップすると写真がカードに入ります。",
    shareToday: "今日を共有",
    addPhoto: "写真を追加",
    photo: (n, total) => `写真、${total}枚中${n}枚目`,
  },
  pack: {
    names: { classic: "オリジナル", film: "フィルム", riso: "インク", earth: "アースカラー", sorbet: "シャーベット", rain: "雨", storm: "嵐", snow: "雪" },
    question: "今日の気分は、どんな天気？",
    feels: (w) => `今日は${w}`,
    posterTitle: [{ grey: "2026年" }, "11月"],
    posterLine: ["11月は|始まりも終わりも", { w: "clear" }, "で、|中旬は", { w: "sunny" }, "でした。"],
  },

  // The demo: the user's own words, as a Japanese user types them (site.md §9). Stickers as noted there.
  demo: {
    hero: [
      { id: "h-mom", text: "母に電話", glyph: "heart" },
      { id: "h-run", text: "ランニング", glyph: "shoe" },
    ],
    story: {
      intentions: [
        { id: "deck", text: "資料の仕上げ", glyph: "document" },
        { id: "mom", text: "母に電話", glyph: "heart" },
        { id: "run", text: "ランニング", glyph: "shoe" },
      ],
      remembers: [
        { id: "gift", text: "リナへのプレゼント", glyph: "gift", kind: "remember" },
        { id: "dent", text: "歯医者", glyph: "tooth", time: "15:00", kind: "remember" },
      ],
      reflection: "長かったけど、いい日。母の声が楽しそうだった。",
    },
    card: {
      intentions: [
        { id: "c-deck", text: "資料の仕上げ", glyph: "document" },
        { id: "c-water", text: "植物に水やり", glyph: "leaf" },
        { id: "c-mom", text: "母に電話", glyph: "heart", done: true },
      ],
      remembers: [{ id: "c-dent", text: "歯医者", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    widget: {
      intentions: [
        { id: "w-mom", text: "母に電話", glyph: "heart", done: true },
        { id: "w-run", text: "ランニング", glyph: "shoe" },
      ],
      remembers: [{ id: "w-dent", text: "歯医者", glyph: "tooth", time: "15:00", kind: "remember" }],
    },
    cards: {
      sunny: ["やりたいことは、", "ランニング"],
      clear: ["できたら、", "寝る前に読書"],
      cloudy: ["やりたいことは、", "植物に水やり"],
      hazy: ["予定は、", "ゆっくりすごす"],
      snowy: ["やりたいことは、", "豚汁づくり"],
      rainy: ["やりたいことは、", "母に電話"],
      stormy: ["できたら、", "ひとつずつ片づける"],
    },
    // The calendar's sample days. Names: 母, 父, リナ, ユイ (Lea), 佐藤さん (Sam), ムギ the dog (Biscuit).
    days: [
      { i: [["資料の仕上げ", "document"], ["母に電話", "heart"], ["ランニング", "shoe"]], r: [["リナへのプレゼント", "gift"], ["歯医者", "tooth", "15:00"]], refl: "長かったけど、いい日。母の声が楽しそうだった。", look: "資料、通った。がんばってよかった。" },
      { i: [["植物に水やり", "leaf"], ["寝る前に読書", "book"]], r: [["駐車場 B3", "pin"]], refl: "ゆっくりした朝。こういうのもいい。" },
      { i: [["請求書を送る", "money"], ["新しいレシピに挑戦", "fork"]], r: [["今夜ゴミ出し", "home"]], refl: "新しいレシピは、塩をもう少し。" },
      { i: [["1ページ目を書く", "pen"], ["ムギの散歩", "paw"]], r: [], refl: "1ページでも、1ページ。" },
      { i: [["航空券の予約", "plane"], ["父に折り返し電話", "phone"], ["机の片づけ", "home"]], r: [["パスポートの更新", "document"]], refl: "航空券はとれた。机はまだ散らかったまま。" },
      { i: [["買い出し", "cart"], ["豚汁づくり", "cup"]], r: [["サプリ", "pill"]], refl: "豚汁にして正解。" },
      { i: [["ジムで筋トレ", "dumbbell"], ["佐藤さんに返信", "mail"]], r: [["美容院", "scissors", "17:30"]], refl: "今日は体がよく動いた。" },
      { i: [["ピアノの練習", "music"], ["本を読み終える", "book"]], r: [], refl: "スケールを20分。まあ、よし。" },
      { i: [["修正をリリース", "code"], ["ストレッチ", "heart"]], r: [["朝会", "clock", "09:30"]], refl: "昼前に直して、昼過ぎに別のところを壊した。" },
      { i: [["ユイとカフェ", "cup"], ["荷物を発送", "send"]], r: [["来週はユイの誕生日", "gift"]], refl: "ユイが福岡に引っ越すらしい。" },
      { i: [["休む", "moon"]], r: [], refl: "あえて、何もしなかった。" },
      { i: [["ランニング", "shoe"], ["自転車の掃除", "car"]], r: [["図書館の本を返す", "book"]], refl: "" },
    ],
    looks: ["この冬いちばんの豚汁だった。", "ユイから新しい部屋の写真が届いた。", "航空券、一週間後のほうが安かった。まあいいか。"],
  },
  // The Android waitlist form (join.js). Words: brand/copy/ja/site.md, "Android waitlist".
  android: {
    joined: "登録できました。",
    exists: "このアドレスは登録済みです。",
    noteJoined: "登録のお礼をお送りしました。Google Playで配信を始めたら、またご連絡します。",
    noteExists: "Google Playで配信を始めたら、お知らせします。",
    error: {
      email: "メールアドレスが正しくないようです。確認して、もう一度お試しください。",
      busy: "この接続からの試行が多すぎます。1時間ほどしてから、もう一度お試しください。",
      server: "登録できませんでした。少ししてから、もう一度お試しください。",
      closed: "案内リストの受付は終了しました。Day to DayはGoogle Playで配信中です。",
    },
  },
};
