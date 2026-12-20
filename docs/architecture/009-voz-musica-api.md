# 009 · Voz y música por API

Fecha: 20 de diciembre de 2026. Autora y responsable: Araceli Fradejas Muñoz.

## Decisión y alcance actual

Integrar voz y música desde Vista previa usando la clave de Runway ya configurada. Proveedores iniciales de audio: ElevenLabs a través de Runway Dev. No se ha instalado una dependencia npm ni un plugin adicional en el producto.

- Voz: `eleven_v4_turbo`, voces de catálogo, guion revisable, idioma es/en y velocidad 0,9× / 1× / 1,1×. Máximo local de 2500 caracteres. No se realiza clonación de voz ni se garantiza un acento regional concreto.
- Música: `eleven_music_v2_5`, dirección textual y duración entera de 3 a 120 segundos; se solicita explícitamente instrumental.
- El resultado se escucha como candidato antes de aplicarlo. Se conservan el texto y las opciones de la generación para no confundir un borrador editado con el audio ya producido.
- Aplicar incorpora el archivo a la mezcla existente; las exportaciones WebM/MP4 consumen esa misma pista. Aplicar voz no cambia las duraciones de las escenas ni crea subtítulos o sincronización labial.
- Los candidatos guardan referencias por proyecto; los audios aplicados se recuperan del servidor local al volver. Los archivos importados manualmente siguen durando únicamente durante la sesión.
- No se ha realizado una prueba manual de la recuperación de una pista generada ya aplicada: se verificaron generación, candidato, reproducción, restauración de candidatos y contratos; la mezcla y exportación con audio importado se habían verificado en 007/008.

## Contratos y datos

`studio/audio-generation.js` valida y normaliza entradas compartidas entre cliente/servidor y calcula estimaciones. `studio/audio-ui.js` gestiona formularios, consentimiento, escucha, aplicación y recuperación. `scripts/audio-provider.mjs` mantiene los trabajos y realiza las peticiones oficiales:

- `GET /api/audio/provider`: configuración y reservas locales; no valida saldo remoto.
- `POST /api/audio/jobs`: consentimiento obligatorio, texto y opciones; reserva antes de enviar.
- `GET /api/audio/jobs/:id` y `/file`: estado y audio con soporte de rangos HTTP.

Envío externo: solo texto/opciones a Runway, que presta estos modelos de ElevenLabs. La clave permanece en el servidor. No se envían imágenes, archivos locales ni proyectos completos para estas generaciones de audio. Los textos y resultados se guardan en `outputs/audio/`, excluido de Git; conservarlos permite volver a escuchar sin pagar otra generación.

El envío externo se hace una sola vez. Se guarda el identificador remoto antes de consultar estado. Fallos y reinicios no reenvían solicitudes. La consulta tiene un máximo de 15 minutos; una interrupción de consulta no demuestra que la tarea remota se haya detenido. No hay cancelación remota implementada.

## Presupuesto

`AUDIO_TOTAL_LIMIT_USD` y `AUDIO_PROJECT_LIMIT_USD` están a cero en `.env.example`. El entorno privado se habilitó a **0,10 USD**, tras autorización explícita de la autora para una locución breve y 15 segundos de música. Se mantuvo el máximo acumulado de Runway en **1 USD**.

Según tarifas oficiales consultadas: voz, 3 créditos por 1000 caracteres, mínimo un crédito; música, 196 créditos por 600 segundos solicitados, redondeo hacia arriba. Un crédito equivale a 0,01 USD. Cada reserva añade un margen local de dos céntimos; no es una garantía de la factura final ni se libera automáticamente.

`runway-ledger.mjs` suma reservas de comparaciones de vídeo y audio, evitando duplicar las variantes de vídeo. Una cola compartida protege la lectura y escritura de reservas entre audio y vídeo en este proceso Node. Registros corruptos bloquean nuevas reservas. Sigue siendo contabilidad de un prototipo local, no un sistema distribuido ni conciliación con facturas.

## Prueba real desde la app

Proyecto: **Invitación al descubrimiento**. No se cambiaron sus escenas. Los dos audios quedaron como candidatos pendientes de revisión creativa; no se aplicaron automáticamente.

| Recurso | Trabajo local | Resultado técnico | Estimación / reserva |
| --- | --- | --- | --- |
| Voz Claudia, idioma es, velocidad 1× | `e9877982-d68d-4399-998a-6f4c961af3c5` | MP3 mono, 44,1 kHz, 11,44 s; 183 945 bytes | 0,01 / 0,03 USD |
| Música instrumental solicitada, 15 s | `d831ffe1-63e4-4d27-95b5-b8706e56a2e5` | MP3 estéreo, 44,1 kHz, 15,0465 s; 240 788 bytes | 0,05 / 0,07 USD |

Reserva total de audio: **0,10 USD**. Estimación de generación por tarifas: **0,06 USD**, sin presentar esto como cargo de factura confirmado. Reservas acumuladas de Runway: **0,95 de 1 USD**. El presupuesto de audio está agotado para nuevos envíos; escuchar, descargar y aplicar los candidatos no vuelve a generar.

Verificado con Chrome: generación desde los formularios, estado completado, controles nativos de reproducción de ambos archivos, recuperación de candidatos y sus textos tras recargar, ES/EN/ES y bloqueo de generación sin presupuesto disponible. Verificado por FFprobe y HTTP: MP3 válidos, duraciones y rangos 206. La escucha creativa de timbre, pronunciación y música queda a la autora; no se ha evaluado perceptualmente mediante entrada de audio.

Suite local: **61 pruebas correctas**, incluidas nueve nuevas para validación, consentimiento, precios, envío único, salida insegura, límite cero, contabilidad compartida y reservas concurrentes. Sin más generaciones fuera de la prueba autorizada.

## Alternativas y publicación futura

Suno dispone de MCP oficial para asistentes y usa los créditos de la cuenta vinculada. No se ha integrado ese MCP como backend de tAilorStudio ni se han utilizado pasarelas no oficiales. La importación manual de Suno continúa disponible.

La integración OpenAI de voz requiere revisar la migración vigente: la documentación anuncia el cierre de los modelos Speech API antiguos el 6 de enero de 2027. No iniciar una integración nueva sobre ese flujo.

Antes de ofrecer música a usuarios de una plataforma comercial, verificar los derechos concretos de uso y distribución y las condiciones de intermediación aplicables a Runway/ElevenLabs. Las condiciones de Eleven Music distinguen usos comerciales, bibliotecas musicales y reventa de modelos; no se da por autorizado un agregador de pago por tener acceso técnico. Esta prueba es personal y local.

Fuentes oficiales consultadas:

- https://docs.dev.runwayml.com/api.md
- https://docs.dev.runwayml.com/guides/pricing/
- https://docs.dev.runwayml.com/guides/models/
- https://suno.com/mcp
- https://developers.openai.com/api/docs/guides/text-to-speech
- https://elevenlabs.io/music-terms

## Preferencia de acento · Castellano de España

La autora pidió una voz más castellana tras escuchar la primera prueba. `languageCode: es` fija el idioma, no garantiza el acento regional. Se consultó gratuitamente la biblioteca de voces mediante Runway: Cristina (`dNjJKg63Fr5AXwIdkATa`) y Aaron Abad (`t9LRTh3y1ioN00e9wsNh`) aparecen identificados como peninsulares. Se añadieron sus muestras existentes a «Escuchar voces de España», sin regenerar ni alterar la locución anterior.

Estas muestras no se copian al repositorio ni se clonan; se reproducen por URL pública al solicitarlas. Sus identificadores de biblioteca no se han añadido al selector de síntesis: el contrato actual de la API directa de Runway usado por el estudio admite presets o voces personalizadas, mientras que la búsqueda MCP ofrece identificadores de otra biblioteca. Falta verificar/conectar una ruta oficial compatible antes de generar con Cristina u otra voz nativa. No sustituir un identificador de biblioteca por un preset ni prometer acento cambiando solo `es` por `es-ES`.

No se hicieron nuevas generaciones ni se amplió el presupuesto. Priorizar una muestra nativa de España, elegida por escucha humana, antes de autorizar otra síntesis.

Fuente sobre idioma/acento: https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-i-select-the-language-and-accent

## Comprobación posterior de aplicación y exportación

La pieza [Ideas que cobran vida](../experiments/02-video-completo.md) aplica los dos audios existentes, los recupera tras recargar y los incluye en una exportación completa WebM/MP4. Esta prueba amplía la verificación inicial de candidatos sin hacer nuevas generaciones.
