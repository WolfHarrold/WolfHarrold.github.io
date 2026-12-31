// Wolf Harrold's Room - the ten things you can click.
import * as THREE from "three";
import { M, ANIM, std, phys, glow, glass, rbox, box, cyl, sphere, plane, torus, tube, put, shadow } from "./kit.js";
import {
  corkTexture, desktopCanvas, drawDesktop, tvCanvas, drawTV, lcdCanvas, drawLCD, portraitTexture, badgeTexture,
  labelTexture, pegTexture, pcbTexture, toTex, canvas, rng, PAL
} from "./textures.js";
import { ROOM } from "./shell.js";

const V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
function lathe(pts, mat, seg = 40) {
  return shadow(new THREE.Mesh(new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg), mat));
}
function screenMat(tex, intensity = 1.2) {
  return new THREE.MeshPhysicalMaterial({ color: 0x050310, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: intensity, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 });
}
function bulgePlane(w, h, bulge) {
  const g = new THREE.PlaneGeometry(w, h, 24, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2);
    p.setZ(i, bulge * (1 - x * x * 0.85) * (1 - y * y * 0.85));
  }
  g.computeVertexNormals();
  return g;
}
function every(hz, fn) { let acc = 1; return function (t, dt) { acc += dt; if (acc >= 1 / hz) { acc = 0; fn(t); } }; }

export function buildObjects(scene, L) {
  const { X, Z } = ROOM;
  const objs = {}, dynamic = {};
  const R = rng(42);

  function place(id, g, x, y, z, ry, focus) {
    g.position.set(x, y, z); g.rotation.y = ry || 0;
    g.userData.id = id; g.userData.focus = focus;
    g.traverse(function (o) { if (o.isMesh) o.userData.pick = id; });
    scene.add(g); objs[id] = g;
    return g;
  }

  // ======================= COMPUTER (web tools) =======================
  {
    const g = new THREE.Group();
    put(g, rbox(0.3, 0.025, 0.26, 0.012, M.white), 0, 0.0125, -0.04);
    put(g, cyl(0.045, 0.07, 0.07, M.white), 0, 0.06, -0.05);
    const head = new THREE.Group(); head.position.set(0, 0.34, -0.03); head.rotation.x = -0.05; g.add(head);
    put(head, rbox(0.46, 0.43, 0.36, 0.14, glass(0x2FF0D2, { thickness: 0.35, attenuationDistance: 0.45 })), 0, 0, -0.1);
    put(head, cyl(0.17, 0.06, 0.24, M.inkGloss, 28), 0, 0.02, -0.13, Math.PI / 2);
    put(head, box(0.2, 0.012, 0.14, glow(0x2FF0D2, 1.6)), 0, -0.16, -0.14);
    for (let i = 0; i < 5; i++) put(head, box(0.025, 0.02, 0.025, glow(i % 2 ? 0xFFD23F : 0xFF4FC1, 2)), -0.08 + i * 0.04, -0.14, -0.2);
    put(head, rbox(0.5, 0.47, 0.07, 0.05, M.white), 0, 0.01, 0.1);
    put(head, rbox(0.42, 0.33, 0.02, 0.025, M.screenOff), 0, 0.045, 0.133);
    const [dc, dg] = desktopCanvas(); drawDesktop(dg, [], 0);
    const dtex = toTex(dc);
    put(head, new THREE.Mesh(bulgePlane(0.385, 0.29, 0.008), screenMat(dtex, 1.25)), 0, 0.045, 0.143);
    put(head, sphere(0.007, glow(0x6BE34A, 4), 10, 8), 0.19, -0.17, 0.136);
    for (let i = 0; i < 6; i++) put(head, box(0.04, 0.005, 0.004, M.ink), -0.16 + i * 0.012, -0.175, 0.136, 0, 0, 0.9);
    // keyboard + mouse
    put(g, rbox(0.46, 0.022, 0.16, 0.01, glass(0x2FF0D2, { thickness: 0.05 })), -0.02, 0.011, 0.3);
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.011, 0.021), M.white, 60);
    const d = new THREE.Object3D();
    for (let r = 0, k = 0; r < 4; r++) for (let c = 0; c < 15; c++, k++) {
      d.position.set(-0.02 - 0.196 + c * 0.028, 0.027, 0.3 - 0.048 + r * 0.032); d.updateMatrix(); keys.setMatrixAt(k, d.matrix);
    }
    keys.castShadow = true; g.add(keys);
    const mouse = put(g, sphere(1, glass(0x2FF0D2, { thickness: 0.04 }), 20, 14), 0.33, 0.018, 0.3);
    mouse.scale.set(0.034, 0.02, 0.054);
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.003, 36), M.pink), 0.33, 0.0015, 0.3);
    place("computer", g, -2.1, 0.76, -2.86, 0.06, { at: [0, 0.38, 0.1], size: [0.62, 0.56], elev: 0.12 });
    L.screen = new THREE.PointLight(0x2FF0D2, 0.9, 1.8, 1.6); L.screen.position.set(-2.1, 1.12, -2.45); scene.add(L.screen);
    dynamic.desktop = { g: dg, tex: dtex, tools: [] };
    ANIM.push(every(10, function (t) { drawDesktop(dg, dynamic.desktop.tools, t); dtex.needsUpdate = true; }));
  }

  // ======================= PHONE (contact) =======================
  {
    const g = new THREE.Group();
    const shell = glass(0xB23CFF, { thickness: 0.12, attenuationDistance: 0.3 });
    put(g, rbox(0.21, 0.075, 0.24, 0.03, shell), 0, 0.0375, 0, -0.08);
    put(g, box(0.13, 0.006, 0.14, glow(0xFF4FC1, 1.3)), 0, 0.022, 0.0);
    put(g, box(0.03, 0.014, 0.03, glow(0x2FF0D2, 2)), -0.03, 0.035, -0.03);
    put(g, box(0.02, 0.014, 0.04, glow(0xFFD23F, 2)), 0.04, 0.035, -0.04);
    const keyMat = glow(0x2FF0D2, 1.6, { color: 0x0f3c3a });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      put(g, rbox(0.032, 0.012, 0.024, 0.005, keyMat), -0.042 + c * 0.042, 0.083 - r * 0.007, 0.012 + r * 0.03, -0.24);
    }
    const hand = new THREE.Group(); hand.position.set(0, 0.1, -0.075); g.add(hand);
    const hs = put(hand, shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.15, 8, 16), shell)), 0, 0, 0, 0, 0, Math.PI / 2);
    void hs;
    put(hand, sphere(0.04, shell, 20, 14), -0.105, -0.008, 0).scale.set(1, 0.7, 1.1);
    put(hand, sphere(0.04, shell, 20, 14), 0.105, -0.008, 0).scale.set(1, 0.7, 1.1);
    put(g, rbox(0.03, 0.03, 0.05, 0.01, shell), -0.1, 0.085, -0.075);
    put(g, rbox(0.03, 0.03, 0.05, 0.01, shell), 0.1, 0.085, -0.075);
    // coiled cord
    const pts = [], n = 120;
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = s * Math.PI * 2 * 14;
      const base = V(-0.11 - Math.sin(s * Math.PI) * 0.12, 0.02 + Math.sin(s * Math.PI) * 0.01 + s * 0.06, 0.02 - s * 0.1);
      pts.push([base.x + Math.cos(a) * 0.009, base.y + Math.sin(a) * 0.009, base.z + Math.sin(a) * 0.004]);
    }
    put(g, tube(pts, 0.0028, phys(0xB23CFF, { roughness: 0.3, clearcoat: 1 }), 600));
    place("phone", g, -1.32, 0.76, -2.62, -0.4, { at: [0, 0.07, 0], size: [0.6, 0.42], elev: 0.42 });
  }

  // ======================= PHOTO FRAME + ID BADGE (about) =======================
  {
    const g = new THREE.Group();
    put(g, rbox(0.5, 0.62, 0.04, 0.025, M.holo), 0, 0, 0.02);
    put(g, plane(0.42, 0.54, M.paper), 0, 0, 0.041);
    const portrait = portraitTexture();
    put(g, plane(0.36, 0.45, std(0xffffff, { map: portrait, roughness: 0.5 })), 0, 0.01, 0.043);
    put(g, plane(0.44, 0.56, phys(0xffffff, { transparent: true, opacity: 0.08, roughness: 0.03 })), 0, 0, 0.047);
    put(g, cyl(0.008, 0.008, 0.03, M.chrome, 10), 0.34, 0.24, 0.015, Math.PI / 2);
    const pivot = new THREE.Group(); pivot.position.set(0.34, 0.24, 0.03); g.add(pivot);
    const strap = phys(0x2E7BFF, { roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0x9FD0FF) });
    put(pivot, tube([[-0.028, 0, 0.004], [-0.024, -0.12, 0.008], [-0.008, -0.24, 0.011], [0, -0.265, 0.012], [0.008, -0.24, 0.011], [0.024, -0.12, 0.008], [0.028, 0, 0.004]], 0.004, strap, 80));
    put(pivot, rbox(0.022, 0.03, 0.008, 0.003, M.chrome), 0, -0.275, 0.012);
    const card = new THREE.Group(); card.position.set(0, -0.37, 0.013); pivot.add(card);
    put(card, rbox(0.118, 0.165, 0.006, 0.006, glass(0xE4FFFB, { thickness: 0.01 })), 0, 0, 0);
    const badge = std(0xffffff, { map: badgeTexture("Wolf Harrold"), roughness: 0.4 });
    put(card, plane(0.105, 0.148, badge), 0, 0, 0.0035);
    dynamic.badge = badge;
    ANIM.push(function (t) { pivot.rotation.z = Math.sin(t * 0.9) * 0.035; });
    place("frame", g, -1.95, 1.9, -Z, 0, { at: [0.06, -0.05, 0.03], size: [0.8, 0.8], elev: 0.04 });
  }

  // ======================= FILING CABINET (blog) =======================
  {
    const g = new THREE.Group(), W = 0.5, H = 1.32, D = 0.62;
    put(g, rbox(W, H, D, 0.03, M.teal), 0, H / 2, 0);
    put(g, rbox(W - 0.03, 0.03, D - 0.03, 0.01, M.inkGloss), 0, 0.015, 0);
    const labels = ["BLOG", "DOCS", "2026"];
    [1.1, 0.68, 0.26].forEach(function (y, i) {
      const open = i === 0 ? 0.2 : 0;
      const z = D / 2 + 0.012 + open;
      put(g, rbox(0.45, 0.38, 0.03, 0.02, M.tealLight), 0, y, z);
      put(g, rbox(0.17, 0.028, 0.036, 0.012, M.chrome), 0, y - 0.08, z + 0.03);
      put(g, rbox(0.16, 0.07, 0.008, 0.004, M.chrome), 0, y + 0.08, z + 0.016);
      put(g, plane(0.14, 0.052, std(0xffffff, { map: labelTexture(labels[i]), roughness: 0.7 })), 0, y + 0.08, z + 0.021);
      if (open) {
        put(g, box(0.012, 0.3, 0.26, M.tealLight), -0.205, y - 0.01, D / 2 - 0.05 + open / 2);
        put(g, box(0.012, 0.3, 0.26, M.tealLight), 0.205, y - 0.01, D / 2 - 0.05 + open / 2);
        put(g, box(0.4, 0.012, 0.26, M.tealLight), 0, y - 0.16, D / 2 - 0.05 + open / 2);
        for (let k = 0; k < 7; k++) {
          const fm = k === 2 ? M.pink : k === 5 ? M.mint : M.manila;
          const f = put(g, box(0.38, 0.27, 0.005, fm), 0, y + 0.02 + (k % 2) * 0.01, D / 2 - 0.14 + k * 0.035, -0.04 + R() * 0.08);
          void f;
          put(g, box(0.08, 0.035, 0.005, fm), -0.12 + (k % 3) * 0.12, y + 0.17 + (k % 2) * 0.01, D / 2 - 0.14 + k * 0.035);
        }
      }
    });
    place("cabinet", g, -X + D / 2 + 0.005, 0, -1.15, Math.PI / 2, { at: [0, 0.9, 0.3], size: [1.0, 1.75], elev: 0.42 });
  }

  // lava lamp on the cabinet (decor)
  {
    const g = new THREE.Group(); g.position.set(-X + 0.32, 1.32, -1.1); scene.add(g);
    put(g, lathe([[0, 0], [0.075, 0], [0.078, 0.01], [0.055, 0.13], [0.04, 0.145], [0, 0.145]], M.violet), 0, 0, 0);
    const liquid = new THREE.MeshPhysicalMaterial({ color: 0xFF4FC1, emissive: 0xFF2FA8, emissiveIntensity: 0.9, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 });
    put(g, lathe([[0, 0.145], [0.04, 0.145], [0.062, 0.3], [0.036, 0.47], [0, 0.47]], liquid), 0, 0, 0);
    put(g, lathe([[0, 0.47], [0.036, 0.47], [0.024, 0.53], [0, 0.535]], M.violet), 0, 0, 0);
    const blobMat = glow(0xFFB02E, 3.2);
    const blobs = [];
    for (let i = 0; i < 4; i++) { const b = sphere(0.016 + i * 0.004, blobMat, 16, 12); b.castShadow = false; g.add(b); blobs.push([b, R() * 6, 0.12 + R() * 0.12]); }
    ANIM.push(function (t) {
      blobs.forEach(function (bb) {
        const s = (Math.sin(t * bb[2] + bb[1]) + 1) / 2, y = 0.17 + s * 0.26;
        const rmax = y < 0.3 ? 0.03 + (y - 0.145) * 0.15 : 0.055 - (y - 0.3) * 0.12;
        bb[0].position.set(Math.sin(t * 0.3 + bb[1]) * rmax * 0.6, y, Math.cos(t * 0.27 + bb[1]) * rmax * 0.6);
        bb[0].scale.set(1, 1 + Math.sin(t * 0.8 + bb[1]) * 0.25, 1);
      });
    });
    L.lava = new THREE.PointLight(0xFF4FC1, 1.1, 1.8, 1.6); L.lava.position.set(-X + 0.5, 1.7, -1.1); scene.add(L.lava);
  }

  // ======================= CORKBOARD (announcements) =======================
  {
    const g = new THREE.Group();
    put(g, rbox(1.5, 1.0, 0.05, 0.02, M.woodL), 0, 0, 0.025);
    const corkMat = std(0xffffff, { map: corkTexture([]), roughness: 0.9 });
    put(g, plane(1.4, 0.9, corkMat), 0, 0, 0.052);
    dynamic.cork = corkMat;
    [[165, 68, M.gold], [405, 94, M.pink], [625, 60, M.pink], [285, 304, M.pink]].forEach(function (s) {
      const px = (s[0] / 768 - 0.5) * 1.4, py = (0.5 - s[1] / 512) * 0.9;
      put(g, sphere(0.014, s[2], 14, 10), px, py, 0.068);
      put(g, cyl(0.006, 0.01, 0.014, s[2], 10), px, py, 0.058, Math.PI / 2);
    });
    place("corkboard", g, -X + 0.005, 1.62, -0.05, Math.PI / 2, { at: [0, 0, 0], size: [1.6, 1.1], elev: 0.06 });
  }

  // ======================= TV (videos) =======================
  {
    const g = new THREE.Group();
    // stand with VHS tapes and a translucent console
    const st = new THREE.Group(); g.add(st);
    [[-0.66, 0], [0.66, 0]].forEach(function (p) { put(st, cyl(0.02, 0.016, 0.05, M.chrome, 12), p[0], 0.025, 0.18); put(st, cyl(0.02, 0.016, 0.05, M.chrome, 12), p[0], 0.025, -0.18); });
    put(st, rbox(1.4, 0.05, 0.5, 0.015, M.woodM), 0, 0.475, 0);
    put(st, rbox(1.4, 0.05, 0.5, 0.015, M.woodM), 0, 0.075, 0);
    [-0.68, 0, 0.68].forEach(function (x) { put(st, rbox(0.04, 0.38, 0.5, 0.012, M.woodM), x, 0.275, 0); });
    put(st, box(1.36, 0.38, 0.015, M.woodD), 0, 0.275, -0.24);
    const vhsCols = [0x1A0F3D, 0xFF4FC1, 0x1A0F3D, 0x3FA9FF, 0x1A0F3D, 0xFFD23F, 0x1A0F3D, 0x2FF0D2, 0x1A0F3D];
    vhsCols.forEach(function (c, i) {
      put(st, rbox(0.028, 0.19, 0.3, 0.004, phys(c, { roughness: 0.4, clearcoat: 0.6 })), -0.62 + i * 0.034, 0.195, 0.02);
      put(st, plane(0.022, 0.15, M.paper), -0.62 + i * 0.034, 0.195, 0.171);
    });
    const con = new THREE.Group(); con.position.set(0.34, 0.1, 0.04); st.add(con);
    put(con, rbox(0.4, 0.075, 0.28, 0.03, glass(0xB23CFF, { thickness: 0.1 })), 0, 0.0375, 0);
    put(con, box(0.28, 0.01, 0.18, glow(0x2FF0D2, 1.5)), 0, 0.03, 0);
    put(con, sphere(0.01, glow(0x6BE34A, 4), 10, 8), 0.16, 0.05, 0.14);
    // CRT
    const tv = new THREE.Group(); tv.position.set(0, 0.5, 0); g.add(tv);
    put(tv, rbox(0.86, 0.66, 0.46, 0.09, M.lilac), 0, 0.33, 0.02);
    put(tv, rbox(0.62, 0.5, 0.32, 0.13, glass(0x3FA9FF, { thickness: 0.3, attenuationDistance: 0.5 })), 0, 0.33, -0.3);
    put(tv, cyl(0.1, 0.22, 0.26, M.inkGloss, 24), 0, 0.33, -0.25, -Math.PI / 2);
    put(tv, rbox(0.7, 0.52, 0.03, 0.06, M.screenOff), 0, 0.37, 0.24);
    const [tc, tg] = tvCanvas(); drawTV(tg, 0); const ttex = toTex(tc);
    put(tv, new THREE.Mesh(bulgePlane(0.62, 0.46, 0.025), screenMat(ttex, 1.15)), 0, 0.37, 0.252);
    for (let i = 0; i < 8; i++) put(tv, rbox(0.006, 0.05, 0.006, 0.002, M.ink), -0.36 + i * 0.016, 0.07, 0.25);
    put(tv, cyl(0.016, 0.016, 0.012, M.chrome, 16), 0.3, 0.07, 0.252, Math.PI / 2);
    put(tv, cyl(0.016, 0.016, 0.012, M.chrome, 16), 0.24, 0.07, 0.252, Math.PI / 2);
    put(tv, sphere(0.007, glow(0xFF3B5C, 4), 10, 8), 0.36, 0.07, 0.25);
    put(tv, sphere(0.04, M.chrome), 0, 0.68, -0.08);
    [-0.5, 0.42].forEach(function (a, i) {
      const rod = put(tv, cyl(0.004, 0.004, 0.5, M.chrome, 6), Math.sin(a) * 0.25 * -1, 0.68 + Math.cos(a) * 0.25, -0.08, 0, 0, a);
      void rod;
      put(tv, sphere(0.011, M.chrome, 10, 8), -Math.sin(a) * 0.5, 0.68 + Math.cos(a) * 0.5, -0.08);
      void i;
    });
    place("tv", g, 2.0, 0, -Z + 0.27, 0, { at: [0, 0.86, 0.25], size: [1.15, 1.0], elev: 0.12 });
    L.tv = new THREE.PointLight(0x7FCBFF, 1.3, 2.4, 1.6); L.tv.position.set(2.0, 0.9, -2.4); scene.add(L.tv);
    ANIM.push(every(12, function (t) { drawTV(tg, t); ttex.needsUpdate = true; L.tv.intensity = 1.1 + Math.random() * 0.3; }));
  }

  // ======================= STEREO (music) =======================
  {
    const g = new THREE.Group();
    put(g, rbox(0.62, 0.5, 0.42, 0.025, M.inkGloss), 0, 0.25, 0);
    put(g, box(0.54, 0.36, 0.01, M.ink), 0, 0.25, 0.206);
    for (let i = 0; i < 12; i++) put(g, box(0.012, 0.13, 0.12, phys([0xFF4FC1, 0x2FF0D2, 0xFFD23F, 0x3FA9FF, 0xB23CFF, 0xFFFFFF][i % 6], { roughness: 0.2, clearcoat: 1 })), -0.23 + i * 0.022, 0.335, 0.14);
    for (let i = 0; i < 10; i++) put(g, box(0.012, 0.13, 0.12, phys([0xFFFFFF, 0x1A0F3D, 0xFF8A2B][i % 3], { roughness: 0.2, clearcoat: 1 })), -0.2 + i * 0.026, 0.135, 0.14);
    let y = 0.5;
    // amp with LCD
    put(g, rbox(0.52, 0.11, 0.36, 0.015, M.brushed), 0, y + 0.055, -0.01);
    const [lc, lg] = lcdCanvas(); drawLCD(lg, 0); const ltex = toTex(lc);
    put(g, plane(0.2, 0.05, screenMat(ltex, 1.6)), -0.09, y + 0.06, 0.171);
    put(g, cyl(0.038, 0.04, 0.03, M.chrome, 32), 0.16, y + 0.055, 0.18, Math.PI / 2);
    put(g, sphere(0.006, glow(0x3FA9FF, 4), 8, 6), 0.16, y + 0.09, 0.172);
    for (let i = 0; i < 4; i++) put(g, rbox(0.02, 0.012, 0.012, 0.004, M.ink), -0.17 + i * 0.03, y + 0.022, 0.172);
    y += 0.11;
    // cassette deck
    put(g, rbox(0.52, 0.1, 0.36, 0.015, M.brushed), 0, y + 0.05, -0.01);
    [-0.12, 0.12].forEach(function (x) {
      put(g, plane(0.17, 0.065, phys(0x101030, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 })), x, y + 0.055, 0.171);
      put(g, box(0.15, 0.05, 0.005, phys(0xFFE3A3, { roughness: 0.6 })), x, y + 0.055, 0.166);
      put(g, cyl(0.011, 0.011, 0.004, M.ink, 12), x - 0.035, y + 0.055, 0.169, Math.PI / 2);
      put(g, cyl(0.011, 0.011, 0.004, M.ink, 12), x + 0.035, y + 0.055, 0.169, Math.PI / 2);
    });
    y += 0.1;
    put(g, rbox(0.52, 0.075, 0.36, 0.015, M.brushed), 0, y + 0.0375, -0.01);
    put(g, box(0.3, 0.006, 0.004, M.ink), -0.06, y + 0.045, 0.171);
    put(g, box(0.46, 0.006, 0.004, glow(0x3FA9FF, 3)), 0, y + 0.012, 0.171);
    // speakers
    const cones = [];
    [-0.56, 0.56].forEach(function (sx) {
      const s = new THREE.Group(); s.position.set(sx, 0, 0.02); g.add(s);
      put(s, rbox(0.36, 0.98, 0.34, 0.04, M.speaker), 0, 0.49, 0);
      put(s, rbox(0.3, 0.02, 0.3, 0.01, M.inkGloss), 0, 0.99, 0);
      [[0.3, 0.13], [0.62, 0.075]].forEach(function (w) {
        const cone = new THREE.Group(); cone.position.set(0, w[0], 0.172); s.add(cone);
        put(cone, torus(w[1] * 0.92, w[1] * 0.11, M.rubber, 10, 40), 0, 0, 0);
        put(cone, lathe([[w[1] * 0.85, 0.0], [w[1] * 0.5, -0.03], [w[1] * 0.18, -0.05], [0.0, -0.05]], std(0x3A3360, { roughness: 0.8, side: THREE.DoubleSide }), 32), 0, 0, 0, Math.PI / 2);
        put(cone, sphere(w[1] * 0.25, M.chrome, 20, 12), 0, 0, -0.035).scale.set(1, 1, 0.5);
        put(cone, torus(w[1] * 1.08, 0.004, glow(0x3FA9FF, 3.4), 6, 48), 0, 0, 0.004);
        cones.push(cone);
      });
      put(s, sphere(0.03, M.chrome, 20, 12), 0, 0.84, 0.17).scale.set(1, 1, 0.5);
      put(s, cyl(0.03, 0.03, 0.02, M.ink, 20), 0, 0.12, 0.17, Math.PI / 2);
    });
    place("stereo", g, X - 0.23, 0, -2.2, -Math.PI / 2, { at: [0, 0.6, 0.2], size: [1.6, 1.1], elev: 0.1 });
    ANIM.push(every(15, function (t) { drawLCD(lg, t); ltex.needsUpdate = true; }));
    ANIM.push(function (t) {
      const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.6)), 8);
      cones.forEach(function (c, i) { c.position.z = 0.172 + beat * (i % 2 ? 0.004 : 0.008); });
    });
  }

  // ======================= WORKBENCH (projects) =======================
  {
    const g = new THREE.Group();
    put(g, rbox(2.0, 0.07, 0.7, 0.015, M.woodL), 0, 0.9, 0);
    [[-0.93, -0.3], [0.93, -0.3], [-0.93, 0.3], [0.93, 0.3]].forEach(function (p) { put(g, rbox(0.07, 0.86, 0.07, 0.01, M.woodD), p[0], 0.43, p[1]); });
    put(g, rbox(1.9, 0.035, 0.6, 0.01, M.woodM), 0, 0.22, 0);
    [M.pink, M.mint, M.yellow, M.blue].forEach(function (m, i) {
      put(g, rbox(0.36, 0.2, 0.42, 0.03, m), -0.7 + i * 0.46, 0.34, 0.02);
      put(g, box(0.16, 0.05, 0.004, M.paper), -0.7 + i * 0.46, 0.38, 0.232);
    });
    const peg = pegTexture();
    put(g, rbox(1.9, 0.95, 0.02, 0.008, std(0xffffff, { map: peg.map, bumpMap: peg.bump, bumpScale: 2, roughness: 0.75 })), 0, 1.48, -0.335);
    const pz = -0.31;
    // tools
    put(g, cyl(0.012, 0.014, 0.3, M.woodM, 12), -0.78, 1.42, pz);
    put(g, rbox(0.12, 0.04, 0.04, 0.008, M.chrome), -0.78, 1.58, pz);
    put(g, rbox(0.026, 0.24, 0.008, 0.004, M.chrome), -0.6, 1.45, pz, 0, 0, 0.12);
    put(g, torus(0.024, 0.008, M.chrome, 8, 24), -0.585, 1.58, pz);
    [M.pink, M.mint, M.yellow].forEach(function (m, i) {
      put(g, cyl(0.015, 0.013, 0.1, m, 14), -0.42 + i * 0.05, 1.62, pz + 0.01);
      put(g, cyl(0.004, 0.004, 0.13, M.chrome, 6), -0.42 + i * 0.05, 1.5, pz + 0.01);
    });
    put(g, rbox(0.02, 0.2, 0.012, 0.006, M.pink), -0.17, 1.47, pz, 0, 0, 0.2);
    put(g, rbox(0.02, 0.2, 0.012, 0.006, M.pink), -0.13, 1.47, pz, 0, 0, -0.2);
    put(g, cyl(0.04, 0.04, 0.035, M.yellow, 24), 0.08, 1.3, pz + 0.01, Math.PI / 2);
    put(g, cyl(0.006, 0.006, 0.5, M.chrome, 8), 0.5, 1.78, pz + 0.04, 0, 0, Math.PI / 2);
    [M.pink, M.mint, M.violet].forEach(function (m, i) {
      const x = 0.34 + i * 0.13;
      put(g, cyl(0.065, 0.065, 0.05, m, 28), x, 1.78, pz + 0.04, 0, 0, Math.PI / 2);
      put(g, cyl(0.085, 0.085, 0.006, M.inkGloss, 28), x - 0.028, 1.78, pz + 0.04, 0, 0, Math.PI / 2);
      put(g, cyl(0.085, 0.085, 0.006, M.inkGloss, 28), x + 0.028, 1.78, pz + 0.04, 0, 0, Math.PI / 2);
    });
    put(g, rbox(0.22, 0.3, 0.01, 0.006, M.woodD), 0.72, 1.3, pz + 0.01);
    put(g, plane(0.19, 0.25, M.paper), 0.72, 1.29, pz + 0.017);
    // 3D printer with AMS on top
    const pr = new THREE.Group(); pr.position.set(-0.58, 0.935, -0.06); g.add(pr);
    put(pr, rbox(0.4, 0.42, 0.4, 0.03, M.inkGloss), 0, 0.21, 0);
    put(pr, rbox(0.34, 0.34, 0.01, 0.02, glass(0xFF8A2B, { thickness: 0.02, attenuationDistance: 0.2 })), 0, 0.22, 0.2);
    put(pr, box(0.3, 0.008, 0.3, M.chrome), 0, 0.08, 0.02);
    put(pr, cyl(0.03, 0.045, 0.09, glow(0xB23CFF, 1.4), 20), 0.03, 0.13, 0.04);
    const nozzle = put(pr, rbox(0.06, 0.05, 0.06, 0.01, M.white), 0, 0.3, 0.03);
    put(pr, box(0.32, 0.006, 0.006, glow(0xFFF4E0, 1.1)), 0, 0.395, 0.17);
    put(pr, rbox(0.42, 0.13, 0.32, 0.03, M.white), 0, 0.485, -0.02);
    put(pr, rbox(0.38, 0.02, 0.28, 0.01, glass(0x1A0F3D, { thickness: 0.02 })), 0, 0.555, -0.02);
    [M.pink, M.mint, M.yellow, M.violet].forEach(function (m, i) { put(pr, cyl(0.05, 0.05, 0.05, m, 20), -0.135 + i * 0.09, 0.5, -0.02, 0, 0, Math.PI / 2); });
    ANIM.push(function (t) { nozzle.position.x = Math.sin(t * 1.7) * 0.07; nozzle.position.z = 0.03 + Math.cos(t * 1.3) * 0.05; });
    // arduino, breadboard, wires
    const ar = new THREE.Group(); ar.position.set(0.06, 0.935, 0.12); ar.rotation.y = 0.2; g.add(ar);
    put(ar, box(0.11, 0.01, 0.075, std(0xffffff, { map: pcbTexture(), roughness: 0.5 })), 0, 0.006, 0);
    put(ar, box(0.06, 0.008, 0.006, M.ink), 0.01, 0.015, -0.032);
    put(ar, box(0.04, 0.008, 0.006, M.ink), -0.01, 0.015, 0.032);
    put(ar, box(0.018, 0.012, 0.014, M.chrome), -0.05, 0.016, -0.02);
    put(ar, box(0.016, 0.01, 0.008, M.ink), 0.02, 0.014, 0.0);
    const led = sphere(0.004, glow(0xFF3B5C, 5), 8, 6); put(ar, led, 0.045, 0.016, 0.025);
    ANIM.push(function (t) { led.visible = Math.sin(t * 6) > 0; });
    put(g, rbox(0.17, 0.012, 0.06, 0.003, M.white), 0.28, 0.941, 0.14, 0, -0.1);
    [[0xFF4FC1, 0.2], [0xFFD23F, 0.4], [0x2FF0D2, 0.6]].forEach(function (w, i) {
      const a = V(0.09 + i * 0.006, 0.96, 0.1 + i * 0.01), b = V(0.24 + i * 0.03, 0.95, 0.14 + i * 0.004);
      put(g, tube([[a.x, a.y, a.z], [(a.x + b.x) / 2, 0.99 + w[1] * 0.04, (a.z + b.z) / 2], [b.x, b.y, b.z]], 0.0022, phys(w[0], { roughness: 0.4 }), 24));
    });
    // soldering station
    put(g, rbox(0.13, 0.07, 0.1, 0.012, M.blue), 0.52, 0.97, -0.1);
    put(g, plane(0.06, 0.025, screenMat(toTex(canvas(8, 8)[0]), 0)), 0.52, 0.98, -0.049);
    put(g, sphere(0.006, glow(0xFF3B5C, 4), 8, 6), 0.56, 0.98, -0.049);
    put(g, tube([[0.6, 0.94, -0.12], [0.66, 0.96, -0.12], [0.7, 1.02, -0.12], [0.72, 1.08, -0.12]], 0.014, M.chrome, 40).translateX(0));
    put(g, cyl(0.012, 0.008, 0.16, M.pink, 12), 0.7, 1.03, -0.08, 0.6, 0, -0.4);
    // magnifier lamp
    put(g, rbox(0.06, 0.04, 0.06, 0.01, M.white), 0.86, 0.955, -0.28);
    put(g, tube([[0.86, 0.97, -0.28], [0.86, 1.32, -0.26], [0.78, 1.42, -0.1], [0.7, 1.36, 0.02]], 0.01, M.white, 40));
    put(g, torus(0.07, 0.016, M.white, 10, 32), 0.68, 1.33, 0.05, -1.1);
    put(g, torus(0.058, 0.006, glow(0xFFFFFF, 3), 6, 32), 0.68, 1.325, 0.05, -1.1);
    put(g, new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), phys(0xffffff, { transparent: true, opacity: 0.15, roughness: 0.02 })), 0.68, 1.33, 0.05, -1.1 - Math.PI / 2);
    // mug
    put(g, cyl(0.04, 0.036, 0.09, M.white, 24), 0.38, 0.98, 0.18);
    put(g, torus(0.025, 0.007, M.white, 8, 16), 0.42, 0.98, 0.18, 0, 0, Math.PI / 2);
    put(g, cyl(0.035, 0.035, 0.002, std(0x5A3010, { roughness: 0.2 }), 20), 0.38, 1.02, 0.18);
    place("workbench", g, X - 0.36, 0, -0.35, -Math.PI / 2, { at: [0, 1.2, 0.05], size: [2.25, 1.35], elev: 0.12 });
    L.bench = new THREE.PointLight(0xFFF4E0, 1.6, 2.0, 1.6); L.bench.position.set(X - 0.45, 1.3, -1.05); scene.add(L.bench);
  }

  // ======================= ROBOT (back burner) =======================
  {
    const g = new THREE.Group(), body = new THREE.Group(); body.rotation.set(-0.18, 0, 0.06); g.add(body);
    [-0.19, 0.19].forEach(function (x) {
      put(g, rbox(0.12, 0.13, 0.44, 0.05, M.rubber), x, 0.065, 0);
      [-0.13, 0, 0.13].forEach(function (z) { put(g, cyl(0.04, 0.04, 0.012, M.chrome, 16), x + Math.sign(x) * 0.065, 0.065, z, 0, 0, Math.PI / 2); });
    });
    put(body, rbox(0.5, 0.44, 0.36, 0.07, M.steel), 0, 0.36, 0);
    put(body, rbox(0.3, 0.17, 0.014, 0.02, M.screenOff), 0, 0.39, 0.181);
    const lines = glow(0x2FF0D2, 1.2);
    [0.43, 0.4, 0.37].forEach(function (y, i) { put(body, box(0.18 - i * 0.04, 0.008, 0.002, lines), -0.03 + i * 0.02, y, 0.189); });
    const warn = sphere(0.014, glow(0xFFB02E, 4), 12, 8); put(body, warn, 0.17, 0.53, 0.17);
    put(body, rbox(0.2, 0.03, 0.03, 0.01, M.steelDark), 0, 0.24, 0.17);
    put(body, cyl(0.05, 0.06, 0.07, M.steelDark, 20), 0, 0.61, 0);
    const head = new THREE.Group(); head.position.set(0, 0.73, 0.02); head.rotation.set(0.38, 0.3, 0.3); body.add(head);
    put(head, rbox(0.42, 0.3, 0.32, 0.08, M.steel), 0, 0, 0);
    put(head, rbox(0.34, 0.14, 0.02, 0.05, M.screenOff), 0, 0.01, 0.16);
    const eyeMat = glow(0x2FF0D2, 4); const eye = sphere(0.034, eyeMat, 18, 12); put(head, eye, -0.08, 0.01, 0.168); eye.scale.z = 0.5;
    const xMat = std(0x55657A, { roughness: 0.5 });
    put(head, box(0.05, 0.01, 0.004, xMat), 0.08, 0.01, 0.172, 0, 0, 0.78);
    put(head, box(0.05, 0.01, 0.004, xMat), 0.08, 0.01, 0.172, 0, 0, -0.78);
    [-0.22, 0.22].forEach(function (x) { put(head, cyl(0.04, 0.04, 0.03, M.chrome, 18), x, 0, 0, 0, 0, Math.PI / 2); });
    put(head, tube([[0, 0.15, 0], [0, 0.26, 0.0], [0.05, 0.32, 0.02], [0.12, 0.3, 0.03]], 0.006, M.steelDark, 30));
    put(head, sphere(0.024, M.pink, 14, 10), 0.13, 0.295, 0.03);
    const [nc, ng] = canvas(128, 128);
    ng.fillStyle = "#FFE45C"; ng.fillRect(0, 0, 128, 128); ng.fillStyle = PAL.ink; ng.font = '30px "Lilita One", sans-serif'; ng.textAlign = "center";
    ng.fillText("back", 64, 54); ng.fillText("soon?", 64, 90);
    put(head, plane(0.09, 0.09, std(0xffffff, { map: toTex(nc), roughness: 0.8, side: THREE.DoubleSide })), -0.12, 0.1, 0.162, 0, 0, 0.2);
    L.robot = new THREE.PointLight(0x2FF0D2, 0.6, 1.2, 1.6); L.robot.position.set(0, 0.85, 0.3); g.add(L.robot);
    ANIM.push(function (t) {
      const p = 0.55 + 0.45 * Math.sin(t * 2.4);
      eyeMat.emissiveIntensity = 1 + p * 3.5; L.robot.intensity = 0.2 + p * 0.6;
      warn.visible = Math.sin(t * 3.1) > 0.2;
    });
    // arms: one flopped on the floor, one in the lap
    put(body, sphere(0.05, M.steelDark, 16, 12), -0.28, 0.5, 0);
    put(body, cyl(0.03, 0.03, 0.22, M.steel, 14), -0.32, 0.38, 0.03, 0.2, 0, -0.25);
    put(body, sphere(0.035, M.steelDark, 12, 10), -0.35, 0.26, 0.04);
    put(body, cyl(0.028, 0.028, 0.2, M.steel, 14), -0.37, 0.15, 0.06, 0.1, 0, -0.1);
    put(body, rbox(0.07, 0.05, 0.06, 0.015, M.steelDark), -0.38, 0.04, 0.07);
    put(body, sphere(0.05, M.steelDark, 16, 12), 0.28, 0.5, 0);
    put(body, cyl(0.03, 0.03, 0.22, M.steel, 14), 0.3, 0.38, 0.1, 0.9, 0, 0.2);
    put(body, rbox(0.07, 0.04, 0.06, 0.015, M.steelDark), 0.24, 0.32, 0.22);
    // loose bolts
    for (let i = 0; i < 5; i++) put(g, cyl(0.008, 0.008, 0.02, M.chrome, 8), -0.2 + R() * 0.5, 0.004, 0.32 + R() * 0.2, Math.PI / 2, 0, R() * 3);
    place("robot", g, X - 0.62, 0, 1.25, -1.1, { at: [0, 0.5, 0], size: [1.35, 1.35], elev: 0.3 });
    // power cable to the wall socket
    const a = g.localToWorld(V(0, 0.25, -0.2)), w = V(X - 0.02, 0.3, 1.95);
    scene.add(tube([[a.x, a.y, a.z], [a.x + 0.05, 0.02, a.z - 0.15], [(a.x + w.x) / 2, 0.012, (a.z + w.z) / 2 + 0.1], [w.x - 0.12, 0.02, w.z], [w.x - 0.01, w.y, w.z]], 0.008, M.ink, 60));
  }

  // ======================= BOOKSHELF (links) =======================
  {
    const g = new THREE.Group(), W = 1.15, H = 2.1, D = 0.38;
    [-1, 1].forEach(function (s) { put(g, rbox(0.04, H, D, 0.012, M.woodM), s * (W / 2 - 0.02), H / 2, 0); });
    put(g, rbox(W, 0.04, D, 0.012, M.woodM), 0, H - 0.02, 0);
    put(g, rbox(W, 0.08, D, 0.012, M.woodD), 0, 0.04, 0);
    put(g, box(W - 0.06, H - 0.06, 0.015, phys(0x2A1888, { roughness: 0.5 })), 0, H / 2, -D / 2 + 0.01);
    const levels = [0.08, 0.465, 0.865, 1.265, 1.665];
    levels.slice(1).forEach(function (y) { put(g, rbox(W - 0.06, 0.03, D - 0.03, 0.008, M.woodL), 0, y - 0.015, 0); });
    const cols = [0xFF4FC1, 0x2FF0D2, 0xFFD23F, 0x3FA9FF, 0xB23CFF, 0xFF8A2B, 0x6BE34A, 0xF4F2FF, 0x1A0F3D, 0x5034E0];
    const list = [];
    levels.forEach(function (y0, li) {
      let x = -W / 2 + 0.06; const end = W / 2 - 0.06, gapAt = li === 2 ? 0.15 : li === 3 ? -0.25 : 99;
      while (x < end - 0.03) {
        if (Math.abs(x - gapAt) < 0.13) { x += 0.27; continue; }
        const t = 0.024 + R() * 0.03, h = 0.2 + R() * 0.13, dd = 0.2 + R() * 0.08;
        const lean = x + t > end - 0.05 && R() < 0.7 ? 0.22 : 0;
        list.push([x + t / 2 + lean * h * 0.5, y0 + h / 2, -D / 2 + 0.03 + dd / 2, t, h, dd, lean, cols[Math.floor(R() * cols.length)]]);
        x += t + 0.002 + (lean ? 0.2 : 0);
      }
    });
    const books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), phys(0xffffff, { roughness: 0.45, clearcoat: 0.4 }), list.length);
    const d = new THREE.Object3D(), col = new THREE.Color();
    list.forEach(function (b, i) {
      d.position.set(b[0], b[1], b[2]); d.rotation.set(0, 0, -b[6]); d.scale.set(b[3], b[4], b[5]); d.updateMatrix();
      books.setMatrixAt(i, d.matrix); books.setColorAt(i, col.setHex(b[7]));
    });
    books.castShadow = true; books.receiveShadow = true; g.add(books);
    // trophy, globe, cactus, a framed snap, a plant on top
    const tro = new THREE.Group(); tro.position.set(0.15, 0.865, 0.02); g.add(tro);
    put(tro, rbox(0.08, 0.03, 0.08, 0.01, M.ink), 0, 0.015, 0);
    put(tro, lathe([[0, 0.03], [0.012, 0.03], [0.01, 0.08], [0.05, 0.12], [0.055, 0.17], [0, 0.15]], M.gold), 0, 0, 0);
    const glb = new THREE.Group(); glb.position.set(-0.25, 1.265, 0.02); g.add(glb);
    put(glb, cyl(0.04, 0.05, 0.02, M.chrome), 0, 0.01, 0);
    put(glb, sphere(0.08, phys(0x3FA9FF, { roughness: 0.3, clearcoat: 1 })), 0, 0.12, 0);
    put(glb, torus(0.088, 0.004, M.chrome, 6, 32, Math.PI), 0, 0.12, 0, 0, 0, 0.4);
    put(g, cyl(0.045, 0.035, 0.07, M.white, 20), 0.42, 1.7, 0.03);
    put(g, cyl(0.025, 0.028, 0.08, M.green, 12), 0.42, 1.775, 0.03);
    put(g, sphere(0.025, M.green, 12, 8), 0.42, 1.815, 0.03);
    put(g, rbox(0.14, 0.18, 0.02, 0.008, M.holo), 0.36, 0.555, -0.02, -0.15);
    const top = new THREE.Group(); top.position.set(-0.3, H, 0); g.add(top);
    put(top, cyl(0.09, 0.07, 0.14, M.yellow, 24), 0, 0.07, 0);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28, lf = put(top, sphere(1, M.leaf, 12, 8), Math.cos(a) * 0.07, 0.17, Math.sin(a) * 0.07, 0, -a, 0.9);
      lf.scale.set(0.12, 0.03, 0.05);
    }
    place("bookshelf", g, -X + D / 2 + 0.005, 0, -2.42, Math.PI / 2, { at: [0, 1.05, 0.1], size: [1.3, 2.15], elev: 0.2, from: [-1.15, 1.75, -0.75] });
  }

  function update(data) {
    if (!data) return;
    dynamic.desktop.tools = data.tools || [];
    const notes = (data.announcements || []).map(function (n) {
      const d = document.createElement("div"); d.innerHTML = n.html || "";
      return { title: n.title, text: (d.textContent || "").trim() };
    });
    const old = dynamic.cork.map; dynamic.cork.map = corkTexture(notes); dynamic.cork.needsUpdate = true; if (old) old.dispose();
    const name = data.profile && data.profile.name;
    if (name) { const ob = dynamic.badge.map; dynamic.badge.map = badgeTexture(name); dynamic.badge.needsUpdate = true; if (ob) ob.dispose(); }
  }

  return { objs, update };
}
