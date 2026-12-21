# tAilorStudio · Memoria del proyecto

**De la idea a la pantalla. La dirección creativa sigue siendo tuya.**

| Campo | Descripción |
| --- | --- |
| Autora y responsable | Araceli Fradejas Muñoz |
| Naturaleza | Proyecto personal de producción audiovisual con inteligencia artificial |
| Estado documentado | Prototipo local funcional v0.1.0, 20 de diciembre de 2026 |
| Repositorio | [tAilorStudio — Agentic AI Production Studio](https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio) |
| Antecedente independiente | [Vídeos con avatares](https://github.com/AraceliFradejas/Videos-con-avatares) |
| Tecnología actual | HTML, CSS, JavaScript modular, Node.js 22, APIs de generación y FFmpeg |
| Idiomas de interfaz | Castellano e inglés |
| Publicación | Código en GitHub; aplicación de uso local, sin servicio público multiusuario |

Esta memoria reúne la motivación, las decisiones y las evidencias del prototipo. Las funcionalidades futuras se identifican como propuestas. Los documentos técnicos enlazados conservan los detalles y el contexto de cada experimento.

## 1. Origen y motivación

Al crear vídeos con IA para explicar mis proyectos, empecé a encontrar una dificultad recurrente: la idea podía estar clara, pero convertirla en una pieza audiovisual exigía recorrer herramientas distintas, volver a escribir instrucciones, descargar archivos y coordinar imagen, voz, música y montaje.

Quería mejorar tanto el acabado como el proceso. De ahí nace tAilorStudio: una idea propia que estoy definiendo desde mi experiencia como creadora y autora de proyectos. Mi objetivo es construir una plataforma en la que pueda desarrollar una explicación, dirigir su estética y revisar cada resultado sin perder el contexto de la pieza.

El proyecto anterior, Vídeos con avatares, sirve como antecedente de experimentación. tAilorStudio tiene repositorio y evolución independientes. Su propósito amplía la creación de vídeos aislados hacia un estudio editable y, progresivamente, una plataforma de producción.

## 2. Problema y propuesta de valor

Los generadores resuelven tareas concretas: producir una imagen, animar un plano o sintetizar una locución. La dificultad que quiero abordar está en conectar esas tareas con una intención narrativa y un resultado coherente.

La propuesta es conservar en un mismo proyecto el briefing, el público, el guion, las escenas, la dirección visual, los recursos, la mezcla y las decisiones de coste. El usuario revisa las propuestas antes de aplicarlas y autoriza cada generación facturable.

La diferenciación que se plantea es acompañar la producción completa: ayudar a transformar una idea en escenas, mantener criterios visuales y narrativos y hacer comprensibles las decisiones. Reunir varias APIs, por sí solo, no constituye una ventaja suficiente.

Los primeros públicos posibles son personas que explican proyectos técnicos, elaboran portfolios o preparan contenidos formativos. Son hipótesis iniciales; todavía no hay validación de mercado, métricas de adquisición ni estudio de disposición a pagar.

## 3. Objetivos y alcance

Los objetivos del prototipo son:

- Convertir una idea en un proyecto estructurado, editable y comprensible.
- Experimentar con propuestas de briefing y dirección visual mediante un LLM local.
- Comparar resultados reales de proveedores sin automatizar decisiones creativas irreversibles.
- Integrar imagen, movimiento, voz y música con revisión previa.
- Obtener un borrador audiovisual descargable y conocer sus límites técnicos.
- Diseñar controles de presupuesto desde las primeras pruebas.
- Documentar una evolución viable hacia un producto compartido.

El nombre «Agentic AI Production Studio» expresa una aspiración. La versión actual combina propuestas estructuradas y herramientas de generación; no implementa una orquestación autónoma completa ni garantiza continuidad narrativa o visual entre generaciones.

## 4. Evolución del proyecto

### 4.1 Del documento de visión al editor

El [borrador original](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) recoge la visión extensa. El primer desarrollo la convierte en proyectos y escenas editables, composiciones de motion graphics, paletas, temporización y reproducción. Permite construir y revisar una pieza antes de depender de servicios externos.

### 4.2 Dirección visual y pruebas locales

Se incorporan campos para sujeto, acción, realismo, luz, encuadre, óptica de referencia y profundidad de campo. Ollama ayuda a redactar propuestas de texto; no genera imágenes en el flujo actual.

Se experimentó con SDXL y Stable Video Diffusion. La calidad y fluidez obtenidas no cumplían la aspiración del producto. Sus pesos se retiraron para recuperar aproximadamente 16,5 GB; el código experimental permanece desactivado. Esta decisión no demuestra que toda generación local sea inadecuada: describe la evaluación de esta instalación y estas pruebas.

### 4.3 Generación mediante APIs

OpenAI y Gemini aportaron imágenes mejor valoradas por la autora. Runway permitió comparar dos modelos sobre una misma imagen y acción. Se mantuvo la revisión de candidatos y la aplicación explícita a cada escena.

El primer clip de demostración se conservó temporalmente como recordatorio de calidad pendiente. Tras producir «Donde nacen las ideas», la autora eligió el nuevo plano costero como hero: se presenta limpio y silencioso, con la película completa de 15 segundos disponible bajo demanda con voz y música. La galería conserva sus pruebas editoriales anteriores.

### 4.4 Diseño, idiomas y presentación

El estudio evoluciona hacia una interfaz oscura en grafito y lavanda, con castellano e inglés. La home incorpora hero cinematográfico, galería, presentación de integraciones, recorrido interactivo y guías introductorias. No simula registro, suscripciones ni un servicio público disponible.

### 4.5 Primer archivo audiovisual completo

Se añade una exportación de borrador WebM y una conversión local a MP4. Esto permite comprobar el montaje fuera del editor. La composición exportada es una interpretación simplificada de la vista previa, no un render idéntico ni el acabado profesional definitivo.

### 4.6 Voz, música y acento

Se integra voz y música de ElevenLabs mediante Runway desde la propia aplicación. Una prueba autorizada produjo una locución y un instrumental de 15 segundos. Tras pedir una voz más castellana, se añadieron muestras existentes de Cristina y Aaron Abad para su escucha, sin otra generación facturable.

La conexión de estas voces concretas a síntesis sigue pendiente: los identificadores de biblioteca no se han incorporado como si fueran presets compatibles con la API directa. Seleccionar español no fija por sí solo el acento de España.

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

El cliente usa módulos JavaScript sin framework. El servidor utiliza Node.js y ahora incorpora LangGraph y un checkpointer SQLite para el piloto agéntico; las versiones están fijadas en el lockfile. La ruta `/` presenta la home y `/studio` abre el editor.

Las claves de API permanecen en el servidor. Los adaptadores validan entradas, reservan presupuesto, envían la solicitud y conservan su estado. Los trabajos se consultan desde el cliente y los resultados se revisan antes de aplicarlos.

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

El grafo coordina tres llamadas especializadas al mismo Ollama. Cada etapa tiene contrato propio y se pausa para revisión. SQLite conserva checkpoints y el registro de intentos; las aprobaciones se validan en servidor por etapa, versión de propuesta y versión del proyecto. Detener o fallar no desencadena un reintento automático. La preproducción entrega una copia editable sin medios. El controlador de producción supervisada conecta después operaciones aprobadas con los adaptadores existentes; el montaje reúne medios aceptados en otra copia y abre la vista previa. Se conserva el original.

El bloque de política del grafo limita las inferencias a escenarios ficticios y texto local. Las correcciones incorporan confirmación humana de ficción; las operaciones de medios requieren autorizaciones propias fuera del grafo. No hay un clasificador multimodal ni una protección global contra suplantación en las APIs de medios. [Implementación y pruebas](docs/architecture/012-piloto-langgraph.md).

### 6.2 Arquitectura objetivo pendiente

**Este segundo diagrama es una propuesta de evolución.** Los bloques de trazo discontinuo no están conectados como especialistas del piloto actual. Las herramientas de generación y exportación ya se conectan mediante producción y montaje supervisados; siguen pendientes especialistas autónomos adicionales y una política global de identidad, consentimiento y revisión multimodal.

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

El objetivo de esta separación es mantener intención, coherencia, trazabilidad y control al corregir una escena sin rehacer toda la producción. La arquitectura objetivo necesita todavía implementación y evaluación; no garantiza impedir todos los deepfakes. [Responsabilidades y criterios por especialista](docs/product/ARQUITECTURA_AGENTICA.md).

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

El JSON descargado no empaqueta los medios. La importación desde Proyectos valida el archivo y crea una copia con identificadores nuevos; sigue necesitando los recursos originales. No es una copia de seguridad completa. Cambiar navegador, origen o instalación puede dejar referencias sin recursos. Los registros de `outputs/` también sostienen la contabilidad local: borrarlos rompe ese seguimiento acumulado.

## 8. Proveedores y decisiones de integración

| Proveedor | Uso implementado | Pendiente o condición |
| --- | --- | --- |
| Ollama | Briefing y dirección visual textual. | Rendimiento y calidad dependen del modelo local. |
| OpenAI | Generación de imagen. | Briefing y revisión mediante API aún pendientes. |
| Gemini | Generación de imagen y normalización de PNG/JPEG. | Disponibilidad dependiente de cuenta/modelo. |
| Runway | Comparación de vídeo y generación de audio ElevenLabs. | Sin cancelación remota ni sincronización labial integrada. |
| Anthropic | Comprobación de acceso al catálogo. | No conectado todavía al briefing. |
| Suno | Importación manual de música producida fuera del estudio. | Sin backend Suno integrado. |

VoiceStudio, HeyGen HyperFrames y Remotion son líneas de evaluación, no integraciones terminadas. La selección final debe considerar calidad, coste, licencia, facilidad de revisión y capacidad de render.

## 9. Presupuesto y control del gasto

La prioridad es obtener calidad con un coste controlado. Se separan tres conceptos: presupuesto autorizado, reserva local y cargo real del proveedor. Una reserva conservadora no equivale a una factura.

- Imagen: cada intento reserva 0,50 USD del límite compartido de OpenAI y Gemini.
- Comparación de vídeo: reserva estimada de 0,85 USD para dos clips de cinco segundos, según las tarifas consultadas para la prueba.
- Audio: estimación por caracteres o duración más 0,02 USD de margen por trabajo.
- Voz y música deben caber tanto en sus límites específicos como en el presupuesto compartido de Runway.
- Una cola protege reservas concurrentes dentro del proceso local; no es un sistema contable distribuido.
- Los fallos conservan su reserva hasta comprobar resultados y posibles cargos. No hay reintentos automáticos de generación.

En la prueba de audio se autorizó un máximo adicional de 0,10 USD. La voz reservó 0,03 USD y la música 0,07 USD. La estimación por tarifas sumó 0,06 USD; no se presenta como cargo facturado confirmado. El acumulado reservado de Runway quedó en 0,95 de 1 USD.

En `.env.example`, los límites de audio quedan a cero. Las pruebas automatizadas no llaman a servicios de pago. Los controles de esta aplicación no restringen gastos hechos directamente en las cuentas externas ni sustituyen sus herramientas de facturación.

## 10. Evidencias y validación

### 10.1 Comprobaciones automatizadas

```bash
npm run check
npm test
```

La revisión de esta versión comprende 147 pruebas: modelo de proyecto, recuperación, temporización, audio, consentimiento, contratos de proveedores, reservas, exportación y conversión. Los proveedores externos se simulan. La integración MP4 usa FFmpeg local y se omite si no está instalado; en el equipo de desarrollo se ejecutó correctamente.

Estos controles verifican contratos y comportamientos concretos. No acreditan la calidad creativa de todos los modelos ni compatibilidad universal entre navegadores y dispositivos.

### 10.2 Pruebas manuales registradas

| Prueba | Evidencia y límite |
| --- | --- |
| Imágenes | Generaciones reales OpenAI y Gemini revisadas en la app; la autora valoró la mejora frente al experimento local. |
| Movimiento | Dos clips Runway de aproximadamente 5,04 s, 1280 × 720 y 24 fps; la fluidez y el origen visual siguen condicionando el resultado. |
| WebM | Exportación real de escenas y mezcla; cancelación y mantenimiento de la pestaña visible. |
| MP4 | Archivo vertical de 720 × 1280, H.264/AAC, 24 fps y 8,022 s; comprobación de cambio de fotogramas y dos pistas mezcladas mediante tonos de prueba. |
| Voz | MP3 mono, 44,1 kHz, 11,44 s; candidato conservado sin aplicación automática. |
| Música | MP3 estéreo, 44,1 kHz, 15,0465 s; candidato conservado sin aplicación automática. |
| Recuperación | Candidatos de audio y sus textos restaurados tras recarga; cambio ES/EN/ES sin perder contenido. |
| Muestras castellanas | Reproducción de muestra pública de Cristina en Chrome; muestra de Aaron disponible para elección. Sin nueva síntesis. |
| Servidor | Rangos HTTP para medios y rechazo de solicitudes inválidas o de origen ajeno en las comprobaciones realizadas. |

La exportación con mezcla se probó inicialmente con audio importado de prueba. Posteriormente se completó «Ideas que cobran vida»: tres escenas (5 + 5 + 2 s), imágenes OpenAI/Gemini, clip Runway y voz/música generadas previamente, restauradas tras recarga. Se exportó desde la app un WebM y se obtuvo MP4 de 12,033 s, H.264/AAC, 1280 × 720 y 24 fps. Ver [prueba completa](docs/experiments/02-video-completo.md). La escucha creativa de pronunciación, timbre y música corresponde a la revisión humana; la comprobación de formato o reproducción no demuestra calidad perceptual.

Los detalles están en las decisiones [007](docs/architecture/007-exportacion-borrador.md), [008](docs/architecture/008-conversion-mp4.md) y [009](docs/architecture/009-voz-musica-api.md).

### 10.3 Segunda pieza y corrección de música

La autora pidió una propuesta más cinematográfica y autorizó hasta 2 USD adicionales reutilizando audio. Se generaron dos imágenes nuevas y dos variantes de movimiento; el montaje final usa Gen-4.5, voz al 70 % y música al 85 % sin reducción automática. «Donde nacen las ideas» dura 15,041 s y se exportó desde la app a MP4. La música se verificó contra el original en el tramo sin locución; reservas nuevas de 1,85 USD, no factura confirmada. Ver [experimento 03](docs/experiments/03-cinematica-musica.md).

## 11. Seguridad, privacidad y derechos

El servidor escucha en `127.0.0.1`, valida origen y utiliza una lista explícita de archivos públicos. `.env`, `outputs/`, entornos y registros privados quedan excluidos de Git. Las claves no se entregan al navegador. Estas medidas no sustituyen autenticación, permisos por usuario ni aislamiento de trabajos para un despliegue público.

Para generar se envían a proveedores los textos, opciones y recursos requeridos por el flujo correspondiente. Los textos y resultados pueden quedar guardados localmente. Antes de trabajar con datos sensibles o de terceros será necesario concretar consentimiento, retención y condiciones aplicables.

Los siete recursos seleccionados de `studio/media/` tienen procedencia documentada en [HOME_VISUAL.md](docs/product/HOME_VISUAL.md). Las muestras de voces son URLs públicas del catálogo y se cargan al solicitar reproducción; no se clonan voces ni se distribuyen sus archivos en el repositorio.

Antes de comercializar se deben comprobar derechos de imagen, música, voces, distribución y condiciones de intermediación. Tener una API disponible no autoriza automáticamente a revender un servicio. Las referencias de terceros mantienen sus titulares y no implican afiliación. Esta memoria no concede una licencia general sobre el código o los recursos.

## 12. Plataforma futura y modelo de producto

El [plan de plataforma](docs/product/PLATAFORMA.md) propone una home pública y un estudio privado. Next.js/Vercel, MongoDB Atlas, autenticación gestionada, almacenamiento privado y trabajos duraderos son candidatos de arquitectura, no infraestructura ya construida.

El sistema deberá contemplar registro, verificación de correo, recuperación de contraseña, propiedad de proyectos y roles. La administración necesitará consultar usuarios, peticiones, errores, consumo y auditoría, con controles de acceso en el servidor.

Los correos previstos incluyen registro, bienvenida, seguridad, trabajo listo, pagos, fallos de cobro, saldo, cancelación y eliminación de cuenta. Deben distinguirse baja de suscripción y borrado de cuenta, separar marketing de comunicaciones transaccionales y evitar duplicidades con proveedores de identidad o pagos.

La estrategia inicial propuesta es una demostración pública ya renderizada y una beta privada con invitaciones y límites pequeños. Los créditos prepago se evaluarían después de medir costes reales. No se ha implementado cobro ni se ha prometido un vídeo gratuito por registro.

## 13. Limitaciones actuales

- No hay usuarios, autenticación, MongoDB, administración, pagos ni correos transaccionales implementados.
- No existe despliegue multiusuario preparado para exponer claves propias a peticiones públicas.
- La persistencia está repartida entre navegador y disco local; falta copia de seguridad e importación completa.
- El render WebM es simplificado, requiere tiempo real y pestaña visible; no reproduce exactamente el CSS.
- Falta sincronización por escena, subtitulado alineado y personas hablando con labios sincronizados.
- El hero ya usa el nuevo plano costero; el render final fiel al diseño del estudio y la continuidad visual entre planos siguen necesitando mejoras.
- Las voces castellanas elegidas tienen muestras, pero no ruta de síntesis integrada.
- No hay cancelación remota ni conciliación automática de cargos; un fallo de consulta no detiene necesariamente el trabajo del proveedor.
- La calidad visual no es determinista y la continuidad de personas entre planos no está garantizada.
- La evaluación móvil física, accesibilidad completa y rendimiento entre equipos todavía necesitan trabajo específico.

## 14. Próximos hitos y criterios de aceptación

| Prioridad | Trabajo | Resultado que permitiría darlo por completado |
| --- | --- | --- |
| 1 | Cerrar una pieza de principio a fin | Revisar, aplicar, recuperar y exportar imagen, clip, voz y música reales sin perder recursos; escuchar y ver el archivo final. |
| 2 | Voz castellana y narración por escena | Ruta oficial compatible, voz elegida por escucha, duración medida y propuesta de ajuste temporal revisable. |
| 3 | Subtítulos y persona hablando | Texto alineado verificable y prueba separada de sincronización labial, con consentimiento y presupuesto propios. |
| 4 | Mejorar demo y render | Hero costero actualizado; siguiente objetivo: render reproducible con composición fiel al estudio. |
| 5 | Base multiusuario | Identidad, permisos, almacenamiento privado, cola duradera y reservas atómicas antes de abrir acceso. |
| 6 | Beta y monetización | Medir coste por pieza, calidad y fallos; después validar créditos, pagos y comunicaciones. |

Las clases de Jobescape pueden aportar pautas para preguntas de briefing, guías y rúbricas propias. Su revisión se hará por módulos relevantes, sin dar por completadas clases no revisadas ni copiar o redistribuir material del curso.

### Prioridad tras la revisión del hero

El nuevo hero costero y la película con sonido bajo demanda ya están incorporados a la home. La siguiente fase propuesta es preparar el acceso privado: identidad y recuperación de contraseña, proyectos con propiedad y almacenamiento en servidor, y administración de trabajos y límites por usuario. El despliegue, las cuentas y los pagos siguen sin implementar; la beta deberá validar costes antes de abrir la contratación. La mejora del render y del ajuste audiovisual continúa como línea técnica paralela.

### Revisión del 21/12/2026 · Núcleo agéntico y prevención de suplantación

La autora plantea especialistas por etapa coordinados por un orquestador como parte central del valor del producto. Se documentan responsabilidades, artefactos versionados, permisos mínimos, revisión humana, presupuestos y un control de políticas independiente de los modelos. Para la primera beta se propone identidad sintética ficticia y voces de catálogo, sin clonación de voces o rostros reales. La primera implementación propuesta coordina briefing, guion y dirección visual con Ollama, sin gasto nuevo de medios. Es diseño pendiente de implementación y evaluación, no protección contra deepfakes ya disponible. Ver [arquitectura agéntica](docs/product/ARQUITECTURA_AGENTICA.md).

### Selección del motor · Investigación inicial

Por petición de la autora se investigan Jaato y LangGraph antes de implementar el núcleo. La recomendación provisional favorece LangGraph JavaScript por integración con Node y etapas con revisión, manteniendo Jaato como candidato con runtime Python separado y cliente TypeScript. No se han instalado paquetes ni ejecutado una comparativa. Véase [evaluación y prueba de selección](docs/architecture/011-evaluacion-framework-agentico.md).

### Primer piloto implementado · LangGraph y SQLite

Se seleccionó LangGraph JavaScript y se implementó un recorrido local real: briefing, guion y dirección visual, con revisión entre etapas y checkpoints SQLite. Se añadieron diez pruebas y se ejecutaron tres inferencias reales con Qwen en Ollama desde la app; el guion se recuperó tras reiniciar sin regenerarlo. Se creó un nuevo borrador de tres escenas, conservando los siete proyectos anteriores. La calidad creativa del primer resultado necesita corrección: validar esquemas no acredita una buena narración o continuidad. El piloto solo admite escenarios ficticios predefinidos y no ejecuta herramientas de medios ni protección global contra suplantación. Véase [arquitectura 012](docs/architecture/012-piloto-langgraph.md).

## 15. Aprendizajes

La calidad del recurso de origen condiciona el movimiento: animar una imagen insuficiente no resuelve sus defectos. También resulta necesario distinguir una animación de encuadre de una persona con movimiento generado y natural.

El desarrollo ha mostrado la importancia de conservar contexto entre pasos, separar candidato de recurso aplicado y verificar una pieza exportada además de la vista previa. La disponibilidad técnica de un proveedor no garantiza acento, licencia comercial, coste final o calidad narrativa.

La siguiente etapa debe consolidar un recorrido completo antes de ampliar el número de proveedores o abrir el acceso. El valor del estudio dependerá de que ayude a producir piezas mejores con decisiones claras y costes previsibles.

## 16. Documentación y referencias

- [README en castellano](README.md) y [README in English](README.en.md): instalación y resumen funcional.
- [Visión inicial](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) y [plan de plataforma](docs/product/PLATAFORMA.md).
- [Claves y presupuestos](docs/setup/PROVIDER_KEYS.md).
- [Home y recursos](docs/product/HOME_VISUAL.md).
- [Exportación WebM](docs/architecture/007-exportacion-borrador.md), [MP4](docs/architecture/008-conversion-mp4.md) y [audio](docs/architecture/009-voz-musica-api.md).
- [Narración y sincronización labial previstas](docs/product/VOZ_SINCRONIZADA.md).
- [Documentación oficial Runway](https://docs.dev.runwayml.com/api.md) y [tarifas de referencia](https://docs.dev.runwayml.com/guides/pricing/).
- [Idioma y acento en ElevenLabs](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-i-select-the-language-and-accent) y [condiciones de Eleven Music](https://elevenlabs.io/music-terms).

Las referencias técnicas corresponden a las consultas registradas durante el desarrollo. Los modelos, precios y condiciones pueden cambiar; se deben volver a verificar antes de nuevas integraciones o comercialización.

## 17. Autora y contacto

**© 2026 Araceli Fradejas Muñoz · tAilorStudio**

Idea, diseño, dirección creativa y desarrollo de este proyecto personal.

[GitHub](https://github.com/AraceliFradejas) · [LinkedIn](https://www.linkedin.com/in/araceli-fradejas-munoz-transformaciondigital/) · [X](https://twitter.com/AraceliFradejas) · [Medium](https://medium.com/@araceli.fradejas) · [YouTube](https://www.youtube.com/@aracelifradejasmunoz2758)

### Correcciones y revisión editorial del piloto

Se añadieron formularios de corrección por etapa pendiente, historial persistente y restauración como nueva versión, sin repetir llamadas al modelo. Los avisos editoriales requieren reconocimiento cuando existen; no son moderación ni garantía de calidad. En ese incremento la suite alcanzó 93 pruebas. En Chrome se guardó y recuperó tras recargar la versión 2 de un briefing generado con Qwen local, conservando el proyecto original y sin gasto de APIs. El recorrido queda pendiente de revisión. [Diseño y límites](docs/architecture/013-correcciones-calidad.md).

### Producción supervisada conectada al recorrido

Se conectaron los adaptadores existentes de imagen, voz, música y comparación de vídeo al recorrido aprobado, mediante operaciones persistentes con revisión de contenido, autorización de coste y límite acumulado. El vídeo depende de una imagen aceptada; no hay continuación automática ni reintentos de envíos inciertos. En ese incremento la suite alcanzó 99 pruebas. En Chrome se verificó preparación sin gasto y bloqueo sin autorización. No se generaron medios nuevos. La incorporación al proyecto se implementó en el incremento siguiente; el render profesional sigue pendiente. [Arquitectura 014 y diagrama](docs/architecture/014-produccion-supervisada.md).

### Montaje de medios aceptados

La producción supervisada ya crea una copia con la imagen elegida por plano, variantes de vídeo y pistas opcionales. Valida origen, versiones y archivos; abre la vista previa y conecta el mezclador para usar la exportación existente. Conserva el guion y sus duraciones. En ese incremento la suite alcanzó 105 pruebas; en Chrome se comprobó el bloqueo cuando faltan imágenes. No se generaron nuevos medios ni se exportó otra película completa. La sincronización fina de voz y el lipsync siguen pendientes. [Arquitectura 015](docs/architecture/015-montaje-revisado.md).

### Mapa visual del equipo creativo

Se añadió un mapa de preproducción con orquestador y tres especialistas, conectores, estados textuales y contador de etapas aprobadas. El trabajo activo usa un pulso violeta; la revisión humana es ámbar y las aprobaciones verdes. No se animan etapas pendientes ni se muestran porcentajes de progreso. La pérdida de consulta detiene la animación y señala el estado sin actualizar. Compatible con movimiento reducido y etiquetas ES/EN. Chrome: comprobados el diseño y los estados pendientes de revisión en ambos idiomas; las ramas de ejecución, parada y desconexión se comprobaron con datos de estado, sin nuevas inferencias ni gasto. Los medios conservan su actualización explícita.

### Simulación visual del recorrido

Se añadió una demostración de siete estados con reproducción, pausa y avance manual. Usa datos ilustrativos solo en memoria: no llama a modelos ni APIs de medios, no aprueba propuestas reales y no guarda cambios en proyectos. Chrome: verificados el inicio y el relevo visual del briefing al guionista.

### Seguimiento automático de medios

Los envíos activos se consultan con lecturas cada cuatro segundos en la pantalla de producción visible. Se reemplazan solo las tarjetas cuyo contenido cambia y el resumen del equipo; los controles de montaje y reproductores sin cambios se conservan. Las selecciones de campos se recuperan también tras una acción manual; las casillas de autorización requieren nueva confirmación. El seguimiento se detiene al terminar, salir o fallar la conexión. Una acción humana invalida consultas pendientes para evitar que una respuesta antigua sobrescriba su revisión. Tres pruebas simuladas verifican actualización sin reconstrucción de formularios, respuesta tardía y desconexión. Total: 108 pruebas. No se generaron medios nuevos.

### Retirada de la simulación visual

La demostración temporal se retiró a petición de la autora. Se eliminaron sus botones, temporizador, estados ficticios, estilos y traducciones. El mapa queda vinculado exclusivamente a recorridos y trabajos reales: anima tareas activas y se detiene durante revisión, finalización o pérdida de conexión.

### Consolidación para GitHub · 21/12/2026

Este incremento reúne corrección versionada y avisos editoriales, operaciones de producción con autorización y reserva por envío, montaje de medios aceptados, mapa del equipo basado en ejecución real y consulta automática de trabajos sin perder selecciones. La simulación temporal ha sido retirada. Se actualizan README ES/EN y diagramas. Total actual: 108 pruebas. No se realizaron generaciones facturables en este incremento; la nueva prueba audiovisual completa, alineación fina de voz, lip sync, cuentas y despliegue público siguen pendientes.

### Apariencia configurable y jerarquía de proyectos

Se añadieron temas claro, oscuro y según el sistema, con elección persistente y compartida entre home y estudio. El lienzo del vídeo conserva su dirección artística. La importación JSON pasa a un desplegable secundario para priorizar crear y continuar proyectos. Chrome: comprobados ambos temas, briefing y persistencia al navegar; la opción Sistema y la sincronización entre pestañas se verificaron en un entorno simulado. No se considera una evaluación con usuarios ni una auditoría completa de accesibilidad. Véase [arquitectura 016](docs/architecture/016-apariencia-usabilidad.md).

### Simplificación por tarea

Briefing ahora separa Mi idea de Equipo creativo · Piloto. La vista inicial contiene tres campos y una acción para continuar; formato, idioma y ayuda permanecen accesibles bajo desplegables. Los agentes muestran abierta solo la propuesta actual y conservan el mapa real. El contenido y coste de cada operación siguen visibles, con JSON técnico plegado. El montaje espera a contar con imágenes aceptadas y los controles de audio se despliegan desde la vista previa. Se comprobaron en Chrome ambas vistas de Briefing sin llamadas de pago. [Arquitectura 017](docs/architecture/017-divulgacion-progresiva.md).

### Continuación contextual de proyectos

Las tarjetas y la acción principal muestran el siguiente paso según el contenido del proyecto. Se abre la pantalla y, si corresponde, la escena y el inspector pendientes, en lugar de comenzar siempre por el mismo punto. La guía admite piezas gráficas y silenciosas; no regenera ni modifica contenido y no sustituye la revisión audiovisual. Chrome: verificadas las rutas a briefing incompleto y vista previa de una pieza existente. Cuatro pruebas nuevas elevan el total a 112. [Arquitectura 018](docs/architecture/018-continuacion-contextual.md).

### Comprobación de exportación y validación audiovisual

La exportación comprueba recursos, pistas y duración antes de grabar. Las consultas HEAD al servidor verifican metadatos y archivos sin llamar a proveedores ni leer bytes completos. Se ofrecen acciones para corregir y avisos explícitos para locución ausente, silenciada o demasiado larga. Nueve pruebas nuevas elevan el total a 121. En Chrome se reexportó Donde nacen las ideas con sus medios existentes: WebM completado y conversión MP4 completada, con enlaces de descarga disponibles en el diálogo. No se generaron recursos nuevos ni se consumieron APIs. La prueba de una nueva pieza desde el recorrido de producción supervisada sigue pendiente. [Arquitectura 019](docs/architecture/019-comprobacion-exportacion.md).

### Biblioteca de recursos generados

Se añadió una biblioteca contextual de imágenes, clips, locuciones y música guardados en el servidor local. Solo muestra trabajos completados con archivo disponible; conserva las referencias originales, sin regenerar ni alterar reservas. Se previsualiza antes de aplicar y se puede deshacer la última sustitución durante la sesión. La generación nueva de audio queda plegada para priorizar reutilizar e importar. Cinco pruebas nuevas elevan el total a 126. En Chrome se comprobaron las cuatro categorías y se aplicaron y deshicieron una imagen y una locución, conservando el guion y las duraciones. La exportación previa permanece disponible en otra pestaña. [Arquitectura 020](docs/architecture/020-biblioteca-local.md).

### Copias locales de proyectos e historial recuperable

Se añadió persistencia de versiones inmutables en SQLite local, independiente de los checkpoints agénticos. El editor conserva su guardado del navegador y agrupa copias automáticas, con revisión base para no sobrescribir otra pestaña. El encabezado muestra estado y abre el historial. Recuperar crea otra copia y vuelve a cargar referencias y pistas disponibles. Las nueve pruebas nuevas elevan el total a 135. En Chrome se copiaron los ocho proyectos y se recuperó Donde nacen las ideas como noveno proyecto, conservando el original y sus medios aplicados. No se generaron recursos nuevos. Los archivos no se empaquetan y todavía no hay cuentas, propiedad multiusuario ni copia externa. [Arquitectura 021](docs/architecture/021-historial-proyectos.md).

### Render MP4 HD local · 21/12/2026

Se incorpora render 1080p/24 fps de hasta doce escenas cinematográficas, conservando duraciones, encuadre y mezcla, con títulos opcionales dibujados como PNG en el navegador. El servidor compone mediante FFmpeg, verifica el archivo con FFprobe y conserva estado, progreso real y descarga; permite cancelar, consultar al reabrir e identificar trabajos interrumpidos sin repetirlos. El borrador WebM continúa para composiciones gráficas. Cuatro pruebas nuevas elevan el total a 139. En Chrome se exportó y descargó Donde nacen las ideas: 15 s, 360 fotogramas, H.264 1920 × 1080, AAC, 9.404.849 bytes. Se revisó un fotograma con títulos del plano central. Sin llamadas de pago. La ampliación no mejora el detalle de las fuentes; siguen pendientes subtítulos alineados, transiciones, lip sync, cuentas y render distribuido. [Arquitectura 022](docs/architecture/022-render-mp4-hd.md).

### Revisión del MP4 en la app

Se añadió un reproductor al diálogo de exportación para revisar el archivo final antes de descargarlo. Al reabrir muestra el último render completado y permite consultar los anteriores, con fecha, duración, resolución y estado de títulos. Advierte si el archivo pertenece a una versión anterior del proyecto. Sin reproducción automática; cambiar o cerrar detiene el vídeo. La ruta de previsualización mantiene rangos y descarga separada. Chrome: comprobadas reproducción y búsqueda hasta el plano final de Donde nacen las ideas reutilizando su MP4. Comprobación sintáctica y 139 pruebas correctas. Sin nuevas generaciones ni cargos.

### Subtítulos SRT revisables

Se añadió Vista previa → Subtítulos: borrador por escena con texto de locución y tiempos editables en segundos con precisión de milisegundos. Los huecos sin locución se conservan; se rechazan textos vacíos, intervalos invertidos, solapados o fuera de montaje. El SRT usa UTF-8 y tiempos estándar. Se escapan etiquetas y colapsan controles para evitar bloques ajenos al texto. El proyecto no cambia y los ajustes solo duran mientras el diálogo permanece abierto. No hay reconocimiento de voz, alineación por palabra, inserción en MP4 ni aplicación a renders históricos. Chrome: comprobada descarga SRT de Donde nacen las ideas, tres entradas y 274 bytes. Tres pruebas nuevas elevan el total a 142; sin nuevas generaciones ni cargos. [Arquitectura 023](docs/architecture/023-subtitulos-srt.md).

### Previsualización de subtítulos sobre el render

El diálogo de subtítulos busca un MP4 completado de la misma versión y duración; si no existe mantiene la descarga sin mezclar otro guion. Se muestran entradas mediante TextTrack/VTTCue, con actualización explícita y reproducción desde el inicio de cada entrada. Editar invalida la pista anterior y la descarga; cerrar detiene vídeo y consulta. Los renders con texto incrustado muestran un aviso de duplicación. Se corrigió una interferencia de campos que escribía metadatos del proyecto al editar el diálogo, aislándolos del guardado general. La prueba adicional de correspondencia de versiones eleva el total a 143. Chrome: comprobados subtítulos sobre vídeo y reproducción desde una entrada. Se reutilizan medios y render local, sin generación facturable.

Verificación final de la revisión: render local sin títulos de la copia recuperada, subtítulos visibles en reproducción y reapertura con coincidencia de versión tras editar, sin escritura en el proyecto. Se conserva el montaje y la descarga de SRT separados.

### Borradores de subtítulos guardados en navegador

Se añadió Guardar ajustes y recuperación al reabrir, separados del proyecto y del render. La base incluye guion, orden, duraciones, idioma y referencia de voz generada; si cambia se ofrece un borrador nuevo con aviso antes de sustituir el anterior. Se comprueba el registro previo para detectar conflictos habituales entre ventanas; no es una transacción entre pestañas. Se conservan datos dañados y se muestran errores de cuota con alternativa de descargar SRT. Máximo 50 proyectos y 2 MiB. No se incluyen borradores en el JSON o historial del proyecto, y sustituir voz importada exige revisión manual. Dos pruebas elevan el total a 145. Chrome: recuperado ajuste de 3,95 s al reabrir y restaurados los 4 s originales tras la prueba, manteniendo el render válido. Sin APIs ni render nuevo.

### Importación SRT revisable y reversible

Se incorporó importación de SRT UTF-8 local, con límite de 1 MiB, 50 entradas y tiempos dentro del montaje. El archivo se valida antes de ofrecer Aplicar SRT al editor; después se revisa, previsualiza, guarda o deshace durante la sesión. La importación no sobrescribe el borrador guardado automáticamente y admite un número de entradas distinto al de escenas. El texto multilínea se normaliza y las etiquetas se tratan como texto literal. Dos pruebas elevan el total a 147. Chrome: aplicado un archivo de dos entradas y deshecho para recuperar las tres anteriores con sus tiempos y textos. Sin guardar el archivo de prueba, sin medios nuevos ni llamadas a APIs.


## Producción navideña · 21/12/2026

Se desarrolla una pantalla específica de producción local para un cuento de un minuto, vertical 9:16, sin revelar el producto. La autora aprueba la estética de nogal, latón, azul noche y luz dorada, la música original y la protagonista ficticia Arucci como niña exploradora acompañada de un zorro de papel. La referencia de HeyGen se conserva únicamente entre los recursos privados.

La producción usa un registro SQLite independiente, reservas anteriores al envío, acciones únicas, revisión de fotogramas antes de animar y hasta tres trabajos simultáneos. Los límites autorizados son 15 USD Runway y 1500 créditos ElevenLabs, sin aumentar los de otras pruebas. La conciliación de voz conserva las reservas originales y comprueba los cargos contra el saldo de suscripción.

Se descarta la voz artificialmente pausada y se aprueba una narración ampliada de 162 palabras a velocidad normal, medida en 56,796 segundos. Después se prepara solo un remate aspiracional: «Porque algunos sueños solo esperan a que les abras la puerta. Que el próximo en cobrar vida sea el tuyo». Se conserva el resto de la interpretación y la partitura aprobada.

El montaje específico utiliza FFmpeg local, fundidos de 0,375 segundos sin acortar la pieza, firma independiente, mezcla de voz y música y salida H.264/AAC de 1080 × 1920 a 24 fps. Las fuentes de vídeo son 720 × 1280; el aumento de resolución es local. No hay sincronización labial ni publicación automática. [Decisión técnica y límites](docs/architecture/024-produccion-navidad.md).

Primer montaje completo verificado: 60,000 segundos, 1440 fotogramas, H.264/AAC, 1080 × 1920 y 87.250.979 bytes. Decodificación completa sin errores; proyecto exportable validado mediante importación como copia. Reserva Runway: 810 créditos; voces y cierre: 960 créditos ElevenLabs conciliados con la suscripción. Suite: 157 pruebas correctas, sin consumo de API en tests. La autora ha revisado la reproducción completa en Chrome y aprueba esta primera versión con el comentario «PRECIOSO!!!!!».

### Cierre de la sesión y continuidad

Se conserva la primera película navideña aprobada y sus medios en local, además de un archivo de respaldo privado con el montaje, proyecto compatible, imágenes, clips, pistas y una copia consistente del registro SQLite. Las claves y autorizaciones privadas no forman parte del commit ni del respaldo de medios. El siguiente paso será decidir el texto del post y la publicación, que corresponde a la autora; no se ha publicado ni desplegado en Vercel. No regenerar la voz, música o imágenes aprobadas al retomar. El SRT inicial sigue siendo un borrador anterior y necesita adaptarse si se quieren subtítulos de la película final.
