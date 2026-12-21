# 023 · Subtítulos SRT revisables

Fecha: 21/12/2026. Autora y responsable: Araceli Fradejas Muñoz.

## Decisión

Vista previa incluye **Subtítulos**. Se captura una copia del proyecto actual y se crea una entrada por escena con locución no vacía, usando los límites acumulados del montaje. Las escenas sin voz mantienen su hueco. Se permite editar texto, inicio y fin antes de preparar y descargar el SRT. El contenido creativo no se traduce; la interfaz admite castellano e inglés.

Es un borrador editorial por escenas, sin reconocimiento de voz, detección de silencios o alineación por palabra. La usuaria debe comprobarlo escuchando el vídeo. No se asigna automáticamente a renders históricos, que pueden corresponder a otro guion. No se inserta en el MP4 ni sustituye los títulos dibujados por el render HD.

## Datos y límites

- Máximo 120 segundos y 50 entradas; texto de hasta 6000 caracteres por entrada. No se divide automáticamente una locución larga.
- Inicio y fin editables en segundos, serializados en milisegundos. Los intervalos deben ser positivos, ordenados, sin solaparse y dentro de la duración del montaje. Se admiten huecos.
- SRT UTF-8 con BOM, numeración consecutiva, CRLF y formato HH:MM:SS,mmm. Se normalizan controles y se escapan etiquetas del texto.
- Cada edición invalida la descarga preparada para evitar entregar una versión anterior. Los enlaces Blob se liberan al editar o cerrar.
- No se modifica el proyecto, su audio o sus medios. Los ajustes viven solo durante el diálogo y se conservan descargando el archivo. No hay importación SRT, almacenamiento de ajustes ni llamadas a proveedores.

## Verificación

Tres pruebas comprueban conservación del proyecto y huecos, precisión temporal y serialización de texto, y rechazo de intervalos inválidos y texto vacío. Total: 142 pruebas superadas y comprobación sintáctica completa. En Chrome se preparó y descargó el SRT de Donde nacen las ideas: tres entradas, 274 bytes. No se consumieron APIs. Queda pendiente evaluar su ajuste perceptual a la locución y añadir previsualización sincronizada con vídeo.
