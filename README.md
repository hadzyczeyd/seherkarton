# Šeher Karton

Web estática de Šeher Karton (Novi Šeher, Bosnia y Herzegovina), publicada en https://seherkarton.z-one.dev

- `src/`: HTML, CSS y JS sin framework. Las fotos se escriben como `<foto n="..." sizes="..." alt="...">` y el build las convierte en `<img>` con `srcset`.
- `originales/`: fotos originales del negocio.
- `npm run build` genera `dist/` (CSS y JS minificados). `npm run serve` lo sirve en el puerto 4173.

## Datos de contacto

Están en `src/app.js`, en el objeto `NEGOCIO`. WhatsApp, teléfono y correo están vacíos y no se muestran. Al rellenar `whatsapp` aparecen el botón «Enviar por WhatsApp» (con el mensaje ya escrito) y la línea en Contacto.

## Despliegue (Hostinger)

Sitio `seherkarton.z-one.dev` en la cuenta de hosting de z-one.dev. Se sube `dist/` comprimido y se despliega con «Deploy static site archive».
