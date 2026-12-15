# Soy Dueño

Página pública de soydueno.com. Propiedades para vivir e invertir.

- `public/` es lo que se publica en Cloudflare Pages (carpeta de salida: `public`, sin comando de compilación).
- `public/datos.js` contiene el WhatsApp de la empresa y las propiedades. Es el único archivo que cambia al agregar propiedades.
- `public/_worker.js` trae la tasa de referencia que publica Panora Exchange. Solo lectura, sin claves.

Antes de abrir al público: colocar el WhatsApp en `public/datos.js`.
