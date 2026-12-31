// Every page loads this file, so it also brings the Japanese and Chinese heading fit.
import "./fit-headings.js?v=141e08e7f6";

// Local preview of sections that are held (data-release, tools/launch.json): add ?held=<name> to the URL.
// What they replace (data-retire) is hidden then.
// A deploy removes held sections, so this finds nothing there.
{
  const held = new URLSearchParams(location.search).get("held");
  if (held) {
    document.querySelectorAll(`[data-retire="${CSS.escape(held)}"]`).forEach((el) => { el.removeAttribute("id"); el.setAttribute("data-preview-gone", ""); });
    document.querySelectorAll(`[data-release="${CSS.escape(held)}"]:not(html)`).forEach((el) => el.removeAttribute("data-release"));
  }
}

// Local preview of the App Store launch (tools/phase.mjs): add ?launch to the URL. Deployed pages hold one phase only.
if (new URLSearchParams(location.search).has("launch")) {
  document.documentElement.classList.add("launch");
  // The deploy writes the launch day; the preview shows today in its place.
  const d = new Date(), en = document.documentElement.lang.startsWith("en");
  const date = en ? `${d.getDate()} ${d.toLocaleString("en-GB", { month: "long" })} ${d.getFullYear()}` : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  for (const el of document.querySelectorAll(".doc-meta")) el.textContent = el.textContent.replace("LAUNCHDATE", date);
}

// The language switcher is a <details> menu (web/tools/translate.mjs writes it), so it works without this.
// This only closes it the way a menu should: on a click outside, on Escape, and when focus leaves it.
for (const menu of document.querySelectorAll("[data-lang]")) {
  const close = (focus) => { if (!menu.open) return; menu.open = false; if (focus) menu.querySelector("summary").focus(); };
  document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) close(false); });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(true); } });
  menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) close(false); });
}
