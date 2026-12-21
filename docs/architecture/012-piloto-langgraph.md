# 012 · Primer recorrido local con LangGraph

Autora y responsable: Araceli Fradejas Muñoz. 21 de diciembre de 2026.

## Decisión e implementación

Se adopta **LangGraph JavaScript 1.8.1**, con **@langchain/langgraph-checkpoint-sqlite 1.1.1** para el piloto local. Versiones exactas en `package.json` y árbol fijado en `package-lock.json`. Jaato sí se localizó en la organización indicada por la autora; continúa como alternativa investigada, sin instalar ni comparar su ejecución. Esta elección se basa en el encaje con Node y se ha contrastado con un primer recorrido real de LangGraph, no con un benchmark entre frameworks.

El orquestador es un grafo explícito de código: briefing → revisión → guion/storyboard → revisión → dirección visual → revisión. Cada especialista es una llamada separada al mismo modelo local con su rol, contexto y esquema. No se simulan varios modelos ni se añade un LLM para tomar decisiones que ya define el flujo.

`interrupt()` está en nodos de revisión separados de la inferencia. Las propuestas aprobadas alimentan el siguiente especialista. Tras las tres revisiones, un endpoint construye un manifiesto de proyecto nuevo con guion y prompts; no genera medios ni modifica el proyecto original.

## Componentes

| Ruta | Responsabilidad |
| --- | --- |
| `scripts/agentic/contracts.mjs` | Escenarios, política versionada, esquemas y validación de artefactos. |
| `scripts/agentic/provider.mjs` | Adaptador directo a Ollama en loopback, sin herramientas ni proveedores de pago. |
| `scripts/agentic/engine.mjs` | Grafo, checkpoints, estados, intentos, aprobaciones, cancelación y trazas. |
| `scripts/agentic/service.mjs` | Inicialización local y conversión a manifiesto de proyecto. |
| `studio/agentic-ui.js` | Panel ES/EN en Briefing, revisión y creación de una copia editable. |
| `outputs/agentic/runs.sqlite` | Checkpoints y registro de recorridos; excluidos de Git junto con WAL/SHM. |

Se requiere `npm ci` antes de iniciar la app. SQLite usa el módulo nativo de su paquete; algunas plataformas pueden necesitar herramientas de compilación si no hay binario compatible. No se requiere cuenta LangSmith, servicio gestionado ni clave adicional. CI instala las dependencias con el lockfile.

## Alcance del piloto y política

Admite únicamente dos escenarios de texto predefinidos y revisados: estudio costero ficticio y Atlas, proyecto ficticio con diagramas. El servidor rechaza escenarios libres, campos extra de configuración, modelos cuyo nombre señale cloud y referencias de proyecto no válidas. El adaptador comprueba que el modelo figure en el catálogo local antes de cada inferencia.

El contenido del proyecto del navegador no se envía al LLM. Solo se envían el escenario predefinido, idioma/formato y las propuestas anteriores ya aprobadas. Se conserva un identificador de versión del proyecto para impedir que la interfaz aplique una propuesta a un proyecto que ha cambiado; como el proyecto vive en el navegador, esto no constituye control de propiedad o identidad en servidor.

La única capacidad admitida es `local.text`. No se exponen llamadas de imagen, vídeo, voz, archivos, shell o publicación al modelo. El adaptador recibe JSON estructurado y rechaza campos ajenos al esquema. Los escenarios ficticios y la ausencia de herramientas reducen el alcance; **no hay un detector multimodal ni una protección global contra deepfakes**. Las rutas de generación anteriores siguen independientes y no heredan automáticamente esta política.

No se habilita aún entrada libre de material personal. Antes de abrirla o conectar medios, habrá que implementar revisión de contenido y consentimiento, política de ejecución y revisión de salida según la arquitectura de producto. Este piloto no acredita que un texto producido por un LLM sea seguro o de calidad por cumplir su esquema.

## Persistencia y prevención de repetición

Las revisiones usan checkpoints SQLite reales, no `MemorySaver`. En la misma base se guardan metadatos de ejecución, propuestas, versiones, intentos, uso de tokens reportado, aprobaciones y eventos. El archivo principal se crea con permisos 0600 dentro de un directorio 0700. No se exponen las bases por el servidor estático.

Antes de llamar a Ollama se registra el intento de la etapa. Una propuesta terminada se conserva; si se vuelve a entrar en ese nodo, se reutiliza el artefacto guardado. Un intento iniciado sin resultado no se reenvía. No hay reintentos de nodos ni reparación automática de una salida inválida. El máximo es tres inferencias por recorrido, con límites de salida y 120 s de espera por inferencia, además de un límite de pasos del grafo.

Si el proceso se interrumpe durante una ejecución activa, el siguiente arranque marca el recorrido como interrumpido y no lo reanuda automáticamente. Las propuestas pendientes de revisión sí pueden continuar después del reinicio sin repetir el especialista anterior. Una caída tras registrar una aprobación pero antes de completar la transición requiere intervención; se favorece no repetir frente a recuperación automática ambigua.

Se permite una ejecución activa por proceso. Las aprobaciones simultáneas se excluyen antes de consultar el checkpoint. No es una cola distribuida ni un diseño listo para varios workers. Los checkpoints del grafo y el registro propio no forman una transacción única de toda la inferencia; el registro previo evita reenviar en caso ambiguo. En esta fase no hay efectos facturables externos.

Las aprobaciones se vinculan al ID de recorrido, etapa, versión de artefacto y versión de proyecto. El servidor valida estado y valores; la interfaz exige confirmación de revisión. La aplicación sigue sin cuentas y solo escucha en loopback: estos registros no son firma ni prueba de identidad de una persona.

Cancelar marca el recorrido y señala abort al procesamiento local; un resultado que llegue después no se guarda como aprobado. No se promete que Ollama libere inmediatamente todo el cómputo. Las propuestas aprobadas de un recorrido cancelado no habilitan un proyecto final.

## API local

- `GET /api/agentic/status`: motor, política, escenarios y límites.
- `POST /api/agentic/runs`: crea y lanza la primera etapa; devuelve 202.
- `GET /api/agentic/runs?projectId=…`: recupera hasta diez recorridos recientes del proyecto.
- `GET /api/agentic/runs/:id`: estado, artefactos y registro.
- `POST /api/agentic/runs/:id/approve`: aprueba exactamente la etapa/versiones revisadas y continúa.
- `POST /api/agentic/runs/:id/cancel`: detiene el recorrido.
- `GET /api/agentic/runs/:id/project`: manifiesto solo cuando las tres etapas están aprobadas.

Todas las rutas pasan por la comprobación de host/origen existente. UUIDs y esquemas se validan en servidor. No hay autenticación multiusuario ni autorización por propietario; no exponer públicamente estas rutas.

## Validación automatizada

Diez pruebas nuevas con el motor LangGraph y SQLite reales y el especialista sustituido por respuestas de prueba, sin APIs de pago:

1. Tres etapas con pausas, revisiones y proyecto nuevo válido sin medios.
2. Recuperación del checkpoint tras cerrar/reabrir y continuación sin repetir briefing.
3. Rechazo de versiones incorrectas y aprobación doble o concurrente sin llamada duplicada.
4. Cancelación persistida aun cuando el proveedor devuelve después.
5. Salida con campos ajenos al contrato: detención sin reintento.
6. Escenarios libres, configuración de herramientas inyectada y modelos cloud: rechazo antes de inferencia.
7. Capacidad de medios o política desconocida: ninguna llamada de red.
8. Duración del guion y correspondencia de los planos con las escenas.
9. Caída de un proceso hijo durante una etapa: estado interrumpido y cero reenvíos al reabrir.
10. Adaptador restringido a Ollama local y sin definición de herramientas en la petición.

Suite completa: **81 pruebas**, incluida la integración local MP4 en el equipo de desarrollo. Comprobación de sintaxis y diff sin errores. El hecho de aprobar las pruebas no valida comportamiento multiusuario ni ausencia de riesgos en todas las salidas posibles.

## Prueba real desde la app

Recorrido `a40bd9ef-dbf0-491f-b9b0-10aeb2d026f6`, escenario costero, `qwen2.5-7b-local:latest`. Se inició desde el panel de Briefing en Chrome. Hubo tres inferencias locales separadas y tres revisiones del piloto. Se comprobó el panel en inglés y castellano y se reinició el servidor cuando el guion estaba pendiente de revisión; el mismo guion reapareció sin generarse otra vez.

Tras completar el recorrido se creó «Proceso creativo costero», tres escenas de 6 + 5 + 4 s. La biblioteca pasó de siete a ocho proyectos y conservó «Donde nacen las ideas» y los demás originales. No se generaron imágenes, vídeo o audio, ni se cambió presupuesto de APIs.

La prueba acredita el circuito funcional, no un guion listo para producción: el modelo propuso indicaciones sonoras en campos de narración y una continuidad visual poco informativa (`biblia_visual`). Las revisiones de esta ejecución fueron parte de la comprobación del piloto. Hay que mejorar las instrucciones, la evaluación creativa y la posibilidad de corregir/rechazar una propuesta por etapa antes de usarlo con material libre o generación automática. La validación de forma no debe confundirse con calidad audiovisual.

## Siguiente incremento

La corrección versionada de la etapa pendiente y los avisos editoriales ya están implementados en [ADR 013](013-correcciones-calidad.md). Editar etapas aprobadas e invalidar sus dependencias sigue pendiente. Diseñar la política para entrada libre antes de habilitarla. Después conectar cada herramienta de medios mediante el ejecutor común con revisión y presupuesto propios. Usuarios y almacenamiento multiusuario siguen siendo una fase posterior.
