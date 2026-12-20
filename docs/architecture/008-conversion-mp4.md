# 008 · Conversión local del borrador a MP4

Fecha: 20 de diciembre de 2026. Autora del proyecto: Araceli Fradejas Muñoz.

## Resultado

Después de exportar un borrador WebM, el diálogo ofrece «Preparar MP4» y posteriormente «Descargar vídeo MP4». Se convierte con FFmpeg en el servidor local; no se usan servicios de generación ni se consume saldo de APIs. Se conserva la composición simplificada del borrador: la conversión no recupera detalle ni mejora la calidad de origen.

Salida H.264, píxel yuv420p, 24 fps y audio AAC cuando existe, con metadatos de duración e índice MP4 preparado para reproducción progresiva (`faststart`). El objetivo es interoperabilidad; siguen pendientes las comprobaciones en diferentes equipos y reproductores.

## Implementación

- `POST /api/export/mp4`, cuerpo binario `video/webm`; el navegador no envía claves ni el JSON del proyecto.
- `scripts/export-mp4.mjs`: validación, inspección con FFprobe, conversión con FFmpeg y respuesta MP4.
- Requiere `ffmpeg` y `ffprobe` en el PATH del servidor. Si faltan, se mantiene disponible el WebM y se informa del requisito.
- Una conversión simultánea por proceso. Entrada y salida inferiores a 100 MB, máximo 120 segundos; resolución acotada a 1280 × 720 o equivalente vertical, dimensiones pares.
- Se aceptan un único vídeo VP8/VP9 y, opcionalmente, una pista Opus. Se rechazan otras pistas y se verifica la duración a partir de paquetes, incluso cuando la cabecera WebM no incluye duración.
- No se aceptan rutas, URLs ni opciones de conversión del cliente. Directorio temporal propio, nombres fijos, ejecución sin shell, protocolos limitados a `file,pipe`, demultiplexor Matroska y argumentos controlados.
- Verificación del MP4 final: dimensiones, códecs, presencia de audio y duración, con tolerancia de medio segundo respecto al WebM. Rechazar resultados incompletos.
- Límites de memoria por asignación, hilos, tamaño de salida y tiempo de ejecución. Comprobación local de origen/host antes de acceder al manejador.
- Cancelar la conversión aborta la petición y termina el proceso asociado. Puede volver a intentarse desde el WebM ya grabado. Se limpian los archivos temporales al terminar o fallar; no se crea una biblioteca permanente de exportaciones.
- Los procesos de FFmpeg son una dependencia local. Este diseño no equivale a un servicio público preparado para Vercel o varios usuarios: el futuro despliegue necesitará ejecución aislada, autenticación, cuotas y trabajos persistentes.

## Verificación

Cinco pruebas nuevas para firma/tamaño, duración por paquetes, pistas/códecs/dimensiones y argumentos seguros. La prueba de integración genera un WebM sintético, comprueba cancelación y convierte a MP4 H.264/AAC con duración e índice; se omite si FFmpeg/FFprobe no están instalados.

Chrome: proyecto «Luz y materia · Demo local» usado temporalmente en vertical, con su imagen y clip de SVD ya existente. Se cargaron tonos distintos como pistas de voz y música para comprobar la mezcla. Tras la prueba se retiraron ambos y se restauró el formato horizontal.

Archivo descargado desde la app: MP4 de aproximadamente 1,2 MB, H.264, 720 × 1280, 24 fps, AAC y duración de 8,022 segundos. Se comprobó por decodificación que el segundo plano cambia entre fotogramas, que la pista de voz de prueba termina y que la música continúa y recupera volumen. Esto verifica el mecanismo, no la calidad creativa del antiguo clip.

HTTP local: rechazo de tipo incorrecto (415), cuerpo inválido/corto (413) y origen ajeno (403). Suite local completa: 52 pruebas correctas. Sin llamadas de generación ni gasto nuevo en proveedores.
