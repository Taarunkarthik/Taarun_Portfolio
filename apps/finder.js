export default function finder(p, { open }) {
  const groups = {
    Portfolio: ["about", "projects", "resume", "contact", "guestbook"],
    Creative: ["photos", "music", "paint", "arcade"],
    Utilities: ["calendar", "clock", "settings", "notes", "terminal", "trash"],
  };
  const apps = Object.entries(groups)
    .flatMap(([group, keys]) =>
      keys.map((key) => {
        const icon = document.querySelector("#dock ." + key);
        return { key, group, name: icon.title, icon };
      }),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  p.innerHTML = `<aside><small>Library</small></aside><div class="catalog"><div class="findBar"><h2>Applications</h2><input type="search" placeholder="Search apps" aria-label="Search applications"><button aria-label="List view">☷</button></div><div class="appGrid"></div><footer role="status"></footer></div>`;
  const [side, title, input, toggle, grid, count] = p.querySelectorAll(
    "aside,h2,input,button,.appGrid,footer",
  );
  let category = "Applications";
  function render() {
    grid.replaceChildren();
    title.textContent = category;
    for (const b of side.children)
      b.setAttribute("aria-pressed", b.textContent === category);
    const results = apps.filter(
      (a) =>
        (category === "Applications" || category === a.group) &&
        a.name.toLowerCase().includes(input.value.trim().toLowerCase()),
    );
    for (const a of results) {
      const b = document.createElement("button");
      b.className = a.key;
      const icon = a.icon.firstElementChild.cloneNode(true);
      icon.setAttribute("aria-hidden", "true");
      b.append(icon, document.createTextNode(a.name));
      b.onclick = () => open(a.key);
      grid.append(b);
    }
    if (!results.length)
      grid.innerHTML = "<p>No apps found. Try a different search.</p>";
    count.textContent =
      results.length +
      (results.length === 1 ? " application" : " applications");
  }
  for (const [i, name] of ["Applications", ...Object.keys(groups)].entries()) {
    let b = document.createElement("button");
    b.textContent = name;
    b.dataset.symbol = ["⊞", "◇", "✧", "⚙"][i];
    b.onclick = () => {
      category = name;
      input.value = "";
      render();
    };
    side.append(b);
  }
  toggle.onclick = () => {
    const list = grid.classList.toggle("rows");
    toggle.textContent = list ? "⊞" : "☷";
    toggle.ariaLabel = list ? "Grid view" : "List view";
  };
  input.oninput = render;
  input.onkeydown = (e) => {
    if (e.key === "Enter") grid.querySelector("button")?.click();
    if (e.key === "Escape") {
      e.stopPropagation();
      input.value = "";
      input.blur();
      render();
    }
  };
  render();
}
