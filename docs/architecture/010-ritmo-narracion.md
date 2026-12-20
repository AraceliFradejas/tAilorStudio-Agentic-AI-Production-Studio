# 010 · Ritmo de escenas a partir de una locución

Fecha: 20 de diciembre de 2026. Autora: Araceli Fradejas Muñoz.

## Alcance

Vista previa → Voz y música incorpora «Del audio al ritmo de las escenas». Usa la duración medida por el navegador de una locución importada o generada **ya aplicada**. No genera audio, no llama a proveedores y no requiere ampliar presupuestos.

El usuario confirma que el archivo contiene la narración de todas las escenas en el mismo orden. Las escenas deben tener texto. Se muestran duración actual y propuesta, e intervalos acumulados. Aplicar modifica únicamente duraciones; deshacer restaura las anteriores mientras no haya cambios posteriores en el orden, texto o duración de las escenas.

## Método y límites

`narration-timing.js` cuenta grupos de letras/números Unicode y reparte segundos enteros proporcionalmente, con mínimo 1 y máximo 60 por escena. El total es la duración del archivo redondeada hacia arriba, hasta 120 s. Se rechazan repartos inviables. La parte de segundo restante puede dejar una cola final sin voz.

Es una estimación editorial, no reconocimiento de voz, detección de silencios, alineamiento forzado ni sincronización labial. La correspondencia del archivo con el guion requiere revisión humana. Números, pausas, abreviaturas y ritmos distintos pueden producir límites aproximados incorrectos: hay que escuchar las transiciones y ajustar manualmente.

Se invalidan propuestas al cambiar texto, orden, duración o pista (aunque la nueva tenga igual duración). Las duraciones se recalculan al aplicar. Las propuestas y el historial de deshacer viven en memoria; las duraciones aplicadas se guardan en el proyecto con el mecanismo existente. Se reinicia la posición de reproducción al aplicar/deshacer. Los recursos y textos no se cambian. Los clips conservan el comportamiento temporal existente del reproductor/exportador.

## Validación

- Ocho pruebas nuevas: reparto y límites, entradas inválidas, guion vacío, cambios posteriores, filas manipuladas, recursos intactos, confirmación y aplicación/deshacer, sustitución de pista y protección frente a sobrescritura.
- Suite completa: 69 pruebas. Sin peticiones facturables.
- Chrome: panel visible sin pista; aplicación temporal del candidato existente de 11,44 s; comparación con montaje de 15 s; rechazo al proponer sin confirmar correspondencia. Se retiró después la pista para conservar el estado creativo anterior. No se alteraron las escenas ni se confirmó una correspondencia inexistente entre aquel audio y sus textos abreviados.
- La propuesta completa/aplicación/deshacer se verifica mediante pruebas de integración de la clase de interfaz con sus hooks, no mediante una revisión audiovisual completa en Chrome. Esa revisión sigue pendiente con un guion y audio correspondientes.

## Siguiente paso

Consolidar una pieza con guion y audio correspondientes; escuchar y ajustar sus límites. Después evaluar alineamiento real y subtítulos, con un contrato y presupuesto separados si el proveedor los requiere.

## Prueba posterior con guion correspondiente

Se preparó «Ideas que cobran vida» con el texto exacto dividido en tres escenas. En Chrome se confirmó la correspondencia, se preparó y aplicó el reparto 5 + 5 + 2 s, y se verificó la persistencia tras recargar. El recorrido terminó en un archivo audiovisual completo; ver [experimento 02](../experiments/02-video-completo.md). No se realizó alineamiento de palabras ni una revisión perceptual de transiciones.
