// Wolf Harrold's Room - renderer, camera, look-around, hover and fly-to.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutlinePass } from "three/addons/postprocessing/OutlinePass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buildMaterials, ANIM, setGlassMode } from "./kit.js";
import { setAniso } from "./textures.js";
import { buildShell, ROOM } from "./shell.js";
import { buildObjects } from "./objects.js";

const TEST = window.ROOM_TEST || {};
const stage = document.getElementById("stage");
const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

function fail(err) {
  console.warn("3D room unavailable:", err);
  document.body.classList.add("no3d", "lit");
  window.dispatchEvent(new Event("room3d:failed"));
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", stencil: false });
  if (!renderer.capabilities.isWebGL2) throw new Error("WebGL 2 needed");
} catch (e) { fail(e); }

if (renderer) start().catch(fail);

async function start() {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "room-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.appendChild(renderer.domElement);
  setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  // wait briefly for the fonts used on canvas textures
  try {
    await Promise.race([
      Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('800 20px "Nunito"')]),
      new Promise(function (r) { setTimeout(r, 2500); })
    ]);
  } catch (e) { /* fonts are nice to have */ }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120838);
  buildMaterials();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.03, 40);
  const { lights: L } = buildShell(scene);
  const { objs, update } = buildObjects(scene, L);
  scene.traverse(function (o) { if (o.isPoints) o.raycast = function () {}; });

  // object bounds for labels
  const bounds = {};
  Object.keys(objs).forEach(function (id) {
    objs[id].updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(objs[id]);
    bounds[id] = { top: new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y + 0.04, (b.min.z + b.max.z) / 2) };
  });

  // ---------- quality ----------
  const PRESETS = {
    high: { dpr: 2, shadows: 2048, post: true, samples: 4, ao: true, glass: true },
    balanced: { dpr: 1.25, shadows: 1024, post: true, samples: 4, ao: false, glass: true },
    low: { dpr: 1, shadows: 0, post: false, samples: 0, ao: false, glass: false }
  };
  const ORDER = ["high", "balanced", "low"];
  let quality = null, userChose = false, composer = null, outline = null, ao = null, bloom = null;
  try { const s = localStorage.getItem("room-quality"); if (PRESETS[s]) { quality = s; userChose = true; } } catch (e) {}
  if (TEST.quality) { quality = TEST.quality; userChose = true; }
  if (!quality) quality = matchMedia("(pointer: coarse)").matches ? "balanced" : "high";

  function size() { return { w: Math.max(1, stage.clientWidth), h: Math.max(1, stage.clientHeight) }; }

  function buildComposer(p) {
    if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); composer = null; }
    outline = ao = bloom = null;
    if (!p.post) return;
    const { w, h } = size(), pr = renderer.getPixelRatio();
    const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: p.samples });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    if (p.ao) {
      ao = new GTAOPass(scene, camera, w, h);
      ao.blendIntensity = 0.75;
      ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1, samples: 12 });
      composer.addPass(ao);
    }
    outline = new OutlinePass(new THREE.Vector2(w, h), scene, camera);
    outline.visibleEdgeColor.set(0xFFD23F); outline.hiddenEdgeColor.set(0x7A4F00);
    outline.edgeStrength = 6; outline.edgeGlow = 0.7; outline.edgeThickness = 1.6; outline.pulsePeriod = 2.2;
    composer.addPass(outline);
    bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(pr); composer.setSize(w, h);
    if (hovered) outline.selectedObjects = [objs[hovered]];
  }

  function applyQuality(name) {
    const p = PRESETS[name]; quality = name;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, p.dpr));
    const wantShadows = p.shadows > 0;
    if (renderer.shadowMap.enabled !== wantShadows) {
      renderer.shadowMap.enabled = wantShadows;
      scene.traverse(function (o) { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; }); });
    }
    [L.sun, L.ceiling].forEach(function (l) {
      if (!wantShadows) return;
      if (l.shadow.mapSize.x !== p.shadows) { l.shadow.mapSize.set(p.shadows, p.shadows); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }
    });
    setGlassMode(p.glass);
    [L.coveLeft, L.coveRight, L.bench, L.lava].forEach(function (l) { if (l) l.visible = name !== "low"; });
    resize();
    buildComposer(p);
    window.dispatchEvent(new CustomEvent("room3d:quality", { detail: name }));
  }

  // ---------- camera rig ----------
  const OVER = { pos: new THREE.Vector3(0.1, 1.6, 2.95), yaw: 0, pitch: -0.06 };
  let yaw = 0, pitch = OVER.pitch, yawVel = 0, pitchVel = 0;
  const par = { x: 0, y: 0, tx: 0, ty: 0 };
  const cam = { pos: OVER.pos.clone(), tgt: new THREE.Vector3() };
  let mode = "over", focused = null, fly = null;
  let dock = 0, dockCur = 0;
  const DEG = Math.PI / 180;
  // one slow look around the room on first visit, so every object is seen once
  let intro = (!reduceMotion && !location.hash && !TEST.noIntro) ? { t: 0 } : null;
  const KEYS = [[0, 0], [1.0, 0], [2.8, 0.8], [3.3, 0.8], [6.1, -0.8], [6.6, -0.8], [8.2, 0]];
  function introYaw(t) {
    for (let i = 1; i < KEYS.length; i++) {
      if (t <= KEYS[i][0]) { const a = KEYS[i - 1], b = KEYS[i], k = (t - a[0]) / (b[0] - a[0]), e = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * e; }
    }
    return null;
  }
  function stopIntro() { intro = null; }

  function lookDir(y, p) { return new THREE.Vector3(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); }
  function overView() {
    const pos = OVER.pos.clone(); pos.x += par.x * 0.07; pos.y += par.y * 0.04;
    if (!reduceMotion) pos.y += Math.sin(clock * 0.6) * 0.006;
    return { pos, tgt: pos.clone().addScaledVector(lookDir(yaw, pitch), 5) };
  }
  function focusView(id) {
    const g = objs[id], f = g.userData.focus, { w, h } = size();
    const at = g.localToWorld(new THREE.Vector3(f.at[0], f.at[1], f.at[2]));
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())); n.y = 0; n.normalize();
    if (f.side) n.applyAxisAngle(new THREE.Vector3(0, 1, 0), f.side);
    const t = Math.tan(camera.fov * DEG / 2), availW = Math.max(240, w - dock), aspect = availW / h;
    const dist = Math.max((f.size[1] / 2) / t, (f.size[0] / 2) / (t * aspect)) * 1.1;
    const dir = n.multiplyScalar(Math.cos(f.elev)).add(new THREE.Vector3(0, Math.sin(f.elev), 0)).normalize();
    const pos = f.from ? new THREE.Vector3(f.from[0], f.from[1], f.from[2]) : at.clone().addScaledVector(dir, dist);
    pos.x = THREE.MathUtils.clamp(pos.x, -ROOM.X + 0.2, ROOM.X - 0.2);
    pos.z = THREE.MathUtils.clamp(pos.z, -ROOM.Z + 0.2, ROOM.Z - 0.15);
    pos.y = THREE.MathUtils.clamp(pos.y, 0.35, ROOM.H - 0.2);
    return { pos, tgt: at };
  }
  const ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function flyTo(view, dur, then) {
    if (fly && fly.resolve) fly.resolve();
    return new Promise(function (resolve) {
      if (reduceMotion || dur <= 0 || TEST.instant) { cam.pos.copy(view.pos); cam.tgt.copy(view.tgt); dockCur = dock; then(); resolve(); return; }
      fly = { p0: cam.pos.clone(), t0: cam.tgt.clone(), p1: view.pos, t1: view.tgt, dock0: dockCur, k: 0, dur, then, resolve, live: view.live };
    });
  }

  function focus(id, opts) {
    opts = opts || {};
    if (id) stopIntro();
    hideLabel(); setHover(null);
    if (!id) {
      if (mode === "over" && !fly) return Promise.resolve();
      focused = null; mode = "fly";
      const v = overView(); v.live = true;
      return flyTo(v, opts.instant ? 0 : 1.05, function () { mode = "over"; });
    }
    if (!objs[id]) return Promise.resolve();
    if (focused === id && mode === "focus") return Promise.resolve();
    focused = id; mode = "fly";
    return flyTo(focusView(id), opts.instant ? 0 : 1.15, function () { mode = "focus"; });
  }

  // ---------- input ----------
  const el = renderer.domElement, ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, hovered = null, pointer = null;
  const label = document.querySelector(".obj-label");
  const NAMES = window.ROOM_OBJECTS || {};

  function pick(x, y) {
    const r = el.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(scene.children, true);
    for (let i = 0; i < hits.length; i++) {
      const o = hits[i].object;
      if (!o.visible || (o.material && o.material.transparent && o.material.opacity < 0.2 && !o.userData.pick)) continue;
      return o.userData.pick || null;
    }
    return null;
  }
  function setHover(id) {
    if (id === hovered) return;
    hovered = id;
    if (outline) outline.selectedObjects = id ? [objs[id]] : [];
    el.style.cursor = id ? "pointer" : (mode === "over" ? "grab" : "default");
    if (!id) hideLabel();
  }
  function hideLabel() { if (label) label.classList.remove("show"); }
  const tmp = new THREE.Vector3();
  function placeLabel() {
    if (!label || !hovered || mode !== "over") return;
    const o = NAMES[hovered]; if (!o) return;
    tmp.copy(bounds[hovered].top).project(camera);
    const r = el.getBoundingClientRect();
    let x = (tmp.x + 1) / 2 * r.width + r.left, y = (1 - tmp.y) / 2 * r.height + r.top;
    x = Math.min(Math.max(x, 110), innerWidth - 110); y = Math.min(Math.max(y, 120), innerHeight - 20);
    label.querySelector("small").textContent = o.name; label.querySelector("b").textContent = o.title;
    label.style.left = x + "px"; label.style.top = y + "px"; label.classList.add("show");
  }

  el.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    stopIntro();
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, id: e.pointerId, type: e.pointerType };
    try { el.setPointerCapture(e.pointerId); } catch (er) {}
    if (mode === "over") el.style.cursor = "grabbing";
  });
  el.addEventListener("pointermove", function (e) {
    const { w, h } = size();
    par.tx = (e.clientX / w - 0.5) * 2; par.ty = -(e.clientY / h - 0.5) * 2;
    if (down && down.id === e.pointerId) {
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down.moved = true; setHover(null); window.dispatchEvent(new Event("room3d:dragged")); }
      if (down.moved && mode === "over") {
        const k = down.type === "touch" ? 0.005 : 0.0034;
        yaw += dx * k; pitch += dy * k * 0.8; yawVel = dx * k; pitchVel = dy * k * 0.8;
      }
      down.lx = e.clientX; down.ly = e.clientY;
      return;
    }
    if (e.pointerType === "mouse") pointer = { x: e.clientX, y: e.clientY };
  });
  function endDown(e) {
    if (!down || down.id !== e.pointerId) return;
    const was = down; down = null;
    el.style.cursor = hovered ? "pointer" : (mode === "over" ? "grab" : "default");
    if (was.moved || e.type === "pointercancel") return;
    const id = pick(e.clientX, e.clientY);
    if (id && api.onPick) api.onPick(id);
    else if (!id && mode !== "over" && api.onEmpty) api.onEmpty();
  }
  el.addEventListener("pointerup", endDown);
  el.addEventListener("pointercancel", endDown);
  el.addEventListener("pointerleave", function () { pointer = null; if (!down) setHover(null); });
  window.addEventListener("keydown", function (e) {
    if (mode !== "over" || e.target.closest && e.target.closest("input, textarea, select, dialog[open]")) return;
    const s = 0.08;
    if (e.key.indexOf("Arrow") === 0) stopIntro();
    if (e.key === "ArrowLeft") yaw += s; else if (e.key === "ArrowRight") yaw -= s;
    else if (e.key === "ArrowUp") pitch += s * 0.6; else if (e.key === "ArrowDown") pitch -= s * 0.6; else return;
    e.preventDefault();
  });

  // ---------- size ----------
  function resize() {
    const { w, h } = size(), a = w / h;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px";
    camera.aspect = a;
    camera.fov = a >= 1 ? 58 : 58 + Math.min(1, (1 - a) / 0.55) * 6;
    camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
    if (focused && mode === "focus") { const v = focusView(focused); cam.pos.copy(v.pos); cam.tgt.copy(v.tgt); }
  }
  window.addEventListener("resize", function () { resize(); });

  // ---------- environment reflections from the room itself ----------
  function bakeEnv() {
    const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    const cc = new THREE.CubeCamera(0.05, 30, cubeRT);
    cc.position.set(0.2, 1.45, -0.2);
    scene.environment = null;
    cc.update(renderer, scene);
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromCubemap(cubeRT.texture);
    scene.environment = env.texture; scene.environmentIntensity = 0.9;
    cubeRT.dispose(); pm.dispose();
  }

  // ---------- loop ----------
  let clock = 0, last = performance.now(), frames = 0, sampleT = 0, sampleN = 0, warm = 0;
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.06, (now - last) / 1000); last = now; clock += dt;
    for (let i = 0; i < ANIM.length; i++) ANIM[i](clock, dt);

    // inertia and limits
    if (!down && mode === "over") { yaw += yawVel; pitch += pitchVel; yawVel *= 0.9; pitchVel *= 0.9; }
    if (intro && mode === "over" && !down) { intro.t += dt; const y = introYaw(intro.t); if (y === null) intro = null; else yaw = y * (camera.aspect < 1 ? 1.3 : 1); }
    yaw = THREE.MathUtils.clamp(yaw, -1.3, 1.3); pitch = THREE.MathUtils.clamp(pitch, -0.55, 0.32);
    par.x += (par.tx - par.x) * Math.min(1, dt * 3); par.y += (par.ty - par.y) * Math.min(1, dt * 3);

    if (fly) {
      fly.k = Math.min(1, fly.k + dt / fly.dur);
      const e = ease(fly.k);
      const p1 = fly.live ? overView().pos : fly.p1, t1 = fly.live ? overView().tgt : fly.t1;
      cam.pos.lerpVectors(fly.p0, p1, e); cam.tgt.lerpVectors(fly.t0, t1, e);
      cam.pos.y += Math.sin(Math.PI * e) * 0.12 * fly.p0.distanceTo(p1) / 3;
      dockCur = fly.dock0 + (dock - fly.dock0) * e;
      if (fly.k >= 1) { const f = fly; fly = null; f.then(); f.resolve(); }
    } else if (mode === "over") {
      const v = overView(); cam.pos.copy(v.pos); cam.tgt.copy(v.tgt); dockCur = TEST.instant ? 0 : dockCur + (0 - dockCur) * Math.min(1, dt * 6);
    } else if (mode === "focus") {
      dockCur = TEST.instant ? dock : dockCur + (dock - dockCur) * Math.min(1, dt * 6);
    }
    camPos.copy(cam.pos); camTgt.copy(cam.tgt);
    if (mode === "focus" && !reduceMotion) { camPos.x += Math.sin(clock * 0.5) * 0.008; camPos.y += Math.sin(clock * 0.7) * 0.005; }
    camera.position.copy(camPos); camera.lookAt(camTgt);
    const { w, h } = size();
    if (dockCur > 0.5) camera.setViewOffset(w, h, dockCur / 2, 0, w, h); else if (camera.view && camera.view.enabled) camera.clearViewOffset();

    if (pointer && !down && mode === "over") { setHover(pick(pointer.x, pointer.y)); pointer = null; }
    placeLabel();

    if (composer) composer.render(dt); else renderer.render(scene, camera);

    frames++;
    if (frames === 2) { document.body.classList.add("lit"); }
    // automatic quality drop when frames are slow: wait 1.5 s, then measure for 2.5 s
    if (!userChose && !TEST.noAuto && !fly) {
      warm += dt;
      if (warm > 1.5) { sampleT += dt; sampleN++; }
      if (warm > 4) {
        const ms = sampleT / Math.max(1, sampleN) * 1000; sampleT = 0; sampleN = 0; warm = 0;
        const i = ORDER.indexOf(quality);
        if (ms > 38 && i < ORDER.length - 1) applyQuality(ORDER[i + 1]);
        else if (ms <= 38) userChose = true; // settled
      }
    }
  }

  // ---------- public API for the page ----------
  const api = {
    ready: false,
    focus: focus,
    isFocused: function (id) { return focused === id && mode === "focus"; },
    setDock: function (px, silent) { dock = px; if (!silent && focused && mode === "focus") { const v = focusView(focused); flyTo(v, 0.5, function () { mode = "focus"; }); } },
    setQuality: function (q) { if (!PRESETS[q]) return; userChose = true; try { localStorage.setItem("room-quality", q); } catch (e) {} applyQuality(q); },
    get quality() { return quality; },
    resetView: function () { stopIntro(); yaw = 0; pitch = OVER.pitch; yawVel = pitchVel = 0; },
    playIntro: function () { if (!reduceMotion) intro = { t: 0.9 }; },
    update: update,
    onPick: null, onEmpty: null,
    _debug: { scene, camera, renderer, objs, L }
  };
  window.ROOM3D = api;

  applyQuality(quality);
  cam.tgt.copy(overView().tgt);
  bakeEnv();
  api.ready = true;
  if (window.ROOM_DATA) window.ROOM_DATA.then(function (d) { if (d) update(d); }).catch(function () {});
  window.dispatchEvent(new Event("room3d:ready"));
  requestAnimationFrame(frame);
}
