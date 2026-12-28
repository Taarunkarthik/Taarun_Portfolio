export default (p, a) => {
  p.style.cssText = "background:#13231e;color:#99f7bd;font-family:monospace";
  p.innerHTML =
    '<pre>help · projects · resume · mail · chai · night · exit</pre><input aria-label="Command" placeholder="taarun ~ %" style="background:transparent">';
  let i = p.querySelector("input");
  i.focus();
  i.onkeydown = (e) => {
    if (e.key !== "Enter") return;
    let s = i.value.trim().toLowerCase();
    i.value = "";
    if (s === "exit") a.close();
    else if (s === "night") {
      document.body.className = "night";
    } else if (["projects", "resume", "mail", "arcade"].includes(s))
      a.open(s === "mail" ? "contact" : s);
    else
      p.firstChild.textContent +=
        "\n" +
        (s === "chai"
          ? "☕ Compiling tea… done."
          : s === "help"
            ? "Try resume, projects, mail or arcade"
            : "Unknown command");
  };
};
