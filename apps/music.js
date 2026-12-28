export default (p, { music, play, mute }) => {
  p.innerHTML =
    "<h2>Studio Radio</h2><p>Original instrumentals</p><button>Morning commute</button><button>Rain on the glass</button><hr>";
  let [a, b] = p.querySelectorAll("button");
  a.onclick = () => play(0);
  b.onclick = () => play(1);
  music.controls = true;
  music.style.maxWidth = "100%";
  music.onplay = () => mute(false);
  p.append(music);
};
