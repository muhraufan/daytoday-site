// Japanese and Chinese headings break only after punctuation (styles.css: word-break: keep-all, with a
// <wbr> after each mark from web/tools/translate.mjs). When one phrase is wider than the line, that would
// overflow or break before a 。, so such a heading goes back to the language's normal line breaking.
const HEADINGS = ":is(:lang(ja), :lang(zh)) :is(h1, h2, h3)";

function fit() {
  for (const h of document.querySelectorAll(HEADINGS)) {
    // Measured without the CSS's last resort (overflow-wrap: anywhere), which breaks anywhere instead of overflowing.
    h.classList.remove("cjk-loose");
    h.style.overflowWrap = "normal";
    const tooWide = h.scrollWidth > h.clientWidth + 1;
    h.style.overflowWrap = "";
    if (tooWide) h.classList.add("cjk-loose");
  }
}

if (document.querySelector(HEADINGS)) {
  fit();
  document.fonts?.ready.then(fit);
  document.fonts?.addEventListener("loadingdone", fit);
  let raf = 0;
  addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
}
