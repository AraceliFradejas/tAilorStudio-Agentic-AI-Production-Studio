# 007 · Primera exportación de montaje como borrador WebM

Fecha: 20 de diciembre de 2026. Autora del proyecto: Araceli Fradejas Muñoz.

## Decisión y alcance

Antes de incorporar cuentas y cobros, permitir revisar un primer montaje descargable de los recursos ya creados. La Vista previa incorpora «Exportar borrador WebM». El resultado es una composición simplificada propia de Canvas, no una captura exacta del render CSS de la vista previa ni el render final profesional previsto.

- Horizontal 1280 × 720 o vertical 720 × 1280, hasta 120 segundos.
- Orden y duración de todas las escenas, textos editables, paleta, imágenes locales y clips aplicados.
- Representaciones simplificadas de las plantillas. El diseño editorial y las animaciones difieren de la vista previa CSS.
- Voz y música importadas durante la sesión, con sus volúmenes, bucle musical, fundidos y reducción de música mientras dura la pista de voz. No sintetiza el texto de locución ni detecta el habla real.
- Grabación en tiempo real mediante Canvas captureStream y MediaRecorder. Objetivo de captura: 24 fps; no garantiza cadencia constante y depende del equipo.
- Web Audio mezcla únicamente las pistas del proyecto, sin micrófono ni captura de sonido del sistema. La mezcla de exportación no se conecta a los altavoces.
- Ventana de progreso, previsualización, cancelación y descarga explícita. Al cancelar, cerrar la pestaña u ocultarla, no se ofrece un archivo parcial. Descarga y cierre liberan los recursos temporales; el WebM se conserva temporalmente en el navegador. La conversión MP4 opcional usa archivos temporales en el servidor local y los elimina al finalizar.
- No llama a generación de pago ni modifica las escenas. Se toma una copia del proyecto al iniciar. Los recursos permanecen locales, salvo la lectura de medios ya generados en el propio servidor local.

## Módulos

`export-plan.js` valida el proyecto, dimensiones, límite de duración, referencias de vídeo, necesidad de imágenes y cálculo temporal/encuadre. `export.js` carga los recursos, compone fotogramas, mezcla audio y graba el archivo. `app.js` gestiona el diálogo y la descarga.

Si falta un recurso requerido o no puede cargarse, se cancela la exportación con un error. No sustituir silenciosamente imágenes o vídeos perdidos por lienzos vacíos. MediaRecorder se selecciona por soporte real del navegador, con preferencia VP9/Opus y alternativa VP8/Opus.

## Límites conocidos y siguientes pasos

El navegador debe permanecer visible y disponible durante toda la duración. El render tarda aproximadamente lo que dura el montaje y puede perder fotogramas en equipos ocupados. No admite reanudación, render en segundo plano ni continuidad visual perfecta con las plantillas CSS. La [conversión local a MP4](008-conversion-mp4.md) está disponible como segundo paso. Los recursos de audio siguen dependiendo de la sesión.

MediaRecorder puede producir WebM sin duración o índice de búsqueda en sus metadatos de contenedor. Los archivos de prueba se decodifican completos, pero algunos reproductores pueden no mostrar inicialmente la duración ni permitir búsquedas cómodas. El paso «Preparar MP4» resuelve duración e índice en el archivo convertido; conserva la limitación del render simplificado.

Pendiente: unificar renderer de vista previa y exportación, render determinista por fotogramas, tipografía consistente, subtítulos y validación audiovisual de un caso completo. Esta primera descarga no cierra el hito de producción profesional.

## Validación efectuada

- Cinco pruebas nuevas: proyecto conservado y dimensiones, falta de imagen/referencia inválida, duración máxima, cambio de escena en límites y cobertura del encuadre sin deformación.
- Chrome: exportación de las dos escenas del proyecto de imágenes OpenAI/Gemini, progreso al 100 % y descarga de WebM de aproximadamente 5,9 MB.
- Chrome: importación temporal de un tono local de dos segundos como música en bucle, cancelación de una grabación y nueva exportación completa con descarga de aproximadamente 6,1 MB. El tono se retiró al terminar.
- FFprobe/FFmpeg: vídeo VP9 1280 × 720; segunda descarga con Opus estéreo 48 kHz, señal de audio no silenciosa y decodificación hasta aproximadamente 10 segundos.
- No se hicieron llamadas de generación ni se probaron todos los navegadores. La prueba posterior de clips, mezcla simultánea de voz/música y formato vertical se documenta en [conversión MP4](008-conversion-mp4.md).
