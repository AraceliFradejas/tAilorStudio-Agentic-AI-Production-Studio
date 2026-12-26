# 036 · Invitaciones personales y admisión de la beta

26/12/2026. Implementado localmente, sin entrega por correo ni despliegue.

## Flujo

Una persona administradora selecciona una candidatura vigente y pulsa **Crear invitación personal**. El servidor obtiene el correo de la solicitud guardada, nunca de un destinatario enviado por el navegador. El enlace se muestra una sola vez en el panel para copiarlo; no se registra en consola ni se devuelve al listar invitaciones. Si se pierde, se revoca y se crea otro.

El enlace abre `/invite`. Se conserva temporalmente en el almacenamiento de sesión de esa pestaña para completar registro o inicio de sesión con Clerk. El token se retira de la barra de direcciones antes de cargar el componente. Tras autenticarse, el backend verifica la sesión activa y el correo primario confirmado. Solo el mismo correo de la solicitud puede aceptar. La aceptación concede participación; el rol de administración sigue dependiendo exclusivamente de la lista explícita de administradores.

La acción «Salir de esta invitación» elimina el token de esa pestaña y devuelve al espacio normal. Cambiar de cuenta vacía los enlaces y datos administrativos que muestra la página y cancela las solicitudes pendientes. Al aceptar correctamente, se elimina el token temporal y se abre la biblioteca privada.

## Estado y capacidad

Colección `beta_invitations`. Los enlaces usan 32 bytes aleatorios; MongoDB conserva solamente su huella SHA-256. Caducan a los siete días para su primera aceptación. Una invitación aceptada mantiene el acceso hasta revocación; no se borra al caducar la fecha original del enlace. El uso repetido por la misma identidad es idempotente y no concede otra plaza. Otra identidad no puede reutilizarlo.

Los estados son pendiente, aceptada, caducada y revocada. Una invitación pendiente reserva plaza. La lista muestra correo, estado y vencimiento, sin token ni huella. La revocación libera la plaza y retira el acceso derivado de esa invitación; cada petición privada vuelve a consultar la pertenencia. No elimina la cuenta de Clerk ni sus proyectos. Las cuentas autorizadas explícitamente en configuración se gestionan por esa configuración, no mediante revocación de una invitación.

Cinco plazas totales, incluida la cuenta administradora ya autorizada. Un índice único parcial sobre plazas activas impide superar el límite ante emisiones concurrentes. Otros índices impiden varias invitaciones activas para una solicitud y varias plazas activas para una identidad. Las plazas de configuración se reflejan en la colección al inicializar; no se inventan cuentas ni se conceden nuevos roles.

Aceptar exige también que la solicitud siga seleccionada y vigente. Cambiar una candidatura no es el mecanismo para retirar una participación ya aceptada: se usa revocar. La identidad puede validarse para aceptar sin estar admitida todavía; todos los endpoints de proyectos siguen exigiendo pertenencia efectiva. Una identidad verificada no adquiere administración por sí sola.

## API

- `GET /api/beta/invitations`: lista privada, solo administración.
- `POST /api/beta/invitations`: `applicationId` únicamente; solo administración.
- `DELETE /api/beta/invitations/:id`: revocación, solo administración.
- `POST /api/beta/invitations/accept`: token y sesión real con correo verificado, sin exigir admisión previa.

Se mantienen origen exacto, límites de cuerpo, campos estrictos y errores sin secretos. Las invitaciones comparten el cierre de comunidad para orígenes remotos: todavía no se activan al desplegar. No se han enviado correos. La entrega futura usará un evento verificado y cola con idempotencia; el enlace manual no se presenta como email enviado.

## Verificación

Sintaxis y 207 pruebas correctas. Tres pruebas adicionales cubren identidad no admitida, correo sin verificar, pertenencia revocable sin elevación de rol, autorización administrativa, campos y origen, tokens mal formados y solicitudes no seleccionadas.

`npm run beta:invitations-check` comprobó contra Atlas en colecciones de prueba separadas: almacenamiento solo de huella, ausencia de token en listados, vínculo al correo, aceptación idempotente, revocación, caducidad y límite concurrente de cinco plazas. Retiró sus documentos ficticios sin enviar mensajes ni admitir usuarios reales. Informe privado: `outputs/beta/invitations-check.json`.

Chrome confirmó la candidatura real de prueba seleccionada y el botón «Crear invitación personal». No se ha generado ni aceptado todavía su invitación desde la sesión real. Siguen pendientes esa prueba, el aislamiento de dos participantes, el correo propio y el ensayo remoto.

## Cierre de la prueba real · 26/12/2026

La autora generó una invitación y la revocó. Generó una segunda, y al cierre MongoDB confirma que fue aceptada a las 18:48 UTC, con acceso activo. Ya no está pendiente de aceptación. Sigue pendiente observar la biblioteca del participante y comprobar aislamiento con la cuenta administradora; no se ha completado ese ensayo por el mero estado de aceptación. Próxima sesión: [pasos guardados](../product/PROXIMOS_PASOS.md).
