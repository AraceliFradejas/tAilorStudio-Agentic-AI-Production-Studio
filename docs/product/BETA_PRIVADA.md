# Cierre del MVP local y primera beta privada

Fecha de revisión: 26/12/2026. Autora: Araceli Fradejas Muñoz.

## Decisión de alcance

Doy por validado el objetivo funcional de la primera fase: producir y conservar una pieza audiovisual desde el estudio local bajo dirección humana. No declaro terminada la arquitectura multiusuario ni el conjunto de guardarraíles previstos para una plataforma abierta. Congelo nuevas capacidades creativas mientras preparo una beta privada.

La primera beta propuesta es por invitación para 3–5 participantes. No incluye cobros, vídeo gratuito por registro, uso ilimitado, clonación de voces, intercambio de caras ni personas reales generadas. Comienza con casos ficticios revisados y una cuota asignada por administración. Si no está operativo el control de riesgo de entradas libres, las solicitudes se restringen en servidor a plantillas y recursos previamente revisados. Ocultar botones no constituye ese control.

## Evidencia del MVP local

| Criterio | Evidencia y límite |
| --- | --- |
| Vídeo aceptado | «La mesa junto a la ventana», cuatro planos, 20 s, 16:9. La autora aceptó la primera versión y aprobó voz y música. |
| Exportación | MP4 H.264/AAC 1920 × 1080, 24 fps, 480 fotogramas. Decodificación completa sin errores el 22/12; no se afirma detalle nativo 1080p. |
| Persistencia recuperable | El 26/12 se arrancó el servidor y se abrió Chrome desde su selector de perfil. El proyecto, cuatro planos, voz y música se recuperaron; la comprobación de exportación reconoció las pistas y el render anterior. No se repitió la generación ni el render. |
| Integridad | JSON válido e importable como copia; diez medios fuente disponibles; SHA256 del MP4 coincidente con la copia guardada. |
| Consumo trazable | Diez trabajos atribuidos, 5,52 USD reservados. Cargos todavía sin conciliar. |
| Correcciones y continuidad | Pruebas de copia, conservación del original, referencias versionadas e invalidación de revisiones. La corrección de esta pieza con nueva generación no se realizó ni se considera requisito para gastar más en este cierre. |
| Regresión | Sintaxis y 188 pruebas correctas el 26/12. |

La ausencia de pendientes en el editor describe sus datos guardados; no certifica calidad, derechos o seguridad. Los agentes de texto y la producción supervisada existen, pero esta película se produjo mediante el recorrido manual. No es evidencia de una producción totalmente autónoma del orquestador.

## Tres entregas para abrir la beta

### 1. Identidad, propiedad y almacenamiento

Autenticación gestionada, invitaciones, correo verificado, recuperación y cierre de sesión. Identidad obtenida de la sesión validada en servidor. MongoDB Atlas para registros de aplicación, proyectos, trabajos y reservas; almacenamiento privado de objetos para medios y MP4, con accesos temporales autorizados. Migración explícita de proyectos locales, conservando el original.

Salida: dos cuentas no pueden consultar, modificar, descargar o generar sobre recursos ajenos, aunque conozcan sus identificadores; un proyecto con sus medios se abre desde otro navegador autorizado.

### 2. Ejecución y límites en servidor

Cola o workflow duradero para generaciones y render, recuperación tras reinicio, idempotencia de envíos facturables y manejo de tareas inciertas. Presupuesto por usuario, proyecto y global con reserva atómica. Límites de concurrencia, tamaño y duración. Una ruta común de autorización de riesgo y coste, aplicada también a los endpoints manuales. Registro mínimo de acciones y apagado administrativo de nuevas generaciones.

Salida: reintentar una misma solicitud no crea otro trabajo facturable; dos solicitudes concurrentes no superan una cuota; una denegación impide contactar al proveedor. Detener o reiniciar el ejecutor no pierde proyectos ni reenvía automáticamente tareas inciertas.

### 3. Operación y ensayo en el entorno de despliegue

Home ES/EN, incorporación guiada, proyecto de ejemplo sin consumo, panel básico de administración y estados de trabajos comprensibles. Correos esenciales: invitación/verificación, bienvenida y resultado; recuperación gestionada por autenticación. Exportación, retirada de acceso y borrado verificables. Información de privacidad, conservación y condiciones adecuada al alcance real antes de recoger datos externos.

Salida: recorrido de principio a fin con dos cuentas de prueba en el entorno remoto, incluyendo un fallo de proveedor y recuperación; revisión de logs sin secretos; presupuesto de ensayo definido; respaldo y restauración probados. Los participantes reciben acceso solo después de comprobar estas salidas.

## Publicación y Vercel

Puedo publicar una presentación con ejemplos antes de abrir acceso al estudio, pero eso no sería la beta funcional. Pagar un plan Pro no resuelve la propiedad de recursos, los trabajos duraderos ni la exposición de endpoints.

La web y las rutas breves pueden ir en Vercel. El servidor local actual usa archivos, SQLite y FFmpeg y no se traslada sin adaptar persistencia, trabajos y medios. La decisión concreta del ejecutor queda por validar: proceso de trabajo separado o servicio duradero compatible, sin asumir que una petición HTTP puede esperar toda una producción.

La documentación de Vercel consultada el 26/12 mantiene límites de duración y tamaño de funciones y recomienda servir archivos grandes mediante almacenamiento de objetos y enlaces autorizados. No se necesita contratar Pro para cerrar el MVP; se elegirá el plan tras comprobar los requisitos del despliegue.

Fuente: [límites de Vercel Functions](https://vercel.com/docs/functions/limitations).

## Qué no bloquea esta beta acotada

Nuevos modelos, más agentes especialistas, sincronización labial, voces clonadas, planes comerciales y una biblioteca compartida pueden esperar. La conciliación de cargos continúa pendiente y debe constar como tal; las cuotas iniciales usarán reservas conservadoras, no un supuesto coste exacto.

## Calendario y siguiente trabajo

El MVP local queda validado con este alcance el 26/12. La beta se publica después de superar las tres entregas, no por una fecha supuesta ni por haber contratado alojamiento. La siguiente implementación es identidad, propiedad y repositorios persistentes. Para fijar fecha hacen falta las elecciones y configuración de servicios y el ensayo remoto; no hay una estimación de plazo comprobada todavía.

Esta decisión documenta y prepara el trabajo. No contrata servicios, invita personas, envía correos ni autoriza un despliegue público o nuevas generaciones de pago.

## Actualización de implementación · 26/12/2026

La autora ha establecido **solo planes gratuitos** para esta etapa. Atlas Free está conectado y se ha verificado el repositorio de proyectos con tres documentos ficticios eliminados al terminar. Existe una entrada local separada, con biblioteca privada de estructuras, revisión atómica, máximo cinco invitados y veinte proyectos por cuenta. Las rutas de generación, render y cobro no se sirven desde esa entrada.

Clerk sigue pendiente de creación/configuración de cuenta. Sin esa configuración, no se permite el acceso. Las 195 pruebas, la comprobación MongoDB y el ensayo de la pantalla bloqueada no sustituyen una prueba de dos sesiones reales ni una beta audiovisual desplegada. [Decisión 032](../architecture/032-base-beta-privada.md) y [configuración conjunta](../setup/BETA_CUENTAS.md).

Clerk ya tiene cuenta y aplicación de desarrollo configuradas. La carga del formulario real con Email, Google y GitHub está verificada en Chrome. Continúan pendientes las primeras cuentas de la aplicación, su lista de acceso y la prueba real de dos sesiones. No se contrató un plan de pago ni se publicó el acceso.
