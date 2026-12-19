> Nota de estado (19/12/2026): documentación histórica de la prueba local. SDXL y SVD se han desinstalado y ComfyUI está detenido. Los archivos generados se conservan. El flujo activo usa OpenAI, Gemini y Runway; Ollama sigue disponible para texto.

# Imágenes locales en tAilorStudio

## Arranque

Abre dos terminales en el proyecto:

```bash
npm run images
```

```bash
npm run dev
```

En la app: **Escenas → Imagen / IA → Comprobar conexiones → Local · ComfyUI**. Selecciona el checkpoint, revisa el prompt y pulsa **Generar imagen**. Al terminar, revisa el candidato y pulsa **Usar en esta escena**.

## Instalación de este equipo

- ComfyUI: repositorio oficial `https://github.com/Comfy-Org/ComfyUI`, commit `3345662d7ab15b79fad722a618152b8d3d4dc7a7`.
- Código y modelos: `.runtime/ComfyUI/`, excluido de Git.
- Entorno Python independiente: `.runtime/venv/`, Python 3.12.
- Dependencias instaladas desde PyPI; no se modifica el Python del sistema.
- Modelo: **SDXL Base 1.0**, `stabilityai/stable-diffusion-xl-base-1.0`, archivo `sd_xl_base_1.0.safetensors` (6,94 GB).
- Fuente del modelo: https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/sd_xl_base_1.0.safetensors.
- SHA-256 publicado: `31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b`.
- Licencia del código ComfyUI: GPL-3.0; licencia del modelo: CreativeML Open RAIL++-M. Son componentes independientes del código de tAilorStudio y conservan sus condiciones.

El lanzador escucha solo en `127.0.0.1:8188`, desactiva nodos personalizados y servicios de generación externos de ComfyUI, y usa los pesos locales. La comprobación de hash verifica que el archivo coincide con el publicado; no representa una garantía absoluta sobre el software o el contenido del modelo.

## Verificación realizada

El 19 de diciembre de 2026 se ejecutó el recorrido desde Chrome en tAilorStudio: crear el proyecto **Luz y materia · Demo local**, escribir el prompt, detectar ComfyUI, generar un candidato, revisarlo, aplicarlo a la escena y reproducirlo con movimiento suave.

- ComfyUI 0.49.0 y PyTorch 2.16.0 detectan el dispositivo MPS del Mac.
- El SHA-256 del checkpoint coincide con el publicado. Registro: [local-model-source.json](local-model-source.json).
- Versiones instaladas: [comfyui-requirements.lock.txt](comfyui-requirements.lock.txt).
- Trabajo local: `9546f10f-3ec2-437b-8e16-3f54a3544977`, con prompt, semilla, checkpoint y tiempos guardados en `outputs/images/`.
- El resultado representa un cuaderno y materiales de escritorio con luz cálida; el encuadre se desvía hacia una vista cenital respecto al plano solicitado. La integración funciona, pero la fidelidad creativa requiere iteración y revisión.

No se ha utilizado una API de generación de pago ni cambiado la instalación de Ollama. ComfyUI y la app deben mantenerse ejecutándose durante la producción.

## Uso y límites

La primera generación carga los pesos y puede tardar más que las siguientes. El flujo actual utiliza 24 pasos y una resolución de 1024×576 o 576×1024. SDXL Base no garantiza obedecer todos los detalles de un prompt, representar texto correctamente ni mantener identidades entre escenas.

Los prompts en inglés suelen ser una opción práctica para este modelo. La luz, óptica y foco son referencias de dirección visual que hay que revisar en el resultado. No hay que abrir ComfyUI para producir desde tAilorStudio: basta con mantener el servicio iniciado.

Cerrar el proceso de ComfyUI detiene el motor. La app conserva los archivos de los trabajos completados en `outputs/images/`. Ninguno de estos directorios se sube a Git por defecto. No hay servicio de inicio automático del sistema.

También está instalado `svd.safetensors` para el experimento de imagen a vídeo. Su procedencia y hash verificado figuran en [local-video-model-source.json](local-video-model-source.json). En la app se activa con **Animar esta imagen**; no se selecciona como checkpoint de generación de imágenes fijas.
