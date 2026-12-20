# Ideas que cobran vida · Primera pieza completa

20 de diciembre de 2026. Autora del proyecto: Araceli Fradejas Muñoz.

## Objetivo

Comprobar un montaje completo con recursos existentes, sin nuevas generaciones facturables: imagen, clip, narración, música, revisión de tiempos y exportación.

## Pieza

Tres escenas horizontales: «Las ideas toman forma», «Explora nuevas posibilidades» y «Tu próxima historia». El guion se divide usando el texto correspondiente al audio anterior de Claudia:

1. Bienvenidos a un espacio donde las ideas toman forma.
2. Explora proyectos, descubre nuevas posibilidades y da el primer paso.
3. Tu próxima historia empieza contigo.

Se reutilizan las imágenes OpenAI `a0ebc7b3-6521-40ec-85a2-b150acabdbea` y Gemini `cbcad4cd-eafb-4f6b-b973-2720be697627`, y el clip Runway Gen-4.5 `4583b8a4-5a96-4a15-9c1d-f83649b65ad4`. Este último procede de otra imagen y conserva defectos de calidad y personajes diferentes; no demuestra continuidad visual ni sincronización labial.

Audio: voz `e9877982-d68d-4399-998a-6f4c961af3c5` y música instrumental `d831ffe1-63e4-4d27-95b5-b8706e56a2e5`. Volumen de voz 100 %, música 14 %, reducción durante locución y fundido de un segundo. Se reutiliza Claudia; no se generó una voz castellana nueva.

## Recorrido realizado

Se preparó un manifiesto local en `outputs/projects/ideas-que-cobran-vida.json` y se abrió mediante la nueva importación JSON de la app. La importación valida formato/tamaño/referencias de vídeo, crea una copia con nuevos identificadores y no genera contenido ni sobrescribe proyectos existentes. Los medios se recuperan de esta instalación.

El panel midió 11,44 s de voz. Tras confirmar correspondencia con el guion, se preparó y aplicó la propuesta de 5 + 5 + 2 s. Se recargó el estudio y se comprobó la recuperación de duraciones y ambas pistas. Se corrigió la vista previa para usar las imágenes del servidor cuando no existe una copia IndexedDB.

La aplicación grabó el WebM y completó una conversión MP4. El WebM se descargó en Chrome. Al cerrar el diálogo antes de guardar el MP4, se recuperó la entrega volviendo a enviar ese mismo WebM al endpoint local `/api/export/mp4`, sin recomponer la pieza ni generar medios nuevos. El archivo definitivo está en `outputs/exports/ideas-que-cobran-vida.mp4`.

## Verificación

- Duración: **12,033 s**; vídeo H.264, **1280 × 720, 24 fps**; audio AAC estéreo a 48 kHz.
- Tamaño: **3 052 080 bytes**.
- Decodificación completa mediante FFmpeg sin errores reportados.
- Revisión de fotogramas de inicio, plano de movimiento y cierre; los textos y recursos corresponden al montaje.
- Comprobación técnica de audio no silencioso. No equivale a escucha perceptual ni certifica que las transiciones coincidan con palabras exactas.
- Suite de 71 pruebas tras añadir dos pruebas de importación. No se hicieron llamadas de pago.

Es una demostración completa del recorrido actual, con render simplificado. Quedan pendientes el acabado profesional, la continuidad de personajes, el ajuste fino por escucha, la voz peninsular integrada y la sincronización labial. Los archivos finales, manifiestos y fotogramas permanecen fuera de Git dentro de `outputs/`.
