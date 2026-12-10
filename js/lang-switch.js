// Every page loads this file, so it also brings the Japanese and Chinese heading fit.
import "./fit-headings.js?v=31bc425d94";

// The language switcher is a <details> menu (web/tools/translate.mjs writes it), so it works without this.
// This only closes it the way a menu should: on a click outside, on Escape, and when focus leaves it.
for (const menu of document.querySelectorAll("[data-lang]")) {
  const close = (focus) => { if (!menu.open) return; menu.open = false; if (focus) menu.querySelector("summary").focus(); };
  document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) close(false); });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(true); } });
  menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) close(false); });
}
