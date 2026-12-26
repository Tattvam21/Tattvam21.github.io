// A pixel world behind the page. The visitor falls from orbit to underground.
// Everything is drawn on one small canvas, scaled up. World units are "big
// pixels": cam is the row of the world at the top of the screen. The canvas has
// one dot per screen pixel, so big pixels can glide instead of jumping.
import { drawCave, drawOrbit, drawPerches, drawRoof, drawServerRoom, drawSky, drawStreet, drawTraffic, drawTrain } from "./life.js";
import { FEET, MIDDLE, drawFigure } from "./person.js";
import { reduce } from "./motion.js";
import { cloud, desk, gems, hash, kites, rocks } from "./sprites.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => t * t * (3 - 2 * t);
const part = (v, a, b) => clamp((v - a) / (b - a));

export function startWorld(canvas, showAltitude) {
const $ = (q) => document.querySelector(q);
const ctx = canvas.getContext("2d", { alpha: false });
const sky = document.createElement("canvas");
const skyCtx = sky.getContext("2d", { alpha: false });
let paused = reduce.matches;

/* ---------- Layout: measure the page, build the world around it ---------- */
let P, W, H, mark, rows, image, pixels, clouds, city, buried, letters, small;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function layout() {
  small = innerWidth < 800;
  P = small ? 3 : Math.max(4, Math.round(innerWidth / 360));
  W = Math.ceil(innerWidth / P);
  H = Math.ceil(innerHeight / P);
  canvas.width = W * P;
  canvas.height = H * P;
  ctx.setTransform(P, 0, 0, P, 0, 0);
  ctx.imageSmoothingEnabled = false;
  sky.width = W;
  sky.height = H + 1;
  canvas.style.width = W * P + "px";
  canvas.style.height = H * P + "px";
  document.documentElement.style.setProperty("--room", 66 * P + "px");
  document.documentElement.style.setProperty("--dot", P + "px");
  drawName();

  const box = (q) => {
    const r = $(q).getBoundingClientRect();
    return { top: (r.top + scrollY) / P, bottom: (r.bottom + scrollY) / P, left: r.left / P, width: r.width / P, height: r.height / P };
  };
  const cityBox = box("#city");
  const end = Math.floor(document.documentElement.scrollHeight / P);
  mark = {
    // Orbit behind the intro, storm behind the projects, sunset behind the jobs
    end, nameEnd: box("h1").bottom, work: box(".highlights"), rain: box("#projects .grid"), finance: box("#experience .grid"),
    ground: Math.round(cityBox.top + (cityBox.bottom - cityBox.top) * 0.86), floor: end - 9,
    persona: box("#education .grid"), more: box("#skills-title"), cards: box("#skills .grid"), skills: box("#contact .panel"),
  };
  // The parachutist falls in the free lane beside the boxes, if there is one.
  const side = mark.work.left + mark.work.width;
  mark.lane = W - side > 50;
  mark.stage = box(".highlights").top - 94; // without a lane, they start in the gap above the highlights
  mark.x = Math.round(mark.lane ? Math.min((side + W) / 2, W - 30) : W * 0.76);
  buildSky();
  buildScenery();
}

const railAt = () => mark.persona.bottom + (mark.more.top - mark.persona.bottom) * 0.6;

function buildSky() {
  const r = mark.rain, f = mark.finance, g = mark.ground;
  const stops = [
    [0, "#0A0E2A"], [Math.min(mark.work.top, r.top - H * 0.6), "#1C1B57"], [r.top - H * 0.4, "#2E3C73"], [(r.top + r.bottom) / 2, "#3B5F7D"],
    [r.bottom + Math.min(H * 0.3, (f.top - r.bottom) / 2), "#6A6FA0"], [f.top, "#A95C94"], [f.bottom, "#F0776C"], [g, "#FFC27A"],
    [g + 1, "#56314A"], [g + H, "#36203F"], [mark.end - H, "#1A1330"], [mark.end + 50, "#0D0C1F"],
  ].map(([y, c]) => [y, rgb(c)]);
  rows = new Uint32Array((mark.end + H) * 16);
  let s = 0;
  for (let y = 0; y < mark.end + H; y++) {
    while (s < stops.length - 2 && y >= stops[s + 1][0]) s++;
    const [ya, a] = stops[s], [yb, b] = stops[s + 1];
    const v = clamp((y - ya) / (yb - ya)) * 9;
    for (let x = 0; x < 16; x++) {
      const t = (Math.floor(v) + (v % 1 > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0)) / 9;
      const c = a.map((n, i) => Math.round(n + (b[i] - n) * t));
      rows[y * 16 + x] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
    }
  }
  image = skyCtx.createImageData(W, H + 1);
  pixels = new Uint32Array(image.data.buffer);
}

function buildScenery() {
  const storm = ["#B9CBD8", "#7F9BB0", "#546E87"], dark = ["#7F96AD", "#4F6883", "#38506B"], pink = ["#FFD9B8", "#F59C92", "#C26C92"];
  clouds = [];
  const add = (from, to, n, tones, k) => {
    for (let i = 0; i < n; i++) {
      const f = 0.55 + 0.75 * (i / n);
      const w = Math.round((small ? 34 : 50) + (small ? 30 : 70) * hash(k + i));
      clouds.push({ y: from + (to - from) * hash(k + i * 5 + 1), x: hash(k + i * 9 + 2), f, img: cloud(k + i * 13, w, tones), v: 0.6 + 2 * hash(k + i) });
    }
  };
  const r = mark.rain;
  add(r.top - H * 0.1, r.bottom, small ? 9 : 14, dark, 40);
  add(r.top, r.bottom + H * 0.3, small ? 7 : 12, storm, 90);
  add(r.bottom + H * 0.5, mark.ground - H * 0.5, 7, pink, 150);

  city = [
    { f: 0.72, color: "#C2607F", lo: 48, hi: 88 }, { f: 0.86, color: "#7E3B6C", lo: 34, hi: 70 }, { f: 1, color: "#33194A", lo: 16, hi: 50 },
  ].map((layer, l) => {
    const list = [];
    for (let x = -6, i = 0; x < W; i++) {
      const w = 11 + Math.floor(hash(l * 70 + i) * 15);
      list.push({ x, w, h: Math.round(layer.lo + (layer.hi - layer.lo) * hash(l * 90 + i * 3)), roof: Math.floor(hash(l + i * 7) * 4), k: l * 1000 + i * 50 });
      x += w + (l === 2 && hash(i * 17) > 0.6 ? 6 : 1);
    }
    return { ...layer, list };
  });

  buried = [];
  for (let y = mark.ground + 14, i = 0; y < mark.floor - 72; y += 9, i++) {
    const x = Math.floor(hash(i * 3 + 5) * (W - 9));
    if (Math.abs(x + 4 - mark.x) < 40) continue;
    if (Math.abs(y - railAt() + 8) < 26) continue; // keep the mine tunnel clear
    const kind = hash(i * 11);
    buried.push(kind < 0.5 ? { x, y, gem: gems[i % 3] } : { x, y, img: rocks[i % 3] });
  }
}

/* The name is rebuilt from loose pixels, which scatter into stars on scroll. */
function drawName() {
  const h1 = $("h1");
  const wide = h1.clientWidth / P;
  // Jersey 10 sits on a grid of 3/56 em. Draw it large, then read each cell.
  const cell = 8, line = 13, cols = 140, lines = 28;
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  g.canvas.width = cols * cell;
  g.canvas.height = lines * cell;
  g.font = `${(56 / 3) * cell}px "Jersey 10"`;
  // One line if it can still be large, otherwise two
  const names = [...h1.children].map((s) => s.textContent);
  const full = names.join(" "), words = wide > (g.measureText(full).width / cell) * 2 ? [full] : names;
  const longest = Math.max(...words.map((w) => g.measureText(w).width)) / cell;
  const k = Math.max(1, Math.min(Math.floor(wide / longest), Math.floor((H * 0.42) / 27)));
  words.forEach((w, i) => g.fillText(w, 0, (10 + i * line) * cell));
  const data = g.getImageData(0, 0, cols * cell, lines * cell).data;
  letters = [];
  for (let y = 0; y < lines; y++) for (let x = 0; x < cols; x++) {
    const at = ((y + 0.5) * cell * cols * cell + (x + 0.5) * cell) * 4 + 3;
    if (data[at] > 127) letters.push({ x: x * k, y: y * k, n: letters.length });
  }
  letters.k = k;
  h1.classList.add("drawn");
  h1.style.height = (line * words.length + 1) * k * P + "px";
  const r = h1.getBoundingClientRect();
  letters.left = Math.round(r.left / P);
  letters.top = Math.round((r.top + scrollY) / P);
}

/* ---------- Drawing ---------- */
const snap = (v) => Math.round(v * P) / P; // to the nearest screen pixel
const rect = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), snap(w), snap(h)); };
const put = (img, x, y) => ctx.drawImage(img, snap(x), snap(y));
let cam = 0;
const far = (y, f) => snap((y - cam - H / 2) * (reduce.matches ? 1 : f) + H / 2);
function line(c, x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) rect(c, x0 + Math.round(((x1 - x0) * i) / n), y0 + Math.round(((y1 - y0) * i) / n));
}

function drawBackground() {
  const first = Math.floor(cam);
  let i = 0;
  for (let y = 0; y <= H; y++) {
    const wy = clamp(y + first, 0, mark.end + H - 1);
    const soil = wy > mark.ground;
    for (let x = 0; x < W; x++) {
      let c = rows[wy * 16 + (x & 15)];
      if (soil) {
        const h = Math.imul(x * 374761393 + wy * 668265263, 1274126177) >>> 20;
        if (h < 60) c = rows[Math.min(wy + 90, mark.end + H - 1) * 16 + (x & 15)];
      }
      pixels[i++] = c;
    }
  }
  skyCtx.putImageData(image, 0, 0);
  put(sky, 0, first - cam);
}

// Stars keep clear of small text.
const quiet = [...document.querySelectorAll(".intro, .frame-top")];
function drawSpace(t) {
  const clear = quiet.map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > 0 && r.top < innerHeight)
    .map((r) => [r.left / P - 2, r.top / P - 1, r.right / P + 1, r.bottom / P + 1]);
  const fade = part(cam + H, mark.rain.top + H * 0.2, mark.rain.top - H * 0.6);
  if (fade > 0) for (let i = 0; i < (small ? 70 : 170); i++) {
    if (hash(i + 700) > fade) continue;
    const y = ((((hash(i * 2) * H * 1.2 - cam * (0.08 + 0.14 * hash(i + 300))) % (H * 1.2)) + H * 1.2) % (H * 1.2));
    const blink = Math.sin(t * 2 + i * 1.7) > 0.86;
    const x = hash(i * 7 + 3) * W;
    if (clear.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)) continue;
    rect(blink ? "#FFFFFF" : i % 5 ? "#7D87C9" : "#C9D0FF", x, y);
    if (blink && i % 4 === 0) { rect("#7D87C9", x - 1, y, 3); rect("#7D87C9", x, y - 1, 1, 3); }
  }
  // Satellite
  if (!mark.lane) return;
  const y = H * 0.13 - cam * 0.8 + Math.sin(t * 0.8) * 2, x = mark.x;
  if (y > -30 && y < H + 20) {
    const s = small ? 0.62 : 1, w = Math.round(17 * s);
    for (const side of [-1, 1]) {
      const px = side < 0 ? x - 8 - w : x + 8;
      rect("#A9B4E8", side < 0 ? x - 8 : x + 5, y + 5, 3, 1);
      rect("#2E57C9", px, y, w, 11);
      for (let i = 0; i <= w; i += 4) rect("#8FB4FF", px + Math.min(i, w - 1), y, 1, 11);
      rect("#8FB4FF", px, y + 5, w);
    }
    rect("#FFC02E", x - 5, y - 2, 10, 14);
    rect("#C98412", x + 2, y - 2, 3, 14);
    rect("#F2F5FF", x - 4, y + 12, 8, 2);
    rect("#A9B4E8", x - 1, y - 6, 2, 4);
    rect(Math.sin(t * 4) > 0 ? "#FF5D5D" : "#7A2F4A", x - 1, y - 8, 2, 2);
  }
}

function drawLetters(t) {
  const top = letters.top - cam;
  const gone = reduce.matches ? 0 : part(cam, H * 0.06, H * 0.95);
  if (top < -H * 1.5 || gone >= 1) return;
  const intro = reduce.matches ? 1 : part(t0now, 0, 1100);
  for (const p of letters) {
    const a = hash(p.n) * 6.283, d = 30 + hash(p.n + 50) * W * 0.6;
    const out = ease(clamp(gone * 1.7 - hash(p.n + 9) * 0.7)) + (1 - ease(clamp(intro * 1.7 - hash(p.n + 5) * 0.7)));
    const size = Math.max(1, Math.round(letters.k * (1 - clamp(out) * 0.85)));
    rect(out > 0.55 ? "#7D87C9" : "#F2F5FF", letters.left + p.x + Math.cos(a) * d * out, top + p.y + Math.sin(a) * d * out, size, size);
  }
}

function drawWeather(t, ground) {
  for (const c of clouds) {
    const y = far(c.y, c.f) - c.img.height / 2;
    if (y > H || y + c.img.height < 0 || y + c.img.height > ground) continue;
    const span = W + c.img.width;
    put(c.img, ((c.x * span + t * c.v) % span) - c.img.width, y);
  }
  const r = mark.rain, mid = cam + H / 2;
  const heavy = Math.min(part(mid, r.top - H * 0.5, r.top + H * 0.2), part(mid, r.bottom + H * 0.45, r.bottom - H * 0.1));
  const n = Math.round(heavy * (small ? 70 : 220));
  const slide = reduce.matches ? 0 : cam * 0.5;
  for (let i = 0; i < n; i++) {
    const v = 70 + 60 * hash(i + 5);
    const y = (((hash(i) * H + t * v - slide) % (H + 6)) + H + 6) % (H + 6) - 6;
    const x = (((hash(i * 3 + 1) * W - t * v * 0.2) % W) + W) % W;
    rect(i % 3 ? "#8FC3DE" : "#D6F0FF", x, y, 1, i % 3 ? 3 : 5);
  }
}

function drawCity(t, ground) {
  if (ground < -10 || cam + H < mark.ground - H * 1.6) return;
  // Sun sinking behind the skyline
  const sunY = far(mark.ground - 62, 0.5);
  for (let y = -19; y <= 19; y++) {
    const w = Math.round(Math.sqrt(380 - y * y));
    if (sunY + y < ground && !(y > 3 && y % 5 === 0)) rect(y < -4 ? "#FFF0B8" : "#FFDD8A", W * 0.36 - w, sunY + y, w * 2);
  }
  const lights = part(cam + H, mark.ground - H * 0.25, mark.ground + H * 0.35);
  city.forEach((layer, l) => {
    const base = far(mark.ground, layer.f);
    if (l === 1) { // Cable bridge
      const x = Math.round(W * 0.6), top = base - 78, deck = base - 24;
      for (let i = 1; i < 7; i++) for (const s of [-1, 1]) if (deck < ground) line("#A34E78", x, top + i * 3, x + s * i * 9, Math.min(deck, ground - 1));
      if (top < ground) rect("#7E3B6C", x - 1, top, 3, ground - top);
      if (deck < ground) rect("#7E3B6C", x - 62, deck, 124, 2);
      drawTrain(view, deck);
    }
    for (const b of layer.list) {
      const top = base - b.h;
      if (top >= ground || top > H) continue;
      rect(layer.color, b.x, top, b.w, ground - top);
      if (b.roof === 1) rect(layer.color, b.x + 3, top - 4, 4, 4);
      if (b.roof === 2) rect(layer.color, b.x + (b.w >> 1), top - 8, 1, 8);
      if (b.roof === 3) rect(layer.color, b.x + 2, top - 2, b.w - 4, 2);
      drawRoof(view, b, l, top);
      if (!l) continue;
      for (let y = 4, k = b.k; y < b.h - 3; y += 5) for (let x = 2; x < b.w - 3; x += 4) {
        k++;
        if (top + y + 2 < ground && hash(k) < lights * 0.62) rect(hash(k + 0.5) > 0.3 ? "#FFD67A" : "#FF9E80", b.x + x, top + y, 2, 2);
      }
    }
  });
  kites.forEach((img, i) => {
    const x = W * [0.13, 0.42, 0.66, 0.3][i] + Math.sin(t * 0.9 + i * 2) * 5;
    const y = far(mark.ground - [118, 100, 128, 92][i], 1.12) + Math.cos(t * 1.3 + i) * 3;
    if (y > ground - 14) return;
    let px = x + 4, py = y + 9;
    for (let s = 1; s <= 24; s++) {
      const q = s / 24, nx = x + Math.round(4 - q * 26), ny = y + Math.round(9 + (ground - y - 24) * q * q);
      line("#FFE9D6", px, py, nx, ny);
      px = nx; py = ny;
    }
    put(img, x, y);
  });
}

function drawUnderground(t, ground) {
  if (ground > H) return;
  const x = mark.x, floor = mark.floor - cam, room = floor - 58;
  rect("#2A1838", 0, ground, W, 2);
  rect("#7A4A5E", 0, ground + 2, W, 1);
  for (let i = 0; i < W; i += 9) rect("#FFD67A", i, ground + 1, 4);
  drawTraffic(view);
  drawCave(view);
  // Shaft
  const from = Math.max(ground, 0), to = Math.min(room + 2, H);
  if (to > from) {
    rect("#0D0A1C", x - 31, from, 62, to - from);
    rect("#6B4A7E", x - 32, from, 1, to - from);
    rect("#6B4A7E", x + 31, from, 1, to - from);
    for (let y = Math.ceil((from + cam) / 6) * 6; y < to + cam; y += 6) rect("#8E6AA3", x + 23, y - cam, 6);
    rect("#8E6AA3", x + 23, from, 1, to - from);
    rect("#8E6AA3", x + 28, from, 1, to - from);
  }
  for (const b of buried) {
    const y = b.y - cam;
    if (y < -10 || y > H) continue;
    if (!b.gem) { put(b.img, b.x, y); continue; }
    const lit = Math.abs(y - H / 2) < H * 0.36;
    put(lit ? b.gem.on : b.gem.off, b.x, y);
    if (lit && Math.sin(t * 3 + b.y) > 0.7) { rect("#FFFFFF", b.x + 7, y - 1); rect("#FFFFFF", b.x - 1, y + 2); }
  }
  // Server room at the very bottom
  if (room > H) return;
  rect("#0D0A1C", 0, room, W, 58);
  rect("#6B4A7E", 0, room, x - 31, 1);
  rect("#6B4A7E", x + 32, room, W, 1);
  rect("#4C335C", 0, floor, W, 12);
  rect("#8E6AA3", 0, floor, W, 1);
  for (let i = 0; i * 19 + 24 < (small ? x - 66 : W * 0.35); i++) {
    const rx = 6 + i * 19;
    rect("#2B2350", rx, floor - 42, 16, 42);
    for (let u = 0; u < 7; u++) {
      rect("#17122F", rx + 2, floor - 39 + u * 5, 12, 3);
      const on = hash(Math.floor(t * 3 + i * 3 + u) + u * 31 + i * 7);
      rect(on > 0.45 ? "#6BFFD0" : "#2C6E6A", rx + 3, floor - 38 + u * 5);
      rect(on > 0.75 ? "#FFC02E" : "#5A4630", rx + 5, floor - 38 + u * 5);
    }
  }
  put(desk, x - 62, floor - 16);
  drawServerRoom(view, room, floor);
}

// Dressed for the place they are in, redrawn 15 times a second.
const figure = document.createElement("canvas");
let pose = "", speed = 0, look = 1;
function drawPerson(t, ground) {
  const last = mark.end - H, r = mark.rain;
  const land = ease(part(cam, last - H * 0.45, last - 1));
  const floor = mark.floor - cam;
  const start = mark.lane ? H * 0.3 : mark.stage, hang = H * (small ? 0.24 : 0.27);
  const landed = land >= 0.98;
  let y = start + (hang - start) * part(cam, 0, H);
  y += (floor - FEET - y) * land + Math.sin(t * 1.9) * 2 * (1 - land);
  const at = cam + y + 55; // the row of the world their body is in
  const zone = landed ? "landed" : at > mark.ground ? "cave" : at > r.bottom + H * 0.2 ? "city" : at > r.top - H * 0.45 ? "storm" : "space";
  const sway = (Math.sin(t * 1.3) * 2 + Math.sin(cam / 45) * (zone === "cave" ? 0 : 2.5)) * (1 - land);
  const x = mark.x - MIDDLE + (zone === "cave" ? sway * 0.3 : sway);
  const beat = Math.floor(t * 15), next = [beat, zone, Math.round(speed * 8), look].join();
  if (next !== pose) {
    const drawn = drawFigure(beat / 15, { zone, speed, look });
    figure.width = drawn.width; // also clears it
    figure.height = drawn.height;
    figure.getContext("2d").drawImage(drawn, 0, 0);
    pose = next;
  }
  if (zone === "cave") { // headlamp
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(255, 214, 122, ${0.3 * (1 - i / 26)})`;
      ctx.fillRect(snap(x + MIDDLE - 4 - i * 0.9), snap(y + 88 + i * 2), snap(8 + i * 1.8), 2);
    }
  }
  if (landed) { // the parachute lies folded on the floor
    for (let i = 0; i < 24; i++) rect(i % 8 < 4 ? "#F2494F" : "#FFF1DC", mark.x - 37 + i, floor - 2 - Math.round(Math.abs(Math.sin(i * 0.42)) * 4 * Math.sin((i / 24) * 3.14)), 1, 6);
  }
  put(figure, x, landed ? floor - FEET : y);
}

let altitude = "";
function drawAltitude() {
  const y = cam + H / 2, r = mark.rain, mid = (r.top + r.bottom) / 2;
  let text;
  if (y > mark.ground) text = `${Math.round(part(cam + H, mark.ground + H / 2, mark.end) * 40)} m below`;
  else {
    const m = y < mid ? 35786000 * (12000 / 35786000) ** part(y, H / 2, mid) : 12000 * (13 / 12000) ** part(y, mid, mark.ground);
    text = m > 1000 ? `${Math.round(m / 1000).toLocaleString("en")} km up` : `${Math.round(m)} m up`;
  }
  if (altitude !== text) showAltitude((altitude = text));
}

/* ---------- Loop: every screen refresh, and nothing when nothing changes ---------- */
let view;
let clock = 0, lastFrame = 0, lastScroll = -1, t0now = 0, began = 0, ride = 0;
function frame(now) {
  ride = requestAnimationFrame(frame);
  if (!began) began = lastFrame = now;
  t0now = now - began;
  if (scrollY === lastScroll && paused && t0now > 1300) return;
  if (!paused) clock += Math.min(now - lastFrame, 60) / 1000;
  lastFrame = now;
  lastScroll = scrollY;
  const before = cam;
  cam = Math.round(scrollY) / P;
  const moved = cam - before;
  speed += (clamp(Math.abs(moved) / 9) - speed) * 0.08;
  if (Math.abs(moved) > 0.2) look = Math.sign(moved);
  const ground = mark.ground - cam;
  view = { t: clock, cam, ground, W, H, mark, small, ctx, rect, put, line, far };
  drawBackground();
  drawSpace(clock);
  if (cam < mark.rain.top) drawOrbit(view);
  drawLetters();
  drawWeather(clock, ground);
  if (ground > 0) drawSky(view);
  drawCity(clock, ground);
  drawStreet(view);
  drawUnderground(clock, ground);
  drawPerches(view);
  drawPerson(clock, ground);
  drawAltitude();
}

let size = "", stopped = false;
const relayout = () => {
  const next = [innerWidth, innerHeight, document.documentElement.scrollHeight].join();
  if (next === size) return;
  layout();
  size = [innerWidth, innerHeight, document.documentElement.scrollHeight].join();
  lastScroll = -1;
};
const watch = new ResizeObserver(relayout);
function begin() {
  if (stopped) return;
  relayout();
  watch.observe(document.body);
  addEventListener("resize", relayout);
  ride = requestAnimationFrame(frame);
}
// The name is built from the font, so wait for it on a first visit.
const FONT = '20px "Jersey 10"';
if (document.fonts.check(FONT, "Tattvam")) begin();
else document.fonts.load(FONT, "Tattvam").catch(() => {}).then(begin);

return {
  pause(value) { paused = value; lastScroll = -1; },
  stop() {
    stopped = true;
    cancelAnimationFrame(ride);
    watch.disconnect();
    removeEventListener("resize", relayout);
  },
};
}
