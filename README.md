# Soy Dueño

Página pública de soydueno.com. Propiedades para vivir e invertir.

- `public/` es la página. Cloudflare Workers la publica con `wrangler.jsonc`, sin más ajustes.
- El catálogo, el WhatsApp y las solicitudes viven en Supabase (proyecto Soy Dueño). `public/datos.js` es solo el respaldo si la base no responde.
- `src/worker.js` conecta la página con Supabase y con la tasa de referencia que publica Panora Exchange. Solo usa la clave publicable.

