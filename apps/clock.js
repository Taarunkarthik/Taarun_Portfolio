export default (p) => {
  p.innerHTML =
    "<h2>World Clock</h2><div></div><h2>Stopwatch</h2><output></output><br><button>Start</button><button>Reset</button>";
  let elapsed = 0,
    start = null,
    [a, b] = p.querySelectorAll("button");
  function tick() {
    let now = new Date();
    p.querySelector("div").innerHTML = [
      ["Local", undefined],
      ["Bengaluru", "Asia/Kolkata"],
      ["London", "Europe/London"],
      ["New York", "America/New_York"],
    ]
      .map(
        ([n, t]) =>
          "<section>" +
          n +
          "<b>" +
          now.toLocaleTimeString("en-GB", { timeZone: t }) +
          "</b></section>",
      )
      .join("");
  }
  function update() {
    let t = elapsed + (start === null ? 0 : performance.now() - start);
    p.querySelector("output").textContent = [
      Math.floor(t / 60000),
      Math.floor(t / 1000) % 60,
      Math.floor(t / 10) % 100,
    ]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  }
  let timer;
  a.onclick = () => {
    if (start === null) {
      start = performance.now();
      a.textContent = "Stop";
      timer = setInterval(update, 33);
    } else {
      elapsed += performance.now() - start;
      start = null;
      a.textContent = "Start";
      clearInterval(timer);
      update();
    }
  };
  b.onclick = () => {
    if (start !== null) a.click();
    elapsed = 0;
    update();
  };
  tick();
  update();
  const id = setInterval(tick, 1000);
  return () => {
    clearInterval(id);
    clearInterval(timer);
  };
};
