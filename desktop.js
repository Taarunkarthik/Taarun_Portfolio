import { system } from "./system.js";
const apps = {
  finder: [
    "Finder",
    "#4faafb",
    "M12 12V18M35 12V18M26 3L20 25H26L28 46M9 30Q24 42 39 30",
  ],
  photos: ["Photos", "#fff", ""],
  clock: ["Clock", "#16171a", "M24 5a19 19 0 1 0 .1 0M24 12V24L34 30"],
  calendar: ["Calendar", "#fff", ""],
  settings: [
    "Settings",
    "#a6acb5",
    "M24 9a15 15 0 1 0 .1 0M24 16a8 8 0 1 0 .1 0",
  ],
  projects: ["Projects", "#39a9ec", "M6 14H20L24 19H42V37H6Z M6 22H42"],
  about: [
    "About",
    "#956ae2",
    "M17 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M10 39Q12 27 24 27T38 39",
  ],
  resume: [
    "Resume",
    "#e56647",
    "M12 6H29L37 14V42H12Z M18 20H31M18 26H31M18 32H26",
  ],
  contact: ["Mail", "#297ad9", "M5 12H43V37H5Z M6 13L24 27 42 13"],
  guestbook: [
    "Guestbook",
    "#27a680",
    "M7 10Q18 8 24 15Q30 8 41 10V36Q30 34 24 40Q18 34 7 36ZM24 15V39",
  ],
  notes: ["Notes", "#d9a122", "M10 11H38V39H10ZM10 18H38M16 25H32M16 31H28"],
  music: [
    "Music",
    "#f04974",
    "M20 32V12L37 8V28M20 32a6 5 0 1 1 -12 0a6 5 0 1 1 12 0M37 28a6 5 0 1 1 -12 0a6 5 0 1 1 12 0",
  ],
  paint: [
    "Paint",
    "#268e9e",
    "M15 29L36 7Q43 6 40 12L21 34ZM21 34Q20 42 6 40Q12 37 11 32Q11 28 15 29",
  ],
  arcade: [
    "Arcade",
    "#7354ba",
    "M14 13H34Q41 13 43 34Q42 41 32 31H16Q6 41 5 34Q7 13 14 13ZM12 22H20M16 18V26M33 20H34M29 24H30",
  ],
  terminal: ["Terminal", "#25333c", "M10 13L21 24 10 35M24 35H38"],
  trash: [
    "Trash",
    "#81949f",
    "M12 15L15 40H33L36 15M8 11H40M19 7H29M21 20V34M27 20V34",
  ],
};
export function init(api) {
  const $ = (s) => document.querySelector(s),
    desk = $("#desktop"),
    menu = $("#menu"),
    wins = new Map();
  let z = 1;
  function bounds() {
    const bottom =
      Math.max(0, innerHeight - $("#dock").getBoundingClientRect().top) + 5;
    desk.style.setProperty("--dock-space", bottom + "px");
    return bottom;
  }
  new ResizeObserver(() => {
    if (!desk.hidden) {
      bounds();
      wins.forEach((w) => {
        if (!w.hidden) fit(w, w.offsetLeft, w.offsetTop);
      });
    }
  }).observe($("#dock"));
  bounds();
  const shell = system({ api, apps, wins, open, desk });
  function focus(w) {
    for (const other of wins.values())
      if (other !== w && !other.hidden && other.classList.contains("big"))
        other.minimize();
    w.hidden = false;
    w.dock?.classList.remove("minimized");
    w.style.zIndex = ++z;
    w.focus({ preventScroll: true });
  }
  function fit(w, x, y) {
    if (w.classList.contains("big")) return;
    w.style.left =
      Math.min(Math.max(x, 0), Math.max(0, innerWidth - w.offsetWidth)) + "px";
    w.style.top =
      Math.max(34, Math.min(y, innerHeight - w.offsetHeight - bounds())) + "px";
  }
  addEventListener("resize", () =>
    wins.forEach((w) => {
      if (!w.hidden && !desk.hidden) fit(w, w.offsetLeft, w.offsetTop);
    }),
  );
  async function open(id, reset = false) {
    shell.hide();
    if (reset && id === "projects" && wins.has(id))
      wins.get(id).querySelector("button").click();
    menu.hidden = true;
    if (!Object.hasOwn(apps, id)) id = "about";
    if (wins.has(id)) {
      let w = wins.get(id);
      focus(w);
      fit(w, w.offsetLeft, w.offsetTop);
      return;
    }
    const w = document.createElement("section");
    w.className = "win " + id + "Window";
    w.tabIndex = -1;
    w.ariaLabel = apps[id][0];
    w.setAttribute("role", "dialog");
    w.innerHTML =
      '<div class="bar"><button aria-label="Close"></button><button aria-label="Minimize"></button><button aria-label="Maximize"></button><strong>' +
      apps[id][0] +
      '</strong></div><div class="pane"></div>';
    desk.append(w);
    wins.set(id, w);
    focus(w);
    fit(
      w,
      (innerWidth - w.offsetWidth) / 2 + wins.size * 9 - 9,
      (innerHeight - w.offsetHeight) / 2 - 24 + wins.size * 8,
    );
    const dock = $("#dock ." + id);
    w.dock = dock;
    dock.classList.add("running");
    let bar = w.firstChild,
      [close, min, max] = bar.children;
    w.onpointerdown = () => (w.style.zIndex = ++z);
    w.onfocusin = () => {
      w.style.zIndex = ++z;
    };
    close.onclick = () => {
      w.cleanup?.();
      w.remove();
      wins.delete(id);
      dock.classList.remove("running", "minimized");
      dock.focus();
    };
    min.onclick = w.minimize = () => {
      dock.classList.add("minimized");
      w.hidden = true;
      dock.focus();
    };
    w.restore = () => {
      focus(w);
      fit(w, w.offsetLeft, w.offsetTop);
    };
    max.onclick = () => {
      const big = w.classList.toggle("big");
      if (big) focus(w);
      max.ariaLabel = big ? "Restore size" : "Maximize";
      max.title = max.ariaLabel;
      if (!big) fit(w, w.offsetLeft, w.offsetTop);
    };
    for (const b of [close, min, max]) b.title = b.ariaLabel;
    bar.ondblclick = (e) => {
      if (!e.target.closest("button")) max.click();
    };
    bar.onpointerdown = (e) => {
      if (e.target.closest("button") || w.classList.contains("big")) return;
      bar.setPointerCapture(e.pointerId);
      let x = e.clientX - w.offsetLeft,
        y = e.clientY - w.offsetTop;
      bar.onpointermove = (a) => fit(w, a.clientX - x, a.clientY - y);
      bar.onlostpointercapture = () => (bar.onpointermove = null);
    };
    try {
      if (shell.render(id, w.lastChild)) return;
      let app = await import("./apps/" + id + ".js");
      if (w.isConnected)
        w.cleanup = app.default(w.lastChild, {
          ...api,
          open,
          close: close.onclick,
        });
    } catch (e) {
      console.error(e);
      w.lastChild.textContent =
        "Unable to load this app. Close and reopen it to retry.";
    }
  }
  for (const [id, [name, color, path]] of Object.entries(apps)) {
    for (const target of ["dock"]) {
      if (
        target === "icons" &&
        !["projects", "about", "resume", "guestbook", "contact"].includes(id)
      )
        continue;
      let b = document.createElement("button");
      b.title = b.ariaLabel = name;
      b.className = id;
      b.innerHTML =
        (target === "menu"
          ? ""
          : '<svg class="app" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="' +
            color +
            '"/><path d="' +
            path +
            '" stroke="white" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>') +
        (target === "dock" ? "" : name);
      shell.icon(b, id);
      b.onclick = () => open(id);
      $("#" + target).append(b);
    }
  }
  document.addEventListener("keydown", (e) => {
    if (desk.hidden || $("dialog").open || $(".boot") || $("#power")) return;
    if (e.key === "Escape") {
      if (shell.dismiss()) return;
      if (!menu.hidden) {
        menu.hidden = true;
        return;
      }
      let top = [...wins.values()]
        .filter((w) => !w.hidden)
        .sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      if (top)
        top
          .querySelectorAll(".bar button")
          [top.classList.contains("big") ? 2 : 0].click();
      else api.leave();
    }
  });
  return open;
}
