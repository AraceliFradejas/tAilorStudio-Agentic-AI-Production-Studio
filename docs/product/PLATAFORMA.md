# tAilorStudio · Plan de plataforma

Autora y responsable: Araceli Fradejas Muñoz. 20 de diciembre de 2026.

## Propósito y público inicial

Convertir proyectos en historias audiovisuales profesionales, desde el briefing hasta el vídeo final, con dirección creativa y presupuesto controlado. La idea nace de la experiencia personal de la autora explicando sus proyectos mediante vídeos con IA.

Público inicial propuesto: personas que presentan proyectos técnicos, portfolios y formación. Validarlo en una beta pequeña antes de ampliar a otros públicos.

El diferenciador debe ser el proceso completo: transformar documentación, capturas y explicaciones en guion, storyboard y piezas coherentes, combinando demostraciones, diagramas, imágenes, voz y música. Ofrecer revisión humana, reutilización de estilo, versiones ES/EN y formatos horizontal/vertical. Conectar proveedores por sí solo no constituye una ventaja suficiente.

## Estado real · actualizado el 21/12/2026

Existe un prototipo local con proyectos en el navegador, importación JSON como copia, escenas, briefing con Ollama, dirección visual, imágenes OpenAI/Gemini, comparación de vídeo Runway y generación/importación de voz y música. Se han exportado piezas completas como borrador WebM y MP4, con composición simplificada. La home incluye el nuevo hero costero y una película con sonido bajo demanda. Hay un recorrido LangGraph de tres especialistas, correcciones versionadas y SQLite, conectado a producción supervisada, montaje y un mapa visual de estados reales; no hay autenticación, base de datos multiusuario ni cobros. No está preparado para exposición pública con claves compartidas. Los límites actuales son locales y no sustituyen una contabilidad concurrente en servidor.

## Núcleo agéntico y guardarraíles · propuesta del 21/12/2026

La autora propone un orquestador que coordine especialistas por etapa y conserve la intención del proyecto. La política del servidor debe impedir suplantación y controlar herramientas, gasto y entrega, sin depender únicamente de las instrucciones del LLM. Véase [arquitectura agéntica, restricciones contra deepfakes y primera implementación](ARQUITECTURA_AGENTICA.md).

El recorrido de briefing, guion y dirección visual con Ollama ya está implementado. El siguiente hito de validación es una prueba audiovisual completa con medios aceptados del recorrido y un presupuesto específico. La preparación multiusuario sigue siendo requisito previo a una beta externa. Los avances fechados más abajo conservan el historial y pueden describir estados ya superados.

## Experiencia prevista

- Home pública bilingüe: propuesta de valor, casos de uso, ejemplos reales, guías breves, estado del producto y acceso.
- Estudio privado: proyectos, recursos, briefing guiado, storyboard, dirección, generación revisable y exportación.
- Registro, correo verificado, inicio/cierre de sesión, recuperación de contraseña y preferencias de idioma.
- Onboarding contextual: objetivo, público, materiales disponibles, formato, tono y presupuesto; primer resultado guiado.
- Proyecto demostrativo precalculado que no consuma APIs. La primera home puede usar una composición ilustrativa claramente identificada, sin fingir un vídeo final ya exportado.
- Conservar los proyectos locales existentes; diseñar migración explícita y comprobable cuando haya cuentas.

## Arquitectura candidata, pendiente de implementación

- Next.js en Vercel para web y API de aplicación. La home local no supone todavía esta migración.
- MongoDB Atlas para perfiles de aplicación, proyectos, escenas, trabajos, consumo y auditoría.
- Autenticación gestionada; evaluar Clerk antes de contratar. Las credenciales y recuperación corresponden al proveedor, no a una implementación propia improvisada.
- Almacenamiento de objetos privado para imágenes, vídeos y audio; enlaces con caducidad y comprobación de propiedad.
- Trabajos persistentes mediante workflow o cola; evaluar Vercel Workflows. La petición HTTP no debe esperar todo el proceso de generación.
- Estados persistidos, reconciliación de trabajos interrumpidos, idempotencia y ausencia de reintentos ciegos de operaciones facturables.
- Claves solo en servidor. Autorización en cada operación y acceso a recursos; separación estricta por usuario.

## Administración y protección del presupuesto

Panel para usuarios, roles, estado de cuenta, trabajos, proveedor/modelo, errores, consumo estimado y confirmado, créditos y eventos de soporte. Suspensión de acceso y registro de acciones administrativas. No mostrar contraseñas ni secretos; limitar acceso a contenido privado a lo necesario y registrarlo.

Antes de generar: validar identidad y permisos, limitar frecuencia y concurrencia, reservar saldo atómicamente y comprobar límite individual y global. Después: conciliar coste y resultado. Registrar intentos fallidos y su posible coste; no prometer devolución automática sin verificar la facturación. Alertas y corte global de gasto.

## Acceso y monetización

1. Demostración pública sin llamadas facturables.
2. Beta por invitación con presupuesto pequeño por participante y correo verificado.
3. Paquetes de créditos tras medir coste por resultado aceptado, incluyendo descartes, almacenamiento y procesamiento.

No ofrecer inicialmente vídeo completo gratuito por registro ni planes ilimitados. No fijar precios aún. Definir duración, resolución, intentos y condiciones antes de vender. Pago gestionado por proveedor especializado; validar firmas de webhooks y procesarlos de forma idempotente. Nunca entregar créditos basándose solo en una redirección del navegador.

## Comunicaciones por correo

Mensajes ES/EN según preferencia; remitente de tAilorStudio y plantillas propias accesibles.

| Evento | Mensaje y comportamiento |
| --- | --- |
| Registro | Verificación de dirección y activación; enlace temporal. |
| Bienvenida | Primeros pasos y tutorial breve; evitar duplicados. |
| Recuperación | Restablecimiento seguro con caducidad a cargo del proveedor de autenticación. |
| Seguridad | Cambio de contraseña o dirección de correo. |
| Producción | Vídeo listo o trabajo que necesita atención; preferencias para avisos opcionales. |
| Compra | Confirmación y justificante, evitando duplicar los enviados por el proveedor de pagos. |
| Incidencia de pago | Aviso y acceso seguro para resolverla. |
| Consumo | Saldo bajo o límite alcanzado. |
| Cancelación de suscripción | Confirmación y fecha de fin de acceso, según condiciones contratadas. |
| Eliminación de cuenta | Confirmación de solicitud, efectos sobre proyectos/datos y confirmación de finalización. |

Cancelar suscripción y eliminar cuenta son acciones diferentes. Definir su tratamiento antes de habilitarlas. Conservar únicamente los datos necesarios y explicar excepciones de conservación obligatoria.

Separar comunicaciones de servicio de novedades/promociones y sus preferencias. Evaluar proveedor transaccional; configurar dominio, SPF/DKIM/DMARC, cola, deduplicación, reintentos de envío, rebotes y supresiones. Panel con estado de entrega e incidencias, sin registrar tokens de recuperación ni secretos. Primera beta: verificación, recuperación, bienvenida, resultado y eliminación. Facturación y suscripción cuando se activen pagos.

## Aprendizaje de Jobescape

Revisar los módulos disponibles en la cuenta de la autora y registrar qué se ha revisado realmente; no dar por completado un curso por abrirlo. Extraer principios aplicables y convertirlos en preguntas, ayudas contextuales, rúbricas y tutoriales originales. No copiar ni redistribuir lecciones, vídeos o materiales del curso.

Ficha por módulo: título/referencia, estado de revisión, aprendizaje sintetizado, problema de usuario, mejora propuesta y criterio de validación. Prioridad: briefing, narrativa, dirección de sujeto/acción/estilo/cámara/luz, continuidad, voz/música y revisión del resultado. Distinguir enseñanzas observadas de hipótesis de producto. No marcar lecciones como completadas ni enviar ejercicios en nombre de la autora.

## Secuencia de trabajo y criterios de salida

1. **Presentación y documentación:** home ES/EN, explicación veraz, guías iniciales y acceso al estudio sin romper proyectos. Sin registro o pago simulados.
2. **Caso completo:** un proyecto real llega a vídeo descargable con imágenes, voz, música y coherencia de escenas; medir tiempo y coste.
3. **Fundación multiusuario:** autenticación, almacenamiento, propiedad, trabajos durables, límites y correos esenciales. Probar aislamiento entre cuentas y presupuestos concurrentes.
4. **Beta privada:** onboarding, administración, soporte y evaluación con participantes invitados.
5. **Comercialización:** créditos, pagos y cancelaciones verificadas; términos, privacidad, derechos de recursos y condiciones de proveedores revisados antes del lanzamiento.

Revisar privacidad, conservación, exportación y borrado de datos antes de recopilar datos de personas externas. No se autoriza en este documento contratar, desplegar públicamente ni iniciar generaciones de pago.

## Referencias técnicas consultadas

- https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/
- https://clerk.com/docs/guides/users/managing
- https://vercel.com/docs/workflows

## Avance implementado · 20/12/2026

Home local en `/` y estudio en `/studio` (también `/studio/` e `/index.html`). Presentación oscura ES/EN, concepto visual ilustrativo, recorrido de producción, historia de la autora, tres guías desplegables y próximos hitos. Comparte la preferencia de idioma con el estudio y no modifica los proyectos guardados. Enlace de vuelta a Inicio desde el estudio.

Comprobación manual en Chrome: home en ambos idiomas, apertura de guía, navegación al estudio con los cuatro proyectos existentes y regreso a castellano. Comprobación de sintaxis y 42 pruebas existentes correctas. El acceso sigue siendo local, sin autenticación; la home no constituye un lanzamiento público. No se han contratado servicios ni iniciado generaciones de pago.

### Revisión visual posterior

La home inicial se ha rediseñado con hero de vídeo a toda pantalla, galería de resultados, integraciones y flujo interactivo de cuatro etapas. Véase [dirección cinematográfica y procedencia de recursos](HOME_VISUAL.md). Las muestras proceden de pruebas anteriores; no hubo nuevas generaciones de pago.

Revisión de calidad: el clip inicial se ha retirado de la home por defectos visibles al ampliarlo. El hero usa temporalmente una imagen OpenAI aprobada con encuadre animado; las personas no están animadas. Pendiente producir y revisar un nuevo clip desde una buena imagen de origen.

## Avance siguiente · Hero pendiente y exportación inicial

A petición de la autora se restaura el vídeo anterior en el hero con etiqueta de calidad pendiente, para recordar su futura sustitución. La mejora no está resuelta.

Se añade [exportación de borrador WebM](../architecture/007-exportacion-borrador.md) desde Vista previa: composición simplificada, imágenes/clips aplicados y audio importado, hasta 120 segundos, en tiempo real, sin generar recursos nuevos. Probadas dos escenas reales, descarga con audio y cancelación. Pendiente el render final profesional y verificar manualmente clips y voz+música simultáneos. No se habilitan cuentas, pagos ni servicios externos en este avance.

### Exportación MP4 y comprobación audiovisual

Disponible el segundo paso «Preparar MP4» tras grabar el borrador, usando FFmpeg en el servidor local. Comprobado un montaje vertical con imagen, clip, dos pistas y recuperación del volumen musical al finalizar la pista de voz; restaurados el formato y los recursos de prueba. Véase [arquitectura y validación MP4](../architecture/008-conversion-mp4.md).

El hito de descarga funcional avanza, pero no se considera resuelto el render profesional: siguen pendientes fidelidad entre vista previa y exportación, render determinista, tipografía, subtítulos y validación creativa. El vídeo de baja calidad de la home continúa visible como recordatorio, por decisión de la autora.

## Voz y música por API; petición de sincronización

Implementados y probados desde la app Eleven v4 Turbo para voz y Eleven Music v2.5 para música a través de Runway. La autora autorizó una prueba de 0,10 USD; voz y música quedaron como candidatos en «Invitación al descubrimiento». Ver [integración y resultados](../architecture/009-voz-musica-api.md). El límite total de Runway sigue en 1 USD y ahora las reservas incluyen audio y vídeo.

La autora pidió ambos modos: narración sincronizada con escenas/subtítulos y personas hablando con labios sincronizados. Véase [flujo y criterios de aceptación](VOZ_SINCRONIZADA.md). No están implementados aún y el presupuesto de audio no cubre vídeo de persona hablando.

## Núcleo local implementado · 21/12/2026

[Primer piloto LangGraph](../architecture/012-piloto-langgraph.md): tres especialistas textuales con Ollama, revisiones por etapa, checkpoints SQLite, límites y creación de un proyecto nuevo. Probados recuperación tras reinicio y tres llamadas locales reales. Escenarios ficticios cerrados, sin generación de medios, sin política anti-suplantación global y con calidad creativa por afinar. Las correcciones versionadas y los avisos editoriales iniciales ya están implementados; véase [ADR 013](../architecture/013-correcciones-calidad.md). Antes de usuarios quedan la evaluación comparativa de calidad y la política para entrada libre.

## Producción supervisada local

Ya se pueden preparar y autorizar operaciones de imagen, voz, música y comparación de vídeo desde un recorrido aprobado. El controlador de medios persiste estados y reservas; no concede herramientas al LLM ni automatiza el montaje. Las rutas manuales no están cubiertas por él. Véase [arquitectura 014](../architecture/014-produccion-supervisada.md).

El [montaje revisado](../architecture/015-montaje-revisado.md) ya conecta los medios aceptados con una copia del proyecto, vista previa, mezclador y exportación existente. La sincronización fina y una nueva prueba audiovisual completa siguen pendientes.

## Historial de proyectos local

Las [copias versionadas de proyectos](../architecture/021-historial-proyectos.md) ya se guardan en SQLite local, con recuperación como proyecto nuevo y protección de revisión entre pestañas. No incluyen archivos de medios ni constituyen persistencia multiusuario con propiedad o copia externa. La fase de identidad y almacenamiento remoto sigue pendiente.

## Estado revisado · 26/12/2026

El caso completo ya está producido y aceptado: corto romántico 16:9 con diez trabajos atribuidos y 5,52 USD reservados. El 26/12 se verificaron integridad de medios y recuperación en Chrome tras arrancar el servidor; 188 pruebas correctas. Esto cierra el objetivo de MVP local, sin confundir el recorrido manual con producción autónoma ni las reservas con cargos conciliados.

La siguiente prioridad es la fundación multiusuario. El [alcance de beta privada y criterios de salida](BETA_PRIVADA.md) concreta las tres entregas y evita ampliar funciones creativas antes del acceso privado, la persistencia y el control de consumo. Las anotaciones históricas que todavía describen la primera pieza como pendiente conservan su fecha y quedan actualizadas por este estado.
