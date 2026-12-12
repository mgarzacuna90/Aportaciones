# Funciones y problemas conocidos

Versión: V1 (2026-12-11), primera versión con carpetas. El código es el mismo de antes, solo repartido en archivos (verificado línea por línea contra el `index.html` único anterior).

## Funciones
Portada con proyectos y pendientes por persona · registros rápidos (abono, gasto, tareas) · proyecto con pestañas (Resumen, Participantes, Abonos, Gastos) · edición y borrado de abonos y gastos · comprobantes con vista ampliada · tareas y gastos pendientes · lista de participantes con búsqueda · PDF del proyecto · respaldo JSON (descargar/importar) · sincronización con Supabase con respaldo diario · modo sin conexión.

## Problemas conocidos (sin corregir; no se tocaron al reorganizar)
1. **La fecha por defecto usa hora UTC.** `today()` usa `toISOString()`: en México, después de las 6 de la tarde propone el día siguiente.
2. **Las descargas esperan hasta 3 segundos.** `getC()` espera la herramienta de descargas de claude.ai (30 intentos de 100 ms) antes de usar la descarga normal del navegador.
3. **Los comprobantes viven dentro del JSON.** Con muchas imágenes crece el documento (límite aproximado de 5 MB en `localStorage`; la app avisa «Sin espacio»).
4. **«Gana la nube» al sincronizar:** si otro dispositivo guardó antes, los cambios locales no guardados se pierden al recargar desde la nube (la app lo avisa).
5. **Sesión compartida con la app de préstamos.** Las dos usan el mismo proyecto de Supabase y el almacenamiento por omisión de supabase-js desde el mismo dominio, así que comparten la sesión del navegador. Como el dueño usa la misma cuenta en ambas, normalmente sirve a favor (un solo inicio de sesión). Pero si en ese navegador entra otra cuenta a préstamos (por ejemplo la del socio), Aportaciones dejará de poder leer sus datos hasta volver a entrar con la cuenta del dueño.
6. No se verificó si existe respaldo por correo de esta app (no aparece en el código).
7. Las pruebas cubren estructura y cálculos; no cubren los formularios (`sheet`), el PDF ni la sincronización.
