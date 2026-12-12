# Aportaciones

App web (HTML + CSS + JavaScript, sin framework ni build) para llevar proyectos con aportaciones: lista de participantes, abonos por persona con comprobante, gastos con comprobante, pendientes por persona, tareas, gastos pendientes y reporte en PDF. Se usa desde el celular y funciona también sin internet (los datos viven en el navegador y se sincronizan con Supabase).

- Frontend: sitio estático en GitHub Pages. Entrada única: `index.html`.
- Datos: se guardan como un solo documento JSON (`{people, projects}`) en el navegador (`localStorage`, clave `aportes`) y en Supabase (tabla `ap_datos`, fila 1). Respaldos diarios en `ap_respaldos` (los últimos 10).
- Personas: la lista de personas es compartida con las demás apps (tabla `personas`). Agregar, editar o quitar personas exige internet; lo demás funciona sin conexión.
- Acceso: solo la cuenta del dueño en Supabase (la misma que usa como dueño en la app de préstamos). La segunda cuenta de préstamos y la del socio no pueden leer estos datos.
- Librerías externas: jsPDF (reporte PDF) y supabase-js, desde CDN.
- Sin `package.json` ni build. Pruebas con Node (sin dependencias): `node tests/estructura.test.js` y `node tests/logica.test.js`.

## Estructura
```
index.html                         entrada (carga los archivos en este orden)
css/estilos.css
js/nucleo/    estado.js            datos en memoria, utilidades y cálculos (paid, owe, tot…)
              modales.js           ventanas emergentes y el formulario genérico sheet()
              render.js            render(): portada o proyecto abierto
              nube.js              sincronización con Supabase (login, pull, push, respaldos)
              personas_nube.js     lista compartida de personas (tabla `personas`): sincronizar, alta, edición y baja
js/vistas/    inicio.js            portada: proyectos, pendientes por persona, registros rápidos
              proyecto.js          pantalla de un proyecto (resumen, participantes, abonos, gastos)
js/acciones/  personas, configuracion, proyectos, abonos, gastos, tareas, pendientes
js/reportes/  respaldo.js (descargar/importar JSON), pdf.js (reporte del proyecto)
js/arranque.js                     primera ejecución (siempre al final)
docs/                              arquitectura, base de datos, reglas, funciones y problemas conocidos
supabase/migrations/               descripción de las tablas que ya existen (no se ejecuta)
tests/                             estructura.test.js y logica.test.js
```
**Orden de carga:** el de las etiquetas `<script>` de `index.html` (scripts clásicos que comparten el ámbito global). `estado.js` va primero, `nube.js` y `arranque.js` al final.

## Documentación
`CLAUDE.md` (reglas de trabajo) · `docs/ARCHITECTURE.md` · `docs/DATABASE.md` · `docs/BUSINESS_RULES.md` · `docs/FEATURES_AND_ISSUES.md`.

## Configuración
La dirección del proyecto y la clave pública (`sb_publishable_…`) están en `js/nucleo/nube.js`. La clave pública lo es por diseño. Cualquier otra clave (service_role) NUNCA debe ir en el repositorio.

## Despliegue
Sitio estático en GitHub Pages. Para actualizar: subir los archivos al repositorio (con sus carpetas), subir el `?v=N` de los archivos cambiados en `index.html` y recargar.
