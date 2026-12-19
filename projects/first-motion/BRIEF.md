# Presentación de tAilorStudio · Briefing de trabajo

**Autora:** Araceli Fradejas Muñoz.\
**Estado:** propuesta creativa para el piloto; pendiente de revisión visual.

## Intención

Presentar tAilorStudio como un estudio que transforma ideas en piezas audiovisuales bajo dirección humana. Público inicial: personas que visitan el portafolio de Araceli y quieren entender el proyecto. El vídeo presenta la visión; no debe mostrar funciones aún inexistentes como si ya estuvieran disponibles.

Pieza horizontal de aproximadamente 15 segundos, tres escenas, español, locución cálida y clara. Fondo oscuro, tipografía legible y acentos dorados. Sin avatar en esta primera prueba. Los textos y tiempos de referencia se mantienen en `manifest.json`.

## Dirección de las escenas

| Escena | Sujeto | Acción | Estilo | Cámara / encuadre | Luz / contraste |
|---|---|---|---|---|---|
| s01 | Una tarjeta con una idea | Un punto dorado se expande y revela una tarjeta de guion | Gráfico editorial, limpio y sobrio | Vista frontal fija; tarjeta centrada con márgenes amplios | Fondo carbón, tarjeta clara y acento dorado |
| s02 | Tarjetas de guion, voz y movimiento | Las tarjetas aparecen sucesivamente y se conectan | Mismo sistema gráfico; entradas suaves | Composición frontal de tres columnas | Contraste alto; resaltar solo la tarjeta activa |
| s03 | Nombre tAilorStudio | Las tarjetas se reúnen y dan paso al nombre y al cierre | Tipográfico, sencillo y reconocible | Plano frontal fijo con espacio para subtítulos | Nombre claro, detalle dorado y fondo oscuro |

En gráficos 2D, cámara y luz se traducen en encuadre y contraste. No introducir movimientos 3D ni efectos de iluminación si no ayudan al mensaje.

## Aplicación a la plataforma

Primera pantalla, **Nuevo proyecto**: nombre, objetivo, público, idioma, duración y formato. Permite guardar un borrador antes de generar recursos.

Segunda pantalla, **Escenas**: narración, texto en pantalla, duración y cinco campos de dirección visual por escena. Cada escena permite elegir entre motion graphics, imagen, clip o avatar. Para el piloto solo se implementará motion graphics.

Tercera pantalla, **Vista previa**: reproducir la composición, revisar legibilidad y volver a editar. La vista previa debe distinguirse del vídeo exportado.

Estos campos son una propuesta de producto. Aún no están implementados ni incorporados al contrato de manifiesto; se añadirán al desarrollar el editor y su validación.

## Primera entrega funcional

- Crear y guardar un briefing local.
- Editar las tres escenas y recuperar los cambios al volver a abrir el proyecto.
- Previsualizar una plantilla con los textos del manifiesto.
- Dejar voz, render de vídeo e integraciones como pasos posteriores con estado visible.

## Decisiones para la siguiente sesión de desarrollo

Implementar primero el recorrido Nuevo proyecto → Escenas → Vista previa. Usar este piloto como proyecto de ejemplo. Validar la experiencia de edición antes de ampliar proveedores o añadir agentes.
