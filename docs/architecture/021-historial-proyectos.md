# 021 · Copias locales e historial de proyectos

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

El editor mantiene su guardado en el navegador y añade copias de los proyectos editables en `outputs/projects/history.sqlite`, fuera de Git. Se reutiliza el controlador SQLite instalado, con transacciones, modo WAL, sincronización FULL y archivo privado. No se ha añadido una base de datos de cuentas ni almacenamiento remoto.

Al abrir el estudio se comprueban y copian los proyectos existentes. Las ediciones se agrupan: primera espera de 1,5 segundos, siguientes copias automáticas separadas por al menos 15 segundos tras una confirmación. Guardar copia actual permite hacerlo expresamente. Solo se crea una versión si cambia el contenido. Cerrar antes de completar una copia puede dejar la última versión únicamente en el navegador; el indicador distingue pendiente, guardando, actualizada y error.

Cada guardado exige la revisión base conocida. Si otra pestaña guardó antes una versión distinta, el servidor rechaza la sobrescritura y conserva ambas posibilidades: el historial ya guardado y el borrador que el usuario tiene en pantalla. El usuario puede descargar JSON o conservar su borrador como un proyecto nuevo. No se fusionan ediciones ni se repiten solicitudes indefinidamente tras un fallo. La cola conserva cambios que se producen durante un envío; reintentar un envío idéntico es idempotente.

```mermaid
flowchart TD
  E[Editar proyecto] --> B[Guardado del navegador]
  B --> Q[Agrupar cambios para copia local]
  Q --> V{Revisión base coincide}
  V -->|Sí| S[Versión inmutable en SQLite]
  V -->|No| C[Aviso: conservar borrador y revisar copias]
  S --> H[Historial accesible desde el encabezado]
  H --> R[Recuperar como proyecto nuevo]
  R --> M[Recargar referencias de imágenes y audio]
```

La recuperación siempre crea identificadores nuevos para proyecto y escenas. Conserva textos, duraciones y referencias a medios; vuelve a cargar las pistas generadas en la mezcla. El original permanece disponible. También se puede elegir un proyecto guardado aunque ya no esté en la lista del navegador, siempre que los datos del servidor local sigan presentes.

APIs locales: `GET /api/project-history`, `GET /api/project-history/:id`, `GET /api/project-history/:id/versions`, `GET /api/project-history/:id/versions/:revision` y `POST /api/project-history/:id/versions`. Se aplican validación de proyecto e identificadores y la comprobación de origen existente. Máximos: 200 proyectos, 200 versiones por proyecto, 249000 bytes de JSON por versión y 100 MiB acumulados de contenido. Se detienen nuevas copias al alcanzar un límite; no se borran versiones automáticamente. El tamaño físico de SQLite y WAL incluye sobrecarga adicional.

Las copias no empaquetan imágenes, vídeos o audios. Las imágenes importadas pueden seguir dependiendo de IndexedDB; los audios importados duran en la sesión. No es una copia externa, cifrado adicional, sincronización entre dispositivos ni garantía frente a pérdida del disco. Las cuentas, permisos de propiedad, MongoDB Atlas y despliegue multiusuario siguen pendientes. El servidor continúa limitado a loopback y no debe exponerse públicamente con estos accesos locales.

Validación: nueve pruebas nuevas cubren persistencia tras reapertura, versiones inmutables, idempotencia, revisión obsoleta, dos conexiones, límites sin borrado, cola de ediciones y desconexión. Total actual: 135 pruebas. Chrome: copias iniciales de ocho proyectos; recuperación de Donde nacen las ideas como noveno proyecto, con sus tres escenas, quince segundos y pistas cargadas; original conservado. Sin nuevas generaciones ni gasto de APIs.
