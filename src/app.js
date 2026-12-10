/* Šeher Karton: zahtjev za ponudu s crtežom kutije */

// Kontakt podaci. Prazna polja se ne prikazuju na stranici.
// whatsapp: samo cifre s pozivnim brojem zemlje, npr. 38761000000.
const NEGOCIO = {
  whatsapp: "",
  telefono: "",
  email: "",
  messenger: "https://m.me/61587107443221",
};

document.documentElement.classList.add("js");

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const num = new Intl.NumberFormat("bs", { maximumFractionDigits: 1 });

/* ------------------------------------------------------------ kontakt */

function prepararContacto() {
  const tel = NEGOCIO.telefono.trim();
  const wa = NEGOCIO.whatsapp.replace(/\D/g, "");
  const mail = NEGOCIO.email.trim();

  if (wa) {
    const visible = "+" + wa;
    $("#via-whatsapp").href = `https://wa.me/${wa}`;
    $('[data-dato="whatsapp"]').textContent = visible;
    $('[data-requiere="whatsapp"]').hidden = false;
    $("#enviar-whatsapp").hidden = false;
  }
  if (tel) {
    $("#via-telefono").href = "tel:" + tel.replace(/[^\d+]/g, "");
    $('[data-dato="telefono"]').textContent = tel;
    $('[data-requiere="telefono"]').hidden = false;
  }
  if (mail) {
    $("#via-email").href = "mailto:" + mail;
    $('[data-dato="email"]').textContent = mail;
    $('[data-requiere="email"]').hidden = false;
  }
}

/* ------------------------------------------------------------ crtež */

const COLORES = {
  kraft:  { arriba: "#cfa97f", izq: "#b48c60", der: "#987249", linea: "#6f5134", ventana: "#3b2c1f" },
  blanco: { arriba: "#f2eee8", izq: "#dcd6cd", der: "#c2bbb0", linea: "#8f887e", ventana: "#4a3a2b" },
  negro:  { arriba: "#3d3936", izq: "#2e2b29", der: "#242220", linea: "#6a6058", ventana: "#8a6a48" },
};

const SVG = "http://www.w3.org/2000/svg";
const C30 = Math.cos(Math.PI / 6);

function el(nombre, attrs, padre) {
  const n = document.createElementNS(SVG, nombre);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(n);
  return n;
}

function dibujar(svg, { tipo, color, ventana, separadores, largo: L, ancho: A, alto: H }) {
  const W = 600, Hh = 440, margen = 64;
  const proy = (x, y, z) => [(x - y) * C30, (x + y) * 0.5 - z];

  const esquinas = [
    [0, 0, 0], [L, 0, 0], [L, A, 0], [0, A, 0],
    [0, 0, H], [L, 0, H], [L, A, H], [0, A, H],
  ].map((p) => proy(...p));
  const xs = esquinas.map((p) => p[0]);
  const ys = esquinas.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((W - margen * 2) / (maxX - minX), (Hh - margen * 2) / (maxY - minY));
  const ox = (W - (maxX - minX) * k) / 2 - minX * k;
  const oy = (Hh - (maxY - minY) * k) / 2 - minY * k;
  const P = (x, y, z) => {
    const [px, py] = proy(x, y, z);
    return [+(px * k + ox).toFixed(1), +(py * k + oy).toFixed(1)];
  };
  const pts = (...ps) => ps.map((p) => P(...p).join(",")).join(" ");

  const c = COLORES[color] || COLORES.kraft;
  svg.replaceChildren();
  const g = el("g", { "stroke-linejoin": "round" }, svg);
  const trazo = { stroke: c.linea, "stroke-width": 1.2 };

  // sjena na podu
  el("polygon", {
    points: pts([0, 0, 0], [L, 0, 0], [L, A, 0], [0, A, 0]),
    fill: "rgba(0,0,0,0.35)",
    transform: "translate(10 8)",
  }, g);

  el("polygon", { class: "cara", points: pts([0, A, 0], [L, A, 0], [L, A, H], [0, A, H]), fill: c.izq, ...trazo }, g);
  el("polygon", { class: "cara", points: pts([L, 0, 0], [L, A, 0], [L, A, H], [L, 0, H]), fill: c.der, ...trazo }, g);
  el("polygon", { class: "cara", points: pts([0, 0, H], [L, 0, H], [L, A, H], [0, A, H]), fill: c.arriba, ...trazo }, g);

  if (tipo === "tapa") {
    // donji rub poklopca
    const d = Math.min(H * 0.4, Math.max(H * 0.25, 3));
    el("polyline", {
      points: pts([0, A, H - d], [L, A, H - d], [L, 0, H - d]),
      fill: "none", stroke: c.linea, "stroke-width": 1.4,
    }, g);
  }

  if (tipo === "envio") {
    // urez jezička za zatvaranje na prednjoj strani
    const r = Math.min(L * 0.06, H * 0.3, 2.2);
    const [ax, ay] = P(L / 2 - r, A, H);
    const [bx, by] = P(L / 2 + r, A, H);
    const [mx, my] = P(L / 2, A, H - r * 1.3);
    el("path", { d: `M${ax},${ay} Q${mx},${my} ${bx},${by}`, fill: c.der, stroke: c.linea, "stroke-width": 1.2 }, g);
    // linija preklopa poklopca sa strane
    el("line", (() => { const [x1, y1] = P(L, 0, H - Math.min(H * 0.18, 1.5)); const [x2, y2] = P(L, A, H - Math.min(H * 0.18, 1.5)); return { x1, y1, x2, y2, stroke: c.linea, "stroke-width": 1, opacity: 0.8 }; })(), g);
  }

  if (ventana) {
    const m = Math.min(L, A) * 0.17;
    el("polygon", {
      points: pts([m, m, H], [L - m, m, H], [L - m, A - m, H], [m, A - m, H]),
      fill: c.ventana, "fill-opacity": 0.78, stroke: c.linea, "stroke-width": 1,
    }, g);
    if (separadores) {
      const grupo = el("g", { stroke: "rgba(239,229,215,0.55)", "stroke-width": 1 }, g);
      for (const f of [1 / 3, 2 / 3]) {
        const x = m + (L - 2 * m) * f, y = m + (A - 2 * m) * f;
        const [x1, y1] = P(x, m, H), [x2, y2] = P(x, A - m, H);
        el("line", { x1, y1, x2, y2 }, grupo);
        const [x3, y3] = P(m, y, H), [x4, y4] = P(L - m, y, H);
        el("line", { x1: x3, y1: y3, x2: x4, y2: y4 }, grupo);
      }
    }
    // odsjaj folije
    const [r1x, r1y] = P(m + (L - 2 * m) * 0.15, m, H);
    const [r2x, r2y] = P(m, m + (A - 2 * m) * 0.15, H);
    const [r3x, r3y] = P(m + (L - 2 * m) * 0.45, m, H);
    const [r4x, r4y] = P(m, m + (A - 2 * m) * 0.45, H);
    el("polygon", { points: `${r1x},${r1y} ${r3x},${r3y} ${r4x},${r4y} ${r2x},${r2y}`, fill: "rgba(255,255,255,0.12)" }, g);
  }

  // kote
  const cota = (a, b, texto, dx, dy, anchor = "middle") => {
    const [x1, y1] = P(...a), [x2, y2] = P(...b);
    el("line", { class: "cota", x1: x1 + dx * 0.5, y1: y1 + dy * 0.5, x2: x2 + dx * 0.5, y2: y2 + dy * 0.5 }, svg);
    const t = el("text", { class: "cota-txt", x: (x1 + x2) / 2 + dx, y: (y1 + y2) / 2 + dy + 5, "text-anchor": anchor }, svg);
    t.textContent = texto;
  };
  cota([0, A, 0], [L, A, 0], `${num.format(L)} cm`, -22, 22);
  cota([L, A, 0], [L, 0, 0], `${num.format(A)} cm`, 22, 22);
  cota([L, 0, 0], [L, 0, H], `${num.format(H)} cm`, 18, 0, "start");
}

/* ------------------------------------------------------------ ponuda */

const TIPOS = { tapa: "Kutija s poklopcem", envio: "Kutija za slanje", nose: "Kutija" };
const TIPOS_MSG = { tapa: "kutija s poklopcem", envio: "kutija za slanje", nose: "još ne znam" };
const BOJE = { kraft: "kraft", blanco: "bijela", negro: "crna" };
const komada = (n) => (n % 10 === 1 && n % 100 !== 11 ? "komad" : "komada");

function leer(form) {
  const f = new FormData(form);
  const n = (k) => parseFloat(String(f.get(k)).replace(",", "."));
  return {
    tipo: f.get("tipo"),
    color: f.get("color"),
    ventana: f.get("ventana") === "on",
    separadores: f.get("separadores") === "on",
    largo: n("largo"),
    ancho: n("ancho"),
    alto: n("alto"),
    cantidad: Math.round(n("cantidad")),
    contenido: String(f.get("contenido") || "").trim(),
  };
}

function validar(form, d) {
  const errores = [];
  for (const k of ["largo", "ancho", "alto"]) {
    const ok = Number.isFinite(d[k]) && d[k] >= 1 && d[k] <= 200;
    form.elements[k].setAttribute("aria-invalid", ok ? "false" : "true");
    if (!ok) errores.push(k);
  }
  const okCant = Number.isFinite(d.cantidad) && d.cantidad >= 1;
  form.elements.cantidad.setAttribute("aria-invalid", okCant ? "false" : "true");

  if (errores.length) return "Mjere upišite u centimetrima, od 1 do 200.";
  if (!okCant) return "Upišite koliko kutija trebate, najmanje jednu.";
  return "";
}

function extras(d) {
  const partes = [];
  if (d.ventana) partes.push("prozorom");
  if (d.separadores) partes.push("pregradama");
  return partes.length ? "s " + partes.join(" i ") : "bez prozora";
}

function mensaje(d) {
  const lineas = [
    "Pozdrav, Šeher Karton. Zanima me ponuda za ovu kutiju:",
    `Vrsta: ${TIPOS_MSG[d.tipo]}`,
    `Unutrašnje mjere: ${num.format(d.largo)} × ${num.format(d.ancho)} × ${num.format(d.alto)} cm`,
    `Boja: ${BOJE[d.color]}`,
    `Prozor: ${d.ventana ? "da" : "ne"}`,
    `Pregrade: ${d.separadores ? "da" : "ne"}`,
    `Količina: ${d.cantidad} ${komada(d.cantidad)}`,
  ];
  if (d.contenido) lineas.push(`Sadržaj: ${d.contenido}`);
  lineas.push("Hvala.");
  return lineas.join("\n");
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

function prepararPresupuesto() {
  const form = $("#form-caja");
  const svg = $("#caja-iso");
  if (!form || !svg) return;

  const error = $("#caja-error");
  const estado = $("#estado");
  const wa = $("#enviar-whatsapp");
  const ms = $("#enviar-messenger");
  let actual = null;

  const actualizar = () => {
    const d = leer(form);
    const fallo = validar(form, d);
    error.hidden = !fallo;
    error.textContent = fallo;
    [wa, ms].forEach((b) => b.setAttribute("aria-disabled", fallo ? "true" : "false"));
    if (fallo) { actual = null; return; }

    actual = d;
    dibujar(svg, d);
    $("#resumen-caja").textContent =
      `${TIPOS[d.tipo]}, ${num.format(d.largo)} × ${num.format(d.ancho)} × ${num.format(d.alto)} cm`;
    const boja = BOJE[d.color].charAt(0).toUpperCase() + BOJE[d.color].slice(1);
    $("#resumen-nota").textContent = `${boja}, ${extras(d)}. ${d.cantidad} ${komada(d.cantidad)}.`;

    const wad = NEGOCIO.whatsapp.replace(/\D/g, "");
    if (wad) wa.href = `https://wa.me/${wad}?text=${encodeURIComponent(mensaje(d))}`;
    estado.textContent = "";
  };

  form.addEventListener("input", actualizar);
  form.addEventListener("change", actualizar);
  form.addEventListener("submit", (e) => e.preventDefault());

  const bloquear = (e) => {
    if (!actual) {
      e.preventDefault();
      error.hidden = false;
      form.querySelector('[aria-invalid="true"]')?.focus();
      return true;
    }
    return false;
  };

  wa.addEventListener("click", (e) => { bloquear(e); });

  ms.addEventListener("click", async (e) => {
    if (bloquear(e)) return;
    const ok = await copiar(mensaje(actual));
    estado.textContent = ok
      ? "Poruka je kopirana. Zalijepite je u Messenger chat koji se upravo otvorio."
      : "Poruka se nije mogla kopirati. Kliknite Kopiraj poruku ili nam mjere napišite u chatu.";
  });

  $("#copiar").addEventListener("click", async () => {
    if (!actual) { error.hidden = false; return; }
    const ok = await copiar(mensaje(actual));
    estado.textContent = ok ? "Poruka je kopirana." : "Vaš preglednik ne dozvoljava kopiranje. Označite sažetak i kopirajte ga ručno.";
  });

  actualizar();
}

/* ------------------------------------------------------------ zaglavlje */

function prepararCabecera() {
  const top = $("#top");
  const marcar = () => top.classList.toggle("is-scrolled", window.scrollY > 8);
  marcar();
  window.addEventListener("scroll", marcar, { passive: true });
}

prepararContacto();
prepararPresupuesto();
prepararCabecera();
const anio = $("#anio");
if (anio) anio.textContent = String(new Date().getFullYear());
