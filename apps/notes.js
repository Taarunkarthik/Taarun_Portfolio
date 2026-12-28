export default (p) => {
  p.innerHTML =
    '<h2>Scratchpad</h2><small>Saved on this device</small><textarea aria-label="Notes" style="height:78%;background:#fff5bc"></textarea>';
  let a = p.querySelector("textarea");
  a.value = localStorage.notes ?? "Try typing chai in Terminal.";
  a.oninput = () => (localStorage.notes = a.value);
};
