// The parachutist. Drawn part by part so each piece can move on its own, and
// dressed for wherever they are: orbit, storm, city, underground, landed.
const WIDE = 66, TALL = 92, CX = 33;
const INKS = {
  outline: "#120C1F", skin: "#D19A6B", skinDark: "#A96F48", blush: "#D97B62", hair: "#2B1B26", hairLight: "#573645",
  red: "#F2494F", redLight: "#FF7D72", redDark: "#B22A45", cream: "#FFF1DC", creamLight: "#FFFFFF", creamDark: "#D9BFB9", inside: "#6B1F3A",
  cord: "#D5DAF2", strap: "#31284A", gold: "#FFC02E", pants: "#2F3C78", pantsDark: "#1F2857", shoe: "#F6F7FF", sole: "#F2494F",
};
const C = INKS;
const TOPS = { // light, main, dark
  hoodie: ["#7FD0F0", "#3FA7D6", "#2676A3"],
  suit: ["#FFFFFF", "#DCE3F6", "#9AA6CF"],
  rain: ["#FFE680", "#FFC02E", "#D08A14"],
};

const board = () => Object.assign(document.createElement("canvas"), { width: WIDE, height: TALL }).getContext("2d");
const g = board(), shade = board(), out = board();

const box = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function rope(c, x0, y0, x1, y1, thick = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) box(c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, thick, thick);
}

function canopy(t, breath) {
  const rx = 27 + breath, ry = 21 - breath * 0.6, base = 24;
  // The dark inside shows under the front edge.
  for (let x = -Math.floor(rx); x <= rx; x++) {
    const dip = Math.sqrt(1 - (x / (rx + 0.5)) ** 2);
    box(C.inside, CX + x, base - 2, 1, 2 + Math.round(dip * 3));
  }
  for (let y = 3; y <= base; y++) {
    const half = rx * Math.sqrt(Math.max(0, 1 - ((base - y) / ry) ** 2));
    for (let x = -Math.floor(half); x <= half; x++) {
      const round = Math.asin(Math.max(-1, Math.min(1, x / (half + 0.5)))) / Math.PI + 0.5; // 0 to 1 around the dome
      const gore = Math.min(6, Math.floor(round * 7)), inGore = round * 7 - gore;
      const scallop = Math.sin(Math.PI * inGore) * 2.6;
      if (y > base + 1 - scallop) continue;
      const red = gore % 2 === 0;
      let tone = red ? C.red : C.cream;
      const light = round + (base - y) / 80 + ((x + y) & 1 ? 0.03 : 0);
      if (light < 0.38 && round > 0.12 && y < base - 4) tone = red ? C.redLight : C.creamLight;
      if (light > 0.86 || inGore < 0.09) tone = red ? C.redDark : C.creamDark;
      box(tone, CX + x, y);
    }
  }
  box(C.gold, CX - 2, 2, 5, 1);
  box(C.gold, CX - 1, 1, 3, 1);
  // Cords gather at the hands
  [-25, -17, -9].forEach((x, i) => {
    rope(C.cord, CX + x, base + (i ? 2 : 1), CX - 11, 46);
    rope(C.cord, CX - x, base + (i ? 2 : 1), CX + 11, 46);
  });
}

function legs(t, speed, landed, suit) {
  const y = 71, C = suit ? { ...INKS, pants: "#DCE3F6", pantsDark: "#9AA6CF" } : INKS;
  if (landed) {
    box(C.pants, CX - 6, y, 5, 11); box(C.pants, CX + 1, y, 5, 11);
    box(C.pantsDark, CX - 2, y + 2, 1, 9); box(C.pantsDark, CX + 5, y, 1, 11);
    for (const x of [-7, 1]) { box(C.shoe, CX + x, y + 11, 7, 3); box(C.sole, CX + x, y + 14, 7, 1); box(C.gold, CX + x + 3, y + 11, 2, 1); }
    return;
  }
  const kick = Math.sin(t * (2.2 + speed * 7)) * (1.6 + speed * 2.5);
  [[-6, kick], [1, -kick]].forEach(([x, k]) => {
    const knee = CX + x + k * 0.4, foot = CX + x + k, lift = Math.abs(k) > 1.5 && k < 0 ? 1 : 0;
    for (let i = 0; i < 5; i++) box(C.pants, knee, y + i, 5);
    for (let i = 5; i < 10 - lift; i++) box(C.pants, knee + ((foot - knee) * (i - 4)) / 5, y + i, 5);
    box(C.pantsDark, knee + 4, y, 1, 5);
    box(C.pantsDark, knee, y + 5, 4);
    box(C.shoe, foot - 1, y + 10 - lift, 7, 3);
    box(C.sole, foot - 1, y + 13 - lift, 7);
    box(C.gold, foot + 2, y + 10 - lift, 2);
  });
}

function scarf(t, speed) {
  // A ribbon that streams upward the faster they fall
  for (let i = 0; i < 13; i++) {
    const wave = Math.sin(t * (4 + speed * 8) - i * 0.7) * (0.6 + i * 0.16);
    const x = CX + 6 + i * (1.05 - speed * 0.35), y = 57 + i * (0.55 - speed * 1.7) + wave;
    box(i % 4 === 3 ? C.cream : C.redDark, x, y, 2, 3);
    box(i % 4 === 3 ? C.creamLight : C.red, x, y, 2, 1);
  }
}

function torso(top, t) {
  const [light, main, dark] = TOPS[top];
  box(C.strap, CX - 10, 60, 3, 9); box(C.strap, CX + 7, 60, 3, 9); // backpack behind
  box(main, CX - 7, 58, 14, 14);
  box(light, CX - 7, 58, 2, 12);
  box(dark, CX + 5, 58, 2, 14);
  box(dark, CX - 7, 71, 14, 1);
  if (top === "suit") {
    box("#2E57C9", CX - 4, 64, 8, 5); box("#6BFFD0", CX - 3, 65); box("#FF5D5D", CX - 1, 65); box(C.gold, CX + 1, 65); box("#A9C6FF", CX - 3, 67, 6);
  } else {
    box(dark, CX - 1, 59, 1, 12);                          // zip
    box(dark, CX - 5, 67, 3, 1); box(dark, CX + 2, 67, 3, 1); // pockets
    box(C.creamLight, CX - 3, 60, 1, 4); box(C.creamLight, CX + 2, 60, 1, 5); // hood strings
  }
  box(C.strap, CX - 6, 58, 2, 8); box(C.strap, CX + 4, 58, 2, 8);
  box(C.strap, CX - 7, 65, 14, 1);
  box(C.gold, CX - 1, 64, 3, 3); box("#B97A12", CX, 65);
}

function arm(side, top, pose, t) {
  const [light, main, dark] = TOPS[top];
  const tone = side < 0 ? main : dark, sx = CX + side * 7 - (side > 0 ? 0 : 3);
  let hand = [CX + side * 11 - 2, 44];
  if (pose === "wave") hand = [CX + side * (13 + Math.sin(t * 7) * 3), 47];
  if (pose === "down") hand = [CX + side * 11 - 1, 69];
  const elbow = pose === "down" ? [sx + side * 2, 64] : [CX + side * 11 - 1, 55];
  rope(tone, sx, 59, elbow[0], elbow[1], 4);
  rope(tone, elbow[0], elbow[1], hand[0], hand[1] + (pose === "down" ? -2 : 3), 4);
  if (side < 0) rope(light, elbow[0], elbow[1], hand[0], hand[1] + (pose === "down" ? -2 : 3), 1);
  const glove = top === "suit" ? "#F2494F" : C.skin;
  box(glove, hand[0], hand[1], 4, 4);
  box(top === "suit" ? "#B22A45" : C.skinDark, hand[0], hand[1] + 3, 4, 1);
  if (pose === "wave") box(glove, hand[0] + (side > 0 ? -1 : 4), hand[1] + 1, 1, 2);
}

function head(gear, t, speed, look) {
  const y = 41;
  box(C.skinDark, CX - 3, 55, 6, 4); // neck
  // Face
  box(C.skin, CX - 8, y + 4, 16, 9); box(C.skin, CX - 7, y + 13, 14, 1); box(C.skin, CX - 5, y + 14, 10, 1);
  box(C.skinDark, CX + 7, y + 5, 1, 8); box(C.skinDark, CX - 5, y + 14, 10, 1);
  // Eyes follow the scroll, and blink
  const blink = t % 3.7 < 0.13;
  for (const x of [-5, 2]) {
    if (blink) { box(C.hair, CX + x, y + 9, 3, 1); continue; }
    box("#FFFFFF", CX + x, y + 7, 3, 4);
    box(C.outline, CX + x + 1, y + 7 + (look > 0 ? 1 : 0), 2, 3);
    box("#FFFFFF", CX + x + 1, y + 7 + (look > 0 ? 1 : 0));
  }
  box(C.hair, CX - 5, y + 5, 3); box(C.hair, CX + 2, y + 5, 3);
  box(C.blush, CX - 7, y + 11, 2); box(C.blush, CX + 5, y + 11, 2);
  if (speed > 0.45) { box("#7A2A3A", CX - 2, y + 11, 4, 3); box("#FF8E8E", CX - 1, y + 13, 2); }
  else { box("#7A2A3A", CX - 2, y + 12, 4); box("#7A2A3A", CX - 3, y + 11); box("#7A2A3A", CX + 2, y + 11); }

  // Hair, tufts blown upward by the fall
  box(C.hair, CX - 8, y, 16, 5); box(C.hair, CX - 9, y + 2, 2, 7); box(C.hair, CX + 7, y + 2, 2, 7);
  box(C.hair, CX - 6, y - 2, 12, 2);
  box(C.hairLight, CX - 5, y - 1, 6); box(C.hairLight, CX - 7, y + 1, 4); box(C.hair, CX - 3, y + 5, 3, 1); box(C.hair, CX + 4, y + 5, 3, 1);
  if (gear === "headphones") [-7, -4, 0, 3, 6].forEach((x, i) => {
    const lift = 1 + speed * 5 + Math.sin(t * (5 + speed * 9) + i * 1.3) * (0.7 + speed);
    rope(i % 2 ? C.hairLight : C.hair, CX + x, y - 1, CX + x + Math.sin(t * 3 + i) * 1.2, y - 2 - lift, 2);
  });

  if (gear === "headphones") {
    box("#EDEFFC", CX - 8, y - 3, 16, 1); box("#EDEFFC", CX - 10, y - 1, 2, 6); box("#EDEFFC", CX + 8, y - 1, 2, 6); box("#EDEFFC", CX - 9, y - 2, 2); box("#EDEFFC", CX + 7, y - 2, 2);
    for (const x of [-11, 8]) { box("#7C6BF0", CX + x, y + 5, 3, 6); box("#B9AEFF", CX + x, y + 5, 1, 5); }
  }
  if (gear === "rain") {
    const [light, main, dark] = TOPS.rain;
    box(main, CX - 9, y - 3, 18, 6); box(main, CX - 7, y - 5, 14, 2); box(light, CX - 6, y - 4, 8, 2);
    box(main, CX - 11, y, 3, 14); box(dark, CX + 8, y, 3, 14); box(dark, CX - 8, y + 2, 16, 1); box(light, CX - 11, y + 1, 1, 11);
    box(main, CX - 8, y + 15, 16, 2);
  }
  if (gear === "lamp") {
    box(C.gold, CX - 9, y - 2, 18, 5); box(C.gold, CX - 7, y - 5, 14, 3); box("#FFE08A", CX - 6, y - 4, 5, 3); box("#C98412", CX - 10, y + 3, 20, 1);
    box("#59608C", CX - 3, y - 3, 6, 5); box("#FFFBE0", CX - 2, y - 2, 4, 3);
  }
}

function helmet() {
  // A glass bubble: rim, shine and an antenna
  const y = 48, r = 14.5;
  for (let a = 0; a < 90; a++) {
    const x = Math.cos((a / 90) * 6.283) * r, v = Math.sin((a / 90) * 6.283) * 12.5;
    if (v < 9.5) box(v < -4 ? "#FFFFFF" : "#A9C6FF", CX + x - 0.5, y + v);
  }
  g.fillStyle = "rgba(169, 198, 255, 0.17)";
  g.beginPath(); g.ellipse(CX, y, r, 12, 0, 0, 7); g.fill();
  box("#FFFFFF", CX - 10, y - 6, 2, 4); box("#FFFFFF", CX - 8, y - 8, 2, 2); box("#FFFFFF", CX - 11, y, 1, 2);
  box("#DCE3F6", CX - 9, 57, 18, 2); box("#9AA6CF", CX - 9, 58, 18, 1);
}

// `zone`: space, storm, city, cave or landed. `speed` runs from 0 to 1.
export function drawFigure(t, { zone, speed, look }) {
  const landed = zone === "landed";
  const top = zone === "space" ? "suit" : zone === "storm" ? "rain" : "hoodie";
  const gear = { space: "none", storm: "rain", cave: "lamp" }[zone] || "headphones";
  g.clearRect(0, 0, WIDE, TALL);
  if (!landed) canopy(t, Math.sin(t * 2.1) * 0.9 + speed * 1.5);
  scarf(t, landed ? 0 : speed);
  torso(top, t);
  legs(t, speed, landed, zone === "space");
  const waving = landed || (zone === "city" && speed < 0.25 && t % 6 < 3);
  arm(-1, top, landed ? "down" : "hold", t);
  arm(1, top, waving ? "wave" : "hold", t);
  head(gear, t, speed, look);
  box(C.red, CX - 6, 56, 12, 3); box(C.redLight, CX - 6, 56, 6, 1); box(C.redDark, CX + 3, 57, 4, 3); // scarf knot
  if (zone === "space") helmet();

  // A dark outline keeps the figure clear on any sky.
  shade.globalCompositeOperation = "copy";
  shade.drawImage(g.canvas, 0, 0);
  shade.globalCompositeOperation = "source-in";
  shade.fillStyle = C.outline;
  shade.fillRect(0, 0, WIDE, TALL);
  out.clearRect(0, 0, WIDE, TALL);
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.drawImage(shade.canvas, x, y);
  out.drawImage(g.canvas, 0, 0);
  return out.canvas;
}
export const FEET = 86; // rows from the top of the picture to the shoes
export const MIDDLE = CX;
