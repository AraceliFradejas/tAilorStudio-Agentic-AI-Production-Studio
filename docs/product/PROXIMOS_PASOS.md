# Próxima sesión · 27/12/2026

Estado guardado al cerrar el 26/12/2026. No hay despliegue ni contratación pendiente autorizada.

## Punto exacto de continuación

La solicitud real de prueba está seleccionada. La primera invitación fue revocada; la siguiente se aceptó el 26/12/2026 a las 18:48 UTC. MongoDB confirma estado **accepted**, activo. La cuenta administradora se eligió expresamente y es distinta de la cuenta normal. No publicar correos, IDs ni enlaces de invitación en documentación o chat.

La aceptación real ya está registrada. Falta observar y comprobar la experiencia completa del participante después de aceptarla; no volver a crear una invitación salvo que se haya revocado o exista un problema identificado.

## Prioridad 1 · Cerrar la prueba de acceso real

1. Abrir la sesión del usuario normal en incógnito, en `http://localhost:3001/workspace`.
2. Confirmar «Mis proyectos privados» y ausencia del panel «Solicitudes y comunidad».
3. Guardar un proyecto de prueba del participante y comprobar recuperación tras recargar.
4. En la sesión administradora, confirmar la invitación aceptada y que la biblioteca no muestra el proyecto del participante. Comprobar también el rechazo de una consulta directa a un proyecto ajeno.
5. Probar cierre de sesión y recuperación de contraseña con intervención de la autora para contraseña y códigos. Ya se recibió y validó el OTP del registro por correo.
6. Si se prueba revocación del usuario real, avisar antes: retirará su acceso y requerirá una invitación nueva para volver. No revocar por rutina ni confundirla con guardar el estado.

## Prioridad 2 · Preparar correos propios reales

- Elegir proveedor dentro del plan gratuito y configurar remitente/dominio verificado cuando exista.
- Empezar con confirmación de solicitud, invitación y bienvenida tras admisión efectiva.
- Mantener lista de destinatarios de prueba autorizados, eventos verificados, cola persistente, idempotencia y límites de reintento.
- No afirmar entrega a partir de una vista previa. El laboratorio tiene 18 muestras ES/EN, pero los formularios y los cambios de estado no envían email todavía.
- Mantener pendientes pagos, cancelaciones y resultados de vídeo hasta implementar los procesos correspondientes.

## Aplazado por decisión de la autora

Los correos de seguridad de Clerk siguen en inglés. No es crítico en esta etapa. La propuesta de traducción está en `docs/setup/CORREOS_CLERK_ES.md` y no está aplicada. Hobby no incluye personalización de correos en producción. No cambiar plan, desactivar entrega ni aplicar modificaciones remotas automáticamente. La localización del formulario de Clerk tampoco se ha completado.

## Antes de publicar

Completar pruebas reales entre cuentas, invitaciones y recuperación; resolver límites de abuso y operación, privacidad/contacto y activación remota de formularios. Integrar editor y almacenamiento privado de medios si el alcance público lo requiere. La generación sigue desactivada en la beta; no publicar el servidor local como si fuera la plataforma audiovisual completa. Mantener todo en planes gratuitos y sin nuevos consumos de generación.

## Arranque local

```sh
npm run beta
```

Beta y panel: `http://localhost:3001/`. Estudio creativo original: `npm run dev`, `http://localhost:3000/`. Las claves siguen únicamente en `.env`; proyectos, medios y evidencias privadas están fuera de Git.

## Verificación conservada

Sintaxis y 207 pruebas. Atlas comprobó en colecciones de prueba el almacenamiento de huellas, la aceptación vinculada al correo, la revocación, la caducidad y las cinco plazas concurrentes. Informe local: `outputs/beta/invitations-check.json`. No confundir esas pruebas con el aislamiento pendiente de las dos sesiones reales.
