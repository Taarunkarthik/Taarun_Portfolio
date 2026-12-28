export default function gallery(p, { index } = {}) {
  const labels = [
    "Still water",
    "Window seat",
    "After the rain",
    "Filter coffee",
    "Golden Gate",
  ];
  let i = index ?? Math.floor(Math.random() * 4);
  p.innerHTML =
    '<div class="gallery"><img><div><button aria-label="Previous photo">‹</button><strong></strong><button aria-label="Next photo">›</button></div><footer></footer></div>';
  let root = p.firstChild,
    img = root.firstChild;
  const file = (k) => (k === 4 ? "coast.webp" : "photo" + k + ".webp");
  function draw(k) {
    i = (k + 5) % 5;
    img.src = file(i);
    img.alt = labels[i];
    root.querySelector("strong").textContent =
      labels[i] + "  ·  " + (i + 1) + " / 5";
  }
  let [prev, next] = root.querySelectorAll("button");
  prev.onclick = () => draw(i - 1);
  next.onclick = () => draw(i + 1);
  root.onkeydown = (e) => {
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
