# 035 · Solicitudes de beta, comunidad y opiniones moderadas

26/12/2026. Implementado en la app local; no desplegado ni conectado a entrega de correo.

## Experiencia

La home conserva el hero y destaca el estudio audiovisual agéntico. Explica el orquestador y las tres etapas de texto ya implementadas (narrativa, dirección visual y revisión), distinguiendo las herramientas supervisadas de imagen, voz, música y montaje y la ejecución agéntica todavía pendiente.

La acción principal es **Solicitar acceso**, sin necesidad de crear una cuenta. El formulario recoge nombre, correo, caso de uso, proceso actual opcional y disponibilidad para aportar impresiones. Las aportaciones admiten ideas, consultas y problemas. Se informa del uso de los datos para revisión y respuesta, sin publicidad, y de la conservación de hasta 90 días. La marca visible en formularios, autorizaciones, pies de la beta y correos es **tAilorStudio**, por preferencia de la autora. No se altera la autoría del repositorio.

Las ideas pueden autorizar por separado publicación de nombre y texto. Las consultas y problemas nunca se publican. La zona de testimonios permanece oculta si no hay opiniones publicadas; no se incluyen reseñas ficticias. La valoración requiere una sesión de participante admitido y al menos un proyecto guardado en la biblioteca de esa cuenta. Esto acredita uso de la biblioteca de beta, no producción audiovisual remota.

Las opiniones tienen puntuación entera de 1 a 5 y permiso de publicación separado. El panel no permite editar sus palabras ni puntuación. La home identifica al participante y presenta una selección, sin deducir una media global. El correo nunca aparece en la proyección pública.

## Persistencia y revisión

Colecciones MongoDB `beta_community` y `beta_community_limits`. Una clave única impide guardar más de una aportación del mismo tipo y correo en un día UTC; se responde igual ante duplicados, sin revelar solicitudes previas. Un contador atómico limita globalmente a 100 intentos por hora UTC entre procesos. Honeypot, campos acotados, origen exacto y tamaño de cuerpo de 14 KB complementan el control. No se almacenan IP. Estos controles iniciales no sustituyen protección contra abuso para un lanzamiento público.

Los documentos tienen vencimiento a 90 días e índice TTL. Las lecturas y la moderación filtran explícitamente el vencimiento; la eliminación física depende del monitor TTL de MongoDB. Los contadores horarios caducan. La versión del texto de autorización queda registrada, sin campos de identidad o roles procedentes del cliente.

El panel aparece en `/workspace` solo para una cuenta administradora validada. Las rutas GET y PATCH verifican el rol en backend, independientemente de lo que muestre el navegador. Los cambios usan revisión atómica; un estado antiguo devuelve 409. Al cambiar de sesión se vacían la bandeja privada y los campos de valoración y se cancelan sus solicitudes en curso.

| Tipo | Estados |
|---|---|
| Solicitud de beta | Recibida, en revisión, en espera, seleccionada, no seleccionada |
| Idea | Recibida, en revisión, planificada, disponible, cerrada |
| Consulta o problema | Recibido, en revisión, resuelto, cerrado |
| Testimonio | Recibido, publicado, oculto |

**Seleccionar no concede acceso ni envía una invitación.** Sigue vigente la lista explícita de usuarios autorizados. No se ha implementado la emisión, aceptación, caducidad o revocación de invitaciones personales. Las ideas planificadas o disponibles se muestran en la hoja de ruta solo si existe permiso; las demás quedan privadas. Las publicaciones se muestran con el contenido original.

La recepción y la lectura pública están habilitadas por defecto únicamente con un origen de desarrollo HTTP local. Con un origen remoto las escrituras devuelven 503 y la lectura pública devuelve una lista vacía con `enabled:false`. Antes de desplegar se requiere una decisión explícita de activación, configurar privacidad y contacto adecuados y verificar operación, límites y cuentas reales. No se ha añadido una opción para saltar ese cierre.

## Comunicaciones

El laboratorio `/mail-preview` contiene **18 plantillas ES/EN**: invitación, bienvenida, primeros pasos, resultado, cierre de cuenta, recepción de candidatura, espera, selección, no selección, invitación caducada, retirada de acceso, idea recibida, idea planificada, consulta/problema recibido, valoración recibida, testimonio publicado, pago y cancelación. Las funciones todavía inexistentes se identifican como futuras. Todas las muestras llevan marca de no enviado, datos ficticios y remitente de marca.

Los formularios confirman guardado en pantalla y explican que no se ha enviado correo. Los cambios de estado tampoco envían nada. Verificación y recuperación siguen a cargo de Clerk. Faltan proveedor de correo propio, dominio/remitente, eventos verificados, cola, idempotencia, reintentos y prueba de entrega; no hay claves nuevas ni consumo de pago. Las comunicaciones no se presentan como mensajes realmente entregados.

## Evidencia

- Sintaxis y 203 pruebas correctas. Cuatro pruebas nuevas cubren campos, consentimiento, puntuación, ausencia de sesión, límites y duplicados, moderación sin edición, concurrencia, proyección pública, autorización administrativa y cierre remoto.
- `npm run beta:community-check` comprobó contra Atlas real duplicados, moderación concurrente, imposibilidad de publicar una consulta y persistencia tras reconectar. Retiró sus dos documentos ficticios, sin publicarlos ni enviar mensajes. Informe privado en `outputs/beta/community-check.json`.
- Chrome mostró los bloques agéntico y colaborativo, y guardó una solicitud ficticia desde el formulario. La base confirmó su recepción y el documento de prueba se retiró después. También se revisó el nuevo correo de solicitud recibida en el laboratorio.
- Sigue pendiente la prueba del panel y las valoraciones con sesiones Clerk reales. No se ha registrado a la autora ni concedido permisos nuevos automáticamente.

## Ampliación: presentación y contacto

El pie común enlaza a `/#about`, `/?contact=1#community` y la solicitud de acceso. El parámetro de contacto selecciona únicamente el tipo consulta; no concede permisos ni publica contenido. La sección Quiénes somos presenta el origen personal del estudio y su antecedente Vídeos con avatares. Los enlaces a GitHub, LinkedIn, X, Medium y YouTube proceden del README de la autora. No se inventa una dirección de soporte. La marca pública y las autorizaciones siguen siendo tAilorStudio.


Ampliación posterior: la [decisión 036](036-invitaciones-personales.md) incorpora enlaces personales, aceptación y revocación. Seleccionar sigue sin conceder acceso; el envío por correo permanece desactivado.
