import { esc } from "../data.js";
export default (p) => {
  p.innerHTML =
    '<h2>Guestbook</h2><form><input required maxlength="50" aria-label="Name" placeholder="Your name"><textarea required maxlength="400" aria-label="Message" placeholder="Leave a note for Taarun"></textarea><button>Sign guestbook</button></form><p role="status"></p><section></section>';
  const status = p.querySelector("p"),
    feed = p.lastChild,
    form = p.querySelector("form");
  const local = () => JSON.parse(localStorage.book || "[]");
  const draw = (a) =>
    (feed.innerHTML = a
      .map((e) => "<hr><b>" + esc(e.name) + "</b><p>" + esc(e.message) + "</p>")
      .join(""));
  let offline = false;
  fetch("/api/studio")
    .then((r) => r.json())
    .then((d) => {
      if (!d.entries) throw Error();
      draw(d.entries);
    })
    .catch(() => {
      offline = true;
      status.textContent = "Local guestbook · Notes stay in this browser.";
      draw(local());
    });
  form.onsubmit = async (e) => {
    e.preventDefault();
    let entry = { name: form[0].value.trim(), message: form[1].value.trim() };
    if (!entry.name || !entry.message) return;
    if (offline) {
      let a = [entry, ...local()];
      localStorage.book = JSON.stringify(a);
      draw(a);
      form.reset();
      return;
    }
    form[2].disabled = true;
    try {
      let r = await fetch("/api/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (!r.ok) throw Error();
      status.textContent = "Thank you! Your note is waiting for approval.";
      form.reset();
    } catch {
      status.textContent = "Could not save your note. Please try again.";
    } finally {
      form[2].disabled = false;
    }
  };
};
