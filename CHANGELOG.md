# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado
- **CI/CD com GitHub Actions:** testes, build e verificação do pacote em cada pull request, e release automática quando uma versão nova chega à `main`.

## [1.3.0] - 2026-12-24

### Adicionado
- **Prévia visual ao vivo** do design (cores, fonte, bordas e layout) com as entidades do projeto; abre ao entrar na Camada 3.
- **Camada 7 (Revisão):** lacunas, conflitos e resumo, com atalho para a camada correspondente.
- **Escolha de frontend em destaque** (Camada 1): React (Next.js ou Vite) ou Angular, cada um com regras próprias de componentes, dados, rotas e proxy local no prompt.
- **Dependências no estilo Spring Initializr** (Camada 1): busca e 24 opções extras (Kafka, RabbitMQ, WebSocket, Spring Cloud, Spring AI e outras), cada uma com regra de uso no prompt.
- **Baixar projeto base (.zip)** gerado pelo start.spring.io, com opção para o prompt completar esse projeto.
- **Dados do projeto:** Group, Artifact, Pacote e Jar/War.
- **Documentação do projeto** (Camada 6): escolha se a IA deve escrever `README.md`, `CHANGELOG.md` e `ROADMAP.md`.
- **Diretrizes visuais automáticas ou manuais** (Camada 4): ícones, fotos, SVGs inline, prompts de imagem e regras próprias.
- **Exportar e importar** a configuração em JSON, com validação do arquivo.
- Presets de Java `25` e Spring Boot `3.5`, `4.1` e `4.2`, com convenções próprias da linha 4.x (starters modulares, Jackson 3, `@MockitoBean`).
- **Download pronto para uso** (`springcake.zip`) em cada release: roda com `node start.mjs`, sem `npm install`.
- Testes automatizados com Vitest (`npm test`).
- Confirmação antes de "Limpar" ou "Carregar Exemplo" substituir dados preenchidos.
- Aviso quando a resposta do Ollama é cortada por falta de contexto e quando o escopo conflita com o modo Apenas API.

### Alterado
- Spring Boot padrão passa de `3.4` (suporte OSS encerrado em 2025-12-31) para `4.1`; `3.3` e `3.4` seguem disponíveis em "Outra".
- "Sugerir Entidades com IA" acrescenta às entidades existentes em vez de substituí-las.

### Corrigido
- Angular recebia instruções de CSS Modules; agora recebe estilos por componente.
- O exemplo de e-commerce referenciava a entidade `Endereco` sem defini-la.
- **Contexto do Ollama:** `num_ctx` agora é dimensionado por execução; antes o prompt podia ocupar quase toda a janela padrão de 4096 tokens.
- **Escopo de entrega:** "Apenas Backend" e "Apenas Frontend" não incluem mais seções fora do escopo; o modo Apenas API não pede mais ícones e imagens.
- **Prompts incoerentes:** Angular recebia `lucide-react`/Radix, MongoDB recebia isolamento SQL e `@DataJpaTest`, H2 recebia um `H2Container` inexistente e Spring Boot 2.x recebia `ProblemDetail` e Virtual Threads.
- **Seleção de modelo:** modelos `13b`/`14b` não são mais tratados como leves; modelos de embedding e cloud não são escolhidos automaticamente.
- Trocar de modelo não consulta mais o Ollama novamente, e a rolagem não é mais forçada ao fim durante o streaming.
- Mensagens de erro e sugestão de entidades respeitam o idioma escolhido.
- Versão exibida no app e no prompt vem do `package.json`.

### Segurança
- O app não recomenda mais `OLLAMA_ORIGINS="*"`: `localhost` já é aceito por padrão, e outros domínios devem ser liberados individualmente.

## [1.2.1] - 2026-12-13

### Corrigido
- **Contraste no Dark Mode (Camada 6 - Escopo Final):** corrigida a classe de fundo do card selecionado de `dark:bg-indigo-500/12` (opacidade inválida no Tailwind) para `dark:bg-indigo-500/15`, garantindo legibilidade do texto no tema escuro.

## [1.2.0] - 2026-12-13

### Adicionado
- **Suporte Bilíngue (Português / Inglês):**
  - Seletor `PT` / `EN` no cabeçalho com persistência automática no `localStorage`.
  - Tradução completa de toda a interface (cabeçalho, 6 camadas do wizard, presets, visualizador de prompt e console do Ollama).
  - Motor `promptBuilder.ts` atualizado para gerar blueprints completos em **Inglês** ou **Português** (tanto em Markdown quanto em XML, incluindo execução no Ollama).
  - Documentação bilíngue no repositório com `README.md` em Inglês e `README.pt-BR.md` em Português.

## [1.1.0] - 2026-12-13

### Adicionado
- **Tema Claro & Escuro (Light / Dark Mode):** botão de alternância (`Sol` / `Lua`) no cabeçalho da aplicação, com suporte completo em todos os painéis, wizard, visualizador de prompt e console do Ollama, persistido automaticamente no `localStorage`.

## [1.0.0] - 2026-12-13

### Adicionado
- **Wizard Guiado em 6 Camadas** com layout split-screen (50% / 50%) em Dark Mode inspirado no Linear e Raycast:
  - **Camada 1 (Base & Stack):** configuração de Java (`17`, `21` ou versão customizada por conta e risco), Spring Boot (`3.3`, `3.4` ou versão customizada), Maven/Gradle (com opção de fixar versão customizada), bancos de dados (`PostgreSQL`, `MySQL`, `MongoDB`, `H2`), migrations (`Flyway`, `Liquibase`), arquitetura (`Camadas Tradicionais`, `Hexagonal`, `Clean Architecture`), Java Records com `@Valid`, Lombok e Frontend (`Next.js`, `React + Vite`, `Angular` ou `Apenas API`).
  - **Engenharia & Produção na Camada 1:** suporte a **Swagger / OpenAPI 3**, **Sistema de Cache** (`Caffeine` / `Redis`), **ACID & Níveis de Isolamento Transacional** (`READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE` + `@Version`), **Tratamento Global de Erros** (`ProblemDetail RFC 7807`, Envelope JSON ou Padrão Spring), **Testes Automatizados** (`JUnit 5 + Mockito`, `Testcontainers`, `Slice Tests`, `ArchUnit`), **Observabilidade** (`Actuator + Micrometer`, `Prometheus + Grafana`, `OpenTelemetry`), **CI/CD** (`GitHub Actions`, `GitLab CI`) e **Dockerfile + Docker Compose** integrado.
  - **Camada 2 (Recheio):** editor dinâmico de Entidades, Regras de Negócio Críticas, Autenticação (`JWT Stateless`, `OAuth2 / Keycloak`, `Nenhuma`) e botão **"Sugerir Entidades com IA"** conectado ao modelo mais leve disponível no Ollama local.
  - **Camada 3 (Cobertura):** 4 presets de tema em 1 clique (*Linear Dark*, *Fintech Clean*, *SaaS Warm*, *Dev Terminal*) + customização manual de cores, tipografia, bordas e layout.
  - **Camada 4 (Decoração):** direção de arte, seleção de assets visuais e diretrizes automáticas para `lucide-react`, SVGs inline na paleta, URLs reais do Unsplash e seção final dedicada em inglês com prompts prontos para **Imagen / Midjourney**.
  - **Camada 5 (Fatias):** seleção rápida de páginas padrão e campo livre para fluxos específicos de tela.
  - **Camada 6 (Escopo Final):** escolha entre Blueprint Completo, Apenas Backend, Apenas Frontend & Design System ou Geração em Cadeia (3 prompts sequenciais numerados).
- **Motor `promptBuilder.ts`:** geração em tempo real em **Markdown** ou **XML Tags**, contador estimado de palavras e tokens, botão copiar com feedback visual e exportação em `.md`.
- **Integração Direta com Ollama Local (`http://localhost:11434`):**
  - Indicador de status no header com lista de modelos detectados (`GET /api/tags`) e guia de configuração `OLLAMA_ORIGINS="*"`.
  - Aba **Executar no Ollama** com seletor de modelo (priorizando `qwen3-coder:30b`), 4 modos de execução, streaming em tempo real e interrupção via `AbortController`.
  - **Visualização ao vivo do Raciocínio (*Thinking*):** suporte híbrido ao campo nativo `thinking` do Ollama e a blocos `<think>...</think>` em streaming (compatível com `qwen3` e `deepseek-r1`), com painel colapsável, indicador de fase, tempo pensado e controle de modo (`Auto` / `Ativo` / `Off`).
- **Persistência e Produtividade:** salvamento automático no `localStorage` via `zustand` (`persist` com `merge` seguro) e botão **"Carregar Exemplo (E-commerce)"** (*VelvetCart Commerce*).
