# Base de datos (Supabase)

Proyecto de Supabase compartido con la app de préstamos. Tablas de esta app (prefijo `ap_`), documentadas el 2026-12-11 con consultas de solo lectura a la base real:

## `ap_datos` (una sola fila)
| Columna | Tipo | Notas |
|---|---|---|
| `id` | integer, PK | siempre 1 (`CHECK id = 1`) |
| `json` | jsonb, no nulo | `{people:[…], projects:[…]}` (ver abajo) |
| `version` | integer, no nulo, default 1 | sube 1 en cada guardado; evita pisar cambios de otro dispositivo |
| `updated_at` | timestamptz, no nulo | |

## `ap_respaldos`
`id` bigint PK (la base lo genera), `creado` timestamptz default now(), `version` integer, `json` jsonb. Una copia por día por dispositivo; la app conserva las 10 más recientes.

## Permisos (RLS activado en ambas tablas)
Una sola política por tabla («solo cuenta aportaciones»): permite todo (`ALL`) al rol `authenticated` únicamente si el correo de la sesión es el de la cuenta del dueño. Esa misma cuenta es la del dueño en la app de préstamos (verificado el 2026-12-11: el correo aparece en las políticas de `ap_*` y de `prestamos_*`). La segunda cuenta de préstamos y la del socio no pueden leer ni escribir estas tablas. No hay triggers ni funciones propias. Estado verificado el 2026-12-11: 1 fila en `ap_datos` (versión 4, 31 personas) y 1 respaldo.

## Forma del JSON
```
{ people:   [ {id, pid, name, tel} ],
  projects: [ {id, name, desc, quota, members:[personId],
               pays:[{id, pid, amt, date, img}],          // abonos (pid = persona)
               exps:[{id, date, amt, desc, img}],         // gastos
               tasks:[{id, text, done, date?}],
               pendingExps:[{id, text, amt, date}],  // gastos pendientes (ya no se crean desde Tareas)
               doneTasks:[{id, text, date}],  // tareas terminadas sin gasto
               quota0?, adj?:{idPersona:monto}, ajustes?:[{id, date, pid, from, to, note}] } ] }  // cooperación inicial, individual e historial (pid vacío = general)
```
`img` es una imagen JPEG en base64 (máximo 800 px, calidad 0.6) guardada dentro del propio JSON. Los ids son cadenas aleatorias de 7 caracteres. `tasks`, `pendingExps`, `doneTasks`, `quota0`, `adj` y `ajustes` pueden faltar en proyectos antiguos (el código lo tolera).

## Tabla compartida `personas` (la usa esta app desde la V3)
Columnas que usa Aportaciones: `id` (uuid), `nombre`, `telefono` (10 dígitos o vacío), `activo`, `id_aportaciones` (el id que la persona tiene en este JSON). Solo las cuentas con rol `dueno` en `acceso_apps` la leen y editan; no se borra, se desactiva. En el JSON, cada persona lleva además `pid` (su `id` en `personas`). Una persona creada desde otra app llega con `id = pid`.
Teléfono: la app lo guarda con 10 dígitos (quita símbolos y el +52); no deja guardar uno con otra longitud, ni dos personas activas con el mismo teléfono.

## Respaldo y restauración
- Automático: `ap_respaldos` (ver arriba).
- Manual: Configuración → «Descargar base de datos» baja un JSON; «Importar base de datos» lo restaura **reemplazando** todo lo actual (pide confirmación).
- `supabase/migrations/0001_tablas_existentes.sql` describe cómo se vería la creación de estas tablas; **no se ejecuta** (las tablas ya existen).
