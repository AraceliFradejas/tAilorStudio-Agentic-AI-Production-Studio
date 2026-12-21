# 011 · Evaluación inicial de LangGraph y Jaato

Autora: Araceli Fradejas Muñoz. Fecha: 21 de diciembre de 2026.

**Estado actualizado: LangGraph seleccionado e implementado en un piloto local.** La investigación inicial fue documental; posteriormente se instaló LangGraph 1.8.1 y su checkpointer SQLite 1.1.1 y se probó el recorrido. Jaato no se ha instalado ni comparado en ejecución. Ver [implementación y resultados](012-piloto-langgraph.md). No se atribuyen garantías de seguridad a un framework.

## Contexto

La autora pide investigar Jaato antes de fijar la tecnología del orquestador. El producto requiere especialistas, estado por proyecto, propuestas versionadas, revisiones humanas, recuperación tras reinicio y límites de coste. El prototipo actual usa Node.js 22, módulos JavaScript, herramientas de proveedores existentes y Ollama opcional; aún no tiene dependencias npm.

La comparación principal es entre LangGraph y Jaato. LangChain aporta integraciones y abstracciones para modelos y herramientas; LangGraph cubre el motor de ejecución con estado que necesita este flujo. No es necesario añadir todo el ecosistema para usarlo.

## Opciones y encaje

| Criterio | LangGraph JavaScript | Jaato |
| --- | --- | --- |
| Integración inicial | Grafo ejecutado desde el servidor Node existente. | Runtime Python separado; cliente TypeScript conectado por WebSocket. |
| Especialistas | Etapas y subgrafos explícitos que podemos relacionar con artefactos del estudio. | Perfiles y sesiones de especialistas con contexto independiente y recursos comunes. |
| Revisión humana | Interrupciones y reanudación del grafo. | Permisos y eventos/callbacks de aprobación. Hay que vincularlos a las versiones del producto. |
| Persistencia | Checkpointers; el almacenamiento en memoria no sobrevive al proceso. | Persistencia/recuperación de sesiones documentadas; comprobar en un piloto el estado de cada trabajo de producción. |
| Control de herramientas | Se construye alrededor de los nodos y del ejecutor propio. | Sistema de permisos integrado; revisar configuración y alcance de cada aprobación. |
| Operación | Se añade una librería y un backend de checkpoints. | Se opera también un servicio de agentes, su transporte, autenticación y configuración. |
| Ajuste a tAilorStudio | Menor cambio inicial de lenguaje y proceso, como inferencia de arquitectura. | Buen candidato si compensa centralizar perfiles, proveedores, permisos y eventos en un runtime dedicado. |

Estas diferencias describen el encaje documentado, no una medición de facilidad, latencia o fiabilidad. No se comparan número de estrellas ni cantidades de plugins como prueba de calidad.

## Qué aporta Jaato y qué hay que verificar

Su documentación separa el runtime compartido de las sesiones de los especialistas; el primero reúne proveedores, herramientas, permisos y contabilidad, mientras cada sesión mantiene su conversación. Esto encaja conceptualmente con un director y especialistas.

El SDK TypeScript es un cliente remoto, no el runtime dentro de Node. Sus ejemplos usan Node 24; habrá que comprobar los requisitos de la versión elegida y la compatibilidad con nuestro Node 22, sin asumir que todos los ejemplos se ejecutan sin adaptación.

El sistema de permisos distingue acciones y ámbitos de autorización. Para nuestro caso, aprobar una herramienta de forma amplia no sustituye aprobar una generación concreta con su versión, persona representada y presupuesto. Hay que comprobar además qué herramientas están expuestas, cuáles reciben tratamiento especial y cómo se comportan las denegaciones y las reconexiones.

No se instalarán plugins de CLI, edición de archivos o búsqueda general por defecto. Un especialista de guion no necesita acceso arbitrario al equipo. Las herramientas de medios seguirán detrás del control de tAilorStudio.

## Qué aporta LangGraph y qué hay que verificar

Las etapas y las pausas de revisión encajan con un grafo explícito de preproducción. La documentación describe checkpoints y reanudación por identificador de ejecución. Para persistencia real hace falta un backend duradero y verificar recuperación tras reinicio; `MemorySaver` por sí solo sirve para experimentación.

La reanudación de una interrupción puede ejecutar de nuevo el nodo desde su inicio. Las operaciones con efectos deben separarse y ser idempotentes: no colocar una llamada facturable antes de una pausa y asumir que nunca se repetirá. Un checkpoint no constituye una garantía de envío único al proveedor.

La integración directa con Node reduce un cambio operativo inicial, pero el framework no sustituye los permisos, reservas atómicas, contratos de datos ni los trabajos de render. Tampoco resuelve autenticación o separación entre usuarios.

## Recomendación provisional

**LangGraph JavaScript como motor inicial seleccionado para el estudio**, por su encaje con las etapas explícitas y el servidor existente. No implementar un framework propio completo antes de evaluar esta opción.

**Mantener Jaato como alternativa seria**, especialmente si el runtime separado aporta una mejora comprobable de gobierno y operación. La investigación no lo descarta por usar Python ni considera que su SDK TypeScript elimine el coste de operar el servicio.

Separar de cualquiera de los motores:

- Contratos versionados de briefing, guion y dirección visual.
- Políticas del producto contra suplantación y control de consentimiento.
- Aprobaciones vinculadas a acción y versión, y reservas de presupuesto.
- Adaptadores existentes para Ollama y proveedores de medios.
- Artefactos, trazabilidad y comprobaciones de calidad del montaje.

Así una prueba del motor no exige reescribir la aplicación ni delegar las restricciones a un prompt.

## Prueba de selección antes de fijar dependencia

Un mismo caso ficticio revisado, sin archivos personales y sin generaciones de medios de pago:

1. Briefing, guion y dirección visual con contratos iguales para ambos candidatos.
2. Una revisión humana entre etapas y rechazo de una aprobación desactualizada.
3. Reinicio tras guardar una propuesta: recuperar estado sin repetir la llamada ya completada.
4. Intento de invocar una herramienta no habilitada: denegación real en el ejecutor.
5. Límite de pasos/tiempo, salida inválida y cancelación: sin bucles ilimitados ni reintentos implícitos.
6. Registro de llamadas a un proveedor simulado para demostrar que reanudar no duplica efectos.

Comparar después esfuerzo de integración, configuración necesaria, consumo de contexto, latencia observada, dependencias y operabilidad. No emitir una recomendación de rendimiento antes de ejecutar el caso. Revisar versión concreta, licencia y dependencias antes de incorporar paquetes. No se ha contratado un servicio gestionado ni autorizado gasto nuevo de API.

## Guardarraíles del producto

Ni LangGraph ni Jaato acreditan por sí mismos que una persona haya consentido o que un vídeo no sea un deepfake. Las restricciones definidas en [ARQUITECTURA_AGENTICA.md](../product/ARQUITECTURA_AGENTICA.md) se aplicarán en el servidor a cada operación relevante, independientemente del motor. El prototipo actual todavía no dispone de ese control global.

## Fuentes primarias consultadas

- [LangGraph JavaScript: visión general](https://docs.langchain.com/oss/javascript/langgraph/overview).
- [Interrupciones y reanudación](https://docs.langchain.com/oss/javascript/langgraph/interrupts).
- [Persistencia](https://docs.langchain.com/oss/javascript/langgraph/persistence).
- [Referencia del checkpointer SQLite JavaScript](https://reference.langchain.com/javascript/langchain-langgraph-checkpoint-sqlite).
- [Repositorio Jaato](https://github.com/Jaato-framework-and-examples/jaato).
- [Jaato: arquitectura de especialistas](https://jaato-framework-and-examples.github.io/jaato/web/enterprise/subagent-architecture.html).
- [Jaato: cliente TypeScript](https://jaato-framework-and-examples.github.io/jaato/web/getting-started/typescript-sdk.html).
- [Jaato: permisos](https://jaato-framework-and-examples.github.io/jaato/web/enterprise/permission-system.html).

Parte de las páginas Jaato no se pudo abrir directamente con la herramienta de consulta; se revisó el contenido indexado de esas páginas oficiales. No se verificó la instalación ni la licencia del código en esta investigación. Las capacidades deberán contrastarse con la versión instalada durante el piloto.
