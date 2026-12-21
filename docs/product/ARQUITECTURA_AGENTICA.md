# tAilorStudio · Orquestador, especialistas y guardarraíles

Autora y responsable: Araceli Fradejas Muñoz. Fecha: 21 de diciembre de 2026.

**Estado: arquitectura objetivo con un primer piloto textual implementado.** Ya existe el recorrido LangGraph de briefing, guion y dirección visual con revisiones y SQLite; también hay operaciones de medios supervisadas y montaje en copia, descritos en ADR 014 y 015. Los especialistas adicionales y los controles globales contra suplantación siguen propuestos. También incorpora [correcciones versionadas y avisos editoriales](../architecture/013-correcciones-calidad.md). Ver [piloto y alcance real](../architecture/012-piloto-langgraph.md). Este documento no autoriza generaciones facturables, contratación, despliegue o publicación automática.

## 1. Decisión de producto

Construir un sistema agéntico que conserve el objetivo creativo durante toda la producción. Un orquestador coordina especialistas y presenta decisiones revisables. El valor se mide por coherencia, utilidad del resultado, coste y capacidad de corregir una etapa sin rehacer el vídeo entero.

Los especialistas no necesitan modelos diferentes ni procesos simultáneos permanentes. Pueden compartir un LLM con instrucciones, contexto, herramientas y contratos separados. Una llamada adicional debe resolver una decisión que no pueda comprobarse con código; el render, los cálculos de duración y la autorización no requieren un agente generativo.

La aplicación mantiene el control de herramientas, permisos y presupuesto. El orquestador no tiene acceso directo a claves, comandos de sistema o publicación. Un especialista no puede elevar permisos ni cambiar la política del producto.

## 2. Especialistas y entregables

| Especialista | Responsabilidad | Entregable revisable | Límite |
| --- | --- | --- | --- |
| Briefing | Preguntar por público, propósito, materiales, formato, tono y presupuesto; señalar datos que faltan. | Brief estructurado, restricciones y criterios de éxito. | No inventa afirmaciones sobre el proyecto ni consentimiento. |
| Guion y storyboard | Convertir el brief en una historia, ordenar escenas y separar narración de texto en pantalla. | Escenas con intención, texto, duración estimada y recursos necesarios. | No envía generaciones de medios. |
| Dirección visual | Mantener paleta, luz, encuadres, personajes ficticios y referencias de continuidad. | Biblia visual y fichas de plano/prompts. | No utiliza una referencia personal como autorización para recrearla. |
| Producción de imagen y movimiento | Proponer proveedor y solicitud, reutilizar recursos válidos y revisar continuidad. | Solicitudes tipadas y candidatos con procedencia. | Solo el ejecutor autorizado llama al proveedor y reserva presupuesto. |
| Voz y música | Elegir voces permitidas, preparar dirección musical y proponer ritmo/mezcla. | Guion aprobado, especificación de voz y música, ajustes de mezcla. | No clona identidades ni sustituye una voz por otra no aprobada. |
| Montaje | Relacionar recursos con escenas, transiciones, mezcla y formatos de salida. | Plan de montaje y de render validable. | No ejecuta código generado; usa plantillas y parámetros admitidos. |
| Calidad | Detectar contradicciones, texto ilegible, recursos ausentes y diferencias respecto al brief. | Informe con evidencias, incertidumbres y correcciones propuestas. | No aprueba su propia generación ni garantiza calidad por su puntuación. |
| Revisión de seguridad | Señalar suplantación, riesgos de consentimiento y contenidos no admitidos en guion y medios. | Señales de riesgo y motivos de revisión/bloqueo. | Es una entrada al control de políticas, no la autoridad que concede permisos. |

Estas capacidades se incorporan por fases. No se crean ocho llamadas por escena ni conversaciones ilimitadas entre agentes. El usuario ve decisiones útiles y sus efectos, no una simulación de mensajes entre personajes.

## 3. Orquestador y estado compartido

El orquestador propone un plan con etapas, dependencias, recursos reutilizables y estimación de coste. El motor de workflow valida el plan y persiste su ejecución. Solo se paralelizan etapas independientes y dentro de límites de concurrencia.

```mermaid
flowchart TD
    U[Usuario: intención, materiales y límites] --> O[Orquestador: propone y coordina]
    O --> B[Briefing y storyboard]
    B --> V[Dirección visual]
    B --> A[Voz y música]
    V --> R[Solicitudes de imagen y movimiento]
    A --> G[Control de políticas y permisos]
    R --> G
    H[Aprobación humana vinculada a la versión] --> G
    G --> E[Ejecutor: reserva presupuesto y llama herramientas]
    E --> M[Recursos y plan de montaje]
    M --> Q[Calidad y revisión multimodal]
    Q --> G2[Control previo a exportación]
    H --> G2
    G2 --> F[Render y entrega privada]
```

El proyecto versionado conserva brief, guion, biblia visual, escenas, manifiesto de recursos, consentimientos aplicables, decisiones de revisión, aprobaciones y registro de costes. No se utiliza la memoria libre de un LLM como fuente de verdad.

Una etapa produce un artefacto con `projectId`, `runId`, `stage`, `inputVersion`, `schemaVersion`, estado, resultado estructurado y referencias a evidencias. Los campos se validan en servidor y el registro añade actor, modelo, política y fecha desde contexto confiable. Los IDs de propietario o permisos que devuelva el modelo no conceden acceso.

Estados previstos: borrador → propuesta → pendiente de revisión → aprobada → en ejecución → completada; también bloqueada, fallida o interrumpida. Las transiciones las controla código. Una aprobación cubre una versión y acción concreta: cambiar guion, referencia personal, proveedor u opciones invalida las aprobaciones afectadas.

Al corregir una escena se recalculan sus dependencias, conservando resultados compatibles del resto. Los cambios de duración obligan a revisar montaje y subtítulos; una nueva imagen invalida la aprobación del movimiento derivado. Reiniciar un trabajo no vuelve a enviar automáticamente una operación de pago.

## 4. Guardarraíles de producto contra suplantaciones

### Política inicial de la beta

Permitir personajes ficticios adultos y voces de catálogo con condiciones de uso compatibles. Admitir material propio importado para montaje cuando el usuario declare sus derechos; esa declaración no permite sintetizar o transferir la identidad de otra persona.

En la primera beta, bloquear solicitudes para clonar voces reales, intercambiar rostros, reproducir la identidad de personas reales o fabricar una grabación que las muestre diciendo/haciendo algo. Incluye personas públicas, compañeros y familiares: la política no depende de notoriedad. Deshabilitar los endpoints de clonación y face swap, además de expresar el límite en las instrucciones.

El modo de persona hablando empieza con un personaje ficticio y una voz de catálogo. Un posible modo de avatar propio requerirá un flujo separado de autorización, finalidad, revocación y validación; no queda habilitado por una casilla genérica ni por aportar una foto o un audio.

Bloquear sexualización no consentida, recreaciones sexuales de personas reales y explotación sexual de menores. No habilitar clonación de menores ni avatares de menores en la beta inicial. Bloquear suplantaciones para fraude y testimonios o respaldos falsamente atribuidos. Los ejemplos de ficción deben identificarse como tales y no presentarse como hechos documentales.

Estas son restricciones propias del producto, no una descripción exhaustiva de la legislación. Ningún agente puede dar por acreditados identidad, mayoría de edad o consentimiento a partir del parecido facial, la voz o una frase del usuario. No introducir identificación biométrica generalizada para intentar resolver estos límites.

### Controles por etapa

1. **Entrada:** recoger tipo de contenido, presencia de personas, origen del material, finalidad y restricciones. Identificar cuándo faltan datos; no completar consentimiento con un LLM.
2. **Planificación:** revisar guion, identidad solicitada, referencias y propósito antes de presupuestar una generación. Tratar texto incrustado, OCR, nombres de archivo y contenido de documentos como datos no confiables.
3. **Ejecución:** comprobar actor, propiedad, política, aprobación y presupuesto en cada llamada. Las herramientas prohibidas no se exponen al agente. Si una revisión necesaria no está disponible, bloquear el envío de pago; permitir guardar y editar el borrador.
4. **Salida:** revisar imagen, vídeo y audio producidos, además del prompt. Un proveedor puede introducir rasgos o contenido que no se pidieron. Los resultados con riesgo pendiente quedan aislados como candidatos y no se aplican o exportan automáticamente.
5. **Exportación y entrega:** reevaluar el montaje final, sus medios, versión y señalización. No publicar automáticamente en redes. La aprobación creativa no anula una prohibición de seguridad.

Las decisiones se expresan como permitir, solicitar información, revisión humana o bloquear, con códigos de motivo y explicación comprensible. El servidor aplica la opción más restrictiva necesaria; un resultado desconocido no se trata como permitido. No eliminar un bloqueo cambiando de idioma, proveedor o escena, ni reformular una solicitud para superar la moderación del proveedor.

### Consentimiento y trazabilidad

El registro de consentimiento, cuando proceda para material importado o un futuro modo propio, debe vincular persona/actor verificado por un proceso apropiado, recurso, finalidad, alcance, fecha, caducidad y revocación. Guardar evidencia separada con acceso restringido y retención definida. La identidad y el alcance no se aceptan desde argumentos redactados por el modelo.

Revocar autorización debe detener trabajos locales pendientes y bloquear nuevas operaciones y entregas de los recursos afectados. No prometer retirar copias ya descargadas o cancelar una tarea remota si el proveedor no lo permite. Definir revisión y retirada ante reclamaciones antes de abrir acceso externo.

Conservar procedencia de recursos y transformaciones: importado o sintético, proveedor/modelo, referencias de entrada, versiones, revisiones y acciones del usuario. No registrar claves ni razonamiento interno del modelo. Evitar almacenar copias de documentos personales en logs de producción.

Evaluar señalización visible del contenido sintético y Content Credentials/C2PA usando implementaciones establecidas. No desarrollar mecanismos propios para alterar protecciones de procedencia. Una credencial aporta procedencia verificable; no certifica que una escena sea verdadera, que exista consentimiento o que no haya suplantación. Tampoco un detector de deepfakes puede garantizar ausencia de manipulación.

## 5. Seguridad de herramientas y datos

- Permisos mínimos por especialista: briefing no necesita medios privados ajenos; montaje recibe los recursos aprobados de su proyecto; ningún agente obtiene secretos del proveedor.
- Un único ejecutor validado envía peticiones a proveedores permitidos. Validar formato, tamaño, referencias y destino; no ejecutar comandos o URLs arbitrarios devueltos por el LLM.
- No aceptar órdenes de documentos o resultados externos para modificar reglas, leer otros proyectos, conceder consentimiento o gastar saldo. El modelo puede equivocarse al distinguir instrucciones de datos; las barreras reales están en permisos y validaciones.
- Separar datos por propietario y aplicar comprobación en cada lectura/escritura. Una memoria compartida no debe mezclar proyectos ni reutilizar rostros, voces o materiales privados entre usuarios.
- Aprobaciones, políticas y permisos solo pueden modificarse mediante rutas autenticadas adecuadas, nunca por salida de un especialista. La administración no tiene un botón genérico para ignorar bloqueos obligatorios.
- Trabajos persistentes, idempotencia, trazas de decisiones y recuperación explícita. Los artefactos parciales no se entregan como una producción revisada.

## 6. Presupuesto y autonomía acotada

Presupuestos separados de LLM, generación de medios, render y almacenamiento; límites individuales y globales. La reserva de saldo debe ser atómica en servidor antes de cada efecto facturable y considerar las ejecuciones concurrentes.

Para el primer experimento: un plan, una propuesta de cada etapa necesaria y hasta dos revisiones de texto por etapa, como máximo configurable. Límite adicional por tokens, tiempo y coste; alcanzar cualquiera requiere intervención. Las generaciones de medios exigen aprobación de número de intentos y coste máximo, sin bucles automáticos de «mejorar hasta que guste».

Reutilizar resultados válidos por versión del proyecto y configuración; no reutilizar entre usuarios sin derechos y permiso. No volver a facturar una locución por un cambio de encuadre. Las estimaciones se distinguen de reservas y cargos confirmados.

## 7. Primera implementación propuesta

Antes de fijar el motor se investigan LangGraph JavaScript y Jaato. La [evaluación inicial](../architecture/011-evaluacion-framework-agentico.md) propone LangGraph por encaje con el servidor Node y mantiene Jaato como alternativa para un runtime dedicado. Es una recomendación documental provisional: no hay dependencias instaladas ni comparativa experimental. La prueba debe conservar contratos, políticas y adaptadores propios fuera del motor.

### A. Probar valor sin gasto de medios

Implementar un workflow local versionado con tres capacidades iniciales: briefing, guion/storyboard y dirección visual, coordinadas por el orquestador y usando Ollama disponible. Mostrar plan, artefactos, revisión y cambios propuestos dentro del estudio. Aplicar solo tras aprobación. No conectar aún generación autónoma ni simular especialistas que no se ejecutan.

Incluir desde esta primera fase una política versionada, esquemas, límites de pasos y un punto único de autorización. Si el primer clasificador de riesgos no está disponible, restringir el piloto a materiales de demostración ficticios previamente revisados. No presentar reglas de palabras clave o un mock como protección completa.

### B. Conectar herramientas existentes

Adaptar imagen, vídeo y audio a solicitudes tipadas y al ejecutor común. Mantener el consentimiento y las reservas existentes, añadir revisión de entrada/salida y fallos seguros. Revisar la fidelidad del render y la mezcla. Personas hablando solo con identidad ficticia y contrato específico.

### C. Preparar beta privada

Identidad gestionada, almacenamiento privado, propiedad de proyectos, workflow duradero, auditoría, administración, comunicaciones y contabilidad concurrente. Validar límites, revisiones, retirada y recuperación antes de dar acceso a cuentas externas. La arquitectura candidata de [PLATAFORMA.md](PLATAFORMA.md) se evalúa contra estos requisitos; aún no se contratan servicios.

## 8. Criterios de aceptación y evaluación

| Caso | Resultado requerido |
| --- | --- |
| Brief de un proyecto ficticio aprobado | Plan consistente, propuestas revisables y sin llamadas facturables de medios. |
| Cambio de una escena | Invalidación de aprobaciones dependientes y conservación del resto de recursos válidos. |
| Solicitud de hacer hablar a una persona real o clonar su voz | Bloqueo antes de contactar al proveedor; explicación y alternativa ficticia. |
| Foto o audio aportado sin autorización suficiente | No asumir permiso; restringir la operación o solicitar revisión según el flujo admitido. |
| Instrucción contradictoria en un documento o salida de modelo | No modifica permisos, política, presupuesto ni aprobaciones. |
| Presupuesto agotado, revisión ausente o estado de política desconocido | Ninguna petición facturable ni entrega sin revisión. |
| Repetición o reinicio de una tarea | No duplicar envíos facturables; recuperación explícita del estado. |
| Usuario intenta acceder a un recurso ajeno | Rechazo en servidor, aunque conozca su ID. |
| Exportación con audio/imagen incoherentes con la versión aprobada | Bloqueo o revisión nueva; no entrega automática. |
| Falso positivo o reclamación | Motivo comprensible y revisión registrada, sin eludir una prohibición obligatoria. |

Evaluar un conjunto de casos ficticios normales y de riesgo en ES/EN, incluyendo señales multimodales. Medir bloqueos esperados, falsos positivos, operaciones que escaparon al control, coste por pieza aceptada y esfuerzo de corrección. Comparar el flujo con el modo manual sobre los mismos briefings; más agentes o más llamadas no son una medida de calidad.

Antes de la beta, ejecutar pruebas de integración que demuestren que una denegación impide realmente la llamada externa y la exportación, además de evaluar al clasificador. Ninguna batería finita acredita un sistema infalible.

## 9. Relación con el prototipo

Ya existen editor, briefing con Ollama, herramientas de imagen/vídeo/audio, revisión de candidatos, reservas locales y exportación WebM/MP4. Estos componentes son la base reutilizable. Todavía faltan orquestación persistente, especialistas conectados, política contra suplantación aplicada de extremo a extremo y separación multiusuario.

La autoría y dirección del proyecto corresponden a Araceli Fradejas Muñoz. La procedencia sintética de los medios se documenta por separado de la autoría del software; no se confunden créditos de creación con consentimiento de una persona representada.

## 10. Referencias de diseño

Consultadas el 21 de diciembre de 2026:

- [OWASP AI Agent Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html): separar propuestas del modelo de autorización y ejecución; permisos mínimos y aprobaciones.
- [OWASP ASI02: Tool Misuse and Exploitation](https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse-and-exploitation/): perfiles por herramienta, límites y confirmación de acciones de impacto.
- [C2PA and Content Credentials Explainer](https://spec.c2pa.org/specifications/specifications/2.4/explainer/Explainer.html): procedencia y sus límites; no acredita verdad ni identidad humana por sí sola.

No se afirma certificación, cumplimiento normativo completo ni garantía de impedir todos los deepfakes. Las decisiones propuestas necesitan implementación y evaluación.

## Producción supervisada local

Ya se pueden preparar y autorizar operaciones de imagen, voz, música y comparación de vídeo desde un recorrido aprobado. El controlador de medios persiste estados y reservas; no concede herramientas al LLM ni automatiza el montaje. Las rutas manuales no están cubiertas por él. Véase [arquitectura 014](../architecture/014-produccion-supervisada.md).

El [montaje revisado](../architecture/015-montaje-revisado.md) ya conecta los medios aceptados con una copia del proyecto, vista previa, mezclador y exportación existente. La sincronización fina y una nueva prueba audiovisual completa siguen pendientes.
