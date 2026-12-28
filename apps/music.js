import { tracks, current } from "../tracks.js";
export default (p, { music: m, play, mute }) => {
  if (!m.readyState) m.preload = "metadata";
  const names = tracks.map(([name]) => name);
  p.innerHTML =
    '<div class="album"></div><section><small>STUDIO RADIO</small><h2></h2><p>Taarun Karthik · Instrumentals</p><input type="range" min="0" max="1000" aria-label="Seek"><div><time></time><time></time></div><nav><button aria-label="Previous track">◀◀</button><button aria-label="Play or pause"></button><button aria-label="Next track">▶▶</button></nav></section><footer>' +
    names
      .map((n, i) => "<button>0" + (i + 1) + "　" + n + "</button>")
      .join("") +
    "</footer>";
  let [prev, toggle, next, ...songs] = p.querySelectorAll("button"),
    slider = p.querySelector("input"),
    [a, b] = p.querySelectorAll("time");
  const index = () => current(m),
    fmt = (t) =>
      Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function update() {
    let i = index();
    p.firstChild.style.backgroundImage = "url(" + tracks[i][1] + ".webp)";
    p.querySelector("h2").textContent = names[i];
    toggle.textContent = m.paused || m.muted ? "▶" : "Ⅱ";
    slider.value = m.duration ? (1000 * m.currentTime) / m.duration : 0;
    a.textContent = fmt(m.currentTime);
    b.textContent = fmt(m.duration || 0);
    songs.forEach((s, k) => s.classList.toggle("chosen", k === i));
  }
  songs.forEach((s, i) => (s.onclick = () => play(i)));
  slider.oninput = () => {
    if (m.duration) m.currentTime = (m.duration * slider.value) / 1000;
  };
  prev.onclick = () => play(index() - 1);
  next.onclick = () => play(index() + 1);
  toggle.onclick = () => {
    if (!m.paused && !m.muted) m.pause();
    else {
      mute(false);
      m.play().catch(() => play(index()));
    }
  };
  update();
  let id = setInterval(update, 300);
  return () => clearInterval(id);
};
