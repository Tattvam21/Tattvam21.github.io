// Pixel pictures, written as rows of letters. Each letter is a colour.
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- Sprites ---------- */
const INK = {
  h: "#51323C", s: "#C98B5E", k: "#14101F", t: "#3FA7D6", p: "#2E3A6E", b: "#F2F5FF",
  u: "#FF5D5D", U: "#FFB3A0", w: "#DDE3F5", y: "#FFC02E", g: "#2F9E5B", c: "#A9DDF0",
  n: "#6B4A7E", N: "#8E6AA3", d: "#4C335C", o: "#E9DCC9", m: "#0F3B45", M: "#6BFFD0",
};
export function sprite(rows, swap = {}) {
  const c = document.createElement("canvas");
  c.width = Math.max(...rows.map((r) => r.length));
  c.height = rows.length;
  const g = c.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === "." || ch === " ") return;
    g.fillStyle = swap[ch] || INK[ch];
    g.fillRect(x, y, 1, 1);
  }));
  return c;
}
export const auto = sprite(["..kkkkkkkkk...", ".kyyyyyyyyyk..", ".kyccykcccyk..", ".kyccykcccyyk.", ".kggggggggggk.", ".kggggggggggkk", ".kgggggggggyyk", "..kkkk..kkkk..", "...kk....kk..."]);
const kite = (a, b) => sprite(["....a....", "...aab...", "..aaabb..", ".aaaabbb.", "aaaaabbbb", ".aaaabbb.", "..aaabb..", "...aab...", "....a....", "...b.b..."], { a, b });
export const kites = [kite("#FF5D5D", "#FFC02E"), kite("#3FA7D6", "#F2F5FF"), kite("#2F9E5B", "#FFC02E"), kite("#D64FA0", "#FFB3A0")];
const gem = (a, b) => sprite(["...a...", "..aba..", "..aba.a", "a.abaaa", "aaabaab", ".aababb", "..aaab."], { a, b });
export const gems = [["#3BC9C0", "#C9FFF6"], ["#D64FA0", "#FFC5E6"], ["#7C6BF0", "#D9D2FF"]].map(([a, b]) => ({ on: gem(a, b), off: gem("#4C335C", "#6B4A7E") }));
export const rocks = [sprite(["..NNnn...", ".NNnnnnn.", "NnnnnnnnD".replace("D", "d"), ".ddnnndd."]), sprite([".Nnn.", "Nnnnn", ".ddd."]), sprite(["oo.....oo", "ooooooooo", "ooooooooo", "oo.....oo"])];
export const desk = sprite([
  "....wwwwwwwwwwww....", "....wmmmmmmmmmmw....", "....wmMMMmMMmmmw....", "....wmmmmmmmmmmw....", "....wmMMmMMMMmmw....",
  "....wmmmmmmmmmmw....", "....wmMMMMmmmmmw....", "....wwwwwwwwwwww....", ".........ww.........", ".......wwwwww.......",
  "NNNNNNNNNNNNNNNNNNNN", "nnnnnnnnnnnnnnnnnnnn", ".nn..............nn.", ".nn..............nn.", ".nn..............nn.", ".nn..............nn.",
]);

export function cloud(seed, w, tones) {
  const h = Math.round(w * 0.42);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const puffs = Array.from({ length: 7 }, (_, i) => {
    const r = h * (0.24 + 0.24 * hash(seed + i));
    return [r + ((w - 2 * r) * i) / 6, h - r - hash(seed + i * 3) * (h - 2 * r) * (i % 6 ? 1 : 0), r];
  });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!puffs.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r)) continue;
    const top = !puffs.some(([a, b, r]) => (x - a) ** 2 + (y - 3 - b) ** 2 < r * r);
    const shade = y / h + ((x + y) % 2 ? 0.07 : -0.07);
    g.fillStyle = top ? tones[0] : shade < 0.62 ? tones[1] : tones[2];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

/* ---------- Living things and vehicles ---------- */
const flip = (img) => {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.scale(-1, 1);
  g.drawImage(img, -c.width, 0);
  return c;
};
export const bird = [["b.....b", ".bb.bb.", "...b..."], [".......", "bbb.bbb", "...b..."], ["...b...", ".bb.bb.", "b.....b"]].map((r) => sprite(r, { b: "#3A1D42" }));
export const gull = [["b.....b", ".bb.bb.", "...b..."], [".......", "bbb.bbb", "...b..."], ["...b...", ".bb.bb.", "b.....b"]].map((r) => sprite(r));
export const bat = [["k.......k", "kkk.k.kkk", ".kkkkkkk.", "..kykyk..", "...kkk..."], ["....k....", "..kkkkk..", ".kkykykk.", "kkkkkkkkk", "k..k.k..k"]].map((r) => sprite(r, { k: "#8E6AA3" }));
export const cat = [0, 1].map((f) => sprite([
  "..k...k.......", "..kk.kk.......", "..kkkkk.......", "..kykyk......." , "..kkrkk.....k.", f ? "...kkkk....k.." : "...kkkk.....kk", "..kkkkkkkk..k.", "..kkwkkkkkkk..", "..kkwkkkkkk...", "..k.k..k.k....",
], { r: "#FF9FB0", k: "#241532", w: "#F2F5FF" }));
export const catAsleep = sprite(["..k..k..........", ".kkkkkk..kkkk...", ".kkkkkkkkkkkkk..", ".knkknkkkkkkkkk.", "..kkkkkkkkkkkkk.", "...kkkkkkkkkkkkk"], { k: "#E08A3C", n: "#8A4A1C" });
export const alien = [0, 1].map((f) => sprite([
  ".g.....g.", "..g...g..", ".ggggggg.", "ggwkgwkgg", "ggkkgkkgg", "ggggggggg", ".ggkkkgg.", "..ggggg..", f ? ".gg...gg." : "..gg.gg..",
], { g: "#6BE0A0" }));
export const wetBird = sprite(["....uuuu....", "..uuUuuuuu..", ".uuUuuuuuuu.", "uuuuuuuuuuuu", "u..u.ww.u..u", ".....ww.....", "..tttww.....", ".tktttw.....", "yttttttt....", "..ttttttt...", "...ttttt....", "....y.y....."], { t: "#8FD3F5", u: "#7C6BF0", U: "#B9AEFF" });
export const mushrooms = [["#6BFFD0", "#2C8E86"], ["#D64FA0", "#FFC5E6"]].map(([u, U]) => sprite([
  "...uuuu.......", "..uUuuUu......", ".uuuuUuuu.....", "uUuuuuuuUu.uu.", "...wwww..uUuu.", "...wwww.uuuUuu", "...wwww...ww..", "..wwwwww..ww..",
], { u, U, w: "#D9CBE8" }));
export const rocket = sprite([
  ".....rr.....", "....rrrr....", "....rrrr....", "...wwwwww...", "...wwwwwo...", "...wccwwo...", "...wccwwo...", "...wwwwwo...", "...wwwwwo...", "..rwwwwwor..", ".rrwwwwworr.", "rrrwwwwworrr", "rr.wwwwwo.rr", "r...kkkk...r",
], { r: "#F2494F", o: "#A9B4E8", w: "#F2F5FF", c: "#3FA7D6" });
export const plane = sprite([
  "............................", ".ww..............wwwwwww....", ".www...........wwwwwwwwwww..", ".wwwwwwwwwwwwwwwwwwwwwwcccw.", "..wwwwcwwcwwcwwcwwcwwwwwwwww", "....wwwwwwwwwwwwwwwwwwwwwww.", "........dddddd..............", ".......dddddd...............", "......ddddd.................",
], { d: "#A9B4E8", c: "#2E57C9" });
export const walkers = [["#FFC02E", "#2F3C78", "#2B1B26"], ["#D64FA0", "#5B2A6E", "#51323C"], ["#2F9E5B", "#31284A", "#1D1220"], ["#F2F5FF", "#A8324A", "#2B1B26"]].map(([t, p, h]) => [0, 1].map((f) => sprite([
  "..hhhh..", ".hhhhhh.", ".hhssss.", "..ssss..", ".tttttt.", ".tttttt.", ".sttttt.", "..tttt..", "..pppp..", f ? ".pp..pp." : "..pppp..", f ? ".p....p." : "..p.pp..", f ? "kk...kk." : "..kkkk..",
], { t, p, h })));
export const dog = [0, 1].map((f) => sprite(["o.......oo.", ".o......oko", "..oooooooo.", "..oooooooo.", f ? ".o.o...o.o." : "..oo...oo.."], { o: "#C9803F" }));
export const bus = sprite([
  ".rrrrrrrrrrrrrrrrrrrrrrrrr.", "rrrrrrrrrrrrrrrrrrrrrrrrrrr", "rccccrccccrccccrccccrcccccr", "rccccrccccrccccrccccrcccccr", "rccccrccccrccccrccccrcccccr", "rrrrrrrrrrrrrrrrrrrrrrrrrrr", "wwwwwwwwwwwwwwwwwwwwwwwwwww", "rrrrrrrrrrrrrrrrrrrrrrrrryy", "rrrkkkrrrrrrrrrrrrrkkkrrrrr", "..kkkkk...........kkkkk....", "...kkk.............kkk.....",
], { r: "#E0523F", c: "#FFE9B0" });
export const scooter = sprite([".....hhh....", ".....hss....", "....ttss....", "....tttt.k..", "....tttssk..", "kk.pppp..kk.", "rrrrpprrrrr.", ".rrrrpprrry.", "kkk.....kkk.", "kwk.....kwk.", "kkk.....kkk."], { r: "#3BC9C0", t: "#FF9E80", h: "#F2494F" });
export const car = sprite([".....kkkkkkkk.....", "....kccckcccck....", "...kcccckccccck...", ".rrrrrrrrrrrrrrrr.", "rrrrrrrrrrrrrrrryy", "rrrrrrrrrrrrrrrrrr", "..kkkk......kkkk..", "...kk........kk..."], { r: "#7C6BF0" });
export const tree = sprite(["....ggggg....", "..ggGGgggg...", ".gGGGgggggg..", ".gGggggggggg.", "ggggggGGggggg", "gggggGggggggg", ".ggggggggggg.", "...gg.nn.gg..", "......nn.....", "......nn.....", "......nn.....", "......nn.....", "......nn....."], { g: "#2A5A55", G: "#4E8A6A", n: "#3A1D42" });
export const lamp = sprite([".yyy.", "yyyyy", "..k..", "..k..", "..k..", "..k..", "..k..", "..k..", "..k..", "..k..", "..k..", "..k..", ".kkk."], { k: "#241532" });
export const tankOf = (k) => sprite([".kkkkkkk.", "kkkkkkkkk", "kkkkkkkkk", "kkkkkkkkk", ".k..k..k.", ".k..k..k."], { k });
export const chest = sprite(["..nnnnnnnnnn..", ".nNNNNNNNNNNn.", "nNNNNNNNNNNNNn", "yyyyyyyyyyyyyy", "yyyyyybbyyyyyy", "nnnnnnyynnnnnn", "nNNNNNyyNNNNNn", "nNNNNNNNNNNNNn", "nnnnnnnnnnnnnn"], { n: "#6B3A22", N: "#A9683A" });
export const fossil = sprite([
  "....................................ooooo...", "...................................ooooooooo", "..................................ookooooooo", "...................................ooooooooo", "..........oooooooooooooo..........oo.o.o.o..", "......oooo.o.o.o.o.o.o.oooo.....ooo.ooooo...", "....ooo....o.o.o.o.o.o.o..oooooooo..........", "..ooo......o.o.o.o.o.o.o.....oo.............", ".oo.........o.o.o.o.o.o.....................", "oo............oo.....oo.....................", "o............oo.......oo....................", "............oo.........oo...................", "............oo........oo....................", "............ooo.......ooo...................",
]);
export const cart = sprite(["..a.y..a.y....", ".yaaayyaaaya..", "nnnnnnnnnnnnnn", "nNNNNNNNNNNNNn", ".nNNNNNNNNNNn.", ".nnnnnnnnnnnn.", "..kkk....kkk..", "..kwk....kwk..", "..kkk....kkk.."], { a: "#3BC9C0", n: "#59506E", N: "#7C7296" });
export const robot = [0, 1].map((f) => sprite([
  "......r......", "......w......", "..wwwwwwwww..", "..wmmmmmmmw..", f ? "..wmMmmmMmw.." : "..wMmmmmmMw..", "..wmmMMMmmw..", "..wwwwwwwww..", ".....ddd.....", ".wwwwwwwwwww.", "w.wwtttttww.w", "w.wwwwwwwww.w", "..wwwwwwwww..", "..kkkkkkkkk..", ".kwkkwkkwkkk.", "..kkkkkkkkk..",
], { r: "#FF5D5D", d: "#A9B4E8", w: "#C9D2F2" }));
export const plant = sprite(["..g...g..", ".gGg.gGg.", "..gGgGg..", ".g.gGg.g.", "gGggGggGg", "...gGg...", "..rrrrr..", "..rrrrr..", "...rrr..."], { g: "#2F9E5B", G: "#7BE0A0", r: "#D0683F" });

export function ball(r, light, main, dark, spots = []) {
  const c = document.createElement("canvas");
  c.width = c.height = r * 2 + 1;
  const g = c.getContext("2d");
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y > r * r + r * 0.6) continue;
    const lit = (x + y) / (r * 1.5) + ((x + y) & 1 ? 0.09 : -0.09);
    const spot = spots.find(([a, b, s]) => (x - a * r) ** 2 + (y - b * r) ** 2 < (s * r) ** 2);
    g.fillStyle = lit > 0.5 ? dark : spot ? spot[3] : lit < -0.45 ? light : main;
    g.fillRect(x + r, y + r, 1, 1);
  }
  return c;
}
export function balloon(a, b, r = 15) {
  const c = document.createElement("canvas");
  c.width = r * 2 + 1;
  c.height = r * 2 + 18;
  const g = c.getContext("2d");
  const dot = (ink, x, y, w = 1, h = 1) => { g.fillStyle = ink; g.fillRect(x, y, w, h); };
  for (let y = 0; y < r * 2 + 6; y++) {
    const half = y <= r ? Math.sqrt(r * r - (y - r) ** 2) : r * Math.cos(((y - r) / (r + 6)) * 1.25);
    for (let x = -Math.floor(half); x <= half; x++) {
      const u = Math.asin(Math.max(-1, Math.min(1, x / (half + 0.5)))) / Math.PI + 0.5;
      const stripe = Math.floor(u * 6) % 2, band = y > r - 3 && y < r + 3;
      dot(band ? "#FFF1DC" : stripe ? a : b, r + x, y);
      if (u > 0.78 && (x + y) & 1) dot("#5B2A5E", r + x, y);
      if (u < 0.3 && u > 0.2 && y < r) dot("#FFFFFF", r + x, y);
    }
  }
  dot("#5B2A5E", r - 4, r * 2 + 6, 1, 5); dot("#5B2A5E", r + 4, r * 2 + 6, 1, 5);
  dot("#8A4A1C", r - 4, r * 2 + 11, 9, 6); dot("#C9803F", r - 4, r * 2 + 11, 9, 1); dot("#C9803F", r - 3, r * 2 + 13, 2, 3); dot("#C9803F", r + 1, r * 2 + 13, 2, 3);
  return c;
}
export { flip };
