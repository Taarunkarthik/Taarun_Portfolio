export const walls = [
  "Golden Gate",
  "Lake",
  "Puppy",
  "Bengaluru",
  "Coffee",
  "Alpenglow",
  "Moonrise",
  "Meadow",
]
  .map((n, i) => [
    n,
    "url(" +
      [
        "coast",
        "photo0",
        "photo1",
        "photo2",
        "photo3",
        "summit",
        "moon",
        "meadow",
      ][i] +
      (i === 7 ? ".svg)" : ".webp)"),
  ])
  .concat([
    [
      "Iris",
      "radial-gradient(ellipse at 80% 100%,#ff987b,transparent 52%),radial-gradient(ellipse at 5% 25%,#aabaff,transparent 55%),linear-gradient(145deg,#040b48,#763ab8 58%,#fdb5ae)",
    ],
    [
      "Lagoon",
      "radial-gradient(ellipse at 80% 110%,#052e44 42%,transparent 42.2%),radial-gradient(ellipse at 25% 110%,#057c85 60%,transparent 60.2%),linear-gradient(115deg,#ffdeae,#53ead0)",
    ],
  ]);
export function preferences(desk) {
  for (const k of ["hideWidgets", "mono", "compact", "hideIsland", "motion"])
    desk.classList.toggle(k, localStorage[k] === "true");
}
let observer;
export function arrange(root) {
  observer?.disconnect();
  let pos = JSON.parse(localStorage.positions || "{}");
  const nodes = [...root.children],
    clamp = (n) => Math.max(0, Math.min(1, n));
  function place() {
    let gap = 10,
      size = nodes[0]?.offsetHeight || 0,
      col = 0,
      row = 0;
    for (const b of nodes) {
      let wide = b.offsetWidth > size + 2,
        key = b.classList[1];
      if (wide && col % 2) {
        row++;
        col = 0;
      }
      let x = root.clientWidth - b.offsetWidth,
        y = root.clientHeight - b.offsetHeight;
      let [a, c] = pos[key] || [
        ((col % 2) * (size + gap)) / Math.max(1, x),
        (row * (size + gap)) / Math.max(1, y),
      ];
      b.style.left = clamp(a) * Math.max(0, x) + "px";
      b.style.top = clamp(c) * Math.max(0, y) + "px";
      col += wide ? 2 : 1;
      if (col % 2 === 0) row++;
    }
  }
  let slots = 0;
  for (const b of nodes)
    slots += b.classList.contains("Photos") ? 2 + (slots % 2) : 1;
  root.style.setProperty("--rows", Math.max(2, Math.ceil(slots / 2)));
  observer = new ResizeObserver(place);
  observer.observe(root);
  place();
  for (const b of nodes) {
    b.ondragstart = () => false;
    let moved = false;
    b.addEventListener(
      "click",
      (e) => {
        if (moved && e.detail) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      },
      true,
    );
    b.onpointerdown = (e) => {
      if (e.button !== 0) return;
      moved = false;
      b.setPointerCapture(e.pointerId);
      nodes.forEach((n) => (n.style.zIndex = 0));
      b.style.zIndex = 1;
      let x = b.offsetLeft,
        y = b.offsetTop;
      b.onpointermove = (t) => {
        let dx = t.clientX - e.clientX,
          dy = t.clientY - e.clientY;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        pos[b.classList[1]] = [
          clamp((x + dx) / Math.max(1, root.clientWidth - b.offsetWidth)),
          clamp((y + dy) / Math.max(1, root.clientHeight - b.offsetHeight)),
        ];
        place();
      };
      b.onlostpointercapture = () => {
        b.onpointermove = null;
        if (moved) localStorage.positions = JSON.stringify(pos);
      };
    };
  }
}
export function island(api, open) {
  const b = document.querySelector("#island"),
    m = api.music;
  function refresh() {
    const active = !m.paused && !m.muted;
    b.classList.toggle("playing", active);
    b.innerHTML =
      "<i></i><span>" +
      (active
        ? m.src.endsWith("0.mp3")
          ? "Morning commute"
          : "Rain on the glass"
        : "Studio Radio") +
      "</span><b>" +
      (active ? "▮▮" : "▶") +
      "</b>";
  }
  for (let ev of ["play", "pause", "volumechange"])
    m.addEventListener(ev, refresh);
  refresh();
  b.onclick = (e) => {
    if (e.target.tagName === "B" || b.classList.contains("playing")) {
      if (!m.paused && !m.muted) m.pause();
      else {
        api.mute(false);
        m.play().catch(() => api.say("Press play in Music"));
      }
    } else open("music");
  };
}
export function settings(
  p,
  { desk, api, wallpaper, edit, draw, dim, full, batteryText },
) {
  const pages = [
    ["Desktop & Dock", "▣", "#333"],
    ["Wallpaper", "✿", "#21bada"],
    ["Displays", "▤", "#1389ee"],
    ["Sound", "♫", "#fc4164"],
    ["Battery", "ϟ", "#38ba55"],
    ["Accessibility", "◎", "#665ddd"],
  ];
  p.innerHTML =
    '<aside><input type="search" placeholder="Search" aria-label="Search settings"><nav></nav></aside><section></section>';
  let [search, nav, page] = p.querySelectorAll("input,nav,section");
  function show(i) {
    Array.from(nav.children).forEach((el, j) =>
      el.classList.toggle("chosen", j === i),
    );
    page.innerHTML = "<h2>" + pages[i][0] + "</h2>";
    page.scrollTop = 0;
    function group(title) {
      let g = document.createElement("div");
      g.innerHTML = "<h3>" + title + "</h3>";
      page.append(g);
      return g;
    }
    function row(g, title, html) {
      let l = document.createElement("label");
      l.innerHTML = "<span>" + title + "</span>" + html;
      g.append(l);
      return l.lastChild;
    }
    function toggle(g, title, k, invert = false) {
      let a = row(g, title, '<input type="checkbox" role="switch">');
      a.checked = (localStorage[k] === "true") !== invert;
      a.onchange = () => {
        localStorage[k] = a.checked !== invert;
        preferences(desk);
      };
    }
    function act(g, name, fn) {
      let b = document.createElement("button");
      b.textContent = name;
      b.onclick = fn;
      g.append(b);
    }
    if (i === 0) {
      let g = group("Dock");
      toggle(g, "Compact dock", "compact");
      toggle(g, "Dynamic Island", "hideIsland", true);
      g = group("Widgets");
      toggle(g, "Show on desktop", "hideWidgets", true);
      toggle(g, "Monochrome widgets", "mono");
      act(g, "Edit Widgets…", edit);
      act(g, "Reset positions", () => {
        localStorage.removeItem("positions");
        draw();
      });
      group("Placement").append(
        "Drag a widget anywhere on the desktop. Right-click to remove it.",
      );
    } else if (i === 1) {
      let g = group("Landscapes & colours");
      g.className = "walls";
      walls.forEach(([name, bg], j) => {
        act(g, name, () => {
          wallpaper(j);
          show(i);
        });
        let b = g.lastChild;
        b.style.setProperty("--image", bg);
        b.setAttribute("aria-pressed", Number(localStorage.wallpaper) === j);
      });
    } else if (i === 2 || i === 3) {
      let g = group(i === 2 ? "Built-in display" : "Studio speakers");
      let a = row(g, i === 2 ? "Brightness" : "Volume", '<input type="range">');
      a.min = i === 2 ? 20 : 0;
      a.value = i === 2 ? localStorage.bright : api.music.volume * 100;
      a.oninput = () => {
        if (i === 2) dim(+a.value);
        else {
          api.music.volume = a.value / 100;
          localStorage.studioVolume = api.music.volume;
          api.mute(+a.value === 0);
        }
      };
      if (i === 2) act(g, "Toggle full screen", full);
      else
        act(g, "Test sound", () => {
          api.mute(false);
          api.beep();
        });
    } else if (i === 4)
      group("Current charge").innerHTML +=
        '<p class="level">' + batteryText() + "</p>";
    else toggle(group("Visual effects"), "Reduce desktop motion", "motion");
  }
  pages.forEach(([name, icon, color], i) => {
    let b = document.createElement("button");
    b.innerHTML = '<i style="background:' + color + '">' + icon + "</i>" + name;
    b.onclick = () => show(i);
    nav.append(b);
  });
  search.oninput = () => {
    for (let b of nav.children)
      b.hidden = !b.textContent
        .toLowerCase()
        .includes(search.value.toLowerCase());
    let hit = nav.querySelector("button:not([hidden])");
    if (hit) hit.click();
    else page.textContent = "No matching settings";
  };
  show(0);
}
