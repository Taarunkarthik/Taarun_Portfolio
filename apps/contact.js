import { email, links } from "../data.js";
export default (p) => {
  p.innerHTML =
    '<form class="compose"><h2>New message</h2><label>From<input required type="email" name="from" maxlength="254" autocomplete="email" placeholder="Your email for replies"></label><label>To<input readonly value="' +
    email +
    '"></label><label>Subject<input name="subject" required maxlength="150" placeholder="What’s this about?"></label><input type="text" hidden tabindex="-1" autocomplete="off" name="website"><textarea aria-label="Message" name="message" maxlength="5000" required placeholder="Write your message…"></textarea><footer><button type="submit">Send ➤</button><span role="status"></span><a hidden target="_blank" rel="noopener">Open draft in Gmail ↗</a></footer></form>' +
    links;
  const f = p.querySelector("form"),
    b = f.querySelector("button"),
    status = f.querySelector("span"),
    fallback = f.querySelector("a");
  f.oninput = () => {
    status.textContent = "";
    fallback.hidden = true;
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (b.disabled) return;
    let data = Object.fromEntries(new FormData(f));
    if (!data.subject.trim() || !data.message.trim()) {
      status.textContent = "Enter a subject and message.";
      return;
    }
    b.disabled = true;
    fallback.hidden = true;
    status.textContent = "Sending…";
    f.querySelectorAll("input,textarea").forEach((i) => (i.disabled = true));
    try {
      let r = await fetch("/api/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(30000),
      });
      let result = await r.json().catch(() => ({}));
      if (!r.ok || !result.ok) {
        status.textContent =
          result.error || "Direct sending is unavailable here.";
        if ([400, 429].includes(r.status)) return;
        throw Error();
      }
      f.reset();
      status.tabIndex = -1;
      status.focus({ preventScroll: true });
      status.textContent = "Message sent to Taarun.";
    } catch {
      if (status.textContent === "Sending…")
        status.textContent = "Delivery could not be confirmed.";
      fallback.href =
        "https://mail.google.com/mail/?" +
        new URLSearchParams({
          view: "cm",
          fs: 1,
          to: email,
          su: data.subject,
          body: data.message + "\n\nReply to: " + data.from,
        });
      fallback.hidden = false;
    } finally {
      b.disabled = false;
      f.querySelectorAll("input,textarea").forEach((i) => (i.disabled = false));
    }
  };
};
