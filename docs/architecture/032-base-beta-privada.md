# 032 · Primera base de beta privada: identidad y proyectos

26/12/2026. Estado: implementado localmente; autenticación real pendiente de cuenta Clerk.

## Decisión

Introducir un servidor beta separado del estudio local. `npm run dev` conserva el editor y los medios del prototipo; `npm run beta` sirve únicamente la entrada de beta y `/api/beta/*` en el puerto local 3001. No importa módulos de generación, LangGraph, biblioteca local ni render. Los endpoints antiguos no se reenvían ni se exponen. No se ha desplegado públicamente.

Usar los SDK oficiales `@clerk/backend` 3.41.0 y `mongodb` 7.10.1, fijados en el lockfile. La web carga los componentes oficiales ClerkJS 6 y Clerk UI 1 desde la Frontend API configurada. Sin configuración de Clerk no carga esos scripts ni permite entrar; no hay autenticación simulada para desarrollo.

```mermaid
flowchart LR
  U[Entrada beta ES/EN] --> A[SDK oficial Clerk]
  A --> G[Sesión activa, correo verificado y lista de invitados]
  G --> P[API privada de proyectos]
  P --> M[(Atlas: beta_projects)]
  P --> R[Filtro de propietario y revisión atómica]
  U -. sin rutas de generación .-> X[Generación desactivada]
  L[Estudio local existente] --> F[Medios y render locales]
```

## Autorización

El SDK verifica sesiones, origen autorizado e issuer. El backend consulta también el usuario y la sesión al proveedor para rechazar sesiones no activas, usuarios bloqueados y correos primarios sin verificar. La lista `BETA_ALLOWED_USER_IDS` admite como máximo cinco IDs. Los administradores deben pertenecer a esa misma lista; este incremento no implementa un panel administrativo.

`ownerId` sale exclusivamente del principal verificado. Listar, consultar y renombrar incorporan el propietario al filtro MongoDB. Un proyecto ajeno devuelve 404. El cuerpo no concede roles, propiedad ni permisos. Las escrituras requieren origen exacto y JSON; no se habilita CORS abierto. No se muestran errores de conexión, tokens ni URIs al cliente.

## Persistencia y capacidad

Colección `beta_projects` con índices únicos de ID de proyecto y de `(ownerId, slot)`, más índice para listar por propietario. Veinte posiciones por propietario acotan los proyectos. La asignación se realiza mediante inserciones sujetas al índice único: dos altas concurrentes no ocupan la misma posición. Las colisiones de posición prueban la siguiente; un fallo desconocido no se interpreta como éxito. No hay eliminación ni archivo mediante API en esta entrega.

El renombrado usa comparación y actualización atómica de `revision`. Una revisión antigua devuelve 409; no sobrescribe el trabajo de otra ventana. Los proyectos tienen hasta 50 escenas, límite de payload y campos acotados. La lista muestra como máximo 50 resúmenes sin contenido ni propietario.

La importación conserva estructura, dirección, fichas y ajustes; crea identificadores nuevos y elimina referencias locales a medios, revisiones y aprobaciones. No sube imágenes, audio o vídeo. No se puede transferir un recurso ajeno aportando un job ID. Se informa antes de guardar y se conserva el original. La biblioteca remota permite crear, listar, renombrar y descargar estructura; todavía no integra el editor audiovisual con esta cuenta.

## Pruebas

195 pruebas y sintaxis correctas. Siete pruebas nuevas cubren configuración incompleta, contrato del adaptador de autenticación, cuentas no invitadas o inactivas, correo sin verificar, eliminación de referencias, aislamiento de propietario, revisión concurrente, límite de almacenamiento, origen externo, payload excesivo, errores sanitizados y ausencia de endpoints antiguos.

`npm run beta:storage-check` comprobó contra Atlas real creación, acceso por propietario, renombrado concurrente, altas concurrentes y lectura desde otra conexión. Usa tres proyectos ficticios y elimina solo esos documentos al terminar. El informe queda en `outputs/beta/storage-check.json`. No se enviaron proyectos de la autora ni medios. Los índices y la colección de aplicación permanecen creados.

Chrome confirmó la entrada en castellano e inglés, sin formulario habilitado mientras falta Clerk. La comprobación HTTP real del servidor local confirmó 503 en los proyectos privados sin configuración, 404 en rutas antiguas y archivos de secretos y 403 en una escritura de otro origen.

Las pruebas del adaptador Clerk usan un doble del SDK para los estados de sesión: no sustituyen registrar cuentas reales, comprobar el SDK desplegado, verificar correo y recuperar contraseña con el proveedor. No se han enviado correos ni creado usuarios Clerk.

## Coste y límites del incremento

La instrucción vigente es usar solo planes gratuitos y no generar recursos de pago. Atlas se configuró como Free y no se cambió de plan. Clerk Hobby ofrece registro e inicio de sesión sin tarjeta según su página consultada el 26/12; su cuenta sigue pendiente. La beta no contiene rutas facturables de medios ni cobros.

Faltan autenticación real extremo a extremo, editor ligado a la cuenta, medios privados remotos, cuota de tráfico/ritmo de solicitudes, política de riesgo de generación, trabajos duraderos, emails de aplicación y ensayo remoto. Este servidor local y su biblioteca no constituyen una beta audiovisual publicable todavía. La salida pública requiere resolver estos puntos dentro de límites gratuitos o reducir explícitamente el alcance; no contratar servicios automáticamente.

Referencias: [Clerk authenticateRequest](https://clerk.com/docs/reference/backend/authenticate-request), [Clerk JavaScript quickstart](https://clerk.com/docs/js-frontend/getting-started/quickstart), [Clerk Hobby](https://clerk.com/pricing), [MongoDB Free](https://www.mongodb.com/pricing).

## Ampliación: Clerk configurado · 26/12/2026

La autora ya ha creado su cuenta y la aplicación de desarrollo tAilorStudio, con Email, Google y GitHub. Las variables locales son válidas: dominio coincidente con la clave pública y clave secreta aceptada por el SDK para la instancia correspondiente. Tras reiniciar y recargar, Chrome mostró el formulario real de Clerk en la beta local.

La lista de invitados permanece vacía. Registrar la cuenta de uso de la beta, verificar correo, añadir explícitamente su ID y ensayar dos cuentas sigue pendiente. La validación de configuración y carga del formulario no acredita todavía esas sesiones ni la recuperación de contraseña.

## Corrección de CSP para Clerk Protect · 26/12/2026

El registro mostró «No pudimos verificar tu navegador». La CSP anterior no incluía las fuentes obligatorias de Clerk Protect. Se incorporan `https://*.protect.clerk.com` en script y frame y `https://*.protect.clerk.com:*` en connect, junto con las fuentes existentes necesarias. La política de autenticación se limita a `/sign-in`, `/sign-up` y `/workspace`; las páginas públicas no habilitan esos dominios. No se desactiva protección del proveedor ni se habilita evaluación dinámica o scripts inline. Sintaxis y 204 pruebas correctas; falta completar de nuevo el flujo OAuth real.

Referencia: [CSP oficial de Clerk](https://clerk.com/docs/guides/secure/best-practices/csp-headers).
