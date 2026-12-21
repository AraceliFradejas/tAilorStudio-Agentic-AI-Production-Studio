# 013 · Correcciones versionadas y revisión editorial

Estado: implementado en el piloto textual local. Autora: Araceli Fradejas Muñoz.

La etapa pendiente permite corregir sus campos antes de aprobarla. Cada guardado conserva la propuesta anterior en SQLite y crea una versión nueva; restaurar un texto anterior también requiere guardar y revisar otra versión. No se repite la inferencia. El siguiente especialista recibe el artefacto corregido y aprobado.

Solo se edita la etapa pendiente, con un máximo de diez correcciones por etapa. No se editan etapas aprobadas ni recorridos completados; todavía no existe regeneración de dependencias. Se mantienen los contratos de datos, los quince segundos de guion y la correspondencia de planos. El formulario no añade ni elimina escenas. Los cambios sin guardar viven en memoria y se pierden al recargar.

La aprobación se vincula a la versión exacta del artefacto y del proyecto. La revisión editorial `editorial/1` señala locuciones vacías, posibles indicaciones sonoras, ritmo elevado y dirección visual poco concreta. Sus avisos son heurísticos: pueden equivocarse y no sustituyen la revisión creativa. Cuando hay avisos, continuar exige reconocerlos expresamente. Los recorridos completados anteriores conservan sus aprobaciones históricas.

La confirmación de escenario ficticio es una declaración del usuario, no verificación de identidad, consentimiento ni moderación semántica. Las correcciones admiten texto libre dentro de los campos, procesado localmente; no hay detector de deepfakes ni protección global de las rutas de medios. El ejecutor sigue limitado a texto local, hasta tres llamadas, sin herramientas de generación de medios.

El endpoint `POST /api/agentic/runs/:id/revise` limita el JSON a 128 KB; las demás lecturas mantienen su límite anterior. La decodificación se realiza después de reunir los bytes para respetar caracteres UTF-8 divididos entre fragmentos. Las revisiones rechazan campos desconocidos, versiones obsoletas, contenido idéntico y cambios concurrentes incompatibles.

```mermaid
flowchart TD
  G[Especialista local] --> R[Propuesta pendiente]
  R --> E[Corrección humana de campos]
  E --> V[Nueva versión e historial en SQLite]
  V --> R
  R --> Q[Revisar propuesta y avisos editoriales]
  Q --> A[Aprobación de la versión exacta]
  A --> N[Siguiente especialista o proyecto final]
```

Validación: 93 pruebas automatizadas, incluidas corrección, persistencia, restauración con nueva identidad de versión, concurrencia, límites y reconocimiento de avisos. Prueba real en Chrome con Qwen local: se corrigió el objetivo de un briefing, se guardó la versión 2 y se recuperó al recargar; quedó pendiente de revisión sin modificar el proyecto original. No se consumieron APIs de pago. Los ajustes de instrucciones del modelo aún no constituyen una evaluación comparativa de calidad.
