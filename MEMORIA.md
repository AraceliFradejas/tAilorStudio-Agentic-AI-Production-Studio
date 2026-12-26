# tAilorStudio · Memoria del proyecto

**De la idea a la pantalla. Mi dirección creativa guía el proceso.**

| Campo | Descripción |
| --- | --- |
| Autora y responsable | Araceli Fradejas Muñoz |
| Naturaleza | Proyecto personal de producción audiovisual con inteligencia artificial |
| Estado documentado | Prototipo local funcional v0.1.0, 21 de diciembre de 2026 |
| Repositorio | [tAilorStudio — Agentic AI Production Studio](https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio) |
| Antecedente independiente | [Vídeos con avatares](https://github.com/AraceliFradejas/Videos-con-avatares) |
| Tecnología actual | HTML, CSS, JavaScript modular, Node.js 22, APIs de generación y FFmpeg |
| Idiomas de interfaz | Castellano e inglés |
| Publicación | Código en GitHub; aplicación de uso local, sin servicio público multiusuario |

En esta memoria recojo mi motivación, las decisiones que he tomado y las evidencias del prototipo. Distingo las funcionalidades disponibles de las que todavía planteo como propuestas y enlazo los documentos técnicos en los que detallo cada experimento.

## 1. Origen y motivación

Al crear vídeos con IA para explicar mis proyectos, empecé a encontrar una dificultad recurrente: la idea podía estar clara, pero convertirla en una pieza audiovisual exigía recorrer herramientas distintas, volver a escribir instrucciones, descargar archivos y coordinar imagen, voz, música y montaje.

Quería mejorar tanto el acabado como el proceso. De ahí nace tAilorStudio: una idea propia que estoy definiendo desde mi experiencia como creadora y autora de proyectos. Mi objetivo es construir una plataforma en la que pueda desarrollar una explicación, dirigir su estética y revisar cada resultado sin perder el contexto de la pieza.

Tomo mi proyecto anterior, Vídeos con avatares, como antecedente de experimentación. He dado a tAilorStudio un repositorio y una evolución independientes porque quiero pasar de crear vídeos aislados a disponer de un estudio editable y, progresivamente, de una plataforma de producción.

## 2. Problema y propuesta de valor

Los generadores resuelven tareas concretas: producir una imagen, animar un plano o sintetizar una locución. La dificultad que quiero abordar está en conectar esas tareas con una intención narrativa y un resultado coherente.

Mi propuesta es conservar en un mismo proyecto el briefing, el público, el guion, las escenas, la dirección visual, los recursos, la mezcla y las decisiones de coste. El usuario revisa las propuestas antes de aplicarlas y autoriza cada generación facturable.

Quiero diferenciar el estudio acompañando la producción completa: ayudar a transformar una idea en escenas, mantener criterios visuales y narrativos y hacer comprensibles las decisiones. Reunir varias APIs, por sí solo, no constituye una ventaja suficiente.

Como primeros públicos posibles, considero a personas que explican proyectos técnicos, elaboran portfolios o preparan contenidos formativos. Son mis hipótesis iniciales; todavía no he validado el mercado, medido la adquisición ni estudiado la disposición a pagar.

## 3. Objetivos y alcance

Me he marcado estos objetivos para el prototipo:

- Convertir una idea en un proyecto estructurado, editable y comprensible.
- Experimentar con propuestas de briefing y dirección visual mediante un LLM local.
- Comparar resultados reales de proveedores sin automatizar decisiones creativas irreversibles.
- Integrar imagen, movimiento, voz y música con revisión previa.
- Obtener un borrador audiovisual descargable y conocer sus límites técnicos.
- Diseñar controles de presupuesto desde las primeras pruebas.
- Documentar una evolución viable hacia un producto compartido.

Con el nombre «Agentic AI Production Studio» expreso mi aspiración para el proyecto. La versión actual combina propuestas estructuradas y herramientas de generación; no implementa una orquestación autónoma completa ni garantiza continuidad narrativa o visual entre generaciones.

## 4. Evolución del proyecto

### 4.1 Del documento de visión al editor

En el [borrador original](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) recogí mi visión inicial. En el primer desarrollo la trasladé a proyectos y escenas editables, composiciones de motion graphics, paletas, temporización y reproducción. Así puedo construir y revisar una pieza antes de depender de servicios externos.

### 4.2 Dirección visual y pruebas locales

He incorporado campos para sujeto, acción, realismo, luz, encuadre, óptica de referencia y profundidad de campo. Ollama ayuda a redactar propuestas de texto; no genera imágenes en el flujo actual.

Probé SDXL y Stable Video Diffusion. La calidad y fluidez obtenidas no cumplían la aspiración del producto. Retiré sus pesos para recuperar aproximadamente 16,5 GB; el código experimental permanece desactivado. Esta decisión no demuestra que toda generación local sea inadecuada: describe la evaluación de esta instalación y estas pruebas.

### 4.3 Generación mediante APIs

Con OpenAI y Gemini obtuve imágenes que valoré mejor que las de las pruebas locales. Con Runway comparé dos modelos sobre una misma imagen y acción. Mantuve la revisión de candidatos y su aplicación explícita a cada escena.

Conservé temporalmente el primer clip de demostración como recordatorio de la calidad que quería mejorar. Tras producir «Donde nacen las ideas», elegí el nuevo plano costero como hero: se presenta limpio y silencioso, con la película completa de 15 segundos disponible bajo demanda con voz y música. La galería conserva sus pruebas editoriales anteriores.

### 4.4 Diseño, idiomas y presentación

He orientado el diseño hacia una interfaz oscura en grafito y lavanda, con castellano e inglés. En la home he incorporado hero cinematográfico, galería, presentación de integraciones, recorrido interactivo y guías introductorias. No simula registro, suscripciones ni un servicio público disponible.

### 4.5 Primer archivo audiovisual completo

Añadí una exportación de borrador WebM y una conversión local a MP4 para poder comprobar el montaje fuera del editor. La composición exportada es una interpretación simplificada de la vista previa, no un render idéntico ni el acabado profesional definitivo.

### 4.6 Voz, música y acento

Integré voz y música de ElevenLabs mediante Runway desde la propia aplicación. Autoricé una prueba con la que obtuve una locución y un instrumental de 15 segundos. Como quería una voz más castellana, incorporé muestras existentes de Cristina y Aaron Abad para escucharlas, sin otra generación facturable.

La conexión de estas voces concretas a síntesis sigue pendiente: no he tratado los identificadores de biblioteca como si fueran presets compatibles con la API directa. Seleccionar español no fija por sí solo el acento de España.

## 5. Funcionalidades disponibles

| Área | Comportamiento actual |
| --- | --- |
| Proyecto | Objetivo, público, idioma, formato horizontal o vertical y descarga JSON. |
| Briefing | Propuestas con Ollama, revisión, aplicación y posibilidad de deshacer. |
| Escenas | Edición de textos, narración, duración, orden y dirección visual. |
| Presentación | Cinco composiciones, tres paletas y línea temporal con vista previa animada. |
| Imagen | Importación propia o generación OpenAI/Gemini, candidato y aplicación a escena. |
| Movimiento | Comparación Gen-4 Turbo/Gen-4.5 desde una imagen generada aplicada. |
| Voz | Guion revisable, presets, idioma es/en y velocidad; candidato descargable y aplicable. |
| Música | Dirección textual, duración e instrumental solicitado; candidato descargable y aplicable. |
| Mezcla | Volumen, fundidos, repetición musical y reducción de música durante la pista de voz. |
| Exportación | MP4 1080p para hasta doce escenas cinematográficas; WebM 720p para otras composiciones. Máximo 120 s. |
| Idiomas | Interfaz ES/EN con preferencia persistida; no traduce el contenido del proyecto. |
| Costes | Consentimiento y reservas antes de enviar peticiones de generación. |

La narración aplicada empieza al inicio de la pieza. Un panel permite proponer duraciones por escena según el texto y la duración medida del audio, revisarlas, aplicarlas y deshacerlas. Es un reparto aproximado, sin detectar palabras ni silencios; no produce subtítulos alineados. Ver [decisión 010](docs/architecture/010-ritmo-narracion.md). La reducción musical sigue la duración de la pista de voz, incluidos sus silencios.

## 6. Arquitectura implementada

```mermaid
flowchart TD
    H[Home ES / EN] --> U[Estudio en el navegador]
    U --> P[Proyecto y escenas]
    P --> L[localStorage / IndexedDB]
    U --> S[Servidor local Node.js]
    S --> O[Ollama: texto]
    S --> I[OpenAI / Gemini: imagen]
    S --> R[Runway: vídeo, voz y música]
    S --> D[outputs: trabajos, medios y reservas]
    P --> V[Vista previa y mezcla]
    V --> W[Canvas / Web Audio / MediaRecorder]
    W --> E[Borrador WebM]
    E --> F[FFprobe / FFmpeg locales]
    F --> M[MP4 H.264 / AAC]
```

He construido el cliente con módulos JavaScript sin framework y el servidor con Node.js. Para el piloto agéntico he incorporado LangGraph y un checkpointer SQLite, con versiones fijadas en el lockfile. La ruta `/` presenta la home y `/studio` abre el editor.

Mantengo las claves de API en el servidor. Los adaptadores validan entradas, reservan presupuesto, envían la solicitud y conservan su estado. Los trabajos se consultan desde el cliente y los resultados se revisan antes de aplicarlos.

Los trabajos pendientes viven en este proceso Node y guardan metadatos en disco. Tras un reinicio se marcan como interrumpidos y no se vuelve a enviar automáticamente una generación. No existe todavía una cola distribuida con recuperación garantizada.

La conversión MP4 valida contenedor, pistas, dimensiones y duración; ejecuta herramientas con argumentos fijos, sin shell, con límites de tiempo y tamaño. Emplea archivos temporales y los limpia al terminar. Este diseño es local: no constituye un servicio público de conversión aislado para terceros.

### 6.1 Detalle agéntico implementado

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

El grafo coordina tres llamadas especializadas al mismo Ollama. Cada etapa tiene contrato propio y se pausa para revisión. SQLite conserva checkpoints y el registro de intentos; las aprobaciones se validan en servidor por etapa, versión de propuesta y versión del proyecto. Detener o fallar no desencadena un reintento automático. La preproducción entrega una copia editable sin medios. El controlador de producción supervisada conecta después operaciones aprobadas con los adaptadores existentes; el montaje reúne medios aceptados en otra copia y abre la vista previa. Conservo el proyecto original.

He definido un bloque de política del grafo que limita las inferencias a escenarios ficticios y texto local. Las correcciones incorporan confirmación humana de ficción; las operaciones de medios requieren autorizaciones propias fuera del grafo. No hay un clasificador multimodal ni una protección global contra suplantación en las APIs de medios. [Implementación y pruebas](docs/architecture/012-piloto-langgraph.md).

### 6.2 Arquitectura objetivo pendiente

**En este segundo diagrama presento mi propuesta de evolución.** Los bloques de trazo discontinuo no están conectados como especialistas del piloto actual. Las herramientas de generación y exportación ya se conectan mediante producción y montaje supervisados; siguen pendientes especialistas autónomos adicionales y una política global de identidad, consentimiento y revisión multimodal.

```mermaid
flowchart TD
    U["Usuario: objetivo, materiales y límites"] --> O["Orquestador: plan y versiones"]
    O --> T["Briefing, guion y dirección visual"]
    T -.-> PR["Especialista de producción: imagen y movimiento"]
    T -.-> AU["Especialista de voz y música"]
    PR -.-> G["Control del servidor: identidad, consentimiento y presupuesto"]
    AU -.-> G
    H["Revisión humana de la acción y su versión"] -.-> G
    G -.-> X["Ejecutor autorizado de herramientas"]
    X -.-> M["Especialista de montaje"]
    M -.-> Q["Calidad y revisión multimodal de seguridad"]
    Q -.-> F["Control previo a exportación y entrega privada"]
    H -.-> F
    D[("Estado, recursos privados y auditoría")]
    O <--> D
    classDef future fill:#20252d,stroke:#bfa7f3,stroke-dasharray:6 4,color:#f5f0ff
    class PR,AU,G,X,M,Q,F,D future
```

La política de seguridad y el ejecutor son componentes de servidor, separados de los LLM. El especialista de seguridad propone señales; no concede permisos ni puede anular bloqueos. El guardarraíl se vuelve a aplicar antes de llamar herramientas y antes de entregar el resultado. La revisión de una propuesta no sustituye el consentimiento ni autoriza gastos no aprobados.

Con esta separación busco mantener intención, coherencia, trazabilidad y control al corregir una escena sin rehacer toda la producción. La arquitectura objetivo necesita todavía implementación y evaluación; no garantiza impedir todos los deepfakes. [Responsabilidades y criterios por especialista](docs/product/ARQUITECTURA_AGENTICA.md).

## 7. Datos, persistencia y recuperación

| Dato | Ubicación y alcance |
| --- | --- |
| Proyectos y preferencias | localStorage del navegador y origen actuales. |
| Copias de proyectos | Versiones del JSON en SQLite local; no incluyen archivos de medios. |
| Imágenes importadas | IndexedDB del navegador. |
| Imágenes, vídeos y audios generados | Disco del servidor local, dentro de `outputs/`. |
| Candidatos y audios generados aplicados | Referencias a trabajos guardadas en el proyecto. |
| Audio importado manualmente | Memoria de la sesión; debe seleccionarse tras recargar. |
| Exportaciones | Descarga del usuario; renders HD y metadatos privados en outputs/renders; temporales eliminados. |
| Claves | `.env` local, excluido del repositorio. |

Todavía no empaqueto los medios en el JSON descargado. La importación desde Proyectos valida el archivo y crea una copia con identificadores nuevos; sigue necesitando los recursos originales. No es una copia de seguridad completa. Cambiar navegador, origen o instalación puede dejar referencias sin recursos. Los registros de `outputs/` también sostienen la contabilidad local: borrarlos rompe ese seguimiento acumulado.

## 8. Proveedores y decisiones de integración

| Proveedor | Uso implementado | Pendiente o condición |
| --- | --- | --- |
| Ollama | Briefing y dirección visual textual. | Rendimiento y calidad dependen del modelo local. |
| OpenAI | Generación de imagen. | Briefing y revisión mediante API aún pendientes. |
| Gemini | Generación de imagen y normalización de PNG/JPEG. | Disponibilidad dependiente de cuenta/modelo. |
| Runway | Comparación de vídeo y generación de audio ElevenLabs. | Sin cancelación remota ni sincronización labial integrada. |
| Anthropic | Comprobación de acceso al catálogo. | No conectado todavía al briefing. |
| Suno | Importación manual de música producida fuera del estudio. | Sin backend Suno integrado. |

Mantengo VoiceStudio, HeyGen HyperFrames y Remotion como líneas de evaluación, sin presentarlos como integraciones terminadas. Para seleccionarlos tendré en cuenta calidad, coste, licencia, facilidad de revisión y capacidad de render.

## 9. Presupuesto y control del gasto

Mi prioridad es obtener calidad con un coste controlado. Distingo tres conceptos: presupuesto autorizado, reserva local y cargo real del proveedor. Una reserva conservadora no equivale a una factura.

- Imagen: cada intento reserva 0,50 USD del límite compartido de OpenAI y Gemini.
- Comparación de vídeo: reserva estimada de 0,85 USD para dos clips de cinco segundos, según las tarifas consultadas para la prueba.
- Audio: estimación por caracteres o duración más 0,02 USD de margen por trabajo.
- Voz y música deben caber tanto en sus límites específicos como en el presupuesto compartido de Runway.
- Una cola protege reservas concurrentes dentro del proceso local; no es un sistema contable distribuido.
- Los fallos conservan su reserva hasta comprobar resultados y posibles cargos. No hay reintentos automáticos de generación.

En la prueba de audio autoricé un máximo adicional de 0,10 USD. La voz reservó 0,03 USD y la música 0,07 USD. La estimación por tarifas sumó 0,06 USD; no lo presento como cargo facturado confirmado. El acumulado reservado de Runway quedó en 0,95 de 1 USD.

He dejado los límites de audio a cero en `.env.example`. Las pruebas automatizadas no llaman a servicios de pago. Los controles de esta aplicación no restringen gastos hechos directamente en las cuentas externas ni sustituyen sus herramientas de facturación.

## 10. Evidencias y validación

### 10.1 Comprobaciones automatizadas

```bash
npm run check
npm test
```

He comprobado esta versión con 157 pruebas: modelo de proyecto, recuperación, temporización, audio, consentimiento, contratos de proveedores, reservas, exportación y conversión. En estas pruebas simulo las respuestas de los proveedores externos. La integración MP4 usa FFmpeg local y se omite si no está instalado; la he ejecutado correctamente en mi equipo de desarrollo.

Estos controles verifican contratos y comportamientos concretos. No acreditan la calidad creativa de todos los modelos ni compatibilidad universal entre navegadores y dispositivos.

### 10.2 Pruebas manuales registradas

| Prueba | Evidencia y límite |
| --- | --- |
| Imágenes | Generaciones reales OpenAI y Gemini revisadas en la app; valoré la mejora frente al experimento local. |
| Movimiento | Dos clips Runway de aproximadamente 5,04 s, 1280 × 720 y 24 fps; la fluidez y el origen visual siguen condicionando el resultado. |
| WebM | Exportación real de escenas y mezcla; cancelación y mantenimiento de la pestaña visible. |
| MP4 | Archivo vertical de 720 × 1280, H.264/AAC, 24 fps y 8,022 s; comprobación de cambio de fotogramas y dos pistas mezcladas mediante tonos de prueba. |
| Voz | MP3 mono, 44,1 kHz, 11,44 s; candidato conservado sin aplicación automática. |
| Música | MP3 estéreo, 44,1 kHz, 15,0465 s; candidato conservado sin aplicación automática. |
| Recuperación | Candidatos de audio y sus textos restaurados tras recarga; cambio ES/EN/ES sin perder contenido. |
| Muestras castellanas | Reproducción de muestra pública de Cristina en Chrome; muestra de Aaron disponible para elección. Sin nueva síntesis. |
| Servidor | Rangos HTTP para medios y rechazo de solicitudes inválidas o de origen ajeno en las comprobaciones realizadas. |

Primero probé la exportación con mezcla usando audio importado de prueba. Después completé «Ideas que cobran vida»: tres escenas (5 + 5 + 2 s), imágenes OpenAI/Gemini, clip Runway y voz/música generadas previamente, restauradas tras recarga. Exporté desde la app un WebM y obtuve un MP4 de 12,033 s, H.264/AAC, 1280 × 720 y 24 fps. Ver [prueba completa](docs/experiments/02-video-completo.md). La escucha creativa de pronunciación, timbre y música corresponde a la revisión humana; la comprobación de formato o reproducción no demuestra calidad perceptual.

Los detalles están en las decisiones [007](docs/architecture/007-exportacion-borrador.md), [008](docs/architecture/008-conversion-mp4.md) y [009](docs/architecture/009-voz-musica-api.md).

### 10.3 Segunda pieza y corrección de música

Quise una propuesta más cinematográfica y autoricé hasta 2 USD adicionales reutilizando el audio. Generé dos imágenes nuevas y dos variantes de movimiento; el montaje final usa Gen-4.5, voz al 70 % y música al 85 % sin reducción automática. Exporté «Donde nacen las ideas» desde la app a MP4, con una duración de 15,041 s. Comprobé la música frente al original en el tramo sin locución; reservas nuevas de 1,85 USD, no factura confirmada. Ver [experimento 03](docs/experiments/03-cinematica-musica.md).

## 11. Seguridad, privacidad y derechos

El servidor escucha en `127.0.0.1`, valida origen y utiliza una lista explícita de archivos públicos. `.env`, `outputs/`, entornos y registros privados quedan excluidos de Git. Las claves no se entregan al navegador. Estas medidas no sustituyen autenticación, permisos por usuario ni aislamiento de trabajos para un despliegue público.

Cuando genero medios, envío a los proveedores los textos, opciones y recursos que requiere cada flujo. Los textos y resultados pueden quedar guardados localmente. Antes de trabajar con datos sensibles o de terceros tendré que concretar consentimiento, retención y condiciones aplicables.

Los siete recursos seleccionados de `studio/media/` tienen procedencia documentada en [HOME_VISUAL.md](docs/product/HOME_VISUAL.md). Las muestras de voces son URLs públicas del catálogo y se cargan al solicitar reproducción; no se clonan voces ni se distribuyen sus archivos en el repositorio.

Antes de comercializar comprobaré derechos de imagen, música, voces, distribución y condiciones de intermediación. Tener una API disponible no autoriza automáticamente a revender un servicio. Las referencias de terceros mantienen sus titulares y no implican afiliación. Esta memoria no concede una licencia general sobre el código o los recursos.

## 12. Plataforma futura y modelo de producto

En mi [plan de plataforma](docs/product/PLATAFORMA.md) propongo una home pública y un estudio privado. Next.js/Vercel, MongoDB Atlas, autenticación gestionada, almacenamiento privado y trabajos duraderos son candidatos de arquitectura, no infraestructura ya construida.

Quiero que el sistema contemple registro, verificación de correo, recuperación de contraseña, propiedad de proyectos y roles. La administración necesitará consultar usuarios, peticiones, errores, consumo y auditoría, con controles de acceso en el servidor.

He previsto correos de registro, bienvenida, seguridad, trabajo listo, pagos, fallos de cobro, saldo, cancelación y eliminación de cuenta. Distinguiré la baja de suscripción del borrado de cuenta, separaré el marketing de las comunicaciones transaccionales y evitaré duplicidades con los proveedores de identidad o pagos.

Mi estrategia inicial es una demostración pública ya renderizada y una beta privada con invitaciones y límites pequeños. Evaluaré los créditos prepago después de medir costes reales. Todavía no he implementado cobros ni he prometido un vídeo gratuito por registro.

## 13. Limitaciones actuales

- Todavía no he implementado usuarios, autenticación, MongoDB, administración, pagos ni correos transaccionales.
- No he preparado un despliegue multiusuario que permita atender peticiones públicas con mis claves.
- Mantengo la persistencia repartida entre navegador y disco local. Dispongo de respaldo local específico para la película navideña; todavía me falta una recuperación general que empaquete los medios de cualquier proyecto.
- El render WebM es simplificado, requiere tiempo real y pestaña visible; no reproduce exactamente el CSS.
- Falta sincronización por escena, subtitulado alineado y personas hablando con labios sincronizados.
- El hero ya usa el nuevo plano costero; el render final fiel al diseño del estudio y la continuidad visual entre planos siguen necesitando mejoras.
- He integrado Arucci mediante ElevenLabs para la producción navideña; las muestras de Cristina y Aaron siguen sin una ruta de síntesis propia.
- No hay cancelación remota ni conciliación automática de cargos; un fallo de consulta no detiene necesariamente el trabajo del proveedor.
- La calidad visual no es determinista y la continuidad de personas entre planos no está garantizada.
- La evaluación móvil física, accesibilidad completa y rendimiento entre equipos todavía necesitan trabajo específico.

## 14. Hitos y criterios de aceptación

He utilizado estos hitos para orientar el desarrollo. Con la producción navideña ya he cerrado una pieza de un minuto con Arucci y la he revisado en reproducción; mantengo pendientes la sincronización fina, la base multiusuario y la monetización.

| Prioridad | Trabajo | Resultado que permitiría darlo por completado |
| --- | --- | --- |
| 1 | Cerrar una pieza de principio a fin | Revisar, aplicar, recuperar y exportar imagen, clip, voz y música reales sin perder recursos; escuchar y ver el archivo final. |
| 2 | Voz castellana y narración por escena | Ruta oficial compatible, voz elegida por escucha, duración medida y propuesta de ajuste temporal revisable. |
| 3 | Subtítulos y persona hablando | Texto alineado verificable y prueba separada de sincronización labial, con consentimiento y presupuesto propios. |
| 4 | Mejorar demo y render | Hero costero actualizado; siguiente objetivo: render reproducible con composición fiel al estudio. |
| 5 | Base multiusuario | Identidad, permisos, almacenamiento privado, cola duradera y reservas atómicas antes de abrir acceso. |
| 6 | Beta y monetización | Medir coste por pieza, calidad y fallos; después validar créditos, pagos y comunicaciones. |

Quiero aprovechar las clases de Jobescape para definir preguntas de briefing, guías y rúbricas propias. Revisaré los módulos relevantes sin dar por completadas clases que no haya revisado ni copiar o redistribuir material del curso.

### Prioridad tras la revisión del hero

Ya he incorporado el nuevo hero costero y la película con sonido bajo demanda a la home. Planteé como siguiente fase preparar el acceso privado: identidad y recuperación de contraseña, proyectos con propiedad y almacenamiento en servidor, y administración de trabajos y límites por usuario. El despliegue, las cuentas y los pagos siguen sin implementar; la beta deberá validar costes antes de abrir la contratación. La mejora del render y del ajuste audiovisual continúa como línea técnica paralela.

### Revisión del 21/12/2026 · Núcleo agéntico y prevención de suplantación

Planteé especialistas por etapa coordinados por un orquestador como parte central del valor de mi producto. Documenté responsabilidades, artefactos versionados, permisos mínimos, revisión humana, presupuestos y un control de políticas independiente de los modelos. Para la primera beta propongo identidad sintética ficticia y voces de catálogo, sin clonación de voces o rostros reales. La primera implementación propuesta coordina briefing, guion y dirección visual con Ollama, sin gasto nuevo de medios. Es diseño pendiente de implementación y evaluación, no protección contra deepfakes ya disponible. Ver [arquitectura agéntica](docs/product/ARQUITECTURA_AGENTICA.md).

### Selección del motor · Investigación inicial

Antes de implementar el núcleo investigué Jaato y LangGraph. En esa evaluación me incliné provisionalmente por LangGraph JavaScript por su integración con Node y las etapas con revisión. Mantuve Jaato como candidato con un runtime Python separado y cliente TypeScript. En ese momento no había instalado paquetes ni ejecutado una comparativa. Véase [evaluación y prueba de selección](docs/architecture/011-evaluacion-framework-agentico.md).

### Primer piloto implementado · LangGraph y SQLite

Elegí LangGraph JavaScript e implementé un recorrido local real: briefing, guion y dirección visual, con revisión entre etapas y checkpoints SQLite. Añadí diez pruebas y ejecuté tres inferencias reales con Qwen en Ollama desde la app; recuperé el guion tras reiniciar sin regenerarlo. Creé un nuevo borrador de tres escenas, conservando los siete proyectos anteriores. La calidad creativa del primer resultado necesita corrección: validar esquemas no acredita una buena narración o continuidad. El piloto solo admite escenarios ficticios predefinidos y no ejecuta herramientas de medios ni protección global contra suplantación. Véase [arquitectura 012](docs/architecture/012-piloto-langgraph.md).

## 15. Aprendizajes

He aprendido que la calidad del recurso de origen condiciona el movimiento: animar una imagen insuficiente no resuelve sus defectos. También he comprobado la diferencia entre animar el encuadre y generar el movimiento natural de una persona.

Durante el desarrollo he aprendido la importancia de conservar contexto entre pasos, separar candidato de recurso aplicado y verificar una pieza exportada además de la vista previa. La disponibilidad técnica de un proveedor no garantiza acento, licencia comercial, coste final o calidad narrativa.

Quiero consolidar el recorrido completo antes de ampliar el número de proveedores o abrir el acceso. El valor del estudio dependerá de que ayude a producir piezas mejores con decisiones claras y costes previsibles.

## 16. Documentación y referencias

- [README en castellano](README.md) y [README in English](README.en.md): instalación y resumen funcional.
- [Visión inicial](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) y [plan de plataforma](docs/product/PLATAFORMA.md).
- [Claves y presupuestos](docs/setup/PROVIDER_KEYS.md).
- [Home y recursos](docs/product/HOME_VISUAL.md).
- [Exportación WebM](docs/architecture/007-exportacion-borrador.md), [MP4](docs/architecture/008-conversion-mp4.md) y [audio](docs/architecture/009-voz-musica-api.md).
- [Narración y sincronización labial previstas](docs/product/VOZ_SINCRONIZADA.md).
- [Documentación oficial Runway](https://docs.dev.runwayml.com/api.md) y [tarifas de referencia](https://docs.dev.runwayml.com/guides/pricing/).
- [Idioma y acento en ElevenLabs](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-i-select-the-language-and-accent) y [condiciones de Eleven Music](https://elevenlabs.io/music-terms).

He reunido estas referencias a partir de las consultas registradas durante el desarrollo. Como los modelos, precios y condiciones pueden cambiar, volveré a verificarlos antes de incorporar nuevas integraciones o comercializar el producto.

## 17. Autora y contacto

**© 2026 Araceli Fradejas Muñoz · tAilorStudio**

Soy la autora y responsable de la idea, el diseño, la dirección creativa y el desarrollo de este proyecto personal.

[GitHub](https://github.com/AraceliFradejas) · [LinkedIn](https://www.linkedin.com/in/araceli-fradejas-munoz-transformaciondigital/) · [X](https://twitter.com/AraceliFradejas) · [Medium](https://medium.com/@araceli.fradejas) · [YouTube](https://www.youtube.com/@AraceliFradejas)

## 18. Diario de desarrollo y comprobaciones

En este diario recojo los incrementos en el orden en que los fui incorporando. Los recuentos de pruebas y las tareas pendientes de cada entrada corresponden a ese momento del desarrollo.

### Correcciones y revisión editorial del piloto

Añadí formularios de corrección por etapa pendiente, historial persistente y restauración como nueva versión, sin repetir llamadas al modelo. Los avisos editoriales requieren reconocimiento cuando existen; no son moderación ni garantía de calidad. En ese incremento la suite alcanzó 93 pruebas. En Chrome guardé y recuperé tras recargar la versión 2 de un briefing generado con Qwen local, conservando el proyecto original y sin gasto de APIs. El recorrido queda pendiente de revisión. [Diseño y límites](docs/architecture/013-correcciones-calidad.md).

### Producción supervisada conectada al recorrido

Conecté los adaptadores existentes de imagen, voz, música y comparación de vídeo al recorrido aprobado, mediante operaciones persistentes con revisión de contenido, autorización de coste y límite acumulado. El vídeo depende de una imagen aceptada; no hay continuación automática ni reintentos de envíos inciertos. En ese incremento la suite alcanzó 99 pruebas. En Chrome comprobé la preparación sin gasto y el bloqueo sin autorización. No generé medios nuevos en ese incremento. Implementé la incorporación al proyecto en el incremento siguiente; el render profesional sigue pendiente. [Arquitectura 014 y diagrama](docs/architecture/014-produccion-supervisada.md).

### Montaje de medios aceptados

He conectado la producción supervisada con la creación de una copia que reúne la imagen elegida por plano, las variantes de vídeo y las pistas opcionales. Valida origen, versiones y archivos; abre la vista previa y conecta el mezclador para usar la exportación existente. Conserva el guion y sus duraciones. En ese incremento la suite alcanzó 105 pruebas; en Chrome comprobé el bloqueo cuando faltan imágenes. No generé nuevos medios ni exporté otra película completa en ese incremento. La sincronización fina de voz y el lipsync siguen pendientes. [Arquitectura 015](docs/architecture/015-montaje-revisado.md).

### Mapa visual del equipo creativo

Añadí un mapa de preproducción con orquestador y tres especialistas, conectores, estados textuales y contador de etapas aprobadas. El trabajo activo usa un pulso violeta; la revisión humana es ámbar y las aprobaciones verdes. No se animan etapas pendientes ni se muestran porcentajes de progreso. La pérdida de consulta detiene la animación y señala el estado sin actualizar. Compatible con movimiento reducido y etiquetas ES/EN. En Chrome comprobé el diseño y los estados pendientes de revisión en ambos idiomas; verifiqué las ramas de ejecución, parada y desconexión con datos de estado, sin nuevas inferencias ni gasto. Los medios conservan su actualización explícita.

### Simulación visual del recorrido

Añadí una demostración de siete estados con reproducción, pausa y avance manual. Usa datos ilustrativos solo en memoria: no llama a modelos ni APIs de medios, no aprueba propuestas reales y no guarda cambios en proyectos. En Chrome comprobé el inicio y el relevo visual del briefing al guionista.

### Seguimiento automático de medios

He añadido consultas cada cuatro segundos para seguir los envíos activos desde la pantalla de producción visible. Se reemplazan solo las tarjetas cuyo contenido cambia y el resumen del equipo; los controles de montaje y reproductores sin cambios se conservan. Las selecciones de campos se recuperan también tras una acción manual; las casillas de autorización requieren nueva confirmación. El seguimiento se detiene al terminar, salir o fallar la conexión. Una acción humana invalida consultas pendientes para evitar que una respuesta antigua sobrescriba su revisión. Tres pruebas simuladas verifican actualización sin reconstrucción de formularios, respuesta tardía y desconexión. Total: 108 pruebas. No generé medios nuevos en ese incremento.

### Retirada de la simulación visual

Decidí retirar la demostración temporal y eliminé sus botones, temporizador, estados ficticios, estilos y traducciones. El mapa queda vinculado exclusivamente a recorridos y trabajos reales: anima tareas activas y se detiene durante revisión, finalización o pérdida de conexión.

### Consolidación para GitHub · 21/12/2026

En este incremento reuní corrección versionada y avisos editoriales, operaciones de producción con autorización y reserva por envío, montaje de medios aceptados, mapa del equipo basado en ejecución real y consulta automática de trabajos sin perder selecciones. Retiré la simulación temporal y actualicé los README ES/EN y los diagramas. En ese momento la suite alcanzaba 108 pruebas. No realicé generaciones facturables en ese incremento; la nueva prueba audiovisual completa, alineación fina de voz, lip sync, cuentas y despliegue público siguen pendientes.

### Apariencia configurable y jerarquía de proyectos

Añadí temas claro, oscuro y según el sistema, con elección persistente y compartida entre home y estudio. El lienzo del vídeo conserva su dirección artística. La importación JSON pasa a un desplegable secundario para priorizar crear y continuar proyectos. En Chrome comprobé ambos temas, el briefing y la persistencia al navegar. Verifiqué la opción Sistema y la sincronización entre pestañas en un entorno simulado. No lo considero una evaluación con usuarios ni una auditoría completa de accesibilidad. Véase [arquitectura 016](docs/architecture/016-apariencia-usabilidad.md).

### Simplificación por tarea

Separé el briefing en Mi idea y Equipo creativo · Piloto. La vista inicial contiene tres campos y una acción para continuar; formato, idioma y ayuda permanecen accesibles bajo desplegables. Los agentes muestran abierta solo la propuesta actual y conservan el mapa real. El contenido y coste de cada operación siguen visibles, con JSON técnico plegado. El montaje espera a contar con imágenes aceptadas y los controles de audio se despliegan desde la vista previa. Comprobé en Chrome ambas vistas de Briefing sin llamadas de pago. [Arquitectura 017](docs/architecture/017-divulgacion-progresiva.md).

### Continuación contextual de proyectos

Adapté las tarjetas y la acción principal para que muestren el siguiente paso según el contenido del proyecto. Se abre la pantalla y, si corresponde, la escena y el inspector pendientes, en lugar de comenzar siempre por el mismo punto. La guía admite piezas gráficas y silenciosas; no regenera ni modifica contenido y no sustituye la revisión audiovisual. En Chrome comprobé las rutas a un briefing incompleto y a la vista previa de una pieza existente. Cuatro pruebas nuevas elevan el total a 112. [Arquitectura 018](docs/architecture/018-continuacion-contextual.md).

### Comprobación de exportación y validación audiovisual

Añadí una comprobación de recursos, pistas y duración antes de grabar la exportación. Las consultas HEAD al servidor verifican metadatos y archivos sin llamar a proveedores ni leer bytes completos. Se ofrecen acciones para corregir y avisos explícitos para locución ausente, silenciada o demasiado larga. Nueve pruebas nuevas elevan el total a 121. En Chrome volví a exportar Donde nacen las ideas con sus medios existentes: WebM completado y conversión MP4 completada, con enlaces de descarga disponibles en el diálogo. No generé recursos nuevos ni consumí APIs en esa revisión. La prueba de una nueva pieza desde el recorrido de producción supervisada sigue pendiente. [Arquitectura 019](docs/architecture/019-comprobacion-exportacion.md).

### Biblioteca de recursos generados

Añadí una biblioteca contextual de imágenes, clips, locuciones y música guardados en el servidor local. Solo muestra trabajos completados con archivo disponible; conserva las referencias originales, sin regenerar ni alterar reservas. Se previsualiza antes de aplicar y se puede deshacer la última sustitución durante la sesión. La generación nueva de audio queda plegada para priorizar reutilizar e importar. Cinco pruebas nuevas elevan el total a 126. En Chrome comprobé las cuatro categorías, apliqué una imagen y una locución y deshice ambas sustituciones, conservando el guion y las duraciones. La exportación previa permanece disponible en otra pestaña. [Arquitectura 020](docs/architecture/020-biblioteca-local.md).

### Copias locales de proyectos e historial recuperable

Añadí persistencia de versiones inmutables en SQLite local, independiente de los checkpoints agénticos. El editor conserva su guardado del navegador y agrupa copias automáticas, con revisión base para no sobrescribir otra pestaña. El encabezado muestra estado y abre el historial. Recuperar crea otra copia y vuelve a cargar referencias y pistas disponibles. Las nueve pruebas nuevas elevan el total a 135. En Chrome copié los ocho proyectos y recuperé Donde nacen las ideas como noveno proyecto, conservando el original y sus medios aplicados. No generé recursos nuevos en esa revisión. Los archivos no se empaquetan y todavía no hay cuentas, propiedad multiusuario ni copia externa. [Arquitectura 021](docs/architecture/021-historial-proyectos.md).

### Render MP4 HD local · 21/12/2026

Incorporé el render 1080p/24 fps de hasta doce escenas cinematográficas, conservando duraciones, encuadre y mezcla, con títulos opcionales dibujados como PNG en el navegador. El servidor compone mediante FFmpeg, verifica el archivo con FFprobe y conserva estado, progreso real y descarga; permite cancelar, consultar al reabrir e identificar trabajos interrumpidos sin repetirlos. El borrador WebM continúa para composiciones gráficas. Cuatro pruebas nuevas elevan el total a 139. En Chrome exporté y descargué Donde nacen las ideas: 15 s, 360 fotogramas, H.264 1920 × 1080, AAC, 9.404.849 bytes. Revisé un fotograma con títulos del plano central. Sin llamadas de pago. La ampliación no mejora el detalle de las fuentes; siguen pendientes subtítulos alineados, transiciones, lip sync, cuentas y render distribuido. [Arquitectura 022](docs/architecture/022-render-mp4-hd.md).

### Revisión del MP4 en la app

Añadí un reproductor al diálogo de exportación para revisar el archivo final antes de descargarlo. Al reabrir muestra el último render completado y permite consultar los anteriores, con fecha, duración, resolución y estado de títulos. Advierte si el archivo pertenece a una versión anterior del proyecto. Sin reproducción automática; cambiar o cerrar detiene el vídeo. La ruta de previsualización mantiene rangos y descarga separada. En Chrome comprobé la reproducción y la búsqueda hasta el plano final de Donde nacen las ideas reutilizando su MP4. Comprobación sintáctica y 139 pruebas correctas. Sin nuevas generaciones ni cargos.

### Subtítulos SRT revisables

Añadí Vista previa → Subtítulos: borrador por escena con texto de locución y tiempos editables en segundos con precisión de milisegundos. Los huecos sin locución se conservan; se rechazan textos vacíos, intervalos invertidos, solapados o fuera de montaje. El SRT usa UTF-8 y tiempos estándar. Se escapan etiquetas y colapsan controles para evitar bloques ajenos al texto. El proyecto no cambia y los ajustes solo duran mientras el diálogo permanece abierto. No hay reconocimiento de voz, alineación por palabra, inserción en MP4 ni aplicación a renders históricos. En Chrome comprobé la descarga SRT de Donde nacen las ideas, con tres entradas y 274 bytes. Tres pruebas nuevas elevan el total a 142; sin nuevas generaciones ni cargos. [Arquitectura 023](docs/architecture/023-subtitulos-srt.md).

### Previsualización de subtítulos sobre el render

Conecté el diálogo de subtítulos con la búsqueda de un MP4 completado de la misma versión y duración; si no existe mantiene la descarga sin mezclar otro guion. Se muestran entradas mediante TextTrack/VTTCue, con actualización explícita y reproducción desde el inicio de cada entrada. Editar invalida la pista anterior y la descarga; cerrar detiene vídeo y consulta. Los renders con texto incrustado muestran un aviso de duplicación. Corregí una interferencia de campos que escribía metadatos del proyecto al editar el diálogo, aislándolos del guardado general. La prueba adicional de correspondencia de versiones eleva el total a 143. En Chrome comprobé los subtítulos sobre el vídeo y la reproducción desde una entrada. Reutilicé los medios y el render local, sin generación facturable.

Para cerrar la revisión comprobé el render local sin títulos de la copia recuperada, los subtítulos visibles durante la reproducción y la coincidencia de versión al reabrir tras editar, sin escribir en el proyecto. Mantuve separados el montaje y la descarga de SRT.

### Borradores de subtítulos guardados en navegador

Incorporé la opción «Guardar ajustes» y la recuperación al reabrir, ambas independientes del proyecto y del render. La base incluye guion, orden, duraciones, idioma y referencia de voz generada; si cambia se ofrece un borrador nuevo con aviso antes de sustituir el anterior. Se comprueba el registro previo para detectar conflictos habituales entre ventanas; no es una transacción entre pestañas. Se conservan datos dañados y se muestran errores de cuota con alternativa de descargar SRT. Máximo 50 proyectos y 2 MiB. No se incluyen borradores en el JSON o historial del proyecto, y sustituir voz importada exige revisión manual. Dos pruebas elevan el total a 145. En Chrome recuperé el ajuste de 3,95 s al reabrir y restauré los 4 s originales tras la prueba, manteniendo el render válido. Sin APIs ni render nuevo.

### Importación SRT revisable y reversible

Incorporé la importación de SRT UTF-8 local, con límite de 1 MiB, 50 entradas y tiempos dentro del montaje. El archivo se valida antes de ofrecer Aplicar SRT al editor; después se revisa, previsualiza, guarda o deshace durante la sesión. La importación no sobrescribe el borrador guardado automáticamente y admite un número de entradas distinto al de escenas. El texto multilínea se normaliza y las etiquetas se tratan como texto literal. Dos pruebas elevan el total a 147. En Chrome apliqué un archivo de dos entradas y deshice la importación para recuperar las tres anteriores con sus tiempos y textos. Sin guardar el archivo de prueba, sin medios nuevos ni llamadas a APIs.


## 19. Mi producción navideña · 21/12/2026

He desarrollado una pantalla específica de producción local para un cuento de un minuto, vertical 9:16, sin revelar el producto. He elegido una estética de nogal, latón, azul noche y luz dorada, con música original y Arucci como niña exploradora ficticia acompañada de un zorro de papel. Conservo la referencia de HeyGen únicamente entre mis recursos privados.

He preparado la producción con un registro SQLite independiente, reservas anteriores al envío, acciones únicas, revisión de fotogramas antes de animar y hasta tres trabajos simultáneos. He autorizado límites de 15 USD en Runway y 1500 créditos ElevenLabs, sin aumentar los de otras pruebas. La conciliación de voz conserva las reservas originales y comprueba los cargos contra el saldo de suscripción.

Descarté la voz artificialmente pausada y elegí una narración ampliada de 162 palabras a velocidad normal, medida en 56,796 segundos. Después decidí sustituir solo el remate por uno más aspiracional: «Porque algunos sueños solo esperan a que les abras la puerta. Que el próximo en cobrar vida sea el tuyo». Conservé el resto de la interpretación y la partitura que ya había aprobado.

He montado esta pieza con FFmpeg local, fundidos de 0,375 segundos sin acortar la pieza, firma independiente, mezcla de voz y música y salida H.264/AAC de 1080 × 1920 a 24 fps. Las fuentes de vídeo son 720 × 1280; el aumento de resolución es local. No hay sincronización labial ni publicación automática. [Decisión técnica y límites](docs/architecture/024-produccion-navidad.md).

He verificado el primer montaje completo: 60,000 segundos, 1440 fotogramas, H.264/AAC, 1080 × 1920 y 87.250.979 bytes. He comprobado la decodificación completa sin errores y he validado el proyecto exportable importándolo como copia. Reserva Runway: 810 créditos; voces y cierre: 960 créditos ElevenLabs conciliados con la suscripción. Suite: 157 pruebas correctas, sin consumo de API en tests. He visto el montaje en Chrome y he aprobado esta primera versión: «PRECIOSO!!!!!».

### Cierre de la sesión y continuidad

He guardado la primera película navideña aprobada y sus medios en local, además de un archivo de respaldo privado con el montaje, proyecto compatible, imágenes, clips, pistas y una copia consistente del registro SQLite. Las claves y autorizaciones privadas no forman parte del commit ni del respaldo de medios. Me queda decidir el texto del post y cuándo publicar la película. Todavía no la he publicado ni he desplegado la plataforma en Vercel. Al retomar conservaré la voz, la música y las imágenes que ya he aprobado. Si quiero subtítulos para la película final, tendré que adaptar el SRT inicial, que corresponde a un borrador anterior.


## 20. Mi revisión del curso de cine y referencias de producto · 22/12/2026

He recorrido las 23 lecciones de los cinco módulos de «Realización cinematográfica con IA» de Jobescape y he registrado una síntesis propia en [mi cuaderno de aplicación](docs/learning/JOBESCAPE_CINE.md). Distingo lectura, observación audiovisual parcial, comprobaciones formativas y prácticas. He revisado el material accesible de planificación, imágenes, vídeo, voz, montaje, entrega y reutilización entre episodios, además de los enunciados de proyecto. No he reproducido sus bancos de prompts ni plantillas.

Conservo dos límites concretos: la última pantalla de Control avanzado queda tras un ejercicio cuyo arrastre no respondió, incluso después de reabrirlo; en Proyecto final he revisado seis pantallas y sus criterios, pero la encuesta personal bloquea los pasos posteriores. No he inventado respuestas de opinión, ejecutado las prácticas externas, enviado proyectos a calificación ni iniciado la evaluación final. Los saltos normales entre módulos marcaron avances y generaron comprobantes automáticos de la plataforma, que no he compartido ni considero evidencia de prácticas realizadas. El último índice observado mostraba 95 % global y 22 de 23 lecciones marcadas; no afirmo que haya completado o aprobado el curso.

Quiero aprovechar la dirección por planos, la identidad visual común y la corrección por partes para mejorar mis agentes y la experiencia del estudio. Los campos visuales y las correcciones versionadas ya existen parcialmente; me falta comprobar contradicciones y gestionar las consecuencias de cambiar etapas aprobadas. Recojo estas hipótesis, su contraste con mi código y un diagrama del flujo propuesto en [mi estrategia de aprendizaje](docs/product/ESTRATEGIA_APRENDIZAJES.md). Mi siguiente incremento será corregir un plano conservando los recursos válidos, empezando por una copia local y sin generaciones nuevas. Después priorizaré fichas versionadas de personaje, escenarios y objetos, revisión de continuidad, coste por pieza aceptada y montaje con pistas separadas.

También he consultado las referencias públicas de 7ART y Mage. Las comparo como productos existentes, sin dar por verificada su calidad de generación ni contratar suscripciones. Mage anuncia su propio agente creativo; por eso quiero demostrar el valor de mi plataforma con resultados revisables, continuidad y costes medidos, en lugar de presentar la existencia de agentes como una diferenciación suficiente.

He guardado estos aprendizajes como documentación y propuestas pendientes, sin modificar el código ni la película navideña aprobada. No he realizado nuevas generaciones facturables, publicaciones ni despliegues en Vercel durante esta revisión. Los controles de consentimiento, la protección global contra suplantación y el acceso multiusuario siguen siendo trabajos propios pendientes; no los doy por resueltos mediante los avisos editoriales actuales.


## 21. Mi primera corrección de plano con alcance visible · 22/12/2026

He trasladado el primer aprendizaje a la app: desde Escenas puedo abrir «Corregir en una copia», ajustar sujeto, acción, estilo, encuadre o luz y revisar las diferencias antes de crear otro proyecto. Conservo el original y los recursos de las demás escenas. La copia deja pendientes la imagen y la animación del plano modificado y recompone su descripción, sin enviar generaciones ni consumir saldo.

He mantenido duración, locución y música, con reproductores independientes para las pistas de la sesión. La copia conserva procedencia y diferencias, pero no hereda aprobaciones del recorrido anterior. Si el proyecto cambia mientras reviso o no puedo guardar la copia, no sustituyo el original. Puedo regresar a él desde la copia. La interfaz está preparada en castellano e inglés y usa la apariencia existente.

He comprobado el recorrido en Chrome con una corrección de luz sobre «Donde nacen las ideas · Copia recuperada», sin tocar mi película navideña. Un clip previo no se reprodujo tanto en la copia como en el original; no lo considero una reproducción validada ni un defecto resuelto por la corrección. La suite contiene 160 pruebas correctas y la sintaxis está comprobada. Recojo el alcance y las limitaciones en la [decisión 025](docs/architecture/025-correccion-plano-copia.md).

Esta primera versión utiliza dependencias explícitas: una corrección visual afecta a los medios de ese plano. Todavía no reabre etapas aprobadas de LangGraph, analiza consecuencias narrativas con el LLM ni actualiza otros episodios. Mi siguiente ampliación será consolidar referencias versionadas de personaje, escenarios y objetos, manteniendo revisión y autorización por operación.


## 22. Mis fichas de continuidad por plano · 22/12/2026

He añadido «Fichas del proyecto» al inspector de Escenas para guardar personajes, escenarios y objetos como guías textuales con versiones. Cada plano conserva la versión que he elegido y puedo ver dónde se utiliza. Si cambio una ficha, el estudio avisa de la nueva versión y mantiene las anteriores sin actualizar mis planos automáticamente.

He incorporado historial de descripciones y una comparación entre la más reciente y la vinculada. «Componer con fichas» sustituye el prompt por la dirección estructurada y las guías de las versiones elegidas; después tengo que revisarlo y autorizar cualquier generación. Si cambio los vínculos, el editor me pide recomponer antes de generar una imagen. No se envían imágenes de referencia ni se interpreta el texto como prueba de consentimiento.

He comprobado en Chrome la creación, vinculación y versionado de una creadora ficticia adulta en la copia de trabajo costera. He conservado la versión 1 al crear la 2, verificado el contenido del prompt y actualizado el vínculo expresamente, sin generar medios nuevos ni alterar mi película navideña. El guardado JSON y la copia de corrección conservan las fichas. La suite contiene 163 pruebas correctas. Detallo contratos, persistencia y límites en la [decisión 026](docs/architecture/026-fichas-continuidad.md).

Esta biblioteca es propia de cada proyecto y todavía no incorpora imágenes de guía ni garantiza identidad visual entre generaciones. Mi siguiente trabajo será conectar las decisiones revisadas con la revisión de continuidad y el coste por resultado aceptado, sin confundir los avisos creativos con los controles de seguridad.


## 23. Mi revisión editorial de los planos · 22/12/2026

He añadido «Revisar plano» al inspector, con una vista de los recursos del plano y sus vecinos. Puedo anotar incidencias, solicitar cambios o aceptar después de comprobar identidad y objetos, composición, movimiento y uniones. La revisión es visual y humana; no la presento como detector de fallos o como validación de seguridad, permisos o mezcla de sonido.

He vinculado cada decisión a los recursos, encuadres, duraciones y fichas que he revisado. Si cambian, la revisión queda desactualizada. Los vecinos forman parte de la comprobación de unión; un plano distante no invalida toda la pieza. Las revisiones y notas se conservan en el proyecto, su JSON y las copias locales. La comprobación de exportación avisa de cambios solicitados o revisiones anteriores al estado actual, sin forzar a revisar proyectos antiguos ni aceptarlos automáticamente.

He probado en Chrome una incidencia real de la copia costera: falta la imagen del plano corregido y un clip vecino anterior no se reproduce. He guardado «Cambios solicitados», recuperado las notas tras recargar y comprobado que no puedo aceptar mientras falten recursos. También he revisado el formulario en castellano e inglés y dejado el estudio en castellano. No he aceptado ese plano ni generado nuevos medios. Mi película navideña sigue intacta.

La suite contiene 168 pruebas correctas. La [decisión 027](docs/architecture/027-revision-visual-planos.md) recoge contratos, persistencia, conflictos y límites. Mi siguiente paso será conectar estas incidencias y decisiones con la trazabilidad del coste, manteniendo separadas las reservas, los cargos y los resultados aceptados.


## 24. Mi resumen de reservas y resultados · 22/12/2026

He añadido «Reservas del recorrido» en Escenas y un resumen desplegable en Producción supervisada. Distingo propuestas preparadas sin enviar, reservas autorizadas y resultados aceptados, rechazados, fallidos o pendientes. Conservo la reserva cuando un intento falla o no se confirma, y cuento una comparación de dos vídeos como una sola operación. El audio es compartido del recorrido, no un coste del primer plano.

He preparado una media de reserva por operación aceptada, que incorpora los intentos sin aceptación y permanece desconocida si todavía no he aceptado ninguno. No la presento como coste por película ni como cargo facturado. La conciliación sigue pendiente: no he incorporado facturas ni convertido créditos de ElevenLabs u otras plataformas a USD.

Puedo descargar un JSON con los registros financieros y su fecha de consulta, sin prompts, textos privados o claves. La lectura no llama a proveedores ni autoriza nuevos intentos. Si faltan datos o los registros son incompatibles, no muestro un coste cero inventado. Cada operación conserva su límite, sin cambios de presupuesto desde el resumen.

He comprobado en Chrome el acceso y el estado sin recorridos asociados en los proyectos consultados. Los cálculos y la descarga de solo lectura están cubiertos por pruebas automatizadas; no he creado operaciones para simular una producción. La suite contiene 173 pruebas correctas. Detallo alcance y límites en la [decisión 028](docs/architecture/028-reservas-resultados.md). Mi producción manual y el registro navideño siguen separados de este resumen, y la película aprobada permanece intacta.

Me queda mejorar la atribución de los nuevos trabajos manuales y conciliar cargos verificables para acercarme al coste por pieza aceptada. También siguen pendientes el tiempo de revisión, procesamiento, almacenamiento y soporte; no afirmo que este resumen cubra todavía la economía completa de la plataforma.


## 25. Mi atribución de trabajos manuales al proyecto · 22/12/2026

He ampliado el panel a «Reservas del proyecto», con pestañas separadas para trabajos manuales y recorridos supervisados. Los nuevos envíos de imagen y vídeo desde el editor incorporan proyecto y plano como metadatos locales; voz y música incorporan el proyecto y se tratan como pistas compartidas. No envío esos identificadores a los generadores ni los interpreto como prueba de propiedad o consentimiento.

He preparado una consulta de los registros locales con atribución manual explícita, sin reasignar históricos ni sumar de nuevo las variantes de una comparación. Conservo la reserva cuando un trabajo falla o se interrumpe. Distingo «generado» de «aceptado» y mantengo desconocidos los cargos sin conciliar. Los informes descargables excluyen prompts, textos privados y claves.

He verificado en Chrome las dos pestañas y descargado el informe vacío de mi copia costera de trabajo. El aviso aclara que todavía no tener atribuciones no significa que la pieza costara cero. No he creado trabajos para rellenar la vista y no he modificado mi película navideña. El envío real de nuevos trabajos atribuidos queda pendiente de una prueba con presupuesto propio.

La suite contiene 178 pruebas correctas, con validación de metadatos, compatibilidad, aislamiento de proyectos, payloads sin identificadores locales, registros ilegibles y reservas inválidas. La [decisión 029](docs/architecture/029-atribucion-manual.md) explica el alcance. Todavía no reconstruyo todo el gasto histórico ni calculo la economía completa de una pieza aceptada; mi siguiente paso será revisar de forma conjunta estas capacidades y consolidar el avance antes de ampliar más la interfaz.


## 26. Mi consolidación de autorizaciones y dirección de movimiento · 22/12/2026

He revisado el flujo manual antes de añadir más controles. He sustituido la autorización basada solo en un booleano por una decisión vinculada a la solicitud actual de imagen o vídeo. Si cambio contenido, proveedor, formato o imagen aplicada, tengo que revisar y autorizar otra vez. El controlador consume la autorización antes de enviar y no la guarda en el proyecto ni la reutiliza para otro intento.

También he retirado el ejemplo fijo que describía a una mujer con una compañera en cualquier plano. El borrador de movimiento usa la acción y cámara de mi escena o una alternativa neutra, sin inventar personajes. Puedo recomponerlo con «Usar dirección de este plano», sin llamar a un LLM o un proveedor. El botón conserva mi control sobre cuándo sustituir un borrador personalizado.

He comprobado en Chrome que editar una exclusión de imagen, la acción de vídeo o el proveedor desmarca la autorización anterior. He restaurado las exclusiones originales, la dirección predeterminada y Gemini, dejando las dos casillas desmarcadas. No he enviado generaciones ni consumido saldo y he conservado mi película navideña aprobada.

La suite contiene 182 pruebas correctas. Detallo el alcance y las limitaciones en la [decisión 030](docs/architecture/030-autorizacion-solicitud-manual.md). Este control de interfaz no sustituye los límites y validaciones del servidor ni resuelve la autorización persistente multiusuario, los permisos sobre identidades o la protección global contra suplantación. Quiero consolidar ahora la experiencia completa y el estado del repositorio antes de abrir nuevas áreas de producto.

## 27. Mi revisión conjunta de pendientes · 22/12/2026

He reunido los pendientes del proyecto en un panel plegable de Escenas y Vista previa. Puedo abrir desde cada entrada el briefing, el plano o su revisión, sin buscar entre los controles del estudio. Uso el mismo diagnóstico para orientar la continuación desde mis proyectos y evito guardar una lista paralela que pueda quedarse antigua.

He distinguido las incidencias de las opciones de continuidad: una ficha con una versión nueva no me obliga a abandonar la que elegí. Antes de generar un plano sin imagen, sí veo si todavía necesito incorporar sus fichas al prompt. Un medio ya aplicado no queda invalidado solo por ese borrador. Tampoco interpreto la ausencia de incidencias como una garantía de archivos disponibles o calidad final.

He comprobado en Chrome los dos pendientes reales de mi copia costera y el acceso a la revisión con sus notas conservadas. He cerrado sin guardar cambios, generar medios ni consumir saldo. La suite contiene 185 pruebas correctas y la comprobación de sintaxis pasa. Detallo el alcance en la [decisión 031](docs/architecture/031-pendientes-proyecto.md). Mantengo estos avances en local, pendientes de consolidar en GitHub.

## 28. Mi cierre de integración del recorrido editorial · 22/12/2026

He comprobado juntas las capacidades que había ido añadiendo: corregir un plano en una copia, conservar sus fichas y audio, recomponer la descripción, aplicar un recurso, revisar los planos afectados e importar el proyecto sin perder las decisiones vigentes. Las pruebas verifican que el original permanece intacto y que una copia no hereda la autorización manual de gasto de otra solicitud. También compruebo que tener referencias válidas en el proyecto no basta para exportar si faltan sus archivos.

He corregido el resumen de impacto de una corrección para reconocer una imagen recuperable por su nombre `scene-UUID.png`, aunque no tenga un identificador de trabajo separado. He mejorado los nombres accesibles de las acciones de pendientes para indicar su finalidad y el número de escena. He verificado estos nombres y la navegación en Chrome, tanto en castellano como en inglés, y he dejado la interfaz en castellano.

He preparado una [guía del recorrido completo](docs/product/RECORRIDO_REVISION.md), con diagrama y límites, y la he enlazado desde los dos README. La comprobación de sintaxis y las 188 pruebas pasan. He inspeccionado con FFprobe los trece MP4 locales de vídeo: todos contienen un flujo de vídeo reconocible. El clip costero señalado anteriormente existe y figura completado; su estructura H.264 es legible, pero esto no acredita que su reproducción en Chrome esté resuelta. No lo he sustituido ni he modificado mi película navideña.

No he consumido APIs para este cierre. Mantengo pendientes la comprobación de una nueva generación real con atribución y presupuesto propio, la conciliación de cargos, y las capacidades posteriores de cuentas y cobro. Estos cambios siguen en el repositorio local; no he desplegado en Vercel ni publicado esta tanda en GitHub.

## 29. Mi consolidación para GitHub · 22/12/2026

He reunido los avances de esta jornada en una entrega: correcciones por plano en copias, fichas de continuidad versionadas, revisión visual humana, reservas de producción y atribución manual, autorizaciones vinculadas a la solicitud y panel de pendientes. Incluyo las decisiones 025–031, la guía del recorrido editorial, mis notas de aprendizaje y la estrategia de aplicación al proyecto.

He preparado esta versión para subirla al repositorio de GitHub con mi autoría configurada, los dos README actualizados y la memoria en primera persona. He comprobado las 188 pruebas, la sintaxis, los enlaces locales y la ausencia de errores de formato en los cambios. Excluyo claves, archivos de entorno, bases de datos y medios privados. No despliego en Vercel ni genero recursos nuevos con esta entrega.

## 30. Mi corto romántico horizontal · 22/12/2026

He preparado «La mesa junto a la ventana», una prueba romántica fotorrealista en 16:9 con cuatro planos y veinte segundos. He creado dos personajes adultos ficticios, una librería común y fichas versionadas para conservar vestuario, eje y luz. He importado el proyecto desde el archivo JSON mediante Chrome y he comprobado el nombre, formato, duración y los cuatro pendientes de medios.

He previsto una narración masculina breve y música íntima de piano y cuerdas. Todavía tengo que escuchar y elegir la voz; un preset en español no garantiza por sí solo el acento castellano que busco. He preparado los movimientos por plano y un desglose de reservas: 5,52 USD para la base y 6,87 USD si hago una corrección adicional. El techo propuesto de 8 USD sigue pendiente de autorización; no he enviado generaciones ni elevado límites. El [plan de preproducción](docs/experiments/04-romance-preproduccion.md) recoge el alcance y conserva separados proyecto preparado y película terminada.

## 31. Mi primera versión romántica aceptada · 22/12/2026

He producido desde la app «La mesa junto a la ventana», mi corto horizontal de veinte segundos con personajes adultos ficticios y estética romántica realista. He aprobado la voz masculina y la música durante el proceso y he considerado válido el resultado de esta primera versión. Conservo ambas pistas sin regenerarlas. He utilizado cuatro imágenes Gemini y cuatro variantes animadas Gen-4.5, elegidas entre las ocho de las comparaciones.

He comprobado que el informe de la app atribuye los diez trabajos al proyecto y sus planos, con 5,52 USD de reservas, dentro de los 8 USD adicionales autorizados. No confundo este importe preventivo con cargos conciliados. No he utilizado el margen para una corrección. Un intento simultáneo de vídeo se bloqueó antes de crear otro trabajo de pago.

He exportado el montaje desde el estudio como MP4 H.264/AAC de 1920 × 1080, veinticuatro fotogramas por segundo y veinte segundos exactos. He desactivado los textos del editor y he observado su reproducción en Chrome; también he decodificado el archivo completo con FFmpeg sin errores. La voz aprobada dura unos 9,7 segundos y dejo el final instrumental. No tengo todavía alineación de frases por plano ni sincronización labial en este montaje.

He guardado el vídeo, el JSON editable, el manifiesto de recursos, la autorización, el informe de reservas y la huella SHA256 en `outputs/romance/`. Los medios y registros privados permanecen fuera de Git. El [informe de preproducción y resultado](docs/experiments/04-romance-preproduccion.md) distingue lo realizado de las verificaciones pendientes: cargos del proveedor, recuperación completa tras reinicio, revisión formal por plano y corrección con nueva generación. He conservado intacta mi película navideña.

## 32. Mi cierre funcional del MVP y alcance de beta · 26/12/2026

He retomado el corto romántico aceptado y he comprobado que su JSON es válido, se puede importar como copia y conserva sus diez medios fuente. La huella SHA256 del MP4 coincide. He arrancado de nuevo el servidor local y he abierto Chrome desde el selector de perfil; el proyecto se ha recuperado con sus cuatro planos y sus dos pistas. La comprobación de exportación reconoce voz, música y el render guardado. No he generado ni renderizado otra vez para comprobarlo. La sintaxis y las 188 pruebas siguen pasando.

Con estas evidencias cierro el objetivo funcional de mi primera fase como MVP local validado: puedo producir, guardar, recuperar y exportar una pieza aceptada. No doy por terminada una plataforma multiusuario ni afirmo que este corto pruebe producción autónoma del orquestador. Mantengo explícitos los límites de sincronización, revisión y conciliación de cargos.

He fijado el [alcance de mi primera beta privada](docs/product/BETA_PRIVADA.md): invitación a 3–5 participantes, casos ficticios revisados, cuotas administradas y sin cobros iniciales. Priorizo tres entregas: identidad y almacenamiento privado; ejecución duradera con permisos, políticas y presupuestos; operación y prueba remota con dos cuentas. Congelo nuevas funciones creativas mientras cierro estas bases. No considero que contratar Vercel Pro sustituya este trabajo y no he publicado ni contratado nada en esta revisión.

## 33. Mi conexión Atlas y primera base privada · 26/12/2026

He creado en Atlas el proyecto tAilorStudio y un clúster Free independiente, `tailorstudio-beta`, en París. He configurado un usuario de aplicación con lectura y escritura limitadas a `tailorstudio_beta` y acceso al clúster correspondiente. He añadido la IP actual y he comprobado la conexión sin mostrar credenciales. La URI y la contraseña permanecen fuera de Git.

He fijado que esta etapa utilice solo planes gratuitos. No contrato Pro, no genero recursos de pago ni habilito cobros. He instalado los SDK oficiales de MongoDB y Clerk, y he preparado un servidor beta separado en el puerto 3001. Mi estudio local sigue disponible en el 3000 y no comparte sus endpoints de generación con la entrada nueva.

He implementado una biblioteca privada de estructuras de proyecto: crear, listar, recuperar, renombrar con control de versión y descargar. La propiedad viene de la sesión verificada, nunca del JSON. He limitado la lista de invitados a cinco cuentas y el almacenamiento a veinte proyectos por propietario mediante un índice único. La copia de un JSON conserva briefing, escenas, dirección y fichas, pero retira medios y aprobaciones locales antes de guardarlo; no he migrado mis proyectos automáticamente.

He comprobado contra Atlas real el aislamiento entre dos propietarios de prueba, las altas y revisiones concurrentes y la lectura desde otra conexión. He eliminado los tres documentos ficticios al finalizar. La suite contiene 195 pruebas correctas y la sintaxis pasa. En Chrome he revisado la entrada en castellano e inglés: mientras falta mi cuenta de Clerk informa del acceso pendiente y no permite entrar. También he comprobado por HTTP que no sirve archivos secretos ni las rutas antiguas de medios.

Todavía no tengo configurada la cuenta Clerk, por lo que las pruebas del adaptador de autenticación no acreditan un inicio de sesión real. He dejado la [guía de configuración conjunta](docs/setup/BETA_CUENTAS.md) y la [decisión 032](docs/architecture/032-base-beta-privada.md). Quedan por conectar el editor y los medios privados remotos, probar dos cuentas reales y completar controles operativos antes de publicar. Mantengo el objetivo de llegar antes de terminar el año, sujeto a esas comprobaciones y al alcance gratuito.

## 34. Mi aplicación Clerk configurada · 26/12/2026

He creado mi cuenta de Clerk mediante GitHub y la aplicación tAilorStudio con cuentas personales. He elegido Email, Google y GitHub como métodos iniciales y he mantenido la configuración de desarrollo, sin contratar un plan de pago. He guardado las claves y la Frontend API en el `.env` local.

He comprobado que la clave pública corresponde al dominio de la Frontend API y que el SDK acepta la clave secreta para mi instancia de desarrollo. Después de reiniciar la beta y recargar Chrome, he visto el formulario real de Clerk con los tres métodos elegidos. No he mostrado claves en la documentación ni en el chat.

La lista de invitados todavía está vacía. El siguiente paso es registrar mi primera cuenta dentro de la propia beta, verificar el correo y añadir su ID de Clerk a la lista local. La cuenta administradora del panel de Clerk y la cuenta usuaria de la aplicación tienen funciones distintas. Todavía debo verificar dos sesiones reales y su aislamiento antes de considerar terminado el acceso.

## 35. Mi home cinematográfica y acceso independiente · 26/12/2026

He separado la presentación de mi plataforma del acceso a la cuenta. He recuperado el vídeo costero existente como protagonista de la home y he construido debajo un carrusel de tecnologías, una explicación de las tres etapas creativas y una invitación a conocer la beta. No he generado imágenes, música ni vídeo nuevos para este cambio.

He reservado `/sign-in` para entrar, `/sign-up` para registrarse y `/workspace` para la biblioteca privada. Mi home no carga el SDK de autenticación ni consulta cuentas. He mantenido la verificación de sesión e invitación en el servidor: crear una cuenta no concede acceso automáticamente. He conservado castellano e inglés, tema claro y oscuro, y controles para pausar el fondo y el carrusel. La traducción del componente del proveedor sigue pendiente.

He observado en Chrome el vídeo reproduciéndose, los formularios reales en sus páginas independientes, el cambio de idioma y de tema, y la pausa del carrusel. He pasado la comprobación de sintaxis y las 196 pruebas. He documentado la [navegación y sus límites](docs/architecture/033-home-y-acceso.md), junto con las licencias de los iconos de terceros. No he publicado en Vercel ni activado generación de pago.

## 36. Mi laboratorio de comunicaciones · 26/12/2026

He preparado una bandeja editorial local para revisar los correos de tAilorStudio antes de enviarlos. He redactado invitación, bienvenida, primeros pasos y dos ejemplos futuros de resultado y cierre de cuenta, en castellano e inglés. He usado un personaje ficticio y he marcado todos los mensajes como vista previa no enviada. No he creado eventos ni destinatarios reales.

He añadido vistas de escritorio y móvil, texto plano y descarga de HTML. He mantenido la verificación y la recuperación de contraseña en Clerk; mi laboratorio no inventa códigos ni enlaces de seguridad. Las rutas de esta herramienta requieren conexión local y no se habilitan con un origen de despliegue. He documentado en la [decisión 034](docs/architecture/034-correos-demo.md) lo que falta para conectar envíos reales: dominio, proveedor, eventos verificados, cola y control de duplicados.

He pasado la comprobación de sintaxis y las 199 pruebas. No he contratado servicios ni enviado correos. La bienvenida real deberá esperar a que la cuenta tenga acceso concedido, y los avisos de resultados y cierre solo se activarán cuando existan esos procesos.

He revisado en Chrome la invitación, la bienvenida en ancho móvil y su traducción al inglés, incluido el contenido del correo. He dejado la bandeja local disponible para revisar los textos antes de conectar la entrega real.

## 37. Mi beta colaborativa y nuevas comunicaciones · 26/12/2026

He añadido a mi home una presentación explícita del estudio agéntico, con el orquestador y las etapas de narrativa, dirección visual y revisión. He distinguido lo que ya funciona en texto de la producción supervisada y de la ejecución agéntica todavía pendiente. He conservado el hero cinematográfico.

He cambiado la entrada principal a «Solicitar acceso». He preparado un formulario para conocer el caso de uso, el proceso actual y la disposición a compartir impresiones sin exigir una cuenta previa. He añadido otro espacio para ideas, consultas y problemas. Las aportaciones se guardan en MongoDB y quedan privadas por defecto. He separado la autorización de publicación del consentimiento para revisar y responder.

He construido la bandeja administrativa dentro de la biblioteca, protegida por sesión y rol en el servidor. Puedo revisar estados sin modificar el texto ni las puntuaciones. Seleccionar una candidatura no concede acceso ni envía una invitación; todavía debo implementar ese proceso personal. He reservado los testimonios a participantes admitidos que hayan guardado un proyecto y he dejado oculta la sección hasta tener opiniones reales autorizadas y moderadas. No muestro correos ni una media global de la selección.

He ampliado mi laboratorio a dieciocho comunicaciones bilingües para recepción, espera, selección, ideas, consultas, valoraciones y procesos futuros. No he activado envíos. A petición mía, he utilizado tAilorStudio en autorizaciones, formularios, pies públicos de la beta y correos, sin mi nombre personal. He conservado mi autoría en la documentación y el repositorio.

He pasado sintaxis y 203 pruebas. He comprobado en Atlas real los duplicados, la moderación concurrente y la recuperación desde otra conexión; he retirado las dos aportaciones ficticias. También he guardado desde Chrome una solicitud de prueba y he confirmado y retirado ese documento. No he publicado testimonios de prueba ni enviado correos. La prueba con mi cuenta administradora real sigue pendiente. He documentado alcance, límites y controles en la [decisión 035](docs/architecture/035-beta-colaborativa.md).

## 38. Mi navegación permanente en formularios · 26/12/2026

He simplificado el permiso opcional de publicación: «Permito que tAilorStudio publique mi idea y mi nombre en la web». He explicado debajo que, sin marcarlo, la idea queda privada y que el correo nunca se publica. Cuando se elige una consulta o un problema, oculto esa autorización y muestro que el mensaje es privado; también descarto ese permiso en el servidor para esos tipos.

He mantenido fija la cabecera al recorrer los formularios, con el logo para volver a la home, el selector de idioma y la apariencia clara, oscura o del sistema. He ajustado el desplazamiento a las secciones para que sus títulos no queden tapados por la cabecera.

He comprobado en Chrome el permiso simplificado, su retirada al elegir «Hacer una consulta», la cabecera visible al desplazarme, el cambio de apariencia e idioma desde el formulario y el regreso al inicio pulsando el logo. La sintaxis y las 203 pruebas siguen pasando.

## 39. Mi historia, contacto y redes en el pie · 26/12/2026

He añadido «Quiénes somos» a la home para explicar el origen de tAilorStudio: mi necesidad de crear vídeos para presentar otros proyectos y mi intención de construir un estudio audiovisual agéntico más coherente y profesional. He presentado el estudio como un proyecto personal e independiente y he enlazado el antecedente Vídeos con avatares, sin inventar una empresa o un equipo de personas.

He preparado un pie compartido en la home, el acceso, la biblioteca y el laboratorio de correos. Incluye «Quiénes somos», «Contactar con el equipo» y la solicitud de beta, además de botones para GitHub, LinkedIn, X, Medium y YouTube con las direcciones que ya tenía en mi README. El contacto abre la zona colaborativa con «Hacer una consulta» seleccionada y el mensaje privado. No he inventado un correo de soporte ni habilitado envíos.

He mantenido tAilorStudio como marca visible en el pie, castellano e inglés y las dos apariencias. Los perfiles externos se abren en otra pestaña con protección de acceso a la página de origen.

He comprobado en Chrome la sección Quiénes somos, los cinco botones sociales en el pie y que «Contactar con el equipo» abre el formulario como consulta privada. La sintaxis y las 203 pruebas siguen pasando.

He corregido el enlace de YouTube del pie y de mis referencias: el identificador antiguo devolvía 404. He localizado y abierto en Chrome el canal actual «Araceli Fradejas | IA y Desarrollo de Apps», con la dirección `https://www.youtube.com/@AraceliFradejas`.

## 40. Mi corrección de la verificación de navegador en Clerk · 26/12/2026

Al probar Google en el registro he encontrado el mensaje de Clerk «No pudimos verificar tu navegador». He revisado la configuración y la documentación oficial: mi política de seguridad no incluía los dominios de Clerk Protect necesarios para ejecutar esa comprobación.

He añadido las fuentes documentadas de scripts, marcos y conexiones de Protect, incluidos los puertos de conexión requeridos, únicamente a las páginas de autenticación. La home pública no recibe esos permisos externos. He conservado las restricciones de scripts inline, evaluación dinámica, objetos y enmarcado externo. No he desactivado las protecciones del proveedor ni cambiado permisos de extensiones.

He añadido una prueba de regresión para la política y sus límites. La sintaxis y las 204 pruebas pasan. La finalización del registro con Google requiere volver a probar el flujo y completarlo personalmente; el ajuste de configuración no acredita por sí solo un acceso correcto.

## 41. Mi cuenta de prueba y separación de administración · 26/12/2026

He registrado una cuenta de prueba mediante Google y he confirmado el correo verificado. La sesión real permitió comprobar el acceso privado, la creación de un proyecto y su recuperación tras recargar. Esa cuenta recibió permisos de administración durante la comprobación, aunque mi intención era probar un usuario normal.

He decidido borrar esa cuenta de prueba. He retirado su ID de las listas locales de acceso y administración, eliminado la cuenta de Clerk y retirado el único proyecto de prueba asociado. La consulta posterior confirmó que no quedan usuarios en esta instancia. No he borrado proyectos del estudio local ni modificado mi cuenta de Google.

Para el siguiente intento distinguiré explícitamente la cuenta de pruebas de la cuenta administradora. No asignaré administración por ser la primera cuenta registrada ni por tener el correo verificado: confirmaré qué identidad debe desempeñar ese papel antes de concederlo. La recuperación de contraseña y el aislamiento entre dos sesiones reales siguen pendientes.

## 42. Mi cuenta administradora elegida y verificada · 26/12/2026

He confirmado expresamente un correo diferente para mi cuenta administradora y he completado su registro con contraseña y verificación. He comprobado que esa identidad tiene su correo primario verificado y no está bloqueada. Solo después he añadido su ID a las listas locales de acceso y administración, manteniendo las credenciales fuera de Git.

He reiniciado la beta y he recargado la sesión real en Chrome. El servidor ha reconocido la cuenta y he visto la biblioteca privada y «Solicitudes y comunidad». La cuenta normal de prueba permanece registrada, sin rol administrador y pendiente de admisión. Tener dos cuentas creadas no significa que haya terminado mi prueba de aislamiento entre dos participantes admitidos.

He validado por separado la configuración: una cuenta autorizada y una administradora, ambas correspondientes a la identidad elegida; la cuenta de prueba no pertenece a ninguna lista. Todavía debo conectar invitaciones personales y correos propios reales, y probar la revisión de una solicitud con esta sesión administradora.

## 43. Mis invitaciones personales para admitir participantes · 26/12/2026

He confirmado que mi solicitud de prueba quedó seleccionada y he añadido «Crear invitación personal» al panel administrador. He preparado enlaces con caducidad de siete días, asociados al correo guardado en cada solicitud y visibles solo al crearlos. No he conectado todavía su envío por email.

He implementado la aceptación con una sesión real y el correo primario verificado correcto. El acceso concedido es de participante, sin administración. He añadido revocación y comprobación de pertenencia en cada solicitud privada. He limitado a cinco plazas totales, incluida mi cuenta administradora; las invitaciones pendientes reservan plaza y los índices de MongoDB controlan las emisiones concurrentes.

He guardado solo la huella del token en la base y he preparado el registro o inicio de sesión desde el enlace personal. Puedo salir de una invitación sin aceptarla. He mantenido la separación entre seleccionar, invitar y conceder acceso, con estados visibles y sin afirmar que un mensaje se haya enviado.

He pasado sintaxis y 207 pruebas. He comprobado contra Atlas, con documentos ficticios en colecciones separadas, el vínculo al correo, la caducidad, la revocación, la aceptación repetida y la capacidad concurrente. He retirado esos documentos al terminar. En Chrome he visto el botón de mi solicitud seleccionada; todavía debo generar y aceptar su enlace con las cuentas reales. He documentado el flujo y sus límites en la [decisión 036](docs/architecture/036-invitaciones-personales.md).

He añadido un botón compacto «Copiar enlace» junto a la invitación personal, con confirmación en castellano e inglés. Si el navegador no permite copiar, el campo queda seleccionado y explica cómo copiar con el teclado. El aviso se limpia al cambiar de sesión o invitación. La copia no envía mensajes ni concede acceso; la nueva invitación de prueba sigue pendiente de aceptación.

## 44. Mi revisión del idioma de los correos de seguridad · 26/12/2026

He comprobado que los mensajes reales de verificación, recuperación y seguridad proceden de las plantillas predeterminadas de Clerk en inglés. He distinguido estos mensajes de las dieciocho muestras ES/EN de mi aplicación, que siguen sin enviarse.

He consultado sus plantillas y he preparado una [propuesta de traducción al castellano](docs/setup/CORREOS_CLERK_ES.md) para cinco comunicaciones, conservando códigos y variables. La instancia de desarrollo permite editar esos contenidos, pero el plan Hobby no incluye personalización de correos en producción. No he contratado un plan ni prometido que cambiar el idioma de la interfaz cambie el del correo.

La revisión automática ha detenido la actualización remota por requerir autorización explícita para cambiar las plantillas de seguridad. He dejado los textos preparados para revisión y no he modificado los mensajes del proveedor ni enviado pruebas nuevas.

## 45. Mi cierre de jornada y continuidad · 26/12/2026

Al cerrar he consultado el estado real de mi invitación de prueba: la segunda está aceptada y activa desde el 26/12/2026 a las 18:48 UTC; la primera permanece revocada. He actualizado este resultado sin dar por comprobada todavía la biblioteca del participante ni el aislamiento entre ambas sesiones.

He decidido aplazar la traducción de los correos de Clerk porque no es crítica ahora. He dejado sus plantillas sin modificar y no he contratado un plan. He guardado los [próximos pasos para mañana](docs/product/PROXIMOS_PASOS.md): verificar la experiencia del usuario normal y su separación de administración, probar recuperación y preparar después los correos propios reales con límites y sin duplicados. No tengo autorización nueva para desplegar o generar medios de pago.

He conservado las credenciales y los datos de las cuentas fuera de Git. La comprobación de sintaxis y las 207 pruebas pasan antes de guardar esta entrega en el repositorio.
