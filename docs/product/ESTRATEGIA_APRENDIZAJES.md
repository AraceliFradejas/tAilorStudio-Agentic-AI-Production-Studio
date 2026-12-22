# Mi estrategia a partir del aprendizaje y las pruebas

Fecha de revisión: 22/12/2026. He recorrido el material accesible de los cinco módulos de Jobescape. Mantengo registrados los bloqueos, las prácticas y las evaluaciones pendientes en [mi cuaderno](../learning/JOBESCAPE_CINE.md). Las hipótesis siguientes todavía necesitan pruebas de producto y con usuarios.

## Qué quiero resolver

Quiero ayudar a convertir una idea en una película coherente y revisable. Reunir generadores bajo una interfaz es una capacidad útil, pero no suficiente para diferenciar mi plataforma. Para competir, necesito demostrar que puedo corregir una parte sin perder el contexto ni pagar otra vez por recursos que siguen siendo válidos.

## Referencias que estoy contrastando

| Referencia | Evidencia consultada | Mi decisión provisional |
| --- | --- | --- |
| Jobescape · realización cinematográfica con IA | Recorrido de las 23 lecciones de cinco módulos, con una pantalla bloqueada por arrastre y pasos finales tras encuesta sin revisar; prácticas y evaluación pendientes. | Adaptar principios a mi flujo, con síntesis propias y sin copiar sus materiales. |
| 7ART | Página pública y pantalla de precios consultadas en Chrome el 22/12/2026; no he probado su generación ni contratado. | Seguir el curso sin añadir otra suscripción; preparar una comparación concreta antes de pagar. |
| Mage Space | Documentación oficial sobre acceso, planes y funciones; todavía no he probado calidad o coste por resultado aceptado. | Probar primero el acceso gratuito si decido registrarme; estudiar su agente creativo como referencia de producto. |

## Mage: observaciones documentales

Según su [guía de acceso gratuito](https://www.mage.space/help/getting-started/is-mage-free), las cuentas nuevas reciben 300 Gems para la aplicación web. No asumiré que esa cantidad permite un número fijo de vídeos: el consumo depende del modelo y sus parámetros.

Mage describe [Sidekick](https://www.mage.space/help/getting-started/what-is-mage) como un agente que planifica, genera y edita proyectos. También anuncia personajes reutilizables e integración mediante API y MCP. Son capacidades anunciadas por el proveedor, no resultados que haya verificado con mis propias pruebas.

Su [documentación de planes](https://www.mage.space/help/plans/plans-and-prices) distingue el uso ilimitado de determinados modelos en la web del consumo por Gems en API y MCP. No trasladaré una tarifa de uso web a una estimación de costes de mi plataforma.

## Hipótesis de diferenciación que quiero comprobar

1. **Correcciones con alcance claro.** Si cambio el cierre, el estudio identifica la voz y el montaje afectados y conserva el resto.
2. **Dirección visual persistente.** Cada plano comparte identidad visual y referencias de personaje, con cambios narrativos explícitos.
3. **Revisión comprensible.** Puedo ver qué cambió, aceptar o deshacer y continuar desde una versión conocida.
4. **Coste por resultado aceptado.** Quiero medir intentos, tiempo de revisión y recursos reutilizados, además del precio nominal de cada generación.
5. **Salida recuperable.** Quiero poder retomar una pieza con sus recursos y referencias disponibles, sin depender de un único chat.

Parte de estas capacidades existe en el prototipo; su combinación, usabilidad y valor frente a competidores siguen siendo hipótesis. No afirmaré que tener agentes, por sí solo, hace único al producto.

## Comparación práctica pendiente

Usaré un mismo encargo breve y un personaje ficticio adulto. Compararé continuidad, facilidad para corregir un plano, claridad del gasto, tiempo hasta aceptar el resultado y recuperación del proyecto. Mantendré separados los resultados observados de las afirmaciones comerciales. No he autorizado nuevas compras ni ejecutado estas pruebas.


## Contraste con mi código actual

| Aprendizaje que quiero aplicar | Qué existe | Qué me falta comprobar o construir |
| --- | --- | --- |
| Dirección de plano concreta | Campos de sujeto, acción, tratamiento, luz, foco, óptica de referencia y encuadre en `studio/art.js`. | Contradicciones entre instrucciones, referencias visuales y movimiento solicitado. |
| Guion y dirección revisables | Correcciones versionadas en el piloto textual, limitadas a la etapa pendiente. | Reabrir una etapa ya aprobada con un mapa explícito de consecuencias, sin rehacer todo. |
| Revisión antes de gastar | Heurísticas de detalle, ritmo, continuidad y paleta en `scripts/agentic/quality.mjs`. | Evaluar utilidad real de los avisos; la longitud del texto no equivale a calidad. |
| Montaje con procedencia | Selección de medios aceptados y validación de versiones y archivos en el recorrido supervisado. | Invalidación y reutilización selectivas cuando cambia una decisión posterior. |

Estas observaciones se basan en la lectura del código y las decisiones técnicas 013 y 015. No he implementado estas ampliaciones durante la revisión del curso ni ejecutado nuevas generaciones de pago.


## Prioridades tras recorrer los cinco módulos

**Primeras entregas:** ya dispongo de corrección visual en copia y fichas textuales con versiones por plano. La [decisión 025](../architecture/025-correccion-plano-copia.md) y la [026](../architecture/026-fichas-continuidad.md) describen el alcance real. Siguen pendientes referencias de imagen enviadas al proveedor, dependencias semánticas y propagación entre episodios.

También he implementado una revisión visual humana con incidencias y decisiones ligadas a los recursos y planos vecinos. La [decisión 027](../architecture/027-revision-visual-planos.md) explica su vigencia y los avisos antes de exportar. No he añadido detección automática de defectos ni medición del coste por resultado aceptado.

Mi primer resumen financiero distingue reservas y resultados de operaciones supervisadas, con descarga JSON y cargos todavía sin conciliar. La [decisión 028](../architecture/028-reservas-resultados.md) delimita esta aproximación: la media por operación aceptada no es coste por película y no incorpora generaciones manuales o Navidad.

He añadido atribución local para los nuevos envíos manuales y una consulta separada en «Reservas del proyecto». La [decisión 029](../architecture/029-atribucion-manual.md) detalla lo verificable: registros explícitos, sin reasignación histórica y sin cálculo de coste completo por pieza aceptada. La prueba de envíos reales atribuidos sigue pendiente de presupuesto propio.

He consolidado la autorización manual de imagen y vídeo para que corresponda a la solicitud actual y se consuma antes del envío. También he sustituido el ejemplo fijo de movimiento por una dirección basada en cada plano. La [decisión 030](../architecture/030-autorizacion-solicitud-manual.md) distingue estas comprobaciones de interfaz de una autorización persistente en servidor, todavía pendiente.

1. Biblioteca versionada de personaje, escenarios y objetos, aprovechando los recursos aceptados y una dirección visual común.
2. Corrección con alcance y consecuencias visibles, para conservar los materiales válidos y revisar solo lo afectado.
3. Revisión del plano antes de animarlo y del empalme después, diferenciada de los controles de seguridad.
4. Presupuesto completo, intentos registrados y perfil de prueba económica cuando lo permita cada proveedor.
5. Montaje revisable con recortes y pistas separadas; después, adaptaciones por formato y paquete de entrega.
6. Recorrido guiado con una decisión principal por paso y detalle opcional. La ampliación funcional debe respetar esta simplicidad.

Estas prioridades son una propuesta propia. La consulta del curso no sustituye pruebas con usuarios ni una comparación práctica con 7ART o Mage. No he implementado estas ampliaciones durante la revisión de materiales.

## Dirección temporal dentro del plano

La revisión inicial del módulo 3 introduce la distinción entre contexto estable y acciones que cambian durante un clip. Quiero explorar una dirección temporal opcional, separada de la duración de las escenas y de los subtítulos. No está implementada en mi editor actual.

Mi propuesta es guardar intervalos, acción observable, comportamiento de cámara y estado de salida. El compilador de cada adaptador debe respetar sus límites de duración y texto. Una instrucción con marcas de tiempo no garantiza ejecución exacta: el resultado necesita revisión y puede requerir edición.

Para un caso propio podría describir la aparición de luz en la estrella y, después, una aproximación de cámara mientras la máquina conserva su geometría. No hace falta introducir varias acciones para rellenar cada segundo. Evaluaré si estos controles mejoran el resultado frente a una instrucción simple antes de incorporarlos al recorrido principal.

## El siguiente incremento que quiero construir

**Actualización del desarrollo:** he implementado una primera corrección visual acotada en el editor, con revisión de diferencias y creación de una copia. Mantiene el original, otros planos y audio; deja pendientes los medios del plano modificado. No reabre todavía el piloto agéntico ni calcula dependencias semánticas. El alcance real está en la [decisión 025](../architecture/025-correccion-plano-copia.md). El resto de este apartado conserva la propuesta objetivo.

Empezaré por un caso concreto: **corregir un plano sin rehacer la película**. Lo acotaré primero a una copia del piloto local y a recursos existentes, antes de conectarlo a generaciones nuevas. Es la unión entre dirección persistente, revisión y coste que quiero demostrar.

1. Seleccionaré un plano y describiré el cambio, conservando la versión aprobada.
2. El sistema propondrá qué artefactos quedan afectados y cuáles puedo reutilizar. Necesito poder corregir esa propuesta.
3. Revisaré el nuevo texto y las referencias. Preparar la corrección no enviará trabajos a proveedores.
4. Cada generación necesaria conservará su aprobación de contenido y presupuesto; una nueva revisión no reutilizará silenciosamente una autorización anterior.
5. Aceptaré el recurso y crearé otra versión del montaje. Podré recuperar la anterior con sus fuentes.

Mi primer criterio de aceptación será comprobar, con identificadores de recursos y operaciones, que corregir la luz de un plano no modifica las otras imágenes, la narración o la música. Si solo cambio el cierre hablado, revisaré ese tramo de voz y el montaje; no asumiré que toda la locución puede sustituirse por segmentos sin escuchar sus uniones.

### Flujo objetivo para esa corrección

Este diagrama describe una propuesta pendiente, no el comportamiento completo del prototipo actual.

```mermaid
flowchart TD
  A[Proyecto y recursos aprobados] --> B[Solicitar cambio de un plano]
  B --> C[Proponer alcance y dependencias]
  C --> D[Revisar texto y referencias]
  D --> E{Necesita medios nuevos}
  E -->|No| L[Reutilizar recursos existentes]
  E -->|Sí| F[Mostrar coste y pedir aprobación de operación]
  F --> G[Generación registrada sin reintento automático]
  G --> H[Revisar candidato y unión con otros planos]
  H -->|Rechazar| D
  H -->|Aceptar| L
  L --> M[Crear versión de montaje]
  M --> N[Revisar archivo final y aceptar entrega]
  A -. conservar .-> O[Versión anterior recuperable]
```

### Orden de desarrollo y pruebas de aceptación propuestas

| Incremento | Resultado que quiero revisar | Comprobación antes de darlo por terminado |
| --- | --- | --- |
| 1 · Corrección acotada | Diferencias y dependencias visibles en una copia del piloto. | Cambiar un plano conserva los recursos ajenos; una respuesta obsoleta no reemplaza una versión nueva; puedo volver al montaje anterior. |
| 2 · Referencias comunes | Fichas de personaje, escenario y objeto con recursos aprobados y versiones. | Actualizar una ficha señala qué planos la usan y no cambia proyectos aprobados sin decisión explícita. |
| 3 · Revisión y coste | Incidencias por plano y estimación total, además de reservas por operación. | Imagen revisada antes de vídeo; rechazo y fallo conservan su coste; cambiar texto no lanza generación ni otro intento. |
| 4 · Voz y montaje | Recortes reversibles y separación de narración, música y sonidos. | La mezcla mantiene voz inteligible; reviso el empalme; diálogo con labios es un recorrido aparte, con entrada autorizada y evaluación específica. |
| 5 · Entrega | Versiones por formato, portada, subtítulos y proyecto recuperable. | Reencuadre y títulos revisados; archivo final reproducible con fuentes localizables; publicación sigue siendo una decisión separada. |

Estas comprobaciones son objetivos futuros, no pruebas que ya hayan pasado. Conservaré las validaciones existentes y añadiré pruebas de cambios de versión, dependencias y recuperación cuando implemente cada incremento. La comparación de calidad necesita además revisar medios reales; una prueba de contrato no demuestra naturalidad visual o de voz.

## Qué pediré a cada especialista

Mantendré el orquestador como responsable del estado y las dependencias, sin convertirlo en quien aprueba su propio trabajo o autoriza gasto. Los especialistas propondrán entregables con versiones y límites claros.

| Responsabilidad propuesta | Entregable revisable | Condición para avanzar |
| --- | --- | --- |
| Briefing y guion | Intención, público, formato, relato y duración. | Decisión humana sobre una versión concreta. |
| Dirección visual | Planos con acción, referencias y elementos que deben conservarse. | Coherencia narrativa y visual revisada; contradicciones señaladas. |
| Producción | Operaciones de proveedor y candidatos con procedencia. | Coste autorizado, estado persistido y aceptación del recurso. |
| Audio | Texto hablado, interpretación propuesta y pistas separadas. | Voz autorizada, contenido y duración revisados; labios solo si se solicita ese recorrido. |
| Montaje | Selección de tramos, unión, ritmo y mezcla. | Previsualización revisada sin sobrescribir fuentes. |
| Calidad y entrega | Incidencias, comprobaciones técnicas y paquete final. | Archivo final comprobado y aprobación editorial, separadas de la publicación. |

El piloto textual actual contiene tres etapas con Ollama y LangGraph; la producción supervisada es una máquina de estados separada. Esta tabla amplía el objetivo de producto y no implica que todos estos especialistas estén implementados. Antes de decidir más infraestructura, comprobaré si el caso de corrección aporta utilidad dentro de esa base.

## Controles propios y acceso público

Quiero mantener separados los avisos creativos y los controles de seguridad. Las declaraciones de ficción del piloto no verifican identidad, consentimiento o derechos y no constituyen un detector de deepfakes. No presentaré esas funciones como resueltas.

Para el recorrido con personas reales o voces identificables necesito procedencia, alcance del permiso y restricciones aplicables a cada recurso, comprobados en servidor antes de enviarlo al proveedor. Los modelos no deben poder saltarse esos controles, aumentar presupuestos o aprobar sus propios candidatos. Una sospecha o un dato de permiso ausente requiere revisión; no debe desencadenar cambios silenciosos de proveedor para intentar obtener el mismo resultado.

Sigo sin desplegar en Vercel. El acceso multiusuario requiere antes autenticación, permisos sobre proyectos y medios, aislamiento de trabajos y presupuestos, límites de consumo y comunicaciones transaccionales. El [plan de plataforma](PLATAFORMA.md) y la [arquitectura objetivo](ARQUITECTURA_AGENTICA.md) conservan ese trabajo pendiente. Este aprendizaje no lo sustituye ni autoriza a exponer las claves del prototipo.

## Cómo mediré si el producto mejora

- **Coste por pieza aceptada:** gasto atribuible de todos los intentos y procesamiento, separado de reservas y de cargos pendientes de conciliación. Registraré también el tiempo de revisión.
- **Reutilización:** recursos aprobados que se mantienen después de una corrección y nuevas operaciones necesarias. Guardaré los valores, no solo un porcentaje sin contexto.
- **Continuidad:** incidencias observables por plano y unión; una ficha consistente en texto no basta para aprobar el vídeo.
- **Control de la corrección:** puedo reconocer qué cambió y recuperar la versión anterior sin buscar archivos manualmente.
- **Entrega:** el archivo final corresponde al proyecto revisado, conserva sus fuentes y cumple los ajustes elegidos.

Definiré el mismo encargo y condiciones para una comparación con otras herramientas. No tengo todavía resultados medidos ni evidencia de que una de ellas tenga peor calidad. No contrataré planes para producir un ranking basado solo en sus páginas comerciales.

## Decisiones que pospongo

No añadiré por ahora otra suscripción, un generador nuevo, una temporada completa o publicación automática como consecuencia de esta lectura. Primero quiero demostrar la corrección acotada y una experiencia clara con las integraciones actuales. Después podré decidir con datos si una nueva API mejora calidad, coste o control.

### Consolidación de pendientes · 22/12/2026

He reunido los pendientes reales en un panel plegable, con acciones al contexto correspondiente. Comparto el diagnóstico con la continuación del proyecto y presento las versiones nuevas de fichas como opciones, sin imponer actualizaciones. He verificado el recorrido en Chrome sin generar medios; 185 pruebas correctas. [Decisión 031](../architecture/031-pendientes-proyecto.md).

### Cierre del recorrido editorial · 22/12/2026

He comprobado el recorrido integrado entre corrección, continuidad, revisión, importación y exportación con medios de prueba locales. He añadido nombres accesibles de acciones por plano y los he revisado en los dos idiomas. He reunido el uso y los límites en la [guía conjunta](RECORRIDO_REVISION.md). La suite contiene 188 pruebas correctas; las comprobaciones con nuevos trabajos de pago y la conciliación de cargos siguen siendo pasos separados.
