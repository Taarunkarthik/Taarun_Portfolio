export const pins = [
  "City lights",
  "The last light",
  "Golden retriever",
  "Rain on the avenue",
].map((label, i) => ({ label, file: "pin" + i + ".webp" }));
export default function gallery(p, { index } = {}) {
  const labels = [
    ...pins.map((p) => p.label),
    "Still water",
    "Window seat",
    "After the rain",
    "Filter coffee",
    "Golden Gate",
  ];
  let i = index ?? Math.floor(Math.random() * labels.length);
  p.innerHTML =
    '<div class="gallery"><img><div><button aria-label="Previous photo">‹</button><strong></strong><button aria-label="Next photo">›</button></div><footer></footer></div>';
  let root = p.firstChild,
    img = root.firstChild;
  const file = (k) =>
    pins[k]?.file ??
    (k === labels.length - 1
      ? "coast.webp"
      : "photo" + (k - pins.length) + ".webp");
  function draw(k) {
    i = (k + labels.length) % labels.length;
    img.src = file(i);
    img.alt = labels[i];
    root.querySelector("strong").textContent =
      labels[i] + "  ·  " + (i + 1) + " / " + labels.length;
    root.querySelectorAll("footer button").forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
  }
  let [prev, next] = root.querySelectorAll("button");
  prev.onclick = () => draw(i - 1);
  next.onclick = () => draw(i + 1);
  root.onkeydown = (e) => {
    if(["ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  };
  labels.forEach((label, k) => {
    let b = document.createElement("button");
    b.innerHTML = '<img src="' + file(k) + '" alt="' + label + '">';
    b.onclick = () => draw(k);
    root.lastChild.append(b);
  });
  draw(i);
  next.focus({ preventScroll: true });
}
