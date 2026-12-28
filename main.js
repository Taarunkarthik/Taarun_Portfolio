import { tracks, current } from "./tracks.js";
import { details } from "./data.js";
import gallery from "./apps/photos.js";
import { intro, journey, links, projects, esc, ready, github } from "./data.js";
const $ = (s) => document.querySelector(s),
  stage = $("#stage"),
  room = $("#room"),
  desk = $("#desktop"),
  modal = $("dialog"),
  glass = $("#glass"),
  scene = $("#scene"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  q = new URLSearchParams(location.search);
let count = new Set(JSON.parse(localStorage.found || "[]")),
  timer,
  busy = false,
  muted = true,
  mode = 0,
  engine,
  os;
const music = new Audio("track1.mp3");
music.preload = "none";
music.volume = Number(localStorage.studioVolume ?? 0.45);
music.onended = () => play(current(music) + 1);
function play(i) {
  i = (i + tracks.length) % tracks.length;
  music.src = "track" + i + ".mp3";
  music.play().catch(() => say("Tap play to start audio"));
  mute(false);
}
function mute(v) {
  if (v) effect?.pause();
  muted = v;
  music.muted = v;
  $("#sound").textContent = v ? "Sound off" : "Sound on";
}
$("#sound").onclick = () => {
  mute(!muted);
  beep();
};
let ctx;
let effect;
function fx(car = false, side = 0) {
  if (muted) {
    music.pause();
    mute(false);
  }
  effect?.pause();
  effect = new Audio(car ? "fx0.mp3" : "fx1.mp3");
  ctx ??= new AudioContext();
  ctx.resume();
  const pan = ctx.createStereoPanner();
  pan.pan.value = side * 0.75;
  ctx.createMediaElementSource(effect).connect(pan).connect(ctx.destination);
  effect.volume = music.volume;
  effect.play().catch(() => say("Audio unavailable"));
}
function funky(side) {
  if (muted) {
    music.pause();
    mute(false);
  }
  effect?.pause();
  const files = ["quirk0.mp3", "quirk1.mp3"];
  effect = new Audio(files[Math.floor(Math.random() * files.length)]);
  ctx ??= new AudioContext();
  ctx.resume();
  const pan = ctx.createStereoPanner();
  pan.pan.value = 0.75 * side;
  ctx.createMediaElementSource(effect).connect(pan).connect(ctx.destination);
  effect.volume = music.volume;
  effect.play().catch(() => say("Audio unavailable"));
}
function shutter() {
  ctx ??= new AudioContext();
  ctx.resume();
  const now=ctx.currentTime,volume=music.volume;
  for(const [delay,duration] of [[0,.035],[.08,.065]]){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/data.length*7);
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=buffer;filter.type="highpass";filter.frequency.value=650;
    gain.gain.value=volume*.9;
    source.connect(filter).connect(gain).connect(ctx.destination);source.start(now+delay);
  }
}
function board() {
  modal.classList.add("photoViewer");
  show("");
  gallery($("article"), { index: 0 });
  let sign = document.createElement("button");
  sign.id = "sign";
  sign.textContent = "Sign guestbook →";
  sign.onclick = () => {
    modal.close();
    enter("guestbook");
  };
  $("article").querySelector(".gallery").appendChild(sign);
}
music.onvolumechange = () => {
  if (effect) effect.volume = music.volume;
};

function beep(f = 520) {
  if (muted) return;
  ctx ??= new AudioContext();
  let o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = f;
  o.connect(g).connect(ctx.destination);
  g.gain.value = music.volume * 0.09;
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.19);
  o.start();
  o.stop(ctx.currentTime + 0.2);
}
function say(t) {
  let out = $("output");
  out.textContent = t;
  out.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (out.hidden = true), 2700);
}
function printView(moon) {
  const [file, title, caption] = moon
    ? [
        "moon",
        "Above the pines",
        "A full moon hangs just above the treetops. Along its lower edge, the tallest branches reach into the light.",
      ]
    : [
        "summit",
        "Alpenglow",
        "The last sunlight catches the snow along the ridgeline. Below, mist settles between folds of dark pine forest.",
      ];
  modal.classList.add("scenery");
  modal.style.setProperty("--print", "url(" + file + ".webp)");
  show(
    `<figure><img src="${file}.webp" alt="${caption}"><figcaption><h2>${title}</h2><p>${caption}</p></figcaption></figure>`,
  );
}
modal.addEventListener("close", () => modal.classList.remove("scenery","photoViewer"));
function show(h) {
  $("article").innerHTML = h;
  modal.showModal();
}
$("#dismiss").onclick = () => modal.close();
function quick() {
  show(
    intro +
      links +
      "<h2>Selected work</h2>" +
      projects
        .map(
          ([n, r, t, d]) =>
            '<hr><h3><a target="_blank" rel="noopener" href="' +
            github +
            "/" +
            encodeURIComponent(r) +
            '">' +
            esc(n) +
            " ↗</a></h3><small>" +
            esc(t) +
            "</small><p>" +
            esc(d) +
            "<br><br>" +
            esc(details[r] || "") +
            "</p>",
        )
        .join("") +
      journey,
  );
}
$("#quick").onclick = $("#fast").onclick = quick;
function theme() {
  mode = (mode + 1) % 3;
  document.body.className = ["", "day", "night"][mode];
  $("#theme").textContent = ["☀", "☾", "◒"][mode];
  say(["Dusk", "Morning", "Midnight"][mode]);
}
$("#theme").onclick = theme;
const company = location.pathname.match(/^\/hi\/([\w-]{1,50})/)?.[1];
if (company) {
  let note = $("#note");
  note.hidden = false;
  note.textContent = "Hello, " + company.replaceAll("-", " ") + "!";
  ready.then((a) => {
    if (typeof a.links?.[company] === "string")
      note.textContent = a.links[company];
  });
}
fetch("/api/studio", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ hit: company || "room" }),
}).catch(() => {});
let base,
  offset = 0;
function fit() {
  base = Math.max(innerHeight / 941, innerWidth / 1672);
  offset = Math.max(-1, Math.min(1, offset));
  stage.style.width = 1672 * base + "px";
  stage.style.height = 941 * base + "px";
  stage.style.left = ((innerWidth - 1672 * base) * (1 + offset)) / 2 + "px";
  stage.style.top = (innerHeight - 941 * base) * 0.53 + "px";
}
fit();
addEventListener("resize", fit);
let touch;
room.ontouchstart = (e) => (touch = [e.touches[0].clientX, offset]);
room.ontouchmove = (e) => {
  if (!busy && 1672 * base > innerWidth + 2) {
    offset =
      touch[1] +
      (2 * (touch[0] - e.touches[0].clientX)) / (1672 * base - innerWidth);
    fit();
  }
};
room.onpointermove = (e) => {
  if (!busy && !reduce.matches && e.pointerType === "mouse") {
    engine?.drift(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    if (
      innerWidth / innerHeight < 1.75 &&
      (e.clientX < 45 || e.clientX > innerWidth - 45)
    ) {
      offset = Math.max(-1, Math.min(1, (e.clientX / innerWidth - 0.5) * 2.45));
      fit();
    }
  }
};
for (let i = 0; i < 55; i++) {
  let a = document.createElement("i");
  a.style.cssText =
    "left:" +
    Math.random() * 100 +
    "%;top:" +
    Math.random() * 100 +
    "%;animation-delay:-" +
    Math.random() * 10 +
    "s";
  $("#dust").append(a);
}
const frames = [];
function load() {
  if (frames.length || reduce.matches) return;
  for (let i = 0; i < 48; i++) {
    let im = new Image();
    im.src = "/room/path/" + i + ".webp";
    frames.push(im);
  }
}
if (!reduce.matches && !q.has("desktop") && !q.has("open")) {
  import("./projection.js")
    .then((m) => (engine = m.init(stage)))
    .catch(() => {});
  if (!navigator.connection?.saveData && innerWidth > 750)
    setTimeout(load, 1800);
}
async function enter(app, instant = false) {
  if (busy) return;
  busy = true;
  room.classList.add("entering");
  beep(410);
  let mod = import("./desktop.js");
  if (!instant && !reduce.matches) {
    load();
    engine?.hide(true);
    $("#controls").hidden = true;
    $("#rotate").hidden = true;
    let start = performance.now(),
      x = parseFloat(stage.style.left),
      y = parseFloat(stage.style.top);
    await new Promise((done) => {
      function step(now) {
        let p = Math.max(0, Math.min(1, (now - start) / 1950)),
          i = Math.round(p * 47),
          t = i / 47;
        t = t * t * (3 - 2 * t);
        let frame = frames[i],
          ok = frame?.naturalWidth > 0,
          scale = 1 / (1 - 0.58 * t),
          z =
            1 +
            (Math.max(
              innerWidth / (652 * base * scale),
              innerHeight / (330 * base * scale),
            ) -
              1) *
              t ** 4;
        let dx = (innerWidth / 2 - x - 831 * base) * t - 5 * t * base * z,
          dy = (innerHeight / 2 - y - 440 * base) * t - 30.5 * t * base * z;
        stage.style.transform =
          "translate(" + dx + "px," + dy + "px) scale(" + z + ")";
        stage.style.transformOrigin = "49.7% 46.76%";
        let move =
          "translate(" +
          5 * (1 - scale * (1 - t)) * base +
          "px," +
          30.5 * (1 - scale * (1 - t)) * base +
          "px) scale(" +
          scale +
          ")";
        if (ok) {
          scene.src = frame.src;
          scene.style.transform = "";
        } else {
          scene.src = "studio.webp";
          scene.style.transform = move;
        }
        glass.style.transform =
          "translate(" +
          5 * (1 - scale * (1 - t)) * base +
          "px," +
          30.5 * (1 - scale * (1 - t)) * base +
          "px) scale(" +
          scale +
          ")";
        glass.style.opacity = 1 - Math.min(1, t * 1.8);
        if (p < 1) requestAnimationFrame(step);
        else done();
      }
      requestAnimationFrame(step);
    });
  }
  room.hidden = true;
  room.classList.remove("entering");
  desk.hidden = false;
  busy = false;
  os ??= (await mod).init({
    leave,
    quick,
    theme,
    music,
    play,
    say,
    beep,
    mute,
    stopSound: () => {
      music.pause();
      effect?.pause();
    },
  });
  if (app) os(app, true);
  else if (!instant && !desk.dataset.used) {
    let boot = document.createElement("div");
    boot.className = "boot";
    boot.innerHTML = "<b>✳</b><i></i>";
    desk.append(boot);
    setTimeout(
      () => {
        boot.innerHTML =
          "<b>TK</b>Taarun Karthik<button>Open workspace →</button>";
        boot.querySelector("button").onclick = () => {
          boot.remove();
          $("#start").focus();
        };
        boot.querySelector("button").focus();
      },
      reduce.matches ? 0 : 800,
    );
  }
  desk.dataset.used = 1;
}
function leave() {
  if (document.fullscreenElement === desk) document.exitFullscreen();
  desk.hidden = true;
  room.hidden = false;
  stage.style.transform = glass.style.transform = scene.style.transform = "";
  scene.src = "studio.webp";
  glass.style.opacity = 1;
  engine?.hide(false);
  $("#controls").hidden = $("#rotate").hidden = false;
  offset = 0;
  fit();
  glass.focus({ preventScroll: true });
}
glass.onclick = () => enter();
const spots = [
  [
    "Monitor light",
    593,
    205,
    484,
    58,
    () => {
      const off = room.classList.toggle("barOff");
      document
        .querySelector('[aria-label="Monitor light"]')
        .setAttribute("aria-pressed", String(!off));
      say(off ? "Monitor light off" : "Monitor light on");
    },
  ],
  ["Desk lamp", 160, 276, 162, 143, () => room.classList.toggle("off")],
  ["Mountain print", 209, 131, 230, 144],
  ["Headphones", 265, 402, 122, 138, "music"],
  ["Books", 0, 502, 187, 185, "projects"],
  [
    "Radio",
    193,
    606,
    154,
    90,
    () => {
      if (music.paused) {
        play(Math.floor(Math.random() * tracks.length));
        say("Studio radio • Playing");
      } else {
        music.pause();
        say("Radio paused");
      }
    },
  ],
  ["Notebook", 80, 743, 259, 115, "notes"],
  ["Student ID", 354, 744, 98, 116, "resume"],
  ["Chai", 467, 684, 82, 110, "Tea break. Five minutes?"],
  ["Keyboard", 590, 742, 512, 106, "terminal"],
  ["Mouse", 1152, 760, 130, 84, "projects"],
  ["Camera", 1306, 608, 150, 100, shutter],
  ["Toy car", 1455, 737, 120, 61, () => fx(true)],
  ["Clock", 1507, 642, 152, 91, "clock"],
  ["Monstera", 1375, 335, 235, 230, "Watered. See you next week!"],
  ["Window", 1472, 65, 197, 228, "Rain over Bengaluru"],
  ["Moon print", 1174, 0, 177, 178],
  ["Pinboard", 1185, 220, 221, 225, board],
  ["Left speaker", 393, 490, 98, 166, () => funky(-1)],
  ["Right speaker", 1177, 489, 98, 164, () => funky(1)],
];
if (count.delete("Puppy photo")) count.add("Pinboard");
function score() {
  $("#secrets").textContent = "✧ " + count.size + " / " + spots.length;
}
score();
$("#secrets").onclick = () => {
  stage.classList.toggle("hints");
  say("Look for objects on the desk. Swipe sideways to explore.");
};
for (let [name, x, y, w, h, action] of spots) {
  let b = document.createElement("button");
  b.className = "hot";
  b.ariaLabel = name;
  if (name === "Monitor light") b.setAttribute("aria-pressed", "true");
  b.style.cssText =
    "left:" +
    x / 16.72 +
    "%;top:" +
    y / 9.41 +
    "%;width:" +
    w / 16.72 +
    "%;height:" +
    h / 9.41 +
    "%";
  stage.append(b);
  b.onfocus = () => {
    if (b.matches(":focus-visible") && 1672 * base > innerWidth) {
      offset =
        (2 * ((x + w / 2) * base - innerWidth / 2)) /
          (1672 * base - innerWidth) -
        1;
      fit();
    }
  };
  b.onclick = () => {
    if (busy) return;
    count.add(name);
    localStorage.found = JSON.stringify([...count]);
    score();
    if (!/speaker|car|camera/.test(name)) beep(250 + x / 3);
    if (!action) printView(name === "Moon print");
    else if (typeof action === "function") action();
    else if (action.includes(" ")) say(action);
    else enter(action);
  };
}
if (q.has("desktop") || q.has("open")) enter(q.get("open"), true);
if (q.has("quick")) quick();
