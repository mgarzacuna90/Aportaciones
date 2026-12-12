# Arquitectura

## Qué es
Aplicación de una sola página sin build. Todo el estado vive en la variable global `db = {people:[], projects:[]}` y se pinta con funciones que devuelven HTML (`home()`, `proj(p)`) dentro de `<main id="app">` mediante `render()`. Los botones usan `onclick` en línea que llaman funciones globales.

## Archivos y orden de carga (el de `index.html`)
| # | Archivo | Contenido |
|---|---|---|
| 1 | `js/nucleo/estado.js` | `$`, `db`, `V` (vista actual), `uid`, `m` (pesos), `e` (escapar HTML), `today`, `save`, `pname`, `P` (proyecto abierto), `paid`, `owe`, `mem`, `tot`, `bal` |
| 2 | `js/nucleo/modales.js` | ventanas (`openOv`/`closeOv`, botón atrás), `img` (redimensiona comprobantes), `sheet` (formulario genérico), `filterCk`, `allCk` |
| 3 | `js/nucleo/render.js` | `render` |
| 4 | `js/vistas/inicio.js` | `debts`, `home`, `selectProjModal`, `quickPay`, `quickExp`, `quickTask` |
| 5 | `js/vistas/proyecto.js` | `R` (fila de abono/gasto), `byD`, `proj` (pestañas Resumen, Participantes, Abonos, Gastos) |
| 6-12 | `js/acciones/*.js` | personas, configuracion, proyectos, abonos, gastos (+`viewImg`), tareas, pendientes |
| 13-14 | `js/reportes/*.js` | `respaldo.js` (`getC`, `dl`, `exportDB`, `importDB`), `pdf.js` |
| 15 | `js/nucleo/nube.js` | Supabase: `cloudLogin`, `cloudInit`, `cloudPull`, `cloudSched`, `cloudPush`, respaldos diarios |
| 16 | `js/nucleo/personas_nube.js` | lista compartida de personas: `syncPersonas`, `personaAlta`, `personaEditar`, `personaQuitar`, `telNorm` |
| 17 | `js/arranque.js` | `sortP(); render(); cloudInit();` |

Son scripts clásicos: las funciones y las variables `const`/`let` del nivel superior son visibles entre archivos, pero nada debe **ejecutarse** al cargar un archivo si depende de otro que carga después.

## Persistencia y sincronización
1. Al abrir: `db` se lee de `localStorage['aportes']`. Después `cloudInit` revisa la sesión de Supabase; sin sesión muestra el inicio de sesión.
2. `cloudPull`: lee `ap_datos` (fila 1). Si la nube trae datos, reemplazan a los locales («gana la nube»); si viene vacía, sube lo local.
3. Cada `save()` guarda en `localStorage` y programa `cloudPush` a los 1.5 s. `cloudPush` actualiza la fila solo si `version` no cambió (control de concurrencia); si otro dispositivo guardó antes, avisa y vuelve a cargar de la nube.
4. Una vez al día (por dispositivo, marca `apbk` en `localStorage`) inserta una copia en `ap_respaldos` y conserva solo las 10 más recientes.
5. Si `window.supabase` no existe, la app trabaja en modo local.

## Lista compartida de personas (desde la V3, 2026-12-12)
- La tabla `personas` es la lista maestra de personas de todas las apps. Cada persona de `db.people` lleva `pid` (su id en esa tabla); su `id` local no cambia, así que los proyectos (`members`, `pays`) no se tocan.
- En cada `cloudPull`, `syncPersonas()` lee `personas` y actualiza nombre y teléfono, agrega a quien venga de otra app (con `id = pid`) y quita a quien esté desactivado, salvo que siga en algún proyecto. Si no puede leer la tabla, la app sigue con su copia local. Si hubo cambios, programa un guardado.
- Agregar, editar y quitar personas escriben primero en `personas` y solo si sale bien cambian la copia local; sin internet o sin sesión no se permiten. Quitar desactiva la fila (`activo = false`), no la borra.
- `sheet()` acepta funciones que devuelven una promesa: bloquea el botón mientras guarda y solo cierra si el resultado no es `false`.

## Datos externos
- jsPDF 2.5.1 (cdnjs) y supabase-js 2.45.4 (jsDelivr).
- Si la app se abre dentro de claude.ai, las descargas usan `window.claude.use('downloads')` (`getC`).
