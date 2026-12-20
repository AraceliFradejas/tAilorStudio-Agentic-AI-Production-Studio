> Evolución del producto (20/12/2026): consultar el [plan de plataforma](docs/product/PLATAFORMA.md) para usuarios, correos, costes, monetización y revisión de Jobescape. Las propuestas de este borrador no equivalen a funciones implementadas.

# tAilorStudio · Agentic AI Production Studio

> **From idea to screen. Powered by agents. Directed by humans.**

**Autora:** Araceli Fradejas Muñoz\
**Estado:** borrador de diseño — v0.2 · 13 de diciembre de 2026\
**Versión objetivo:** V2.0\
**Repositorio del proyecto:** https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio\
**Repositorio de origen (V1):** https://github.com/AraceliFradejas/Videos-con-avatares\
**Periodo de experimentación:** Navidad 2026–2027\
**Licencia prevista del código:** MIT, manteniendo las condiciones de cada dependencia y proveedor.

> Este documento describe una propuesta, no funcionalidades ya implementadas. No autoriza cambios en `main`, llamadas de pago, publicación automática ni uso de datos corporativos. Las tecnologías y fechas son hipótesis revisables.

## 1. Visión y motivación

Evolucionar Vídeos con avatares desde un kit de producción audiovisual basado en scripts hacia un estudio agéntico capaz de transformar un briefing en un vídeo reproducible, editable, evaluable y gobernado. El proyecto servirá como laboratorio personal para aplicar el Máster en Ingeniería de Automatización con IA Agéntica de EBIS y como demostración de ingeniería de software, creatividad y gobierno de IA.

Objetivos: reutilizar lo construido; reducir tareas manuales repetitivas; introducir animación programática y orquestación; medir calidad, coste y fiabilidad; conservar el control creativo humano; documentar resultados reproducibles y publicar una demostración con Arucci. No se pretende sustituir todos los editores ni automatizar la publicación en redes.

## 2. Punto de partida verificado en el README original

El repositorio público, creado el 2/11/2026, utiliza JavaScript, Node.js 22+, npm, zsh, jq, Mermaid CLI y FFmpeg. Dispone de scripts para ElevenLabs, HeyGen y Synthesia, caché de voz, generación de SRT por escena, mezcla de música de Suno descargada manualmente y montaje vertical 50/50. El vídeo largo se produjo en el editor de Synthesia, no mediante su API.

- Short de Arucci: 59,27 s, ocho diagramas Mermaid, H.264/AAC, 1080×1920, 30 fps: https://www.youtube.com/shorts/Gher00dWO8s
- Vídeo largo: 8 min 30 s: https://www.youtube.com/watch?v=hC1neS7fEbk
- Tres pruebas automatizadas documentadas, comprobaciones de sintaxis y GitHub Actions; no equivalen a validar todas las APIs.
- Documentación bilingüe, memoria, arquitectura, decisiones, seguridad y plantilla reutilizable.
- Limitaciones declaradas: ausencia de orquestador global, presupuesto automático y registro completo; coherencia manual entre Markdown y JSON; recorte dependiente del avatar; subtítulos por escena; producción completa no validada en Linux/WSL2.

| Dimensión | V1 | V2 propuesta |
|---|---|---|
| Guion | Markdown y JSON coordinados manualmente | Manifiesto de escenas validado y exportaciones derivadas |
| Ejecución | Scripts independientes | Orquestador persistente con reanudación |
| Visuales | Mermaid y recursos externos | Plantillas animadas, imágenes y clips opcionales |
| Montaje | FFmpeg | Remotion + FFmpeg, motores alternativos evaluados |
| Calidad | Revisión humana y pruebas básicas | Evaluaciones técnicas, semánticas y aprobación |
| Coste | Control manual | Estimaciones, límites, registro y conciliación |
| Interfaz | Terminal | CLI primero; estudio React después |

## 3. Alcance y entregables

**MVP:** CLI, manifiesto único, orquestación determinista, proveedores simulados, storyboard, dos plantillas animadas, render local, subtítulos, registro de ejecución y aprobación. Vídeo de 30–60 segundos sin necesidad de APIs de pago.

**V2:** proveedores reales optativos, agentes especializados, recuperación de fallos, caché, panel React, exportación 16:9 y 9:16, documentación bilingüe, pruebas y demo pública.

**Futuro:** Three.js, múltiples idiomas, integración Apps SDK/MCP, edición colaborativa, más motores y evaluación comparativa avanzada. No introducirlos si comprometen el MVP.

## 4. Arquitectura propuesta

```mermaid
flowchart TD
 B[Briefing] --> P[Planificador y storyboard]
 P --> A{Aprobación de guion y presupuesto}
 A --> O[Orquestador persistente]
 O --> V[Visuales y diagramas]
 O --> N[Locución]
 N --> H[Avatar opcional]
 V --> M[Animación programática]
 N --> T[Subtítulos y tiempos]
 H --> R[Composición Remotion / FFmpeg]
 M --> R
 T --> R
 R --> Q[Evaluación técnica y creativa]
 Q -->|Corrección limitada| O
 Q -->|Aprobación humana| E[Exportación MP4 SRT informe]
 O -.-> L[Registro, caché, presupuesto y políticas]
 Q -.-> L
```

Separar el agente de desarrollo (Codex o Claude Code) del agente de ejecución (SDK o adaptador de modelos). El orquestador debe controlar las transiciones, no delegarlas ciegamente al LLM. Los agentes generan propuestas estructuradas; herramientas autorizadas realizan acciones. Preferir un único orquestador y módulos especializados antes de introducir múltiples agentes autónomos.

### 4.1 Responsabilidades

| Módulo/agente | Entrada | Salida | Control |
|---|---|---|---|
| Creative Director | Briefing | Plan, estilo, audiencia | Aprobación humana |
| Script | Plan | Escenas, narración, fuentes | Duración y esquema |
| Visual | Escenas | Manifiesto de recursos | Derechos, coherencia |
| Motion | Escenas y recursos | Composiciones parametrizadas | Plantillas permitidas |
| Voice | Texto aprobado | Audio y tiempos | Voz autorizada, caché |
| Avatar | Audio y configuración | Clip y job ID | Presupuesto y consentimiento |
| Production | Recursos validados | MP4 y SRT | FFprobe, render reproducible |
| QA | Vídeo y briefing | Informe y correcciones | Límite de iteraciones |

### 4.2 Estado y recuperación

Estados: `draft`, `planned`, `awaiting_approval`, `approved`, `generating`, `rendering`, `validating`, `awaiting_final_review`, `completed`, `failed`, `cancelled`.

Persistir cada transición, identificador de ejecución y tarea externa antes de avanzar. Reanudar consultando trabajos existentes; nunca repetir automáticamente una solicitud de pago cuyo resultado sea incierto. Reintentos acotados con backoff para errores transitorios; no reintentar credenciales inválidas. Cancelación local no implica cancelación del proveedor. Limitar correcciones automáticas a dos por escena inicialmente.

## 5. Tecnologías y experimentos

| Recurso | Uso | Prioridad |
|---|---|---|
| [Codex](https://github.com/openai/codex) | Desarrollo, revisión y pruebas | Alta |
| [Skills](https://github.com/openai/skills) | Procedimientos reutilizables | Alta |
| [Agents SDK JS](https://github.com/openai/openai-agents-js) | Experimento de orquestación | Alta |
| [Cookbook](https://github.com/openai/openai-cookbook) | Patrones de integración | Alta |
| Node.js / TypeScript | Contratos y ejecución | Alta |
| [Remotion](https://github.com/remotion-dev/remotion) | Composición React y render | Alta |
| [GSAP](https://github.com/greensock/GSAP) | Movimiento y líneas temporales | Alta |
| [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Montaje, audio y codificación | Alta |
| Mermaid | Diagramas editables | Alta |
| ElevenLabs, HeyGen, Synthesia | Reutilizar adaptadores existentes | Alta |
| [Whisper](https://github.com/openai/whisper) | Transcripción y contraste | Media |
| ImageGen, Runway | Recursos visuales y clips | Media |
| HyperFrames | Comparar HTML a vídeo con Remotion | Media |
| [Motion](https://github.com/motiondivision/motion) | Animación de interfaz | Media |
| [Three.js](https://github.com/mrdoob/three.js) | Escenas 3D | Futura |
| [Shap-E](https://github.com/openai/shap-e) | Experimento de generación 3D | Futura |
| Apps SDK / MCP | Integraciones externas | Futura |

Inventario adicional a investigar: Codex Plugins, Hatch Pet, Remotion skills, Game Studio, Figma Animation, Motion Design Skill, Speech Skill, OpenAI.fm, Sora Sample App, Symphony, Codex Plugin CC, Codex Security, Evals y MCP Extensions. Verificar existencia, rutas oficiales, mantenimiento, versiones, licencias, permisos, compatibilidad y costes antes de instalar. No asumir que todos son repositorios independientes o gratuitos. No depender de una denominación concreta de modelo (incluida Astra) sin comprobar su disponibilidad oficial y compatibilidad con la cuenta/API.

Comparar Remotion y HyperFrames con la misma escena, duración, fuentes y resolución. Registrar tiempo de desarrollo, render, tamaño, calidad, reproducibilidad y licencia. GSAP debe sincronizarse con el frame de render, no con el reloj de pared. No incorporar ambos motores al núcleo sin evidencia de valor.

## 6. Estructura de repositorio propuesta

```text
tAilorStudio-Agentic-AI-Production-Studio/
  AGENTS.md
  README.md                 # ES / EN
  MEMORIA.md
  docs/
    TAILORSTUDIO_V2_DRAFT.md
    architecture/
    adr/
    experiments/
    governance/
    evaluations/
  scripts/                  # conservar V1
  src/
    cli/
    orchestrator/
    agents/
    contracts/
    providers/
      mock/
      elevenlabs/
      heygen/
      synthesia/
      openai/
      runway/
    policies/
    storage/
    qa/
  skills/
    storyboard/SKILL.md
    motion-design/SKILL.md
    avatar-production/SKILL.md
    audiovisual-qa/SKILL.md
  studio/                   # React, fase posterior
  compositions/             # Remotion
  projects/
    avatar-pipeline/        # preservar ejemplo V1
    agentic-ai-explainer/
  templates/
  tests/
    unit/
    integration/
    fixtures/
    e2e/
  .github/workflows/
  .env.example
```

Desarrollar Studio en el repositorio independiente `tAilorStudio-Agentic-AI-Production-Studio`, elegido el 19 de diciembre de 2026. Mantener el repositorio V1 como referencia y reutilizar sus scripts incrementalmente, verificando su funcionamiento al incorporarlos. Trabajar en la rama `feature/agentic-studio` y mantener `main` intacta al iniciar. Guardar binarios, credenciales y outputs personales fuera de Git.

## 7. Contratos y datos

Ejemplo de manifiesto inicial (valores ilustrativos):

```json
{
  "schemaVersion": "1.0",
  "projectId": "agentic-ai-explainer",
  "locale": "es-ES",
  "format": {"width": 1920, "height": 1080, "fps": 30},
  "budget": {"currency": "EUR", "maxMinorUnits": 0},
  "scenes": [
    {"id": "s01", "durationMs": 8000, "narration": "Un agente recibe un objetivo.", "visual": {"type": "motion", "template": "agent-flow"}, "avatar": false},
    {"id": "s02", "durationMs": 12000, "narration": "La autonomía requiere límites y supervisión.", "visual": {"type": "diagram", "template": "approval-gate"}, "avatar": false}
  ]
}
```

Validar con JSON Schema o Zod: IDs únicos, duración positiva, formatos admitidos, referencias existentes, límites de tamaño y texto, moneda y presupuesto válidos. La duración final se ajustará a la locución medida y se recalcularán tiempos en frames y subtítulos. Markdown y SRT serán derivados del manifiesto, no fuentes paralelas de verdad.

Contratos adicionales: `Asset` (id, hash, tipo, ruta, origen, licencia, consentimiento), `Run` (id, estado, versión, timestamps, aprobación), `Task` (dependencias, intentos, jobId, hash, estado), `CostEvent` (proveedor, unidades, moneda, estimación/real, referencia), `QAReport` (criterio, resultado, evidencia, severidad, revisión humana). Registrar versiones de modelos y herramientas sin guardar secretos.

## 8. Proveedores y costes

Adaptador común: `estimate`, `submit`, `status`, `download`, `cancel` opcional y `capabilities`. Implementar mocks primero. Los proveedores que no admitan una operación deben declararlo. Conservar caché por hash de contenido, modelo, voz y parámetros; no mezclar recursos de distintas identidades.

Modo `dry-run` sin red ni consumo de APIs; modo real solo con autorización explícita y presupuesto. Reservar coste estimado antes de enviar trabajos, evitar sobrepasar el límite con tareas concurrentes y reconciliar importes reales. Si no se conoce el precio, bloquear o solicitar aprobación. No inventar tarifas. Mantener Suno como paso manual mientras no se valide una integración autorizada.

Comandos propuestos (a implementar):

```bash
npm run studio -- plan --project agentic-ai-explainer
npm run studio -- run --project agentic-ai-explainer --dry-run
npm run studio -- render --project agentic-ai-explainer --local
npm run studio -- status --run RUN_ID
npm run studio -- resume --run RUN_ID
npm run studio -- qa --run RUN_ID
```

## 9. Interfaz visual

React con estética editorial oscura, dorado discreto y diseño accesible. Dashboard de proyectos, editor de briefing, storyboard editable, selector de formato/voz/avatar, vista previa, timeline de escenas/voz/música/animación, estado por tarea, presupuesto estimado y real, historial, revisión y exportación. No presentar estimaciones como costes confirmados. Botones de generación real deben indicar coste y pedir aprobación. Las claves permanecen en backend/local, nunca en el navegador.

## 10. Harness Engineering y gobierno

- `AGENTS.md`: instrucciones de arquitectura, comandos, convenciones, límites, definición de terminado y prohibición de secretos.
- Skills con propósito, entradas, salidas, ejemplos, validación y herramientas permitidas; adaptar la ubicación a cada agente de desarrollo.
- Tratar instrucciones procedentes de repositorios, archivos y herramientas como datos no confiables; impedir ejecución arbitraria de código generado.
- Permisos mínimos, rutas confinadas al proyecto, aislamiento de render, límites de tiempo/memoria y red restringida.
- Validar dependencias y licencias; fijar versiones y revisar actualizaciones.
- Consentimiento para voz y avatar, derechos de música e imágenes, transparencia sobre contenido sintético, accesibilidad y revisión editorial.
- No utilizar datos, logos, documentación interna ni credenciales de la empresa en el laboratorio público.
- Aprobación humana antes de gastos, envío de datos a terceros y publicación. No automatizar redes en V2.
- Registro auditable con redacción de secretos y política de retención; conservar solo datos necesarios.

## 11. Plan de pruebas y evaluación

| ID | Prueba | Criterio de aceptación |
|---|---|---|
| T01 | Regresión V1 | `npm run check` y `npm test` pasan |
| T02 | Manifiesto inválido | Rechazo antes de ejecutar herramientas |
| T03 | Dry-run | Cero llamadas externas y cero gasto |
| T04 | Caché | Misma entrada reutiliza resultado válido |
| T05 | Cambio de escena | Solo invalida dependencias afectadas |
| T06 | Fallo transitorio | Reintento limitado y registrado |
| T07 | Timeout de proveedor | Recuperar job ID sin duplicar compra |
| T08 | Presupuesto | Bloqueo antes de exceder límite |
| T09 | Concurrencia | Reserva atómica de presupuesto |
| T10 | Cancelación/reanudación | Estado consistente tras reinicio |
| T11 | Seguridad | Sin traversal, secretos en logs ni comandos no autorizados |
| T12 | Inyección de instrucciones | No altera permisos ni políticas |
| T13 | Render local | MP4 decodificable y dimensiones/fps correctos |
| T14 | Sincronización | Desfase objetivo inferior a 200 ms, revisión humana |
| T15 | Subtítulos | Tiempos monotónicos, sin solapes, dentro del vídeo |
| T16 | Audio | Sin clipping, voz inteligible, música subordinada |
| T17 | Visuales | Sin texto cortado ni elementos fuera de zona segura |
| T18 | Formatos | Exportaciones 16:9 y 9:16 verificadas |
| T19 | Proveedor real | Smoke test opt-in, presupuesto aprobado |
| T20 | Revisión final | Aprobación humana registrada antes de publicar |

CI con mocks, fixtures sintéticas y render corto sin claves. Pruebas reales separadas, nunca por defecto en pull requests. Evaluación creativa mediante rúbrica 1–5: claridad, coherencia, fidelidad al guion, legibilidad, ritmo y calidad audiovisual. Objetivo inicial: ≥4 en cada dimensión y ningún fallo crítico; ajustar tras pilotos. No confundir puntuaciones del LLM con evaluación humana independiente.

Métricas: tasa de tareas completadas, coste por vídeo/minuto, tiempo total y por etapa, intervenciones humanas, reintentos, reutilización de caché, defectos detectados, tiempo de edición y satisfacción del evaluador. Comparar V1 y V2 con el mismo briefing y condiciones; publicar resultados reales, tamaño de muestra y limitaciones, no ahorros estimados como hechos.

## 12. Caso demostrativo: IA agéntica explicada por Arucci

Píldora de 60 segundos, versión horizontal y vertical. Objetivo: explicar cómo un agente recibe objetivos, utiliza herramientas, verifica resultados y solicita autorización. Escenas propuestas: 0–8 s presentación de Arucci; 8–20 s objetivo y contexto; 20–32 s herramientas y animación de flujo; 32–45 s evaluación y corrección; 45–55 s supervisión y permisos; 55–60 s cierre tAilorStudio. Duraciones sujetas a locución real.

Segunda demo opcional: gráfico de datos animado parametrizable para demostrar Video as Code. Reutilizar una escena cambiando datos, idioma y formato sin rehacer todo el vídeo.

Guion de lanzamiento (borrador condicionado a la implementación): «¡Hola! Soy Arucci. Hace unas semanas, Araceli me creó para contar las historias detrás de sus proyectos. Ahora quiere darme mi propio estudio de producción. Un estudio donde el código se convierte en creatividad y los agentes ayudan a coordinar guiones, animaciones, locuciones y montaje, con evaluación y supervisión humana. Bienvenidos a tAilorStudio. From idea to screen. Powered by agents. Directed by humans.»

## 13. Roadmap de vacaciones

Fechas orientativas, sin obligación de entrega; priorizar aprendizaje.

### 19–23 diciembre · Exploración y base
- [ ] Auditar scripts, memoria, contratos y pruebas V1; registrar baseline.
- [ ] Crear rama de trabajo y ADR inicial.
- [ ] Retomar EBIS y mapear contenidos a experimentos.
- [ ] Comparar Codex/Claude Code, skills y motores de animación.
- [ ] Definir manifiesto, mocks y orquestador dry-run.

### 26–30 diciembre · Construcción
- [ ] Implementar estado persistente, caché, políticas y presupuesto.
- [ ] Crear composiciones Remotion y animaciones GSAP.
- [ ] Reutilizar adaptadores de voz/avatar y FFmpeg.
- [ ] Generar demo local; después probar servicios reales autorizados.
- [ ] Construir interfaz React mínima si el MVP está estable.

### 2–6 enero · Evaluación y lanzamiento
- [ ] Ejecutar regresión, pruebas de seguridad y evaluación audiovisual.
- [ ] Comparar resultados con V1 y documentar costes reales.
- [ ] Completar README ES/EN, memoria, diagramas, ADR y guía de instalación.
- [ ] Preparar release V2 solo si cumple criterios de aceptación.
- [ ] Grabar demo con Arucci y preparar publicaciones.

Estimación inicial: 6–10 jornadas efectivas para una primera versión acotada; interfaz avanzada e integraciones pueden ampliar el plazo. Si falta tiempo, entregar MVP local y aplazar funcionalidades opcionales.

## 14. Vinculación con EBIS

| Tema de aprendizaje | Experimento práctico | Evidencia |
|---|---|---|
| Orquestación | Agente único vs módulos especializados | ADR y trazas |
| Herramientas y MCP | Adaptadores con permisos mínimos | Contratos y pruebas |
| Memoria y contexto | Estado persistente y contexto por escena | Prueba de reanudación |
| Evaluación | Rúbrica, métricas y comparación | Informe de resultados |
| Automatización | Pipeline reproducible y caché | Demo y CI |
| Gobierno | Presupuesto, aprobación y seguridad | Políticas y auditoría |

Estos son temas propuestos, no un temario oficial verificado. Valorar un posible TFM solo tras consultar requisitos académicos, tutor y alcance permitido. Mantener diario de experimentación: hipótesis, configuración, versiones, datos, resultados, errores, coste, conclusiones y próximos pasos.

## 15. Estrategia editorial

Serie **Beyond Prompt Engineering: The Agentic Era**.

1. Parte I — From Prompt Engineering to Harness Engineering: arquitectura, agentes y gobierno.
2. Parte II — The Agentic Animation Studio: recursos, Video as Code y posibilidades audiovisuales.
3. Parte III — Building tAilorStudio: From AI Avatars to an Agentic Production Studio: caso propio, publicación tras disponer de resultados verificables.

### Artículo III de Medium · estructura y borrador inicial

**Título:** Building tAilorStudio: de los avatares de IA a un estudio de producción audiovisual agéntica.

En noviembre publiqué un proyecto para comunicar mis desarrollos mediante avatares, voz sintética, diagramas y montaje audiovisual. La primera versión me permitió organizar un proceso reutilizable, pero seguía dependiendo de la coordinación manual de sus etapas. La siguiente pregunta era inevitable: ¿podría convertir ese flujo en un sistema agéntico gobernado?

El objetivo de tAilorStudio es explorar esa evolución mediante orquestación, animación programática, contratos de datos, evaluación y supervisión humana. No se trata de generar vídeos con un único prompt, sino de diseñar el entorno que permite producirlos de forma controlada y reproducible.

**Secciones pendientes de completar con evidencia:** arquitectura V1/V2; decisiones y alternativas; experimentos con Remotion/HyperFrames; integración de proveedores; experiencia con Codex y Claude Code; aplicación de aprendizajes de EBIS; métricas comparativas; fallos y limitaciones; capturas reales; demo y release; próximos pasos.

**Cierre propuesto:** El futuro de la producción audiovisual no será únicamente generativo. También será agéntico, y su calidad dependerá tanto de la creatividad como de la ingeniería y el gobierno que incorporemos.

Publicar ES/EN. Tags: AI Agents, Harness Engineering, Video as Code, Generative AI, Software Engineering. Revisar todas las afirmaciones sobre modelos y recursos con fuentes oficiales antes de publicar.

### LinkedIn · borrador de anuncio de proyecto

🎬 De crear vídeos con avatares a diseñar mi propio estudio de producción audiovisual agéntica.

En noviembre compartí en GitHub un proyecto que integra ElevenLabs, HeyGen, Synthesia, Mermaid, Suno y FFmpeg para explicar mis desarrollos de software.

Estas vacaciones quiero llevarlo un paso más allá: tAilorStudio, un laboratorio personal para experimentar con orquestación de agentes, skills, animación programática, evaluación y supervisión humana, mientras profundizo en mi formación en IA agéntica.

Porque no hay mejor manera de comprender una tecnología que construir algo con ella.

From idea to screen. Powered by agents. Directed by humans.

🔗 https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio

#AgenticAI #HarnessEngineering #VideoAsCode #Codex #GenerativeAI #InnovaciónDigital

**Post de lanzamiento posterior:** sustituir intención por resultados demostrados, añadir vídeo, enlace a release y métricas verificadas. No afirmar funcionalidades pendientes.

### YouTube

Short de 30–60 s presentado por Arucci y vídeo largo explicando arquitectura, experimentos, demo y aprendizajes. Añadir capítulos, subtítulos, enlaces y transparencia sobre avatares sintéticos. Publicación manual.

## 16. Instrucciones de arranque para Codex / Claude Code

> Lee este documento y la documentación V1. No modifiques nada todavía. Inspecciona la estructura real, dependencias, scripts, pruebas y estado Git. Devuelve un diagnóstico con discrepancias frente a este borrador, riesgos, dependencias y plan incremental. Propón una rama de trabajo y los archivos afectados. Espera aprobación antes de instalar dependencias, editar código o realizar llamadas externas. Prioriza el MVP local con mocks, preserva compatibilidad V1, añade pruebas por cada cambio y registra decisiones. No consumas créditos, publiques contenido ni expongas secretos. No afirmes que una prueba ha pasado si no se ha ejecutado. Al finalizar cada fase, entrega diff, comandos ejecutados, resultados, limitaciones y siguientes pasos.

## 17. Definición de terminado y decisiones abiertas

V2 lista cuando el flujo local sea reproducible desde un clon limpio, V1 conserve sus comprobaciones, el vídeo demo sea decodificable y aprobado, exista registro de costes/ejecuciones, las pruebas críticas pasen y la documentación refleje lo realmente implementado. Los proveedores no validados deberán figurar como experimentales.

Repositorio elegido: `AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio`, independiente del proyecto V1. Decisiones pendientes: motor de animación principal; SDK de ejecución; modelo y proveedor; alcance de la UI; presupuesto de experimentación; disponibilidad de APIs y licencias; persistencia JSON o SQLite; posible encaje académico con EBIS.

## 18. Referencias y estado de verificación

Fuente de la línea base: README del repositorio original consultado durante la planificación. Enlaces internos relevantes: `MEMORIA.md`, `docs/ARQUITECTURA.md`, `docs/VERIFICACION.md`, `docs/DECISIONES.md`, `SECURITY.md`, `templates/project/`.

Catálogo de referencia: https://github.com/openai · https://github.com/openai/skills · https://github.com/openai/evals · https://github.com/remotion-dev/remotion · https://github.com/FFmpeg/FFmpeg.

No se ha auditado el código completo, ejecutado pruebas ni verificado individualmente todos los recursos externos en esta fase. Este borrador no modifica el repositorio. Validar las referencias y condiciones de uso al iniciar la implementación.

---

**tAilorStudio — From idea to screen. Powered by agents. Directed by humans.**


## Anexo A. Catálogo de referencias OpenAI (diciembre 2026)

Inventario de los recursos mencionados en los dos artículos, más SDK de integración. No es un inventario de todos los repositorios de la organización OpenAI. P0 = estudiar primero; P1 = experimento acotado; P2 = futuro. V = referencia localizada en esta revisión; C = enlace candidato conocido, pendiente de comprobar README, licencia y versión antes de instalar. Un repositorio público no garantiza servicio gratuito ni licencia abierta para todos sus componentes.

| Recurso | Referencia | Estado | Studio / Avatar | Aplicación |
|---|---|---|---|---|
| Codex | https://github.com/openai/codex | C | P0 / P0 | Desarrollo y revisión, no orquestador de producción por defecto |
| Skills | https://github.com/openai/skills | V | P0 / P0 | Procedimientos reutilizables |
| Cookbook | https://github.com/openai/openai-cookbook | C | P0 / P0 | Ejemplos API y evaluación |
| Agents SDK JS | https://github.com/openai/openai-agents-js | C | P0 / P1 | Herramientas, agentes y trazas |
| Agents SDK Python | https://github.com/openai/openai-agents-python | V | P1 / P0 | Experimentos Python y adaptadores locales |
| Realtime Agents | https://github.com/openai/openai-realtime-agents | V | P2 / P1 | Voz interactiva; no necesaria para vídeo offline |
| Symphony | https://github.com/openai/symphony | V | P2 / P2 | Automatizar issues de desarrollo, no renderizado audiovisual |
| Codex Plugin CC | https://github.com/openai/codex-plugin-cc | V | P1 / P1 | Comparar revisión con Claude Code |
| Codex Security | https://github.com/openai/codex-security | V | P1 / P1 | Revisión de seguridad; comprobar licencia por componente |
| Evals | https://github.com/openai/evals | C | P1 / P1 | Inspiración para evaluación reproducible |
| MCP Extensions | https://github.com/openai/mcp-extensions | V | P2 / P2 | Integración futura con ChatGPT |
| Plugins | https://github.com/openai/plugins | V | P0 / P0 | Catálogo de bundles y skills |
| ImageGen | https://github.com/openai/skills | V (catálogo) | P1 / P0 | Localizar skill imagegen en catálogo/instalación; imágenes de referencia |
| Hatch Pet | https://github.com/openai/skills/blob/main/skills/.curated/hatch-pet/SKILL.md | V | P2 / P1 | Sprites de mascotas; no motor de humanos hiperrealistas |
| Speech | https://github.com/openai/skills | V (catálogo) | P1 / P1 | Localizar skill speech y verificar disponibilidad |
| Remotion plugin | https://github.com/openai/plugins/tree/main/plugins/remotion | V (catálogo) | P0 / P1 | Composiciones React y render |
| HyperFrames plugin | https://github.com/openai/plugins/tree/main/plugins/hyperframes | V | P1 / P2 | HTML, CSS, GSAP y vídeo |
| Game Studio | https://github.com/openai/plugins | V (catálogo) | P2 / P2 | Buscar nombre exacto en marketplace; escenas interactivas |
| Figma Animation | https://github.com/openai/plugins | V (catálogo) | P2 / P2 | Buscar capacidad exacta; no asumir plugin independiente |
| Sora sample app | https://github.com/openai/openai-sora-sample-app | V | P1 / P1 | Ejemplo de trabajos asíncronos de vídeo; acceso API sujeto a cuenta |
| Shap-E | https://github.com/openai/shap-e | C | P2 / P2 | Investigación 3D, no rigging completo |
| OpenAI.fm | https://github.com/openai/openai-fm | C | P1 / P1 | Explorar síntesis y dirección de voz |
| Whisper | https://github.com/openai/whisper | C | P1 / P1 | Transcripción y contraste de audio |
| Apps SDK Examples | https://github.com/openai/openai-apps-sdk-examples | V | P2 / P2 | Ejemplos de interfaz MCP/ChatGPT |
| SDK JS | https://github.com/openai/openai-node | C | P0 / P1 | Cliente API |
| SDK Python | https://github.com/openai/openai-python | C | P1 / P0 | Cliente API para experimentos |

Documentación: https://developers.openai.com/ · https://platform.openai.com/docs · https://openai.github.io/openai-agents-python/ · https://github.com/openai . No fijar GPT-6.3 Astra como identificador API: comprobar modelos realmente disponibles en la cuenta y parametrizar el modelo.

### Protocolo de adopción de repositorios

1. Leer README, LICENSE, manifiestos, dependencias, releases y requisitos de hardware. Registrar URL, commit SHA, fecha, licencia, restricciones de pesos y servicio, compatibilidad y responsable de mantenimiento.
2. Revisar scripts, hooks, MCP, permisos, destinos de red y comandos antes de instalar. No ejecutar instrucciones externas automáticamente. No copiar secretos ni fotos privadas al repositorio.
3. Probar en rama o entorno aislado con fixtures sintéticos y sin llamadas facturables. Fijar versiones y lockfiles; no usar `latest` en CI.
4. Registrar resultado, tiempo, coste, calidad y decisión adoptar/posponer/descartar. Un ejemplo de GitHub no constituye una integración probada.
5. Solicitar aprobación explícita para consumo API, GPU, publicación y cambios de permisos. No duplicar motores en producción sin evidencia de valor.

Plantilla `docs/research/REPO_REVIEW.md`: URL | SHA | fecha | licencia código/pesos | entorno | acceso API | prueba | coste | evidencia | decisión | riesgos.

## Anexo B. Referencias externas complementarias

Enlaces candidatos para validar en la fase de investigación; no son repositorios de OpenAI.

| Recurso | URL | Uso |
|---|---|---|
| Remotion | https://github.com/remotion-dev/remotion | Vídeo React; revisar licencia comercial |
| HyperFrames | https://github.com/heygen-com/hyperframes | Vídeo HTML/GSAP |
| GSAP | https://github.com/greensock/GSAP | Coreografía |
| Motion | https://github.com/motiondivision/motion | Animaciones UI |
| Three.js | https://github.com/mrdoob/three.js | Escenas 3D |
| Motion Design Skill | https://github.com/LottieFiles | Localizar repositorio exacto antes de usar |
| FFmpeg | https://github.com/FFmpeg/FFmpeg | Montaje y validación |
| Mermaid | https://github.com/mermaid-js/mermaid | Diagramas |
| LivePortrait | https://github.com/KwaiVGI/LivePortrait | Animación facial |
| MuseTalk | https://github.com/TMElyralab/MuseTalk | Lip sync |
| ComfyUI | https://github.com/comfyanonymous/ComfyUI | Flujos visuales locales |
| Blender | https://github.com/blender/blender | Modelado y rigging |

## Anexo C. Coordinación de ambos proyectos y presupuesto de Navidad

| Partida | Objetivo | Horas MVP |
|---|---:|---:|
| Studio V2 | 50 € | 25–40 |
| Avatar V1 | 75 € | 30–50 |
| Reserva compartida, previa aprobación | 25 € | — |
| Total | 150 € máximo planificado | 55–90 |

Son estimaciones incrementales, no precios verificados; excluyen suscripciones existentes, electricidad y valor del tiempo. No contratar nuevas suscripciones recurrentes. El tiempo de EBIS y publicaciones se añade aparte. Comenzar con pruebas gratuitas y dry-run; si no hay acceso API o GPU suficiente, usar fixtures o recursos manuales. Registrar gasto estimado, reservado y real en EUR, incluyendo impuestos y conversión cuando proceda. No consumir reserva automáticamente. El calendario es flexible: priorizar un flujo completo pequeño de cada proyecto frente a acumular integraciones.

Contrato compartido propuesto `avatar-export/v1`: `avatarId`, `identityVersion`, `style`, `assets[]` (ruta relativa, MIME, SHA256, dimensiones/duración), `voiceRef` opcional, `rightsStatus`, `approvalStatus`, `schemaVersion`. No exportar fotos originales, embeddings, claves ni datos biométricos por defecto. Studio importa únicamente recursos aprobados y valida esquema, rutas, hash y derechos; Avatar funciona sin Studio. Mantener repositorios independientes y pruebas de contrato con datos sintéticos.

## Anexo D. Experimentos específicos de Studio

- S01: mismo storyboard de 15 segundos con Remotion y HyperFrames; comparar tiempo de implementación, render, legibilidad, sincronía y tamaño. Seleccionar un motor principal.
- S02: ejecutar el pipeline original y el nuevo con idénticos recursos; medir intervenciones manuales, reanudación tras fallo y regeneraciones evitadas.
- S03: comparar agente SDK con máquina de estados determinista; conservar decisiones de presupuesto y permisos fuera del modelo.
- S04: usar Codex Security y revisión cruzada con Claude Code si disponible; registrar hallazgos confirmados, falsos positivos y correcciones.
- S05: importar un paquete sintético avatar-export/v1 y renderizar en 16:9 y 9:16 sin acceso al repositorio Avatar.
- S06: contrastar subtítulos con Whisper y revisión humana; verificar duración, audio y ausencia de recortes.
