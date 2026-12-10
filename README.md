# Šeher Karton

Statična web stranica Šeher Kartona (Novi Šeher, Bosna i Hercegovina), objavljena na https://seherkarton.z-one.dev

- `src/`: HTML, CSS i JS bez frameworka. Fotografije se pišu kao `<foto n="..." sizes="..." alt="...">`, a build ih pretvara u `<img>` sa `srcset`.
- `originales/`: originalne fotografije kutija.
- `npm run build` pravi `dist/` (minificirani CSS i JS). `npm run serve` ga pokreće na portu 4173.

## Kontakt podaci

Nalaze se u `src/app.js`, u objektu `NEGOCIO`. WhatsApp, telefon i e-mail su prazni i ne prikazuju se. Kad se upiše `whatsapp`, pojavljuju se dugme «Pošalji na WhatsApp» (s gotovom porukom) i red u odjeljku Kontakt.

## Objava (Hostinger)

Stranica `seherkarton.z-one.dev` na hosting računu z-one.dev. `dist/` se zapakuje u zip, otpremi u `public_html` i objavi operacijom «Deploy static site archive».
