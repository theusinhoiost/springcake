🇺🇸 [English](./README.md) | 🇧🇷 **Português**

# 🍰 SpringCake

> **Wizard guiado em camadas para arquitetar projetos Full-Stack (Spring Boot + Frontend + Design System + Assets/Imagens)** — com geração de prompt estruturado em tempo real e execução local direta no **Ollama** (incluindo visualização ao vivo do raciocínio *thinking*).

[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-Persist-443E38?style=flat-square)](https://zustand-demo.pmnd.rs/)
[![Ollama](https://img.shields.io/badge/Ollama-Local_AI-10B981?style=flat-square)](https://ollama.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366F1?style=flat-square)](./LICENSE)

---

## ✨ O que o SpringCake resolve?

Escrever prompts genéricos para gerar sistemas Full-Stack costuma resultar em código inconsistente, dependências obsoletas (`javax.*` em vez de `jakarta.*`), entidades sem validação e interfaces sem identidade visual.

O **SpringCake** organiza toda a arquitetura do projeto em **6 camadas claras e uma revisão final** e traduz cada decisão técnica em instruções arquiteturais concretas — prontas para colar em qualquer IA (Claude, Gemini, ChatGPT) ou executar localmente via **Ollama** sem enviar nada para a nuvem.

---

## 🎂 As Camadas do Wizard

| Camada | Foco | O que você configura |
| :--- | :--- | :--- |
| **1. Base & Stack** | Engenharia Backend, DevOps & Frontend | Java (`17`, `21`, `25` ou versão customizada), Spring Boot (`3.5`, `4.1`, `4.2` ou customizada), Maven/Gradle (+ versão opcional), Banco (`PostgreSQL`, `MySQL`, `MongoDB`, `H2`), Migrations (`Flyway`, `Liquibase`), Cache (`Caffeine`, `Redis`), Arquitetura (`Tradicional`, `Hexagonal`, `Clean`), ACID & Níveis de Isolamento (`READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE` + `@Version`), Swagger/OpenAPI 3, Tratamento de Erros (`ProblemDetail RFC 7807`), Testes (`JUnit 5`, `Testcontainers`, `Slice`, `ArchUnit`), Observabilidade (`Actuator`, `Prometheus + Grafana`, `OpenTelemetry`), CI/CD (`GitHub Actions`, `GitLab CI`), Docker Compose e Frontend (`React` com `Next.js` ou `Vite`, `Angular` ou `Apenas API`). |
| **2. Recheio** | Domínio & Entidades | Botão **"Sugerir Entidades com IA"** (usa o modelo local mais leve no Ollama), editor dinâmico de Entidades (nome, campos tipados, relacionamentos), Regras de Negócio Críticas e Autenticação (`JWT Stateless`, `OAuth2 / Keycloak`, `Nenhuma`). |
| **3. Cobertura** | Identidade Visual & Design System | 4 presets de 1 clique (*Linear Dark*, *Fintech Clean*, *SaaS Warm*, *Dev Terminal*), color pickers + hex (primária, fundo, superfície), tipografia, raios de borda (`12px`, `6px`, `0px`) e layout (`Sidebar Fixa + Header` ou `Top Navbar Minimalista`). |
| **4. Decoração** | Imagens & Assets Visuais | Direção de arte (*3D Minimalista*, *Fotografia Real*, *Vetores Flat*, *Gradientes Abstratos*), seleção de assets (`Logo SVG`, `Hero Banner`, `Empty States`, `Avatares`, `Cards`) + injeção automática de regras (`lucide-react`, SVGs inline na paleta, URLs reais do Unsplash e seção final dedicada com prompts em inglês para **Imagen / Midjourney**). |
| **5. Fatias** | Telas & Fluxos | Checkboxes rápidos de páginas padrão (*Login/Registro*, *Dashboard com KPIs*, *Listagem/CRUD*, *Detalhes*, *Configurações*) + fluxos específicos customizados. |
| **6. Escopo** | Contrato de Entrega | Escolha entre **Blueprint Completo**, **Apenas Backend Spring Boot**, **Apenas Frontend & Design System** ou **Geração em Cadeia (3 prompts sequenciais numerados)**. |
| **7. Revisão** | Conferência final | Lista lacunas e conflitos entre as escolhas (cada item leva à camada que o resolve) e resume toda a configuração. |

---

## ⚡ Recursos Principais

- **Prévia Visual ao Vivo:** veja cores, fonte, bordas e layout aplicados a uma amostra do seu app (login, dashboard, listagem, detalhes, configurações), com as suas entidades.
- **Diretrizes Visuais Automáticas ou Manuais:** use as regras recomendadas ou escolha biblioteca de ícones, origem das fotos, SVGs inline, prompts de imagem e regras próprias.
- **Dependências & Projeto Base:** escolha dependências extras como no Spring Initializr e baixe um `.zip` pronto para build do start.spring.io (Spring Boot 4.0+). Só nomes, versões e dependências são enviados, e apenas ao clicar.
- **Documentação do Projeto:** escolha se a IA escreve `README.md`, `CHANGELOG.md` e `ROADMAP.md`.
- **Exportar / Importar (JSON):** faça backup, compartilhe ou alterne entre configurações de projeto.
- **Split-Screen em Tempo Real (50% / 50%):** edite na esquerda e veja o prompt se atualizar instantaneamente à direita.
- **Formato Markdown ou XML Tags:** alterne com 1 clique, visualize estimativa de palavras/tokens, copie ou baixe em `.md`.
- **Integração Nativa com Ollama Local (`http://localhost:11434`):**
  - Detecção automática de modelos via `GET /api/tags` (priorizando `qwen3-coder:30b` para geração e modelos leves como `qwen2.5-coder:1.5b` / `qwen3:8b` para sugestão de entidades).
  - **Execução por Camada:** gere o *Blueprint Completo* ou foque em *Backend*, *Design & Frontend* ou *Assets & Prompts de Imagem*.
  - **Painel de Raciocínio (*Thinking*) ao Vivo:** acompanhe o pensamento do modelo em tempo real em um bloco colapsável (suporte nativo ao campo `thinking` do Ollama e a tags `<think>...</think>` em modelos como `qwen3` e `deepseek-r1`), com seletor de modo (`Auto` / `Ativo` / `Off`).
  - Streaming em tempo real com suporte a interrupção via `AbortController`.
- **Carregar Exemplo (E-commerce):** preenche todas as 6 camadas com um projeto realista (*VelvetCart Commerce*) em 1 clique.
- **Tema Claro & Escuro (Light / Dark Mode):** alterne instantaneamente entre Dark Mode e Light Mode pelo cabeçalho, com preferência salva no `localStorage`.
- **Persistência Automática:** todo o estado é salvo automaticamente no `localStorage` via Zustand `persist`.

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- **Node.js** 18+ (recomendado 20+)
- **Ollama** *(opcional — necessário apenas para usar a sugestão de entidades e a aba "Executar no Ollama")*

### 1. Baixe ou clone o SpringCake

**Versão pronta:** baixe o [springcake.zip](https://github.com/theusinhoiost/springcake/releases/latest/download/springcake.zip), extraia e rode dentro da pasta:

```bash
node start.mjs
```

Acesse em `http://localhost:4173`.

**Código-fonte:**

```bash
git clone https://github.com/theusinhoiost/springcake.git
cd springcake
npm install
npm run dev
```

Acesse em `http://localhost:5173`.

### 2. Conectando ao Ollama Local

O Ollama já aceita requisições de `localhost`; localmente basta que ele esteja rodando:

```bash
ollama serve
```

Se você hospedar o SpringCake em outro domínio, libere **apenas essa origem** (evite `*`, que permite a qualquer site visitado usar o seu Ollama):

```bash
OLLAMA_ORIGINS="https://seu-dominio.com" ollama serve
```

Com systemd, rode `sudo systemctl edit ollama`, adicione `Environment="OLLAMA_ORIGINS=https://seu-dominio.com"` em `[Service]` e reinicie o serviço.

O SpringCake define a janela de contexto (`num_ctx`) a cada execução para caber prompt e resposta. Janelas maiores usam mais memória.

Modelos sugeridos para uma ótima experiência:
```bash
ollama pull qwen3-coder:30b   # Geração de código / arquitetura
ollama pull qwen3:8b          # Sugestão rápida de entidades com thinking
```

### 3. Testes

```bash
npm test
```

---

## 🗂️ Estrutura do Projeto

```text
src/
├── components/
│   ├── Header.tsx                 # Logo, status do Ollama, exemplo, reset e tema
│   ├── output/
│   │   └── OutputPanel.tsx        # Prompt Gerado (MD/XML) + Executar no Ollama (Thinking + Stream)
│   ├── ui/
│   │   └── FormControls.tsx       # Componentes base estilo Linear/Raycast
│   └── wizard/
│       ├── WizardPanel.tsx        # Navegação entre as 6 camadas
│       ├── Layer1BaseStack.tsx    # Backend, ACID, Cache, Swagger, Testes, Observabilidade, CI/CD, Frontend
│       ├── Layer2Domain.tsx       # Entidades + Sugestão com IA local + Regras + Auth
│       ├── Layer3DesignSystem.tsx # Presets de tema + Tokens visuais
│       ├── Layer4Decoration.tsx   # Direção de arte + Assets + Prompts de imagem
│       ├── Layer5Screens.tsx      # Páginas padrão + Fluxos customizados
│       ├── Layer6Scope.tsx        # Escopo de entrega final
│       └── Layer7Review.tsx       # Lacunas, conflitos e resumo
├── constants/
│   └── presets.ts                 # Presets de tema, opções e exemplo E-commerce
├── hooks/
│   └── useOllamaStatus.ts         # Detecção e refresh de modelos locais
├── services/
│   └── ollamaService.ts           # API Ollama, streaming NDJSON e parser de <think>
├── store/
│   └── useSpringCakeStore.ts      # Zustand + persistência segura no localStorage
├── types/
│   └── springcake.ts              # Tipagem TypeScript estrita
└── utils/
    └── promptBuilder.ts           # Motor de geração de prompts (Markdown & XML)
```

---

## 🌿 Branches

- **`prod` (produção):** só código lançado; cada versão tem uma tag e uma release com o `springcake.zip`.
- **`dev` (desenvolvimento):** recebe as mudanças novas. Abra pull requests para `dev`; ao lançar, `dev` entra na `prod`.

## 🔁 CI/CD

- **CI** (push na `dev` e pull requests): testes, checagem de tipos, build e teste do `springcake.zip`.
- **Release** (push na `prod`): se a versão do `package.json` ainda não foi lançada, cria a tag e a release com o `springcake.zip` e as notas do `CHANGELOG.md`.

Para lançar: na `dev`, rode `npm version <versão> --no-git-tag-version`, mova os itens de `[Não lançado]` para `## [<versão>] - <data>` no `CHANGELOG.md` e abra um pull request para a `prod`.

## 📋 Changelog

Veja o histórico de mudanças em [CHANGELOG.md](./CHANGELOG.md).

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte [LICENSE](./LICENSE) para mais detalhes.
