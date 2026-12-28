import { settings, arrange, island, walls, preferences } from "./shell.js";
const $ = (s) => document.querySelector(s);
const path = (d) =>
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="' +
  d +
  '"/></svg>';
const apple =
  '<svg width="16" height="18" viewBox="0 0 24 26" fill="currentColor"><path d="M12 7C6 3 0 9 2 16c1 4 4 10 7 9 3-1 4-1 7 0 3 1 6-5 7-7-5-2-6-8-1-10-4-4-7-2-10-1M12 6q0-5 6-6-1 6-6 6"/></svg>';
export function system({ api, apps, wins, open, desk }) {
  const header = desk.querySelector("header"),
    pop = $("#menu"),
    widgets = $("#icons"),
    dock = $("#dock");
  header.innerHTML =
    '<button id="start" aria-label="System menu">' +
    apple +
    '</button><button id="files">Finder</button>' +
    ["File", "Edit", "View", "Go", "Window", "Help"]
      .map((n) => '<button class="menutitle">' + n + "</button>")
      .join("") +
    '<button id="back">Room</button><button id="island" aria-label="Now playing"></button><button id="battery" aria-label="Battery"></button><button id="network" aria-label="Network">' +
    path("M2 8Q12 0 22 8M5 12Q12 6 19 12M8 16Q12 12 16 16M12 20h.1") +
    '</button><button id="spot" aria-label="Search">' +
    path("M17 10a7 7 0 1 0-14 0a7 7 0 1 0 14 0M15 15l6 6") +
    '</button><button id="control" aria-label="Control Center">' +
    path(
      "M5 3H19a4 4 0 0 1 0 8H5a4 4 0 0 1 0-8M5 14H19a4 4 0 0 1 0 8H5a4 4 0 0 1 0-8M6 7h1M17 18h1",
    ) +
    '</button><button id="date"></button>';
  island(api, open);
  preferences(desk);
  let battery,
    bright = +(localStorage.bright || 100),
    month = 0;
  const types = ["Calendar", "Clock", "Photos", "Battery", "Notes", "Projects"];
  let layout =
    JSON.parse(localStorage.widgetLayout || "null") || types.slice(0, 3);
  const save = () => {
    localStorage.widgetLayout = JSON.stringify(layout);
    draw();
  };
  const hide = () => (pop.hidden = true);
  function panel(anchor, html) {
    pop.innerHTML = html;
    pop.hidden = false;
    pop.style.left = "auto";
    pop.style.right = "auto";
    pop.style.top = "35px";
    let x = anchor?.getBoundingClientRect?.().left ?? anchor?.clientX ?? 10;
    pop.style.left =
      Math.max(4, Math.min(x - 4, desk.clientWidth - pop.offsetWidth - 6)) +
      "px";
    if (anchor?.clientY)
      pop.style.top =
        Math.max(
          35,
          Math.min(anchor.clientY, desk.clientHeight - pop.offsetHeight - 8),
        ) + "px";
  }
  function menu(anchor, items) {
    panel(anchor, "");
    for (let [name, fn] of items) {
      let b = document.createElement("button");
      b.textContent = name;
      b.onclick = () => {
        hide();
        fn();
      };
      pop.append(b);
    }
    panelPosition(anchor);
  }
  function panelPosition(a) {
    let x = a?.getBoundingClientRect?.().left ?? a?.clientX ?? 10;
    pop.style.left =
      Math.max(4, Math.min(x - 4, desk.clientWidth - pop.offsetWidth - 6)) +
      "px";
    if (a?.clientY)
      pop.style.top =
        Math.max(
          35,
          Math.min(a.clientY, desk.clientHeight - pop.offsetHeight - 8),
        ) + "px";
  }
  const front = () =>
    [...wins.values()]
      .filter((w) => !w.hidden)
      .sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  function power(kind) {
    hide();
    api.stopSound();
    if (kind !== "Sleep") {
      for (let w of [...wins.values()]) w.querySelector("button").click();
      delete desk.dataset.used;
    }
    let cover = document.createElement("div");
    cover.id = "power";
    cover.className = "boot";
    cover.innerHTML =
      apple +
      "<span>" +
      kind +
      "</span><button>Return to desktop</button><button>Back to room</button>";
    const siblings = [...desk.children].filter((el) => !el.inert);
    siblings.forEach((el) => (el.inert = true));
    const release = () => {
      siblings.forEach((el) => (el.inert = false));
      cover.remove();
    };
    desk.append(cover);
    const [wake, exit] = cover.querySelectorAll("button");
    wake.onclick = () => {
      release();
      desk.dataset.used = 1;
      $("#start").focus();
    };
    exit.onclick = () => {
      release();
      api.leave();
    };
    wake.focus();
    if (kind === "Restarting…")
      setTimeout(() => {
        if (cover.isConnected) wake.click();
      }, 1200);
  }
  const launch = (id) => () => open(id);
  const list = Object.keys(apps).map((id) => [apps[id][0], launch(id)]);
  const full = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : desk
          .requestFullscreen?.()
          .catch(() => api.say("Fullscreen unavailable"));
  function search() {
    panel(
      $("#spot"),
      '<input placeholder="Search apps" aria-label="Search apps"><div></div>',
    );
    let input = pop.firstChild,
      results = pop.lastChild;
    input.oninput = () => {
      results.replaceChildren();
      for (let [name, fn] of list.filter(([n]) =>
        n.toLowerCase().includes(input.value.toLowerCase()),
      )) {
        let b = document.createElement("button");
        b.textContent = name;
        b.onclick = fn;
        results.append(b);
      }
    };
    input.oninput();
    input.onkeydown = (e) => {
      if (e.key === "Enter") results.firstChild?.click();
    };
    input.focus();
  }
  const menus = {
    System: [
      ["About Taarun", launch("about")],
      ["System Settings…", launch("settings")],
      ["Edit Widgets…", edit],
      ["Sleep", () => power("Sleep")],
      ["Restart…", () => power("Restarting…")],
      ["Shut Down…", () => power("Shut down")],
      ["Back to room", api.leave],
    ],
    Finder: list,
    File: [
      ["New drawing", launch("paint")],
      ["Open Projects", launch("projects")],
      [
        "Download resume",
        () => {
          let a = document.createElement("a");
          a.download = "resume.pdf";
          a.href = "/resume.pdf";
          a.click();
        },
      ],
      ["Close window", () => front()?.querySelector("button").click()],
    ],
    Edit: [
      ["Edit Widgets…", edit],
      ["Open Notes", launch("notes")],
      [
        "Copy email",
        async () => {
          try {
            await navigator.clipboard.writeText("taarunkarthik@gmail.com");
            api.say("Email copied");
          } catch {
            api.say("taarunkarthik@gmail.com");
          }
        },
      ],
    ],
    View: [
      ["Edit Widgets…", edit],
      ["Change wallpaper", () => wallpaper()],
      ["Toggle full screen", full],
      ["Show desktop", () => wins.forEach((w) => (w.hidden = true))],
    ],
    Go: [
      ["Back to room", api.leave],
      ["Quick portfolio", api.quick],
      ["Search apps", search],
      ["Projects", launch("projects")],
    ],
    Window: [
      ["Minimize", () => front()?.querySelectorAll("button")[1].click()],
      ["Zoom", () => front()?.querySelectorAll("button")[2].click()],
      ["Restore all", () => wins.forEach((w) => (w.hidden = false))],
    ],
    Help: [
      [
        "Explore the desk",
        () => {
          api.leave();
          $("#stage").classList.add("hints");
        },
      ],
      ["Contact Taarun", launch("contact")],
      ["Quick portfolio", api.quick],
    ],
  };
  header.querySelectorAll("#start,#files,.menutitle").forEach(
    (b) =>
      (b.onclick = () => {
        let k = b.id === "start" ? "System" : b.textContent;
        menu(b, [
          ...menus[k],
          ...(k === "Window"
            ? list.filter(([name]) =>
                [...wins.values()].some((w) => w.ariaLabel === name),
              )
            : []),
        ]);
      }),
  );
  $("#back").onclick = api.leave;
  $("#spot").onclick = search;
  $("#network").onclick = () =>
    panel(
      $("#network"),
      "<b>Network</b><p>" + (navigator.onLine ? "Online" : "Offline") + "</p>",
    );
  const level = () => (battery ? Math.round(battery.level * 100) : null);
  function batteryText() {
    return battery
      ? level() + "% · " + (battery.charging ? "Charging" : "On battery")
      : "Battery status unavailable in this browser";
  }
  function updateBattery() {
    $("#battery").innerHTML =
      '<i style="--charge:' +
      (level() ?? 0) +
      '%"></i>' +
      (battery ? level() + "%" : "");
    desk
      .querySelectorAll(".level")
      .forEach((n) => (n.textContent = batteryText()));
  }
  navigator
    .getBattery?.()
    .then((b) => {
      battery = b;
      updateBattery();
      b.onlevelchange = b.onchargingchange = updateBattery;
    })
    .catch(() => {});
  $("#battery").onclick = () =>
    panel(
      $("#battery"),
      '<b>Battery</b><p class="level">' + batteryText() + "</p>",
    );
  function dim() {
    desk.style.setProperty("--shade", 1 - bright / 100);
    localStorage.bright = bright;
  }
  dim();
  function wallpaper(n) {
    n ??= (Number(localStorage.wallpaper || 0) + 1) % walls.length;
    localStorage.wallpaper = n;
    desk.style.backgroundImage = walls[n]?.[1] || walls[0][1];
  }
  wallpaper(Number(localStorage.wallpaper || 0));
  function controls(p) {
    p.innerHTML =
      '<div class="sliders"><b>Display</b><label>☀ <input aria-label="Display brightness" type="range" min="20" max="100" value="' +
      bright +
      '"></label><b>Sound</b><label>♫ <input aria-label="Sound volume" type="range" value="' +
      Math.round(api.music.volume * 100) +
      '"></label><small class="level">' +
      batteryText() +
      "</small><button>Edit Widgets…</button><button>Change wallpaper</button><button>Toggle full screen</button></div>";
    let [a, b] = p.querySelectorAll("input"),
      [e, w, f] = p.querySelectorAll("button");
    a.oninput = () => {
      bright = +a.value;
      dim();
    };
    b.oninput = () => {
      api.music.volume = b.value / 100;
      localStorage.studioVolume = api.music.volume;
      api.mute(+b.value === 0);
    };
    b.onchange = () => api.beep();
    e.onclick = edit;
    w.onclick = () => wallpaper();
    f.onclick = full;
  }
  $("#control").onclick = () => {
    panel($("#control"), "");
    controls(pop);
    panelPosition($("#control"));
  };
  function calendar(delta = 0) {
    let now = new Date(),
      first = new Date(now.getFullYear(), now.getMonth() + delta, 1),
      length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return (
      '<div class="month"><b>' +
      first.toLocaleString("en", { month: "long" }) +
      (delta ? " " + first.getFullYear() : "") +
      "</b><div>" +
      [..."MTWTFSS"].map((n) => "<strong>" + n + "</strong>").join("") +
      '<i style="display:none"></i>' +
      Array.from(
        { length },
        (_, k) =>
          '<span style="' +
          (k ? "" : "grid-column:" + (((first.getDay() + 6) % 7) + 1)) +
          '" class="' +
          (!delta && k + 1 === now.getDate() ? "today" : "") +
          '">' +
          (k + 1) +
          "</span>",
      ).join("") +
      "</div></div>"
    );
  }
  function calApp(p) {
    p.innerHTML =
      '<button aria-label="Previous month">‹</button><button>Today</button><button aria-label="Next month">›</button>' +
      calendar(month);
    p.querySelectorAll("button").forEach(
      (b, i) =>
        (b.onclick = () => {
          month = i === 1 ? 0 : month + i - 1;
          calApp(p);
        }),
    );
  }
  $("#date").onclick = () => {
    panel($("#date"), calendar() + "<button>Open Calendar</button>");
    pop.lastChild.onclick = launch("calendar");
  };
  function tick() {
    let now = new Date();
    $("#date").textContent =
      (innerWidth <= 690
        ? ""
        : now.toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
          }) + "  ") +
      now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    let h = now.getHours(),
      m = now.getMinutes(),
      s = now.getSeconds();
    widgets
      .querySelectorAll(".hand")
      .forEach(
        (n, i) =>
          (n.style.transform =
            "rotate(" + [30 * h + m / 2, 6 * m, 6 * s][i] + "deg)"),
      );
    if (h + m + s === 0) draw();
  }
  function draw() {
    widgets.replaceChildren();
    for (let type of layout) {
      let b = document.createElement("button");
      b.className = "widget " + type;
      b.ariaLabel = type + " widget";
      b.innerHTML =
        type === "Calendar"
          ? calendar()
          : type === "Clock"
            ? '<div class="dial">' +
              Array.from(
                { length: 12 },
                (_, i) =>
                  '<span style="--i:' + i + '">' + (i || 12) + "</span>",
              ).join("") +
              '<i class="hand"></i><i class="hand minute"></i><i class="hand second"></i></div>'
            : type === "Photos"
              ? '<img alt="Mountain lake" src="photo0.webp">'
              : type === "Battery"
                ? '<b>Battery</b><small class="level"></small>'
                : "<b>" + type + "</b><small></small>";
      if (type === "Notes")
        b.lastChild.textContent = (localStorage.notes || "New note").slice(
          0,
          65,
        );
      if (type === "Projects") b.lastChild.textContent = "Explore my work →";
      b.onclick = launch({ Battery: "settings" }[type] || type.toLowerCase());
      b.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu(e, [
          [
            "Reset widget positions",
            () => {
              localStorage.removeItem("positions");
              save();
            },
          ],
          [
            "Remove Widget",
            () => {
              layout = layout.filter((n) => n !== type);
              save();
            },
          ],
          ["Edit Widgets…", edit],
        ]);
      };
      widgets.append(b);
    }
    arrange(widgets);
    tickHands();
    updateBattery();
  }
  function tickHands() {
    let d = new Date();
    widgets
      .querySelectorAll(".hand")
      .forEach(
        (n, i) =>
          (n.style.transform =
            "rotate(" +
            [
              30 * d.getHours() + d.getMinutes() / 2,
              6 * d.getMinutes(),
              6 * d.getSeconds(),
            ][i] +
            "deg)"),
      );
  }
  function edit() {
    menu(
      $("#start"),
      types
        .map((type) => [
          (layout.includes(type) ? "− Remove " : "+ Add ") + type,
          () => {
            layout = layout.includes(type)
              ? layout.filter((v) => v !== type)
              : [...layout, type];
            save();
            edit();
          },
        ])
        .concat([["Done", hide]]),
    );
  }
  draw();
  tick();
  setInterval(tick, 1000);
  desk.addEventListener("contextmenu", (e) => {
    if (e.target === desk || e.target === widgets) {
      e.preventDefault();
      menu(e, menus.View);
    }
  });
  desk.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#menu")) hide();
  });
  document.addEventListener("keydown", (e) => {
    if (
      !desk.hidden &&
      !$(".boot") &&
      !$("dialog").open &&
      (e.metaKey || e.ctrlKey) &&
      e.key === "k"
    ) {
      e.preventDefault();
      search();
    }
  });
  return {
    hide,
    dismiss() {
      if (!pop.hidden) {
        hide();
        return true;
      }
    },
    render(id, p) {
      if (id === "settings")
        settings(p, {
          api,
          desk,
          wallpaper,
          edit,
          draw,
          dim: (v) => {
            bright = v;
            dim();
          },
          full,
          batteryText,
        });
      else if (id === "calendar") calApp(p);
      else if (id === "finder") {
        p.innerHTML = "<h2>Applications</h2>";
        for (let [key, [name]] of Object.entries(apps).slice(1)) {
          let b = document.createElement("button");
          b.append(
            dock.querySelector("." + key).firstElementChild.cloneNode(true),
            document.createTextNode(name),
          );
          b.onclick = launch(key);
          p.append(b);
        }
      } else return false;
      return true;
    },
    icon(b, id) {
      if (id === "calendar")
        b.innerHTML =
          '<div class="calIcon">' +
          new Date().toLocaleString("en", { weekday: "short" }) +
          "<b>" +
          new Date().getDate() +
          "</b></div>";
      if (id === "photos")
        b.innerHTML =
          '<div class="flower">' +
          Array.from(
            { length: 8 },
            (_, i) => '<i style="--i:' + i + '"></i>',
          ).join("") +
          "</div>";
      b.style.order = [
        "finder",
        "projects",
        "about",
        "contact",
        "photos",
        "calendar",
        "clock",
        "resume",
        "guestbook",
        "notes",
        "music",
        "paint",
        "arcade",
        "terminal",
        "settings",
        "trash",
      ].indexOf(id);
    },
  };
}
