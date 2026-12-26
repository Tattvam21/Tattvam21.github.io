// Everything that moves on its own in the pixel world: planets, planes, birds,
// traffic and cave creatures. `w` is the current view, made fresh each frame:
// { t, cam, ground, W, H, mark, small, rect, put, line, far }.
import * as art from "./sprites.js";
const { hash } = art;

const loop = (v, n) => ((v % n) + n) % n;
const step = (t, speed, n = 2) => Math.floor(t * speed) % n;
const seen = (w, y, h) => y < w.H && y + h > 0;

/* ---------- Orbit ---------- */
const moon = art.ball(25, "#FFF6DC", "#E3D9C8", "#8C83A6", [[-0.35, -0.3, 0.24, "#C4B8B4"], [0.2, 0.1, 0.3, "#C4B8B4"], [-0.3, 0.45, 0.17, "#C4B8B4"], [0.35, -0.5, 0.13, "#C4B8B4"], [-0.7, 0.1, 0.1, "#C4B8B4"]]);
const giant = art.ball(12, "#FFC9A3", "#E8836B", "#8C3F6E", [[0, -0.25, 0.3, "#F2A583"]]);
const teal = art.ball(6, "#B8FFF0", "#3BC9C0", "#1E5F85");

export function drawOrbit(w) {
  const { t, W, H, small, rect, far } = w;
  const put = w.put, drift = (y, f) => y - w.cam * f;
  const { lane, stage } = w.mark;
  const moonY = lane ? drift(Math.max(H * 0.45, w.mark.nameEnd + 2), 0.3) : drift(stage + 18, 0.9);
  if ((!lane || W > 310) && seen(w, moonY, 51)) put(moon, lane ? W * 0.62 : W * 0.06, moonY);
  if (lane) {
    const x = w.mark.x - 14, y = drift(H * 0.82, 0.45);
    if (seen(w, y - 6, 40)) {
      const ring = (front) => { for (let a = 0; a < 80; a++) {
        const s = Math.sin((a / 80) * 6.283), c = Math.cos((a / 80) * 6.283);
        if (s > 0 !== front) continue;
        rect(a % 9 ? "#FFE0B0" : "#C98BA8", x + 12 + c * 21, y + 12 + s * 5 - c * 4, 2, 1);
        rect("#B77A9C", x + 12 + c * 18, y + 12 + s * 4 - c * 3.4, 1, 1);
      } };
      ring(false); put(giant, x, y); ring(true);
    }
    put(teal, W * 0.55, drift(H * 0.93, 0.6));
  }
  // Shooting stars
  for (let i = 0; i < 2; i++) {
    const cycle = 6 + i * 3.5, n = Math.floor(t / cycle), q = (t % cycle) / 0.9;
    if (q > 1 || w.cam > w.mark.work.bottom) continue;
    const x = W * (0.25 + 0.6 * hash(n + i * 40)) + q * 60, y = H * 0.5 * hash(n * 3 + i) + q * 26;
    for (let s = 0; s < 16; s++) rect(s < 3 ? "#FFFFFF" : s < 9 ? "#A9C6FF" : "#4C5AA8", x - s * 2, y - s * 0.87, 2, 1);
  }
  // Tumbling rocks between orbit and the first job
  for (let i = 0; i < 7; i++) {
    const x = loop(hash(i + 60) * W + t * (2 + 3 * hash(i)), W + 20) - 10, y = far(H * (0.75 + i * 0.22), 0.8 + 0.4 * hash(i + 9));
    if (seen(w, y, 6)) put(art.rocks[i % 2], x, y + Math.sin(t + i) * 2);
  }
  // A rocket on its way up, with a flickering flame and smoke
  const life = loop(t, 19) / 11;
  if (life < 1) {
    const x = W * (small ? 0.12 : 0.9) + Math.sin(t) * 0.7 - (small ? 0 : 26), y = far(w.mark.work.top + H * 0.5, 1) - life * life * H * 2.6;
    if (seen(w, y, 90)) {
      for (let i = 0; i < 20; i++) rect(i % 3 ? "#8A93C9" : "#C9D0FF", x + 5 + Math.sin(i * 2.4 + t * 3) * (1 + i * 0.22), y + 22 + i * 3.4, i < 8 ? 3 : 2, 2);
      const f = step(t, 16, 3);
      rect("#FF5D5D", x + 3, y + 14, 6, 5 + f); rect("#FFC02E", x + 4, y + 14, 4, 4 + f); rect("#FFFFFF", x + 5, y + 14, 2, 2 + f);
      put(art.rocket, x, y);
    }
  }
}

/* ---------- Sky ---------- */
const balloons = [art.balloon("#F2494F", "#FFC02E"), art.balloon("#3FA7D6", "#7C6BF0", 12), art.balloon("#2F9E5B", "#FFE680", 10)];
let banner;
function makeBanner() {
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const text = "Available from January 2027", font = `${56 / 3}px "Jersey 10"`;
  g.font = font;
  g.canvas.width = Math.ceil(g.measureText(text).width) + 12;
  g.canvas.height = 17;
  g.font = font;
  g.fillStyle = "#000";
  g.fillText(text, 6, 12);
  const ink = g.getImageData(0, 0, g.canvas.width, 17);
  for (let i = 0; i < ink.data.length; i += 4) {
    const on = ink.data[i + 3] > 120;
    [ink.data[i], ink.data[i + 1], ink.data[i + 2], ink.data[i + 3]] = on ? [10, 14, 42, 255] : [255, 241, 220, 255];
  }
  g.putImageData(ink, 0, 0);
  g.fillStyle = "#F2494F";
  g.fillRect(0, 0, g.canvas.width, 1);
  g.fillRect(0, 16, g.canvas.width, 1);
  return g.canvas;
}
function flock(w, frames, x, y, n, k) {
  for (let i = 0; i < n; i++) {
    const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
    put(w, frames[step(w.t + hash(i + k), 7, 3)], x - row * 9, y + side * row * 5 + Math.sin(w.t * 1.5 + i) * 1.5);
  }
}
const put = (w, img, x, y) => w.put(img, x, y);

// One jagged bolt every few seconds. No full-screen flash.
function lightning(w) {
  const { t, W, H, mark, rect, line } = w, mid = w.cam + H / 2;
  if (mid < mark.rain.top - H * 0.4 || mid > mark.rain.bottom + H * 0.3) return;
  const n = Math.floor(t / 4.6), q = t % 4.6;
  if (q > 0.34) return;
  let x = W * (0.72 + 0.26 * hash(n + 3)), y = 0;
  for (let i = 0; i < 12; i++) {
    const nx = x + (hash(n * 13 + i) - 0.5) * 18, ny = y + H * 0.055;
    line("#8FC3DE", x + 1, y, nx + 1, ny);
    line(q < 0.2 ? "#FFFBE0" : "#B9CBD8", x, y, nx, ny);
    if (i === 4 || i === 7) line("#B9CBD8", nx, ny, nx + (hash(n + i) - 0.5) * 40, ny + 16);
    x = nx; y = ny;
  }
  rect("#FFFBE0", x - 1, y, 3, 2);
}

export function drawSky(w) {
  const { t, W, H, mark, far, rect, line, small } = w;
  // Airliner above the storm, wing light blinking
  const jetY = far(mark.rain.top - H * 0.34, 1), jetX = loop(t * 17, W + 140) - 70;
  if (seen(w, jetY, 12)) {
    for (let i = 0; i < 26; i++) if (i % 5 !== 4) rect(i < 12 ? "#C6D3F0" : "#7F8FC0", jetX - 4 - i * 3, jetY + 5, 3, i < 12 ? 2 : 1);
    put(w, art.plane, jetX, jetY);
    if (step(t, 2)) rect("#FF5D5D", jetX + 9, jetY + 9, 2, 1);
  }
  lightning(w);
  // Hot-air balloons at sunset
  balloons.forEach((img, i) => {
    const y = far([mark.rain.bottom + H * 0.24, mark.finance.top + H * 0.42, mark.finance.bottom + H * 0.22][i], [1, 0.9, 0.8][i]) + Math.sin(t * 0.7 + i * 2) * 3;
    const x = loop(W * [0.16, 0.86, 0.3][i] + t * [1.4, 0.4, 1][i], W + 40) - 20;
    if (!seen(w, y, 50)) return;
    put(w, img, x, y);
    if (step(t + i, 1.5, 3) === 0) rect("#FFE680", x + (img.width >> 1) - 1, y + img.height - 10, 3, 3);
  });
  // Little plane towing a banner
  const y = far(mark.finance.bottom + H * 0.17, 1) + Math.sin(t) * 2;
  if (seen(w, y - 4, 24)) {
    banner ||= makeBanner();
    const x = loop(t * 15 + W * 0.7, W + banner.width + 110) - 40;
    put(w, art.plane, x, y);
    rect("#C9D0FF", x + 28, y + (step(t, 20) ? 0 : 3), 1, 6);
    line("#5B2A5E", x, y + 5, x - 14, y + 6);
    for (let i = 0; i < banner.width; i += 3) w.ctx.drawImage(banner, i, 0, 3, 17, x - 14 - banner.width + i, y - 2 + Math.round(Math.sin(t * 5 + i * 0.09) * 1.4), 3, 17);
  }
  flock(w, art.gull, loop(t * 11, W + 90) - 20, far(mark.rain.bottom + H * 0.12, 0.9), 7, 1);
  flock(w, art.bird, W + 30 - loop(t * 9, W + 120), far(mark.ground - H * 0.62, 0.8), small ? 5 : 9, 20);
}

/* ---------- City ---------- */
export function drawTrain(w, deck) {
  // A lit metro on the bridge
  const { t, W, rect, ground } = w, x = loop(t * 26, W * 1.9) - 80;
  if (deck > ground - 2 || deck < -14) return;
  w.ctx.save();
  w.ctx.beginPath();
  w.ctx.rect(Math.round(W * 0.6) - 62, 0, 124, w.H); // it only shows on the bridge
  w.ctx.clip();
  for (let c = 0; c < 3; c++) {
    const cx = x + c * 25;
    rect("#F2F5FF", cx, deck - 9, 24, 8); rect("#7C6BF0", cx, deck - 3, 24, 1); rect("#33194A", cx + 2, deck - 1, 20, 1);
    for (let i = 0; i < 4; i++) rect("#FFD67A", cx + 2 + i * 5, deck - 8, 4, 3);
  }
  w.ctx.restore();
}
const rooftop = [art.tankOf("#33194A"), art.tankOf("#7E3B6C")];
export function drawRoof(w, b, l, top) {
  if (b.roof === 0 && b.w > 13 && l) put(w, rooftop[l === 2 ? 0 : 1], b.x + 2, top - 6);
  if (b.roof === 2 && l && step(w.t + hash(b.k), 1.2)) w.rect("#FF5D5D", b.x + (b.w >> 1), top - 9, 1, 2);
  if (b.roof === 3 && l === 2 && hash(b.k + 3) > 0.35 && b.w > 14) put(w, art.cat[step(w.t + hash(b.k) * 4, 1.6)], b.x + 1, top - 12);
}
const back = [art.bus, art.car, art.auto].map(art.flip);
export function drawStreet(w) {
  const { t, W, ground, rect } = w;
  if (ground < -4 || ground - 16 > w.H) return;
  for (let x = 14, i = 0; x < W; x += 46, i++) {
    put(w, art.tree, x, ground - 13);
    put(w, art.lamp, x + 24, ground - 13);
    rect("#FFE9A8", x + 25, ground - 12, 3, 1);
  }
  art.walkers.forEach((frames, i) => {
    const speed = 4 + 2.5 * hash(i + 2), x = loop(hash(i * 5) * W + t * speed, W + 30) - 15;
    put(w, frames[step(t, speed * 0.9)], x, ground - 12);
    if (i === 1) { put(w, art.dog[step(t, 6)], x + 13, ground - 6); w.line("#F2F5FF", x + 7, ground - 6, x + 14, ground - 5); }
  });
}
export function drawTraffic(w) {
  const { t, W, ground } = w;
  if (ground < -14 || ground - 4 > w.H) return;
  [[back[0], 13, 0], [back[1], 21, 0.4], [back[2], 16, 0.75]].forEach(([img, v, at]) => put(w, img, W + 40 - loop(at * (W + 80) + t * v, W + 80), ground - img.height + 2));
  [[art.auto, 14, 0], [art.scooter, 22, 0.3], [art.bus, 12, 0.55], [art.car, 24, 0.85]].forEach(([img, v, at]) => put(w, img, loop(at * (W + 90) + t * v, W + 90) - 45, ground - img.height + 6));
}

/* ---------- Underground ---------- */
export function drawCave(w) {
  const { t, W, H, cam, ground, mark, rect, line } = w;
  if (ground > H) return;
  // Roots under the street
  for (let i = 0; i < W / 23; i++) {
    let x = i * 23 + hash(i) * 14, y = ground + 9;
    for (let s = 0; s < 6 + hash(i + 4) * 8 && seen(w, y, 4); s++) { const nx = x + (hash(i * 9 + s) - 0.5) * 5; line("#7A4A5E", x, y, nx, y + 3); x = nx; y += 3; }
  }
  // A pipe with a leak
  const pipe = ground + 20;
  if (seen(w, pipe, 60)) {
    rect("#4E6A8E", 0, pipe, W * 0.3, 5); rect("#8FB0D0", 0, pipe + 1, W * 0.3, 1); rect("#2E4468", 0, pipe + 4, W * 0.3, 1);
    for (let x = 12; x < W * 0.3; x += 26) rect("#6F8FB5", x, pipe - 1, 3, 7);
    rect("#6F8FB5", W * 0.3 - 2, pipe - 1, 4, 7);
    const q = loop(t, 1.4) / 1.4;
    rect("#8FD3F5", W * 0.3 + 3, pipe + 4 + q * q * 30, 1, 2);
    if (q > 0.93) rect("#8FD3F5", W * 0.3 + 1, pipe + 33, 5, 1);
  }
  const bones = ground + 24;
  if (seen(w, bones, 14)) put(w, art.fossil, W * (w.small ? 0.08 : 0.42), bones);
  // Mine cart on its rails, in the first gap below the persona project
  const rail = mark.persona.bottom + (mark.more.top - mark.persona.bottom) * 0.6 - cam;
  if (seen(w, rail - 10, 24)) {
    rect("#0D0A1C", 0, rail - 20, W, 24);
    rect("#8E6AA3", 0, rail, W, 1);
    for (let x = 0; x < W; x += 7) rect("#6B3A22", x, rail + 1, 4, 2);
    for (let x = 22; x < W; x += 70) { rect("#6B3A22", x, rail - 20, 3, 20); rect("#8A4A2E", x - 3, rail - 20, 9, 2); rect(step(t + x, 5) ? "#FFC02E" : "#FF9E40", x + 5, rail - 14, 2, 3); }
    put(w, art.cart, loop(t * 20, W + 40) - 20, rail - 9 + (step(t, 9) ? 0 : 0.5));
  }
  // Bats circle in the last gaps
  for (let i = 0; i < 7; i++) {
    const y = [mark.more.bottom + 12, mark.skills.bottom + 18][i % 2] - cam + Math.sin(t * 2.3 + i * 2) * 8;
    if (seen(w, y, 6)) put(w, art.bat[step(t + i * 0.3, 8)], loop(hash(i + 31) * W + t * (12 + i * 2) * (i % 2 ? 1 : -1), W + 20) - 10, y);
  }
  // Fireflies drift everywhere below
  for (let i = 0; i < 26; i++) {
    const y = loop(hash(i + 80) * H * 1.4 - cam * 0.9, H * 1.4);
    if (y < ground + 12 || Math.sin(t * 1.7 + i * 2.1) < 0) continue;
    rect(i % 3 ? "#6BFFD0" : "#FFD67A", hash(i * 3 + 80) * W + Math.sin(t * 0.8 + i) * 7, y + Math.cos(t + i) * 4);
  }
}

export function drawServerRoom(w, room, floor) {
  const { t, W, rect, mark, small } = w;
  for (let x = 26; x < W; x += 58) { // hanging lamps
    rect("#4C335C", x, room + 1, 1, 7); rect("#FFC02E", x - 3, room + 8, 7, 2); rect("#FFF6C9", x - 2, room + 10, 5, 1);
  }
  const desk = mark.x - 62;
  if (!small) { // robot patrols between the racks and the desk
    const from = W * 0.42, span = Math.max(20, desk - 20 - from), q = loop(t * 9, span * 2), x = from + (q < span ? q : span * 2 - q);
    put(w, art.robot[step(t, 1.5)], x, floor - 15);
    put(w, art.catAsleep, W * 0.36, floor - 6);
    const z = loop(t, 3) / 3;
    rect("#C9D0FF", W * 0.36 + 3 + z * 5, floor - 10 - z * 10, 3, 1); rect("#C9D0FF", W * 0.36 + 4 + z * 5, floor - 9 - z * 10, 1, 1); rect("#C9D0FF", W * 0.36 + 3 + z * 5, floor - 8 - z * 10, 3, 1);
  }
  put(w, art.plant, desk - 12, floor - 9);
  // Code being typed on the screen, and a steaming cup
  for (let i = 0; i < 5; i++) {
    const n = Math.floor(t * 9) - i * 11, len = Math.max(0, Math.min(10, loop(n, 66)));
    rect(["#6BFFD0", "#FFC02E", "#B9AEFF", "#6BFFD0", "#FF8E8E"][i], desk + 6 + (i % 2) * 2, floor - 14 + i, len * (0.55 + 0.4 * hash(i)), 1);
  }
  rect("#F2494F", desk + 1, floor - 9, 3, 3);
  rect("#C9D0FF", desk + 1 + Math.sin(t * 3), floor - 12, 1, 1); rect("#C9D0FF", desk + 2 + Math.sin(t * 3 + 1), floor - 14, 1, 1);
}

/* ---------- Creatures that sit on the boxes ---------- */
export function drawPerches(w) {
  const { t, mark, cam } = w;
  const sit = (box, at, img) => { const y = box.top - cam - img.height - 0.8; if (seen(w, y, img.height)) put(w, img, box.left + box.width * at, y); };
  sit(mark.work, 0.86, art.alien[step(t, 2.5)]);
  sit(mark.rain, 0.8, art.wetBird);
  sit(mark.finance, 0.84, art.cat[step(t, 1.6)]);
  sit(mark.persona, 0.7, art.mushrooms[0]); sit(mark.persona, 0.78, art.mushrooms[1]);
  sit(mark.cards, 0.6, art.chest); sit(mark.cards, 0.9, art.mushrooms[1]);
  sit(mark.skills, 0.88, art.mushrooms[0]);
}
