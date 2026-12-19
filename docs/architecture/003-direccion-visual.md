# Decisión 003 · Dirección visual e imágenes por escena

La escena mantiene una ficha `art` opcional con tratamiento, luz, óptica de referencia, plano, foco, prompt, elementos a evitar y ajustes de encuadre. Los proyectos anteriores siguen siendo válidos.

Hay dos operaciones distintas: componer una descripción directamente desde los campos y pedir a Ollama que redacte una propuesta más detallada. La respuesta del modelo se valida y requiere aplicación explícita. El LLM recibe texto, sin imágenes ni herramientas ejecutables. La dirección fotográfica guía la generación; no garantiza precisión física.

## Contrato de generación

`image-request/1`: `sceneId`, `provider` (`local` o `api`), `prompt`, `avoid`, `aspectRatio`, `direction`, `status: not-submitted`.

Es una ficha exportable y común a ambos destinos. No equivale al payload de una API específica ni a una integración terminada. La aplicación todavía no tiene un endpoint que genere píxeles.

- Ruta API: evaluar un proveedor oficial, parametrizar modelo y calidad, guardar claves en servidor y resolver estimación/aprobación de coste antes del envío. No reutilizar claves del navegador ni asumir que la suscripción de un asistente incluye acceso API.
- Ruta local: seleccionar un motor compatible con el Mac, revisar modelo/licencia y medir memoria, latencia y calidad antes de instalar. Ollama/Qwen actual aporta dirección textual; no se presume capacidad de difusión de imágenes.
- Ambos adaptadores deberán devolver un recurso con identidad, origen, configuración y estado. Un campo de negativos no garantiza que cada proveedor tenga un parámetro dedicado: el adaptador deberá traducirlo o incorporarlo al prompt según sus capacidades.

## Imágenes importadas

Se validan tipo, peso y decodificación antes de guardar el archivo en IndexedDB. El proyecto guarda una referencia; la imagen no se incrusta en localStorage ni se envía al LLM. Al cargar se recuperan los recursos para la composición Imagen cinematográfica. El encuadre usa posición horizontal/vertical y el movimiento se deriva del tiempo de la escena.

La biblioteca vive en el navegador y origen actuales. El JSON no incluye los archivos; faltan exportación de paquete completo y limpieza de recursos sin referencia. Quitar de la escena desacopla el recurso, sin destruirlo.
