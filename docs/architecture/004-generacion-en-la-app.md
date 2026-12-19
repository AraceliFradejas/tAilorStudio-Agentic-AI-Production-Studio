# Decisión 004 · Generación de imágenes desde el estudio

Se incorpora una ruta de producción real dentro de la app: dirección visual → envío al generador → trabajo persistente → candidato para revisión → recurso de la escena. La generación externa con herramientas del asistente no sustituye este flujo.

El backend expone detección de proveedores, envío de trabajos, consulta de estado y descarga de PNG. Solo hay una generación activa por proceso. Se registra el trabajo antes de llamar al proveedor. Los fallos no causan reintentos y un reinicio marca como interrumpidos los trabajos sin finalizar.

OpenAI usa el endpoint oficial de imágenes, clave por entorno, modelo configurable y autorización de una solicitud facturable desde la interfaz. La tarifa y el acceso deben comprobarse en la cuenta. La autorización no constituye un límite de gasto ni una estimación; faltan el presupuesto automático y la conciliación.

ComfyUI usa localhost y un grafo fijo de nodos estándar para checkpoints de SD / SDXL; no acepta un workflow arbitrario procedente del navegador o del LLM. Descubre los checkpoints antes de enviar el trabajo. Conserva el `prompt_id` para trazabilidad. No cancela globalmente la cola del usuario.

## Corrección sobre Ollama

El anuncio de enero de 2026 describía generación experimental con Z-Image y FLUX. El release v0.32.6 anunció su retirada temporal. El código actual rechaza modelos de capacidad `image` al generar; la versión instalada es 0.40.19. Por tanto no se descarga Z-Image ni se presenta Ollama como motor de imágenes disponible.

- https://github.com/ollama/ollama/releases/tag/v0.32.6
- https://github.com/ollama/ollama/blob/main/server/routes.go
- https://ollama.com/blog/image-generation

## Interfaz

El editor coloca el lienzo y el inspector en paralelo. Las pestañas Guion, Diseño e Imagen / IA separan las decisiones de una escena. En pantallas estrechas pasan a una columna. La imagen generada no sustituye automáticamente la seleccionada: primero se muestra un candidato.

La integración se prueba con respuestas simuladas de proveedores. Una prueba real requiere una API configurada y aprobación de consumo o un motor local compatible en ejecución; esos requisitos no deben confundirse con una generación validada.
