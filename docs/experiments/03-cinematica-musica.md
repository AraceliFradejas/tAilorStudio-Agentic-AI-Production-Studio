# Donde nacen las ideas · Nueva dirección visual y mezcla

20 de diciembre de 2026. Autora: Araceli Fradejas Muñoz.

## Petición y presupuesto

Tras la primera pieza, la autora indicó que la música apenas se percibía y pidió otra más espectacular con mejores imágenes. Autorizó **hasta 2 USD adicionales**, reutilizando voz y música.

Se elevaron únicamente los límites acumulados privados necesarios: imágenes de 1 a 2 USD y Runway de 1 a 1,80 USD. Audio permaneció sin cambios. Nuevas reservas: dos imágenes a 0,50 USD y comparación Runway a 0,85 USD; **1,85 USD en total**, sin presentar esta reserva como factura confirmada. No se repitieron solicitudes ni se generó audio adicional.

## Dirección y recursos

Un estudio creativo sobre la costa atlántica al amanecer. Arquitectura acristalada, acantilados, faro, madera y piedra, luz lateral cálida frente a niebla azul. La protagonista ficticia aparece principalmente de espaldas; el cierre usa manos y planos sobre la mesa para mantener la continuidad temática sin depender de un retrato idéntico entre proveedores.

| Recurso | Trabajo local | Resultado |
| --- | --- | --- |
| Apertura Gemini | `b1d60e14-217a-4041-a788-81490c6c6f1d` | Imagen panorámica 1K, revisada y aplicada desde la app. |
| Detalle OpenAI | `23290bf9-a07c-4588-be64-6f24e3ce90c7` | Imagen 1536 × 1024, calidad low, revisada y aplicada desde la app. |
| Comparación Runway | `1919f280-cfe8-4d0b-8bc4-f81b105be696` | Dos variantes nuevas desde la imagen Gemini. |
| Gen-4 Turbo | `3a0b30b6-205c-4583-9b9f-426163b956e3` | Completada y conservada como alternativa. |
| Gen-4.5 | `6ca06d5b-501c-48ce-8b60-c6334f823b96` | Completada e incluida en el montaje. |

Todas las generaciones se solicitaron en los formularios del estudio con sus controles de consentimiento. No se usó generación externa a la app. El clip conserva pequeñas variaciones de aspecto/composición frente a la imagen inicial; no se garantiza continuidad perfecta ni sincronización labial.

## Corrección musical

La mezcla anterior usaba música al 14 % y reducción a 0,35 durante la locución: ganancia efectiva de 0,049. Además, el original musical tiene un nivel medio inferior al de la voz. La comparación de señal con los archivos originales confirmó presencia de música, aunque muy baja; no era una pista ausente.

Nueva mezcla: voz 70 %, música 85 %, sin reducción durante locución, sin repetición y fundido de un segundo. La ganancia musical durante voz aumenta aproximadamente 24,8 dB respecto a la mezcla anterior. El montaje dura 15 s y la voz 11,44 s: el cierre deja unos 3,5 s de instrumental sin narración.

La comparación del tramo exportado de 12 a 14 s con el archivo musical original da correlación cuadrática 0,9905 y ganancia estimada 0,8447, coherente con el ajuste de 0,85. Es verificación de presencia y nivel, no evaluación perceptual de calidad artística.

## Montaje y entrega

Tres escenas de 4 + 5 + 6 segundos: apertura, plano de avance y detalle. El proyecto final «Donde nacen las ideas» se importa como copia editable mediante el manifiesto local `outputs/projects/donde-nacen-las-ideas-montaje.json`, con referencias a los medios generados. El proyecto de preparación también se conserva.

Exportación WebM, conversión y descarga MP4 completadas desde Chrome en la app. Archivo de entrega local: `outputs/exports/donde-nacen-las-ideas.mp4`.

- Duración: **15,041 s**.
- Vídeo: **H.264, 1280 × 720, 24 fps**.
- Audio: **AAC estéreo, 48 kHz**.
- Tamaño: **4 467 961 bytes**.
- Decodificación completa sin errores reportados.
- Nivel medio del archivo: −20,2 dBFS; pico: −2,2 dBFS, sin saturación observada por esta medida.
- Revisión visual en Chrome y de fotograma exportado. La autora indicó «mucho mejor» durante la preparación de la entrega.

El render continúa siendo el borrador simplificado existente. Se conservan fuera de Git las imágenes, vídeos, audio, manifiestos, diagnósticos y entregas. En la primera entrega no se sustituyó el hero ni se publicó en redes. Posteriormente, por petición de la autora, la home local pasó a utilizar el clip limpio como hero y a ofrecer la pieza completa con sonido bajo demanda; se documenta en [HOME_VISUAL.md](../product/HOME_VISUAL.md). No se publicó en redes.
