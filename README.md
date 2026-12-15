# Soy Dueño

Página pública de soydueno.com. Propiedades para vivir e invertir.

- `public/` es lo que se publica en Cloudflare Pages (carpeta de salida: `public`, sin comando de compilación).
- El catálogo, el WhatsApp y las solicitudes viven en Supabase (proyecto Soy Dueño). `public/datos.js` es solo el respaldo si la base no responde.
- `public/_worker.js` conecta la página con Supabase y con la tasa de referencia que publica Panora Exchange. Solo usa la clave publicable.

