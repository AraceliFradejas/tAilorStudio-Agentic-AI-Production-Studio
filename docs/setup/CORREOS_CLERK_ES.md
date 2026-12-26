# Propuesta de traducción de correos de Clerk

26/12/2026. **Pendiente de autorización; no aplicada en Clerk.**

Las plantillas de seguridad reales siguen en inglés. Los correos propios de tAilorStudio ya tienen ejemplos ES/EN en el laboratorio, pero no se envían todavía.

## Alcance propuesto

Traducir cinco plantillas existentes, únicamente en la instancia de desarrollo. Mantener el remitente, la entrega de Clerk, los códigos generados por el proveedor, las variables, los botones y los enlaces de seguridad. Guardar una copia de las versiones originales antes de actualizar y comprobar después lo almacenado. No enviar correos de prueba ni cambiar de plan con esta operación.

La traducción sería castellano fijo para esos cinco mensajes en esta instancia. No cambiaría automáticamente con el selector de idioma de la app. La localización del formulario de Clerk y la selección dinámica del idioma del correo son trabajos distintos.

## Texto para revisión

### Código de verificación

**Asunto:** `{{otp_code}} es tu código de verificación`

**Código de verificación**

Introduce este código cuando {{app.name}} te lo solicite:

**{{otp_code}}**

Para proteger tu cuenta, no compartas este código.

**¿No lo has solicitado?** Este código se solicitó desde {{requested_from}} el {{requested_at}}. Si no has realizado esta solicitud, puedes ignorar este correo.

### Restablecer contraseña

**Asunto:** `{{otp_code}} es tu código para restablecer la contraseña`

**Código para restablecer tu contraseña**

Introduce este código para restablecer tu contraseña de {{app.name}}:

**{{otp_code}}**

Para proteger tu cuenta, no compartas este código.

**¿No lo has solicitado?** Este código se solicitó desde {{requested_from}} el {{requested_at}}. Si no has realizado esta solicitud, puedes ignorar este correo.

### Nuevo dispositivo

**Asunto:** `Nuevo inicio de sesión en tu cuenta de {{app.name}}`

Se ha iniciado sesión en tu cuenta de {{app.name}} desde un nuevo dispositivo. Si no lo reconoces, revisa la actividad de tu cuenta y comprueba que el método de acceso utilizado sea seguro.

- Método de acceso: {{sign_in_method}}, cuando esté disponible.
- Dispositivo: {{browser_name}} en {{operating_system}}.
- Ubicación: {{location}}.
- IP: {{ip_address}}.
- Fecha y hora: {{session_created_at}}.

**¿No reconoces esta actividad?** Para cerrar la sesión de este dispositivo, pulsa el botón y confirma. Mantener el enlace {{revoke_session_url}} y su condición original. Si hay contacto de soporte configurado, conservar {{support_email}}.

### Contraseña modificada

**Asunto:** `Se ha cambiado tu contraseña de {{app.name}}`

Hola, {{greeting_name}} (mantener el saludo condicional original).

Se ha cambiado la contraseña de tu cuenta de {{app.name}} ({{primary_email_address}}).

**¿No lo has solicitado?** Si no has realizado este cambio, ponte en contacto con el equipo de soporte.

### Correo principal modificado

**Asunto:** `Se ha actualizado tu correo de {{app.name}}`

El correo principal de tu cuenta se ha actualizado a {{new_email_address}}.

**¿No lo has solicitado?** Si no has realizado este cambio, ponte en contacto con el equipo de soporte.

Este mensaje se ha generado automáticamente. No respondas a este correo.

## Plan gratuito y publicación

Clerk permite probar funcionalidades Pro en desarrollo sin contratar el plan. La personalización de correos no está incluida en Hobby para producción. No promover estas personalizaciones a producción ni contratar un plan automáticamente. La salida pública gratuita necesita resolver explícitamente esta limitación.

Referencias: [plantillas de Clerk](https://clerk.com/docs/guides/customizing-clerk/email-sms-templates), [planes](https://clerk.com/pricing), [entornos de desarrollo](https://clerk.com/docs/guides/development/managing-environments).

Decisión al cierre del 26/12/2026: la autora considera este punto no crítico y lo aplaza. No aplicar cambios a las plantillas remotas ni cambiar de plan sin retomar expresamente la decisión.
