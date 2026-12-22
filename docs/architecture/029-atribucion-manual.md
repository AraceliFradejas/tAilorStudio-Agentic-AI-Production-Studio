# 029 · Atribución local de nuevos trabajos manuales

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

El panel de Escenas pasa a llamarse «Reservas del proyecto» y separa «Trabajos manuales» de «Recorridos supervisados». No agrega ambos registros ni convierte reservas en cargos confirmados. La producción navideña conserva su registro independiente.

## Metadatos de los nuevos trabajos

Los envíos manuales desde el editor incorporan `attribution` con el contrato `manual-attribution/1`. Imágenes y vídeo registran proyecto y plano; voz y música registran proyecto y se consideran audio compartido. Los adaptadores validan UUID, versión, campos permitidos y correspondencia con el identificador de proyecto existente cuando lo hay. Los metadatos son opcionales para conservar compatibilidad con solicitudes antiguas.

La atribución describe origen; no verifica propiedad, identidad, permisos ni consentimiento. Tampoco sustituye la autorización de coste o los límites del proveedor. Los generadores reciben sus payloads habituales, sin estos identificadores locales. Los trabajos supervisados y navideños no reciben automáticamente la atribución manual. La animación local, que sigue desactivada en el flujo activo, registra una reserva de cero y un proveedor local explícito si llegara a utilizarse; esa cifra excluye recursos de hardware y procesamiento.

## Consulta de reservas manuales

`GET /api/manual-cost/:projectId` lee los JSON locales de imágenes, vídeos y audio. Devuelve `manual-reservations/1` solo con atribuciones manuales explícitas del proyecto consultado. No escribe registros, consulta proveedores o reasigna históricos. Una comparación de vídeo se cuenta por su registro padre; las variantes sin esa atribución no se suman otra vez.

Cada registro exportado incluye identificador, tipo, proveedor, estado, plano cuando existe, reserva y fecha de creación. Los textos, prompts, claves y respuestas del proveedor quedan fuera del informe. Los fallos e interrupciones mantienen su reserva. «Generado» significa que terminó el trabajo, no que se aceptara editorialmente: no se calcula un coste por pieza aceptada. Los cargos confirmados y el número de resultados aceptados permanecen desconocidos.

La consulta limita cada carpeta a cinco mil archivos UUID y cada registro a 256 KB. Rechaza JSON ilegible, atribuciones incompatibles, importes negativos, desbordamientos, proveedores desconocidos para su carpeta o identificadores duplicados. Un registro ilegible puede impedir el resumen aunque todavía no se conozca a qué proyecto pertenece; no se oculta esa incertidumbre con un total parcial. Los archivos que no tienen atribución permanecen fuera del cálculo.

## Interfaz

La pestaña manual muestra los registros y reservas conocidos, con audio compartido o el plano correspondiente. Si el plano ya no está en la versión actual, conserva el gasto y lo identifica como anterior. El estado vacío explica que ausencia de atribución no equivale a coste cero y permite descargar ese registro vacío documentado.

La pestaña supervisada conserva su cálculo anterior y permite seleccionar el recorrido. Ambas descargan informes independientes. Cambiar de pestaña o recorrido invalida la descarga anterior durante la consulta; las respuestas tardías no reemplazan la selección más reciente. Cerrar el diálogo cancela sus lecturas pendientes. Los controles están disponibles en castellano e inglés.

```mermaid
flowchart TD
  A[Autorizar trabajo manual en el editor] --> B[Validar atribución local]
  B --> C[Registrar trabajo y reserva existentes]
  C --> D[Enviar payload del proveedor sin atribución]
  C --> E[Consultar registros del proyecto]
  E --> F[Reservas manuales conocidas]
  G[Históricos sin atribución] --> H[Conservar sin reasignar]
  F --> I[Vista y descarga JSON]
  I --> J[Conciliación y aceptación financiera pendientes]
```

## Validación y límites

La suite completa contiene 178 pruebas correctas. Las cinco nuevas comprueban validación y compatibilidad de atribución, consentimiento independiente, exclusión de identificadores en payloads de proveedor, suma sin duplicar variantes, audio compartido, conservación de fallos, ausencia de reasignación de históricos, privacidad del informe y bloqueo de datos ilegibles o reservas negativas.

En Chrome se verificaron las dos pestañas y la descarga de un informe vacío del proyecto costero de trabajo. El aviso distingue ausencia de atribución y coste cero. No se generaron trabajos para poblar la vista; los importes y casos mixtos se comprobaron en pruebas aisladas. Los nuevos envíos reales con atribución y su persistencia completa quedan pendientes de una prueba con presupuesto propio. No se alteró la película navideña ni se consumieron APIs durante esta implementación.

La atribución es metadato local declarado desde el cliente, no una frontera de acceso multiusuario. No se reconstruye el gasto completo de proyectos anteriores ni se concilian facturas. Copiar o reutilizar recursos no vuelve a atribuir su coste al proyecto nuevo; las nuevas generaciones sí registrarán su nuevo proyecto. Siguen fuera tiempo humano, procesamiento, almacenamiento, impuestos y soporte.
