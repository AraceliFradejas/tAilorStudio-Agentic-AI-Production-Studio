# 014 · Herramientas de medios con aprobación por operación

Estado: implementado localmente. La incorporación de medios se amplía en [arquitectura 015](015-montaje-revisado.md); las limitaciones de montaje que se describen abajo corresponden a esta fase inicial. Autora: Araceli Fradejas Muñoz.

Tras completar las tres revisiones textuales, el estudio permite preparar operaciones de imagen (OpenAI o Gemini), locución (Claudia, español o inglés), música instrumental de quince segundos y comparación Runway de dos clips de cinco segundos. Los adaptadores existentes mantienen sus validaciones y límites globales de servidor. No hay nuevas dependencias.

El orquestador de medios es una máquina de estados persistente separada del grafo textual LangGraph: no concede herramientas facturables al LLM ni continúa automáticamente entre operaciones. Deriva los prompts y textos de los artefactos aprobados; no admite prompts nuevos en la solicitud de preparación. Cada operación almacena esas versiones y su contenido exacto, reserva preventiva y límite acumulado elegido. Preparar no llama al proveedor ni reserva saldo. Enviar exige versión actual, aprobación de coste y confirmación de ficción.

```mermaid
flowchart TD
  T[LangGraph: tres propuestas aprobadas] --> P[Preparar operación sin coste]
  P --> H[Revisión humana de contenido y reserva]
  H --> B[Comprobar límite acumulado del recorrido]
  B --> J[Registrar envío en SQLite antes de llamar]
  J --> A[Adaptador existente y límites globales]
  A --> R[Resultado pendiente de revisión]
  R --> K[Aceptar o rechazar]
  K --> I[Imagen aceptada del mismo plano]
  I --> V[Preparar vídeo con otra autorización]
  J --> U[Envío incierto: sin reintento]
```

Persistencia privada en `outputs/agentic/media.sqlite`, excluida de Git. Se conserva la reserva después de fallos o rechazos; el bloqueo previo al adaptador evita doble envío y concurrencia dentro del proceso local. Al reiniciar, una operación que estaba enviándose pasa a incierta. No se repite automáticamente ni se reconstruye un identificador de proveedor perdido. Los límites son reservas preventivas, no una garantía de factura: imagen 50 céntimos, vídeo 85 céntimos, audio estimado más dos céntimos. También siguen aplicándose los límites de imágenes y Runway/audio de `.env`. Cambiar un límite no cambia las operaciones ya preparadas; cada autorización muestra su propio límite.

Endpoints bajo `/api/agentic`: `runs/:id/media` (listar/preparar), `media/:id` (consultar/actualizar), `media/:id/submit` y `media/:id/review`. Las rutas conservan la comprobación de origen del servidor local. No hay autenticación multiusuario ni despliegue público autorizado.

Aceptar un resultado registra la revisión; no lo inserta automáticamente en un proyecto ni produce un montaje final. El vídeo solo admite una imagen aceptada del mismo recorrido y plano. Los fallos de comparación se conservan sin reintento. Los controles de ficción son declaraciones humanas, no detección semántica, verificación de identidad ni consentimiento. Las rutas manuales anteriores siguen disponibles y no pasan por este nuevo orquestador; la política global contra suplantación continúa pendiente.

Validación: 99 pruebas automatizadas en total. Seis nuevas comprueban autorización, versiones, presupuesto concurrente, dependencia de imagen revisada, persistencia, envío incierto sin repetición y consulta tardía que no sobrescribe la revisión humana. Los adaptadores de estas pruebas son simulados. En Chrome se abrió un recorrido completado, se preparó una imagen y se comprobó el bloqueo sin autorización. No se enviaron nuevas generaciones facturables ni se validó calidad de nuevos medios.
