import * as T from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
export function init(stage) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(
      (2 * Math.atan(941 / 3344) * 180) / Math.PI,
      1672 / 941,
      0.1,
      3,
    );
  r.setSize(1672, 941, false);
  stage.insertBefore(r.domElement, stage.children[1]);
  let ready = false,
    hidden = false;
  const loader = new DRACOLoader().setDecoderPath("/decoder/");
  loader.load("/room/desk.drc", (geo) => {
    const pos = geo.attributes.position,
      uv = [];
    for (let i = 0; i < pos.count; i++) {
      let d = -pos.getZ(i);
      uv.push(0.5 + pos.getX(i) / d, 0.5 + ((pos.getY(i) / d) * 1672) / 941);
    }
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const tex = new T.TextureLoader().load("/room/path/0.webp", () => {
      ready = true;
      draw(0, 0);
    });
    tex.colorSpace = T.SRGBColorSpace;
    scene.add(
      new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
      ),
    );
    loader.dispose();
  });
  function draw(x, y) {
    if (!ready || hidden) return;
    cam.position.set(x * 0.018, y * 0.013, 0);
    cam.setViewOffset(
      1672,
      941,
      -cam.position.x * 1672,
      cam.position.y * 1672,
      1672,
      941,
    );
    r.render(scene, cam);
  }
  return {
    drift: draw,
    hide(v) {
      hidden = r.domElement.hidden = v;
    },
  };
}
