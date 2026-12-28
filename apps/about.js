import { intro, journey, links } from "../data.js";
export default (p, { open }) => {
  p.innerHTML =
    intro + "<button>Browse projects →</button>" + links + "<hr>" + journey;
  p.querySelector("button").onclick = () => open("projects");
};
