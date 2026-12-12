# Funciones y problemas conocidos

Versión: V3 (2026-12-12): las personas se leen y se guardan en la lista compartida de Supabase (tabla `personas`); agregar, editar y quitar exige internet. V2 (2026-12-12). V1 (2026-12-11) fue la primera versión con carpetas: el mismo código de antes, solo repartido en archivos (verificado línea por línea contra el `index.html` único anterior). V2 corrige los problemas 1 y 2 de abajo (`estado.js` y `respaldo.js`, ahora con `?v=2`).

## Funciones
Portada con proyectos y pendientes por persona · registros rápidos (abono, gasto, tareas) · proyecto con pestañas (Resumen, Participantes, Abonos, Gastos) · edición y borrado de abonos y gastos · comprobantes con vista ampliada · tareas y gastos pendientes · lista de participantes con búsqueda · PDF del proyecto · respaldo JSON (descargar/importar) · sincronización con Supabase con respaldo diario · modo sin conexión.

## Problemas conocidos
1. ~~La fecha por defecto usaba hora UTC~~ (corregido en V2): `today()` ahora usa la fecha local del dispositivo.
2. ~~Las descargas esperaban hasta 3 segundos~~ (corregido en V2): `getC()` ahora espera como máximo 0.3 s la herramienta de descargas de claude.ai antes de usar la descarga normal del navegador.
3. **Los comprobantes viven dentro del JSON.** Con muchas imágenes crece el documento (límite aproximado de 5 MB en `localStorage`; la app avisa «Sin espacio»).
4. **«Gana la nube» al sincronizar:** si otro dispositivo guardó antes, los cambios locales no guardados se pierden al recargar desde la nube (la app lo avisa).
5. **Sesión compartida con la app de préstamos.** Las dos usan el mismo proyecto de Supabase y el almacenamiento por omisión de supabase-js desde el mismo dominio, así que comparten la sesión del navegador. Como el dueño usa la misma cuenta en ambas, normalmente sirve a favor (un solo inicio de sesión). Pero si en ese navegador entra otra cuenta a préstamos (por ejemplo la del socio), Aportaciones dejará de poder leer sus datos hasta volver a entrar con la cuenta del dueño.
6. No se verificó si existe respaldo por correo de esta app (no aparece en el código).
7. Las pruebas cubren estructura, cálculos y la lista compartida de personas (con un Supabase simulado); no cubren los formularios completos, el PDF ni la sincronización de `ap_datos`.
8. Si una persona se desactiva desde otra app mientras sigue en un proyecto de Aportaciones, se queda en la lista hasta que se quite de sus proyectos.
9. Las personas ya existentes cambian de nombre o teléfono en la primera sincronización si la lista compartida difiere (a 2026-12-12: 1 nombre y 1 teléfono, decididos por el dueño).
