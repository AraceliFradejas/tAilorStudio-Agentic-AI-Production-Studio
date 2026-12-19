> Nota de estado (19/12/2026): documentación histórica de la prueba local. SDXL y SVD se han desinstalado y ComfyUI está detenido. Los archivos generados se conservan. El flujo activo usa OpenAI, Gemini y Runway; Ollama sigue disponible para texto.

# Decisión 005 · Animación generativa de una imagen

El inspector incorpora **Animar esta imagen**, separado del movimiento de cámara sobre una foto. El flujo usa la imagen generada que está aplicada en la escena, no el último candidato pendiente de revisión.

ComfyUI recibe esa imagen por su endpoint local de upload y ejecuta un grafo fijo de Stable Video Diffusion: checkpoint de vídeo, condicionamiento por imagen, guía temporal, muestreo y decodificación por bloques. No se carga un workflow arbitrario del navegador ni se ejecutan instrucciones del LLM.

La primera configuración produce 14 fotogramas a 768×432 (o 432×768), codificados con FFmpeg en un MP4 sin sonido a 6 fps. El resultado dura unos 2,3 segundos. Aplicarlo ajusta la escena a 3 segundos; la reproducción de la composición adapta la velocidad del clip a la duración de la escena. El MP4 descargado conserva su duración original.

El usuario revisa el vídeo antes de aplicarlo y puede volver a la imagen fija. Los trabajos y recursos se conservan en `outputs/videos/`, excluido de Git. La referencia aplicada y el trabajo pendiente se guardan en la escena. No hay reintentos automáticos; un reinicio deja los trabajos pendientes como interrumpidos.

## Modelo y limitaciones

- Fuente: https://huggingface.co/stabilityai/stable-video-diffusion-img2vid.
- Archivo `svd.safetensors`, aproximadamente 9,56 GB.
- Hash publicado: `3e0994626df395a3831de024f11b2d9d241143bb6f16e2efbacced248aa18ce0`.
- Licencia: Stable Video Diffusion Community; se conserva en `.runtime/SVD-LICENSE.md` y no se presume equivalente a la del código del proyecto.

SVD condiciona el vídeo con la imagen y parámetros de intensidad; este flujo no acepta dirección de gestos mediante texto. Puede generar movimiento de personas, cámara o fondo, y también deformaciones. No garantiza identidad, anatomía ni obediencia a una acción concreta. No genera habla ni sincronización labial. La prueba local es un experimento de movimiento, pendiente de evaluación visual en cada resultado.

El primer flujo requiere una imagen generada y guardada por el backend. Animar imágenes importadas desde el navegador y usar proveedores adicionales son extensiones pendientes.

## Primera prueba real

El 19 de diciembre de 2026 se generó desde la app el trabajo `1c7176e5-07ef-49e5-97c3-9a8d05982aa0`, usando la imagen de dos personas de `746c2fec-7c73-46ac-affa-2319abb6bb98`. El hash del checkpoint coincide con el publicado; registro en `docs/setup/local-video-model-source.json`.

Se verificó con FFprobe un MP4 H.264 de 768×432, 14 fotogramas, 6 fps y 2,333 segundos. La comparación del primer y último fotograma muestra cambios en postura y rostro, además del encuadre. El acabado de los ojos y otros detalles es experimental y necesita revisión. No se presenta como fidelidad de identidad garantizada.

El clip se aplicó a la segunda escena de **Luz y materia · Demo local** y se reprodujo en el lienzo de Chrome. La imagen original permanece disponible con **Volver a la imagen fija**. Las 29 pruebas automatizadas pasan; la generación y reproducción real se comprobaron aparte.
