/* Šeher Karton: zahtjev za ponudu s crtežom kutije */

// Kontakt podaci. Prazna polja se ne prikazuju na stranici.
// whatsapp: samo cifre s pozivnim brojem zemlje, npr. 38761000000.
const FIRMA = {
  whatsapp: "",
  telefon: "",
  email: "",
  messenger: "https://m.me/61587107443221",
};

document.documentElement.classList.add("js");

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const num = new Intl.NumberFormat("bs", { maximumFractionDigits: 1 });

/* ------------------------------------------------------------ kontakt */

function pripremiKontakt() {
  const tel = FIRMA.telefon.trim();
  const wa = FIRMA.whatsapp.replace(/\D/g, "");
  const mail = FIRMA.email.trim();

  if (wa) {
    const visible = "+" + wa;
    $("#kanal-whatsapp").href = `https://wa.me/${wa}`;
    $('[data-podatak="whatsapp"]').textContent = visible;
    $('[data-trazi="whatsapp"]').hidden = false;
    $("#posalji-whatsapp").hidden = false;
  }
  if (tel) {
    $("#kanal-telefon").href = "tel:" + tel.replace(/[^\d+]/g, "");
    $('[data-podatak="telefon"]').textContent = tel;
    $('[data-trazi="telefon"]').hidden = false;
  }
  if (mail) {
    $("#kanal-email").href = "mailto:" + mail;
    $('[data-podatak="email"]').textContent = mail;
    $('[data-trazi="email"]').hidden = false;
  }
}

/* ------------------------------------------------------------ crtež */

const BOJE_CRTEZA = {
  kraft:  { vrh: "#cfa97f", lijevo: "#b48c60", desno: "#987249", linija: "#6f5134", prozor: "#3b2c1f" },
  bijela: { vrh: "#f2eee8", lijevo: "#dcd6cd", desno: "#c2bbb0", linija: "#8f887e", prozor: "#4a3a2b" },
  crna:   { vrh: "#3d3936", lijevo: "#2e2b29", desno: "#242220", linija: "#6a6058", prozor: "#8a6a48" },
};

const SVG = "http://www.w3.org/2000/svg";
const C30 = Math.cos(Math.PI / 6);

function el(naziv, atributi, roditelj) {
  const n = document.createElementNS(SVG, naziv);
  for (const k in atributi) n.setAttribute(k, atributi[k]);
  if (roditelj) roditelj.appendChild(n);
  return n;
}

function nacrtaj(svg, { vrsta, boja, prozor, pregrade, duzina: L, sirina: A, visina: H }) {
  const W = 600, Hh = 440, margina = 64;
  const proj = (x, y, z) => [(x - y) * C30, (x + y) * 0.5 - z];

  const uglovi = [
    [0, 0, 0], [L, 0, 0], [L, A, 0], [0, A, 0],
    [0, 0, H], [L, 0, H], [L, A, H], [0, A, H],
  ].map((p) => proj(...p));
  const xs = uglovi.map((p) => p[0]);
  const ys = uglovi.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((W - margina * 2) / (maxX - minX), (Hh - margina * 2) / (maxY - minY));
  const ox = (W - (maxX - minX) * k) / 2 - minX * k;
  const oy = (Hh - (maxY - minY) * k) / 2 - minY * k;
  const P = (x, y, z) => {
    const [px, py] = proj(x, y, z);
    return [+(px * k + ox).toFixed(1), +(py * k + oy).toFixed(1)];
  };
  const pts = (...ps) => ps.map((p) => P(...p).join(",")).join(" ");

  const c = BOJE_CRTEZA[boja] || BOJE_CRTEZA.kraft;
  svg.replaceChildren();
  const g = el("g", { "stroke-linejoin": "round" }, svg);
  const potez = { stroke: c.linija, "stroke-width": 1.2 };

  // sjena na podu
  el("polygon", {
    points: pts([0, 0, 0], [L, 0, 0], [L, A, 0], [0, A, 0]),
    fill: "rgba(0,0,0,0.35)",
    transform: "translate(10 8)",
  }, g);

  el("polygon", { class: "strana", points: pts([0, A, 0], [L, A, 0], [L, A, H], [0, A, H]), fill: c.lijevo, ...potez }, g);
  el("polygon", { class: "strana", points: pts([L, 0, 0], [L, A, 0], [L, A, H], [L, 0, H]), fill: c.desno, ...potez }, g);
  el("polygon", { class: "strana", points: pts([0, 0, H], [L, 0, H], [L, A, H], [0, A, H]), fill: c.vrh, ...potez }, g);

  if (vrsta === "poklopac") {
    // donji rub poklopca
    const d = Math.min(H * 0.4, Math.max(H * 0.25, 3));
    el("polyline", {
      points: pts([0, A, H - d], [L, A, H - d], [L, 0, H - d]),
      fill: "none", stroke: c.linija, "stroke-width": 1.4,
    }, g);
  }

  if (vrsta === "slanje") {
    // urez jezička za zatvaranje na prednjoj strani
    const r = Math.min(L * 0.06, H * 0.3, 2.2);
    const [ax, ay] = P(L / 2 - r, A, H);
    const [bx, by] = P(L / 2 + r, A, H);
    const [mx, my] = P(L / 2, A, H - r * 1.3);
    el("path", { d: `M${ax},${ay} Q${mx},${my} ${bx},${by}`, fill: c.desno, stroke: c.linija, "stroke-width": 1.2 }, g);
    // linija preklopa poklopca sa strane
    el("line", (() => { const [x1, y1] = P(L, 0, H - Math.min(H * 0.18, 1.5)); const [x2, y2] = P(L, A, H - Math.min(H * 0.18, 1.5)); return { x1, y1, x2, y2, stroke: c.linija, "stroke-width": 1, opacity: 0.8 }; })(), g);
  }

  if (prozor) {
    const m = Math.min(L, A) * 0.17;
    el("polygon", {
      points: pts([m, m, H], [L - m, m, H], [L - m, A - m, H], [m, A - m, H]),
      fill: c.prozor, "fill-opacity": 0.78, stroke: c.linija, "stroke-width": 1,
    }, g);
    if (pregrade) {
      const grupa = el("g", { stroke: "rgba(239,229,215,0.55)", "stroke-width": 1 }, g);
      for (const f of [1 / 3, 2 / 3]) {
        const x = m + (L - 2 * m) * f, y = m + (A - 2 * m) * f;
        const [x1, y1] = P(x, m, H), [x2, y2] = P(x, A - m, H);
        el("line", { x1, y1, x2, y2 }, grupa);
        const [x3, y3] = P(m, y, H), [x4, y4] = P(L - m, y, H);
        el("line", { x1: x3, y1: y3, x2: x4, y2: y4 }, grupa);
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
  const kota = (a, b, tekst, dx, dy, sidro = "middle") => {
    const [x1, y1] = P(...a), [x2, y2] = P(...b);
    el("line", { class: "kota", x1: x1 + dx * 0.5, y1: y1 + dy * 0.5, x2: x2 + dx * 0.5, y2: y2 + dy * 0.5 }, svg);
    const t = el("text", { class: "kota-tekst", x: (x1 + x2) / 2 + dx, y: (y1 + y2) / 2 + dy + 5, "text-anchor": sidro }, svg);
    t.textContent = tekst;
  };
  kota([0, A, 0], [L, A, 0], `${num.format(L)} cm`, -22, 22);
  kota([L, A, 0], [L, 0, 0], `${num.format(A)} cm`, 22, 22);
  kota([L, 0, 0], [L, 0, H], `${num.format(H)} cm`, 18, 0, "start");
}

/* ------------------------------------------------------------ ponuda */

const VRSTE = { poklopac: "Kutija s poklopcem", slanje: "Kutija za slanje", neznam: "Kutija" };
const VRSTE_PORUKA = { poklopac: "kutija s poklopcem", slanje: "kutija za slanje", neznam: "još ne znam" };
const BOJE = { kraft: "kraft", bijela: "bijela", crna: "crna" };
const komada = (n) => (n % 10 === 1 && n % 100 !== 11 ? "komad" : "komada");

function procitaj(obrazac) {
  const f = new FormData(obrazac);
  const n = (k) => parseFloat(String(f.get(k)).replace(",", "."));
  return {
    vrsta: f.get("vrsta"),
    boja: f.get("boja"),
    prozor: f.get("prozor") === "on",
    pregrade: f.get("pregrade") === "on",
    duzina: n("duzina"),
    sirina: n("sirina"),
    visina: n("visina"),
    kolicina: Math.round(n("kolicina")),
    sadrzaj: String(f.get("sadrzaj") || "").trim(),
  };
}

function provjeri(obrazac, d) {
  const greske = [];
  for (const k of ["duzina", "sirina", "visina"]) {
    const ok = Number.isFinite(d[k]) && d[k] >= 1 && d[k] <= 200;
    obrazac.elements[k].setAttribute("aria-invalid", ok ? "false" : "true");
    if (!ok) greske.push(k);
  }
  const okKol = Number.isFinite(d.kolicina) && d.kolicina >= 1;
  obrazac.elements.kolicina.setAttribute("aria-invalid", okKol ? "false" : "true");

  if (greske.length) return "Mjere upišite u centimetrima, od 1 do 200.";
  if (!okKol) return "Upišite koliko kutija trebate, najmanje jednu.";
  return "";
}

function dodaci(d) {
  const dijelovi = [];
  if (d.prozor) dijelovi.push("prozorom");
  if (d.pregrade) dijelovi.push("pregradama");
  return dijelovi.length ? "s " + dijelovi.join(" i ") : "bez prozora";
}

function poruka(d) {
  const redovi = [
    "Pozdrav, Šeher Karton. Zanima me ponuda za ovu kutiju:",
    `Vrsta: ${VRSTE_PORUKA[d.vrsta]}`,
    `Unutrašnje mjere: ${num.format(d.duzina)} × ${num.format(d.sirina)} × ${num.format(d.visina)} cm`,
    `Boja: ${BOJE[d.boja]}`,
    `Prozor: ${d.prozor ? "da" : "ne"}`,
    `Pregrade: ${d.pregrade ? "da" : "ne"}`,
    `Količina: ${d.kolicina} ${komada(d.kolicina)}`,
  ];
  if (d.sadrzaj) redovi.push(`Sadržaj: ${d.sadrzaj}`);
  redovi.push("Hvala.");
  return redovi.join("\n");
}

async function kopiraj(tekst) {
  try {
    await navigator.clipboard.writeText(tekst);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = tekst;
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

function pripremiPonudu() {
  const obrazac = $("#obrazac-kutija");
  const svg = $("#kutija-iso");
  if (!obrazac || !svg) return;

  const greska = $("#kutija-greska");
  const status = $("#status");
  const wa = $("#posalji-whatsapp");
  const ms = $("#posalji-messenger");
  let trenutna = null;

  const osvjezi = () => {
    const d = procitaj(obrazac);
    const problem = provjeri(obrazac, d);
    greska.hidden = !problem;
    greska.textContent = problem;
    [wa, ms].forEach((b) => b.setAttribute("aria-disabled", problem ? "true" : "false"));
    if (problem) { trenutna = null; return; }

    trenutna = d;
    nacrtaj(svg, d);
    $("#sazetak-kutija").textContent =
      `${VRSTE[d.vrsta]}, ${num.format(d.duzina)} × ${num.format(d.sirina)} × ${num.format(d.visina)} cm`;
    const boja = BOJE[d.boja].charAt(0).toUpperCase() + BOJE[d.boja].slice(1);
    $("#sazetak-napomena").textContent = `${boja}, ${dodaci(d)}. ${d.kolicina} ${komada(d.kolicina)}.`;

    const wad = FIRMA.whatsapp.replace(/\D/g, "");
    if (wad) wa.href = `https://wa.me/${wad}?text=${encodeURIComponent(poruka(d))}`;
    status.textContent = "";
  };

  obrazac.addEventListener("input", osvjezi);
  obrazac.addEventListener("change", osvjezi);
  obrazac.addEventListener("submit", (e) => e.preventDefault());

  const blokiraj = (e) => {
    if (!trenutna) {
      e.preventDefault();
      greska.hidden = false;
      obrazac.querySelector('[aria-invalid="true"]')?.focus();
      return true;
    }
    return false;
  };

  wa.addEventListener("click", (e) => { blokiraj(e); });

  ms.addEventListener("click", async (e) => {
    if (blokiraj(e)) return;
    const ok = await kopiraj(poruka(trenutna));
    status.textContent = ok
      ? "Poruka je kopirana. Zalijepite je u Messenger chat koji se upravo otvorio."
      : "Poruka se nije mogla kopirati. Kliknite Kopiraj poruku ili nam mjere napišite u chatu.";
  });

  $("#kopiraj").addEventListener("click", async () => {
    if (!trenutna) { greska.hidden = false; return; }
    const ok = await kopiraj(poruka(trenutna));
    status.textContent = ok ? "Poruka je kopirana." : "Vaš preglednik ne dozvoljava kopiranje. Označite sažetak i kopirajte ga ručno.";
  });

  osvjezi();
}

/* ------------------------------------------------------------ zaglavlje */

function pripremiZaglavlje() {
  const vrh = $("#vrh");
  const oznaci = () => vrh.classList.toggle("skrolano", window.scrollY > 8);
  oznaci();
  window.addEventListener("scroll", oznaci, { passive: true });
}

pripremiKontakt();
pripremiPonudu();
pripremiZaglavlje();
const godina = $("#godina");
if (godina) godina.textContent = String(new Date().getFullYear());
