// A arte da capa: um pôster de formas (sol, anéis, faixas...) desenhado a partir do nome do projeto ou de uma
// semente escolhida em "Outra arte". Mesma entrada, mesma arte, no servidor e no navegador. Só dados: quem desenha
// o SVG é a AlbumCover.

export type Palette = { ground: string; one: string; two: string; ink: string };
export type Composition = "sol" | "aneis" | "metades" | "faixas" | "arcos" | "diagonal" | "pontos" | "ondas";
type Box = [number, number, number, number];
export type Shape = (
  | { el: "circle"; cx: number; cy: number; r: number }
  | { el: "rect"; x: number; y: number; width: number; height: number }
  | { el: "path"; d: string }
) & { fill?: string; stroke?: string; strokeWidth?: number; box: Box };
export type CoverArt = { palette: Palette; composition: Composition; shapes: Shape[] };

// Paletas escolhidas a dedo: fundo, duas cores (contraste ≥ 2:1 com o fundo, para a arte não virar mancha na
// miniatura de 40px) e a tinta do nome (contraste ≥ 4,5:1 com o fundo).
// Seis fundos claros e seis escuros, nada de violeta/índigo.
export const PALETTES: readonly Palette[] = [
  { ground: "#e9dfcc", one: "#d9482b", two: "#1f3a5f", ink: "#1a1a1a" },
  { ground: "#f1b5b0", one: "#0f5257", two: "#a8324a", ink: "#0f5257" },
  { ground: "#9cc5d9", one: "#c2410c", two: "#1d3557", ink: "#1d3557" },
  { ground: "#c9c5bc", one: "#e4572e", two: "#2d2d2d", ink: "#2d2d2d" },
  { ground: "#f3e3a1", one: "#1b1b1b", two: "#d1495b", ink: "#1b1b1b" },
  { ground: "#b9c9a7", one: "#a23b2a", two: "#33452f", ink: "#1f2a1c" },
  { ground: "#1e3b2f", one: "#e3a72f", two: "#e8dcc8", ink: "#f2ede4" },
  { ground: "#16324f", one: "#e9c46a", two: "#f4a261", ink: "#f4ebdd" },
  { ground: "#5e1f28", one: "#f2a7a0", two: "#f5ebdd", ink: "#f5ebdd" },
  { ground: "#5b6236", one: "#f4b393", two: "#efe6d2", ink: "#efe6d2" },
  { ground: "#103b3d", one: "#f2c230", two: "#e07a5f", ink: "#f2ede4" },
  { ground: "#a23b2a", one: "#f0d9b5", two: "#2b2b2b", ink: "#f0d9b5" },
];

export const COMPOSITIONS: readonly Composition[] = [
  "sol",
  "aneis",
  "metades",
  "faixas",
  "arcos",
  "diagonal",
  "pontos",
  "ondas",
];

// A faixa de cima (no viewBox 320×320) fica livre para o nome: nenhuma forma entra nela.
export const TITLE_BAND = 64;

const MAX_SEED = 2147483647;

// FNV-1a de 32 bits: rápido e estável entre servidor e navegador.
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (const ch of text.normalize("NFC").toLocaleLowerCase("pt-BR")) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

// A semente da arte "do nome", usada enquanto o projeto não tem uma escolhida.
export function nameSeed(name: string): number {
  return hash(name.trim()) & MAX_SEED;
}

export function isCoverSeed(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_SEED;
}

export function randomCoverSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] & MAX_SEED;
}

// mulberry32: sorteio determinístico a partir da semente.
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Uma casa decimal: o HTML fica pequeno e igual no servidor e no navegador.
const n = (v: number) => Math.round(v * 10) / 10;
const between = (r: () => number, lo: number, hi: number) => lo + r() * (hi - lo);
const whole = (r: () => number, lo: number, hi: number) => Math.floor(between(r, lo, hi + 1));

const circle = (cx: number, cy: number, r: number, fill: string): Shape => ({
  el: "circle",
  cx: n(cx),
  cy: n(cy),
  r: n(r),
  fill,
  box: [n(cx - r), n(cy - r), n(cx + r), n(cy + r)],
});
const rect = (x: number, y: number, width: number, height: number, fill: string): Shape => ({
  el: "rect",
  x: n(x),
  y: n(y),
  width: n(width),
  height: n(height),
  fill,
  box: [n(x), n(y), n(x + width), n(y + height)],
});

type Draw = (r: () => number, a: string, b: string, ground: string) => Shape[];

// Cada composição varia posição, tamanho e quantidade pelo sorteio; a e b são as duas cores da paleta, em ordem
// sorteada. Formas podem sair pelas bordas de baixo e dos lados, nunca pela faixa do nome.
const DRAW: Record<Composition, Draw> = {
  // Sol de horizonte: círculo cortado por faixas da cor do fundo, chão embaixo.
  sol: (r, a, b, ground) => {
    const radius = between(r, 62, 92);
    const cx = between(r, 96, 224);
    const cy = TITLE_BAND + 10 + radius + between(r, 0, 36);
    const shapes = [circle(cx, cy, radius, a)];
    const cuts = whole(r, 4, 6);
    for (let i = 1; i <= cuts; i++) {
      const y = cy + (radius * i) / (cuts + 1);
      shapes.push(rect(cx - radius - 2, y, radius * 2 + 4, 2 + i * 1.6, ground));
    }
    const floor = cy + radius * between(r, 0.7, 1.05);
    if (floor < 300) shapes.push(rect(0, floor, 320, 340 - floor, b));
    return shapes;
  },
  // Anéis concêntricos, como um disco visto de cima.
  aneis: (r, a, b, ground) => {
    const cx = between(r, 104, 216);
    const cy = between(r, 190, 236);
    const outer = Math.min(cy - TITLE_BAND - 6, between(r, 118, 150));
    const rings = whole(r, 5, 8);
    const shapes: Shape[] = [];
    for (let i = rings; i > 0; i--) shapes.push(circle(cx, cy, (outer * i) / rings, i % 2 ? a : ground));
    shapes.push(circle(cx, cy, between(r, 7, 12), b));
    return shapes;
  },
  // Dois semicírculos que se olham, e uma linha de chão.
  metades: (r, a, b) => {
    const R = between(r, 68, 96);
    const top = TITLE_BAND + between(r, 14, 34);
    const x0 = between(r, 120, 300 - 2 * R);
    const base = between(r, 270, 296);
    const x1 = between(r, 20, 200 - 2 * R + 60);
    return [
      {
        el: "path",
        d: `M${n(x0)} ${n(top)}A${n(R)} ${n(R)} 0 0 0 ${n(x0 + 2 * R)} ${n(top)}Z`,
        fill: b,
        box: [n(x0), n(top), n(x0 + 2 * R), n(top + R)],
      },
      {
        el: "path",
        d: `M${n(x1)} ${n(base)}A${n(R)} ${n(R)} 0 0 1 ${n(x1 + 2 * R)} ${n(base)}Z`,
        fill: a,
        box: [n(x1), n(base - R), n(x1 + 2 * R), n(base)],
      },
      rect(x1 - 14, base, 2 * R + 28, 8, b),
    ];
  },
  // Barras horizontais de larguras sorteadas, presas à esquerda ou à direita.
  faixas: (r, a, b) => {
    const bars = whole(r, 4, 6);
    const gap = (300 - TITLE_BAND - 20) / bars;
    const height = gap * between(r, 0.5, 0.72);
    const shapes: Shape[] = [];
    for (let i = 0; i < bars; i++) {
      const width = between(r, 90, 290);
      shapes.push(rect(r() < 0.5 ? 0 : 320 - width, TITLE_BAND + 20 + i * gap, width, height, i % 2 ? b : a));
    }
    return shapes;
  },
  // Grade de arcos (portas), em duas ou três colunas.
  arcos: (r, a, b) => {
    const cols = whole(r, 2, 3);
    const margin = between(r, 22, 34);
    const gutter = 12;
    const w = (320 - 2 * margin - (cols - 1) * gutter) / cols;
    const rowH = (320 - TITLE_BAND - 30) / 2;
    const shapes: Shape[] = [];
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < cols; col++) {
        const x = margin + col * (w + gutter);
        const bottom = TITLE_BAND + 18 + rowH * (row + 1);
        const leg = rowH - w / 2 - 10;
        const top = bottom - leg - w / 2;
        shapes.push({
          el: "path",
          d: `M${n(x)} ${n(bottom)}v${n(-leg)}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0v${n(leg)}Z`,
          fill: (row + col) % 2 ? a : b,
          box: [n(x), n(top), n(x + w), n(bottom)],
        });
      }
    return shapes;
  },
  // Faixas inclinadas que nascem numa linha de horizonte e saem pela borda de baixo.
  diagonal: (r, a, b) => {
    const top = TITLE_BAND + between(r, 28, 70);
    const run = 340 - top;
    const stripes = whole(r, 4, 7);
    const thick = between(r, 14, 26);
    const step = thick * between(r, 1.6, 2.2);
    // O grupo de faixas cruza o meio da capa: o centro do topo dele cai entre x 140 e 240.
    const start = between(r, 140, 240) - run - (stripes * step) / 2;
    const shapes: Shape[] = [];
    for (let i = 0; i < stripes; i++) {
      const x = start + i * step;
      shapes.push({
        el: "path",
        d: `M${n(x)} 340L${n(x + run)} ${n(top)}h${n(thick)}L${n(x + thick)} 340Z`,
        fill: i % 2 ? b : a,
        box: [n(x), n(top), n(x + run + thick), 340],
      });
    }
    return shapes;
  },
  // Grade de pontos com alguns faltando e um ou dois maiores.
  pontos: (r, a, b) => {
    const cols = whole(r, 4, 6);
    const step = 256 / cols;
    const radius = step * between(r, 0.26, 0.36);
    const rows = Math.floor((300 - TITLE_BAND - 16) / step);
    const big = [whole(r, 0, cols * rows - 1), whole(r, 0, cols * rows - 1)];
    const shapes: Shape[] = [];
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        if (!big.includes(i) && r() < 0.14) continue;
        const cx = 32 + step / 2 + col * step;
        const cy = TITLE_BAND + 16 + step / 2 + row * step;
        shapes.push(big.includes(i) ? circle(cx, cy, Math.min(radius * 1.7, step / 2), b) : circle(cx, cy, radius, a));
      }
    return shapes;
  },
  // Linhas onduladas paralelas, de borda a borda.
  ondas: (r, a, b) => {
    const lines = whole(r, 5, 8);
    const amp = between(r, 7, 16);
    const wave = between(r, 64, 110);
    const width = between(r, 7, 11);
    const first = TITLE_BAND + 22 + amp;
    const gap = (300 - first) / lines;
    const shapes: Shape[] = [];
    for (let i = 0; i < lines; i++) {
      const y = first + i * gap;
      let d = `M-10 ${n(y)}Q${n(-10 + wave / 4)} ${n(y - amp)} ${n(-10 + wave / 2)} ${n(y)}`;
      for (let x = -10 + wave; x <= 330 + wave / 2; x += wave / 2) d += `T${n(x)} ${n(y)}`;
      shapes.push({
        el: "path",
        d,
        stroke: i % 2 ? b : a,
        strokeWidth: n(width),
        box: [-10, n(y - amp - width / 2), 340, n(y + amp + width / 2)],
      });
    }
    return shapes;
  },
};

export function coverArt(name: string, seed?: number | null): CoverArt {
  const r = random(seed ?? nameSeed(name));
  const palette = PALETTES[Math.floor(r() * PALETTES.length)];
  const composition = COMPOSITIONS[Math.floor(r() * COMPOSITIONS.length)];
  const [a, b] = r() < 0.5 ? [palette.one, palette.two] : [palette.two, palette.one];
  return { palette, composition, shapes: DRAW[composition](r, a, b, palette.ground) };
}
