# Primer experimento · Voz y HyperFrames

Fecha: 19 de diciembre de 2026. Estado: preparado, sin ejecutar.

## Objetivo

Producir una pieza de presentación de tAilorStudio de aproximadamente 15 segundos. Comenzar con gráficos y voz; incorporar Arucci después de verificar el montaje básico. La duración definitiva se ajustará al audio medido.

## Herramientas candidatas

- **HyperFrames de HeyGen:** motor candidato para animación y render. La documentación oficial describe composiciones con HTML, CSS y JavaScript, y flujos con asistentes y agentes de código. No confundir la prueba de gráficos con la generación de un avatar.
- **VoiceStudio:** candidato para locución local controlada desde Claude Code o Codex por MCP/API. La identificación es provisional: la usuaria recuerda una herramienta que puede usar con Claude.
- **Remotion:** conservar la comparación S01 del borrador; reutilizar el mismo manifiesto y audio cuando se pruebe.

Hay al menos dos productos distintos con nombre parecido:

1. [VoiceStudio / VoiceStudio-Labs](https://github.com/VoiceStudio-Labs/VoiceStudio): candidato por su flujo local e integración con agentes. Revisar origen de releases, requisitos del Mac y licencia del modelo elegido antes de descargarlo. La licencia de la aplicación no cubre automáticamente los pesos de voz.
2. [Voice Studio / voicestudiohq](https://github.com/voicestudiohq/voicestudio): integraciones CLI/MCP para una aplicación de Mac que requiere acceso activo, prueba o generaciones disponibles. No intercambiar sus paquetes o instrucciones con los del primer producto.

No se ha instalado ni conectado ninguno. La compatibilidad con el equipo y las funciones de español aún no se han probado.

## Storyboard

| Tiempo provisional | Imagen | Locución |
|---|---|---|
| 0–5 s | Una idea se convierte en una tarjeta de guion | Todo empieza con una idea. |
| 5–10 s | Aparecen tres tarjetas: guion, voz y movimiento | En tAilorStudio unimos guion, voz y movimiento. |
| 10–15 s | Las tarjetas forman el nombre del estudio | Tú diriges. La inteligencia artificial ayuda a crear. |

Estética inicial: fondo oscuro, texto claro, acentos dorados y movimiento sencillo. El texto y las duraciones de referencia están en `projects/first-motion/manifest.json`; esta tabla sirve como explicación, no como una segunda entrada del pipeline.

## Secuencia de trabajo

1. Confirmar qué VoiceStudio se quiere probar y revisar requisitos, licencia, descargas y conexión con Claude/Codex.
2. Revisar la instalación oficial de HyperFrames y fijar una versión antes de incorporar dependencias.
3. Implementar una vista previa muda de las tres escenas a partir del manifiesto.
4. Generar locución con una voz de catálogo autorizada; registrar motor, voz, parámetros, tiempo y condiciones del modelo.
5. Medir audio, ajustar escenas, añadir subtítulos y renderizar en horizontal. Adaptar después a vertical.
6. Documentar resultado y decidir si incorporar el motor al proyecto.

Hasta entonces puede usarse una grabación propia importada manualmente. No requiere resolver la integración de voz para avanzar en la composición.

## Criterios de aceptación

- MP4 reproducible de aproximadamente 15 s, 1920 × 1080 y 30 fps.
- Sin texto cortado; voz inteligible; subtítulos alineados y revisión humana.
- Cambiar una frase o color sin reconstruir el proyecto a mano.
- Registrar versiones, tiempo de preparación/render, duración de audio y gasto real.
- No declarar integración terminada hasta ejecutar y revisar el resultado.

## Fuentes consultadas

- [Guía oficial de HyperFrames de HeyGen](https://help.heygen.com/en/articles/15001510-how-to-create-videos-with-hyperframes-by-heygen).
- [Guía de motion graphics del repositorio](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/motion-graphics.mdx).
- Los dos repositorios de voz enlazados arriba. No se ha ejecutado su código.

El catálogo de plugins de ChatGPT también devuelve HyperFrames by HeyGen y HyperFrames Studio; no están instalados en esta sesión. Esto no verifica instalaciones en Claude.
