// Wolf Harrold's Room - procedural canvas textures.
import * as THREE from "three";

export const PAL = {
  ink: "#1A0F3D", wallTop: "#3A1CA6", wallMid: "#5034E0", wallLow: "#2E6BFF",
  wain: "#2A1888", gold: "#FFD23F", amber: "#FFB02E", pink: "#FF4FC1", mint: "#2FF0D2",
  blue: "#3FA9FF", violet: "#B23CFF", orange: "#FF8A2B", green: "#6BE34A", steel: "#9FB3C8",
  manila: "#FFE3A3", paper: "#FFFDF6"
};
export const TOOL_COLOURS = { gold: "#FFD23F", amber: "#FFB02E", yellow: "#FFE45C", pink: "#FF4FC1", mint: "#2FF0D2", blue: "#3FA9FF", violet: "#B23CFF", orange: "#FF8A2B", green: "#6BE34A", steel: "#9FB3C8" };

let MAX_ANISO = 8;
export function setAniso(n) { MAX_ANISO = n; }

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

export function toTex(c, opts = {}) {
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAX_ANISO;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  return t;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { rr as roundRect };

function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
  const words = String(text || "").split(/\s+/);
  let line = "", n = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      n++;
      if (n >= maxLines) { ctx.fillText(line.replace(/\s*\S*$/, "") + "…", x, y); return y + lh; }
      ctx.fillText(line, x, y); y += lh; line = words[i];
    } else line = test;
  }
  if (line) { ctx.fillText(line, x, y); y += lh; }
  return y;
}

const DISPLAY = '"Lilita One", "Arial Rounded MT Bold", "Arial Black", sans-serif';
const BODY = '"Nunito", "Segoe UI", sans-serif';

// ---------- floor: lacquered orange planks ----------
export function floorTextures() {
  const S = 1024, [c, g] = canvas(S, S), [rc, rg] = canvas(S, S);
  const R = rng(7);
  const rows = 8, ph = S / rows;
  rg.fillStyle = "#6a6a6a"; rg.fillRect(0, 0, S, S);
  const tones = ["#D98A3F", "#E2954A", "#CF7F38", "#E8A057", "#C9773A", "#DD8E45"];
  for (let r = 0; r < rows; r++) {
    let x = -R() * 300;
    while (x < S) {
      const len = 260 + R() * 340, y = r * ph;
      const base = tones[Math.floor(R() * tones.length)];
      const gr = g.createLinearGradient(0, y, 0, y + ph);
      gr.addColorStop(0, base); gr.addColorStop(1, shade(base, -0.08));
      g.fillStyle = gr; g.fillRect(x, y, len, ph);
      // grain
      for (let k = 0; k < 26; k++) {
        g.strokeStyle = R() < 0.5 ? "rgba(120,55,18,.16)" : "rgba(255,220,170,.12)";
        g.lineWidth = 0.6 + R() * 1.6;
        const gy = y + 3 + R() * (ph - 6), amp = 1 + R() * 3, fr = 0.004 + R() * 0.01, ph0 = R() * 6;
        g.beginPath();
        for (let px = 0; px <= len; px += 8) g.lineTo(x + px, gy + Math.sin(px * fr + ph0) * amp);
        g.stroke();
      }
      if (R() < 0.35) { // knot
        const kx = x + 40 + R() * (len - 80), ky = y + ph * (0.3 + R() * 0.4);
        for (let k = 5; k > 0; k--) {
          g.strokeStyle = "rgba(110,50,16," + (0.08 + k * 0.03) + ")"; g.lineWidth = 1.4;
          g.beginPath(); g.ellipse(kx, ky, k * 5, k * 2.2, 0, 0, Math.PI * 2); g.stroke();
        }
      }
      // roughness per plank
      const rv = 70 + Math.floor(R() * 40);
      rg.fillStyle = "rgb(" + rv + "," + rv + "," + rv + ")"; rg.fillRect(x, y, len, ph);
      // seams
      g.fillStyle = "rgba(70,28,8,.85)"; g.fillRect(x, y, 3, ph);
      rg.fillStyle = "#e0e0e0"; rg.fillRect(x, y, 3, ph);
      x += len;
    }
    g.fillStyle = "rgba(70,28,8,.9)"; g.fillRect(0, r * ph, S, 3);
    g.fillStyle = "rgba(255,225,180,.18)"; g.fillRect(0, r * ph + 3, S, 2);
    rg.fillStyle = "#e0e0e0"; rg.fillRect(0, r * ph, S, 3);
  }
  return { map: toTex(c, { repeat: [1, 1] }), rough: toTex(rc, { srgb: false, repeat: [1, 1] }) };
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); gg = Math.round((f - gg) * p + gg); b = Math.round((f - b) * p + b);
  return "#" + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
}
export { shade };

// ---------- wall: gradient, faint sparkle wallpaper, wainscot panels ----------
// Tile is 2 m wide x 3 m tall. Chair rail at 0.9 m.
export function wallTextures() {
  const W = 512, H = 768, [c, g] = canvas(W, H), [bc, bg] = canvas(W, H);
  const rail = H - (0.9 / 3) * H;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, PAL.wallTop); gr.addColorStop(0.55, PAL.wallMid); gr.addColorStop(1, PAL.wallLow);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  bg.fillStyle = "#808080"; bg.fillRect(0, 0, W, H);
  // sparkle wallpaper
  const R = rng(21);
  for (let i = 0; i < 26; i++) {
    const x = R() * W, y = R() * (rail - 30), s = 4 + R() * 7;
    g.fillStyle = "rgba(255,255,255," + (0.05 + R() * 0.08) + ")";
    star(g, x, y, s);
  }
  // pinstripes
  for (let x = 0; x < W; x += 64) { g.fillStyle = "rgba(255,255,255,.035)"; g.fillRect(x, 0, 2, rail); }
  // wainscot
  const wg = g.createLinearGradient(0, rail, 0, H);
  wg.addColorStop(0, "#2A1888"); wg.addColorStop(1, "#1D2C9E");
  g.fillStyle = wg; g.fillRect(0, rail, W, H - rail);
  bg.fillStyle = "#707070"; bg.fillRect(0, rail, W, H - rail);
  for (let i = 0; i < 2; i++) {
    const px = 22 + i * 256, py = rail + 26, pw = 212, phh = H - rail - 64;
    g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 5; rr(g, px, py, pw, phh, 14); g.stroke();
    g.strokeStyle = "rgba(10,4,40,.35)"; g.lineWidth = 3; rr(g, px + 4, py + 4, pw - 8, phh - 8, 12); g.stroke();
    bg.strokeStyle = "#b0b0b0"; bg.lineWidth = 8; rr(bg, px, py, pw, phh, 14); bg.stroke();
    bg.strokeStyle = "#404040"; bg.lineWidth = 4; rr(bg, px + 6, py + 6, pw - 12, phh - 12, 12); bg.stroke();
  }
  return { map: toTex(c), bump: toTex(bc, { srgb: false }) };
}
function star(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y - s);
  g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s);
  g.fill();
}

// ---------- sky outside the window: golden-hour hills ----------
export function skyTexture() {
  const W = 1024, H = 640, [c, g] = canvas(W, H);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#2E6BFF"); gr.addColorStop(0.38, "#7C7BFF"); gr.addColorStop(0.62, "#FF9FD0"); gr.addColorStop(0.8, "#FFC98A"); gr.addColorStop(1, "#FFE6B0");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const R = rng(5);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255," + (0.25 + R() * 0.6) + ")"; g.fillRect(R() * W, R() * H * 0.3, 2, 2); }
  // sun with retro bands
  const sx = W * 0.6, sy = H * 0.6, sr = 120;
  const sg = g.createRadialGradient(sx, sy, 10, sx, sy, sr * 2.4);
  sg.addColorStop(0, "rgba(255,240,190,.9)"); sg.addColorStop(1, "rgba(255,180,120,0)");
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.clip();
  const sun = g.createLinearGradient(0, sy - sr, 0, sy + sr);
  sun.addColorStop(0, "#FFF4B0"); sun.addColorStop(0.6, "#FFB347"); sun.addColorStop(1, "#FF5FA8");
  g.fillStyle = sun; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  for (let i = 0; i < 6; i++) { g.clearRect(sx - sr, sy + 10 + i * 18, sr * 2, 4 + i * 1.6); }
  g.restore();
  // clouds
  for (let i = 0; i < 6; i++) {
    const cx = R() * W, cy = H * (0.18 + R() * 0.3), cw = 90 + R() * 160;
    g.fillStyle = "rgba(255,230,245,.55)";
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + (k - 2) * cw * 0.22, cy + Math.sin(k) * 6, cw * 0.22, 16 + R() * 10, 0, 0, Math.PI * 2); g.fill(); }
  }
  // hills, back to front
  const hills = [["#B46BD6", 0.66, 40], ["#7B4FD0", 0.74, 55], ["#4E33B5", 0.83, 46], ["#2D1F86", 0.92, 34]];
  hills.forEach(function (h, idx) {
    g.fillStyle = h[0]; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, H * h[1] - Math.sin(x * 0.006 + idx * 1.7) * h[2] - Math.sin(x * 0.017 + idx) * h[2] * 0.35);
    g.lineTo(W, H); g.fill();
  });
  // a few far-off wind turbines and a power line (in the distance)
  g.strokeStyle = "rgba(40,24,110,.8)"; g.lineWidth = 3;
  [[0.18, 0.62], [0.27, 0.6], [0.86, 0.63]].forEach(function (p) {
    const x = W * p[0], y = H * p[1];
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 70); g.stroke();
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; g.beginPath(); g.moveTo(x, y - 70); g.lineTo(x + Math.cos(a) * 30, y - 70 + Math.sin(a) * 30); g.stroke(); }
  });
  return toTex(c);
}

// ---------- cork ----------
export function corkTexture(notes) {
  const W = 768, H = 512, [c, g] = canvas(W, H);
  g.fillStyle = "#C98B4E"; g.fillRect(0, 0, W, H);
  const R = rng(11);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = R() < 0.5 ? "rgba(140,85,40,.5)" : "rgba(242,195,140,.55)";
    g.fillRect(R() * W, R() * H, 1 + R() * 2.2, 1 + R() * 2.2);
  }
  const cols = ["#FFE45C", "#FFB3E6", "#B8E4FF", "#FFFFFF", "#C6F7B5"];
  const list = (notes && notes.length) ? notes.slice(0, 4) : [{ title: "Announcements", text: "Pinned up soon." }];
  const slots = [[60, 54, -3], [300, 80, 2.5], [520, 46, -1.5], [180, 290, 2]];
  list.forEach(function (n, i) {
    const s = slots[i], w = 210, h = 170;
    g.save(); g.translate(s[0] + w / 2, s[1] + h / 2); g.rotate(s[2] * Math.PI / 180);
    g.fillStyle = "rgba(40,20,10,.35)"; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    g.fillStyle = cols[i % cols.length]; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = PAL.ink; g.font = "30px " + DISPLAY; g.textBaseline = "top";
    const y = wrapText(g, n.title, -w / 2 + 16, -h / 2 + 34, w - 30, 32, 2);
    g.font = "700 19px " + BODY; g.globalAlpha = 0.85;
    wrapText(g, n.text || "", -w / 2 + 16, y + 6, w - 30, 23, 3);
    g.globalAlpha = 1;
    g.fillStyle = i === 0 ? PAL.gold : PAL.pink; g.beginPath(); g.arc(0, -h / 2 + 14, 11, 0, Math.PI * 2); g.fill();
    g.strokeStyle = PAL.ink; g.lineWidth = 3; g.stroke();
    g.restore();
  });
  // a polaroid and a ticket stub for life
  g.save(); g.translate(560, 330); g.rotate(-0.08);
  g.fillStyle = "#fff"; g.fillRect(0, 0, 150, 160);
  const pg = g.createLinearGradient(0, 0, 0, 120); pg.addColorStop(0, "#3FA9FF"); pg.addColorStop(1, "#FF9FD0");
  g.fillStyle = pg; g.fillRect(10, 10, 130, 110);
  g.fillStyle = "#4E33B5"; g.beginPath(); g.moveTo(10, 120); g.quadraticCurveTo(75, 60, 140, 112); g.lineTo(140, 120); g.fill();
  g.restore();
  return toTex(c);
}

// ---------- computer desktop ----------
export function desktopCanvas() { return canvas(512, 384); }
export function drawDesktop(g, tools, t) {
  const W = 512, H = 384;
  const gr = g.createRadialGradient(W * 0.3, H * 0.2, 10, W * 0.5, H * 0.5, W * 0.8);
  gr.addColorStop(0, "#D8FFFA"); gr.addColorStop(0.45, "#3FE6D6"); gr.addColorStop(1, "#1279B8");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // title bar
  const tb = g.createLinearGradient(0, 0, 0, 40); tb.addColorStop(0, "#FF9AE3"); tb.addColorStop(1, "#C24BEA");
  g.fillStyle = tb; g.fillRect(0, 0, W, 40);
  ["#FF4FC1", "#FFD23F", "#6BE34A"].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(20 + i * 20, 20, 7, 0, 7); g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2; g.stroke(); });
  g.fillStyle = "#fff"; rr(g, 86, 9, W - 104, 22, 11); g.fill();
  g.fillStyle = PAL.ink; g.font = "800 14px " + BODY; g.textBaseline = "middle"; g.fillText("wolfharrold.com/tools", 100, 21);
  const list = (tools && tools.length) ? tools.slice(0, 8) : [{ name: "Web tools", colour: "gold" }];
  list.forEach(function (tl, i) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 34 + col * 120, y = 62 + row * 150, s = 70;
    const bob = Math.sin(t * 2 + i) * 2;
    g.fillStyle = "rgba(26,15,61,.35)"; rr(g, x + 3, y + 6 + bob, s, s, 20); g.fill();
    g.fillStyle = TOOL_COLOURS[String(tl.colour || "").toLowerCase()] || PAL.gold; rr(g, x, y + bob, s, s, 20); g.fill();
    g.strokeStyle = PAL.ink; g.lineWidth = 3; g.stroke();
    g.fillStyle = "rgba(255,255,255,.55)"; rr(g, x + 6, y + 5 + bob, s - 12, s * 0.38, 14); g.fill();
    g.fillStyle = PAL.ink; g.font = "30px " + DISPLAY; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(initials(tl.name), x + s / 2, y + s / 2 + 2 + bob);
    g.font = "800 13px " + BODY; g.fillStyle = "#08204a";
    const label = String(tl.name || "").length > 16 ? String(tl.name).slice(0, 15) + "…" : String(tl.name || "");
    g.fillStyle = "rgba(255,255,255,.75)"; const lw = g.measureText(label).width + 12; rr(g, x + s / 2 - lw / 2, y + s + 10, lw, 20, 8); g.fill();
    g.fillStyle = "#08204a"; g.fillText(label, x + s / 2, y + s + 21);
    g.textAlign = "left";
  });
  // cursor
  const cx = 300 + Math.sin(t * 0.7) * 120, cy = 210 + Math.cos(t * 0.9) * 70;
  g.fillStyle = "#fff"; g.strokeStyle = PAL.ink; g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + 22); g.lineTo(cx + 6, cy + 16); g.lineTo(cx + 12, cy + 26); g.lineTo(cx + 16, cy + 24); g.lineTo(cx + 10, cy + 14); g.lineTo(cx + 18, cy + 14); g.closePath(); g.fill(); g.stroke();
  scan(g, W, H, 0.08);
}
function initials(name) {
  const w = String(name || "").replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  return ((w[0] || "?")[0] + ((w[1] || "")[0] || "")).toUpperCase();
}
function scan(g, W, H, a) { g.fillStyle = "rgba(10,26,96," + a + ")"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5); }

// ---------- TV ----------
export function tvCanvas() { const c = document.createElement("canvas"); c.width = 384; c.height = 288; return [c, c.getContext("2d", { willReadFrequently: true })]; }
export function drawTV(g, t) {
  const W = 384, H = 288;
  const phase = Math.floor(t / 6) % 3;
  if (phase === 0) {
    const bars = ["#FFFFFF", "#FFE45C", "#2FF0D2", "#6BE34A", "#FF4FC1", "#FF5A5A", "#3F6BFF"];
    bars.forEach(function (c, i) { g.fillStyle = c; g.fillRect(i * W / 7, 0, W / 7 + 1, H * 0.72); });
    g.fillStyle = "#1A0F3D"; g.fillRect(0, H * 0.72, W, H * 0.28);
    g.fillStyle = "#fff"; g.font = "34px " + DISPLAY; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("WH TV", W / 2, H * 0.86);
  } else if (phase === 1) {
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.7);
    gr.addColorStop(0, "#EAF8FF"); gr.addColorStop(0.5, "#5CC6FF"); gr.addColorStop(1, "#2A4FD6");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(Math.sin(t) * 0.08);
    g.fillStyle = "#fff"; g.strokeStyle = PAL.ink; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-34, -46); g.lineTo(50, 0); g.lineTo(-34, 46); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.fillStyle = "#fff"; g.font = "800 22px " + BODY; g.textAlign = "center"; g.fillText("Videos", W / 2, H - 34);
  } else {
    const id = g.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 200 + 30; d[i] = v * 0.8; d[i + 1] = v * 0.85; d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(id, 0, 0);
    g.fillStyle = "rgba(26,15,61,.7)"; rr(g, W / 2 - 80, H / 2 - 24, 160, 48, 12); g.fill();
    g.fillStyle = PAL.mint; g.font = "28px " + DISPLAY; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CH 03", W / 2, H / 2 + 2);
  }
  g.textAlign = "left";
  scan(g, W, H, 0.14);
}

// ---------- stereo LCD ----------
export function lcdCanvas() { return canvas(256, 64); }
export function drawLCD(g, t) {
  const W = 256, H = 64;
  g.fillStyle = "#0B302F"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    const v = 0.25 + 0.75 * Math.abs(Math.sin(t * (2.2 + i * 0.37) + i * 1.3));
    const h = v * (H - 14);
    g.fillStyle = i % 4 === 3 ? PAL.pink : i % 3 === 2 ? PAL.gold : PAL.mint;
    for (let y = H - 6; y > H - 6 - h; y -= 5) g.fillRect(8 + i * 11, y - 3, 8, 3);
  }
  g.fillStyle = "#7DFFEA"; g.font = "26px " + DISPLAY; g.textBaseline = "middle"; g.fillText("FM 97.1", 168, H / 2);
}

// ---------- book spines on a shelf are geometry; poster art ----------
export function posterTexture(kind) {
  const W = 360, H = 500, [c, g] = canvas(W, H);
  if (kind === "wolf") {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#FF4FC1"); gr.addColorStop(1, "#7A3CFF");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2 - 150, 70); g.scale(3, 3);
    g.lineJoin = "round"; g.strokeStyle = PAL.ink; g.lineWidth = 4;
    const ears = new Path2D("M18 30 L26 4 L40 24Z M82 30 L74 4 L60 24Z"), head = new Path2D("M14 32 L50 16 L86 32 L92 60 L68 84 L50 96 L32 84 L8 60Z");
    const muzzle = new Path2D("M36 66 L50 60 L64 66 L58 84 L50 90 L42 84Z"), eyes = new Path2D("M26 44 L42 49 L30 54Z M74 44 L58 49 L70 54Z");
    g.fillStyle = "#DCE3FF"; g.fill(ears); g.stroke(ears); g.fill(head); g.stroke(head);
    g.fillStyle = "#fff"; g.fill(muzzle); g.stroke(muzzle);
    g.fillStyle = PAL.ink; g.beginPath(); g.ellipse(50, 68, 7, 5, 0, 0, 7); g.fill();
    g.fillStyle = PAL.gold; g.lineWidth = 3; g.fill(eyes); g.stroke(eyes);
    g.restore();
    g.fillStyle = "#fff"; g.font = "52px " + DISPLAY; g.textAlign = "center";
    g.fillText("WOLF", W / 2, 420); g.font = "800 22px " + BODY; g.fillText("Wolf Den", W / 2, 456);
  } else {
    g.fillStyle = "#1A0F3D"; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#2FF0D2"); gr.addColorStop(1, "#3F6BFF");
    g.fillStyle = gr; rr(g, 30, 30, W - 60, 300, 20); g.fill();
    // cassette
    g.fillStyle = "#FFD23F"; rr(g, 60, 90, W - 120, 170, 16); g.fill();
    g.strokeStyle = PAL.ink; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#fff"; rr(g, 90, 150, W - 180, 70, 30); g.fill(); g.stroke();
    g.fillStyle = PAL.ink; [140, 220].forEach(function (x) { g.beginPath(); g.arc(x, 185, 22, 0, 7); g.fill(); });
    g.fillStyle = "#fff"; g.font = "46px " + DISPLAY; g.textAlign = "center"; g.fillText("MIXTAPE", W / 2, 400);
    g.font = "800 22px " + BODY; g.fillStyle = PAL.mint; g.fillText("Vol. 1 · in the works", W / 2, 440);
  }
  return toTex(c);
}

// ---------- the wolf portrait in the photo frame ----------
export function portraitTexture() {
  const W = 320, H = 400, [c, g] = canvas(W, H);
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#2FF0D2"); gr.addColorStop(1, "#3F6BFF");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,.18)";
  for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(W / 2, H * 0.55, 40 + i * 34, 0, 7); g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255," + (0.12 - i * 0.012) + ")"; g.stroke(); }
  g.save(); g.translate(W / 2 - 125, 90); g.scale(2.5, 2.5);
  g.lineJoin = "round"; g.strokeStyle = PAL.ink; g.lineWidth = 4;
  const ears = new Path2D("M18 30 L26 4 L40 24Z M82 30 L74 4 L60 24Z"), head = new Path2D("M14 32 L50 16 L86 32 L92 60 L68 84 L50 96 L32 84 L8 60Z");
  const muzzle = new Path2D("M36 66 L50 60 L64 66 L58 84 L50 90 L42 84Z"), eyes = new Path2D("M26 44 L42 49 L30 54Z M74 44 L58 49 L70 54Z");
  g.fillStyle = "#DCE3FF"; g.fill(ears); g.stroke(ears); g.fill(head); g.stroke(head);
  g.fillStyle = "#fff"; g.fill(muzzle); g.stroke(muzzle);
  g.fillStyle = PAL.ink; g.beginPath(); g.ellipse(50, 68, 7, 5, 0, 0, 7); g.fill();
  g.fillStyle = PAL.gold; g.lineWidth = 3; g.fill(eyes); g.stroke(eyes);
  g.restore();
  return toTex(c);
}

// ---------- ID badge ----------
export function badgeTexture(name) {
  const W = 256, H = 360, [c, g] = canvas(W, H);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  const band = g.createLinearGradient(0, 0, W, 0); band.addColorStop(0, "#2E7BFF"); band.addColorStop(1, "#5034E0");
  g.fillStyle = band; g.fillRect(0, 0, W, 64);
  g.fillStyle = "#fff"; g.font = "26px " + DISPLAY; g.textAlign = "center"; g.fillText("MAKER PASS", W / 2, 42);
  const av = g.createLinearGradient(0, 90, 0, 230); av.addColorStop(0, "#FF4FC1"); av.addColorStop(1, "#7A3CFF");
  g.fillStyle = av; rr(g, 63, 86, 130, 130, 22); g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 4; g.stroke();
  g.save(); g.translate(78, 98); g.scale(1, 1);
  g.lineJoin = "round"; g.lineWidth = 4;
  const head = new Path2D("M14 32 L50 16 L86 32 L92 60 L68 84 L50 96 L32 84 L8 60Z"), ears = new Path2D("M18 30 L26 4 L40 24Z M82 30 L74 4 L60 24Z");
  g.fillStyle = "#DCE3FF"; g.fill(ears); g.stroke(ears); g.fill(head); g.stroke(head);
  g.fillStyle = PAL.gold; g.fill(new Path2D("M26 44 L42 49 L30 54Z M74 44 L58 49 L70 54Z"));
  g.restore();
  g.fillStyle = PAL.ink; g.font = "34px " + DISPLAY; g.fillText(name || "Wolf Harrold", W / 2, 268);
  g.font = "800 17px " + BODY; g.fillStyle = "#5034E0"; g.fillText("Maker · Tinkerer", W / 2, 296);
  for (let i = 0; i < 26; i++) { g.fillStyle = PAL.ink; g.fillRect(40 + i * 7, 316, i % 3 ? 3 : 5, 28); }
  // holo seal
  const hs = g.createConicGradient ? g.createConicGradient(0, 214, 100) : null;
  if (hs) { ["#FF4FC1", "#FFD23F", "#2FF0D2", "#3FA9FF", "#B23CFF", "#FF4FC1"].forEach(function (cc, i) { hs.addColorStop(i / 5, cc); }); g.fillStyle = hs; }
  else g.fillStyle = PAL.mint;
  g.beginPath(); g.arc(214, 100, 20, 0, 7); g.fill();
  return toTex(c);
}

// ---------- rug ----------
export function rugTexture() {
  const W = 1024, H = 640, [c, g] = canvas(W, H);
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#FF4FC1"); gr.addColorStop(0.5, "#C53DF0"); gr.addColorStop(1, "#7A3CFF");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 10; rr(g, 34, 34, W - 68, H - 68, 60); g.stroke();
  g.strokeStyle = "rgba(255,210,63,.9)"; g.lineWidth = 6; rr(g, 60, 60, W - 120, H - 120, 46); g.stroke();
  const R = rng(3);
  for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(255,255,255," + (0.15 + R() * 0.2) + ")"; star(g, 120 + R() * (W - 240), 120 + R() * (H - 240), 10 + R() * 16); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.06)"; g.fillRect(R() * W, R() * H, 2, 2); }
  return toTex(c);
}

// ---------- pegboard ----------
export function pegTexture() {
  const W = 512, H = 256, [c, g] = canvas(W, H), [bc, bg] = canvas(W, H);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#F8CF8C"); gr.addColorStop(1, "#E6AF66");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  bg.fillStyle = "#909090"; bg.fillRect(0, 0, W, H);
  for (let y = 10; y < H; y += 18) for (let x = 10; x < W; x += 18) {
    g.fillStyle = "#8A5A22"; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
    bg.fillStyle = "#101010"; bg.beginPath(); bg.arc(x, y, 3.4, 0, 7); bg.fill();
  }
  return { map: toTex(c), bump: toTex(bc, { srgb: false }) };
}

// ---------- labels on the filing cabinet ----------
export function labelTexture(text) {
  const W = 256, H = 96, [c, g] = canvas(W, H);
  g.fillStyle = PAL.manila; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(26,15,61,.25)"; g.lineWidth = 2; g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = PAL.ink; g.font = "42px " + DISPLAY; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, W / 2, H / 2 + 2);
  return toTex(c);
}

// ---------- 3D printer bed / circuit board ----------
export function pcbTexture() {
  const W = 256, H = 192, [c, g] = canvas(W, H);
  g.fillStyle = "#0E8C95"; g.fillRect(0, 0, W, H);
  const R = rng(9);
  g.strokeStyle = "rgba(255,230,140,.7)"; g.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) { if (R() < 0.5) x += (R() - 0.5) * 120; else y += (R() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = "#FFD23F"; g.beginPath(); g.arc(R() * W, R() * H, 2.5, 0, 7); g.fill(); }
  g.fillStyle = "#fff"; g.font = "800 18px " + BODY; g.fillText("UNO", 180, 176);
  return toTex(c);
}

// ---------- soft round sprite for dust and glows ----------
export function glowSprite() {
  const S = 64, [c, g] = canvas(S, S);
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return toTex(c);
}
