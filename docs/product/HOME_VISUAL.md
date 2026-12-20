# Home · Dirección cinematográfica

Autora del proyecto: Araceli Fradejas Muñoz.
Actualización: 20 de diciembre de 2026.

## Intención

Presentar tAilorStudio como un espacio de dirección creativa audiovisual: medios reales, tipografía editorial, galería y un flujo interactivo. Runway y Kling fueron referencias de categoría indicadas por la autora; no se copian sus recursos ni se anuncia integración con Kling.

## Experiencia actual

- Hero con el nuevo plano costero Gen-4.5 de «Donde nacen las ideas», elegido por la autora tras revisar la pieza. Se usa el clip limpio de unos cinco segundos, sin títulos incrustados ni audio, para conservar legible la tipografía de la home.
- Vídeo en bucle y silencioso. Reproducción automática solo sin preferencia de movimiento reducido y según las políticas del navegador. Control de pausa/reproducción; se pausa al ocultar la página.
- «Ver película · 15 s» abre la pieza completa con controles nativos, voz y música, tras pulsar el usuario. La película no se carga antes de abrirla (`preload=none`, sin `src` inicial). El hero se pausa mientras se ve la película.
- Cierre por botón, Escape o fondo exterior del diálogo; pausa y libera el vídeo completo. El hero vuelve a reproducirse únicamente si estaba reproduciéndose y no hay preferencia de movimiento reducido. Al ocultar la pestaña se pausa también la película.
- Home y diálogo en castellano e inglés, preferencia compartida con el estudio. Las escenas y su locución siguen en el idioma de la pieza.
- La galería conserva las pruebas editoriales anteriores de OpenAI/Gemini y un detalle identificado de la misma imagen. La película costera usa recursos nuevos, con procedencia distinta.
- Modelos y flujo reflejan el prototipo local. Registro, pagos, multiusuario y render profesional continúan pendientes.

## Procedencia de los recursos

`studio/media/` contiene copias seleccionadas para presentación. El servidor no expone el directorio privado `outputs/`, sus metadatos ni sus prompts. No hubo nuevas generaciones facturables para cambiar el hero: se reutilizan los recursos de la pieza ya autorizada y producida.

| Archivo público | Origen local | Preparación / uso |
| --- | --- | --- |
| `coastal-hero.mp4` | Gen-4.5 `6ca06d5b-501c-48ce-8b60-c6334f823b96` | Copia del flujo de vídeo, sin audio, MP4 con faststart. Hero actual. |
| `coastal-poster.jpg` | Fotograma al segundo 1 del clip anterior | Póster JPEG del hero y del reproductor completo. |
| `donde-nacen-las-ideas.mp4` | Exportación final `outputs/exports/donde-nacen-las-ideas.mp4` | Copia de la pieza completa de 15,041 s, H.264/AAC, con voz y música. |
| `openai-editorial.jpg` | Imagen `a0ebc7b3-6521-40ec-85a2-b150acabdbea` | Conversión PNG a JPEG para la galería. |
| `gemini-editorial.jpg` | Imagen `cbcad4cd-eafb-4f6b-b973-2720be697627` | Conversión PNG a JPEG para la galería. |
| `runway-motion.mp4` | Gen-4.5 `4583b8a4-5a96-4a15-9c1d-f83649b65ad4` | Demo anterior, conservada; ya no se usa en el hero. |
| `runway-poster.jpg` | Primer fotograma del vídeo anterior | Póster anterior conservado. |

La película nueva usa la imagen Gemini `b1d60e14-217a-4041-a788-81490c6c6f1d`, su animación Gen-4.5 y el detalle OpenAI `23290bf9-a07c-4588-be64-6f24e3ce90c7`, además de los audios anteriores. Ver [experimento 03](../experiments/03-cinematica-musica.md). No se presenta la galería editorial anterior como origen de esa animación.

El servidor admite los siete medios mediante una lista explícita y rangos HTTP para MP4. Antes de un lanzamiento público, revisar derechos y condiciones de publicación de recursos y proveedores dentro de la preparación comercial.

## Historial de decisiones

1. La primera home resultó demasiado esquemática; se sustituyeron las tarjetas abstractas por una presentación cinematográfica.
2. El clip inicial procedía de una imagen con calidad insuficiente. Se probó temporalmente una imagen fija OpenAI y se restauró el vídeo anterior por petición de la autora para recordar la mejora pendiente.
3. Se produjo «Donde nacen las ideas» con presupuesto nuevo autorizado. La autora valoró mejor el resultado y propuso usarlo en el hero. Esta revisión sustituye aquella demo e incorpora la película completa bajo demanda.

El render del montaje sigue siendo simplificado y la continuidad generativa no es perfecta. Sustituir el hero no resuelve esos límites del estudio.

## Validación

La revisión inicial de la home comprobó reproducción, pausa, flujo interactivo, ES/EN/ES, rutas HTTP y exclusión de archivos privados. Tras sustituir el hero: comprobación de sintaxis y suite de 71 pruebas. La película completa ya se verificó mediante decodificación y comparación de señal musical en el experimento 03. En Chrome se verificaron reproducción del nuevo hero, apertura del diálogo con la película en reproducción, cierre con Escape, reanudación del hero cuando estaba activo y conservación de pausa cuando se había pausado manualmente. Se comprobaron portada y diálogo en inglés y castellano. No se repitió una prueba manual en dispositivos móviles físicos ni se alteraron las preferencias de movimiento del sistema.
