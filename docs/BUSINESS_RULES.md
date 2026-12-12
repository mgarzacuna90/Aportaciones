# Reglas de negocio

- **Proyecto:** tiene nombre, descripción y una **aportación total por participante** (`quota`), igual para todos.
- **Participantes:** salen de una lista de personas (nombre y teléfono). Una persona puede estar en varios proyectos.
- **Abono:** se registra a uno o a varios participantes a la vez, con la misma cantidad por persona; lleva fecha (por defecto hoy) y comprobante opcional.
- **Pendiente de una persona en un proyecto** = cuota − suma de sus abonos en ese proyecto, **nunca menos de 0** (si abonó de más, no hay saldo a favor). «Pagado» cuando el pendiente es 0.
- **Pendientes por persona** (portada): suma de lo que cada persona debe en todos sus proyectos, con el desglose por proyecto.
- **Saldo del proyecto** = total de abonos − total de gastos (verde si es 0 o más, rojo si es negativo). Los abonos de más cuentan en el saldo.
- **Gasto:** fecha, cantidad, descripción obligatoria y comprobante (imagen). La cantidad no puede ser 0.
- **Quitar a un participante** de un proyecto no borra sus abonos; **quitar a una persona de la lista** la quita de todos los proyectos y sus abonos se conservan (se muestran como «(eliminado)»). En la lista compartida la persona se **desactiva**, no se borra.
- **Personas (lista compartida con las demás apps):** agregar, editar y quitar personas exige internet y sesión iniciada; sin conexión la app avisa y no cambia nada. El teléfono debe tener 10 dígitos (o quedar vacío) y no puede repetirse entre personas activas. Los cambios de nombre o teléfono hechos en otra app llegan en la siguiente sincronización.
- **Tareas:** si al agregar una tarea se responde que representa un gasto, se guarda como **gasto pendiente**; «Concluir» lo convierte en gasto real (con la cantidad final, descripción y comprobante) y lo quita de pendientes. Marcar una tarea como terminada guarda la fecha.
- **PDF del proyecto:** nombre, descripción, totales (abonos, gastos, saldo), personas que aportaron (incluye a quien abonó aunque ya no sea miembro), lista de gastos y, en otra hoja, los comprobantes de **gastos** (no los de abonos).
- **Importar base de datos:** reemplaza todos los datos; el archivo debe tener `people` y `projects`.
