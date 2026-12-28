# Taarun Karthik — Studio

Serve the repository root with `python -m http.server 8788 --bind 127.0.0.1`. The static experience runs without a build. Use Vercel for the API and route rewrites. Import the repository with the Other preset and root directory set to the repository root. The build script regenerates the Three.js projection module and copies its Draco decoder. The prebuilt files are included.

- Select the monitor or focus it and press Enter. Escape closes the front window, then returns to the desk. The Studio menu lists all apps. Swipe the room sideways on phones.
- Use /?quick for the one-page version, /?desktop for the desktop, /?open=resume for the CV, or /hi/company for a personal greeting.
- Add a private Vercel Blob store to the project and connect BLOB_READ_WRITE_TOKEN. Configure independent random ADMIN_PASSWORD and SESSION_SECRET environment variables, then redeploy. Never store their values in Git. Open /admin to sign in and approve messages, edit the projects and set greetings. Sessions last one hour. When storage is unavailable, guestbook entries are clearly labeled as browser-only.
- The API retains up to 500 visits (timestamp and link slug only) and 500 guestbook entries. Greeting text is public. Use public company names only. For higher traffic add rate limits to POST /api/studio in Vercel Firewall. Contact opens a Gmail draft for the visitor to send.
- Edit data.js for the default portfolio. Entries contain title, GitHub repository name, technology list, summary and optionally an HTTPS URL. Only the JARVIS site is framed. Other projects show their README and direct links.

## Rendering

The room uses a generated photographic plate and a procedural Blender relief mesh, not a fully modeled interior. Run the uv command in room/render.py from the root to reproduce the 48 Cycles frames and Draco geometry from studio.webp. Three.js projects the wide frame at rest. Camera displacement is limited to preserve the projected edges. The film replaces the WebGL view during the move. The UI scales over the glass and switches to a full viewport when the glass fills it. Lighting variants use browser compositing. Reduced motion bypasses the move. Audio consists of two original Sound instrumentals and synthesized interface effects.

Concept reference: [Kayzee XP](https://github.com/lefotugrapher/kayzee-xp). Independent artwork, desktop and implementation.
