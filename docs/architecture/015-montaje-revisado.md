# 015 · Montaje de medios revisados

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

La producción supervisada permite seleccionar una imagen aceptada por cada plano, una variante opcional de vídeo, una locución y música opcionales. La confirmación crea un proyecto nuevo con el sufijo Montaje o Assembly y abre Vista previa. El original y los artefactos del recorrido se conservan.

El endpoint `POST /api/agentic/runs/:id/assembly` exige confirmación y una selección completa sin planos duplicados. Comprueba que cada operación está aceptada, pertenece al recorrido y corresponde a las versiones aprobadas. El vídeo debe proceder de la imagen seleccionada del mismo plano; se elige una variante completada concreta. Antes de devolver el proyecto consulta el estado y comprueba la disponibilidad de los archivos locales. No llama a generación ni reserva saldo.

Las imágenes conservan referencias al servidor local; no necesitan una copia en IndexedDB para reproducirse o exportarse. La voz y música se conectan al mezclador existente al abrir la nueva copia. El JSON guarda referencias y procedencia por operación, no archivos. La copia vive en el almacenamiento de proyectos del navegador. Se puede volver a montar otra copia, sin modificar ni regenerar medios.

```mermaid
flowchart TD
  A[Medios aceptados del recorrido] --> S[Seleccionar imagen por plano y vídeo opcional]
  S --> M[Elegir voz y música opcionales]
  M --> H[Confirmar montaje]
  H --> V[Validar versiones, origen, variantes y archivos]
  V --> P[Proyecto nuevo con procedencia]
  P --> X[Vista previa y mezclador]
  X --> E[Exportación existente WebM y conversión MP4 local]
```

Se conservan los quince segundos del guion aprobado. El reproductor y el exportador existentes ajustan los clips a cada escena. No se ha añadido sincronización labial, alineación por palabras ni selección automática de tomas. La locución puede necesitar ajustes temporales y una pista larga puede quedar recortada por la duración del proyecto; revisar la mezcla sigue siendo obligatorio antes de publicar. La exportación sigue siendo un borrador de 720p, con las limitaciones gráficas anteriores y FFmpeg local para MP4.

Validación: 105 pruebas automatizadas. Las seis nuevas cubren copia compatible con el importador y el plan de exportación, selección de variante y audio, montaje de imágenes sin audio, rechazo de medios ajenos o pendientes, versiones y dependencias incorrectas, selecciones incompletas y fallo al recuperar archivos, además de la integración del controlador con la aceptación y comprobación de archivos sin regenerar. En Chrome se verificó la pantalla y el bloqueo por falta de imágenes aceptadas. No se generaron medios de pago ni se creó o exportó una nueva película completa en Chrome durante esta fase. La ejecución completa con nuevos medios aceptados queda pendiente de una prueba de producto con presupuesto propio.
