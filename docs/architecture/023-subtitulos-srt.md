# 023 · Subtítulos SRT revisables

Fecha: 21/12/2026. Autora y responsable: Araceli Fradejas Muñoz.

## Decisión

Vista previa incluye **Subtítulos**. Se captura una copia del proyecto actual y se crea una entrada por escena con locución no vacía, usando los límites acumulados del montaje. Las escenas sin voz mantienen su hueco. Se permite editar texto, inicio y fin antes de preparar y descargar el SRT. El contenido creativo no se traduce; la interfaz admite castellano e inglés.

Es un borrador editorial por escenas, sin reconocimiento de voz, detección de silencios o alineación por palabra. La usuaria debe comprobarlo escuchando el vídeo. No se asigna automáticamente a renders históricos, que pueden corresponder a otro guion. No se inserta en el MP4 ni sustituye los títulos dibujados por el render HD.

## Datos y límites

- Máximo 120 segundos y 50 entradas; texto de hasta 6000 caracteres por entrada. No se divide automáticamente una locución larga.
- Inicio y fin editables en segundos, serializados en milisegundos. Los intervalos deben ser positivos, ordenados, sin solaparse y dentro de la duración del montaje. Se admiten huecos.
- SRT UTF-8 con BOM, numeración consecutiva, CRLF y formato HH:MM:SS,mmm. Se normalizan controles y se escapan etiquetas del texto.
- Cada edición invalida la descarga preparada para evitar entregar una versión anterior. Los enlaces Blob se liberan al editar o cerrar.
- No se modifica el proyecto, su audio o sus medios. Los ajustes se guardan explícitamente en este navegador y se pueden conservar fuera de él descargando el SRT. La importación SRT se revisa antes de aplicarse; no hay llamadas a proveedores.

## Verificación

Tres pruebas comprueban conservación del proyecto y huecos, precisión temporal y serialización de texto, y rechazo de intervalos inválidos y texto vacío. Total: 142 pruebas superadas y comprobación sintáctica completa. En Chrome se preparó y descargó el SRT de Donde nacen las ideas: tres entradas, 274 bytes. No se consumieron APIs. La revisión perceptual de los tiempos frente a la locución sigue siendo responsabilidad de la usuaria.

## Revisión sobre vídeo

El editor consulta los cinco renders recientes del proyecto y selecciona uno completado cuya huella de versión y duración coincidan con el proyecto capturado. Si no existe, mantiene la edición y descarga SRT y pide exportar la versión actual. No asocia automáticamente un vídeo de otra versión. La huella comprueba el JSON del proyecto, no sustituye la validación del audio importado o su correspondencia con el texto.

El reproductor usa una pista local TextTrack/VTTCue, sin llamadas a proveedores ni inserción en el MP4. Previsualizar ajustes reemplaza las entradas mostradas; Escuchar desde aquí valida todas las entradas, actualiza la pista y reproduce desde ese inicio. Editar retira los subtítulos anteriores y anula la descarga preparada. Al cerrar se detienen reproducción y consulta. El vídeo nunca arranca automáticamente. Si ya contiene texto dibujado se advierte que puede verse duplicado.

Se aislaron los campos del diálogo frente al listener general del editor para impedir escrituras accidentales de metadatos. Una prueba adicional rechaza renders antiguos, activos, con referencias inválidas o duración diferente: total 143 pruebas. Chrome mostró subtítulos durante la reproducción de un MP4 existente. No hay reconocimiento de voz ni garantía de sincronización automática.

La comprobación final en Chrome también usó un render limpio de la copia recuperada de Donde nacen las ideas, creado localmente con sus medios existentes. Se editó una entrada, se reprodujo con subtítulo visible y se cerró y reabrió el diálogo: la huella siguió coincidiendo, comprobando que la revisión corregida no cambia el proyecto. El archivo no tiene texto incrustado y permite revisar la pista sin duplicación.

## Borradores persistentes en navegador

Guardar ajustes valida y conserva las entradas en `tailorstudio.subtitle-drafts.v1`, separadas del proyecto y del render. Al reabrir se recuperan si coinciden idioma, IDs y orden de escenas, narraciones, duraciones y referencia de voz generada. Cambiar solo el título del proyecto no invalida el borrador. Una voz importada no tiene identificación persistente en este contrato: hay que revisar su correspondencia al sustituirla.

Si la base ha cambiado, se muestra un borrador nuevo por escenas y un aviso; no se aplican los tiempos antiguos automáticamente. Guardar sustituye entonces los ajustes anteriores. El borrador anterior permanece almacenado hasta ese guardado explícito. No hay historial de borradores ni copia en el JSON del proyecto o su historial de servidor; importar o recuperar un proyecto con otro ID no recupera estos ajustes.

Se muestra guardado, recuperado o cambios sin guardar. Antes de escribir se compara el registro leído con el actual para detectar ediciones guardadas por otra ventana. Es una comprobación local previa a la escritura, sin transacción entre pestañas; no ofrece exclusión concurrente distribuida. Los datos dañados no se sobrescriben. La falta de cuota o permiso mantiene edición y descarga SRT disponibles. Límite: 50 proyectos y 2 MiB en total, sin borrado automático de otros borradores.

Dos pruebas nuevas comprueban recuperación y conservación del proyecto, invalidación por guion y voz generada, conflicto con otra ventana, datos dañados y falta de cuota. Total: 145 pruebas. Chrome: guardado de fin de primera entrada a 3,95 s y recuperación al reabrir, con render todavía correspondiente a la misma versión. Tras verificar se restauraron y guardaron los 4 s originales. No se generaron medios ni renders nuevos.

## Importación SRT reversible

El desplegable Importar subtítulos SRT recibe un archivo de texto UTF-8 de hasta 1 MiB y 50 entradas. La lectura y validación se realizan en el navegador; el archivo no se envía al servidor ni a proveedores. Elegir un archivo válido prepara un candidato y muestra su número de entradas; Aplicar SRT al editor reemplaza las entradas en memoria y permite revisarlas antes de guardar. Deshacer importación restaura las entradas anteriores durante esa sesión. Ninguna de esas acciones cambia el borrador persistente hasta Guardar ajustes.

El número de entradas puede diferir del de escenas y se conserva al guardar y recuperar. Los tiempos deben estar ordenados, sin solaparse y dentro de la duración del montaje. Se aceptan BOM, LF/CRLF, numeración positiva y milisegundos con coma o punto. Los bloques deben incluir número, intervalo y texto. No se admiten WebVTT, posiciones o estilos específicos de otros formatos. El texto multilínea se normaliza a una línea; las etiquetas se tratan como texto literal y se escapan al visualizar o exportar.

Un error conserva el editor sin cambios. Al aplicar se pausa el vídeo, se retiran los subtítulos anteriores y se invalida la descarga preparada; la revisión vuelve a actualizarse explícitamente. Las lecturas que terminan tras cerrar o seleccionar otro archivo no se aplican.

Dos pruebas nuevas comprueban ida y vuelta SRT con Unicode y entidades, persistencia de distinto número de entradas, y rechazo de bloques, tiempos o tamaños no válidos. Total: 147 pruebas. Chrome: importación de dos entradas sobre un borrador de tres, aplicación y deshacer con recuperación de textos y tiempos originales. No se guardó el archivo de prueba ni se consumieron APIs.
