# 031 · Pendientes del proyecto

Fecha: 22/12/2026. Estado: implementado localmente.

## Decisión

Reunir los pendientes existentes en un panel plegable en Escenas y Vista previa, sin añadir otra sección a la navegación. Cada entrada abre el briefing, el plano o la revisión correspondiente. El contenido se calcula al renderizar y de nuevo al pulsar una acción; no se guarda una segunda lista susceptible de quedar desactualizada.

`projectPendingTasks` comparte el diagnóstico con `nextProjectTask`: briefing incompleto, títulos vacíos, duración superior a 120 segundos, fichas pendientes de incorporar antes de generar una imagen faltante, medios sin aplicar y revisiones con cambios solicitados o desactualizadas. La continuación general abre el editor; abrir la revisión humana exige pulsar su acción explícita.

Las versiones nuevas de fichas se presentan por separado como opciones de continuidad. Mantener una versión fijada es una decisión válida. Un prompt pendiente de recomponer no invalida por sí solo un medio ya aplicado. Los proyectos antiguos sin revisión humana guardada no reciben incidencias inventadas.

## Límites

El número representa entradas, no escenas ni porcentaje de producción completada. Una escena puede tener varios pendientes. La presencia de una referencia a un medio no acredita que el archivo exista o se reproduzca: la comprobación de archivos y la revisión audiovisual siguen siendo necesarias al exportar. No se diagnostican automáticamente calidad estética, mezcla, derechos o seguridad de identidades. El panel no modifica proyectos, genera medios ni llama a proveedores.

## Validación

185 pruebas correctas y comprobación de sintaxis. Nuevas pruebas de lista completa, ausencia de mutaciones, prioridad del prompt y versiones opcionales. En Chrome, una copia de trabajo muestra dos entradas reales para el primer plano: imagen faltante y cambios solicitados. Su acción abre la revisión con las notas anteriores y mantiene deshabilitada la aceptación por falta de recurso. Se cierra sin guardar ni generar.

Cierre de integración, 22/12/2026: las acciones tienen nombres accesibles que indican su finalidad y número de escena. Se verifican en castellano e inglés, manteniendo el contenido creativo sin traducir. La suite ampliada de 188 pruebas incluye el recorrido entre corrección, fichas, revisión, importación y comprobación de exportación. [Guía conjunta](../product/RECORRIDO_REVISION.md).
