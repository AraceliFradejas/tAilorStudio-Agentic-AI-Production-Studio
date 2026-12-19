# Decisión 002 · Lienzo y composiciones por escena

El editor incorpora un lienzo compartido con la vista de producción y una línea de tiempo navegable. Cada escena puede guardar `visual.template`, `visual.palette` y tres etiquetas en `visual.items`. Son propiedades opcionales: los proyectos existentes mantienen sus datos y reciben diseños predeterminados por posición hasta elegir uno explícitamente.

`studio/motion.js` separa la composición y el muestreo de movimiento de la interfaz. Cada instante determina entradas, salidas, apariciones de tarjetas y movimiento de anillos. Buscar un instante no depende de cuánto tiempo haya estado abierta la página. El audio sigue sincronizado al reloj de reproducción del proyecto.

La duración se modifica en el editor; el ancho de cada clip refleja esa duración. El orden se cambia con botones accesibles. Todavía no hay arrastre de clips, fotogramas clave editables, importación de imágenes ni exportación de vídeo. Las pistas de audio muestran presencia y duración, sin simular una forma de onda analizada.

## Próximos hitos

1. Importación de imágenes y clips con encuadre y almacenamiento persistente de recursos.
2. Locución generada desde el guion, con medición de duración y reajuste de escenas.
3. Adaptador de HyperFrames y render local de un MP4 con los mismos datos, audio y composición que la vista previa; comparar resultado visual y tiempos.
4. Persistencia de proyectos y tareas en backend antes de cuentas y despliegue multiusuario.

La siguiente entrega debe priorizar un vídeo exportado de extremo a extremo. La arquitectura definitiva de plataforma se decidirá a partir de ese recorrido validado.
