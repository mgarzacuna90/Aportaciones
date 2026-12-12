# Aportaciones — instrucciones para Claude

App web de proyectos con aportaciones (HTML/CSS/JS sin build + Supabase). Quien la usa casi siempre está en el celular y sabe poco de programación: pasos numerados, cortos y claros.

## Antes de tocar nada
1. Lee `README.md` y los documentos de `docs/` que apliquen. Si el documento y el código no coinciden, **manda el código y la base**.
2. Corre `node tests/estructura.test.js` y `node tests/logica.test.js` y apunta cuántas pasan (base al 2026-12-12: 10 y 32, 0 fallas).
3. No supongas ni inventes: separa lo verificado en el código, lo verificado en la base y lo no verificado.

## Reglas del proyecto
- **Cada archivo cambiado sube su `?v=N`** en `index.html` (caché del celular).
- **Orden de carga:** el de los `<script>` de `index.html`; `js/nucleo/estado.js` primero, `js/nucleo/nube.js` y `js/arranque.js` al final. Los scripts comparten el ámbito global; una función nueva debe ir en el archivo de su carpeta y el archivo nuevo, en `index.html`.
- **Mover o renombrar un archivo** es un cambio aparte de modificar su contenido: nunca las dos cosas a la vez.
- **Las personas viven en la tabla compartida `personas`** (se editan solo con internet y con `js/nucleo/personas_nube.js`); el resto de los datos es un solo JSON (`people`, que lleva `pid`, y `projects`). Un cambio en su forma se hace con compatibilidad hacia atrás (los datos ya guardados no traen los campos nuevos) y se documenta en `docs/DATABASE.md`.
- **Supabase:** no cambiar tablas ni permisos sin autorización explícita; cambios primero con SQL para deshacer. Las tablas `ap_` solo deben ser legibles por la cuenta del dueño.
- **Seguridad:** nunca escribir contraseñas, correos reales ni claves `service_role` en el repositorio (es público). La clave `sb_publishable_…` es pública por diseño.
- **Datos personales:** no escribir nombres ni teléfonos reales en código, pruebas ni documentos.
- **Antes de acciones destructivas** (importar un respaldo, borrar proyectos, vaciar tablas): avisar del riesgo y hacer respaldo primero.
- Español de México; moneda MXN con 2 decimales.

## Al terminar un cambio
- Actualizar el documento que corresponda (`docs/`) y la versión `?v=N`.
- Correr las dos pruebas.
- Subida a GitHub: «Add file → Upload files». Desde una computadora se puede arrastrar la carpeta; revisar que la lista muestre rutas con carpeta (`js/acciones/abonos.js`) y no nombres sueltos.
