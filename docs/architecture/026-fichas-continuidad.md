# 026 · Fichas de continuidad con versiones por plano

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

El inspector de Escenas ofrece «Fichas del proyecto». Permite crear guías textuales de personaje, escenario y objeto, consultar su historial y vincular una versión concreta a un plano. La biblioteca pertenece al proyecto; no es un catálogo global de usuarios ni una integración de imágenes de referencia con proveedores.

## Estado y persistencia

`referenceLibrary` utiliza el contrato `visual-references/1`: hasta veinte fichas, diez versiones por ficha, nombre de cien caracteres y descripción de mil quinientos. Cada plano admite seis vínculos únicos mediante identificador y número de versión. Las descripciones anteriores se conservan; editar crea una versión nueva sin cambiar los vínculos existentes. El tipo se elige al crear la ficha y no cambia al versionarla.

El modelo valida biblioteca y vínculos al cargar, importar y guardar copias en servidor. Rechaza referencias huérfanas, identificadores duplicados, versiones inexistentes y estructuras incompatibles. Importar o corregir un proyecto conserva las fichas y los vínculos de sus planos. No se eliminan fichas o versiones en esta primera entrega; se puede desvincular un plano.

La interfaz guarda primero el registro del navegador y después actualiza el proyecto en memoria y programa su copia local. Un fallo de almacenamiento conserva los datos previos. Comprueba el proyecto y el registro que leyó al abrir para detectar cambios concurrentes habituales; no es una transacción entre pestañas. El historial local y el JSON conservan la biblioteca junto al proyecto.

## Decisiones visibles

La tarjeta muestra la descripción más reciente y, si difiere, la que tiene vinculada el plano. El historial permite leer las anteriores y la lista de uso identifica los planos y sus versiones. Un aviso en el inspector indica que existe una versión nueva. El cambio exige elegirla y pulsar «Vincular versión elegida»; no actualiza planos en bloque.

Guardar, versionar o vincular conserva imágenes, clips, voz y música. No otorga aprobaciones ni autoriza gasto. «Componer con fichas» recompone y sustituye el prompt a partir de la dirección estructurada y de las versiones vinculadas, con un máximo de seis mil caracteres. No conserva el prompt personalizado anterior. El texto explica que las guías no son imágenes de entrada; sigue siendo necesario revisar el resultado y la continuidad visual.

La composición registra la base de vínculos utilizada y desmarca la autorización de imagen. Si los vínculos cambian, este editor avisa y bloquea otra generación de imagen hasta recomponer el prompt. La regla también se comprueba al entrar en la acción de generación. Es un control local del editor: no se presenta como una validación semántica global del servidor, ni acredita que una edición manual del prompt mantenga las guías. El vídeo sigue usando su imagen de entrada; no consume estas fichas como imágenes o audio de referencia.

```mermaid
flowchart TD
  A[Ficha con versión 1] --> B[Plano vinculado a versión 1]
  A --> C[Guardar versión 2]
  C --> D[Avisar de nueva versión]
  B --> D
  D --> E[Conservar versión 1 o elegir versión 2]
  E --> F[Componer y revisar descripción]
  F --> G[Autorizar generación por separado]
  B --> H[Medios existentes conservados]
```

## Validación y límites

La suite completa contiene 163 pruebas correctas. Las nuevas cubren versiones fijadas, conservación de medios y del origen, vínculos por plano, composición con la versión elegida, límites de texto, desactualización del prompt, importación y copia de corrección, además de entradas incompatibles y versiones obsoletas.

En Chrome se creó una ficha de una creadora ficticia adulta en la copia costera de trabajo, se vinculó la versión 1 y se creó la 2. Se comprobó que la primera seguía vinculada tras recargar, que el prompt compuesto utilizaba la 1 y que la actualización a la 2 requería selección explícita. Después se verificaron el aviso de prompt pendiente, la composición con la versión 2 y los controles en castellano e inglés. La interfaz se dejó en castellano. No se generaron medios nuevos ni se modificó la película navideña aprobada.

No hay reconocimiento de identidad, verificación de permisos, garantía de continuidad visual, propagación entre episodios, biblioteca compartida entre proyectos ni reanudación de etapas aprobadas de LangGraph. Las fichas son dirección escrita revisable; enviar imágenes de referencia requiere contratos y capacidades de proveedor que siguen pendientes.
