// The Android waitlist form (index.html #android): sends the email to the Worker (server/src/worker.js,
// POST /api/android/join) with the page's language, so its emails come in that language.
// Built like the old beta form: one pill, the field turns into "You're on the list." when it's done.

import { T, LANG } from "./i18n.js?v=f1dc9025da";

const form = document.querySelector('[data-join="android"]');
if (form) init(form);

function init(form) {
  const note = form.querySelector("[data-join-note]");
  const done = form.querySelector(".join-done");
  const input = form.elements.email;
  const say = T.android;
  const api = /(^|\.)muhraufan\.com$/.test(location.hostname) ? "/api/android/join" : "http://localhost:8787/api/android/join";

  const tell = (text, error) => {
    note.textContent = text;
    note.classList.toggle("is-error", Boolean(error));
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.classList.contains("is-sending") || form.classList.contains("is-done")) return;
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { tell(say.error.email, true); input.focus(); return; }
    form.classList.add("is-sending");
    let key = "server";
    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email, lang: LANG, website: form.elements.website.value,
        }),
      });
      const out = await res.json().catch(() => ({}));
      key = out.status || out.error || "server";
    } catch { key = "server"; }
    form.classList.remove("is-sending");
    if (key === "joined" || key === "exists") {
      done.textContent = key === "joined" ? say.joined : say.exists;
      form.classList.add("is-done");
      done.removeAttribute("aria-hidden");
      done.focus({ preventScroll: true });
      tell(key === "joined" ? say.noteJoined : say.noteExists);
    } else {
      tell(say.error[key] || say.error.server, true);
    }
  });
}
