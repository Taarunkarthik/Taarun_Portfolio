export default (p) => {
  p.classList.add("paintApp");
  p.innerHTML =
    '<div class="tools"><select aria-label="Tool"><option>Brush</option><option>Pencil</option><option>Eraser</option><option>Line</option><option>Rectangle</option><option>Ellipse</option></select><input type="color" aria-label="Color" value="#2165dd"><input type="range" aria-label="Size" min="1" max="50" value="6"><button>Undo</button><button>Redo</button><button>Clear</button><a download="Sketch.png">Save PNG ↓</a></div><div class="colors"></div><canvas width="2400" height="1500" aria-label="Drawing surface"></canvas>';
  let c = p.lastChild,
    g = c.getContext("2d"),
    [tool, color, size] = p.querySelectorAll("select,input"),
    [undo, redo, clear] = p.querySelectorAll("button");
  let past = [],
    future = [],
    stroke;
  for (let hex of [
    "141414",
    "ffffff",
    "ff453a",
    "ff9f0a",
    "ffd60a",
    "30bd59",
    "32ade6",
    "007aff",
    "5856d6",
    "af52de",
    "ff375f",
  ]) {
    let b = document.createElement("button");
    b.style.background = "#" + hex;
    b.ariaLabel = "Color #" + hex;
    b.onclick = () => (color.value = "#" + hex);
    p.children[1].append(b);
  }
  function draw() {
    g.fillStyle = "white";
    g.fillRect(0, 0, c.width, c.height);
    g.lineCap = g.lineJoin = "round";
    for (let { type, ink, width, points } of past) {
      if (type === "clear") {
        g.fillRect(0, 0, c.width, c.height);
        continue;
      }
      let [x, y] = points[0],
        [a, b] = points.at(-1);
      g.strokeStyle = ink;
      g.lineWidth = width;
      g.beginPath();
      if (type === "Rectangle") g.rect(x, y, a - x, b - y);
      else if (type === "Ellipse")
        g.ellipse(
          (x + a) / 2,
          (y + b) / 2,
          Math.abs(a - x) / 2,
          Math.abs(b - y) / 2,
          0,
          0,
          2 * Math.PI,
        );
      else {
        g.moveTo(x, y);
        if (type === "Line") g.lineTo(a, b);
        else {
          g.lineTo(x + 0.01, y);
          for (let v of points) g.lineTo(...v);
        }
      }
      g.stroke();
    }
    undo.disabled = !past.length;
    redo.disabled = !future.length;
  }
  function point(e) {
    let r = c.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * 2400) / r.width,
      ((e.clientY - r.top) * 1500) / r.height,
    ];
  }
  c.onpointerdown = (e) => {
    if (stroke) return;
    c.setPointerCapture(e.pointerId);
    stroke = {
      type: tool.value,
      ink: tool.value === "Eraser" ? "white" : color.value,
      width:
        ((tool.value === "Pencil" ? 1 : +size.value) * 2400) / c.clientWidth,
      points: [point(e)],
    };
    past.push(stroke);
    future = [];
    draw();
  };
  c.onpointermove = (e) => {
    if (stroke && c.hasPointerCapture(e.pointerId)) {
      stroke.points.push(point(e));
      draw();
    }
  };
  c.onlostpointercapture = () => (stroke = null);
  undo.onclick = () => {
    if (past.length) future.push(past.pop());
    draw();
  };
  redo.onclick = () => {
    if (future.length) past.push(future.pop());
    draw();
  };
  clear.onclick = () => {
    past.push({ type: "clear" });
    future = [];
    draw();
  };
  p.querySelector("a").onclick = (e) => (e.target.href = c.toDataURL());
  draw();
};
