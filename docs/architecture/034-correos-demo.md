# 034 · Laboratorio local de correos

26/12/2026. Implementado sin entrega de mensajes.

## Alcance

`npm run beta` permite revisar `/mail-preview` desde el mismo ordenador. Incluye cinco plantillas ES/EN: invitación, bienvenida, primeros pasos, resultado y cierre de cuenta. Las dos últimas son futuras y no acreditan funciones implementadas. Los datos son ficticios; no se consultan usuarios ni proyectos y no existe un formulario de destinatarios.

La vista permite seleccionar plantilla e idioma, comprobar un ancho de escritorio o móvil, leer el texto plano y descargar HTML. Todos los ejemplos llevan una marca visible de vista previa y no enviado. La bandeja es un catálogo editorial, no un registro de eventos o de entregas. No se conecta a un proveedor ni se configura una clave adicional.

El HTML se muestra en un iframe sin permisos de sandbox. La vista retira los destinos de los enlaces. Los HTML descargados conservan enlaces únicamente al origen configurado y siguen marcados como demo. No hay códigos de verificación, tokens, enlaces de recuperación ni enlaces públicos a medios.

## Acceso

El servidor exige simultáneamente origen HTTP local y conexión desde una dirección loopback. Las cuatro rutas del laboratorio, incluido su JSON, devuelven 404 ante conexiones remotas, origen de despliegue, escrituras o solicitudes declaradas entre sitios. No se enlaza desde la home pública y no se utiliza la lista de invitados como sustituto de estos controles. No se confía en cabeceras reenviadas para decidir si la conexión es local.

## Paso a envío real pendiente

Clerk sigue siendo responsable de verificación y recuperación. Hay que probar la recepción con una cuenta real; estas muestras no demuestran entregabilidad.

Antes de enviar correos propios será necesario configurar un proveedor y un dominio verificado, un remitente válido y un canal de soporte. La integración deberá incorporar eventos verificados, cola persistente, idempotencia, reintentos limitados, registro sin secretos y pruebas restringidas a direcciones autorizadas. La bienvenida debe dispararse tras conceder acceso efectivo, no solo por crear una cuenta. La invitación real necesitará un flujo de admisión implementado; este ejemplo no concede permisos.

Pagos y cancelaciones se incorporarán cuando existan sus procesos. Los anuncios y campañas requerirán sus preferencias y bajas correspondientes. No se han activado cobros, campañas ni envíos a terceros.

## Verificación

Sintaxis y 199 pruebas correctas. Tres pruebas adicionales cubren contenido bilingüe y sin códigos, enlaces limitados al origen, rechazo de orígenes no válidos y las rutas locales/remotas, sin consultar autenticación o almacenamiento. La revisión visual se realiza desde Chrome en la app local.

Chrome confirmó la carga de invitación y bienvenida, el cambio de ancho a móvil y la traducción al inglés, incluido el contenido del iframe. No se realizó ningún envío ni registro real.


Ampliación posterior: el catálogo contiene ahora 18 plantillas. La [decisión 035](035-beta-colaborativa.md) detalla las nuevas comunicaciones y los formularios; todos los envíos siguen desactivados. Los correos y pies visibles utilizan únicamente la marca tAilorStudio.
