// Wolf Harrold: simple 3D viewer for a build's preview model.
// One traced key light, top left. Every highlight and shadow follows it.
// model.json: a list of parts. Each part has points (x, y, z, each axis
// stored as steps from the last value, in 0.1 mm), corners (triangle
// corners, stored as steps from the last value) and copies (colour and a
// 4 x 4 matrix, with the move in the same 0.1 mm units).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

function decodePart(p) {
  const n = p.points.length / 3;
  const pos = new Float32Array(n * 3);
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < n; i++) {
    x += p.points[i * 3]; y += p.points[i * 3 + 1]; z += p.points[i * 3 + 2];
    pos[i * 3] = x / 10; pos[i * 3 + 1] = y / 10; pos[i * 3 + 2] = z / 10;
  }
  const idx = new Uint32Array(p.corners.length);
  let c = 0;
  for (let i = 0; i < p.corners.length; i++) { c += p.corners[i]; idx[i] = c; }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  return g;
}

export async function showModel(stage, url, status) {
  const say = t => { if (status) status.textContent = t; };
  say("Loading the model…");
  let parts;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    parts = await r.json();
  } catch (e) {
    say("The model did not load. Reload the page to try again.");
    return;
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const model = new THREE.Group();
  model.rotation.x = -Math.PI / 2; // the design is Z up
  scene.add(model);

  for (const p of parts) {
    const g = decodePart(p);
    for (const copy of p.copies) {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(copy.color).convertSRGBToLinear(),
        roughness: 0.55, metalness: 0.0, flatShading: true
      });
      const mesh = new THREE.Mesh(g, mat);
      const m = new THREE.Matrix4().fromArray(copy.matrix);
      const e = m.elements; e[12] /= 10; e[13] /= 10; e[14] /= 10;
      mesh.applyMatrix4(m);
      mesh.castShadow = true; mesh.receiveShadow = true;
      model.add(mesh);
    }
  }

  // centre the model and stand it on the floor
  const box = new THREE.Box3().setFromObject(model);
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  model.position.sub(new THREE.Vector3(centre.x, box.min.y, centre.z));
  const r = Math.max(size.x, size.y, size.z);

  // one key light: top left, in front
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(-r * 1.2, r * 1.8, r * 1.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera;
  sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 0.1; sc.far = r * 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  // soft fill from the sky, so the dark side keeps some shape
  scene.add(new THREE.HemisphereLight(0xffffff, 0x4b4b55, 0.9));

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 8, r * 8),
    new THREE.ShadowMaterial({ opacity: 0.28 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(35, 1, r / 100, r * 20);
  const home = new THREE.Vector3(r * 1.3, r * 0.9, r * 1.5);
  const target = new THREE.Vector3(0, size.y * 0.4, 0);
  camera.position.copy(home);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.minDistance = r * 0.4;
  controls.maxDistance = r * 5;
  controls.listenToKeyEvents(window);
  controls.update();

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
  say("Drag to turn the model. Pinch or scroll to zoom. Arrow keys move the view.");

  return {
    reset() { camera.position.copy(home); controls.target.copy(target); controls.update(); }
  };
}
