🇺🇸 **English** | 🇧🇷 [Português](./README.pt-BR.md)

# 🍰 SpringCake

> **Layered guided wizard for architecting Full-Stack projects (Spring Boot + Frontend + Design System + Assets/Images)** — featuring real-time structured prompt generation and direct local execution on **Ollama** (including live *thinking* reasoning visualization).

[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-Persist-443E38?style=flat-square)](https://zustand-demo.pmnd.rs/)
[![Ollama](https://img.shields.io/badge/Ollama-Local_AI-10B981?style=flat-square)](https://ollama.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366F1?style=flat-square)](./LICENSE)

---

## ✨ What problem does SpringCake solve?

Writing generic prompts to generate Full-Stack systems often leads to inconsistent code, outdated dependencies (`javax.*` instead of `jakarta.*`), unvalidated entities, and UIs with no visual identity.

**SpringCake** organizes the entire project architecture into **6 clear layers plus a final review** and translates every technical decision into concrete architectural instructions — ready to paste into any AI (Claude, Gemini, ChatGPT) or run locally via **Ollama** without sending anything to the cloud.

---

## 🎂 The Wizard Layers

| Layer | Focus | What you configure |
| :--- | :--- | :--- |
| **1. Base & Stack** | Backend Engineering, DevOps & Frontend | Java (`17`, `21`, `25`, or custom version), Spring Boot (`3.5`, `4.1`, `4.2`, or custom), Maven/Gradle (+ optional version), Database (`PostgreSQL`, `MySQL`, `MongoDB`, `H2`), Migrations (`Flyway`, `Liquibase`), Cache (`Caffeine`, `Redis`), Architecture (`Traditional`, `Hexagonal`, `Clean`), ACID & Isolation Levels (`READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE` + `@Version`), Swagger/OpenAPI 3, Error Handling (`ProblemDetail RFC 7807`), Testing (`JUnit 5`, `Testcontainers`, `Slice`, `ArchUnit`), Observability (`Actuator`, `Prometheus + Grafana`, `OpenTelemetry`), CI/CD (`GitHub Actions`, `GitLab CI`), Docker Compose, and Frontend (`React` with `Next.js` or `Vite`, `Angular`, or `API Only`). |
| **2. Filling** | Domain & Entities | **"Suggest Entities with AI"** button (uses the lightest local model in Ollama), dynamic Entity editor (name, typed fields, relationships), Critical Business Rules, and Authentication (`JWT Stateless`, `OAuth2 / Keycloak`, `None`). |
| **3. Frosting** | Visual Identity & Design System | 4 one-click presets (*Linear Dark*, *Fintech Clean*, *SaaS Warm*, *Dev Terminal*), color pickers + hex (primary, background, surface), typography, border radius (`12px`, `6px`, `0px`), and layout (`Fixed Sidebar + Header` or `Minimal Top Navbar`). |
| **4. Decoration** | Images & Visual Assets | Art direction (*Minimalist 3D*, *Real Photography*, *Flat Vectors*, *Abstract Gradients*), asset selection (`SVG Logo`, `Hero Banner`, `Empty States`, `Avatars`, `Cards`) + automatic rule injection (`lucide-react`, palette-matched inline SVGs, real Unsplash URLs, and a dedicated final section with English prompts for **Imagen / Midjourney**). |
| **5. Slices** | Screens & Flows | Quick checkboxes for standard pages (*Login/Register*, *KPI Dashboard*, *Listing/CRUD*, *Details*, *Settings*) + custom user flows. |
| **6. Scope** | Delivery Contract | Choose between **Full Blueprint**, **Spring Boot Backend Only**, **Frontend & Design System Only**, or **Chained Generation (3 numbered sequential prompts)**. |
| **7. Review** | Final check | Lists gaps and conflicts between your choices (each links to the layer that fixes it) and summarizes the whole configuration. |

---

## ⚡ Key Features

- **Live Design Preview:** see colors, font, borders, and layout applied to a sample of your app (login, dashboard, listing, details, settings), using your own entities.
- **Automatic or Manual Visual Guidelines:** keep the recommended asset rules or choose icon library, photo source, inline SVGs, image prompts, and your own rules.
- **Dependencies & Base Project:** pick extra dependencies as in Spring Initializr and download a ready-to-build `.zip` from start.spring.io (Spring Boot 4.0+). Only names, versions, and dependencies are sent, and only when you click.
- **Project Documentation:** choose whether the AI writes `README.md`, `CHANGELOG.md`, and `ROADMAP.md`.
- **Export / Import (JSON):** back up, share, or switch between project configurations.
- **Real-Time Split-Screen (50% / 50%):** edit on the left and watch the prompt update live on the right.
- **Markdown or XML Tags Format:** switch with 1 click, view word/token estimates, copy, or download as `.md`.
- **Native Local Ollama Integration (`http://localhost:11434`):**
  - Automatic model detection via `GET /api/tags` (prioritizing `qwen3-coder:30b` for generation and lightweight models like `qwen2.5-coder:1.5b` / `qwen3:8b` for entity suggestions).
  - **Per-Layer Execution:** generate the *Full Blueprint* or focus on *Backend*, *Design & Frontend*, or *Assets & Image Prompts*.
  - **Live Thinking Panel:** follow the model's reasoning in real time inside a collapsible block (native support for Ollama's `thinking` field and `<think>...</think>` tags in models like `qwen3` and `deepseek-r1`), with a mode selector (`Auto` / `On` / `Off`).
  - Real-time streaming with cancellation support via `AbortController`.
- **Load Example (E-commerce):** populates all 6 layers with a realistic project (*VelvetCart Commerce*) in 1 click.
- **Light & Dark Mode:** switch instantly between Dark Mode and Light Mode from the header, with preference persisted in `localStorage`.
- **Automatic Persistence:** all state is automatically saved to `localStorage` via Zustand `persist`.

---

## 🚀 Running Locally

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **Ollama** *(optional — only needed for AI entity suggestions and the "Run on Ollama" tab)*

### 1. Download or clone SpringCake

**Ready to run:** download [springcake.zip](https://github.com/theusinhoiost/springcake/releases/latest/download/springcake.zip), extract it, and run inside the folder:

```bash
node start.mjs
```

Open `http://localhost:4173`.

**Source code:**

```bash
git clone https://github.com/theusinhoiost/springcake.git
cd springcake
npm install
npm run dev
```

Open `http://localhost:5173`.

### 2. Connecting to Local Ollama

Ollama already accepts requests from `localhost`, so locally you only need it running:

```bash
ollama serve
```

If you host SpringCake on another domain, allow **only that origin** (avoid `*`, which lets any website you visit use your Ollama):

```bash
OLLAMA_ORIGINS="https://your-domain.com" ollama serve
```

With systemd, run `sudo systemctl edit ollama`, add `Environment="OLLAMA_ORIGINS=https://your-domain.com"` under `[Service]`, and restart the service.

SpringCake sets the context window (`num_ctx`) on each run so the prompt and answer fit. Larger windows use more memory.

Suggested models for a great experience:
```bash
ollama pull qwen3-coder:30b   # Code / architecture generation
ollama pull qwen3:8b          # Fast entity suggestions with thinking
```

### 3. Tests

```bash
npm test
```

---

## 🗂️ Project Structure

```text
src/
├── components/
│   ├── Header.tsx                 # Logo, Ollama status, example loader, reset, and theme toggle
│   ├── output/
│   │   └── OutputPanel.tsx        # Generated Prompt (MD/XML) + Run on Ollama (Thinking + Stream)
│   ├── ui/
│   │   └── FormControls.tsx       # Linear/Raycast-inspired base components
│   └── wizard/
│       ├── WizardPanel.tsx        # 6-layer wizard navigation
│       ├── Layer1BaseStack.tsx    # Backend, ACID, Cache, Swagger, Testing, Observability, CI/CD, Frontend
│       ├── Layer2Domain.tsx       # Entities + local AI suggestion + Business Rules + Auth
│       ├── Layer3DesignSystem.tsx # Theme presets + Visual tokens
│       ├── Layer4Decoration.tsx   # Art direction + Assets + Image prompts
│       ├── Layer5Screens.tsx      # Standard pages + Custom flows
│       ├── Layer6Scope.tsx        # Final delivery scope
│       └── Layer7Review.tsx       # Gaps, conflicts, and summary
├── constants/
│   └── presets.ts                 # Theme presets, options, and E-commerce example
├── hooks/
│   └── useOllamaStatus.ts         # Local model detection and refresh
├── services/
│   └── ollamaService.ts           # Ollama API, NDJSON streaming, and <think> parser
├── store/
│   └── useSpringCakeStore.ts      # Zustand + safe localStorage persistence
├── types/
│   └── springcake.ts              # Strict TypeScript types
└── utils/
    └── promptBuilder.ts           # Prompt generation engine (Markdown & XML)
```

---

## 🌿 Branches

- **`main` (production):** released code only; each version has a tag and a release with `springcake.zip`.
- **`dev` (development):** receives new changes. Open pull requests against `dev`; on release, `dev` is merged into `main`.

## 🔁 CI/CD

- **CI** (push to `dev` and pull requests): tests, type-check, build, and a smoke test of `springcake.zip`.
- **Release** (push to `main`): if the version in `package.json` has not been released yet, creates the tag and the release with `springcake.zip` and the notes from `CHANGELOG.md`.

To release: on `dev`, run `npm version <version> --no-git-tag-version`, move the `[Não lançado]` items to `## [<version>] - <date>` in `CHANGELOG.md`, and open a pull request to `main`.

## 📋 Changelog

See the change history in [CHANGELOG.md](./CHANGELOG.md).

## 📄 License

Distributed under the **MIT** License. See [LICENSE](./LICENSE) for more details.
