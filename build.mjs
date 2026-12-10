// Construye dist/ a partir de src/:
// - expande <foto n="..." sizes="..." alt="..." [eager]></foto> en <img> con srcset
// - minifica CSS y JS con esbuild
// - copia el resto de archivos tal cual
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { transform } from "esbuild";

const SRC = "src";
const OUT = "dist";
const FOTOS = join(SRC, "img/fotos");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(SRC, OUT, { recursive: true, filter: (p) => !/\.(html|css|js)$/.test(p) || p.endsWith(".htaccess") });

// Variantes disponibles por foto: nombre-ANCHO.webp
const variantes = {};
for (const f of readdirSync(FOTOS)) {
  const m = f.match(/^(.+)-(\d+)\.webp$/);
  if (!m) continue;
  (variantes[m[1]] ??= []).push(Number(m[2]));
}
for (const k in variantes) variantes[k].sort((a, b) => a - b);

// Proporciones: lee la cabecera RIFF/VP8 de la variante mayor
function medidas(nombre) {
  const w = variantes[nombre].at(-1);
  const b = readFileSync(join(FOTOS, `${nombre}-${w}.webp`));
  const tipo = b.toString("ascii", 12, 16);
  if (tipo === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (tipo === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (tipo === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error("webp desconocido: " + nombre);
}

const attr = (s, k) => (s.match(new RegExp(`${k}="([^"]*)"`)) || [])[1];

let html = readFileSync(join(SRC, "index.html"), "utf8");
html = html.replace(/<foto\b([^>]*)><\/foto>/g, (_, a) => {
  const n = attr(a, "n");
  if (!variantes[n]) throw new Error("foto no encontrada: " + n);
  const [w, h] = medidas(n);
  const eager = /\beager\b/.test(a);
  const srcset = variantes[n].map((v) => `/img/fotos/${n}-${v}.webp ${v}w`).join(", ");
  const media = variantes[n].find((v) => v >= 800) ?? variantes[n].at(-1);
  return `<img src="/img/fotos/${n}-${media}.webp" srcset="${srcset}" sizes="${attr(a, "sizes")}" width="${w}" height="${h}" alt="${attr(a, "alt")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
});
if (/<foto\b/.test(html)) throw new Error("quedan <foto> sin expandir");
writeFileSync(join(OUT, "index.html"), html);

const css = await transform(readFileSync(join(SRC, "styles.css"), "utf8"), { loader: "css", minify: true });
writeFileSync(join(OUT, "styles.css"), css.code);
const js = await transform(readFileSync(join(SRC, "app.js"), "utf8"), { loader: "js", minify: true, target: "es2020" });
writeFileSync(join(OUT, "app.js"), js.code);

console.log("dist listo:", Object.keys(variantes).length, "fotos");
