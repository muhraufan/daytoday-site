// The page's language: the <html lang> the page was built with (web/tools/translate.mjs).
// Every language's words are imported here, so the deploy's version stamp reaches them all.
import en from "./lang/en.js?v=f1dc9025da";
import ja from "./lang/ja.js?v=f1dc9025da";
import zh from "./lang/zh.js?v=f1dc9025da";

const ALL = { en, ja, zh };
export const LANG = document.documentElement.lang.split("-")[0];
const base = ALL[LANG] || en;

// A language that hasn't got a piece yet falls back to English for it.
export const T = {
  ...en, ...base,
  demo: Object.fromEntries(Object.keys(en.demo).map((k) => [k, base.demo?.[k] ?? en.demo[k]])),
};
