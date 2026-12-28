/**
 * Ilustrasi menu dan suasana kafe, digambar dengan kode (SVG).
 * Semua fungsi murni dan deterministik: hasilnya selalu sama di server dan di browser.
 * Kalau sudah punya foto asli, ilustrasi ini otomatis tertutup foto (lihat components/Pic.tsx).
 */
import type { MenuItem } from "./menu";

type Scatterer = (x: number, y: number, angle: number) => string;

const C = (x: number, y: number, r: number, f: string, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E = (x: number, y: number, rx: number, ry: number, f: string, a = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`;
const R = (x: number, y: number, w: number, h: number, r: number, f: string, a = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" transform="rotate(${a} ${x + w / 2} ${y + h / 2})"/>`;
const P = (d: string, f: string, e = "") => `<path d="${d}" fill="${f}" ${e}/>`;
const S = (d: string, c: string, w: number) => P(d, "none", `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scatter = (n: number, cx: number, cy: number, r: number, f: Scatterer) =>
  Array.from({ length: n }, () => {
    const a = rnd() * 6.28;
    const d = Math.sqrt(rnd()) * r;
    return f(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd() * 360);
  }).join("");

/** Definisi gradasi dan bayangan yang dipakai semua ilustrasi. Dipasang satu kali di layout. */
export const SVG_DEFS = `<defs>
<radialGradient id="cer" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#f1ede4"/><stop offset="1" stop-color="#d6d0c4"/></radialGradient>
<radialGradient id="lit" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
<filter id="sh" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="10" dy="16" stdDeviation="12" flood-color="#1a1208" flood-opacity=".32"/></filter>
</defs>`;

const beans = () =>
  ([[52, 338, 30], [78, 362, -40], [340, 48, 70]] as const)
    .map(([x, y, a]) => E(x, y, 17, 12, "#3b2012", a) + `<g transform="rotate(${a} ${x} ${y})">${S(`M${x - 13} ${y}Q${x} ${y - 6} ${x + 13} ${y}`, "#8a5a3a", 2.5)}</g>`)
    .join("");

const cup = (liquid: string, art: string) =>
  `<g filter="url(#sh)">${C(196, 200, 156, "url(#cer)")}</g>${C(196, 200, 120, "none", 'stroke="#d3ccbd" stroke-width="3"')}
<g filter="url(#sh)">${S("M284 200h66", "#f3efe6", 30)}${C(196, 200, 106, "url(#cer)")}</g>${C(196, 200, 90, liquid)}${art}${C(196, 200, 90, "url(#lit)")}${beans()}`;

const rosetta = (c: string) =>
  `<g fill="${c}">${[0, 1, 2, 3, 4]
    .map((i) => P(`M196 ${250 - i * 24}q${-58 + i * 8} ${-6} ${-48 + i * 7} ${-34}q${18} ${22} ${48 - i * 7} ${18}q${30 - i * 5} ${4} ${48 - i * 7} ${-18}q${10 - i} ${28} ${-48 + i * 7} ${34}z`, c))
    .join("")}${C(196, 132, 11, c)}</g>${S("M196 262V140", "#c99a6b", 3)}`;

const glass = (liquid: string, extra: string) =>
  `<g filter="url(#sh)">${C(196, 200, 128, "#dfe9e6", 'fill-opacity=".85"')}</g>${C(196, 200, 112, liquid)}${extra}${C(196, 200, 112, "url(#lit)")}${C(196, 200, 121, "none", 'stroke="#fff" stroke-width="5" stroke-opacity=".8"')}<g filter="url(#sh)">${S("M222 176L338 62", "#f6f1e4", 17)}</g>`;

const ice = () =>
  ([[140, 150, 15], [205, 225, -20], [138, 228, 35], [232, 152, 50]] as const).map(([x, y, a]) => R(x, y, 56, 56, 13, "rgba(255,255,255,.42)", a)).join("");

const plate = (food: string, c = "url(#cer)") =>
  `<g filter="url(#sh)">${C(200, 200, 162, c)}</g>${C(200, 200, 124, "none", 'stroke="#000" stroke-opacity=".08" stroke-width="4"')}${food}`;

const bread = (x: number, y: number, a: number) =>
  `<g filter="url(#sh)">${R(x, y, 150, 190, 46, "#a9692f", a)}</g>${R(x + 11, y + 11, 128, 168, 37, "#e8bf7d", a)}`;

const slice = (x: number, y: number) =>
  C(x, y, 27, "#f7e3a1", 'stroke="#e8c766" stroke-width="3"') + scatter(5, x, y, 8, (a, b) => C(a, b, 2, "#8a6a2a"));

const ART: Record<string, () => string> = {
  latte: () => cup("#b9804f", rosetta("#f8ead3")),
  black: () => cup("#2a150b", C(196, 200, 80, "none", 'stroke="#b9783f" stroke-width="9" stroke-opacity=".75"') + scatter(14, 196, 200, 70, (x, y) => C(x, y, rnd() * 3 + 1, "#c98d55"))),
  choco: () => cup("#5b321f", C(196, 200, 54, "#f3e2cf") + scatter(110, 196, 200, 50, (x, y) => C(x, y, rnd() * 2 + 0.8, "#6a3b22"))),
  cream: () =>
    cup("#a86b3c", [62, 45, 28, 13].map((r, i) => C(196 + i * 2, 200 - i * 3, r, i % 2 ? "#f1e3cc" : "#fffaf0")).join("") + S("M140 170q55 40 110 0M148 228q50 30 98-2", "#8a4a1e", 5)),
  matcha: () => cup("#8fae54", rosetta("#eef0cf")),
  iced: () => glass("#a9714a", E(170, 190, 70, 45, "#e8cfae", 30) + ice()),
  tea: () =>
    glass(
      "#c9791f",
      ice() +
        ([[160, 160], [230, 235]] as const)
          .map(([x, y]) => C(x, y, 40, "#f6d34a") + C(x, y, 32, "#fbe98e") + [0, 45, 90, 135].map((a) => `<g transform="rotate(${a} ${x} ${y})">${S(`M${x - 30} ${y}h60`, "#fff8d0", 3)}</g>`).join(""))
          .join("") +
        E(225, 160, 24, 12, "#3f7d3a", -35) +
        E(248, 178, 22, 11, "#4f9446", 30),
    ),
  croissant: () =>
    plate(
      `<g filter="url(#sh)">${P("M92 252C84 170 138 112 208 112S318 166 312 250c-4 26-30 22-38 2-8-44-32-62-70-62s-66 18-76 62c-10 24-34 24-36 0z", "#d9933f")}</g>` +
        S("M126 180l28 36M170 128l14 66M232 126l-12 68M280 172l-32 42", "#8f5418", 7) +
        S("M140 168l22 30M186 134l8 48M248 146l-10 40", "#f6c977", 6) +
        scatter(30, 205, 160, 70, (x, y) => C(x, y, 1.5, "#fbe3b0")),
      "#f2ece0",
    ),
  avo: () =>
    plate(
      bread(125, 105, -12) +
        scatter(55, 200, 200, 58, (x, y, a) => E(x, y, 20, 13, ["#9fbd4f", "#b5cc62", "#86a83c"][Math.floor(a) % 3], a)) +
        ([[165, 158], [238, 232], [232, 160], [168, 248]] as const).map(([x, y]) => C(x, y, 18, "#cf3b2c") + C(x - 5, y - 6, 5, "#f79a86")).join("") +
        E(203, 203, 38, 33, "#fffdf6", 20) +
        C(205, 202, 15, "#f2a81d") +
        scatter(35, 200, 200, 65, (x, y) => C(x, y, 1.6, "#2c2a18")),
    ),
  berry: () =>
    plate(
      bread(125, 105, 10) +
        R(143, 128, 114, 145, 32, "#fbf3e2", 10) +
        ([[174, 162, -20], [229, 180, 30], [180, 220, 50], [222, 250, -35], [212, 142, 10]] as const)
          .map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${P(`M${x} ${y + 27}c-36-22-26-54 0-42 26-12 36 20 0 42z`, "#c8263a")}${E(x, y + 3, 8, 14, "#f4a3a0")}</g>`)
          .join("") +
        S("M150 150q60 40 30 60t70 60", "#e9a92c", 5),
      "#31493d",
    ),
  pancake: () =>
    plate(
      `<g filter="url(#sh)">${C(196, 208, 105, "#b97a32")}</g>${C(200, 200, 102, "#d99b47")}${C(204, 193, 98, "#e9b565")}${C(204, 193, 75, "#8d4712", 'fill-opacity=".78"')}` +
        ([[165, 165], [240, 170], [230, 232], [168, 228]] as const).map(([x, y]) => slice(x, y)).join("") +
        R(183, 175, 40, 38, 8, "#ffe98f", 20),
    ),
  nasi: () =>
    plate(
      scatter(520, 200, 210, 92, (x, y, a) => E(x, y, 8, 3.6, ["#c97a2b", "#e09a3c", "#b8661f", "#edb758"][Math.floor(a) % 4], a)) +
        scatter(30, 200, 210, 80, (x, y, a) => E(x, y, 5, 4, a > 180 ? "#4e8a3a" : "#c4392b", a)) +
        P("M150 190q-12-58 48-52t62 34q12 42-34 48t-76-30z", "#fffdf5") +
        C(204, 176, 24, "#f4a51c") +
        C(196, 168, 6, "#ffd978") +
        ([[100, 230], [116, 268], [150, 294]] as const).map(([x, y]) => C(x, y, 27, "#3f7d3a") + C(x, y, 22, "#cfe6a8") + scatter(9, x, y, 10, (a, b) => C(a, b, 2, "#8fb46a"))).join("") +
        ([[298, 240], [270, 286]] as const).map(([x, y]) => C(x, y, 28, "#d4402f") + C(x, y, 17, "#ef7a5c")).join(""),
      "#2d2b29",
    ),
  brownie: () =>
    plate(
      ([[108, 135, -14], [196, 178, 12]] as const)
        .map(([x, y, a]) => `<g filter="url(#sh)">${R(x, y, 112, 112, 12, "#3a1d10", a)}</g>${R(x + 7, y + 6, 98, 96, 10, "#5a2f1a", a)}${S(`M${x + 18} ${y + 30}l30 14 18-10 32 26M${x + 30} ${y + 82}l24-18 30 8`, "#2b130a", 3)}`)
        .join("") +
        scatter(45, 205, 210, 75, (x, y) => R(x, y, 3, 3, 1, "#fff", rnd() * 90)) +
        scatter(220, 278, 130, 52, (x, y) => C(x, y, 1.4, "#7a4a30")),
    ),
};

/** Isi SVG (viewBox 400x400) untuk satu menu. */
export function artMarkup(m: MenuItem): string {
  seed = m.nama.length * 977 + 13;
  return `<rect x="-200" y="-200" width="800" height="800" fill="${m.warna}"/>${(ART[m.id] ?? ART[m.kategori === "minuman" ? "latte" : "brownie"])()}`;
}

export type SceneName = "desk" | "bar" | "win" | "beans";

const SCENES: Record<SceneName, () => string> = {
  desk: () =>
    R(0, 0, 400, 300, 0, "#b88b5b") + S("M0 60h400M0 130h400M0 200h400M0 265h400", "#a67a4c", 3) +
    R(36, 28, 200, 128, 10, "#2d3a34") + R(48, 40, 176, 104, 6, "#cfe6dc") + S("M62 62h90M62 80h130M62 98h70", "#7fa593", 6) +
    R(36, 166, 200, 44, 8, "#3b4a43") + R(250, 46, 112, 156, 8, "#f4f1e6", 6) + S("M268 82h70M268 104h70M268 126h56M268 148h66", "#c9c3b0", 3) +
    R(300, 170, 70, 8, 4, "#274637", -30) + C(120, 252, 38, "url(#cer)") + C(120, 252, 24, "#a86b3c") +
    E(300, 262, 30, 20, "#6e8a6a", 20) + E(330, 276, 26, 16, "#4f7d52", -25),
  bar: () =>
    R(0, 0, 400, 300, 0, "#274637") + R(0, 112, 400, 8, 0, "#c99a6b") +
    [40, 90, 140, 250, 300, 350].map((x) => R(x - 14, 72, 28, 40, 6, "#f1ede4")).join("") +
    R(100, 150, 200, 100, 12, "#cfd3cc") + R(120, 168, 160, 18, 6, "#9aa39c") + C(160, 215, 16, "#2d3a34") + C(240, 215, 16, "#2d3a34") +
    R(0, 248, 400, 52, 0, "#b88b5b") + [70, 330].map((x) => C(x, 272, 18, "url(#cer)") + C(x, 272, 11, "#a86b3c")).join(""),
  win: () =>
    R(0, 0, 400, 300, 0, "#f4d67c") + R(70, 26, 260, 200, 10, "#f4f1e6") + R(82, 38, 114, 176, 4, "#cfe6dc") + R(204, 38, 114, 176, 4, "#cfe6dc") +
    R(0, 250, 400, 50, 0, "#b88b5b") + R(170, 206, 60, 62, 6, "#d98f6c") +
    E(185, 170, 16, 40, "#4f7d52", -20) + E(215, 166, 16, 42, "#3f6d45", 22) + E(200, 150, 14, 46, "#5e8f5a", 0),
  beans: () =>
    R(0, 0, 400, 300, 0, "#e7b9a4") + C(200, 150, 128, "url(#cer)") + C(200, 150, 104, "#3b2012") +
    scatter(60, 200, 150, 92, (x, y, a) => E(x, y, 16, 11, "#5a3320", a) + `<g transform="rotate(${a} ${x} ${y})">${S(`M${x - 11} ${y}Q${x} ${y - 5} ${x + 11} ${y}`, "#2b150a", 2)}</g>`),
};

/** Isi SVG (viewBox 400x300) untuk foto suasana. */
export function sceneMarkup(name: SceneName, index: number): string {
  seed = 11 + index;
  return SCENES[name]();
}
