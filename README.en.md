# tAilorStudio · Agentic AI Production Studio

**Next session:** [saved next steps](docs/product/PROXIMOS_PASOS.md). The real test invitation has been accepted; participant-library and cross-session isolation checks remain pending. App emails are not delivered yet, and Clerk email translation is deferred.

Local admission now supports creating and revoking personal invitations for selected applications. Links expire after seven days and require a session with the matching verified email; they grant participation, without admin privileges. Links are copied from the panel; email delivery is not enabled yet. Five total places, including administration. [Workflow and checks](docs/architecture/036-invitaciones-personales.md).

The local home includes beta applications, ideas and questions, an explanation of the agentic system and moderated testimonials once authorised reviews exist. MongoDB stores submissions and the private workspace includes admin review; selecting an applicant does not yet send an invitation or grant access. The lab includes 18 ES/EN email templates, without delivery. [Collaborative beta and limits](docs/architecture/035-beta-colaborativa.md).

Local email lab: run `npm run beta` and open `/mail-preview` to review 18 ES/EN templates, mobile/desktop layouts and plain text. Fictional data, no delivery or email provider connection. Available only from the local computer. [Scope and next steps](docs/architecture/034-correos-demo.md).

The local beta entry (`npm run beta`, port 3001) now has a **separate cinematic home**, a technology carousel and an overview of the creative workflow. Sign-in and registration live at `/sign-in` and `/sign-up`; the private library is at `/workspace`. Registration does not automatically grant an invitation. [Design and routing](docs/architecture/033-home-y-acceso.md).

**From idea to screen. Creative direction stays in your hands.**

[Español](README.md) · [Project report (Spanish)](MEMORIA.md) · [Project story](#why-i-am-building-tailorstudio) · [Getting-started](#getting-started) · [Author and links](#author-and-links)

**A personal project by Araceli Fradejas Muñoz · Working prototype v0.1.0**

## Why I am building tAilorStudio

After creating AI videos to explain and present my projects, I kept running into the same problem: each piece meant moving between tools, rewriting prompts, coordinating assets and adjusting the edit. I could communicate what I had built, but I wanted a more professional result and a more coherent process.

That need became tAilorStudio. **This is my own idea, which I am inventing, designing and building from my experience**, turning the way I explain projects into an audiovisual production platform. It does not start from a finished product: I am defining what the studio needs as I use it, test results and decide which integrations are worth keeping.

I want to develop an idea, write the brief, direct the imagery, prepare scenes and combine voice, music and movement in one workspace. Keeping creative control and understanding the cost of each experiment are part of the product from the start.

Its predecessor is [Videos with avatars](https://github.com/AraceliFradejas/Videos-con-avatares), where I explored AI production for project explanations. tAilorStudio starts a new chapter: building my own studio, with an editable interface and a path towards an agentic platform.

## What works today

| Area | Available functionality |
|---|---|
| Presentation | Bilingual cinematic home, experiment gallery and workflow introduction; new coastal hero and a complete film with sound on demand. |
| Interface | Spanish and English; light, dark or system appearance with a saved browser preference, separate from the project language. |
| Projects | Create projects with an objective, audience, language and landscape or portrait format. |
| Agentic preproduction | LangGraph pilot for briefing, scripting and visual direction through Ollama, with versioned edits, editorial warnings, a live workflow map, SQLite checkpoints and a new project output. Fictional scenarios, followed by supervised media production with per-operation approval. |
| Briefing | Draft briefs and scenes with Ollama; review proposals before applying them. |
| Scenes | Edit scripts, narration, duration and visual direction; reorder scenes. |
| Shot revisions | Review direction changes and create a copy, preserving the original, other shots and audio. The revised shot’s image and video remain pending; no automatic generation. [Scope (Spanish)](docs/architecture/025-correccion-plano-copia.md). |
| Continuity | Text reference sheets for characters, locations and objects, with history and versions pinned to each shot. Update notices and prompt composition from selected references. Does not send reference images. [Scope (Spanish)](docs/architecture/026-fichas-continuidad.md). |
| Visual review | View a shot and its neighbours, record issues and save acceptance or requested changes. Reviews become outdated when their basis changes, with warnings before export. [Scope (Spanish)](docs/architecture/027-revision-visual-planos.md). |
| Design | Use five compositions, three palettes and a timeline with an animated preview. |
| Photography direction | Define subject, action, realism, lighting, framing, lens reference and depth of field. |
| Images | Generate with OpenAI or Gemini, review candidates, import your own assets and apply them to scenes. |
| Movement | Compare Runway Gen-4 Turbo and Gen-4.5 using an image generated and applied in the app; download or use either clip. |
| Audio | Generate Eleven v4 Turbo narration and Eleven Music v2.5 music via Runway, review and apply candidates. Also import tracks and mix volumes, fades and music ducking. |
| Narration pacing | Propose scene durations from an applied track, review, apply and undo. Approximate text-based allocation, without new generation. |
| Export | Local 1080p MP4 for up to twelve cinematic scenes, optional titles and audio mix; 720p WebM draft for other compositions. Up to 120 seconds. |
| Storage | Keep projects in the browser, images in IndexedDB and generated jobs and assets on the local server. Download and import project JSON; importing creates a copy and requires the original media. |
| Local Christmas production | Dedicated one-minute portrait story: character continuity, eight shots, Arucci via ElevenLabs, original score, voice versions and a local edit with crossfades. Separate budget and frame review before animation; media stays private. [Architecture (Spanish)](docs/architecture/024-produccion-navidad.md). |
| Cost | Confirm each paid generation and track image reservations and a shared Runway video/audio budget, with additional audio limits. |
| Run reservations | Supervised operations summarised by result, medium and shot, shared audio and a JSON download without prompts. Average reservation per accepted operation; charges remain unreconciled. Manual generations and Christmas are excluded. [Scope (Spanish)](docs/architecture/028-reservas-resultados.md). |
| Manual jobs | New editor submissions record project and shot; voice and music are shared. Project reservations displays and downloads these records separately from runs. Does not reassign unattributed history or confirm invoices. [Scope (Spanish)](docs/architecture/029-atribucion-manual.md). |
| Manual approval | Image generation and video comparisons require approval of the current request; changes invalidate it and submission consumes it. Motion drafts use the shot’s action and camera direction. An interface control with independent server limits. [Scope (Spanish)](docs/architecture/030-autorizacion-solicitud-manual.md). |
| Project to-dos | Collapsible summary of incomplete details, media and reviews, with contextual actions. New reference sheet versions are optional. [Scope (Spanish)](docs/architecture/031-pendientes-proyecto.md). |

**The workflow has been tested with real OpenAI and Gemini image generation, Runway clips, narration and instrumental music.** Results are reviewed before they are applied. Automated API tests use simulated responses and do not spend credits.

## A complete film made in the studio

[![Coastal shot from Where ideas are born, with dawn light and a creator facing the sea](studio/media/coastal-poster.jpg)](studio/media/donde-nacen-las-ideas.mp4)

[**Watch “Donde nacen las ideas” · 15-second MP4**](studio/media/donde-nacen-las-ideas.mp4). It combines new Gemini and OpenAI images, Gen-4.5 motion, previously generated narration and music, a revised mix and a 720p export from the app. The hero uses the clean shot without sound; “Watch the film” opens the complete edit on demand. The film itself is in Spanish.

Narration remains a continuous track and text is displayed per scene; this demo does not include lip sync or word-aligned subtitles. [Production process and checks (Spanish)](docs/experiments/03-cinematica-musica.md).

## Where I want to take it

The vision is a platform connecting briefing, scripting, visual direction, voice, music, animation and editing, with structured proposals and creative decisions that can be reviewed.

The name **Agentic AI Production Studio** describes that direction. There is now a first text workflow with three specialists and human review; complete media orchestration and its guardrails remain under development.

The next areas of work are:

- Connect OpenAI, Gemini and Claude to briefing and review, alongside Ollama.
- Align narration with scenes, add timed subtitles and develop a talking-person mode with lip sync. VoiceStudio remains an alternative to evaluate.
- Refine music direction and validate provider commercial terms; keep manual import from Suno and other sources.
- Evaluate HeyGen HyperFrames and Remotion for rendering and exporting the complete edit.
- Add aligned subtitles, an asset library, visual continuity and better quality and cost controls.
- Evolve persistence, authentication and background jobs before turning the prototype into a shared platform.

These are development goals, not completed integrations. The [design draft](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) preserves the original vision and assumptions.

## Getting started

### Requirements

- **Node.js 22 or later** and npm.
- A modern browser.
- **FFmpeg and FFprobe** on PATH for MP4 conversion; FFmpeg also normalizes Gemini JPEG outputs. They are not required to open the editor or export WebM. The MP4 integration test is skipped when they are unavailable.
- **Ollama**, optional, with a text model installed for briefing proposals and visual direction.
- API keys and billing access for the providers you want to use. They are not required to explore the editor or import your own assets.

The application uses HTML, CSS and JavaScript modules with a Node.js server. The agentic pilot adds LangGraph and SQLite persistence; install pinned dependencies with `npm ci`.

```bash
git clone https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio.git
cd tAilorStudio-Agentic-AI-Production-Studio
cp .env.example .env
npm ci
npm run dev
```

Open **http://localhost:3000**. The home introduces the product; the studio is at **http://localhost:3000/studio**. Access remains local, without authentication. To change the port: `PORT=3001 npm run dev`.

Store keys only in `.env`, never in `.env.example`. Restart the server after changing the configuration. Keys stay on the server and are not sent to the browser. The `.env` file, generated outputs and local model environment are excluded from Git.

### Providers

| Provider | Current role | Configuration |
|---|---|---|
| Ollama | Text briefs and visual direction. | Local service at `127.0.0.1:11434`; select an installed model. |
| OpenAI | Images; one image per request at low quality. | `OPENAI_API_KEY`, `IMAGE_API_MODEL`. |
| Gemini | 1K images; PNG and JPEG supported. | `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL`. |
| Runway | Gen-4 video plus Eleven v4 Turbo / Eleven Music v2.5 audio. Voice and music require enabled audio budgets. | `RUNWAY_API_KEY`. |
| Claude / Anthropic | Model-catalogue access check; briefing integration pending. | `ANTHROPIC_API_KEY`. |

Initial model identifiers are in `.env.example`. Availability depends on each account and can change. Listing models does not confirm balance or permission to generate. API billing is managed separately from chat application subscriptions.

Under **Scenes → Imagen / IA**, prepare the prompt, choose a provider and use **Comprobar conexiones**. Authorise generation, review the result and decide whether to use it. Runway animation uses the generated image currently applied to that scene. Use the header selector to switch between **Castellano / English**. It does not translate scripts or change the project language.

### Try the local agentic workflow

Open a project and go to **Briefing → Creative team · Pilot**. Connect Ollama, select an installed model and a fictional scenario, and start the workflow. Review each proposal and approve to continue. At the end, “Create a project from the proposal” adds a new editable project without media and preserves the original.

Checkpoints live under `outputs/agentic/`, excluded from Git. No paid API keys are needed for this pilot. It exercises workflow and recovery; local model proposals may need creative corrections.

Use **Edit this stage** before approval to save a new version and its history without repeating the model call. Review editorial warnings and acknowledge them before continuing. These are advisory checks, not safety guarantees. [Revision scope and limitations (Spanish)](docs/architecture/013-correcciones-calidad.md).

### Supervised workflow production

After completing preproduction, use **Supervised production** to prepare image, voice, music or video operations. Review the content and reservation before approving each submission. Results require acceptance; video requires an accepted image from the same shot. Under **Assemble the film**, select accepted media and create a copy that opens the preview with the chosen images, video and tracks. Export uses the existing WebM/MP4 workflow. [Workflow, budgets and limitations (Spanish)](docs/architecture/014-produccion-supervisada.md).

[Reviewed assembly: diagram, usage and limitations (Spanish)](docs/architecture/015-montaje-revisado.md). Script durations are preserved; automatic speech alignment and lip sync are not included.

### Creative team on screen

The Briefing workflow map shows the orchestrator, brief strategist, scriptwriter and visual director. It distinguishes active work, human review, approved, pending and stopped stages. Animation only accompanies active execution and respects reduced motion. Active media submissions are checked automatically every four seconds while the screen is visible. “Refresh results” remains available for manual checks. No estimated percentages or completion times are shown.

### Experiment budgets

```dotenv
IMAGE_TOTAL_LIMIT_USD=1.00
RUNWAY_PROJECT_LIMIT_USD=1.00
RUNWAY_TOTAL_LIMIT_USD=1.00
AUDIO_TOTAL_LIMIT_USD=0.00
AUDIO_PROJECT_LIMIT_USD=0.00
```

- Each paid image attempt reserves **USD 0.50** from the shared OpenAI and Gemini limit.
- The Runway comparison reserves an estimated **USD 0.85** for two 5-second clips, based on rates checked on December 19, 2026.
- Audio is disabled by budget in the example. When enabled, each job reserves its estimate plus USD 0.02 and must fit both the audio and shared Runway limits.
- Limits accumulate within this installation and do not reset monthly. `0` blocks new requests in the corresponding workflow.
- Failed attempts keep their reservation until results and charges are checked. Generation is not retried automatically.

**These are local reservation controls, not spending caps on external provider accounts.** Image reservations are not exact prices; rates can change and taxes are excluded. Spending outside tAilorStudio is not controlled. Keep the records in `outputs/` to preserve budget tracking.

Details: [keys and budgets](docs/setup/PROVIDER_KEYS.md) · [video comparison](docs/setup/RUNWAY_COMPARISON.md).

## How it is built

```mermaid
flowchart LR
    A[Briefing and direction] --> B[Scene editor]
    O[Local Ollama] --> A
    B --> C[Node.js server]
    C --> D[OpenAI / Gemini: images]
    D --> E[Review and apply]
    E --> F[Runway: clips]
    F --> G[Preview and editing]
    B --> G
    H[Imported or generated voice and music] --> G
    C --> I[Local jobs and reservations]
```

### Agentic architecture that works today

```mermaid
flowchart TD
    UI["Studio: reviewed fictional scenario"] --> P["Server: contracts and pilot policy"]
    P --> O
    subgraph LG["LangGraph · implemented workflow"]
        O["Orchestrator: state and transitions"] --> B["Briefing specialist"]
        B --> R1{"Human review"}
        R1 -->|Approve| S["Scripting specialist"]
        S --> R2{"Human review"}
        R2 -->|Approve| V["Visual direction specialist"]
        V --> R3{"Human review"}
    end
    O <--> DB[("SQLite: checkpoints and execution log")]
    L["Ollama: one model, three roles"] -.-> B
    L -.-> S
    L -.-> V
    R3 -->|Approve| N["New editable project without media"]
    R1 --> E1["Versioned human correction"] --> R1
    R2 --> E2["Versioned human correction"] --> R2
    R3 --> E3["Versioned human correction"] --> R3
    N --> MP["Prepare media operation"]
    MP --> A{"Review content, cost and version"}
    A --> MB["Budget checks and persistent submission"]
    MB --> AD["Existing image, voice, music and video adapters"]
    AD --> MR{"Review generated result"}
    MR --> MA["Accepted media: same-shot image required for video"]
    MA --> AS["Choose shots and tracks: create assembly copy"]
    AS --> PV["Preview, mixer and WebM / MP4 export"]
    MB <--> MDB[("SQLite: operations and reservations")]
    R1 -->|Stop| C["Cancelled workflow"]
    R2 -->|Stop| C
    R3 -->|Stop| C
    classDef specialist fill:#272238,stroke:#bfa7f3,color:#f5f0ff
    class B,S,V specialist
```

The orchestrator is control code; the specialists are separate calls to the local model. Each approval is bound to a stage and its version. Approval arrows mean human review, not automatic progression. The pilot policy restricts scenarios and tools; **it is not yet a multimodal deepfake review; earlier manual media routes remain outside the new controller**.

The planned architecture adds production, audio, editing and quality specialists, with server-side consent, budget and delivery controls. It is shown separately in the [target architecture (Spanish)](docs/product/ARQUITECTURA_AGENTICA.md) and [project report (Spanish)](MEMORIA.md#62-arquitectura-objetivo-pendiente).

| Directory | Contents |
|---|---|
| `studio/` | Interface, project model, compositions, playback, audio and browser library. |
| `scripts/` | Local server, validation, provider adapters and job handling. |
| `tests/` | Contract, timing, provider and project compatibility tests. |
| `docs/` | Architecture decisions, configuration and experiment history. |
| `projects/first-motion/` | Brief and manifest for a pilot piece. |
| `outputs/` | Generated images, videos and job records; excluded from Git. |

Architecture decisions and experiments are dated: some describe earlier stages. SDXL and Stable Video Diffusion were evaluated and later uninstalled. The active image and video workflow uses APIs; Ollama remains available for text. Experimental local code is disabled and model weights are not distributed.

## Validation

```bash
npm run check
npm test
```

**147 tests passed in this initial prototype review.** They cover data validation, project recovery, timing, audio, consent, provider contracts and compatibility with earlier assets. Tests do not call paid services. They do not validate every model or every environment.

## Current limitations

- The agentic pilot uses closed fictional scenarios. Structural validation does not certify creative quality or prevent every deepfake; earlier manual routes do not pass through the supervised production controller.

- This is a **personal local prototype**, not a deployed multiuser service. The server binds to `127.0.0.1` and has no authentication for public exposure.
- The editor uses the current browser and origin. Local history can recover projects as copies; imported images still depend on IndexedDB. Downloaded JSON does not contain media. It can be imported as a copy from Projects, but requires the original browser or local server resources.
- Imported voice and music files stay in memory for the page session and must be selected again after reloading. Generated and applied audio is restored from the local server using saved references. Settings persist. Music ducking follows the narration file duration, including silence.
- Preview can **export a WebM draft of the edit**, using a simplified 720p composition, up to 120 seconds and imported or generated tracks applied to the mix. Keep the tab visible; the export does not exactly reproduce the CSS preview. Professional rendering remains planned. After recording, “Prepare MP4” converts the draft locally with duration and a playback index; FFmpeg and FFprobe are required.
- Existing Cristina and Aaron Abad samples let you explore voices from Spain without generating new audio. Connecting these voices to synthesis remains pending; selecting Spanish does not guarantee a Peninsular accent.
- Scene-aligned narration, timed subtitles, talking people and full orchestration are pending. VoiceStudio and HyperFrames remain experimental directions.
- There is no remote cancellation, automatic invoice reconciliation or guarantee of face consistency between shots. A polling failure does not prove that the remote job has stopped.

Use **Appearance** in the header to choose **Dark / Light / System**. The choice is shared by the home and studio; it does not change the video design. [Design and usability review limits (Spanish)](docs/architecture/016-apariencia-usabilidad.md).

Under **Briefing → My idea**, only essential fields are shown; help and settings open on demand. **Creative team · Pilot** keeps the agent workflow in a separate view. [Workflow simplification (Spanish)](docs/architecture/017-divulgacion-progresiva.md).

In Projects, every card shows and opens its suggested next step: complete the idea, review a scene, add its image or review the film. This is navigation guidance, not a quality or file-availability certificate. [Contextual continuation (Spanish)](docs/architecture/018-continuacion-contextual.md).

Before recording a draft, export checks applied media and loaded tracks. Missing, muted or overlong voiceover produces review notices; unavailable resources link back to the relevant scene or audio. [Export checks (Spanish)](docs/architecture/019-comprobacion-exportacion.md).

Reuse images and clips under **Scenes → Image / AI → Use a saved image or clip**, and tracks under **Preview → Adjust voice and music**. Preview and apply existing assets without API spending, with undo for the last replacement during the session. [Local library (Spanish)](docs/architecture/020-biblioteca-local.md).

**Backup up to date** in the header opens local server project history. Backups run in the background; recovering a version creates a new project. Copies do not package media or replace an external backup. [History and limitations (Spanish)](docs/architecture/021-historial-proyectos.md).

## Documentation

- [Private beta foundation: Atlas, identity, limits and free setup (Spanish)](docs/architecture/032-base-beta-privada.md).

- [Local MVP validation and private beta release criteria (Spanish)](docs/product/BETA_PRIVADA.md).

- [16:9 romantic short: planning, accepted first cut and reservations (Spanish)](docs/experiments/04-romance-preproduccion.md).

- [Correction, continuity, review and reservations walkthrough (Spanish)](docs/product/RECORRIDO_REVISION.md).

- [My AI filmmaking application notebook: review, proposals and remaining work (Spanish)](docs/learning/JOBESCAPE_CINE.md).
- [Learning-based strategy: scoped revisions, continuity and cost per accepted film (Spanish)](docs/product/ESTRATEGIA_APRENDIZAJES.md).

- [Versioned corrections and editorial review (Spanish)](docs/architecture/013-correcciones-calidad.md).
- [Supervised production and budgets (Spanish)](docs/architecture/014-produccion-supervisada.md).
- [Assembly from accepted media (Spanish)](docs/architecture/015-montaje-revisado.md).

- [First LangGraph pilot: usage, persistence, tests and limitations (Spanish)](docs/architecture/012-piloto-langgraph.md).

- [Proposed architecture: orchestrator, specialists and anti-impersonation guardrails (Spanish)](docs/product/ARQUITECTURA_AGENTICA.md).

- [First complete film: images, motion, voice, music and MP4 (Spanish)](docs/experiments/02-video-completo.md).
- [New cinematic film and music correction (Spanish)](docs/experiments/03-cinematica-musica.md).

- [Reviewable scene timing from narration (Spanish)](docs/architecture/010-ritmo-narracion.md).

- [Detailed project report: motivation, architecture, results, costs and evolution (Spanish)](MEMORIA.md).

- [Voice and music APIs: integration, results and budget (Spanish)](docs/architecture/009-voz-musica-api.md).
- [Next workflow: synchronized narration and talking people (Spanish)](docs/product/VOZ_SINCRONIZADA.md).

- [Local MP4 conversion and audiovisual verification (Spanish)](docs/architecture/008-conversion-mp4.md).

- [First WebM export: usage, validation and limitations (Spanish)](docs/architecture/007-exportacion-borrador.md).

- [Cinematic home and media provenance (Spanish)](docs/product/HOME_VISUAL.md).

- [Platform plan: accounts, email, administration and monetization (Spanish)](docs/product/PLATAFORMA.md).

- [Vision and design draft](TAILORSTUDIO_V2_DRAFT_EXPANDED.md).
- [Decision: local prototype](docs/architecture/001-prototipo-local.md).
- [Bilingual interface](docs/architecture/006-interfaz-bilingue.md).
- [Visual studio](docs/architecture/002-estudio-visual.md).
- [Photography direction](docs/architecture/003-direccion-visual.md).
- [Generation inside the app](docs/architecture/004-generacion-en-la-app.md).
- [First image-to-video experiment — historical](docs/architecture/005-imagen-a-video.md).
- [Voice and HyperFrames experiment — pending](docs/experiments/01-voice-hyperframes.md).

Working technical documentation is mainly in Spanish; this README is available in both languages.

## Author and links

**© 2026 Araceli Fradejas Muñoz · tAilorStudio**

Original idea, design, creative direction and development of this personal project.

[GitHub](https://github.com/AraceliFradejas) · [LinkedIn](https://www.linkedin.com/in/araceli-fradejas-munoz-transformaciondigital/) · [X](https://twitter.com/AraceliFradejas) · [Medium](https://medium.com/@araceli.fradejas) · [YouTube](https://www.youtube.com/@AraceliFradejas)

Third-party names and models belong to their respective owners. Integration does not imply affiliation. Each API, model and asset is subject to its applicable terms and rights.

### HD export without regenerating media

In **Preview → Export video**, projects with up to twelve cinematic scenes can render to 1080p MP4 with optional titles and applied voice and music. Progress comes from the encoder; jobs support cancellation and later status checks. Review the finished MP4 in the app player and browse previous renders before downloading. Requires local FFmpeg/FFprobe and uses no APIs. Lower-resolution sources are upscaled without recovering detail. [Workflow and limitations (Spanish)](docs/architecture/022-render-mp4-hd.md).

### Editable subtitles

**Preview → Subtitles** prepares an SRT draft from each scene’s narration and duration. Edit text, start and end before downloading, without changing the project or using APIs. If an MP4 of the same version exists, review subtitles over the video and listen from each cue. Check timing against the voiceover: no transcription or automatic alignment. **Save edits** lets you resume in this browser and warns when the script, durations or generated voice have changed. Drafts are not included in project JSON; download SRT to keep an external copy. [Scope (Spanish)](docs/architecture/023-subtitulos-srt.md).

In the subtitle editor, **Import SRT subtitles** accepts external files with up to 50 cues and 1 MB. Validate, apply and review before saving; import can be undone during the session.

In **Scenes and Preview → Project to-dos**, a collapsible panel collects incomplete details, missing applied media and saved reviews requiring attention. Each entry opens its action. New reference sheet versions are optional continuity choices; keeping a pinned version is valid. The summary does not replace checking files, sound and the final result. [Scope (Spanish)](docs/architecture/031-pendientes-proyecto.md).
