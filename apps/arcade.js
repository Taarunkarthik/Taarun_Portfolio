import { cards } from "./cards.js";
export default function arcade(p, api) {
  let stop = () => {};
  p.innerHTML =
    "<button>Snake</button><button>Minefield</button><button>Pairs</button><button>Solitaire</button><button>Free Cells</button><div></div>";
  let game = p.lastChild;
  p.querySelectorAll("button").forEach(
    (b, i) =>
      (b.onclick = () => {
        stop();
        if (i > 2) return cards(game, i === 4);
        game.innerHTML = "<p></p><section></section>";
        let info = game.firstChild,
          board = game.lastChild;
        board.style.cssText =
          "display:grid;max-width:320px;margin:auto;text-align:center";
        function grid(n, fn) {
          board.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
          return Array.from({ length: n * n }, (_, i) => {
            let cell = document.createElement("button");
            cell.style.cssText =
              "padding:0;aspect-ratio:1;margin:2px;border-radius:5px";
            cell.ariaLabel = "Tile " + (i + 1);
            cell.onclick = () => fn(i);
            board.append(cell);
            return cell;
          });
        }
        if (i === 0) {
          let snake = [85, 84, 83],
            food = 89,
            dir = 1,
            next = 1,
            done = false;
          info.textContent = "Arrow keys or tap a direction to start";
          let c = document.createElement("canvas");
          c.width = c.height = 240;
          c.style.cssText = "width:min(100%,230px);margin:auto";
          board.append(c);
          let g = c.getContext("2d");
          function draw() {
            g.fillStyle = "#112731";
            g.fillRect(0, 0, 240, 240);
            [food, ...snake].forEach((v, j) => {
              g.fillStyle = j ? "#a4eb98" : "#ff8755";
              g.fillRect(
                (v % 16) * 15 + 1,
                Math.floor(v / 16) * 15 + 1,
                13,
                13,
              );
            });
          }
          draw();
          let handle;
          function tick() {
            if (
              p.parentElement.hidden ||
              !p.closest("#desktop") ||
              p.closest("#desktop").hidden ||
              !p.parentElement.contains(document.activeElement)
            )
              return;
            dir = next;
            let h = snake[0] + dir;
            if (
              h < 0 ||
              h >= 256 ||
              Math.abs((h % 16) - (snake[0] % 16)) > 1 ||
              snake.includes(h)
            ) {
              info.textContent =
                "Game over · " +
                (snake.length - 3) +
                " points · Press Snake to retry";
              done = true;
              clearInterval(handle);
              return;
            }
            snake.unshift(h);
            if (h === food) {
              api.beep();
              let free = Array.from({ length: 256 }, (_, k) => k).filter(
                (k) => !snake.includes(k),
              );
              if (!free.length) {
                clearInterval(handle);
                info.textContent = "You won!";
                return;
              }
              food = free[Math.floor(Math.random() * free.length)];
            } else snake.pop();
            info.textContent = "Score " + (snake.length - 3);
            draw();
          }
          function move(d) {
            if (!done && d !== -dir) {
              next = d;
              handle ??= setInterval(tick, 165);
            }
          }
          let controls = document.createElement("div");
          board.append(controls);
          let keys = {
            ArrowLeft: -1,
            ArrowUp: -16,
            ArrowDown: 16,
            ArrowRight: 1,
          };
          for (let [k, d] of Object.entries(keys)) {
            let b = document.createElement("button");
            b.textContent = String.fromCharCode(
              {
                ArrowLeft: 8592,
                ArrowUp: 8593,
                ArrowDown: 8595,
                ArrowRight: 8594,
              }[k],
            );
            b.onclick = () => move(d);
            controls.append(b);
          }
          let w = p.parentElement;
          w.onkeydown = (e) => {
            if (keys[e.key]) {
              e.preventDefault();
              move(keys[e.key]);
            }
          };
          stop = () => {
            clearInterval(handle);
            w.onkeydown = null;
          };
        } else if (i === 1) {
          info.textContent = "Clear 30 safe tiles. Numbers count nearby mines.";
          let mines = new Set(),
            seen = new Set(),
            over = false;
          const cells = grid(6, reveal),
            flags = new Set();
          info.textContent += " Right-click to flag.";
          cells.forEach(
            (b, i) =>
              (b.oncontextmenu = (e) => {
                e.preventDefault();
                if (over || seen.has(i)) return;
                if (flags.has(i)) flags.delete(i);
                else flags.add(i);
                b.textContent = flags.has(i) ? "⚑" : "";
              }),
          );
          function reveal(k) {
            if (over || flags.has(k) || seen.has(k)) return;
            while (mines.size < 6) {
              let j = Math.floor(Math.random() * 36);
              if (j !== k) mines.add(j);
            }
            if (mines.has(k)) {
              for (let j of mines) cells[j].textContent = "✹";
              over = true;
              info.textContent = "Boom! Press Minefield to retry.";
              return;
            }
            seen.add(k);
            let near = cells
                .map((_, j) => j)
                .filter(
                  (j) =>
                    Math.abs((k % 6) - (j % 6)) < 2 &&
                    Math.abs(Math.floor(j / 6) - Math.floor(k / 6)) < 2,
                ),
              n = near.filter((j) => mines.has(j)).length;
            cells[k].style.background = "#6a8190";
            cells[k].textContent = n || "·";
            if (!n) near.forEach(reveal);
            if (seen.size === 30) info.textContent = "All clear!";
          }
        } else {
          info.textContent = "Match all eight pairs.";
          let deck = [..."✿☀☾♣♥★✚☂".repeat(2)].sort(() => Math.random() - 0.5),
            first = null,
            lock = false,
            score = 0;
          let cells = grid(4, (j) => {
            if (lock || cells[j].textContent) return;
            cells[j].textContent = deck[j];
            if (first === null) {
              first = j;
              return;
            }
            let k = first;
            first = null;
            if (deck[k] === deck[j]) {
              if (++score === 8) info.textContent = "All pairs found!";
            } else {
              lock = true;
              setTimeout(() => {
                cells[k].textContent = cells[j].textContent = "";
                lock = false;
              }, 650);
            }
          });
        }
      }),
  );
  p.children[3].click();
  return () => stop();
}
