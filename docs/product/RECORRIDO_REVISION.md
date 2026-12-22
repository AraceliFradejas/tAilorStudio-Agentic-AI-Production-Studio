# Recorrido de corrección y revisión

Estado local: 22/12/2026. Este recorrido reúne las capacidades de las decisiones 025–031. No requiere generar medios para revisar lo que ya existe.

## Retomar una pieza

Abre el proyecto. El botón de continuación conduce al primer pendiente de sus datos guardados. En **Escenas** y **Vista previa**, despliega **Pendientes del proyecto** para ver el conjunto. Una misma escena puede tener varias entradas: la cifra cuenta entradas, no escenas ni un porcentaje de avance.

Cada acción abre su contexto. Si no hay pendientes registrados, escucha y mira la pieza completa igualmente. La comprobación de exportación verifica recursos; el resumen de pendientes no verifica sus archivos.

## Corregir sin perder el original

Selecciona el plano y pulsa **Corregir en una copia**. Cambia sujeto, acción, estilo, cámara o luz; revisa las diferencias antes de crearla. La copia conserva narración, duraciones, pistas de audio y los medios de los demás planos. El plano corregido queda sin imagen y vídeo aplicados. Los archivos fuente siguen en el original.

Los audios importados dependen de la sesión del navegador. Los generados y aplicados se recuperan del servidor local. Descargar el JSON conserva referencias y datos editables, no empaqueta los archivos multimedia.

```mermaid
flowchart TD
  A[Proyecto original] --> B[Revisar cambios de un plano]
  B --> C[Copia con el plano pendiente]
  C --> D[Elegir versiones de fichas]
  D --> E[Componer y revisar descripción]
  E --> F{Reutilizar o generar}
  F -->|Recurso guardado| G[Aplicar medio]
  F -->|Autorizar solicitud y presupuesto| H[Generar y revisar resultado]
  H --> G
  G --> I[Revisar plano y vecinos]
  I -->|Solicitar cambios| B
  I -->|Aceptar| J[Revisar pieza y mezcla]
  J --> K[Comprobar archivos y exportar]
  A -. permanece disponible .-> A
```

## Mantener continuidad

Abre **Fichas del proyecto**, crea o consulta personajes, escenarios y objetos, y vincula una versión a cada plano. Una versión nueva es una opción: no sustituye los vínculos anteriores automáticamente.

En **Imagen / IA**, **Componer con fichas** sustituye el prompt por la dirección del plano y las versiones vinculadas. Revisa antes de generar. Estas fichas son instrucciones textuales; no se envían imágenes de referencia ni se garantiza identidad visual.

Puedes aplicar un recurso guardado sin llamar a un proveedor. Para generar, revisa el contenido, el proveedor y la reserva; autoriza esa solicitud. Cambiarla anula la autorización y cada envío la consume, incluso si falla. Los límites de servidor siguen siendo independientes. No hay reintentos de pago implícitos en este recorrido.

## Revisar decisiones y recursos

Abre **Revisar plano**, observa el recurso y sus vecinos, marca las comprobaciones y guarda aceptación o cambios con notas. Si cambia un medio, dirección, duración, encuadre o ficha vinculada, la revisión afectada puede quedar desactualizada. Publicar una nueva versión de ficha sin cambiar el vínculo conserva la revisión anterior.

La revisión humana guardada no acredita derechos, consentimiento de identidad o calidad de la mezcla. Tampoco garantiza que un archivo siga disponible. La exportación comprueba los recursos y muestra por separado avisos y bloqueos.

## Consultar reservas

**Reservas del proyecto** separa trabajos manuales atribuidos y recorridos supervisados. Descarga sus informes por separado. Los registros antiguos sin atribución, la producción navideña y los recursos de otros proyectos no se imputan automáticamente.

Las reservas de fallos se conservan hasta verificar cargos. Los totales no son facturas conciliadas y «generado» no significa «aceptado». Una copia con recursos reutilizados puede no tener reservas nuevas; eso no significa que producir los recursos originales fuera gratuito.

## Qué queda fuera de este cierre

| Pendiente | Condición para abordarlo |
| --- | --- |
| Verificar una generación real con nueva atribución | Presupuesto específico y resultado revisado; las pruebas actuales no consumen APIs. |
| Conciliar reservas con cargos | Datos del proveedor y una política de conciliación; no deducirlos de estados locales. |
| Resolver un clip costero previo que no se reproduce | Inspeccionar y reparar su recurso fuente, conservando el original. No afecta al MP4 navideño aprobado. |
| Imágenes de referencia e identidad consistente | Contratos de proveedor y revisión de derechos; las fichas actuales son texto. |
| Usuarios, permisos persistentes y cobro | Etapa posterior de plataforma; el estudio actual sigue siendo local. |

La película navideña aprobada permanece independiente y no se regenera para estas comprobaciones. No se despliega en Vercel como parte de este cierre.
