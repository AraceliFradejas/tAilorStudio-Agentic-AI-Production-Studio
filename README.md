# tAilorStudio · Agentic AI Production Studio

**Continuidad:** [próximos pasos guardados](docs/product/PROXIMOS_PASOS.md). La invitación real de prueba ya está aceptada; sigue pendiente verificar la biblioteca del participante y el aislamiento entre sesiones. Los correos propios no se envían todavía y la traducción de Clerk queda aplazada.

La admisión local ya permite crear y revocar invitaciones personales para solicitudes seleccionadas. Caducan a los siete días y requieren una sesión con el correo verificado correcto; conceden participación, sin administración. El enlace se copia desde el panel, sin envío de correo todavía. Cinco plazas totales, incluida administración. [Flujo y pruebas](docs/architecture/036-invitaciones-personales.md).

La home local incorpora solicitud de beta, ideas y consultas, explicación del sistema agéntico y testimonios moderados cuando existan opiniones autorizadas. MongoDB conserva las aportaciones y el espacio privado incluye revisión administrativa; seleccionar una candidatura aún no invita ni concede acceso. El laboratorio tiene 18 correos ES/EN, sin envío. [Beta colaborativa y límites](docs/architecture/035-beta-colaborativa.md).

Laboratorio local de correos: con `npm run beta`, abrir `/mail-preview` para revisar 18 plantillas ES/EN, formatos móvil/escritorio y texto plano. Datos ficticios, sin envíos ni conexión a un proveedor. Disponible solo desde el ordenador local. [Alcance y siguientes pasos](docs/architecture/034-correos-demo.md).

La entrada de la beta local (`npm run beta`, puerto 3001) tiene ahora una **home cinematográfica independiente**, carrusel de tecnologías y explicación del proceso. La acción principal es «Solicitar acceso»; «Entrar» lleva a `/sign-in`, el registro independiente está en `/sign-up` y la biblioteca privada en `/workspace`. Registro e invitación son pasos distintos. [Diseño y navegación](docs/architecture/033-home-y-acceso.md).

**De la idea a la pantalla. La dirección creativa sigue siendo tuya.**

[English](README.en.md) · [Memoria del proyecto](MEMORIA.md) · [Origen del proyecto](#por-qué-estoy-creando-tailorstudio) · [Puesta en marcha](#puesta-en-marcha) · [Autora y redes](#autora-y-redes)

**Proyecto personal de Araceli Fradejas Muñoz · Prototipo funcional v0.1.0**

## Por qué estoy creando tAilorStudio

Después de crear vídeos con inteligencia artificial para explicar y presentar mis proyectos, empecé a encontrarme con el mismo problema: cada pieza requería pasar por varias herramientas, rehacer indicaciones, coordinar recursos y ajustar el montaje. Podía contar lo que había construido, pero quería hacerlo con un acabado más profesional y un proceso más coherente.

De esa necesidad nace tAilorStudio. **Es una idea propia que estoy inventando, diseñando y construyendo a partir de mi experiencia**, para convertir una forma de explicar proyectos en una plataforma de producción audiovisual. No parte de un producto cerrado: voy definiendo qué necesita el estudio a medida que lo utilizo, pruebo resultados y decido qué merece la pena integrar.

Quiero poder desarrollar una idea, redactar el briefing, dirigir la imagen, preparar las escenas y combinar voz, música y movimiento en un mismo espacio. Conservar el control creativo y saber cuánto cuesta cada prueba forman parte del producto desde el principio.

El proyecto tiene como antecedente [Vídeos con avatares](https://github.com/AraceliFradejas/Videos-con-avatares), donde exploré la producción de explicaciones audiovisuales con IA. tAilorStudio abre una nueva etapa: construir mi propio estudio, con una interfaz editable y una evolución hacia una plataforma agéntica.

## Qué puedes hacer hoy

| Área | Funcionalidad disponible |
|---|---|
| Presentación | Home cinematográfica bilingüe, galería de pruebas y explicación del flujo; nuevo hero costero y película completa con sonido bajo demanda. |
| Interfaz | Castellano e inglés; apariencia clara, oscura o según el sistema, guardada en el navegador e independiente del idioma del proyecto. |
| Proyectos | Crear proyectos con objetivo, público, idioma y formato horizontal o vertical. |
| Preproducción agéntica | Piloto LangGraph con briefing, guion y dirección visual mediante Ollama, correcciones versionadas, avisos editoriales, mapa de estados reales y checkpoints SQLite y creación de un proyecto nuevo. Escenarios ficticios; producción supervisada posterior con autorización por operación. |
| Briefing | Preparar propuestas de briefing y escenas con Ollama; revisarlas antes de aplicarlas. |
| Escenas | Editar guion, locución, duración y dirección visual; reordenar escenas. |
| Corrección de un plano | Revisar cambios de dirección y crear una copia conservando el original, otros planos y audio. La imagen y el vídeo del plano corregido quedan pendientes; sin generación automática. [Alcance](docs/architecture/025-correccion-plano-copia.md). |
| Continuidad | Fichas textuales de personaje, escenario y objetos con historial y versiones vinculadas a cada plano. Avisos de actualización y composición del prompt con las fichas elegidas. No envía imágenes de referencia. [Alcance](docs/architecture/026-fichas-continuidad.md). |
| Revisión visual | Ver el plano y sus vecinos, anotar incidencias y guardar aceptación o cambios solicitados. La revisión queda desactualizada si cambia su base y avisa antes de exportar. [Alcance](docs/architecture/027-revision-visual-planos.md). |
| Diseño | Usar cinco composiciones, tres paletas y una línea de tiempo con vista previa animada. |
| Dirección de fotografía | Definir sujeto, acción, realismo, luz, encuadre, óptica de referencia y profundidad de campo. |
| Imágenes | Generar con OpenAI o Gemini, revisar candidatos, importar recursos propios y aplicarlos a una escena. |
| Movimiento | Comparar Gen-4 Turbo y Gen-4.5 de Runway desde una imagen generada y aplicada en la app; descargar o usar cada clip. |
| Audio | Generar voz Eleven v4 Turbo y música Eleven Music v2.5 vía Runway, escuchar candidatos y aplicarlos. También importar voz/música, mezclar volúmenes, fundidos y reducción musical durante la locución. |
| Ritmo de narración | Proponer duraciones por escena desde una pista aplicada, revisar, aplicar y deshacer. Reparto aproximado por texto, sin nuevas generaciones. |
| Exportación | MP4 local 1080p para hasta doce escenas cinematográficas, con títulos opcionales y mezcla; borrador WebM 720p para las otras composiciones. Hasta 120 segundos. |
| Guardado | Conservar proyectos en el navegador, imágenes en IndexedDB y trabajos y recursos generados en el servidor local. Descargar e importar el proyecto como JSON; la importación crea una copia y requiere los medios originales. |
| Producción navideña local | Pantalla específica para un cuento vertical de un minuto: continuidad de personaje, ocho planos, Arucci vía ElevenLabs, partitura original, versiones de voz y montaje con fundidos. Presupuesto independiente y revisión antes de animar; medios privados. [Arquitectura](docs/architecture/024-produccion-navidad.md). |
| Coste | Confirmar cada generación de pago y registrar reservas para imágenes y un presupuesto Runway compartido entre vídeo y audio, con límites adicionales de audio. |
| Reservas del recorrido | Resumen de operaciones supervisadas por resultado, medio y plano, audio compartido y descarga JSON sin prompts. Media de reserva por operación aceptada; cargos todavía sin conciliar. No agrega generaciones manuales ni Navidad. [Alcance](docs/architecture/028-reservas-resultados.md). |
| Trabajos manuales | Los nuevos envíos del editor registran proyecto y plano; voz y música son compartidas. «Reservas del proyecto» consulta y descarga sus registros, separados de los recorridos. No reasigna históricos sin atribución ni confirma facturas. [Alcance](docs/architecture/029-atribucion-manual.md). |
| Autorización manual | Imagen y comparación de vídeo requieren autorización de su solicitud actual; los cambios la invalidan y el envío la consume. Borrador de movimiento basado en la acción y cámara del plano. Control de interfaz, con límites de servidor independientes. [Alcance](docs/architecture/030-autorizacion-solicitud-manual.md). |
| Pendientes del proyecto | Resumen plegable de datos incompletos, medios y revisiones, con acceso al contexto. Las versiones nuevas de fichas son opcionales. [Alcance](docs/architecture/031-pendientes-proyecto.md). |

**El recorrido ya se ha probado con generación real de imágenes de OpenAI y Gemini, clips de Runway, una locución y música instrumental.** Los resultados se revisan antes de aplicarlos. Las pruebas de APIs en la suite automatizada usan respuestas simuladas y no consumen saldo.

## Una pieza completa creada en el estudio

[![Plano costero de Donde nacen las ideas, con luz de amanecer y una creadora frente al mar](studio/media/coastal-poster.jpg)](studio/media/donde-nacen-las-ideas.mp4)

[**Ver «Donde nacen las ideas» · MP4 de 15 segundos**](studio/media/donde-nacen-las-ideas.mp4). Combina imágenes nuevas de Gemini y OpenAI, movimiento Gen-4.5, locución y música generadas previamente, mezcla revisada y exportación desde la app a 720p. El hero utiliza el plano limpio sin sonido; «Ver película» abre el montaje completo bajo demanda.

La narración sigue siendo una pista continua y los textos se presentan por escena; esta demo no incorpora sincronización labial ni subtítulos alineados por palabra. [Proceso y comprobaciones de la pieza](docs/experiments/03-cinematica-musica.md).

## Hacia dónde quiero llevarlo

La visión es una plataforma que conecte briefing, guion, dirección visual, voz, música, animación y montaje, con propuestas estructuradas y decisiones creativas revisables.

El nombre **Agentic AI Production Studio** expresa esa dirección. Hoy existe un primer recorrido agéntico textual con tres especialistas y revisión humana; la orquestación completa de medios y sus guardarraíles sigue en desarrollo.

Las siguientes líneas de trabajo son:

- Conectar OpenAI, Gemini y Claude al flujo de briefing y revisión, además de Ollama.
- Sincronizar la narración por escena, alinear subtítulos y desarrollar un modo de persona hablando con sincronización labial. VoiceStudio queda como alternativa por evaluar.
- Profundizar la dirección musical y validar condiciones comerciales de los proveedores; mantener importación manual de Suno y otras fuentes.
- Evaluar HyperFrames de HeyGen y Remotion para el render y la exportación del montaje completo.
- Añadir subtítulos alineados, biblioteca de recursos, continuidad visual y mejores controles de evaluación y coste.
- Evolucionar la persistencia, la autenticación y los trabajos en segundo plano antes de convertirlo en una plataforma compartida.

Estas funciones son objetivos de desarrollo, no integraciones ya terminadas. El [borrador de diseño](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) conserva la visión original y sus hipótesis.

## Puesta en marcha

### Requisitos

- **Node.js 22 o superior** y npm.
- Un navegador moderno.
- **FFmpeg y FFprobe** en el PATH para convertir borradores a MP4; FFmpeg también normaliza resultados JPEG de Gemini. No son necesarios para abrir el editor o exportar WebM. La prueba de integración MP4 se omite si faltan.
- **Ollama**, opcional, con un modelo de texto instalado para generar briefings y afinar la dirección visual.
- Claves de API y acceso de facturación a los proveedores que quieras utilizar. No hacen falta para explorar el editor o importar recursos propios.

La aplicación usa HTML, CSS y módulos JavaScript con servidor Node.js. El piloto agéntico incorpora LangGraph y persistencia SQLite; instala las versiones fijadas con `npm ci`.

```bash
git clone https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio.git
cd tAilorStudio-Agentic-AI-Production-Studio
cp .env.example .env
npm ci
npm run dev
```

Abre **http://localhost:3000**. La home presenta el producto; el estudio está en **http://localhost:3000/studio**. El acceso sigue siendo local, sin autenticación. Para cambiar el puerto: `PORT=3001 npm run dev`.

Guarda las claves solo en `.env`, nunca en `.env.example`. Reinicia el servidor después de cambiar la configuración. Las claves permanecen en el servidor y no se envían al navegador. El archivo `.env`, los resultados y el entorno de modelos están excluidos de Git.

### Proveedores

| Proveedor | Uso actual | Configuración |
|---|---|---|
| Ollama | Briefings y dirección visual de texto. | Servicio local en `127.0.0.1:11434`; selección de un modelo instalado. |
| OpenAI | Imágenes; una imagen por solicitud en calidad baja. | `OPENAI_API_KEY`, `IMAGE_API_MODEL`. |
| Gemini | Imágenes a 1K; admite PNG y JPEG. | `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL`. |
| Runway | Vídeo Gen-4 y audio Eleven v4 Turbo / Eleven Music v2.5. Voz y música requieren límites de audio habilitados. | `RUNWAY_API_KEY`. |
| Claude / Anthropic | Verificación de acceso al catálogo; conexión al briefing pendiente. | `ANTHROPIC_API_KEY`. |

Los identificadores iniciales de modelos están en `.env.example`. La disponibilidad depende de cada cuenta y puede cambiar. Consultar el catálogo no confirma saldo ni permiso de generación. La facturación de API se gestiona por separado de las suscripciones de las aplicaciones de chat.

El selector de la cabecera cambia entre **Castellano / English**. No traduce los guiones ni cambia el idioma del proyecto.

En **Escenas → Imagen / IA**, prepara el prompt, elige el proveedor y pulsa **Comprobar conexiones**. Autoriza la generación, revisa el resultado y decide si quieres usarlo. La animación de Runway utiliza la imagen generada que esté aplicada a la escena.

### Probar el recorrido agéntico local

Abre un proyecto y entra en **Briefing → Equipo creativo · Piloto**. Conecta Ollama, selecciona un modelo instalado y un escenario ficticio, e inicia el recorrido. Revisa cada propuesta y aprueba para pasar al siguiente especialista. Al terminar, «Crear proyecto con la propuesta» añade una copia editable sin medios y conserva el original.

Los checkpoints están en `outputs/agentic/`, fuera de Git. No hacen falta claves de pago para este piloto. Se prueba el flujo y la recuperación; las propuestas de tu modelo local pueden necesitar corrección creativa.

Puedes usar **Corregir esta etapa** antes de aprobar: guarda versiones e historial sin repetir la llamada al modelo. Revisa los avisos editoriales y reconócelos si decides continuar. [Alcance y límites de las correcciones](docs/architecture/013-correcciones-calidad.md).

### Presupuesto de las pruebas

```dotenv
IMAGE_TOTAL_LIMIT_USD=1.00
RUNWAY_PROJECT_LIMIT_USD=1.00
RUNWAY_TOTAL_LIMIT_USD=1.00
AUDIO_TOTAL_LIMIT_USD=0.00
AUDIO_PROJECT_LIMIT_USD=0.00
```

- Cada intento de imagen de pago reserva **0,50 USD** del límite compartido entre OpenAI y Gemini.
- La comparación de Runway reserva **0,85 USD estimados**: dos clips de 5 segundos, según las tarifas consultadas el 19/12/2026.
- El audio está deshabilitado por presupuesto en el ejemplo. Al habilitarlo, cada trabajo reserva su estimación más 0,02 USD de margen y debe caber tanto en los límites de audio como en los de Runway.
- Los límites son acumulados en esta instalación y no se reinician mensualmente. `0` bloquea nuevas solicitudes del flujo correspondiente.
- Los intentos fallidos mantienen su reserva hasta comprobar el resultado y los cargos. No hay reintentos automáticos de generación.

**Son controles locales de reservas, no límites de facturación de las cuentas externas.** Las reservas de imágenes no son el precio exacto; las tarifas pueden cambiar y los impuestos no están incluidos. No se controla lo que se gasta fuera de tAilorStudio. Conserva los registros de `outputs/` para mantener el seguimiento del presupuesto.

Más información: [claves y presupuesto](docs/setup/PROVIDER_KEYS.md) · [comparación de vídeo](docs/setup/RUNWAY_COMPARISON.md).

## Cómo está construido

```mermaid
flowchart LR
    A[Briefing y dirección] --> B[Editor de escenas]
    O[Ollama local] --> A
    B --> C[Servidor Node.js]
    C --> D[OpenAI / Gemini: imágenes]
    D --> E[Revisión y aplicación]
    E --> F[Runway: clips]
    F --> G[Vista previa y montaje]
    B --> G
    H[Voz y música importadas o generadas] --> G
    C --> I[Trabajos y reservas locales]
```

#### Producción supervisada del recorrido

Al completar la preproducción, usa **Producción supervisada** para preparar imagen, voz, música o vídeo. Revisa el contenido y la reserva antes de autorizar cada envío. Los resultados requieren aceptación; el vídeo exige una imagen aceptada del mismo plano. En **Montar la pieza**, selecciona medios aceptados y crea una copia que abre la vista previa con imagen, vídeo y pistas elegidas. Puedes exportarla con el flujo WebM/MP4 existente. [Flujo, presupuestos y límites](docs/architecture/014-produccion-supervisada.md).

[Montaje revisado: diagrama, uso y limitaciones](docs/architecture/015-montaje-revisado.md). Conserva las duraciones del guion; no incluye alineación automática de locución ni sincronización labial.

### Equipo creativo en pantalla

En Briefing, el mapa del orquestador muestra al estratega de briefing, guionista y director visual. Distingue trabajo activo, revisión humana, etapas aprobadas, pendientes y detenidas. El movimiento solo acompaña ejecuciones activas; respeta movimiento reducido. Los envíos de medios activos se consultan automáticamente cada cuatro segundos mientras la pantalla está visible. «Actualizar resultados» permite consultarlos también manualmente. No hay porcentajes ni tiempos estimados inventados.

## Arquitectura agéntica que ya funciona

```mermaid
flowchart TD
    UI["Estudio: escenario ficticio revisado"] --> P["Servidor: contratos y política del piloto"]
    P --> O
    subgraph LG["LangGraph · recorrido implementado"]
        O["Orquestador: estado y transiciones"] --> B["Especialista de briefing"]
        B --> R1{"Revisión humana"}
        R1 -->|Aprobar| S["Especialista de guion"]
        S --> R2{"Revisión humana"}
        R2 -->|Aprobar| V["Especialista de dirección visual"]
        V --> R3{"Revisión humana"}
    end
    O <--> DB[("SQLite: checkpoints y registro")]
    L["Ollama: mismo modelo, tres roles"] -.-> B
    L -.-> S
    L -.-> V
    R3 -->|Aprobar| N["Nuevo proyecto editable sin medios"]
    R1 --> E1["Corrección humana versionada"] --> R1
    R2 --> E2["Corrección humana versionada"] --> R2
    R3 --> E3["Corrección humana versionada"] --> R3
    N --> MP["Preparar operación de medios"]
    MP --> A{"Revisar contenido, coste y versión"}
    A --> MB["Comprobar presupuesto y registrar envío"]
    MB --> AD["Adaptadores existentes: imagen, voz, música y vídeo"]
    AD --> MR{"Revisar resultado generado"}
    MR --> MA["Medios aceptados: vídeo requiere imagen del mismo plano"]
    MA --> AS["Elegir planos y pistas: crear copia de montaje"]
    AS --> PV["Vista previa, mezclador y exportación WebM / MP4"]
    MB <--> MDB[("SQLite: operaciones y reservas")]
    R1 -->|Detener| C["Recorrido cancelado"]
    R2 -->|Detener| C
    R3 -->|Detener| C
    classDef specialist fill:#272238,stroke:#bfa7f3,color:#f5f0ff
    class B,S,V specialist
```

El orquestador es código de control; los tres especialistas son llamadas separadas al modelo local. Cada aprobación queda vinculada a la etapa y su versión. Las flechas hacia «Aprobar» representan revisión, no avance automático. La política del piloto restringe escenarios y herramientas; **todavía no es una revisión multimodal contra deepfakes; las rutas manuales anteriores permanecen fuera del nuevo controlador**.

La evolución prevista añade especialistas de producción, audio, montaje y calidad, con controles de consentimiento, presupuesto y entrega en servidor. Está representada por separado en la [arquitectura objetivo](docs/product/ARQUITECTURA_AGENTICA.md) y en la [memoria](MEMORIA.md#62-arquitectura-objetivo-pendiente).

| Carpeta | Contenido |
|---|---|
| `studio/` | Interfaz, modelo de proyectos, composiciones, reproducción, audio y biblioteca del navegador. |
| `scripts/` | Servidor local, validación, adaptadores de proveedores y gestión de trabajos. |
| `tests/` | Pruebas de contratos, temporización, proveedores y compatibilidad de proyectos. |
| `docs/` | Decisiones de arquitectura, configuración e historial de experimentos. |
| `projects/first-motion/` | Briefing y manifiesto de una pieza piloto. |
| `outputs/` | Imágenes, vídeos y registros generados; excluidos de Git. |

Las decisiones de arquitectura y los experimentos tienen fecha: algunos describen etapas anteriores. SDXL y Stable Video Diffusion se evaluaron y después se desinstalaron. El flujo activo de imagen y vídeo utiliza API; Ollama se conserva para texto. El código experimental local queda desactivado y sus modelos no se distribuyen.

## Validación

```bash
npm run check
npm test
```

**147 pruebas superadas en la revisión de este primer prototipo.** Cubren validación de datos, recuperación de proyectos, cálculo temporal, audio, consentimiento, contratos de proveedores y compatibilidad con los recursos anteriores. Las pruebas no llaman a servicios de pago. No equivalen a validar todos los modelos ni todos los equipos.

## Límites actuales

- El piloto agéntico usa escenarios ficticios cerrados. Su validación estructural no certifica calidad creativa ni impide todos los deepfakes; las rutas manuales anteriores no pasan por el controlador de producción supervisada.

- Es un **prototipo personal local**, no un servicio multiusuario desplegado. El servidor escucha en `127.0.0.1`; no tiene autenticación para exposición pública.
- El editor trabaja con datos del navegador y origen actuales. El historial local permite recuperar proyectos como copia; las imágenes importadas siguen dependiendo de IndexedDB. El JSON descargado no incluye los medios. Se puede importar como copia desde Proyectos, pero requiere los recursos originales del navegador o servidor local.
- Los archivos de voz y música importados permanecen en memoria durante la sesión; deben seleccionarse de nuevo al recargar. Los generados y aplicados se recuperan del servidor local mediante sus referencias. Los ajustes sí se guardan. La reducción musical sigue la duración del archivo de voz, incluidos sus silencios.
- Vista previa permite **exportar un borrador WebM del montaje**, con composición simplificada a 720p, hasta 120 segundos y las pistas importadas o generadas que estén aplicadas a la mezcla. Requiere mantener la pestaña visible y no reproduce exactamente el diseño CSS. El render final profesional sigue pendiente. Tras la grabación, «Preparar MP4» convierte el borrador localmente y añade duración e índice de reproducción; requiere FFmpeg y FFprobe.
- Las muestras de Cristina y Aaron Abad permiten explorar voces de España sin generar audio nuevo. Su conexión a la síntesis aún está pendiente; elegir idioma español no garantiza acento peninsular.
- La narración por escena, los subtítulos alineados, las personas hablando y la orquestación completa siguen pendientes. VoiceStudio y HyperFrames son líneas de experimentación.
- No hay cancelación remota, conciliación automática de facturas ni garantía de coherencia de rostros entre planos. Un fallo de consulta no demuestra que la tarea remota se haya detenido.

El selector **Apariencia**, en el encabezado, permite elegir **Oscuro / Claro / Sistema**. La elección se comparte entre home y estudio; no cambia el diseño del vídeo. [Diseño y límites de la revisión de usabilidad](docs/architecture/016-apariencia-usabilidad.md).

En **Briefing → Mi idea** solo se muestran los campos esenciales; la ayuda y los ajustes se despliegan a petición. **Equipo creativo · Piloto** reúne el recorrido de agentes en una vista separada. [Simplificación del recorrido](docs/architecture/017-divulgacion-progresiva.md).

En Proyectos, cada tarjeta indica el siguiente paso y lo abre directamente: completar la idea, revisar una escena, añadir su imagen o revisar la pieza. Es una guía de navegación, no una certificación de calidad o disponibilidad de archivos. [Continuación contextual](docs/architecture/018-continuacion-contextual.md).

Antes de grabar el borrador, la exportación comprueba recursos aplicados y pistas cargadas. Los avisos de voz ausente, silenciada o demasiado larga requieren revisión; los archivos no disponibles ofrecen volver a su escena o audio. [Comprobación de exportación](docs/architecture/019-comprobacion-exportacion.md).

Puedes reutilizar imágenes y clips desde **Escenas → Imagen / IA → Usar imagen o clip guardado**, y pistas desde **Vista previa → Ajustar voz y música**. La biblioteca permite previsualizar y aplicar recursos existentes sin gasto de APIs, con deshacer de la última sustitución durante la sesión. [Biblioteca local](docs/architecture/020-biblioteca-local.md).

El indicador **Copia actualizada**, en el encabezado, abre el historial de proyectos del servidor local. Las copias se guardan en segundo plano y recuperar una versión crea un proyecto nuevo. No empaquetan los medios ni sustituyen una copia externa. [Historial y límites](docs/architecture/021-historial-proyectos.md).

## Documentación

- [Base privada de beta: Atlas, identidad, límites y configuración gratuita](docs/architecture/032-base-beta-privada.md).

- [Cierre del MVP local y requisitos de la beta privada](docs/product/BETA_PRIVADA.md).

- [Corto romántico 16:9: preproducción, primera versión aceptada y reservas](docs/experiments/04-romance-preproduccion.md).

- [Recorrido de corrección, continuidad, revisión y reservas](docs/product/RECORRIDO_REVISION.md).

- [Mi cuaderno de aplicación de cine con IA: revisión, propuestas y pendientes](docs/learning/JOBESCAPE_CINE.md).
- [Estrategia tras el aprendizaje: correcciones acotadas, continuidad y coste por pieza aceptada](docs/product/ESTRATEGIA_APRENDIZAJES.md).

- [Correcciones versionadas y revisión editorial](docs/architecture/013-correcciones-calidad.md).
- [Producción supervisada y presupuestos](docs/architecture/014-produccion-supervisada.md).
- [Montaje de medios aceptados](docs/architecture/015-montaje-revisado.md).

- [Primer piloto LangGraph: uso, persistencia, pruebas y límites](docs/architecture/012-piloto-langgraph.md).

- [Arquitectura propuesta: orquestador, especialistas y guardarraíles contra suplantación](docs/product/ARQUITECTURA_AGENTICA.md).

- [Primera pieza completa: imagen, movimiento, voz, música y MP4](docs/experiments/02-video-completo.md).
- [Nueva pieza cinematográfica y corrección de música](docs/experiments/03-cinematica-musica.md).

- [Ajuste revisable de tiempos a partir de la locución](docs/architecture/010-ritmo-narracion.md).

- [Memoria detallada: motivación, arquitectura, resultados, costes y evolución](MEMORIA.md).

- [Voz y música por API: integración, resultados y presupuesto](docs/architecture/009-voz-musica-api.md).
- [Siguiente flujo: narración sincronizada y personas hablando](docs/product/VOZ_SINCRONIZADA.md).

- [Conversión local a MP4 y comprobación audiovisual](docs/architecture/008-conversion-mp4.md).

- [Primera exportación WebM: uso, validación y límites](docs/architecture/007-exportacion-borrador.md).

- [Home cinematográfica y procedencia de recursos](docs/product/HOME_VISUAL.md).

- [Plan de plataforma: usuarios, correos, administración y monetización](docs/product/PLATAFORMA.md).

- [Visión y borrador de diseño](TAILORSTUDIO_V2_DRAFT_EXPANDED.md).
- [Decisión: prototipo local](docs/architecture/001-prototipo-local.md).
- [Interfaz bilingüe](docs/architecture/006-interfaz-bilingue.md).
- [Estudio visual](docs/architecture/002-estudio-visual.md).
- [Dirección de fotografía](docs/architecture/003-direccion-visual.md).
- [Generación desde la app](docs/architecture/004-generacion-en-la-app.md).
- [Primer experimento de imagen a vídeo — histórico](docs/architecture/005-imagen-a-video.md).
- [Experimento de voz y HyperFrames — pendiente](docs/experiments/01-voice-hyperframes.md).

La documentación técnica de trabajo está principalmente en español; este README está disponible en ambos idiomas.

La home incluye «Quiénes somos» y un pie compartido con contacto privado y enlaces a los perfiles de la autora. Los formularios conservan visibles el logo, el idioma y la apariencia durante el desplazamiento.

## Autora y redes

**© 2026 Araceli Fradejas Muñoz · tAilorStudio**

Idea, diseño, dirección creativa y desarrollo de este proyecto personal.

[GitHub](https://github.com/AraceliFradejas) · [LinkedIn](https://www.linkedin.com/in/araceli-fradejas-munoz-transformaciondigital/) · [X](https://twitter.com/AraceliFradejas) · [Medium](https://medium.com/@araceli.fradejas) · [YouTube](https://www.youtube.com/@AraceliFradejas)

Los nombres y modelos de terceros pertenecen a sus respectivos titulares. Su integración no implica afiliación. El uso de cada API, modelo y recurso está sujeto a sus condiciones y derechos aplicables.

### Exportación HD sin regenerar

En **Vista previa → Exportar vídeo**, los montajes de hasta doce escenas cinematográficas pueden renderizarse como MP4 1080p, con títulos opcionales, voz y música aplicadas. El progreso es real y el trabajo admite cancelación y consulta posterior. Revisa el MP4 terminado en el reproductor de la app y consulta renders anteriores antes de descargar. Requiere FFmpeg/FFprobe en el servidor local; no consume APIs. Las fuentes de menor resolución se amplían, sin recuperar detalle. [Recorrido y límites](docs/architecture/022-render-mp4-hd.md).

### Subtítulos editables

**Vista previa → Subtítulos** prepara un borrador SRT a partir de la locución y duración de cada escena. Puedes ajustar texto, inicio y fin antes de descargarlo, sin modificar el proyecto ni consumir APIs. Si hay un MP4 de la misma versión, revisa los subtítulos sobre el vídeo y escucha desde cada entrada. Revisa los tiempos escuchando la voz: no hay transcripción o alineación automática. **Guardar ajustes** permite retomarlos en este navegador y avisa si el guion, las duraciones o la voz generada han cambiado. Los borradores no se incluyen en el JSON del proyecto; descarga el SRT para conservar una copia externa. [Alcance](docs/architecture/023-subtitulos-srt.md).

En el editor de subtítulos, **Importar subtítulos SRT** permite recuperar archivos externos de hasta 50 entradas y 1 MB. Valida, aplica y revisa antes de guardar; puedes deshacer la importación durante la sesión.

En **Escenas y Vista previa → Pendientes del proyecto**, un panel plegable reúne los datos incompletos, medios sin aplicar y revisiones guardadas que requieren atención. Cada entrada abre su acción. Las versiones nuevas de fichas son opciones de continuidad; conservar una versión anterior es válido. El resumen no sustituye la revisión de archivos, sonido y resultado. [Alcance](docs/architecture/031-pendientes-proyecto.md).
