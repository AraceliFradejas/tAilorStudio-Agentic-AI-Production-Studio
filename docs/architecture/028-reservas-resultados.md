# 028 · Reservas y resultados de un recorrido supervisado

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

«Reservas del recorrido» está disponible en Escenas. Consulta los recorridos asociados al proyecto y su recorrido de origen cuando figura en la procedencia. Producción supervisada también incluye un resumen desplegable junto a las operaciones. Ambas vistas utilizan el mismo cálculo y no envían generaciones ni cambian presupuestos.

## Qué representa cada importe

El resumen distingue operaciones preparadas sin enviar de aquellas cuya autorización ya quedó registrada. Solo estas últimas contribuyen al total reservado. Un rechazo, fallo, interrupción o envío incierto conserva su reserva, como hace el límite del orquestador. El desglose separa aceptadas, rechazadas, fallidas o interrumpidas, inciertas y en curso o pendientes de revisión.

Una comparación de vídeo cuenta como una operación con su reserva completa; no se suman otra vez las estimaciones de sus variantes. El audio pertenece al recorrido y no se atribuye al primer plano aunque su registro conserve el índice predeterminado. Las reservas visuales sí se desglosan por plano.

La «reserva media por operación aceptada» divide todas las reservas autorizadas del recorrido entre las operaciones aceptadas. Incluye reservas de intentos fallidos y resultados rechazados, así como las que siguen pendientes. Sin ninguna aceptación, la media es desconocida y se muestra un guion, no cero. No es coste por película, tarifa por clip ni coste facturado.

`confirmedChargeCents` permanece en `null`: no se han importado facturas ni conciliado cargos. `unreconciledReservationCents` expresa el total reservado todavía sin conciliación, no una confirmación de deuda. Las propuestas sin enviar se muestran aparte y no se suman a esa exposición. No se convierte crédito de otra plataforma a USD.

## Contrato y lectura

`GET /api/agentic/runs/:id/cost` verifica que existe el recorrido y devuelve `reservation-summary/1` a partir de sus operaciones locales, con fecha de consulta. No consulta proveedores ni refresca sus tareas. Incluye identificadores, tipo, estado, plano visual, reserva y límite autorizado cuando existe, además de agregados. No exporta prompts, textos de locución, claves ni respuestas de proveedor.

El cálculo rechaza estados desconocidos, importes negativos, desbordamientos, registros ajenos al recorrido y referencias incompletas. Identificadores duplicados con los mismos datos financieros se cuentan una vez; si sus datos difieren, no se presenta un total. En la interfaz aparece un error de verificación, sin sustituir el resultado por cero.

El JSON se descarga mediante una lectura del informe local. Las actualizaciones del seguimiento de medios actualizan el resumen sin reconstruir los formularios de producción. Si falla el seguimiento, se indica que los importes mostrados son los últimos registros conocidos. Cada operación conserva su límite original; no se deduce un nuevo presupuesto de límites históricos diferentes.

```mermaid
flowchart TD
  A[Operaciones registradas del recorrido] --> B[Validar y evitar doble conteo]
  B --> C[Propuestas sin enviar]
  B --> D[Reservas autorizadas]
  D --> E[Desglose por resultado y medio]
  D --> F[Visual por plano y audio compartido]
  D --> G[Media de reserva por operación aceptada]
  E --> H[Vista y descarga JSON]
  F --> H
  G --> H
  C --> H
  H --> I[Conciliación de cargos pendiente]
```

## Alcance y límites

Este resumen cubre únicamente operaciones de producción supervisada. No agrega generaciones manuales, el registro navideño, almacenamiento, render local, tiempo de revisión, impuestos o pagos de una futura plataforma. Tampoco une las reservas de proveedores con las del orquestador: sumarlas duplicaría importes del mismo envío.

Si el proyecto no tiene un recorrido vinculado, la vista informa de ausencia de datos y deshabilita la descarga; no afirma que la pieza costó cero. No se ejecutan pruebas o generaciones para poblar el resumen. No se modifica la revisión visual por planos ni se confunde su aceptación con la aceptación de una operación supervisada.

## Validación

La suite completa contiene 173 pruebas correctas. Las cinco nuevas comprueban separación entre planes y reservas, conservación de fallos y rechazos, comparación contada una vez, audio compartido, ausencia de media sin aceptaciones, datos inválidos y desbordamientos, relectura del informe, privacidad del JSON y descarga exclusivamente de lectura. El seguimiento existente comprueba también la actualización del resumen sin reconstruir formularios ni hacer envíos.

En Chrome se comprobó el acceso desde Escenas y el estado sin recorridos vinculados en los proyectos consultados. La descarga y los cálculos con estados mixtos se verificaron mediante pruebas automatizadas; no se atribuye a esa comprobación un cargo real o un recorrido nuevo. No se crearon operaciones para la demostración, no se consumieron APIs ni se alteró la película navideña.
