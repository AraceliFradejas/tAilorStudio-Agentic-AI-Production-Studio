# Configurar la base de beta sin contratar planes

26/12/2026. Esta guía configura el acceso local; no publica el estudio.

## MongoDB Atlas

El proyecto tAilorStudio contiene un clúster Free `tailorstudio-beta` en AWS París. Usuario de aplicación `tailorstudio_app`, rol `readWrite` sobre `tailorstudio_beta`, restringido al clúster. La contraseña y la URI viven solo en `.env` o en el gestor de contraseñas de la autora. Atlas tiene autorizada la IP de conexión local. No usar la cuenta de otro proyecto.

```dotenv
# Completar localmente con la cadena de Drivers → Node.js
MONGODB_URI=
MONGODB_DB=tailorstudio_beta
```

El ejemplo no contiene una URI utilizable. En el archivo real, `MONGODB_URI` debe tener la cadena completa y los caracteres especiales del usuario/contraseña codificados para URL. No copiar credenciales en incidencias, chats, capturas ni documentación.

```sh
npm run beta:storage-check
```

Este comando usa la base dedicada, crea índices y tres documentos ficticios, verifica permisos del repositorio y concurrencia y elimina esos documentos. No verifica sesiones Clerk ni acredita permisos de una cuenta externa por sí mismo.

## Crear Clerk juntos

1. Abrir [Clerk](https://clerk.com/pricing) y elegir **Hobby / Free**, sin tarjeta ni mejora a Pro. La autora completa el alta y aceptación de condiciones.
2. Crear una aplicación llamada **tAilorStudio**. Empezar con correo y contraseña; no activar SMS, funciones de pago, clonación ni suplantación. Mantener el branding que corresponda al plan.
3. En las claves de la aplicación de desarrollo, copiar la Publishable Key y la Secret Key directamente al `.env` local. La Secret Key no va al navegador ni a Git. La Frontend API se obtiene del bloque JavaScript del panel de Clerk y se escribe como URL HTTPS sin ruta.
4. Configurar el origen local y las redirecciones de la aplicación para `http://localhost:3001`. El origen del futuro despliegue tendrá configuración independiente; no añadir comodines.

```dotenv
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
CLERK_FRONTEND_API=
BETA_ORIGIN=http://localhost:3001
BETA_ALLOWED_USER_IDS=
BETA_ADMIN_USER_IDS=
```

No introducir valores de muestra como si fueran claves reales. Reiniciar `npm run beta` después de configurar estas variables. Sin las claves no existe modo de acceso alternativo.

5. Registrar la cuenta de prueba de la autora desde el formulario oficial y verificar su correo. Inicialmente el servidor mostrará que aún no tiene acceso: es el comportamiento esperado.
6. Copiar el ID `user_...` de esa cuenta desde el panel de usuarios de Clerk a `BETA_ALLOWED_USER_IDS`. Si procede, copiar el mismo ID a `BETA_ADMIN_USER_IDS`. No usar el email ni un ID que envíe el navegador para conceder permisos. Reiniciar la beta.
7. Con una segunda cuenta de prueba, verificar correo y repetir la inclusión explícita. Máximo cinco cuentas en esta entrega. Comprobar que no ve ni descarga los proyectos de la primera.

La identidad de prueba no se inventa: la autora crea sus cuentas y completa contraseñas/códigos personalmente. No se envían invitaciones ni correos desde el proyecto en este incremento; registro, verificación y recuperación corresponden al proveedor cuando se configure.

## Arranque y alcance

```sh
npm run beta
```

Abrir `http://localhost:3001`. El estudio anterior sigue en `http://localhost:3000` con `npm run dev`; no se sustituyen sus proyectos ni medios.

La primera biblioteca de beta guarda estructura, crea proyectos, permite renombrar y descargar JSON. Al importar, se muestra antes de guardar que los medios y las aprobaciones no se transfieren. Las rutas de generación y render están ausentes; no hay una casilla para habilitarlas ni se consumen APIs de medios.

Antes de publicar hacen falta la prueba real de autenticación, la integración del editor, la persistencia privada de medios y los controles operativos descritos en el [plan de beta](../product/BETA_PRIVADA.md). El requisito vigente es **cero nuevas contrataciones o generaciones de pago**. Los planes gratuitos tienen límites: si se alcanzan, se restringe la beta en lugar de contratar automáticamente.

### Separación de cuenta de pruebas y administración

La primera cuenta creada no debe convertirse automáticamente en administradora. Confirmar expresamente qué identidad utilizará la autora para administrar antes de añadirla a `BETA_ADMIN_USER_IDS`. Las cuentas destinadas a probar la experiencia normal se mantienen sin ese rol; la verificación del correo no concede administración. La cuenta inicial de prueba se eliminó por petición de la autora el 26/12/2026, junto con su proyecto temporal y sus entradas en las listas locales.

### Estado de la prueba real · 26/12/2026

Hay dos cuentas registradas con correo verificado: usuario normal de prueba, pendiente de admisión, y cuenta administradora elegida expresamente por la autora. Solo la segunda está en las listas locales. Su sesión real accedió a la biblioteca y al panel de comunidad en Chrome. No se publican correos, IDs ni credenciales en esta guía. Falta ensayar la admisión y el aislamiento de dos participantes autorizados.
