const fs = require("node:fs");
const out = "public";
fs.mkdirSync(out + "/decoder", { recursive: true });
for (const f of ["draco_wasm_wrapper.js", "draco_decoder.wasm", "draco_decoder.js"]) {
  fs.copyFileSync("node_modules/three/examples/jsm/libs/draco/" + f, out + "/decoder/" + f);
}
require("esbuild").buildSync({
  entryPoints: ["room/project.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: out + "/projection.js",
});

// Only browser assets belong in the static output. Vercel handles api/ separately.
for (const f of fs.readdirSync(".")) {
  if (/^(index|admin)\.html$|^(data|desktop|main|shell|system|tracks)\.js$|\.(css|webp|svg|mp3)$|^resume\.pdf$|^favicon\.ico$|^tk-touch\.png$/.test(f)) {
    fs.copyFileSync(f, out + "/" + f);
  }
}
for (const dir of ["apps", "room/path"]) {
  fs.cpSync(dir, out + "/" + dir, { recursive: true });
}
fs.copyFileSync("room/desk.drc", out + "/room/desk.drc");
