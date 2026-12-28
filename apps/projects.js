import { projects, esc, github } from "../data.js";
export default (p) => {
  function list() {
    p.innerHTML =
      "<h2>Selected work</h2>" +
      projects
        .map(
          ([n, r, t, d], i) =>
            "<hr><button>" +
            esc(n) +
            " →</button> <small>" +
            esc(t) +
            "</small><p>" +
            esc(d) +
            "</p>",
        )
        .join("");
    p.querySelectorAll("button").forEach((b, i) => (b.onclick = () => view(i)));
    p.scrollTop = 0;
  }
  function view(i) {
    let [n, r, t, d, url] = projects[i];
    p.innerHTML =
      '<button>← Projects</button> <a href="' +
      github +
      "/" +
      encodeURIComponent(r) +
      '" target="_blank" rel="noopener">Source ↗</a><hr><h2>' +
      esc(n) +
      "</h2><p>" +
      esc(d) +
      "</p><small>" +
      esc(t) +
      "</small>";
    p.querySelector("button").onclick = list;
    if (url?.startsWith("https://"))
      p.innerHTML +=
        '<p><a target="_blank" rel="noopener" href="' +
        esc(url) +
        '">' +
        esc(url) +
        ' ↗</a></p>';
    if (url?.startsWith("https://jarvis-psi-black.vercel.app/"))
      p.innerHTML +=
        '<iframe sandbox="allow-scripts allow-forms allow-same-origin" title="Project preview" src="' +
        esc(url) +
        '"></iframe>';
    else {
      const pre = document.createElement("pre");
      pre.style.whiteSpace = "pre-wrap";
      pre.textContent = "Loading README…";
      p.append(pre);
      fetch(
        "https://api.github.com/repos/Taarunkarthik/" +
          encodeURIComponent(r) +
          "/readme",
        { headers: { Accept: "application/vnd.github.raw+json" } },
      )
        .then((res) => (res.ok ? res.text() : Promise.reject()))
        .then((s) => (pre.textContent = s.slice(0, 12000)))
        .catch(
          () =>
            (pre.textContent = "Open Source to read the repository on GitHub."),
        );
    }
    p.querySelector("button").onclick = list;
    p.scrollTop = 0;
  }
  list();
};
