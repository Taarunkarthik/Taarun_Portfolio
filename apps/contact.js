import { email, links } from "../data.js";
export default (p) => {
  p.innerHTML =
    "<h2>New message</h2><form>To · " +
    email +
    '<input required placeholder="Subject" aria-label="Subject"><textarea required placeholder="Your message" aria-label="Message"></textarea><button>Continue in Gmail ↗</button></form><hr>' +
    links;
  p.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    window.open(
      "https://mail.google.com/mail/?" +
        new URLSearchParams({
          view: "cm",
          fs: 1,
          to: email,
          su: p.querySelector("input").value,
          body: p.querySelector("textarea").value,
        }),
      "_blank",
      "noopener",
    );
  };
};
