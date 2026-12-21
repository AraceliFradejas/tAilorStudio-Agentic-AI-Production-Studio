# 020 · Biblioteca local de recursos generados

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

La biblioteca permite reutilizar imágenes, clips individuales, locuciones y música ya generados en esta instalación, sin ejecutar modelos ni reservar nuevo presupuesto. En Escenas → Imagen / IA se abre Usar imagen o clip guardado. En Vista previa → Ajustar voz y música se abren las pistas guardadas. La generación nueva de audio queda bajo un desplegable independiente.

`GET /api/library?kind=image|video|voice|music&offset=0` entrega un resumen paginado de 24 recursos, ordenados por fecha. Valida tipo y desplazamiento, nombres UUID, coincidencia entre archivo y trabajo, estado completado y disponibilidad del archivo. Ignora metadatos corruptos o de más de 256 KB; limita el listado local a 5000 trabajos por carpeta. La respuesta no incluye rutas de disco, claves ni configuración privada. Las comparaciones de vídeo sin archivo propio se excluyen y se muestran sus clips disponibles por separado.

```mermaid
flowchart TD
  D[Trabajos y archivos locales existentes] --> L[Listado de solo lectura y comprobación de archivo]
  L --> P[Previsualizar imagen, clip o pista]
  P --> H[Elegir recurso expresamente]
  H --> C[Conservar referencia al trabajo original]
  C --> E[Aplicar a escena o mezcla actual]
  E --> R[Revisar encuadre, ritmo y sonido]
  E --> U[Deshacer el último recurso durante la sesión]
```

La selección comprueba de nuevo que el archivo esté disponible antes de aplicarlo. La imagen o el clip conserva su referencia original; la imagen reutilizada no necesita duplicarse en IndexedDB. Se mantiene la duración, texto y narración de la escena. El vídeo se ajusta mediante el reproductor existente, de modo que conviene revisar el movimiento si su duración difiere. Otro formato puede recortarse para encajar y se avisa en la biblioteca.

La voz y la música se cargan en el mezclador, se guarda el identificador de trabajo aplicado y se conserva la configuración de volumen. Deshacer restaura el recurso previo, incluida una pista importada todavía disponible en la sesión. Solo se conserva la última sustitución en memoria; recargar pierde ese deshacer. Si se edita posteriormente el recurso aplicado, se invalida el deshacer para no sobrescribir cambios más recientes. No hay eliminación ni nuevas llamadas facturables.

La biblioteca es local y compartida entre los proyectos de esta instalación. Todavía no incluye recursos importados que solo existan en IndexedDB, búsqueda por etiquetas, cuentas, permisos por usuario ni almacenamiento remoto. Reutilizar no certifica derechos o consentimiento, ni convierte un recurso en una operación aceptada del piloto agéntico: este acceso forma parte de la edición manual. Los registros originales siguen sosteniendo la contabilidad; no se modifican ni se liberan reservas.

Validación: cinco pruebas nuevas comprueban filtros de estado y archivo, separación de voz/música, clips independientes, resúmenes sin datos privados, paginación y límites de metadatos. Total actual: 126 pruebas. Chrome: comprobadas imágenes y clips, aplicación de una imagen y restauración del original, aplicación de la locución guardada y restauración, y listado de música. Se conservaron guion y duraciones; no hubo generaciones de pago. La pestaña de las descargas WebM/MP4 anteriores se mantuvo abierta.
