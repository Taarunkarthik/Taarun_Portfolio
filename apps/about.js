import { intro, journey, links } from "../data.js";
export default (p, { open }) => {
  p.innerHTML = intro + links + "<hr>" + journey;
  p.querySelector(".profileActions").insertAdjacentHTML(
    "afterbegin",
    "<button>Browse projects →</button>",
  );
  p.querySelector("button").onclick = () => open("projects");
};
