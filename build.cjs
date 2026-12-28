const fs = require("node:fs");
fs.mkdirSync("decoder", { recursive: true });
for (const f of [
  "draco_wasm_wrapper.js",
  "draco_decoder.wasm",
  "draco_decoder.js",
])
  fs.copyFileSync(
    "node_modules/three/examples/jsm/libs/draco/" + f,
    "decoder/" + f,
  );
require("esbuild").buildSync({
  entryPoints: ["room/project.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "projection.js",
});
