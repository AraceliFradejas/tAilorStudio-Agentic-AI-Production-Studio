# Proveedores y presupuesto

Guardar claves exclusivamente en `.env`, que está ignorado por Git y tiene permisos 0600. `.env.example` contiene solo campos vacíos.

- OpenAI: `OPENAI_API_KEY`, `IMAGE_API_MODEL=gpt-image-2.5-flare`. Generación de una imagen por solicitud, calidad baja y PNG.
- Gemini: `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL=gemini-nano-banana-3`. Una imagen 1K, sin grounding, pensamiento mínimo. Admite PNG y JPEG; el JPEG original se conserva y se normaliza a PNG con FFmpeg para la biblioteca. No enviar maxOutputTokens: el proveedor lo rechaza para este modelo.
- Claude: `ANTHROPIC_API_KEY`. Verificación de acceso preparada; integración en el flujo de briefing todavía pendiente. No genera fotografías.
- Runway: claves y límites descritos en RUNWAY_COMPARISON.md.

`GET /api/connections` consulta los catálogos mediante GET. No genera contenido, no devuelve claves y no demuestra saldo o acceso efectivo a generación. `GET /api/image/providers` muestra configuración, no validación remota.

`IMAGE_TOTAL_LIMIT_USD=1.00` controla las reservas acumuladas de imágenes de pago, separadas del vídeo. Cada intento reserva 0,50 USD antes de la llamada, persistidos en `outputs/images/*.json`. No es el precio exacto ni un límite de cuenta del proveedor: las tarifas son variables según tokens y ajustes; no cubre impuestos ni llamadas hechas fuera de la app. Se limita la salida y el prompt y se hace una imagen por intento, sin reintentos. Un valor ausente o inválido bloquea imágenes de pago; `0` también bloquea. Concurrencia de una imagen a la vez en este proceso local. Mantener los registros para conservar el control; los errores no liberan reserva automáticamente. Consultar cargos antes de liberar reservas. Requiere reinicio al cambiar `.env`.

Referencias consultadas el 19/12/2026:
- https://developers.openai.com/api/docs/models/gpt-image-2.5-flare
- https://aistudio.google.com/docs/models/gemini-nano-banana-3
- https://platform.claude.com/docs/en/build-with-claude/vision

## Audio mediante Runway

La clave `RUNWAY_API_KEY` también se utiliza para Eleven v4 Turbo y Eleven Music v2.5. No hace falta una clave adicional de ElevenLabs para esta ruta. Añadir `AUDIO_TOTAL_LIMIT_USD=0.00` y `AUDIO_PROJECT_LIMIT_USD=0.00` hasta autorizar un presupuesto. El total y el máximo por proyecto de Runway incluyen ahora las reservas de audio y vídeo; no se elevan automáticamente al activar audio. Cada intento reserva estimación más 0,02 USD. Ver [prueba real y estado del presupuesto](../architecture/009-voz-musica-api.md).
