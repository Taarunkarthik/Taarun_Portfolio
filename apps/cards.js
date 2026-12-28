export function cards(game, free, undo, counter) {
  const deck = Array.from({ length: 52 }, (_, i) => ({
    s: i % 4,
    r: Math.floor(i / 4) + 1,
  }));
  for (let i = 51; i > 0; i--) {
    let k = Math.floor(Math.random() * (i + 1));
    [deck[k], deck[i]] = [deck[i], deck[k]];
  }
  const n = free ? 8 : 7;
  let piles = Array.from({ length: 8 + n }, () => []),
    pick = null,
    history = [];
  if (free) deck.forEach((c, i) => piles[8 + (i % 8)].push(c));
  else {
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= i; j++)
        piles[8 + i].push({ ...deck.pop(), down: j < i });
    piles[0] = deck;
  }
  game.innerHTML = '<p></p><section class="cards"></section>';
  const board = game.lastChild,
    status = game.firstChild;
  board.style.setProperty("--cols", n);
  undo.onclick = () => {
    if (history.length) piles = history.pop();
    pick = null;
    draw();
  };
  function save() {
    history.push(structuredClone(piles));
  }
  function click(i, j) {
    let dst = piles[i],
      last = dst.at(-1);
    if (!free && i === 0) {
      save();
      if (dst.length) piles[1].push(dst.pop());
      else piles[0] = piles[1].splice(0).reverse();
      pick = null;
      draw();
      return;
    }
    if (pick && i !== pick.i) {
      let src = piles[pick.i],
        stack = src.slice(pick.j),
        c = stack[0];
      let valid =
        i >= 8
          ? last
            ? last.s % 2 !== c.s % 2 && last.r === c.r + 1
            : free || c.r === 13
          : i >= 4
            ? stack.length === 1 && c.s === i - 4 && c.r === dst.length + 1
            : free && !last && stack.length === 1;
      if (
        free &&
        stack.length >
          (1 + piles.slice(0, 4).filter((a) => !a.length).length) *
            2 ** piles.slice(8).filter((a) => a !== dst && !a.length).length
      )
        valid = false;
      if (valid) {
        save();
        dst.push(...src.splice(pick.j));
        if (src.length) src.at(-1).down = false;
        pick = null;
        draw();
        return;
      }
    }
    if (
      !dst[j] ||
      dst[j].down ||
      (i < 8 && j !== dst.length - 1) ||
      (pick?.i === i && pick.j === j)
    )
      pick = null;
    else if (
      dst
        .slice(j + 1)
        .every(
          (c, k) => c.r === dst[j + k].r - 1 && c.s % 2 !== dst[j + k].s % 2,
        )
    )
      pick = { i, j };
    else pick = null;
    draw();
  }
  function draw() {
    counter.textContent = history.length + " moves";
    undo.disabled = !history.length;
    status.textContent = piles.slice(4, 8).every((a) => a.length === 13)
      ? "You won!"
      : (free ? "Use the four spare cells." : "Draw from the left.") +
        " Stack alternating colours down. Build each suit from ace up.";
    board.replaceChildren();
    piles.forEach((a, i) => {
      if (!free && (i === 2 || i === 3)) {
        if (i === 2) board.append(document.createElement("div"));
        return;
      }
      let col = document.createElement("div");
      board.append(col);
      let start = i < 8 ? Math.max(0, a.length - 1) : 0;
      for (let j = start; j < Math.max(a.length, 1); j++) {
        let b = document.createElement("button"),
          c = a[j];
        let back = c && (c.down || (!free && i === 0));
        b.textContent = back
          ? ""
          : c
            ? ["", "A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][c.r] +
              "♠♥♣♦"[c.s]
            : i >= 4 && i < 8
              ? "♠♥♣♦"[i - 4]
              : !free && !i
                ? "↻"
                : "+";
        b.className = !c ? "slot" : back ? "back" : c.s % 2 ? "red" : "black";
        b.ariaLabel = b.textContent || "Face down";
        if (c && !back) {
          b.dataset.suit = "♠♥♣♦"[c.s];
          b.dataset.rank = b.textContent;
        }
        if (back && i === 0) b.ariaLabel = "Draw card";
        if (pick?.i === i && j >= pick.j) b.classList.add("selected");
        b.onclick = () => click(i, j);
        col.append(b);
      }
    });
  }
  draw();
}
