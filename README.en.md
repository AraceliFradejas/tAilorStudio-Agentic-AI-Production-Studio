# tAilorStudio · Agentic AI Production Studio

**From idea to screen. Creative direction stays in your hands.**

[Español](README.md) · [Project story](#why-i-am-building-tailorstudio) · [Getting-started](#getting-started) · [Author and links](#author-and-links)

**A personal project by Araceli Fradejas Muñoz · Working prototype v0.1.0**

## Why I am building tAilorStudio

After creating AI videos to explain and present my projects, I kept running into the same problem: each piece meant moving between tools, rewriting prompts, coordinating assets and adjusting the edit. I could communicate what I had built, but I wanted a more professional result and a more coherent process.

That need became tAilorStudio. **This is my own idea, which I am inventing, designing and building from my experience**, turning the way I explain projects into an audiovisual production platform. It does not start from a finished product: I am defining what the studio needs as I use it, test results and decide which integrations are worth keeping.

I want to develop an idea, write the brief, direct the imagery, prepare scenes and combine voice, music and movement in one workspace. Keeping creative control and understanding the cost of each experiment are part of the product from the start.

Its predecessor is [Videos with avatars](https://github.com/AraceliFradejas/Videos-con-avatares), where I explored AI production for project explanations. tAilorStudio starts a new chapter: building my own studio, with an editable interface and a path towards an agentic platform.

## What works today

| Area | Available functionality |
|---|---|
| Interface | Spanish and English, dark mode and a saved browser preference; separate from the project language. |
| Projects | Create projects with an objective, audience, language and landscape or portrait format. |
| Briefing | Draft briefs and scenes with Ollama; review proposals before applying them. |
| Scenes | Edit scripts, narration, duration and visual direction; reorder scenes. |
| Design | Use five compositions, three palettes and a timeline with an animated preview. |
| Photography direction | Define subject, action, realism, lighting, framing, lens reference and depth of field. |
| Images | Generate with OpenAI or Gemini, review candidates, import your own assets and apply them to scenes. |
| Movement | Compare Runway Gen-4 Turbo and Gen-4.5 using an image generated and applied in the app; download or use either clip. |
| Audio | Import voice and music, adjust volumes, apply fades and lower music during the narration file. |
| Storage | Keep projects in the browser, images in IndexedDB and generated jobs and assets on the local server. Download project JSON. |
| Cost | Confirm each paid generation and track separate image and video budget reservations. |

**The workflow has been tested with real OpenAI and Gemini image generation and Runway clips.** Results are reviewed before they are applied. Automated API tests use simulated responses and do not spend credits.

## Where I want to take it

The vision is a platform connecting briefing, scripting, visual direction, voice, music, animation and editing, with structured proposals and creative decisions that can be reviewed.

The name **Agentic AI Production Studio** describes that direction. Today there is a local studio with generation tools and assisted proposals; full agentic orchestration is still under development.

The next areas of work are:

- Connect OpenAI, Gemini and Claude to briefing and review, alongside Ollama.
- Integrate voice generation and evaluate VoiceStudio after identifying the specific product and checking compatibility.
- Explore music APIs where provider access and terms allow it; audio from Suno or other sources is currently imported.
- Evaluate HeyGen HyperFrames and Remotion for rendering and exporting the complete edit.
- Add aligned subtitles, an asset library, visual continuity and better quality and cost controls.
- Evolve persistence, authentication and background jobs before turning the prototype into a shared platform.

These are development goals, not completed integrations. The [design draft](TAILORSTUDIO_V2_DRAFT_EXPANDED.md) preserves the original vision and assumptions.

## Getting started

### Requirements

- **Node.js 22 or later** and npm.
- A modern browser.
- **FFmpeg** on PATH to import Gemini JPEG results as PNG. It is not required to open the editor or run the tests.
- **Ollama**, optional, with a text model installed for briefing proposals and visual direction.
- API keys and billing access for the providers you want to use. They are not required to explore the editor or import your own assets.

The application uses HTML, CSS and JavaScript modules, with a Node.js server and no npm dependencies. There is no `npm install` step.

```bash
git clone https://github.com/AraceliFradejas/tAilorStudio-Agentic-AI-Production-Studio.git
cd tAilorStudio-Agentic-AI-Production-Studio
cp .env.example .env
npm run dev
```

Open **http://localhost:3000**. To change the port: `PORT=3001 npm run dev`.

Store keys only in `.env`, never in `.env.example`. Restart the server after changing the configuration. Keys stay on the server and are not sent to the browser. The `.env` file, generated outputs and local model environment are excluded from Git.

### Providers

| Provider | Current role | Configuration |
|---|---|---|
| Ollama | Text briefs and visual direction. | Local service at `127.0.0.1:11434`; select an installed model. |
| OpenAI | Images; one image per request at low quality. | `OPENAI_API_KEY`, `IMAGE_API_MODEL`. |
| Gemini | 1K images; PNG and JPEG supported. | `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL`. |
| Runway | Compare two 5-second clips with the same image, action, orientation and seed. | `RUNWAY_API_KEY`. |
| Claude / Anthropic | Model-catalogue access check; briefing integration pending. | `ANTHROPIC_API_KEY`. |

Initial model identifiers are in `.env.example`. Availability depends on each account and can change. Listing models does not confirm balance or permission to generate. API billing is managed separately from chat application subscriptions.

Under **Scenes → Imagen / IA**, prepare the prompt, choose a provider and use **Comprobar conexiones**. Authorise generation, review the result and decide whether to use it. Runway animation uses the generated image currently applied to that scene. Use the header selector to switch between **Castellano / English**. It does not translate scripts or change the project language.

### Experiment budgets

```dotenv
IMAGE_TOTAL_LIMIT_USD=1.00
RUNWAY_PROJECT_LIMIT_USD=1.00
RUNWAY_TOTAL_LIMIT_USD=1.00
```

- Each paid image attempt reserves **USD 0.50** from the shared OpenAI and Gemini limit.
- The Runway comparison reserves an estimated **USD 0.85** for two 5-second clips, based on rates checked on December 19, 2026.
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
    H[Imported voice and music] --> G
    C --> I[Local jobs and reservations]
```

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

**42 tests passed in this initial prototype review.** They cover data validation, project recovery, timing, audio, consent, provider contracts and compatibility with earlier assets. Tests do not call paid services. They do not validate every model or every environment.

## Current limitations

- This is a **personal local prototype**, not a deployed multiuser service. The server binds to `127.0.0.1` and has no authentication for public exposure.
- Projects belong to a browser and origin. Imported images are stored in IndexedDB. Downloaded JSON does not contain media and there is no project import interface yet.
- Imported voice and music files stay in memory for the page session and must be selected again after reloading. Settings persist. Music ducking follows the narration file duration, including silence.
- The preview displays scenes and clips; **it does not yet export the complete edit as a video**. Individual generated clips can be downloaded.
- Voice generation, music APIs, avatars and full orchestration are pending. VoiceStudio and HyperFrames are experimental directions.
- There is no remote cancellation, automatic invoice reconciliation or guarantee of face consistency between shots. A polling failure does not prove that the remote job has stopped.

## Documentation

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

[GitHub](https://github.com/AraceliFradejas) · [LinkedIn](https://www.linkedin.com/in/araceli-fradejas-munoz-transformaciondigital/) · [X](https://twitter.com/AraceliFradejas) · [Medium](https://medium.com/@araceli.fradejas) · [YouTube](https://www.youtube.com/@aracelifradejasmunoz2758)

Third-party names and models belong to their respective owners. Integration does not imply affiliation. Each API, model and asset is subject to its applicable terms and rights.
