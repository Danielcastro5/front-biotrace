---
name: biotrace-guia-contextual
description: Estándar, mapa de rutas y arquitectura para implementar recorridos interactivos contextuales por página en BioTrace con driver.js y TourService. Úsala al crear, modificar o revisar la "Guía Interactiva" de cualquier pantalla de los módulos Comercial, Materias Primas, Inventario, Fabricación, Control de Calidad y Trazabilidad 360°.
---
# Guía Contextual por Página en BioTrace (`driver.js`)
## Propósito
Cada pantalla operativa de BioTrace debe tener su propio recorrido guiado al pulsar el botón **"Guía Interactiva"** del navbar. El recorrido NO vuelve a explicar toda la aplicación dentro de un submódulo: enseña a operar la pantalla activa.
## Regla de Oro: Distinción de Roles y Lenguaje Natural (Sin Etiquetas Técnicas)
Cada paso de una página operativa distingue internamente:
1. **Acción del usuario:** qué debe ingresar, seleccionar, filtrar o confirmar.
2. **Acción del sistema:** qué hace la plataforma por sí sola (cálculos, asignación de códigos, cambios de estado, filtrados o redirecciones). Si el elemento no tiene ninguna automatización confirmada en código, no inventes una.

**Pautas de redacción en el tour:**
- **Sin etiquetas técnicas:** NO uses el encabezado ni la etiqueta literal `"Automatización de BioTrace:"` en ningún paso del tour. Explica en lenguaje natural y directo qué hace el usuario y qué ocurre al ejecutar la acción.
- **Sin tecnicismos:** Evita términos técnicos o de jerga como `"in-situ"` (usa en su lugar expresiones directas como *"sin salir de esta pantalla"* o *"directamente aquí"*), así como siglas como *KPI*, *COA* o *Kardex* (explícalos en lenguaje natural: *"indicadores de stock"*, *"certificado de análisis"*, *"historial de movimientos"*). Conserva un término como *Kardex* únicamente cuando corresponda al nombre visible de un botón o sección en pantalla. Tampoco muestres códigos de estación internos (`EST-CLI-01`, etc.) al usuario.
- **Concisión en vistas `formato`:** Mantén los globos de campos en `formato` breves y directos (máximo 2 bloques cortos: qué llena el usuario con `*` y qué completa o calcula BioTrace automáticamente; cualquier advertencia va integrada dentro de uno de esos dos bloques, nunca como un tercero; no aplica a Cancelar ni Guardar), evitando explicaciones largas que desborden el ancho lateral y sin enumerar valores iniciales, fechas por defecto ni códigos internos entre paréntesis.
- **Sin formatos internos innecesarios:** Evita incluir formatos internos entre paréntesis como `(GUIA-SALIDA-XXXX)` o etiquetas de estado secundarias cuando recarguen la lectura del globo.
## Regla de Veracidad
El mapa de módulos describe el comportamiento ESPERADO, no confirmado.
- Antes de escribir un paso, verifica cada automatización en el `.component.ts`, su plantilla y los servicios que usa (campos `readonly`, valores por defecto, señales `computed()`, validaciones, llamadas HTTP).
- Esto incluye prefijos y formatos de código (`CLI-`, `PROD-`, `PED-`, `LOT-MP-`, `FAB-`, `COA-`), cálculos, bloqueos, validaciones GMP y vínculos de trazabilidad.
- Si depende del backend o no puedes confirmarla, no la incluyas en el tour y repórtala como "pendiente de verificar".
- Si el código contradice el mapa, manda el código; infórmame la diferencia.
## Enrutamiento Contextual en `TourService`
`iniciarGuiaPrincipal()`, en `src/app/core/services/tour.service.ts`, evalúa `this.router.url` sin `?query` ni `#fragmento` antes de lanzar `driver()`:
- `/trazabilidad/inicio` → recorrido general de orientación (12 pasos).
- Ruta incluida en el mapa y ya implementada → su método específico.
- Cualquier otra ruta → muestra un aviso amigable, **sin navegar** y sin errores en consola.
- Convención de nombres: `iniciarGuia<Modulo><Vista>()`, por ejemplo `iniciarGuiaClientesRegistros()` o `iniciarGuiaIngresoFormato()`.
- Si existen rutas con parámetros (por ejemplo, edición con `:id`), repórtalas y propón qué tour les corresponde.
## Qué cubre cada tipo de vista
- **`registros`:** buscar, filtrar, leer columnas y estados, y acciones disponibles por fila o página.
- **`formato`:** diligenciar campos, ver cálculos y valores automáticos, validar, cancelar (cuando exista el botón en plantilla) y guardar.
- **Vistas únicas** (inventario, trazabilidad 360°): consultar, filtrar e interpretar resultados.
## Mapa de Módulos (comportamiento esperado)
### 1. Módulo Comercial
- **Clientes:** `/trazabilidad/comercial/clientes/registros` y `/trazabilidad/comercial/clientes/formato`
  - *Usuario:* en `formato` diligencia todos los campos obligatorios (*) (Razón Social, NIT, Persona de Contacto, Correo Electrónico, Teléfono/PBX, Ciudad/Departamento y Dirección de Despacho) y selecciona o conserva la categoría preseleccionada (*Cliente Magistral VIP*); en `registros` consulta el directorio, busca en tiempo real, filtra por ciudad o ejecuta acciones de ver detalle, editar o eliminar.
  - *Sistema:* al guardar en `formato`, genera el código único (`CLI-2026-XXX`), asigna estado inicial **Activo**, habilita la cuenta para pedidos y redirige al directorio; en `registros`, filtra instantáneamente en memoria mientras el usuario escribe. (Nota: `formato` es exclusivo para alta; la edición se realiza mediante modal en `registros`).
- **Productos:** `/trazabilidad/comercial/productos/registros` y `/trazabilidad/comercial/productos/formato`
  - *Usuario:* en `formato` define especificaciones técnicas (nombre, presentación, tamaño de lote base en Kg, línea y registro Invima; el código galénico viene pre-sugerido como `PRD-XXX` y es editable) y compone la fórmula agregando materias primas con su porcentaje; en `registros` consulta el catálogo, busca en tiempo real, filtra por línea o ejecuta acciones de ver ficha técnica, editar o eliminar.
  - *Sistema:* en `formato` calcula automáticamente la dosificación en Kg por lote en tiempo real según el porcentaje, emite advertencia visual del balance de masa al 100% (sin bloquear el guardado), asigna estado inicial **Activo**, habilita el producto para órdenes de pedido y reactores, y redirige al catálogo; en `registros` filtra instantáneamente en memoria al escribir. (Nota: `formato` es exclusivo para alta; la edición se realiza mediante modal en `registros`).
- **Órdenes de Pedido:** `/trazabilidad/comercial/pedidos/registros` y `/trazabilidad/comercial/pedidos/formato`
  - *Usuario:* en `formato` selecciona un cliente, elige un único producto del catálogo, ingresa cantidad en unidades, ajusta si lo requiere el número de pedido (`PED-2026-XXX` pre-sugerido editable), el lote de fabricación asignado (`LOT-...` editable), el tamaño estimado del lote en Kg, las fechas de pedido y entrega requerida, y observaciones opcionales; en `registros` busca en tiempo real, filtra por estado de salida o ejecuta acciones por fila (Dar Salida, ver detalle con enlace a Trazabilidad 360°, editar o eliminar).
  - *Sistema:* en `formato` preselecciona el primer cliente y primer producto al abrir, asigna fechas por defecto (hoy y +14 días), al cambiar de producto actualiza automáticamente el tamaño del lote en Kg (`tamanoLoteEstandar`) y regenera el lote asignado (`LOT-<CODIGO>-2026-XXX`, sobrescribiendo ediciones previas), y al guardar asigna estado inicial **En Proceso** sin validar stock ni calcular precios/subtotales, redirigiendo a `registros`. En `registros`, al pulsar **Dar Salida** genera de forma inmediata la guía `GUIA-SALIDA-XXXX` sin pedir confirmación y pasa el estado a **Despachado (Salida Autorizada)**. (Nota: `formato` es exclusivo para alta; la edición se realiza mediante modal en `registros`).
### 2. Estaciones de Producción
- **Ingreso de Materia Prima:** `/trazabilidad/estaciones/materia-prima/ingreso/registros` y `/trazabilidad/estaciones/materia-prima/ingreso/formato`
  - *Usuario:* en `formato` diligencia identificación del insumo, proveedor, orden de compra, lote del fabricante, lote interno (editable), cantidad, unidad, precio unitario, fechas de recepción y vencimiento, criterios organolépticos, dictamen inicial (*Aprobado*, *Cuarentena* o *Rechazado*) y datos de despeje/responsable (el recuadro de certificado de análisis es informativo sin carga de archivo y el grado farmacopéico no se guarda). Excepción: no tiene botón **Cancelar**; usa **Limpiar Formulario** (restablece parcialmente producto, lote proveedor, lote interno y cantidad sin pedir confirmación) e **Ir a Ver Registros** (navega descartando cambios sin confirmar). En `registros` busca en tiempo real, filtra por estado o fecha y ejecuta acciones (ver detalle, editar sin salir de la pantalla o eliminar con confirmación irreversible).
  - *Sistema:* en `formato` autocompleta nombre del insumo y unidad al elegir código interno, calcula el **Valor Total de Entrada** en tiempo real y al guardar registra la entrada en bodega (el inventario incluye todos los ingresos sin filtrar por dictamen de calidad) y redirige a `registros`.
- **Consumo de Materia Prima:** `/trazabilidad/estaciones/materia-prima/consumo/registros` y `/trazabilidad/estaciones/materia-prima/consumo/formato`
  - *Usuario:* en `formato` selecciona una Orden de Pedido Comercial, define reactor, fecha y operador, ajusta los lotes en bodega y pesos reales consumidos (pudiendo agregar o quitar insumos) y revisa el balance de masa; tiene botón **Cancelar** (descarta sin confirmar y vuelve a `registros`). En `registros` busca en tiempo real, filtra por reactor o fecha y ejecuta acciones (ver balance detallado, editar sin salir de la pantalla o eliminar con confirmación irreversible que restaura el saldo local en inventario).
  - *Sistema:* en `formato` importa producto, lote asignado y fórmula del pedido eligiendo lotes con saldo disponible (`> 0`), deshabilita lotes agotados (`0`), alerta si el stock restante es `<= 20%`, bloquea el guardado si hay lotes agotados o exceso sobre el saldo disponible (no bloquea ni filtra lotes en `Cuarentena` o `Rechazado`), calcula totales y desviación de masa, descuenta del inventario y redirige a **Inventario**.
- **Inventario de Materias Primas:** `/trazabilidad/estaciones/materia-prima/inventario`
  - *Usuario:* consulta los indicadores generales de stock, busca en tiempo real, filtra por nivel de stock (*Todos*, *Óptimo >20%*, *Crítico <=20%*, *Agotados*), exporta todos los lotes a CSV o ejecuta acciones por lote (**Ver Kardex** para consultar movimientos y **Ajustar lote** sin salir de la pantalla).
  - *Sistema:* consolida en tiempo real todos los ingresos registrados menos los consumos en reactor (no filtra ni bloquea lotes en `Cuarentena` o `Rechazado` ni alerta vencimientos próximos), calcula saldos disponibles, porcentajes restantes y los indicadores de resumen.
- **Fabricación:** `/trazabilidad/estaciones/fabricacion/registros` y `/trazabilidad/estaciones/fabricacion/formato`
  - *Usuario:* registra despeje de línea, parámetros de proceso (temperatura, agitación, tiempos por fase), rendimiento obtenido y responsable técnico.
  - *Sistema:* asigna el número de lote de producto terminado, calcula rendimiento/merma y vincula los consumos con el lote.
- **Control de Calidad:** `/trazabilidad/estaciones/control-calidad/registros` y `/trazabilidad/estaciones/control-calidad/formato`
  - *Usuario:* ingresa resultados físico-químicos y microbiológicos (pH, viscosidad, densidad, pureza) y emite el dictamen de liberación.
  - *Sistema:* compara contra especificaciones GMP, genera el Certificado de Análisis (COA) y habilita o bloquea el lote para despacho.
- **Trazabilidad 360°:** `/trazabilidad/estaciones/trazabilidad-360`
  - *Usuario:* busca o selecciona un lote de producto terminado, materia prima, orden o cliente para auditar su historial.
  - *Sistema:* reconstruye la cadena bidireccional (Proveedor → Lote MP → Pesada/Consumo → Fabricación → Control de Calidad → Pedido/Cliente).
## Forma de Trabajo
1. Busca la ruta exacta en `src/app/app.routes.ts` (o en las rutas hijas de `trazabilidad`) e identifica el componente y su plantilla antes de escribir selectores.
2. Si una ruta del mapa no existe o hay pantallas operativas que no aparecen en él, repórtalo.
3. Implementa **un módulo a la vez** y detente para revisión.
4. Verifica la compilación tras cada módulo con `npx tsc --noEmit -p tsconfig.app.json` y comprobando que `ng serve` recargue sin errores (deja `npx ng build` para la verificación final al completar todos los módulos).
5. Prueba el tour en el navegador, incluyendo tabla vacía. Si no puedes probarlo, pídeme que lo haga.
6. Marca el checklist solo cuando los pasos 4 y 5 hayan pasado.
## Reglas Técnicas
### DO
- Escribe toda la lógica TypeScript de los recorridos únicamente en `src/app/core/services/tour.service.ts`.
- Usa selectores estables. Si hace falta, agrega atributos `data-tour="..."` en las plantillas `.html`; es el único cambio permitido en ellas.
- Usa `element: () => document.querySelector(...)` y, al iniciar el tour, filtra los pasos cuyo elemento no exista.
- En tablas, resalta encabezados y filtros.
- En todas las vistas `formato`, incluye el paso del botón **Cancelar** (junto al de **Guardar**, respetando su orden visual y sin hacer clic en él) cuando exista en la plantilla, explicando con veracidad lo que hace el código (si descarta lo escrito, si pide confirmación y a dónde redirige). *(Excepción verificada: `ingreso/formato` no tiene botón Cancelar; usa **Limpiar Formulario** e **Ir a Ver Registros**).*
- Redacta las descripciones en lenguaje directo y natural para el usuario.
### DON'T
- No uses la etiqueta literal `"Automatización de BioTrace:"` ni tecnicismos como `"in-situ"`.
- No uses `tbody tr:first-child`: la tabla puede estar vacía.
- No repitas el tour general del sidebar dentro de subpáginas.
- No modifiques lógica de negocio ni backend (solo estilos globales de `popoverClass` cuando sea imprescindible para evitar tapar campos).
## Checklist de Implementación
- [x] Panel Principal (`/trazabilidad/inicio`)
- [x] Clientes (`registros` y `formato`)
- [x] Productos (`registros` y `formato`)
- [x] Órdenes de Pedido (`registros` y `formato`)
- [x] Ingreso de Materia Prima (`registros` y `formato`)
- [x] Consumo de Materia Prima (`registros` y `formato`)
- [x] Inventario de Materias Primas (`inventario`)
- [ ] Fabricación (`registros` y `formato`)
- [ ] Control de Calidad (`registros` y `formato`)
- [ ] Trazabilidad 360° (`trazabilidad-360`)
