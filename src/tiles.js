// Small background tiles for the project pages, scaled up as pixel art.
const PX = 4, tile = document.createElement("canvas"), paint = tile.getContext("2d");
const box = (c, x, y, w, h) => { paint.fillStyle = c; paint.fillRect(x * PX, y * PX, w * PX, h * PX); };
function windows() {
  tile.width = 60 * PX;
  tile.height = 88 * PX;
  box("#22102F", 0, 0, 60, 88);
  for (let row = 0; row < 4; row++) {
    box("#33194A", 0, row * 22, 60, 2);
    for (let col = 0; col < 4; col++) {
      const lit = [1, 6, 11, 12].includes(row * 4 + col), x = col * 15 + 3, y = row * 22 + 7;
      box("#3E2256", x - 1, y - 1, 11, 12);
      box(lit ? "#D98F4E" : "#1A0C26", x, y, 9, 10);
      if (lit) box("#FFC97A", x, y, 9, 4);
      box("#3E2256", x + 4, y, 1, 10);
    }
  }
}
function servers() {
  tile.width = 66 * PX;
  tile.height = 60 * PX;
  box("#0A0E1F", 0, 0, 66, 60);
  for (let rack = 0; rack < 3; rack++) {
    const x = rack * 22 + 2;
    box("#1B2145", x, 0, 18, 55);
    for (let u = 0; u < 9; u++) {
      const k = (rack * 5 + u * 7) % 9;
      box("#10142E", x + 2, u * 6 + 2, 14, 4);
      box(k < 4 ? "#6BFFD0" : "#245A5C", x + 3, u * 6 + 3, 1, 1);
      box(k === 2 ? "#FFC02E" : "#3A3A4E", x + 5, u * 6 + 3, 1, 1);
      box("#2A3270", x + 9, u * 6 + 3, 6, 1);
    }
  }
}

function storm() {
  tile.width = 90 * PX;
  tile.height = 72 * PX;
  box("#0E2430", 0, 0, 90, 72);
  [[8, 12, 30], [52, 40, 28]].forEach(([x, y, w]) => {
    box("#1B3D4E", x, y, w, 7); box("#1B3D4E", x + 5, y - 4, w - 14, 5); box("#1B3D4E", x + 9, y - 7, w - 22, 4); box("#28536A", x + 9, y - 7, w - 22, 1);
    for (let i = 0; i < 6; i++) box("#28536A", x + 3 + i * 5, y + 10 + (i * 5) % 9, 1, 3);
  });
}
function shelves() {
  tile.width = 72 * PX;
  tile.height = 63 * PX;
  box("#160C26", 0, 0, 72, 63);
  for (let row = 0; row < 3; row++) {
    box("#2C1B45", 0, row * 21 + 18, 72, 2);
    for (let i = 0; i < 11; i++) {
      const k = (i * 7 + row * 5) % 11;
      if (k > 7) continue;
      const h = 9 + (k % 4);
      box(["#33205A", "#27304F", "#3D2145", "#1F3B45"][k % 4], i * 6 + 3, row * 21 + 18 - h, 5, h);
      box("#4A3570", i * 6 + 4, row * 21 + 20 - h, 3, 1);
    }
  }
}
function shop() {
  tile.width = 72 * PX;
  tile.height = 66 * PX;
  box("#0A0E1F", 0, 0, 72, 66);
  for (let row = 0; row < 3; row++) {
    const y = row * 22 + 17;
    box("#1B2145", 0, y, 72, 2);
    for (let i = 0; i < 6; i++) {
      const k = (i * 5 + row * 7) % 6, x = i * 12 + 3, ink = ["#2A3270", "#4A2340", "#1F4650", "#4A3A28"][k % 4];
      if (k === 5) continue;
      if (k % 2) { box(ink, x + 1, y - 9, 5, 9); box(ink, x + 2, y - 11, 3, 2); box("#5D68A8", x + 2, y - 6, 3, 2); }
      else { box(ink, x, y - 7, 8, 7); box("#5D68A8", x + 3, y - 7, 2, 3); }
    }
  }
}

export function drawTile(kind) {
  ({ windows, servers, storm, shelves, shop })[kind]();
  return { url: tile.toDataURL(), height: tile.height };
}
