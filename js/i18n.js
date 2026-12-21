// The page's language: the <html lang> the page was built with (web/tools/translate.mjs).
// Every language's words are imported here, so the deploy's version stamp reaches them all.
import en from "./lang/en.js?v=b1daa6f2f8";
import ja from "./lang/ja.js?v=b1daa6f2f8";
import zh from "./lang/zh.js?v=b1daa6f2f8";
import zhHant from "./lang/zh-hant.js?v=b1daa6f2f8";

const ALL = { en, ja, zh, "zh-hant": zhHant };
// A page whose full tag has words uses them (zh-Hant never takes zh's Simplified ones); zh-Hans takes zh's.
const TAG = document.documentElement.lang.toLowerCase();
export const LANG = TAG in ALL ? TAG : TAG.split("-")[0];
const base = ALL[LANG] || en;

// A language that hasn't got a piece yet falls back to English for it.
export const T = {
  ...en, ...base,
  demo: Object.fromEntries(Object.keys(en.demo).map((k) => [k, base.demo?.[k] ?? en.demo[k]])),
};
