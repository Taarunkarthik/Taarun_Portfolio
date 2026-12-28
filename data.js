export const email = "taarunkarthik@gmail.com",
  github = "https://github.com/Taarunkarthik",
  linkedin = "https://www.linkedin.com/in/taarun-karthik-00437237b";
export const projects = [
  [
    "JARVIS Recruit AI",
    "MSpectra-2026-Submissions",
    "React · FastAPI · Supabase",
    "A recruiting workspace for reviewing resumes and conducting structured interviews. Team JARVIS placed second at MS Spectra 2026.",
  ],
  [
    "BlastRadius",
    "BLAST_RADIUS",
    "Python · JavaScript · TypeScript",
    "A local command-line tool that follows imports to show which parts of a codebase could break when a dependency fails.",
  ],
  [
    "PrivacyShield",
    "PRIVACY-SHIELD",
    "Python · PostgreSQL",
    "Detect sensitive columns, review masking decisions and apply them with security-barrier views.",
  ],
  [
    "DERGSQL",
    "DERGSQL",
    "FastAPI · Neo4j · Dijkstra",
    "Emergency routing that takes vehicle type, reviewed incidents and blocked roads into account.",
  ],
  [
    "Cloud Removal",
    "cloud-removal",
    "Python · U-Net",
    "Reconstruct satellite images obscured by clouds. I evaluated the prototype with synthetic image pairs using PSNR and SSIM.",
  ],
  [
    "Exit Code 0",
    "Exit-Code-0-IEEE-CS",
    "Flask · SQLite · IEEE CS",
    "A debugging competition with 30 challenges, timed rounds and server-side scoring for our IEEE Computer Society chapter.",
  ],
];
export const intro = `<h1>Taarun Karthik</h1>
<p>I’m a Computer Science and Engineering student at Amrita Vishwa Vidyapeetham in Bengaluru. I build developer tools, web applications and AI prototypes.</p>
<p>My favourite projects start with a question I’ve run into while coding. If a shared file breaks, how do I find every part of the app that depends on it? That question became BlastRadius, a command-line tool that traces imports through a codebase.</p>
<p>I also help run the IEEE Computer Society student chapter at Amrita Bengaluru. For IEEE Week, I worked on Exit Code 0, a contest where teams race to fix bugs. At MS Spectra 2026, my team placed second with JARVIS, a recruiting workspace that connects resumes to interview questions.</p>`;
export const details = {
  "MSpectra-2026-Submissions":
    "Take a candidate who lists a team project on their resume. A recruiter can use that project as the starting point for questions about the candidate’s contribution, the decisions they made and how they tested their work. The reviewer can then compare those answers with the original claim in the same workspace.",
  BLAST_RADIUS:
    "Suppose a billing page imports a currency formatter through a shared utilities file. A search for the formatter’s name might only find the utilities file. BlastRadius follows the chain one step further to surface the billing page too. The result gives a developer a shortlist of places to test. A dependency alone doesn’t prove that a page will fail.",
  "PRIVACY-SHIELD":
    "For example, a sales report might need a customer’s region and order value while the support team needs an email address. A reviewer can keep the reporting columns readable and mask contact details for the analyst role. Both teams can work from the same records, and the reviewer can correct a proposed rule before anyone queries the new view.",
  DERGSQL:
    "Consider two routes to a hospital. One is shorter, but a road on that route has been reported blocked. The system separates the report from the decision to close the road. Once a reviewer confirms it, the routing query can exclude the affected connection and compare the remaining paths for the selected vehicle.",
  "cloud-removal":
    "A road that disappears behind cloud cover makes a useful test. The model has to infer where it continues from the visible edges and surrounding terrain. Because I generated the obstruction, I can compare the prediction with the actual road. PSNR measures pixel-level reconstruction error, while SSIM captures changes in local structure and contrast. Real cloud cover remains a separate test.",
  "Exit-Code-0-IEEE-CS":
    "The platform coordinates what each team sees, how long it has left and what counts towards its score. A team can refresh the page during a round and return to the same contest state. Moving those decisions to the server also gives the organisers a single record of progress across the 30 challenges.",
};
export const journey =
  "<h2>Outside the code</h2><p><b>2nd place · MS Spectra 2026</b><br>Team JARVIS, Microsoft Ignite Students Club at Amrita Bengaluru</p><p><b>IEEE Computer Society</b><br>Student Branch Chapter Executive · Amrita Bengaluru</p><p><b>IBM SkillsBuild</b><br>Getting Started with Artificial Intelligence · November 2025</p>";
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
export const links = `<nav class="profileActions"><a class="action" download href="/resume.pdf">Download resume ↓</a></nav>
<div class="profileLinks"><a href="mailto:${email}">${email}</a><a href="tel:+919538245237">+91 9538245237</a><a target="_blank" rel="noopener" href="${github}">GitHub ↗</a><a target="_blank" rel="noopener" href="${linkedin}">LinkedIn ↗</a></div>`;
export const ready = fetch("/api/studio")
  .then((r) => r.json())
  .then((a) => {
    if (a.projects?.length) projects.splice(0, projects.length, ...a.projects);
    return a;
  })
  .catch(() => ({}));
