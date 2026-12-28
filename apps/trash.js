export default (p) => {
  p.innerHTML =
    "<h2>Trash</h2><p>final_final_really_final.zip<br>sleep_schedule.csv<br>it_works_on_my_machine.txt</p><button>Empty trash</button>";
  p.querySelector("button").onclick = () =>
    (p.innerHTML = "<h2>Empty</h2><p>The bugs will be back tomorrow.</p>");
};
