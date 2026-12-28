export const email = "taarunkarthik@gmail.com",
  github = "https://github.com/Taarunkarthik",
  linkedin = "https://www.linkedin.com/in/taarun-karthik-00437237b";
export const projects = [
  [
    "JARVIS Recruit AI",
    "MSpectra-2026-Submissions",
    "React · FastAPI · Supabase",
    "A recruiting workspace for reviewing resumes and conducting structured interviews. Team JARVIS placed second at MS Spectra 2026.",
    "https://jarvis-psi-black.vercel.app/",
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
    "https://privacy-shield-gamma.vercel.app/",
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
export const intro =
  "<h1>Taarun Karthik</h1><p>Computer Science & Engineering student at Amrita Vishwa Vidyapeetham, Bengaluru.</p><p>I build developer tools and web apps. I like questions I can trace through a system, from “What breaks if this import fails?” to “Which roads can an ambulance still take?”</p>";
export const journey =
  "<h2>Outside the code</h2><p><b>2nd place · MS Spectra 2026</b><br>Team JARVIS, Microsoft Ignite Students Club at Amrita Bengaluru</p><p><b>IEEE Computer Society</b><br>Student Branch Chapter Executive · Amrita Bengaluru</p><p><b>IBM SkillsBuild</b><br>Getting Started with Artificial Intelligence · November 2025</p>";
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
export const links =
  '<a class="action" download href="/resume.pdf">Download resume ↓</a> <a href="mailto:' +
  email +
  '">' +
  email +
  '</a><p><a target="_blank" rel="noopener" href="' +
  github +
  '">GitHub ↗</a> · <a target="_blank" rel="noopener" href="' +
  linkedin +
  '">LinkedIn ↗</a></p>';
export const ready = fetch("/api/studio")
  .then((r) => r.json())
  .then((a) => {
    if (a.projects?.length) projects.splice(0, projects.length, ...a.projects);
    return a;
  })
  .catch(() => ({}));
