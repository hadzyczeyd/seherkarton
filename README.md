# Šeher Karton

Statična web stranica Šeher Kartona (Novi Šeher, Bosna i Hercegovina), objavljena na https://seherkarton.z-one.dev

- `src/`: HTML, CSS i JS bez frameworka. Fotografije se pišu kao `<foto n="..." sizes="..." alt="..." [odmah]>`, a build ih pretvara u `<img>` sa `srcset`. Atribut `odmah` znači da se slika učitava odmah (naslovna fotografija).
- `src/img/studio/`: fotografije za stranicu, u više širina (`naziv-SIRINA.webp`).
- `originali/`: originalne fotografije kutija. `originali/studio/`: iste kutije na studijskoj pozadini (izvor za `src/img/studio/`).
- `alati/`: skripte za studijsku pozadinu (`studio.py`), korekciju boja (`boje.py`) i predložak OG slike (`og-slika.html`).
- `npm run build` pravi `dist/` (minificirani CSS i JS). `npm run serve` ga pokreće na portu 4173.

## Kontakt podaci

E-mail `seherkarton@gmail.com` i Messenger. U `src/app.js` (objekat `FIRMA`) koriste se za dugme «Pošalji e-mailom», koje otvara e-mail s gotovom porukom. Ista adresa je upisana i u `src/index.html` (kontakt, podnožje, JSON-LD) i u `src/llms.txt`. WhatsApp i telefon se ne koriste.

## Pretraživači i AI asistenti

- JSON-LD u `src/index.html`: LocalBusiness, WebSite, WebPage i FAQPage. Pitanja u JSON-LD moraju biti ista kao u sekciji «Česta pitanja».
- `src/llms.txt`: sažetak za AI asistente. `src/robots.txt` izričito dozvoljava AI pretraživače.
- `src/sitemap.xml`: sadrži i slike.

## Objava (Hostinger)

Stranica `seherkarton.z-one.dev` na hosting računu z-one.dev. `dist/` se zapakuje u zip, otpremi u `public_html` i objavi operacijom «Deploy static site archive».
