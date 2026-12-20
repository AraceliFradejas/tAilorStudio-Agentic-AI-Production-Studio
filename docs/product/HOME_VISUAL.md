# Home · Dirección cinematográfica

Autora del proyecto: Araceli Fradejas Muñoz.
Actualización: 20 de diciembre de 2026.

## Intención

Presentar tAilorStudio como un espacio de dirección creativa audiovisual. El primer diseño resultaba demasiado esquemático: se sustituye el concepto geométrico por medios reales a toda pantalla, tipografía editorial, una galería y un flujo interactivo. Runway y Kling son referencias de categoría indicadas por la autora; no se copian sus recursos ni se anuncia integración con Kling.

## Experiencia implementada

- Hero con el clip original de Runway Gen-4.5, restaurado por petición de la autora como recordatorio de la mejora de calidad pendiente. Se indica «DEMO · CALIDAD PENDIENTE».
- Vídeo silencioso y en bucle, automático solo sin preferencia de movimiento reducido y sujeto a las políticas del navegador. La reproducción manual sigue disponible. Se pausa al ocultar la página.
- Galería de dos imágenes de las pruebas de desarrollo y una vista de detalle de la imagen de OpenAI, identificada como la misma imagen.
- Integraciones actuales: OpenAI imagen, Google Gemini imagen, Runway Gen-4 Turbo / Gen-4.5 y modelos de lenguaje locales mediante Ollama. Los modelos de imagen concretos dependen de la configuración del estudio.
- Cuatro etapas interactivas: briefing, dirección, imagen y movimiento/audio. Se mantiene una etapa seleccionada y se actualizan imagen y explicación.
- Castellano e inglés, preferencia compartida con el estudio. Los saltos de línea originales se conservan al volver a castellano.
- Voz y música admiten importación y generación mediante Runway/ElevenLabs. Existe exportación de borrador WebM y conversión local MP4; el render profesional, el registro y los pagos siguen pendientes.

## Procedencia de los recursos

Los recursos de `studio/media/` son copias seleccionadas para esta presentación local. No se sirve el directorio privado `outputs/`, sus metadatos ni sus prompts. No hubo nuevas generaciones facturables para este diseño.

| Archivo de presentación | Recurso original local | Preparación |
| --- | --- | --- |
| `openai-editorial.jpg` | Imagen `a0ebc7b3-6521-40ec-85a2-b150acabdbea` | Conversión PNG a JPEG para la web. |
| `gemini-editorial.jpg` | Imagen `cbcad4cd-eafb-4f6b-b973-2720be697627` | Conversión PNG a JPEG para la web. |
| `runway-motion.mp4` | Vídeo Gen-4.5 `4583b8a4-5a96-4a15-9c1d-f83649b65ad4` | Copia del flujo de vídeo, sin audio, MP4 con faststart. |
| `runway-poster.jpg` | Primer fotograma del vídeo anterior | Póster JPEG. |

El vídeo de Runway pertenece a una prueba anterior con otra imagen de origen. No se presenta como animación de las imágenes de OpenAI o Gemini expuestas a su lado. Las muestras no son un montaje final exportado por el estudio.

El servidor admite únicamente estos cuatro archivos de medios mediante una lista explícita y sirve rangos HTTP para el MP4. Antes de un lanzamiento público, revisar derechos y condiciones de publicación de los recursos y proveedores dentro de la preparación comercial.

## Validación

Comprobación manual en Chrome de hero en reproducción, pausa, navegación al flujo, cambio de etapa y cambio ES/EN/ES. Comprobación HTTP de home, estudio, JS y tres JPEG, respuesta parcial 206 de 128 bytes para vídeo, y 404 para `.env` y metadatos de `outputs/`. Sintaxis correcta y 42 pruebas existentes aprobadas. CSS adaptable incluido; no se ha completado una prueba manual en dispositivos móviles físicos.

## Corrección de calidad del hero

Tras la revisión de la autora, se retira de la home el vídeo antiguo y su fotograma: la calidad de origen no es suficiente para mostrarlos a gran tamaño. La galería y el flujo dejan de utilizarlos. Las copias y los originales se conservan para el historial de pruebas.

La imagen de OpenAI sustituye temporalmente al vídeo en el hero. El movimiento de encuadre es una animación de presentación, no una nueva generación de vídeo ni una solución a la animación de personas. Para recuperar un hero con personas en movimiento hará falta aprobar una imagen de origen de alta calidad y generar/revisar un clip nuevo con presupuesto autorizado. No se realizaron nuevas llamadas facturables. Verificados en Chrome el encuadre, la identificación de imagen fija y el control de pausa; sintaxis JS correcta.

### Decisión posterior de la autora

Se restaura el clip anterior en el hero, sin dar por resuelto el defecto de calidad, para mantener visible la tarea pendiente. La galería conserva las imágenes de mayor calidad. Prioridad futura: aprobar imagen y movimiento nuevos antes de sustituirlo. No generar ni facturar de nuevo hasta autorizar el presupuesto.
