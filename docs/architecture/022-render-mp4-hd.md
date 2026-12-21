# 022 · Render local MP4 HD

Fecha: 21/12/2026. Autora y responsable: Araceli Fradejas Muñoz.

## Decisión y recorrido

En Vista previa, **Exportar vídeo** abre el render HD cuando todas las escenas usan Imagen cinematográfica y hay hasta doce escenas. Las otras composiciones conservan el borrador WebM. Antes de enviar se comprueban recursos, pistas y duración; la usuaria inicia explícitamente. No hay generación ni llamadas a proveedores.

```mermaid
flowchart LR
    P[Proyecto y medios aplicados] --> C[Comprobación de exportación]
    C --> H{Revisión humana}
    H --> S[Instantánea del montaje]
    S --> T[Títulos PNG opcionales en navegador]
    S --> M[Imágenes, clips y pistas existentes]
    T --> J[Trabajo local persistente]
    M --> J
    J --> F[FFmpeg: composición y mezcla]
    F --> V[FFprobe: verificar archivo]
    V --> D[Descargar MP4 1080p]
    J --> E[Progreso real, cancelación y consulta]
```

El navegador envía las imágenes importadas desde IndexedDB y las pistas cargadas en el mezclador. Los recursos generados conservan referencias a trabajos existentes; el servidor resuelve sus archivos. Se dibujan títulos y texto de locución en PNG transparentes porque el FFmpeg instalado no incluye drawtext. La salida permite desactivar todo el texto. El contenido creativo no se traduce.

## Contrato audiovisual

- 1920 × 1080 horizontal o 1080 × 1920 vertical, 24 fps, H.264 CRF 18, AAC 192 kb/s a 48 kHz cuando hay pistas audibles.
- Máximo doce escenas y 120 segundos; asignación acumulada de fotogramas, con error total de redondeo de hasta medio fotograma.
- Encuadre que cubre el lienzo y respeta el punto de interés. Acercamiento y desplazamiento lateral en imágenes. Los clips se ajustan a la duración de escena, sin conservar su audio original.
- Ganancias del mezclador, repetición musical opcional, reducción de música mientras dura la voz y fundidos musicales. Sin regenerar audio.
- Títulos y texto estáticos por escena con entrada/salida; no son subtítulos alineados por palabra. No hay lip sync ni transiciones entre escenas. No reproduce cada detalle de las plantillas CSS.
- Una salida de 1080p puede ampliar fuentes menores: no recupera detalle inexistente ni acredita calidad artística. El borrador WebM sigue disponible.

## Trabajos y límites locales

`POST /api/native-render/jobs` recibe multipart con manifiesto y archivos permitidos. GET permite consultar trabajos por proyecto y estado individual; POST cancel solicita parar el proceso; GET/HEAD file descarga con rangos. Se captura una versión del proyecto para avisar si un render anterior pertenece a otro montaje.

Un solo render o preparación simultáneos. Progreso derivado de `out_time_us` de FFmpeg. Tras aceptar el trabajo puede cerrarse el diálogo; al volver se consulta el trabajo activo y se ofrecen descargas anteriores. El servidor debe seguir encendido. Tras reinicio los trabajos activos quedan interrumpidos y no se repiten automáticamente.

Metadatos y MP4 privados en `outputs/renders`, fuera de Git. Temporales aislados por UUID y eliminados al acabar o cancelar. Límites: carga 100 MiB, fuentes materializadas 200 MiB, salida inferior a 150 MiB, reserva de almacenamiento 512 MiB y 200 trabajos. No se borran entregas automáticamente. El prototipo no incluye interfaz para gestionar esa cuota.

Manifiesto y campos cerrados; archivos con nombres fijos, sin rutas ni URLs del cliente. FFprobe comprueba tipos y dimensiones; demultiplexores y protocolos permitidos limitan el acceso a formatos de medios. FFmpeg se ejecuta sin shell, con tiempo máximo de diez minutos. La entrega exige codec, dimensiones, fotogramas, duración y presencia de audio esperados. La cancelación impide entregar incluso un resultado que termine tarde.

Sigue siendo una función privada de un servidor local, sin autenticación, aislamiento multiusuario, cola distribuida o almacenamiento remoto. No convierte el servidor en un servicio listo para Vercel.

## Verificación

Cuatro pruebas nuevas: contrato temporal y formatos; cancelación y exclusión concurrente; recuperación tras reinicio; integración FFmpeg real con imagen, clip, títulos y dos pistas. Total: 139 pruebas superadas y comprobación sintáctica completa.

En Chrome se exportó y descargó **Donde nacen las ideas** reutilizando sus recursos: tres escenas, 15,000 segundos, 360 fotogramas, H.264 1920 × 1080 y AAC, 9.404.849 bytes. Se revisó un fotograma del clip central con títulos. No hubo generaciones facturables. Esto valida ese montaje, no todos los formatos o equipos.

## Revisión dentro del estudio

El diálogo incluye un reproductor del archivo terminado, con controles nativos, desplazamiento temporal y pantalla completa. No se inicia automáticamente. Al reabrir muestra el último MP4 disponible y los anteriores ofrecen Ver render y descarga; se indican fecha, resolución, duración, títulos y si pertenece a una versión anterior. Cambiar de archivo pausa el anterior y cerrar libera el reproductor. Un error de reproducción conserva la descarga.

La ruta GET/HEAD preview sirve el mismo MP4 con disposición inline y rangos; file mantiene la descarga como adjunto. No requiere nuevo render ni modifica el proyecto. Comprobado en Chrome: carga del montaje previo, reproducción y búsqueda hasta el plano final, sin consumo de APIs. Las 139 pruebas existentes y la comprobación sintáctica siguen pasando.
