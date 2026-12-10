// Pravi dist/ iz src/:
// - pretvara <foto n="..." sizes="..." alt="..." [odmah]></foto> u <img> sa srcset
// - minificira CSS i JS pomoću esbuild-a
// - ostale fajlove kopira bez izmjena
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { transform } from "esbuild";

const IZVOR = "src";
const IZLAZ = "dist";
const SLIKE = join(IZVOR, "img/studio");

rmSync(IZLAZ, { recursive: true, force: true });
mkdirSync(IZLAZ, { recursive: true });
cpSync(IZVOR, IZLAZ, { recursive: true, filter: (p) => !/\.(html|css|js)$/.test(p) || p.endsWith(".htaccess") });

// Dostupne širine za svaku sliku: naziv-SIRINA.webp
const varijante = {};
for (const f of readdirSync(SLIKE)) {
  const m = f.match(/^(.+)-(\d+)\.webp$/);
  if (!m) continue;
  (varijante[m[1]] ??= []).push(Number(m[2]));
}
for (const k in varijante) varijante[k].sort((a, b) => a - b);

// Dimenzije: čita RIFF/VP8 zaglavlje najveće varijante
function dimenzije(naziv) {
  const w = varijante[naziv].at(-1);
  const b = readFileSync(join(SLIKE, `${naziv}-${w}.webp`));
  const vrsta = b.toString("ascii", 12, 16);
  if (vrsta === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (vrsta === "VP8L") {
    const bitovi = b.readUInt32LE(21);
    return [(bitovi & 0x3fff) + 1, ((bitovi >> 14) & 0x3fff) + 1];
  }
  if (vrsta === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error("nepoznat webp: " + naziv);
}

const atribut = (s, k) => (s.match(new RegExp(`${k}="([^"]*)"`)) || [])[1];

let html = readFileSync(join(IZVOR, "index.html"), "utf8");
html = html.replace(/<foto\b([^>]*)><\/foto>/g, (_, a) => {
  const n = atribut(a, "n");
  if (!varijante[n]) throw new Error("slika nije pronađena: " + n);
  const [w, h] = dimenzije(n);
  const odmah = /\bodmah\b/.test(a);
  const srcset = varijante[n].map((v) => `/img/studio/${n}-${v}.webp ${v}w`).join(", ");
  const srednja = varijante[n].find((v) => v >= 800) ?? varijante[n].at(-1);
  return `<img src="/img/studio/${n}-${srednja}.webp" srcset="${srcset}" sizes="${atribut(a, "sizes")}" width="${w}" height="${h}" alt="${atribut(a, "alt")}" ${odmah ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
});
if (/<foto\b/.test(html)) throw new Error("ostali su neobrađeni <foto> tagovi");

const css = await transform(readFileSync(join(IZVOR, "styles.css"), "utf8"), { loader: "css", minify: true });
writeFileSync(join(IZLAZ, "styles.css"), css.code);
const js = await transform(readFileSync(join(IZVOR, "app.js"), "utf8"), { loader: "js", minify: true, target: "es2020" });
writeFileSync(join(IZLAZ, "app.js"), js.code);

// Verzija u adresi, da keš ne posluži stari CSS/JS
const verzija = (s) => createHash("sha256").update(s).digest("hex").slice(0, 8);
html = html.replace('href="/styles.css"', `href="/styles.css?v=${verzija(css.code)}"`).replace('src="/app.js"', `src="/app.js?v=${verzija(js.code)}"`);
writeFileSync(join(IZLAZ, "index.html"), html);

console.log("dist spreman:", Object.keys(varijante).length, "slika");
