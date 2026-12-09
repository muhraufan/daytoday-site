// The page's language: the <html lang> the page was built with (web/tools/translate.mjs).
// Every language's words are imported here, so the deploy's version stamp reaches them all.
import en from "./lang/en.js?v=1f1c0d1da2";
import ja from "./lang/ja.js?v=1f1c0d1da2";

const ALL = { en, ja };
export const LANG = document.documentElement.lang.split("-")[0];
const base = ALL[LANG] || en;

// A language that hasn't got a piece yet falls back to English for it.
export const T = {
  ...en, ...base,
  demo: Object.fromEntries(Object.keys(en.demo).map((k) => [k, base.demo?.[k] ?? en.demo[k]])),
};
