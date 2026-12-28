export default (p) => {
  p.innerHTML =
    '<input type="color" aria-label="Brush color" value="#136958" style="width:65px;height:40px"><button>Clear</button><a download="sketch.png">Save PNG</a><canvas width="880" height="440" style="width:100%;background:white;touch-action:none;cursor:crosshair"></canvas>';
  let c = p.lastChild,
    g = c.getContext("2d");
  function at(e) {
    let r = c.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * 880) / r.width,
      ((e.clientY - r.top) * 440) / r.height,
    ];
  }
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    g.strokeStyle = p.firstChild.value;
    g.lineCap = "round";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(...at(e));
  };
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      g.lineTo(...at(e));
      g.stroke();
    }
  };
  p.querySelector("button").onclick = () => g.clearRect(0, 0, 880, 440);
  p.querySelector("a").onclick = (e) => (e.target.href = c.toDataURL());
};
