import { projects, esc, github } from "../data.js";
const stories = {
  "MSpectra-2026-Submissions": [
    "#3454ca",
    "How do you keep an interview connected to the resume?",
    "JARVIS puts the resume, interview and review in one workspace. Our team built it for MS Spectra 2026, where we placed second.",
    "Resume|Interview|Review",
    "Extract the background a candidate has provided.",
    "Carry that context into a structured set of questions.",
    "Bring responses together so a recruiter can examine the interview alongside the application.",
    "The React client handles the interview flow. FastAPI connects it to the analysis service and Supabase stores application data.",
  ],
  BLAST_RADIUS: [
    "#bc4c28",
    "One module fails. What else depends on it?",
    "Imagine a shared date formatter stops loading. The first error might show up in a dashboard several imports away. BlastRadius starts with the broken file and traces its consumers.",
    "Inspect|Trace|Report",
    "Scan readable files locally and record what could not be checked.",
    "Follow JavaScript and TypeScript imports in reverse, from dependency to importer.",
    "Separate direct failures from files that may be affected indirectly.",
    "The CLI is read-only. You can inspect a repository offline and decide where to start debugging before changing a single line.",
  ],
  "PRIVACY-SHIELD": [
    "#087760",
    "How can two teams use the same data safely?",
    "An analyst may need order totals without seeing customer emails. PrivacyShield builds a restricted view of a table so a second copy of the raw records never has to be exported.",
    "Discover|Approve|Mask",
    "Identify columns that may contain personal information.",
    "A reviewer examines the proposed protection for each column.",
    "Expose approved transformations through a PostgreSQL security-barrier view.",
    "Roles determine who can query each view. The underlying table stays intact, so changing a masking policy does not require rewriting source records.",
  ],
  DERGSQL: [
    "#8b45ad",
    "What happens when the shortest road closes?",
    "In this educational routing prototype, intersections are nodes and roads are directed edges. A reported closure first enters a review queue so unverified reports cannot immediately change routes.",
    "Report|Confirm|Reroute",
    "Capture a road incident and the affected area.",
    "Apply confirmed changes to the Neo4j graph in a transaction.",
    "Run Dijkstra’s algorithm against the updated road costs and vehicle constraints.",
    "The useful part of this demo is watching a route change when a road becomes unavailable. It is a university prototype for studying graph updates, not a dispatch service.",
  ],
  "cloud-removal": [
    "#23648b",
    "What can a model recover beneath a cloud?",
    "The prototype starts with a clear satellite image and creates a synthetic cloudy version. That gives the model a known reference for the pixels it tries to reconstruct.",
    "Obscure|Restore|Compare",
    "Pair a synthetic cloudy input with its clear target.",
    "Use a U-Net to combine wider landscape context with details at multiple scales.",
    "Compare the prediction against the clear reference with PSNR and SSIM.",
    "A plausible reconstruction can still be wrong. Comparing against the original scene helps distinguish a visually convincing guess from an accurate recovery.",
  ],
  "Exit-Code-0-IEEE-CS": [
    "#995330",
    "How do you keep a debugging contest fair?",
    "For IEEE Week at Amrita Bengaluru, teams work through broken programs under a shared deadline. Exit Code 0 gives them 30 debugging challenges and a live scoreboard.",
    "Assign|Submit|Rank",
    "The server assigns a challenge and tracks the timer.",
    "Teams identify the bug and submit a correction for evaluation.",
    "Accepted answers update the score and leaderboard.",
    "Keeping evaluation, timing and points on the Flask server gives every team the same rules, even when a browser refreshes. SQLite stores the competition state.",
  ],
};
const scenes = [
  '<rect x="58" y="17" width="102" height="88" rx="8"/><circle cx="109" cy="43" r="13"/><path d="M80 75Q109 43 138 75M78 90H140M175 41H253M175 60H228M175 79H209"/>',
  '<path d="M45 60L130 25 242 60 130 95ZM130 25V95"/>' +
    [
      [45, 60],
      [130, 25],
      [242, 60],
      [130, 95],
    ]
      .map(
        ([x, y]) =>
          '<circle cx="' + x + '" cy="' + y + '" r="10" fill="currentColor"/>',
      )
      .join(""),
  '<path d="M150 12L203 30Q204 88 150 109Q96 88 97 30ZM128 57L145 74 177 41"/>',
  '<path opacity=".4" d="M0 20H300M0 60H300M0 100H300M60 0V120M120 0V120M180 0V120M240 0V120"/><path d="M60 100V60H120V20H240"/><circle cx="60" cy="100" r="7"/><circle cx="240" cy="20" r="7"/>',
  '<path d="M30 103L100 36 145 86 206 25 275 103ZM48 41Q19 19 65 22Q90 -5 105 20Q143 22 120 41Z"/>',
  '<rect x="54" y="15" width="193" height="90" rx="9"/><path d="M55 36H245M77 55L97 70 77 85M115 85H161M181 69L198 85 227 52"/>',
];
function art(r) {
  let i = Object.keys(stories).indexOf(r);
  return (
    '<svg class="cover" style="color:' +
    (stories[r]?.[0] || "#456") +
    '" viewBox="0 0 300 120" aria-hidden="true"><g stroke="white" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    (scenes[i] || scenes[0]) +
    "</g></svg>"
  );
}
export default (p) => {
  p.classList.add("workApp");
  function list() {
    p.innerHTML =
      '<h2>Projects</h2><div class="tiles">' +
      projects
        .map(
          ([n, r, t]) =>
            "<button>" +
            art(r) +
            "<b>" +
            esc(n) +
            "</b><small>" +
            esc(t) +
            "</small></button>",
        )
        .join("") +
      "</div>";
    p.querySelectorAll("button").forEach((b, i) => (b.onclick = () => view(i)));
    p.scrollTop = 0;
  }
  function view(i) {
    let [n, r, t, d, url] = projects[i],
      story = stories[r];
    p.innerHTML =
      '<button>‹ All projects</button> <a target="_blank" rel="noopener" href="' +
      github +
      "/" +
      encodeURIComponent(r) +
      '">Source ↗</a> ' +
      (url?.startsWith("https://")
        ? '<a target="_blank" rel="noopener" href="' +
          esc(url) +
          '">Live demo ↗</a>'
        : "") +
      "<h2>" +
      esc(n) +
      "</h2><p>" +
      esc(t) +
      "</p>" +
      art(r) +
      (story
        ? "<h3>" +
          story[1] +
          "</h3><p>" +
          story[2] +
          '</p><div class="flow">' +
          story[3]
            .split("|")
            .map((s, i) => "<button>" + (i + 1) + " · " + s + "</button>")
            .join(" → ") +
          '</div><p class="step"></p><p>' +
          story[7] +
          "</p>"
        : "<p>" + esc(d) + "</p>");
    p.firstChild.onclick = list;
    if (story) {
      let buttons = p.querySelectorAll(".flow button");
      buttons.forEach(
        (b, k) =>
          (b.onclick = () => {
            buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
            p.querySelector(".step").textContent = story[4 + k];
          }),
      );
      buttons[0].click();
    }
    if (url?.startsWith("https://jarvis-psi-black.vercel.app/"))
      p.insertAdjacentHTML(
        "beforeend",
        '<iframe loading="lazy" sandbox="allow-scripts allow-forms allow-same-origin" title="JARVIS preview" src="' +
          esc(url) +
          '"></iframe>',
      );
    p.scrollTop = 0;
  }
  list();
};
