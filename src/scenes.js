// Small looping pictures that show what each project does. Each one draws a
// 128 by 84 pixel frame for the time `t`, in seconds.
import { drawFigure } from "./person.js";
import { hash } from "./sprites.js";

export const SIZE = [128, 84];
const ease = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

function kit(g) {
  const box = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const frame = (c, x, y, w, h) => { box(c, x, y, w, 1); box(c, x, y + h - 1, w, 1); box(c, x, y, 1, h); box(c, x + w - 1, y, 1, h); };
  const face = (x, y, hair, skin, top, talk, t) => {
    box(top, x + 1, y + 15, 16, 7); box(top, x + 3, y + 13, 12, 3);
    box(skin, x + 3, y + 3, 12, 11); box(hair, x + 2, y, 14, 5); box(hair, x + 2, y + 3, 2, 6); box(hair, x + 14, y + 3, 2, 6);
    const blink = (t + x) % 3.3 < 0.13;
    box("#1A1020", x + 6, y + 7, 2, blink ? 1 : 3); box("#1A1020", x + 11, y + 7, 2, blink ? 1 : 3);
    box("#7A2A3A", x + 7, y + 11, 4, talk && Math.floor(t * 8) % 2 ? 2 : 1);
  };
  const tick = (c, x, y) => [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]].forEach(([a, b]) => box(c, x + a, y + b, 1, 2));
  return { box, frame, face, tick };
}

// Records pass a scanner. Odd ones are lifted out for a person to check.
function records(g, t) {
  const { box, frame, face } = kit(g);
  box("#10153C", 0, 0, 128, 84);
  for (let i = 0; i < 9; i++) box("#1C2358", i * 15, 0, 1, 84);
  box("#5D68A8", 0, 62, 128, 3); box("#2A3270", 0, 65, 128, 9);
  for (let x = -((t * 14) % 8); x < 128; x += 8) box("#8E9AD6", x, 62, 4, 1);
  for (let x = 6; x < 128; x += 24) { box("#8E9AD6", x, 67, 5, 5); box("#2A3270", x + 2, 69); }
  const gap = 26, move = t * 14, first = Math.floor(move / gap);
  for (let i = first - 5; i <= first + 1; i++) {
    const x = move - i * gap - 18, odd = ((i % 4) + 4) % 4 === 2, past = x > 52;
    if (x < -20 || x > 128) continue;
    const up = odd ? ease((x - 60) / 22) * 26 : 0;
    const y = 41 - up;
    box("#F2F5FF", x, y, 15, 20); box("#C6CDE8", x + 14, y, 1, 20);
    for (let l = 0; l < 5; l++) box(odd && l === 2 ? "#F2494F" : "#9AA6CF", x + 2, y + 3 + l * 3, odd && l === 2 ? 11 : 6 + hash(i * 5 + l) * 5, 1);
    if (past) { box(odd ? "#F2494F" : "#2F9E5B", x + 9, y - 3, 8, 8); if (odd) { box("#FFF", x + 12, y - 2, 2, 4); box("#FFF", x + 12, y + 3, 2, 1); } else { box("#FFF", x + 11, y + 1); box("#FFF", x + 12, y + 2); box("#FFF", x + 13, y + 1); box("#FFF", x + 14, y); } }
  }
  g.globalAlpha = 0.25 + 0.12 * Math.sin(t * 6); box("#6BFFD0", 45, 30, 9, 32); g.globalAlpha = 1;
  box("#FFC02E", 39, 20, 21, 10); box("#C98412", 39, 28, 21, 2); box("#10153C", 42, 23, 15, 3); box("#6BFFD0", 42 + ((t * 9) % 13), 23, 2, 3);
  box("#C98412", 39, 30, 2, 32); box("#C98412", 58, 30, 2, 32);
  frame("#5D68A8", 92, 3, 34, 28); face(100, 8, "#2B1B26", "#D19A6B", "#3FA7D6", false, t);
}

// Three satellite pictures over time become a heatmap and a chance of rain.
function rain(g, t) {
  const { box, frame } = kit(g);
  box("#0B1E2A", 0, 0, 128, 84);
  const cycle = t % 7, storm = (x, y, k) => {
    const a = 11 + k * 3.4, b = 13 - k * 1.2, d = Math.hypot(x - a, y - b), turn = Math.atan2(y - b, x - a);
    return Math.max(0, 1 - d / (8 + k * 2)) + 0.22 * Math.sin(turn * 3 + d * 0.8 - t * 1.6) * (d < 12 ? 1 : 0.4);
  };
  for (let k = 0; k < 3; k++) {
    const x = 5 + k * 6, y = 6 + k * 13, on = cycle > k * 0.7;
    for (let v = 0; v < 24; v++) for (let u = 0; u < 24; u++) {
      const s = storm(u, v, k), land = Math.sin(u * 0.4) * 4 + 17 < v;
      box(!on ? "#122C3B" : s > 0.62 ? "#FFFFFF" : s > 0.4 ? "#B9CBD8" : s > 0.2 ? "#6E93AC" : land ? "#24564E" : "#173F5C", x + u, y + v);
    }
    frame(on ? "#D6F0FF" : "#2C5368", x - 1, y - 1, 26, 26);
  }
  // The network: three layers lighting up in turn
  const go = ease((cycle - 2) / 1.6);
  [[8, 8], [6, 6], [4, 4]].forEach(([n, s], l) => {
    const x = 50 + l * 10;
    for (let i = 0; i < n; i++) {
      const lit = go * 3 > l && hash(Math.floor(t * 6) + i * 7 + l * 31) > 0.35;
      box(lit ? "#6BFFD0" : "#245A5C", x, 42 - n * 3 + i * 6, 5, 4);
      if (l < 2 && lit) box("#2C8E86", x + 6, 43 - n * 3 + i * 6, 3, 1);
    }
  });
  const hot = ease((cycle - 3.6) / 1);
  for (let v = 0; v < 36; v++) for (let u = 0; u < 36; u++) {
    const s = storm(u / 1.5, v / 1.5, 2), shown = u / 36 < hot;
    box(!shown ? "#122C3B" : s > 0.62 ? "#F2494F" : s > 0.42 ? "#FF9E40" : s > 0.24 ? "#FFE066" : s > 0.08 ? "#3BC9C0" : "#1E4F9E", 86 + u, 8 + v);
  }
  frame("#D6F0FF", 85, 7, 38, 38);
  frame("#D6F0FF", 85, 52, 38, 8); box("#122C3B", 86, 53, 36, 6);
  const level = 0.82 * ease((cycle - 4.2) / 1);
  for (let i = 0; i < 12; i++) if (i / 12 < level) box(i < 5 ? "#6BFFD0" : i < 8 ? "#FFC02E" : "#F2494F", 87 + i * 3, 54, 2, 4);
  if (level > 0.7) { box("#B9CBD8", 97, 66, 14, 5); box("#D6F0FF", 99, 64, 8, 3); for (let i = 0; i < 4; i++) box("#8FC3DE", 98 + i * 4, 72 + ((t * 14 + i * 3) % 9), 1, 3); }
}

// A spoken question becomes a checked report, then waits for a stamp.
function finance(g, t) {
  const { box, frame, tick } = kit(g);
  box("#241038", 0, 0, 128, 84);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) box(hash(i * 3 + j + Math.floor(t / 3 + i)) > 0.6 ? "#6E4470" : "#2E1746", 3 + i * 16, 4 + j * 13, 9, 8);
  box("#5B2A5E", 0, 70, 128, 3); box("#3B1D4A", 0, 73, 128, 11);
  const c = t % 9, listening = c < 1.8;
  g.drawImage(drawFigure(t, { zone: "landed", speed: 0, look: 1 }), 14, 36, 40, 52, -2, 20, 40, 52);
  for (let i = 0; i < 7; i++) { const h = listening ? 3 + Math.abs(Math.sin(t * 9 + i * 1.3)) * 11 : 2; box(listening ? "#6BFFD0" : "#5E4A78", 38 + i * 3, 38 - h / 2, 2, h); }
  // Three helpers pass the work along
  ["#3FA7D6", "#FFC02E", "#2F9E5B"].forEach((ink, i) => {
    const on = c > 1.8 + i * 0.9 && c < 2.9 + i * 0.9, y = 9 + i * 20 - (on ? Math.abs(Math.sin(t * 10)) * 2 : 0);
    box("#E9E2F5", 62, y, 14, 9); box("#1A1020", 64, y + 2, 10, 5);
    box(on ? ink : "#6F5A86", 66, y + 3, 2, 3); box(on ? ink : "#6F5A86", 70, y + 3, 2, 3);
    box(ink, 64, y + 10, 10, 5); box("#E9E2F5", 68, y - 3, 1, 3); box(on ? "#F2494F" : "#6F5A86", 67, y - 4, 3, 1);
  });
  // The report writes itself, gets its checks, then a person stamps it
  box("#FFF1DC", 86, 8, 36, 56); box("#D9BFB9", 121, 8, 1, 56);
  box("#A8324A", 90, 12, 18, 3);
  for (let i = 0; i < 7; i++) { const n = ease((c - 2.4 - i * 0.3) / 0.3); box("#8C7A9A", 90, 19 + i * 4, n * (12 + hash(i) * 12), 1); if (c > 4.9 + i * 0.13) tick("#2F9E5B", 114, 16 + i * 4); }
  const drop = ease((c - 6.5) / 0.3), lift = ease((c - 7.1) / 0.5);
  if (c > 6.8) { frame("#2F9E5B", 94, 48, 21, 12); frame("#2F9E5B", 95, 49, 19, 10); tick("#2F9E5B", 101, 51); }
  if (c > 6 && c < 7.8) { const y = 20 + drop * 26 - lift * 40; box("#6B3A22", 101, y - 12, 7, 9); box("#A9683A", 101, y - 12, 2, 9); box("#6B3A22", 96, y - 3, 17, 4); }
}

// Three personas take turns, and useful facts are filed on the shelf.
function persona(g, t) {
  const { box, frame, face } = kit(g);
  box("#160C26", 0, 0, 128, 84);
  const turn = Math.floor(t / 3) % 3, c = t % 3;
  [["#51323C", "#E0AE84", "#D64FA0", "#FFC5E6"], ["#1D1220", "#B9825A", "#3F4C8F", "#A9C6FF"], ["#7A3B2A", "#D19A6B", "#2F9E5B", "#A8F0C8"]].forEach(([hair, skin, top, tint], i) => {
    const x = 5 + i * 42, on = i === turn;
    box(on ? "#3A2858" : "#21143A", x, 24, 34, 28); frame(on ? "#FFC02E" : "#4C335C", x - 1, 23, 36, 30);
    face(x + 8, 28 - (on ? Math.abs(Math.sin(t * 5)) : 0), hair, skin, top, on, t);
    if (i !== 1) { box(hair, x + 9, 31, 2, 15); box(hair, x + 23, 31, 2, 15); }
    if (i === 1) { box("#F2F5FF", x + 13, 34, 4, 1); box("#F2F5FF", x + 18, 34, 4, 1); box("#F2F5FF", x + 17, 35, 1, 1); }
    if (on) {
      box("#F2F5FF", x + 1, 3, 32, 15); box("#F2F5FF", x + 14, 18, 4, 2); box("#F2F5FF", x + 15, 20, 2, 1);
      for (let l = 0; l < 3; l++) box("#7C6BF0", x + 4, 6 + l * 4, Math.max(0, Math.min(1, c * 1.6 - l)) * [24, 20, 13][l], 2);
    }
    // Memory shelf: every persona keeps its own
    box("#4C335C", x - 1, 76, 36, 2);
    for (let m = 0; m < 5; m++) if (m < 3 + (i < turn ? 1 : 0)) { box(tint, x + 2 + m * 6, 69, 5, 7); box(top, x + 2 + m * 6, 71, 5, 2); }
    if (on && c > 1.7) { const q = ease((c - 1.7) / 1); box(tint, x + 14 + q * 6, 53 + q * 16, 5, 7); box(top, x + 14 + q * 6, 55 + q * 16, 5, 2); }
  });
}

// Four law books are searched and an answer is written with its section marked.
// The check lets it through, or, every other time, refuses it.
function legal(g, t) {
  const { box, frame, tick } = kit(g);
  box("#10153C", 0, 0, 128, 84);
  for (let i = 0; i < 6; i++) box("#1C2358", 0, i * 15, 128, 1);
  box("#6B3A22", 0, 74, 128, 3); box("#3A2230", 0, 77, 128, 7);
  const c = t % 8, refused = Math.floor(t / 8) % 2 === 1, sweep = Math.min(3, Math.floor(c / 0.6)), searching = c < 2.4;
  const found = refused ? -1 : 2;
  [["#A8324A", 44], ["#2F6E9E", 38], ["#2F9E5B", 47], ["#C98412", 40]].forEach(([ink, h], i) => {
    const x = 5 + i * 11, up = (searching && sweep === i) || (!searching && found === i) ? 4 : 0, y = 74 - h - up;
    box(ink, x, y, 10, h); box("#0A0E2A", x + 9, y, 1, h); box("#F2F5FF", x + 2, y + 5, 5, 7); box(ink, x + 3, y + 7, 3, 1); box(ink, x + 3, y + 9, 3, 1);
    box("#FFC02E", x, y + h - 8, 9, 1); box("#FFC02E", x, y + h - 5, 9, 1);
  });
  if (searching) {
    const x = 6 + ease(c / 2.4) * 33, y = 13;
    g.globalAlpha = 0.22; box("#FFE066", x - 1, y + 9, 11, 52); g.globalAlpha = 1;
    frame("#F2F5FF", x, y - 2, 10, 10); box("#6BFFD0", x + 2, y, 6, 6); box("#F2F5FF", x + 9, y + 7, 2, 2); box("#F2F5FF", x + 11, y + 9, 3, 3);
  }
  // Pieces of law travel to the page
  for (let i = 0; i < 4; i++) { const q = (c - 1.6 - i * 0.25) / 0.8; if (q > 0 && q < 1) { box("#FFF1DC", 44 + q * 26, 40 - Math.sin(q * 3.14) * 16, 7, 5); box("#8C7A9A", 45 + q * 26, 42 - Math.sin(q * 3.14) * 16, 5, 1); } }
  box("#FFF1DC", 72, 7, 48, 61); box("#D9BFB9", 119, 7, 1, 61); box("#2A3270", 76, 11, 24, 3);
  for (let i = 0; i < 6; i++) {
    const n = ease((c - 2.6 - i * 0.3) / 0.3), long = 16 + hash(i + 3) * 8;
    box("#8C7A9A", 76, 19 + i * 5, n * long, 1);
    if (n === 1) box(refused && c > 5 ? "#F2494F" : "#FFC02E", 78 + long, 17 + i * 5, 9, 4);
  }
  // The check reads down the page, then decides
  if (c > 4.4 && c < 5.4) { g.globalAlpha = 0.5; box("#6BFFD0", 72, 14 + (c - 4.4) * 36, 48, 2); g.globalAlpha = 1; }
  if (c > 5.4) {
    const ink = refused ? "#F2494F" : "#2F9E5B", s = c < 5.55 ? 1 : 0;
    frame(ink, 85 - s, 51 - s, 22 + s * 2, 14 + s * 2); frame(ink, 86, 52, 20, 12);
    if (refused) for (let i = 0; i < 7; i++) { box(ink, 92 + i, 55 + i, 2, 1); box(ink, 98 - i, 55 + i, 2, 1); } else tick(ink, 93, 55);
  }
}

// A manager's question becomes a query, and the database answers with a chart.
// Every other time the query is unsafe, and is stopped at the gate.
function retail(g, t) {
  const { box, frame, face, tick } = kit(g);
  const c = t % 8, unsafe = Math.floor(t / 8) % 2 === 1, ink = unsafe ? "#F2494F" : "#3FA7D6";
  const cross = (x, y) => { for (let i = 0; i < 7; i++) { box("#F2494F", x + i, y + i, 2, 1); box("#F2494F", x + 6 - i, y + i, 2, 1); } };
  box("#14303E", 0, 0, 128, 84);
  for (let i = 0; i < 16; i++) { const ink = i % 2 ? "#FFF1DC" : "#F2494F"; box(ink, i * 8, 0, 8, 7); box(ink, i * 8 + 1, 7, 6, 2); }
  // The manager at the counter
  face(8, 45, "#1D1220", "#B9825A", "#2F9E5B", c < 1.6, t);
  box("#A9683A", 0, 66, 128, 3); box("#6B3A22", 0, 69, 128, 15);
  for (let i = 0; i < 8; i++) box("#8A4A2C", i * 16 + 3, 72, 10, 9);
  if (c > 0.3) {
    box("#F2F5FF", 4, 16, 34, 21); box("#F2F5FF", 14, 37, 5, 3); box("#F2F5FF", 14, 40, 2, 2);
    for (let i = 0; i < 3; i++) box(ink, 8, 21 + i * 5, ease((c - 0.4 - i * 0.35) / 0.35) * [25, 18, 22][i], 2);
  }
  // The database, behind its gate
  const busy = !unsafe && c > 2.7 && c < 3.6;
  box("#2A3270", 60, 30, 20, 36);
  for (let i = 0; i < 3; i++) { box("#5D68A8", 60, 30 + i * 12, 20, 3); box("#8E9AD6", 62, 29 + i * 12, 16, 2); box(busy && Math.floor(t * 8) % 3 === i ? "#FFC02E" : "#6BFFD0", 74, 37 + i * 12, 2, 2); }
  const stopped = unsafe && c > 2.3;
  box(stopped ? "#F2494F" : "#FFC02E", 50, 26, 3, unsafe || c < 2 || c > 3 ? 40 : 12);
  const q = ease((c - 1.6) / 0.9), x = 38 + q * (unsafe ? 4 : 24) - (stopped ? ease((c - 2.5) / 0.4) * 10 : 0);
  if (c > 1.6 && c < (unsafe ? 3.1 : 2.7)) { box(ink, x, 46, 8, 6); box("#F2F5FF", x + 2, 48, 4, 1); }
  // The screen: one bar for each region, or nothing at all
  box("#0A0E2A", 87, 15, 38, 45); frame(stopped ? "#F2494F" : "#F2F5FF", 87, 15, 38, 45); box("#8E9AD6", 103, 60, 6, 6);
  if (!unsafe) {
    [[27, "#FFC02E"], [25, "#3FA7D6"], [15, "#F2494F"], [14, "#2F9E5B"]].forEach(([h, ink], i) => { const n = Math.round(ease((c - 3.6 - i * 0.25) / 0.5) * h); box(ink, 91 + i * 8, 56 - n, 6, n); });
    if (c > 5.4) { box("#2F9E5B", 109, 18, 13, 11); tick("#F2F5FF", 112, 20); }
  } else if (c > 2.9) cross(102, 33);
}
export const scenes = { records, rain, finance, persona, legal, retail };
