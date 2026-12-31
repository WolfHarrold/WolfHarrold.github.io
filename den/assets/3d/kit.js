// Wolf Harrold's Room - shared materials and mesh helpers.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const GLASS = []; // translucent materials, so quality changes can swap transmission for plain opacity
export const ANIM = [];  // per-frame callbacks: fn(t, dt)

export function std(color, o = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0 }, o));
}
export function phys(color, o = {}) {
  return new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.35, metalness: 0 }, o));
}
export function glow(color, intensity = 2, o = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 0.4 }, o));
}
// Y2K translucent plastic. Uses real transmission on High.
export function glass(color, o = {}) {
  const m = new THREE.MeshPhysicalMaterial(Object.assign({
    color, roughness: 0.12, metalness: 0, transmission: 1, thickness: 0.25, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color(color), attenuationDistance: 0.6,
    transparent: false, opacity: 0.62, envMapIntensity: 1.2
  }, o));
  m.userData.glass = { transmission: m.transmission, opacity: o.opacity || 0.62 };
  GLASS.push(m);
  return m;
}
export function setGlassMode(full) {
  GLASS.forEach(function (m) {
    m.transmission = full ? m.userData.glass.transmission : 0;
    m.transparent = !full;
    m.opacity = full ? 1 : m.userData.glass.opacity;
    m.depthWrite = full;
    m.needsUpdate = true;
  });
}

const GEO = new Map();
function cached(key, make) { let g = GEO.get(key); if (!g) { g = make(); GEO.set(key, g); } return g; }

export function shadow(m, cast = true, receive = true) { m.castShadow = cast; m.receiveShadow = receive; return m; }

export function rbox(w, h, d, r, mat, seg = 3) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const g = cached("rb" + [w, h, d, r, seg].map(function (v) { return v.toFixed(4); }).join(","), function () { return new RoundedBoxGeometry(w, h, d, seg, r); });
  return shadow(new THREE.Mesh(g, mat));
}
export function box(w, h, d, mat) {
  const g = cached("b" + [w, h, d].join(","), function () { return new THREE.BoxGeometry(w, h, d); });
  return shadow(new THREE.Mesh(g, mat));
}
export function cyl(rt, rb, h, mat, seg = 28) {
  const g = cached("c" + [rt, rb, h, seg].join(","), function () { return new THREE.CylinderGeometry(rt, rb, h, seg); });
  return shadow(new THREE.Mesh(g, mat));
}
export function sphere(r, mat, ws = 28, hs = 20) {
  const g = cached("s" + [r, ws, hs].join(","), function () { return new THREE.SphereGeometry(r, ws, hs); });
  return shadow(new THREE.Mesh(g, mat));
}
export function plane(w, h, mat) {
  const g = cached("p" + [w, h].join(","), function () { return new THREE.PlaneGeometry(w, h); });
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
export function torus(r, t, mat, rs = 16, ts = 48, arc = Math.PI * 2) {
  const g = cached("t" + [r, t, rs, ts, arc].join(","), function () { return new THREE.TorusGeometry(r, t, rs, ts, arc); });
  return shadow(new THREE.Mesh(g, mat));
}
export function tube(points, r, mat, seg = 64, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), closed, "catmullrom", 0.4);
  return shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, closed), mat));
}
export function polyTube(points, r, mat, closed = true) {
  const path = new THREE.CurvePath();
  const pts = points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2] || 0); });
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) path.add(new THREE.LineCurve3(pts[i], pts[(i + 1) % pts.length]));
  return new THREE.Mesh(new THREE.TubeGeometry(path, pts.length * 12, r, 8, false), mat);
}

export function put(parent, obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  parent.add(obj);
  return obj;
}

// Shared palette materials. Built once.
export const M = {};
export function buildMaterials() {
  Object.assign(M, {
    ink: std(0x1A0F3D, { roughness: 0.6 }),
    inkGloss: phys(0x1A0F3D, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }),
    white: phys(0xF4F2FF, { roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
    lilac: phys(0xB9B4DE, { roughness: 0.3, clearcoat: 0.6 }),
    woodL: phys(0xF2AE5C, { roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.2 }),
    woodM: phys(0xD98A3F, { roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.25 }),
    woodD: phys(0x8E4A22, { roughness: 0.5, clearcoat: 0.3 }),
    chrome: std(0xFFFFFF, { metalness: 1, roughness: 0.07 }),
    brushed: std(0xD9DDF2, { metalness: 0.85, roughness: 0.32 }),
    steel: std(0xB9CCDD, { metalness: 0.65, roughness: 0.34 }),
    steelDark: std(0x6A8099, { metalness: 0.6, roughness: 0.4 }),
    gold: std(0xFFC94A, { metalness: 1, roughness: 0.22 }),
    teal: phys(0x19B7B3, { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }),
    tealLight: phys(0x2AD6C8, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }),
    pink: phys(0xFF4FC1, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
    violet: phys(0x7A3CFF, { roughness: 0.3, clearcoat: 1 }),
    purple: phys(0x5034E0, { roughness: 0.35, clearcoat: 0.6 }),
    yellow: phys(0xFFD23F, { roughness: 0.35, clearcoat: 0.8 }),
    mint: phys(0x2FF0D2, { roughness: 0.3, clearcoat: 0.8 }),
    blue: phys(0x3FA9FF, { roughness: 0.3, clearcoat: 0.8 }),
    green: phys(0x6BE34A, { roughness: 0.4, clearcoat: 0.4 }),
    orange: phys(0xFF8A2B, { roughness: 0.35, clearcoat: 0.7 }),
    speaker: phys(0x2E2670, { roughness: 0.45, clearcoat: 0.5 }),
    rubber: std(0x15102E, { roughness: 0.85 }),
    screenOff: phys(0x0B0826, { roughness: 0.08, clearcoat: 1, metalness: 0.2 }),
    manila: std(0xFFE3A3, { roughness: 0.8 }),
    paper: std(0xFFFDF6, { roughness: 0.85 }),
    fabricPink: phys(0xFF6FD0, { roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xFFD0F2), sheenRoughness: 0.4 }),
    fabricYellow: phys(0xFFC83A, { roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xFFF0B0), sheenRoughness: 0.5 }),
    fabricDark: phys(0x2B2268, { roughness: 0.75, sheen: 1, sheenColor: new THREE.Color(0x8E7BFF), sheenRoughness: 0.5 }),
    holo: phys(0xFFFFFF, { roughness: 0.18, metalness: 0.75, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 820], clearcoat: 1 }),
    leaf: phys(0x45C83A, { roughness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide }),
    leafDark: phys(0x2E9C3A, { roughness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide })
  });
  return M;
}
