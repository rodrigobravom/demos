// Protótipo descartável: três caminhos de arte de capa gerada pelo nome, para o usuário escolher vendo.
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/demos/package.json")("playwright");

const out = process.argv[2];
const NAMES = ["Primeiro EP", "Verão 2026", "Ensaio aberto", "Fita do quarto", "Ponte v3", "Noite de domingo"];

function hash(text) {
  let h = 0x811c9dc5;
  for (const ch of text.normalize("NFC").toLowerCase()) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];

// Paletas escolhidas a dedo (fundo, cor 1, cor 2, tinta do título). Nada de violeta/índigo.
const PALETTES = [
  ["#E9DFCC", "#D9482B", "#1F3A5F", "#1A1A1A"],
  ["#1E3B2F", "#E3A72F", "#E8DCC8", "#F2EDE4"],
  ["#F1B5B0", "#0F5257", "#F4E9DA", "#0F5257"],
  ["#141414", "#F26B1D", "#E9E4D8", "#E9E4D8"],
  ["#9CC5D9", "#F2C230", "#1D3557", "#1D3557"],
  ["#5B6236", "#F4B393", "#EFE6D2", "#EFE6D2"],
  ["#A23B2A", "#F0D9B5", "#2B2B2B", "#F0D9B5"],
  ["#16324F", "#E9C46A", "#F4A261", "#F4EBDD"],
  ["#5E1F28", "#F2A7A0", "#F5EBDD", "#F5EBDD"],
  ["#2F6F62", "#F5E6C8", "#E07A5F", "#F5E6C8"],
  ["#C9C5BC", "#E4572E", "#2D2D2D", "#2D2D2D"],
  ["#F3E3A1", "#1B1B1B", "#D1495B", "#1B1B1B"],
];

const title = (name, ink, opts = {}) => {
  const { x = 22, y = 40, size = 17, display = false, anchor = "start" } = opts;
  const family = display ? "var(--font-unbounded)" : "var(--font-onest)";
  const weight = display ? 800 : 500;
  return `<text x="${x}" y="${y}" fill="${ink}" text-anchor="${anchor}" style="font-family:${family};font-weight:${weight};font-size:${size}px;letter-spacing:${display ? "-0.02em" : "0"}">${name}</text>`;
};

// A: pôster de formas, composições geométricas como capas de selo dos anos 60/70.
function formas(name) {
  const r = rng(hash(name));
  const [bg, a, b, ink] = PALETTES[hash(name) % PALETTES.length];
  const kind = pick(r, ["sol", "aneis", "metades", "barras", "arcos", "diagonal"]);
  let art = "";
  if (kind === "sol") {
    const cy = 180 + r() * 60;
    art = `<circle cx="${120 + r() * 80}" cy="${cy}" r="${70 + r() * 30}" fill="${a}"/>`;
    for (let i = 0; i < 6; i++) art += `<rect x="0" y="${cy + 10 + i * 14}" width="320" height="${4 + i}" fill="${bg}"/>`;
    art += `<rect x="0" y="${cy + 100}" width="320" height="200" fill="${b}"/>`;
  } else if (kind === "aneis") {
    const cx = 160 + (r() - 0.5) * 120, cy = 190 + (r() - 0.5) * 60;
    for (let i = 7; i > 0; i--) art += `<circle cx="${cx}" cy="${cy}" r="${i * 19}" fill="${i % 2 ? a : bg}"/>`;
    art += `<circle cx="${cx}" cy="${cy}" r="10" fill="${b}"/>`;
  } else if (kind === "metades") {
    art = `<path d="M40 280 A80 80 0 0 1 200 280 Z" fill="${a}"/><path d="M120 120 A80 80 0 0 0 280 120 Z" fill="${b}"/><rect x="40" y="280" width="240" height="8" fill="${ink}"/>`;
  } else if (kind === "barras") {
    for (let i = 0; i < 5; i++) {
      const w = 80 + r() * 200;
      art += `<rect x="${r() > 0.5 ? 0 : 320 - w}" y="${90 + i * 42}" width="${w}" height="30" fill="${i % 2 ? b : a}"/>`;
    }
  } else if (kind === "arcos") {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        art += `<path d="M${30 + j * 135} ${300 - i * 120} v-50 a62 62 0 0 1 124 0 v50 Z" fill="${(i + j) % 2 ? a : b}"/>`;
  } else {
    art = `<g transform="rotate(-30 160 190)">`;
    for (let i = 0; i < 6; i++) art += `<rect x="-60" y="${110 + i * 26}" width="440" height="14" fill="${i % 2 ? a : b}"/>`;
    art += `</g>`;
  }
  return `<rect width="320" height="320" fill="${bg}"/>${art}${title(name, ink)}`;
}

// B: granulado, manchas de cor desfocadas com grão, como capa de bedroom pop.
function granulado(name, id) {
  const r = rng(hash(name) ^ 0x9e37);
  const [bg, a, b, ink] = PALETTES[(hash(name) >>> 3) % PALETTES.length];
  let blobs = "";
  for (let i = 0; i < 3; i++)
    blobs += `<circle cx="${40 + r() * 240}" cy="${60 + r() * 220}" r="${70 + r() * 70}" fill="${i === 1 ? b : a}" opacity="${0.75 + r() * 0.25}"/>`;
  return `<defs>
    <filter id="blur${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${26 + r() * 14}"/></filter>
    <filter id="grain${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0"/></filter>
  </defs>
  <rect width="320" height="320" fill="${bg}"/>
  <g filter="url(#blur${id})">${blobs}</g>
  <rect width="320" height="320" filter="url(#grain${id})" opacity="0.55"/>
  ${title(name.toUpperCase(), ink, { y: 296, size: 19, display: true })}`;
}

// C: fita, a capinha de fita cassete: listras de cor, etiqueta com o nome escrito e os carretéis.
function fita(name) {
  const r = rng(hash(name) ^ 0x51ed);
  const [bg, a, b, ink] = PALETTES[(hash(name) >>> 5) % PALETTES.length];
  const top = 196 + Math.floor(r() * 24);
  const n = 3 + Math.floor(r() * 3);
  let stripes = "";
  for (let i = 0; i < n; i++) stripes += `<rect x="0" y="${top + i * 22}" width="320" height="${12 + (i % 2) * 6}" fill="${i % 2 ? b : a}"/>`;
  const reel = (cx) => `<circle cx="${cx}" cy="${top - 62}" r="26" fill="none" stroke="${ink}" stroke-width="5"/>` +
    [0, 60, 120].map((d) => `<rect x="${cx - 3}" y="${top - 82}" width="6" height="14" fill="${ink}" transform="rotate(${d} ${cx} ${top - 62})"/>`).join("");
  return `<rect width="320" height="320" fill="${bg}"/>
  <rect x="22" y="24" width="276" height="66" rx="4" fill="${b === ink ? a : b}" opacity="0.95"/>
  ${title(name, ink === (b === ink ? a : b) ? bg : ink, { x: 34, y: 58, size: 20 })}
  <line x1="34" x2="286" y1="74" y2="74" stroke="${ink}" stroke-opacity="0.35"/>
  ${reel(110)}${reel(210)}<rect x="136" y="${top - 70}" width="48" height="16" fill="${ink}" opacity="0.6"/>
  ${stripes}
  <text x="298" y="304" text-anchor="end" fill="${ink}" style="font-family:var(--font-unbounded);font-weight:800;font-size:13px">C-${30 + (hash(name) % 4) * 15}</text>`;
}

const svg = (body) => `<svg viewBox="0 0 320 320" width="200" height="200" style="display:block;border-radius:6px">${body}</svg>`;
const row = (label, fn) => `<section style="margin-bottom:34px">
  <h2 style="font-family:var(--font-unbounded);font-weight:800;font-size:22px;margin:0 0 14px;color:#EDE8DF">${label}</h2>
  <div style="display:flex;gap:16px">${NAMES.map((n, i) => `<figure style="margin:0">${svg(fn(n, label[0] + i))}<figcaption style="margin-top:8px;font:500 13px var(--font-onest);color:#B9B3A8">${n}</figcaption></figure>`).join("")}</div>
</section>`;

const html = `<main style="padding:32px;background:#141414;min-height:100vh">
  ${row("A. Formas", formas)}${row("B. Granulado", granulado)}${row("C. Fita", fita)}
</main>`;

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1350, height: 900 } });
await page.goto("http://localhost:3000/privacidade", { waitUntil: "networkidle" });
await page.evaluate((h) => { document.body.innerHTML = h; document.body.style.margin = "0"; }, html);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/capas-caminhos.png`, fullPage: true });
await browser.close();
