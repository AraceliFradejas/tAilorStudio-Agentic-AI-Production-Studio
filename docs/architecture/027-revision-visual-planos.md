# 027 · Revisión visual ligada al plano y sus vecinos

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

El inspector de Escenas ofrece «Revisar plano». El diálogo muestra los recursos disponibles del plano seleccionado y sus vecinos, con imágenes o vídeo reproducible. Puedo registrar incidencias y solicitar cambios o aceptar el plano después de marcar cuatro comprobaciones: continuidad de identidad y objetos, composición, movimiento o quietud intencionales y uniones. Es una declaración editorial humana, no un análisis automático de imagen ni una validación de consentimiento, seguridad o mezcla sonora.

## Decisión y vigencia

Cada escena puede guardar `review` con el contrato `shot-review/1`, decisión, cuatro comprobaciones, notas de hasta mil caracteres, fecha y base revisada. Solicitar cambios requiere una nota; aceptar exige las cuatro comprobaciones y un recurso visual aplicado. El diálogo impide aceptar mientras un recurso mostrado no se haya cargado o produzca un error. No realiza un visionado automático ni demuestra que se haya reproducido todo el clip.

La base exacta incluye formato y datos del plano y sus vecinos: títulos, narración, duración, dirección, composición visual, ajustes fotográficos, recursos aplicados, encuadre y fichas con sus versiones vinculadas. No incluye identificadores del proyecto o de escena, fecha de guardado, borradores de prompt, trabajos candidatos no aplicados ni mezcla de audio. Así puedo importar una copia con los mismos recursos sin perder la vigencia por un cambio de identificador.

Cambiar un medio, el encuadre, una duración o una ficha vinculada desactualiza la revisión correspondiente y puede afectar a sus vecinos. Crear otra versión de ficha sin actualizar el vínculo conserva la base anterior. Un cambio en un plano distante no invalida toda la película. La última revisión permanece guardada aunque su base se desactualice; su vigencia se calcula al consultarla. Guardar otra decisión sustituye ese registro en el proyecto actual; las copias del proyecto utilizan el historial local existente, sin añadir un historial independiente por plano.

```mermaid
flowchart TD
  A[Plano y recursos vecinos] --> B[Ver imagen, movimiento y uniones]
  B --> C{Decisión humana}
  C -->|Incidencia con nota| D[Cambios solicitados]
  C -->|Cuatro comprobaciones y recursos cargados| E[Plano aceptado]
  D --> F[Guardar revisión con base exacta]
  E --> F
  F --> G{Cambian recursos o decisiones de la base}
  G -->|Sí| H[Revisión desactualizada]
  G -->|No| I[Conservar decisión vigente]
  D --> J[Aviso antes de exportar]
  H --> J
```

## Persistencia y exportación

La revisión se guarda primero en el registro del navegador, conservando el estado previo si falla. Después se actualiza la memoria y se programa la copia en servidor. Se limita el tamaño del proyecto a 249 KB al guardar esta revisión para conservar compatibilidad con las copias existentes. Se comprueba el registro leído al abrir y la base del plano para detectar conflictos habituales; no es una transacción entre pestañas.

El modelo valida las revisiones al cargar e importar proyectos y al guardar copias en servidor. No se modifican imágenes, vídeos, audio ni presupuestos. Tampoco se regeneran trabajos al solicitar cambios. La elección de continuar permite volver a planos con incidencias registradas, después de las comprobaciones previas de briefing, duración y recursos faltantes.

La comprobación de exportación añade avisos cuando existen cambios solicitados o revisiones desactualizadas. Estos avisos se revisan antes de exportar y permiten continuar de forma explícita con las limitaciones anotadas; no sustituyen los bloqueos técnicos por medios ausentes. Los proyectos sin revisiones no están obligados a iniciar este recorrido y no reciben una aceptación automática.

## Validación

La suite completa contiene 168 pruebas correctas. Las cinco nuevas comprueban conservación del origen y de medios, aceptación vigente después de importar, desactualización por cambios propios o vecinos, conservación frente a cambios distantes o candidatos sin aplicar, versiones de fichas, rechazo de aceptación incompleta o sin medios, base obsoleta y avisos de exportación.

En Chrome se guardó una incidencia real en la copia costera de trabajo: falta la imagen del plano corregido y un clip vecino previo no se reproduce. Se comprobó el estado «Cambios solicitados» al recargar, las notas recuperadas, el bloqueo de aceptación por recursos no disponibles y el formulario en castellano e inglés. No se aceptó ese plano ni se atribuye al clip una reproducción válida. La película navideña y sus medios se conservaron, sin generación facturable.

## Límites

La revisión identifica referencias y decisiones, no verifica que los bytes de un recurso con el mismo identificador sigan disponibles o sean idénticos. La inspección técnica de archivos continúa siendo independiente. No hay reconocimiento semántico, diagnóstico automático de anatomía, verificación de identidad, alineación labial ni coste por resultado aceptado en esta entrega. Las notas no autorizan al orquestador a corregir o gastar por su cuenta.
