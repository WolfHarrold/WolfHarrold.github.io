// Wolf Harrold's Room - the room itself: walls, floor, window, lights and decor.
import * as THREE from "three";
import { M, ANIM, std, phys, glow, glass, rbox, box, cyl, sphere, plane, torus, tube, polyTube, put, shadow } from "./kit.js";
import { floorTextures, wallTextures, skyTexture, rugTexture, posterTexture, glowSprite, rng } from "./textures.js";

export const ROOM = { X: 3.9, Z: 3.2, H: 3.0 };
export const WINDOW = { x: 0.2, w: 2.0, y0: 1.05, y1: 2.45 };

function shapeGeo(shape) {
  // ShapeGeometry with UVs in metres (u = x / 2, v = y / 3 for the 2 x 3 m wall tile)
  const g = new THREE.ShapeGeometry(shape);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2, pos.getY(i) / 3);
  return g;
}
function rectShape(x0, y0, x1, y1) {
  const s = new THREE.Shape();
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  return s;
}
export function roundRectGeo(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 12), uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

export function buildShell(scene, Q) {
  const { X, Z, H } = ROOM;
  const shell = new THREE.Group(); shell.name = "shell"; scene.add(shell);

  // ---------- floor ----------
  const ft = floorTextures();
  ft.map.repeat.set(X, Z); ft.rough.repeat.set(X, Z);
  const floorMat = phys(0xffffff, { map: ft.map, roughnessMap: ft.rough, roughness: 1, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  const floor = plane(X * 2, Z * 2, floorMat);
  floor.rotation.x = -Math.PI / 2; shell.add(floor);

  // ---------- walls ----------
  const wt = wallTextures();
  wt.map.wrapS = wt.map.wrapT = THREE.RepeatWrapping; wt.bump.wrapS = wt.bump.wrapT = THREE.RepeatWrapping;
  const wallMat = phys(0xffffff, { map: wt.map, bumpMap: wt.bump, bumpScale: 1.2, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  // back wall with a window hole (faces +z)
  const back = rectShape(-X, 0, X, H);
  const hole = new THREE.Path();
  hole.moveTo(WINDOW.x - WINDOW.w / 2, WINDOW.y0); hole.lineTo(WINDOW.x - WINDOW.w / 2, WINDOW.y1);
  hole.lineTo(WINDOW.x + WINDOW.w / 2, WINDOW.y1); hole.lineTo(WINDOW.x + WINDOW.w / 2, WINDOW.y0); hole.closePath();
  back.holes.push(hole);
  const backWall = shadow(new THREE.Mesh(shapeGeo(back), wallMat)); backWall.position.z = -Z; shell.add(backWall);
  // window reveal (the wall's thickness around the hole)
  const revealMat = phys(0xE9E4FF, { roughness: 0.5 });
  const rv = 0.22, wx0 = WINDOW.x - WINDOW.w / 2, wx1 = WINDOW.x + WINDOW.w / 2;
  put(shell, box(WINDOW.w, 0.02, rv, revealMat), WINDOW.x, WINDOW.y1 + 0.01, -Z - rv / 2);
  put(shell, box(WINDOW.w, 0.02, rv, revealMat), WINDOW.x, WINDOW.y0 - 0.01, -Z - rv / 2);
  put(shell, box(0.02, WINDOW.y1 - WINDOW.y0, rv, revealMat), wx0 - 0.01, (WINDOW.y0 + WINDOW.y1) / 2, -Z - rv / 2);
  put(shell, box(0.02, WINDOW.y1 - WINDOW.y0, rv, revealMat), wx1 + 0.01, (WINDOW.y0 + WINDOW.y1) / 2, -Z - rv / 2);
  // outer skin so the sun only gets in through the window
  const outer = new THREE.Mesh(shapeGeo(back), std(0x22105C, { side: THREE.BackSide })); outer.position.z = -Z - rv; outer.castShadow = true; shell.add(outer);

  function sideWall(sign) { // sign -1 left (faces +x), +1 right (faces -x)
    const m = shadow(new THREE.Mesh(shapeGeo(rectShape(-Z, 0, Z, H)), wallMat));
    m.rotation.y = -sign * Math.PI / 2; m.position.x = sign * X; shell.add(m);
  }
  sideWall(-1); sideWall(1);
  const front = shadow(new THREE.Mesh(shapeGeo(rectShape(-X, 0, X, H)), wallMat));
  front.rotation.y = Math.PI; front.position.z = Z; shell.add(front);

  // ceiling
  const ceil = plane(X * 2, Z * 2, phys(0x2A1570, { roughness: 0.7 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = H; shell.add(ceil);

  // skirting boards and chair rail
  const skirt = phys(0xB7A6FF, { roughness: 0.3, clearcoat: 0.8 }), rail = phys(0x7B5CFF, { roughness: 0.3, clearcoat: 0.8 });
  [[0, -Z + 0.015, X * 2, 0], [0, Z - 0.015, X * 2, 0], [-X + 0.015, 0, Z * 2, 1], [X - 0.015, 0, Z * 2, 1]].forEach(function (s) {
    const b = s[3] ? box(0.03, 0.12, s[2], skirt) : box(s[2], 0.12, 0.03, skirt);
    put(shell, b, s[0], 0.06, s[1]);
    const r = s[3] ? rbox(0.045, 0.05, s[2], 0.012, rail) : rbox(s[2], 0.05, 0.045, 0.012, rail);
    put(shell, r, s[0], 0.9, s[1]);
  });

  // ---------- cove neon along the ceiling ----------
  const coveCyan = glow(0x2FF0D2, 3.2), covePink = glow(0xFF4FC1, 3.2);
  const cb = new THREE.CylinderGeometry(0.014, 0.014, 1, 10);
  function cove(mat, len, x, z, rotZ, rotX) {
    const m = new THREE.Mesh(cb, mat); m.scale.y = len; m.position.set(x, H - 0.03, z); m.rotation.set(rotX || 0, 0, rotZ || 0); shell.add(m);
  }
  cove(coveCyan, X * 2 - 0.1, 0, -Z + 0.04, Math.PI / 2);
  cove(covePink, Z * 2 - 0.1, -X + 0.04, 0, 0, Math.PI / 2);
  cove(covePink, Z * 2 - 0.1, X - 0.04, 0, 0, Math.PI / 2);

  // ---------- window ----------
  const frameMat = phys(0xF7F5FF, { roughness: 0.22, clearcoat: 1 });
  const fz = -Z - 0.11, fh = WINDOW.y1 - WINDOW.y0, fy = (WINDOW.y0 + WINDOW.y1) / 2;
  put(shell, rbox(WINDOW.w + 0.1, 0.07, 0.09, 0.02, frameMat), WINDOW.x, WINDOW.y1 + 0.005, fz);
  put(shell, rbox(WINDOW.w + 0.1, 0.07, 0.09, 0.02, frameMat), WINDOW.x, WINDOW.y0 - 0.005, fz);
  put(shell, rbox(0.07, fh + 0.06, 0.09, 0.02, frameMat), wx0, fy, fz);
  put(shell, rbox(0.07, fh + 0.06, 0.09, 0.02, frameMat), wx1, fy, fz);
  put(shell, rbox(0.05, fh, 0.07, 0.015, frameMat), WINDOW.x, fy, fz);
  put(shell, rbox(WINDOW.w + 0.34, 0.06, 0.3, 0.02, frameMat), WINDOW.x, WINDOW.y0 - 0.04, -Z + 0.06);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.w, fh), phys(0xDDEBFF, { roughness: 0.03, transparent: true, opacity: 0.1, envMapIntensity: 1.6, depthWrite: false }));
  pane.position.set(WINDOW.x, fy, fz - 0.01); pane.renderOrder = 2; shell.add(pane);
  // blinds (half down) for striped sunlight
  const slats = 11, slatGeo = new THREE.BoxGeometry(WINDOW.w - 0.08, 0.004, 0.05);
  const slatMesh = new THREE.InstancedMesh(slatGeo, phys(0xF2EEFF, { roughness: 0.4, clearcoat: 0.5 }), slats);
  slatMesh.castShadow = true; slatMesh.receiveShadow = true;
  const d = new THREE.Object3D();
  for (let i = 0; i < slats; i++) {
    d.position.set(WINDOW.x, WINDOW.y1 - 0.06 - i * 0.052, -Z + 0.035);
    d.rotation.set(0.75, 0, 0); d.updateMatrix(); slatMesh.setMatrixAt(i, d.matrix);
  }
  shell.add(slatMesh);
  put(shell, rbox(WINDOW.w + 0.06, 0.05, 0.07, 0.015, frameMat), WINDOW.x, WINDOW.y1 - 0.02, -Z + 0.04);
  put(shell, rbox(WINDOW.w - 0.08, 0.018, 0.05, 0.006, frameMat), WINDOW.x, WINDOW.y1 - 0.06 - slats * 0.052, -Z + 0.035);
  put(shell, cyl(0.003, 0.003, 0.7, M.white, 6), wx1 - 0.1, WINDOW.y1 - 0.4, -Z + 0.07);
  put(shell, cyl(0.012, 0.012, 0.04, M.pink, 12), wx1 - 0.1, WINDOW.y1 - 0.76, -Z + 0.07);
  // the view
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture(), color: new THREE.Color(1.15, 1.15, 1.15), fog: false });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(11, 6.6), skyMat);
  sky.position.set(WINDOW.x + 0.6, 1.7, -Z - 3.6); shell.add(sky);

  // ---------- lights ----------
  const L = {};
  L.hemi = new THREE.HemisphereLight(0xA899FF, 0xD9894A, 0.85); scene.add(L.hemi);
  L.sun = new THREE.DirectionalLight(0xFFB27A, 3.4);
  L.sun.position.set(WINDOW.x + 2.4, 5.4, -Z - 7.5);
  L.sun.target.position.set(WINDOW.x - 0.6, 0, -0.2);
  L.sun.castShadow = true;
  const sc = L.sun.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 2; sc.far = 18;
  L.sun.shadow.bias = -0.0004; L.sun.shadow.normalBias = 0.02; L.sun.shadow.radius = 3;
  scene.add(L.sun, L.sun.target);

  L.ceiling = new THREE.SpotLight(0xFFE4C4, 34, 9, 1.05, 0.85, 1.6);
  L.ceiling.position.set(0, H - 0.2, -0.9); L.ceiling.target.position.set(0, 0, -0.9);
  L.ceiling.castShadow = true; L.ceiling.shadow.bias = -0.0005; L.ceiling.shadow.normalBias = 0.02; L.ceiling.shadow.radius = 5;
  L.ceiling.shadow.camera.near = 0.3; L.ceiling.shadow.camera.far = 8;
  scene.add(L.ceiling, L.ceiling.target);

  L.coveBack = new THREE.PointLight(0x2FF0D2, 2.2, 6, 1.6); L.coveBack.position.set(0, H - 0.25, -Z + 0.5); scene.add(L.coveBack);
  L.coveLeft = new THREE.PointLight(0xFF4FC1, 1.6, 5, 1.6); L.coveLeft.position.set(-X + 0.4, H - 0.3, 0.2); scene.add(L.coveLeft);
  L.coveRight = new THREE.PointLight(0xFF4FC1, 1.6, 5, 1.6); L.coveRight.position.set(X - 0.4, H - 0.3, 0.2); scene.add(L.coveRight);
  L.fill = new THREE.PointLight(0xC9B8FF, 3.5, 9, 1.4); L.fill.position.set(0.2, 2.2, 2.4); scene.add(L.fill);

  // ceiling ring light
  const ring = new THREE.Group(); ring.position.set(0, H - 0.22, -0.9); shell.add(ring);
  put(ring, torus(0.42, 0.028, glow(0xFFF1DC, 1.7), 12, 64), 0, 0, 0, Math.PI / 2);
  put(ring, torus(0.42, 0.036, M.chrome, 12, 64), 0, 0.03, 0, Math.PI / 2);
  [0, 2.094, 4.189].forEach(function (a) { put(ring, cyl(0.004, 0.004, 0.22, M.chrome, 6), Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42); });
  put(ring, cyl(0.08, 0.1, 0.03, M.white), 0, 0.21, 0);

  // ---------- rug, beanbag, plant, chair, desk ----------
  const rug = new THREE.Mesh(roundRectGeo(3.3, 2.15, 0.35), phys(0xffffff, { map: rugTexture(), roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xFFB8F0), sheenRoughness: 0.6 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.008, -0.2); rug.receiveShadow = true; shell.add(rug);

  const bean = new THREE.SphereGeometry(0.5, 48, 32), bp = bean.attributes.position, R = rng(13);
  for (let i = 0; i < bp.count; i++) {
    let x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    y *= 0.64; if (y < -0.16) y = -0.16 - (y + 0.16) * 0.15;
    const w = 1 + Math.sin(Math.atan2(z, x) * 5 + y * 6) * 0.025;
    if (y > 0.12) { y -= 0.06 * Math.max(0, 1 - (x * x + z * z) * 5); }
    bp.setXYZ(i, x * w, y + 0.16, z * w);
  }
  bean.computeVertexNormals();
  put(shell, shadow(new THREE.Mesh(bean, M.fabricYellow)), -1.35, 0, 0.55, 0, 0.6, 0);

  const plantG = new THREE.Group(); plantG.position.set(-0.62, 0, -2.86); shell.add(plantG);
  put(plantG, cyl(0.17, 0.13, 0.36, M.pink, 32), 0, 0.18, 0);
  put(plantG, cyl(0.155, 0.155, 0.02, std(0x3A2410, { roughness: 1 }), 24), 0, 0.35, 0);
  const leafGeo = new THREE.SphereGeometry(1, 16, 10);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + R() * 0.4, tilt = 0.35 + R() * 0.55, len = 0.32 + R() * 0.22;
    const pivot = new THREE.Group(); pivot.position.set(0, 0.36, 0); pivot.rotation.set(0, a, 0); plantG.add(pivot);
    const stem = new THREE.Group(); stem.rotation.z = tilt; pivot.add(stem);
    const leaf = shadow(new THREE.Mesh(leafGeo, i % 3 ? M.leaf : M.leafDark));
    leaf.scale.set(0.075, len * 0.5, 0.012); leaf.position.y = len * 0.55; stem.add(leaf);
    const ph = R() * 6;
    ANIM.push(function (t) { stem.rotation.z = tilt + Math.sin(t * 0.8 + ph) * 0.025; });
  }

  // desk
  const desk = new THREE.Group(); desk.position.set(-1.95, 0, -2.78); shell.add(desk);
  put(desk, rbox(1.9, 0.055, 0.8, 0.02, M.woodL), 0, 0.735, 0);
  put(desk, rbox(0.46, 0.69, 0.74, 0.03, M.white), -0.68, 0.355, 0);
  [0.13, 0.36, 0.58].forEach(function (y) {
    put(desk, rbox(0.4, 0.19, 0.02, 0.012, M.lilac), -0.68, y, 0.375);
    put(desk, rbox(0.14, 0.022, 0.03, 0.01, M.pink), -0.68, y + 0.05, 0.395);
  });
  [[0.86, 0.34], [0.86, -0.34]].forEach(function (p) { put(desk, cyl(0.022, 0.022, 0.71, M.chrome, 16), p[0], 0.355, p[1]); });
  put(desk, cyl(0.016, 0.016, 0.68, M.chrome, 12), 0.86, 0.12, 0, Math.PI / 2);

  // desk lamp (pink arm lamp)
  const lamp = new THREE.Group(); lamp.position.set(-2.72, 0.76, -2.98); lamp.rotation.y = 0.5; shell.add(lamp);
  put(lamp, cyl(0.09, 0.1, 0.025, M.pink), 0, 0.012, 0);
  const arm1 = put(lamp, cyl(0.012, 0.012, 0.42, M.chrome, 10), 0, 0.22, 0.05, 0.35);
  const arm2 = put(lamp, cyl(0.012, 0.012, 0.36, M.chrome, 10), 0, 0.46, 0.26, -1.0);
  put(lamp, sphere(0.022, M.pink), 0, 0.41, 0.12);
  const shade = put(lamp, cyl(0.035, 0.095, 0.12, M.pink, 28), 0, 0.5, 0.42, 0.9);
  put(lamp, sphere(0.04, glow(0xFFE0B0, 2.4)), 0, 0.47, 0.45);
  L.lamp = new THREE.PointLight(0xFFB86B, 2.2, 2.6, 1.6); L.lamp.position.set(-2.72 + 0.2, 1.18, -2.98 + 0.35); scene.add(L.lamp);
  void arm1; void arm2; void shade;

  // desk chair, tucked in
  const chair = new THREE.Group(); chair.position.set(-2.3, 0, -2.2); chair.rotation.y = Math.PI + 0.18; shell.add(chair);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const leg = put(chair, rbox(0.3, 0.035, 0.05, 0.015, M.inkGloss), Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15);
    leg.rotation.y = -a;
    put(chair, sphere(0.03, M.rubber, 12, 8), Math.cos(a) * 0.3, 0.03, Math.sin(a) * 0.3);
  }
  put(chair, cyl(0.03, 0.03, 0.3, M.chrome, 16), 0, 0.23, 0);
  put(chair, rbox(0.5, 0.09, 0.48, 0.04, M.fabricDark), 0, 0.42, 0);
  put(chair, rbox(0.4, 0.035, 0.42, 0.02, M.fabricPink), 0, 0.472, 0);
  const cback = new THREE.Group(); cback.position.set(0, 0.48, -0.22); cback.rotation.x = -0.1; chair.add(cback);
  put(cback, cyl(0.016, 0.016, 0.22, M.chrome, 10), 0, 0.1, 0);
  put(cback, rbox(0.46, 0.34, 0.08, 0.05, M.fabricDark), 0, 0.33, 0);
  put(cback, rbox(0.34, 0.24, 0.03, 0.03, M.fabricPink), 0, 0.33, 0.04);

  // posters
  function poster(kind, x, y, z, ry) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; shell.add(g);
    put(g, rbox(0.66, 0.89, 0.025, 0.01, M.white), 0, 0, 0.012);
    put(g, plane(0.6, 0.83, std(0xffffff, { map: posterTexture(kind), roughness: 0.5 })), 0, 0, 0.026);
    put(g, plane(0.6, 0.83, phys(0xffffff, { transparent: true, opacity: 0.08, roughness: 0.05 })), 0, 0, 0.03);
  }
  poster("mix", X - 0.005, 1.95, -2.25, -Math.PI / 2);
  poster("wolf", -X + 0.005, 1.6, 1.55, Math.PI / 2);

  // front wall door (mostly behind you)
  const door = new THREE.Group(); door.position.set(-2.7, 0, Z - 0.03); door.rotation.y = Math.PI; shell.add(door);
  put(door, rbox(0.96, 2.12, 0.05, 0.02, M.white), 0, 1.06, 0);
  put(door, rbox(0.8, 0.9, 0.02, 0.02, M.lilac), 0, 1.55, 0.03);
  put(door, rbox(0.8, 0.8, 0.02, 0.02, M.lilac), 0, 0.55, 0.03);
  put(door, sphere(0.035, M.chrome), 0.38, 1.0, 0.06);
  // light switch and socket
  put(shell, rbox(0.09, 0.12, 0.015, 0.008, M.white), -2.05, 1.25, Z - 0.008);
  put(shell, rbox(0.12, 0.08, 0.015, 0.008, M.white), X - 0.008, 0.3, 1.95, 0, Math.PI / 2);

  // neon wolf sign over the TV
  const neonPink = glow(0xFF4FC1, 4.2), neonCyan = glow(0x2FF0D2, 4.2);
  const sign = new THREE.Group(); sign.position.set(2.0, 2.18, -Z + 0.06); shell.add(sign);
  const S = 0.0062;
  function pts(path) { return path.map(function (p) { return [(p[0] - 50) * S, -(p[1] - 50) * S, 0]; }); }
  sign.add(polyTube(pts([[14, 32], [50, 16], [86, 32], [92, 60], [68, 84], [50, 96], [32, 84], [8, 60]]), 0.011, neonCyan));
  sign.add(polyTube(pts([[18, 30], [26, 4], [40, 24]]), 0.011, neonCyan, false));
  sign.add(polyTube(pts([[82, 30], [74, 4], [60, 24]]), 0.011, neonCyan, false));
  sign.add(polyTube(pts([[26, 44], [42, 49], [30, 54]]), 0.01, neonPink));
  sign.add(polyTube(pts([[74, 44], [58, 49], [70, 54]]), 0.01, neonPink));
  sign.add(polyTube(pts([[36, 66], [50, 60], [64, 66], [58, 84], [50, 90], [42, 84]]), 0.01, neonPink));
  put(sign, rbox(0.72, 0.7, 0.012, 0.03, phys(0xffffff, { transparent: true, opacity: 0.12, roughness: 0.05 })), 0, 0, -0.025);
  L.sign = new THREE.PointLight(0xFF6FD0, 1.6, 2.6, 1.6); L.sign.position.set(2.0, 2.15, -Z + 0.45); scene.add(L.sign);
  ANIM.push(function (t) { const f = (Math.sin(t * 17) > 0.97 && Math.sin(t * 0.7) > 0.6) ? 0.4 : 1; neonPink.emissiveIntensity = 4.2 * f; });

  // dust in the sunbeam
  const dustN = 180, dg = new THREE.BufferGeometry(), dpos = new Float32Array(dustN * 3), seeds = [];
  for (let i = 0; i < dustN; i++) {
    seeds.push([WINDOW.x - 1.2 + R() * 2.2, 0.2 + R() * 2.2, -Z + 0.2 + R() * 2.6, R() * 6]);
  }
  dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.012, map: glowSprite(), color: 0xFFE2B8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; shell.add(dust);
  ANIM.push(function (t) {
    for (let i = 0; i < dustN; i++) {
      const s = seeds[i];
      dpos[i * 3] = s[0] + Math.sin(t * 0.13 + s[3]) * 0.12;
      dpos[i * 3 + 1] = s[1] + Math.sin(t * 0.09 + s[3] * 2) * 0.15;
      dpos[i * 3 + 2] = s[2] + Math.cos(t * 0.11 + s[3]) * 0.12;
    }
    dg.attributes.position.needsUpdate = true;
  });

  return { shell, lights: L, floorMat };
}
