# 025 · Corrección de un plano en una copia

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

Desde Escenas, «Corregir en una copia» abre un borrador de sujeto, acción, estilo, encuadre y luz del plano seleccionado. «Revisar alcance» muestra diferencias antes/después y las consecuencias. Cualquier edición posterior invalida esa revisión hasta volver a comprobarla. No se llama a un LLM, un generador ni una API de pago.

Crear la copia asigna identificadores nuevos al proyecto y sus escenas, conserva tiempos, locución, audio y los recursos de las otras escenas y separa únicamente la imagen y el vídeo del plano corregido. No elimina archivos: los recursos anteriores siguen en el original y en las bibliotecas correspondientes. En el plano afectado se borran las referencias de imagen, vídeo y tareas anteriores; la descripción se recompone desde los campos estructurados y sustituye su prompt personalizado. El estilo, encuadre y luz modificados se trasladan también a los ajustes efectivos de imagen.

La copia no hereda `production` ni las aprobaciones de un recorrido anterior. Guarda `sceneRevision` con la procedencia, el plano y las diferencias, sin conceder una autorización de generación. Importar o recuperar esa copia reasigna también la referencia al plano corregido. La procedencia histórica permanece vinculada al proyecto original.

Antes de aplicar se comprueba que el proyecto sigue coincidiendo con el revisado. La interfaz compara además el registro de proyectos del navegador para detectar cambios entre ventanas durante el diálogo; no constituye una transacción entre pestañas. Si no puede guardar el registro, conserva el original y no incorpora la copia. Las pistas cargadas en la sesión se preparan en reproductores independientes antes del guardado. Un fallo en su recuperación cancela la operación y libera esos reproductores. Los audios importados siguen dependiendo de la sesión; solo los generados con referencia al servidor se recuperan al recargar.

```mermaid
flowchart TD
  A[Proyecto original] --> B[Editar dirección de un plano]
  B --> C[Revisar diferencias y alcance]
  C --> D{Proyecto sin cambios}
  D -->|No| E[Reabrir y revisar]
  D -->|Sí| F[Preparar audio y guardar copia]
  F --> G[Plano corregido pendiente de imagen]
  F --> H[Otros planos y pistas conservados]
  A --> I[Original disponible]
  G --> J[Revisar y autorizar medios por separado]
```

## Límites

Es una regla explícita de dependencias visuales, no un análisis semántico del orquestador. No reabre etapas aprobadas del piloto LangGraph ni propaga cambios entre episodios, y no incluye cambios de narración o duración. Las correcciones directas antiguas del inspector siguen disponibles y no pasan por este diálogo. No detecta consentimiento ni deepfakes. Las comprobaciones de continuidad entre planos siguen siendo humanas.

La copia conserva referencias, no empaqueta medios ni repara archivos ausentes o incompatibles. Cambiar la dirección no garantiza una imagen mejor; el nuevo resultado necesita generación autorizada y revisión. Se mantienen los límites actuales de los adaptadores. No se ha desplegado acceso público.

## Validación

La suite completa contiene 160 pruebas correctas. Las tres nuevas comprueban conservación del original, aislamiento de medios del plano afectado, audio y duración, rechazo de revisiones obsoletas o campos ajenos, dirección efectiva, eliminación de aprobaciones y recuperación de la procedencia al importar. La comprobación de sintaxis incluye ambos módulos.

En Chrome se creó una corrección de luz sobre «Donde nacen las ideas · Copia recuperada», se revisaron las diferencias, el plano pendiente de imagen, las pistas conservadas y el regreso al original. Un clip anterior no pudo reproducirse tanto en la copia como en el original: se registra como incidencia del recurso previo, sin afirmar que se haya validado su reproducción. No se alteró la película navideña ni se generaron medios nuevos.

Cierre de integración, 22/12/2026: el resumen de impacto también reconoce una imagen recuperable por `scene-UUID.png`, aunque no exista un `jobId` separado. Una prueba de regresión verifica que la copia la desvincula y conserva el original.
