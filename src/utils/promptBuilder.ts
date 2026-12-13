import type {
  AssetOption,
  BackendArchitecture,
  BorderStyle,
  DeliveryScope,
  OllamaExecutionMode,
  PromptFormat,
  SpringCakeConfig,
} from '../types/springcake';

export interface PromptStats {
  words: number;
  tokens: number;
  chars: number;
}

export function estimatePromptStats(text: string): PromptStats {
  const trimmed = text.trim();
  if (!trimmed) {
    return { words: 0, tokens: 0, chars: 0 };
  }
  const words = trimmed.split(/\s+/).length;
  // Rule of thumb for PT-BR + code/XML tokens: ~1.35 tokens per word or chars / 3.8
  const tokens = Math.max(Math.round(words * 1.35), Math.round(trimmed.length / 4));
  return {
    words,
    tokens,
    chars: trimmed.length,
  };
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

function getBorderRadiusPx(style: BorderStyle): string {
  switch (style) {
    case 'Arredondadas 12px':
      return '12px (rounded-xl)';
    case 'Suaves 6px':
      return '6px (rounded-md)';
    case 'Retas 0px':
      return '0px (rounded-none)';
  }
}

function getArchitectureRules(arch: BackendArchitecture, basePkg: string): string[] {
  switch (arch) {
    case 'Camadas Tradicionais':
      return [
        `Organização em Camadas Tradicionais sob \`${basePkg}\`: \`controller/\`, \`service/\`, \`repository/\`, \`domain/entity/\`, \`dto/request/\`, \`dto/response/\`, \`mapper/\`, \`exception/\`, \`config/\`.`,
        'Controllers devem ser enxutos: apenas validação de entrada, delegação para Services e retorno de `ResponseEntity` com status HTTP semânticos.',
        'Regras de negócio e transações (`@Transactional`) pertencem exclusivamente à camada `service`.',
      ];
    case 'Hexagonal':
      return [
        `Organização em Arquitetura Hexagonal (Ports & Adapters) sob \`${basePkg}\`: \`domain/model/\`, \`domain/exception/\`, \`application/port/in/\`, \`application/port/out/\`, \`application/service/\`, \`adapter/in/web/\`, \`adapter/out/persistence/\`, \`infrastructure/config/\`.`,
        'O núcleo de domínio (`domain/`) deve ser 100% agnóstico de frameworks (sem anotações `@Entity` ou `@Service` vazando para o modelo de domínio puro).',
        'Toda comunicação externa ocorre via interfaces de porta (`in` para casos de uso, `out` para persistência/integrações) implementadas pelos adaptadores.',
      ];
    case 'Clean Architecture':
      return [
        `Organização em Clean Architecture sob \`${basePkg}\`: \`domain/entity/\`, \`domain/valueobject/\`, \`usecase/\`, \`gateway/\`, \`interfaceadapter/controller/\`, \`interfaceadapter/mapper/\`, \`infrastructure/persistence/\`, \`infrastructure/security/\`, \`infrastructure/config/\`.`,
        'Regra de dependência estrita: dependências apontam sempre para dentro (Infrastructure -> Interface Adapters -> Use Cases -> Domain).',
        'Use Cases encapsulam uma ação de negócio coesa com contratos explícitos de Input/Output.',
      ];
  }
}

function slugifyPackage(projectName: string): string {
  const normalized = projectName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return normalized ? `com.app.${normalized}` : 'com.app.springcake';
}

function getImageStyleEnglish(style: SpringCakeConfig['imageStyle']): string {
  switch (style) {
    case 'Ilustrações 3D Minimalistas':
      return 'minimalist soft 3D clay/glass isometric illustrations, studio rim lighting, clean matte materials';
    case 'Fotografia Real / Corporativa':
      return 'editorial commercial photography, natural soft studio lighting, shallow depth of field, ultra sharp 8k';
    case 'Vetores Flat Geométricos':
      return 'modern flat geometric vector illustration, crisp clean lines, balanced negative space, Dribbble editorial style';
    case 'Gradientes Abstratos':
      return 'abstract fluid mesh gradients, subtle glassmorphism depth, organic light refractions, high-craft SaaS visual';
  }
}

function describeAssetForEnglishPrompt(asset: AssetOption): string {
  switch (asset) {
    case 'Logo SVG Minimalista':
      return 'Minimalist geometric brand mark / app icon (1:1 aspect ratio, centered mark, flat vector ready for SVG)';
    case 'Hero Banner da Landing/Home':
      return 'Wide hero visual centerpiece for landing/home page (16:9 aspect ratio, composition leaving breathing room for headline typography)';
    case 'Ilustrações de Empty State (Listas Vazias)':
      return 'Subtle, friendly empty-state spot illustration for empty lists/tables (4:3 aspect ratio, transparent or solid matching surface background)';
    case 'Avatares de Usuário':
      return 'Cohesive set of stylized user profile avatars (1:1 aspect ratio, consistent framing and lighting)';
    case 'Cards de Produto/Serviço':
      return 'High-conversion product/service showcase thumbnails for feature cards (4:3 aspect ratio, clean uncluttered background)';
  }
}

interface PromptSections {
  role: string;
  projectContext: string;
  backendSection: string;
  domainSection: string;
  frontendSection: string;
  assetsSection: string;
  screensSection: string;
  deliverySection: string;
}

function buildSections(
  config: SpringCakeConfig,
  overrideScope?: DeliveryScope,
  ollamaMode?: OllamaExecutionMode
): PromptSections {
  const effectiveProjectName =
    config.projectName.trim() || 'Projeto Full-Stack Spring Boot';
  const effectiveDescription =
    config.projectDescription.trim() ||
    'Aplicação web Full-Stack moderna com backend RESTful resiliente em Spring Boot e interface responsiva orientada a produtividade.';
  const basePackage = slugifyPackage(effectiveProjectName);
  const isApiOnly = config.frontendFramework === 'Nenhum (Apenas API)';
  const isMongo = config.database === 'MongoDB';
  const isDarkTheme = isDarkHex(config.backgroundColor);
  const effectiveScope = overrideScope ?? config.deliveryScope;

  // 1. Role
  const roleLines: string[] = [
    'Atue como um Arquiteto de Software Principal (Staff Full-Stack Engineer) e Design Systems Specialist com domínio profundo de Java/Spring Boot moderno, engenharia de frontend escalável e UI/UX de alto acabamento.',
    'Entregue código pronto para produção, completo, tipado e idiomático — sem placeholders vagos, sem comentários "// TODO: implementar aqui" e sem omissões críticas.',
  ];
  if (ollamaMode && ollamaMode !== 'Blueprint Completo') {
    roleLines.push(
      `MODO DE EXECUÇÃO FOCADA: Concentre 100% da resposta em **${ollamaMode}**, respeitando integralmente as decisões arquiteturais e tokens definidos abaixo.`
    );
  }

  // 2. Project Context
  const projectContextLines = [
    `- **Nome do Projeto:** ${effectiveProjectName}`,
    `- **Pacote Base Java:** \`${basePackage}\``,
    `- **Visão Geral:** ${effectiveDescription}`,
    `- **Perfil da Stack:** Backend Spring Boot ${config.springBootVersion} (Java ${config.javaVersion}) + ${
      isApiOnly
        ? 'API REST Headless (Sem Frontend acoplado)'
        : `${config.frontendFramework} (${config.styling})`
    }`,
  ];

  // 3. Backend Section
  const effectiveJava = config.javaVersion.trim() || '21';
  const effectiveBoot = config.springBootVersion.trim() || '3.4';
  const effectiveBuildVersion = config.buildToolVersion.trim();
  const parsedJavaMajor = parseInt(effectiveJava, 10);
  const isLegacyBoot2 = effectiveBoot.startsWith('2.');

  const buildLabel =
    config.buildTool === 'Maven'
      ? `Maven${effectiveBuildVersion ? ` ${effectiveBuildVersion}` : ''} (\`pom.xml\`)`
      : `Gradle${effectiveBuildVersion ? ` ${effectiveBuildVersion}` : ''} Kotlin DSL (\`build.gradle.kts\`)`;

  const backendLines: string[] = [
    `- **Runtime & Framework:** Java ${effectiveJava} + Spring Boot ${effectiveBoot} + ${buildLabel}.`,
  ];

  if (effectiveBuildVersion) {
    backendLines.push(
      config.buildTool === 'Maven'
        ? `- **Versão Customizada do Maven (${effectiveBuildVersion}):** Fixe a versão do wrapper em \`.mvn/wrapper/maven-wrapper.properties\` e valide compatibilidade de plugins no \`pom.xml\` (versão customizada escolhida explicitamente pelo arquiteto).`
        : `- **Versão Customizada do Gradle (${effectiveBuildVersion}):** Fixe a distribuição em \`gradle/wrapper/gradle-wrapper.properties\` e garanta compatibilidade com Java ${effectiveJava} e o plugin do Spring Boot ${effectiveBoot} (versão customizada escolhida explicitamente pelo arquiteto).`
    );
  }

  if (isLegacyBoot2) {
    backendLines.push(
      `- **Namespace (Spring Boot ${effectiveBoot} — Legado):** Como foi selecionada a linha Spring Boot 2.x (por conta e risco), utilize \`javax.*\` (\`javax.persistence.*\`, \`javax.validation.*\`) compatível com Spring Boot ${effectiveBoot} e alerte sobre incompatibilidades caso alguma lib exija Jakarta EE 10.`
    );
  } else {
    backendLines.push(
      `- **Namespace Obrigatório (Spring Boot ${effectiveBoot}):** Utilize estritamente \`jakarta.*\` (\`jakarta.persistence.*\`, \`jakarta.validation.*\`, \`jakarta.servlet.*\`). Nunca utilize pacotes legados \`javax.*\`.`
    );
  }

  if (effectiveBoot === '3.4') {
    backendLines.push(
      '- **Convenções Spring Boot 3.4:** Prefira `RestClient` para integrações HTTP síncronas, aproveite suporte nativo a Structured Logging e utilize `@MockitoBean` nos testes de slice em vez do obsoleto `@MockBean`.'
    );
  } else if (effectiveBoot === '3.3') {
    backendLines.push(
      '- **Convenções Spring Boot 3.3:** Utilize `RestClient` ou `HttpInterface` para chamadas externas, Spring Data JPA 3.3 e observabilidade via Micrometer/Actuator.'
    );
  } else {
    backendLines.push(
      `- **Convenções Spring Boot ${effectiveBoot} (Versão Customizada):** Garanta compatibilidade exata de dependências, starters e plugins com o BOM oficial do Spring Boot \`${effectiveBoot}\` e evite APIs removidas ou depreciadas nessa versão.`
    );
  }

  if (effectiveJava === '21' || (!Number.isNaN(parsedJavaMajor) && parsedJavaMajor >= 21)) {
    backendLines.push(
      `- **Recursos Java ${effectiveJava}:** Habilite Virtual Threads (\`spring.threads.virtual.enabled=true\` em \`application.yml\`), utilize Pattern Matching para \`switch\`, Text Blocks e Sequenced Collections quando elevarem a clareza, garantindo compilação com \`java.version=${effectiveJava}\`.`
    );
  } else if (effectiveJava === '17') {
    backendLines.push(
      '- **Recursos Java 17:** Utilize Switch Expressions, Text Blocks, Sealed Classes quando pertinente e API moderna de `java.time.*`.'
    );
  } else {
    backendLines.push(
      `- **Recursos Java ${effectiveJava} (Versão Customizada):** Configure \`java.version\` / toolchain exatamente para \`${effectiveJava}\` e utilize apenas recursos de linguagem suportados por essa versão.`
    );
  }

  if (isMongo) {
    backendLines.push(
      '- **Persistência (MongoDB):** Utilize `spring-boot-starter-data-mongodb`, documentos anotados com `@Document`, índices explícitos com `@Indexed`/`@CompoundIndex` e `MongoRepository`.'
    );
  } else {
    backendLines.push(
      `- **Persistência (${config.database}):** Utilize \`spring-boot-starter-data-jpa\` com Hibernate, mapeamento explícito de colunas/constraints (\`@Column\`, \`@Table(indexes = ...)\`), FetchType \`LAZY\` em relacionamentos \`@ManyToOne\`/\`@OneToMany\` para evitar N+1 e \`open-in-view: false\`.`
    );
  }

  if (config.migrations === 'Flyway') {
    backendLines.push(
      isMongo
        ? '- **Migrations:** Como o banco é MongoDB, forneça scripts versionados de inicialização/índices (ou configuração equivalente com Mongock) em vez de SQL Flyway, mantendo controle determinístico de schema.'
        : '- **Migrations (Flyway):** Configure `spring.jpa.hibernate.ddl-auto: validate` e entregue scripts SQL versionados completos em `src/main/resources/db/migration/V1__create_initial_schema.sql` compatíveis com ' +
            config.database +
            '.'
    );
  } else if (config.migrations === 'Liquibase') {
    backendLines.push(
      isMongo
        ? '- **Migrations:** Forneça changesets estruturados para MongoDB (Liquibase MongoDB / índices) garantindo reprodutibilidade entre ambientes.'
        : '- **Migrations (Liquibase):** Configure `spring.jpa.hibernate.ddl-auto: validate` e entregue `src/main/resources/db/changelog/db.changelog-master.yaml` com changesets atômicos e constraints explícitas.'
    );
  } else {
    backendLines.push(
      '- **Migrations (Nenhuma):** Configure perfil `dev` com criação automática controlada de schema e documente índices/constraints diretamente nas entidades.'
    );
  }

  backendLines.push(...getArchitectureRules(config.architecture, basePackage).map((r) => `- ${r}`));

  if (config.useJavaRecords) {
    backendLines.push(
      '- **Java Records nos DTOs (Obrigatório):** Modele TODOS os DTOs de Request e Response como `public record` imutáveis. Aplique anotações do Jakarta Bean Validation (`@NotBlank`, `@NotNull`, `@Positive`, `@Email`, `@Size`) diretamente nos componentes dos records de entrada e exija `@Valid` em todos os `@RequestBody` dos Controllers.'
    );
  } else {
    backendLines.push(
      '- **DTOs em Classes Tradicionais:** Modele DTOs de Request/Response como classes dedicadas separadas das entidades de persistência, com validações `@Valid` do Jakarta Bean Validation nos payloads de entrada.'
    );
  }

  if (config.useLombok) {
    backendLines.push(
      '- **Lombok (Boas Práticas):** Use `@RequiredArgsConstructor` para injeção de dependência via construtor (proibido `@Autowired` em campos), `@Getter`, `@Builder` e `@Slf4j`. Em entidades JPA (`@Entity`), NUNCA utilize `@Data` (evite bugs de `equals/hashCode` e ciclos em `toString` com proxies lazy); prefira `@Getter`, `@Setter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)` e `equals/hashCode` baseado em identificador.'
    );
  } else {
    backendLines.push(
      '- **Sem Lombok:** Escreva construtores explícitos para injeção de dependência, getters/setters necessários e `LoggerFactory.getLogger(...)` via SLF4J sem depender de processamento de anotações do Lombok.'
    );
  }

  if (config.errorHandlingStrategy === 'ProblemDetail (RFC 7807)') {
    backendLines.push(
      '- **Tratamento Global de Erros — RFC 7807 (`ProblemDetail`):** Ative `spring.mvc.problemdetails.enabled=true` e crie um `@RestControllerAdvice` centralizado estendendo `ResponseEntityExceptionHandler`, retornando `org.springframework.http.ProblemDetail` padronizado com `type`, `title`, `status`, `detail`, `instance`, `timestamp`, `traceId` e propriedade `fieldErrors` cobrindo `MethodArgumentNotValidException` (400), `EntityNotFoundException` (404), conflitos de concorrência/duplicidade (`ObjectOptimisticLockingFailureException` / 409) e violações de regra de negócio (422).'
    );
  } else if (config.errorHandlingStrategy === 'Envelope JSON Customizado') {
    backendLines.push(
      '- **Tratamento Global de Erros — Envelope JSON Customizado:** Crie um `@RestControllerAdvice` centralizado com um DTO `ApiErrorResponse` consistente (`timestamp`, `status`, `code`, `message`, `path`, `traceId`, `violations[]`) e hierarquia de exceções de domínio tipadas (`DomainException`, `ResourceNotFoundException`, `BusinessRuleException`, `ConflictException`).'
    );
  } else {
    backendLines.push(
      '- **Tratamento de Erros — Padrão Spring:** Utilize `ResponseStatusException` e anotações de validação padrão do Spring Web sem exposição de stacktraces em produção (`server.error.include-stacktrace: never`).'
    );
  }

  // Swagger / OpenAPI 3
  if (config.useSwagger) {
    backendLines.push(
      `- **Documentação OpenAPI 3 / Swagger UI:** Adicione \`springdoc-openapi-starter-webmvc-ui\`, crie uma classe \`OpenApiConfig\` com metadados \`@OpenAPIDefinition\` (título, versão, descrição)${
        config.authType !== 'Nenhuma'
          ? ' e esquema de segurança `BearerAuth` (JWT) habilitado globalmente no botão Authorize'
          : ''
      }, e anote todos os Controllers/Endpoints com \`@Tag\`, \`@Operation\` e \`@ApiResponses\` expondo \`/swagger-ui.html\` e \`/v3/api-docs\`.`
    );
  }

  // Cache (Redis / Caffeine)
  if (config.cacheStrategy === 'Redis (Distribuído)') {
    backendLines.push(
      '- **Sistema de Cache Distribuído (Redis):** Adicione `spring-boot-starter-data-redis` + `spring-boot-starter-cache`, habilite `@EnableCaching`, configure `RedisCacheManager` com serialização JSON (`GenericJackson2JsonRedisSerializer` + suporte a `JavaTimeModule`), TTLs explícitos por região de cache, prefixo por ambiente e invalidação rigorosa via `@Cacheable`, `@CachePut` e `@CacheEvict` (evitando cache stale após mutações).'
    );
  } else if (config.cacheStrategy === 'Caffeine (In-Memory)') {
    backendLines.push(
      '- **Sistema de Cache Local (Caffeine):** Adicione `spring-boot-starter-cache` + `com.github.ben-manes.caffeine:caffeine`, habilite `@EnableCaching`, configure `CaffeineCacheManager` com limites `maximumSize` e `expireAfterWrite` explícitos para leituras frequentes e `@CacheEvict` nas operações de escrita.'
    );
  }

  // ACID & Isolation Level
  const isolationGuidance: Record<SpringCakeConfig['isolationLevel'], string> = {
    'Padrão do Banco':
      'utilize o nível de isolamento padrão do banco (`Isolation.DEFAULT`) mantendo transações curtas e objetivas.',
    READ_COMMITTED:
      'configure explicitamente `Isolation.READ_COMMITTED` nas operações críticas, prevenindo Dirty Reads com alto throughput concorrente.',
    REPEATABLE_READ:
      'configure explicitamente `Isolation.REPEATABLE_READ` nas transações financeiras/estoque críticas para prevenir Dirty Reads e Non-Repeatable Reads, tratando potenciais conflitos de serialização.',
    SERIALIZABLE:
      'configure explicitamente `Isolation.SERIALIZABLE` nas operações de altíssima criticidade (impedindo Phantom Reads e Write Skew) combinado com estratégia de retry exponencial para falhas transitórias de serialização.',
  };

  if (config.acidStrictMode || config.isolationLevel !== 'Padrão do Banco') {
    backendLines.push(
      `- **Transações, Conformidade ACID & Isolamento (\`${config.isolationLevel}\`):** ${isolationGuidance[config.isolationLevel]}${
        config.acidStrictMode
          ? ' Aplique garantias ACID estritas: `@Transactional(readOnly = true)` em todos os métodos de consulta (otimizando flush/dirty-checking), `@Transactional(rollbackFor = Exception.class)` em escritas compostas, lock otimista (`@Version`) em entidades sujeitas a concorrência, chaves de idempotência em operações críticas e nenhuma chamada HTTP externa dentro de transações abertas.'
          : ''
      }`
    );
  }

  // Testing Strategies
  if (config.testingStrategies.length > 0) {
    const testDetails: string[] = [];
    if (config.testingStrategies.includes('Unitários (JUnit 5 + Mockito)')) {
      testDetails.push(
        `Unitários com JUnit 5 + Mockito + AssertJ (padrão AAA / Given-When-Then) cobrindo regras de negócio críticas e cenários de borda`
      );
    }
    if (config.testingStrategies.includes('Integração (Testcontainers)')) {
      testDetails.push(
        `Integração real com **Testcontainers** (` +
          (isMongo ? 'MongoDBContainer' : `${config.database}Container`) +
          (config.cacheStrategy === 'Redis (Distribuído)' ? ' + RedisContainer' : '') +
          `) usando \`@ServiceConnection\` do Spring Boot ${config.springBootVersion} para validar migrations, transações ACID e persistência de ponta a ponta`
      );
    }
    if (
      config.testingStrategies.includes('Slice Tests (@WebMvcTest / @DataJpaTest)')
    ) {
      testDetails.push(
        `Slice Tests (\`@WebMvcTest\` validando serialização JSON, Bean Validation e códigos HTTP + \`@DataJpaTest\` validando queries customizadas)${
          config.springBootVersion === '3.4' ? ' usando `@MockitoBean`' : ''
        }`
      );
    }
    if (config.testingStrategies.includes('Arquitetura (ArchUnit)')) {
      testDetails.push(
        `Testes de Arquitetura com **ArchUnit** garantindo automaticamente as regras de dependência da arquitetura ${config.architecture} no build`
      );
    }
    backendLines.push(`- **Estratégia de Testes Automatizados:** ${testDetails.join('; ')}.`);
  }

  // Observability (Actuator, Micrometer, Prometheus, Grafana, OpenTelemetry)
  if (config.observability === 'Actuator + Micrometer') {
    backendLines.push(
      '- **Observabilidade (Actuator + Micrometer):** Adicione `spring-boot-starter-actuator`, exponha `/actuator/health` (com liveness/readiness probes), `/actuator/info` e `/actuator/metrics`, com logs estruturados contendo `traceId`.'
    );
  } else if (config.observability === 'Prometheus + Grafana') {
    backendLines.push(
      '- **Observabilidade (Prometheus + Grafana):** Adicione `spring-boot-starter-actuator` e `micrometer-registry-prometheus`, exponha `/actuator/prometheus` e `/actuator/health` (liveness/readiness), registre métricas de negócio customizadas via `MeterRegistry` (`Counter`/`Timer`), e entregue `infra/prometheus/prometheus.yml` fazendo scrape da aplicação + provisionamento de datasource e dashboard JSON inicial para **Grafana** (latência p95/p99, taxa de erros HTTP 4xx/5xx, JVM heap/threads e pool HikariCP).'
    );
  } else if (config.observability === 'Prometheus + Grafana + OpenTelemetry') {
    backendLines.push(
      '- **Observabilidade Completa (Prometheus + Grafana + OpenTelemetry):** Configure `spring-boot-starter-actuator`, `micrometer-registry-prometheus`, `micrometer-tracing-bridge-otel` e exportação OTLP (traces distribuídos + logs correlacionados com `traceId`/`spanId` + métricas Prometheus). Entregue `prometheus.yml` e provisioning do **Grafana** (Prometheus + Tempo/Jaeger) prontos para subir localmente.'
    );
  }

  // CI/CD & Docker Compose
  if (config.cicdPipeline !== 'Nenhum') {
    const pipelineFile =
      config.cicdPipeline === 'GitHub Actions'
        ? '`.github/workflows/ci.yml`'
        : '`.gitlab-ci.yml`';
    backendLines.push(
      `- **Pipeline CI/CD (${config.cicdPipeline}):** Entregue o arquivo ${pipelineFile} completo contendo stages de: cache de dependências (${config.buildTool}), build & verificação estática, execução dos testes automatizados configurados, build de imagem Docker multi-stage otimizada (JRE ${config.javaVersion} slim/distroless com usuário non-root) e publicação condicionada à branch \`main\`.`
    );
  }

  if (config.includeDockerCompose) {
    const services: string[] = ['app (Spring Boot)'];
    if (config.database !== 'H2') services.push(config.database);
    if (config.cacheStrategy === 'Redis (Distribuído)') services.push('Redis');
    if (
      config.observability === 'Prometheus + Grafana' ||
      config.observability === 'Prometheus + Grafana + OpenTelemetry'
    ) {
      services.push('Prometheus', 'Grafana');
    }
    if (config.observability === 'Prometheus + Grafana + OpenTelemetry') {
      services.push('Grafana Tempo / OTel Collector');
    }
    backendLines.push(
      `- **Containerização (Dockerfile + Docker Compose):** Entregue \`Dockerfile\` multi-stage otimizado e \`docker-compose.yml\` completo com healthchecks, volumes persistentes e rede isolada orquestrando: **${services.join(', ')}**.`
    );
  }

  if (config.authType === 'JWT Stateless') {
    backendLines.push(
      '- **Segurança & Autenticação (JWT Stateless):** Configure Spring Security 6 via `@Bean SecurityFilterChain` com `SessionCreationPolicy.STATELESS`, CSRF desabilitado para API REST, `BCryptPasswordEncoder`, filtro `OncePerRequestFilter` para validação de Bearer JWT, endpoints `/api/v1/auth/register` e `/api/v1/auth/login`, controle de roles (`@PreAuthorize`) e CORS explícito.'
    );
  } else if (config.authType === 'OAuth2 / Keycloak') {
    backendLines.push(
      '- **Segurança & Autenticação (OAuth2 / Keycloak Resource Server):** Configure `spring-boot-starter-oauth2-resource-server` com `oauth2ResourceServer(oauth2 -> oauth2.jwt(...))`, `issuer-uri` parametrizado via variável de ambiente, `JwtAuthenticationConverter` extraindo `realm_access.roles` para `ROLE_*` e políticas RBAC nos endpoints.'
    );
  } else {
    backendLines.push(
      '- **Segurança & Autenticação (Nenhuma):** Mantenha endpoints abertos para prototipação ágil, porém configure CORS adequadamente e valide rigidamente todos os inputs de entrada.'
    );
  }

  // 4. Domain & Entities Section
  const validEntities = config.entities.filter(
    (e) => e.name.trim() || e.fields.trim() || e.relationships.trim()
  );

  const domainLines: string[] = [];
  if (validEntities.length > 0) {
    domainLines.push('### Entidades do Domínio');
    validEntities.forEach((entity, idx) => {
      const name = entity.name.trim() || `Entidade${idx + 1}`;
      const fields =
        entity.fields.trim() || 'id: UUID, nome: String, criadoEm: OffsetDateTime';
      const rels = entity.relationships.trim() || 'Sem relacionamentos diretos';
      domainLines.push(`- **${name}**`);
      domainLines.push(`  - *Campos:* \`${fields}\``);
      domainLines.push(`  - *Relacionamentos:* ${rels}`);
    });
  } else {
    domainLines.push(
      '### Entidades do Domínio',
      `- Derive de 3 a 5 entidades centrais coesas a partir do contexto de **${effectiveProjectName}**, com chaves primárias UUID, auditoria (\`createdAt\`, \`updatedAt\`) e relacionamentos devidamente normalizados.`
    );
  }

  domainLines.push('');
  domainLines.push('### Regras de Negócio Críticas');
  if (config.businessRules.trim()) {
    domainLines.push(config.businessRules.trim());
  } else {
    domainLines.push(
      '- Garanta consistência transacional nas operações de escrita, validação rigorosa de invariantes de domínio, paginação (`Pageable`) em todas as listagens e prevenção de duplicidade em chaves naturais.'
    );
  }

  // 5. Frontend & Design System Section
  const frontendLines: string[] = [];
  if (isApiOnly) {
    frontendLines.push(
      '- **Escopo de Interface:** Modo **Apenas API** selecionado. Não gerar projeto frontend. Em contrapartida, entregue especificação **OpenAPI 3 / Springdoc Swagger** completa com exemplos de payloads e coleção de requisições HTTP (`requests.http`) testando todos os fluxos.'
    );
  } else {
    frontendLines.push(
      `- **Framework Frontend:** ${config.frontendFramework} com TypeScript em modo \`strict: true\`.`,
      `- **Sistema de Estilização:** ${
        config.styling === 'Tailwind CSS + shadcn/ui'
          ? 'Tailwind CSS + componentes acessíveis no padrão shadcn/ui (Radix primitives, utilitário `cn()`, variáveis CSS semânticas).'
          : 'CSS Modules (`*.module.css`) com Design Tokens declarados em `:root` via CSS Custom Properties.'
      }`,
      `- **Identidade Visual & Tokens de Cor:**`,
      `  - Polaridade do Tema: **${isDarkTheme ? 'Dark Mode' : 'Light Mode'}** (garanta contraste mínimo WCAG AA em textos e estados interativos).`,
      `  - Fundo Principal (\`--bg-canvas\`): \`${config.backgroundColor}\``,
      `  - Superfície / Cards (\`--bg-surface\`): \`${config.cardColor}\``,
      `  - Cor Primária / Ação (\`--color-primary\`): \`${config.primaryColor}\``,
      `- **Tipografia:** Família principal \`${config.fontFamily}\` (com escala hierárquica clara para headings, body, labels e dados tabulares com \`tabular-nums\`).`,
      `- **Geometria de Bordas:** \`${getBorderRadiusPx(config.borderStyle)}\` aplicada consistentemente em cards, inputs, botões e modais.`,
      `- **Arquitetura de Layout:** **${config.layoutStyle}** totalmente responsivo (drawer mobile em telas menores, estados de loading com Skeleton, feedback via Toast e estados vazios cuidadosos).`
    );
  }

  // 6. Visual Assets & Image Prompts Section
  const assetsLines: string[] = [
    `- **Direção de Arte das Imagens:** ${config.imageStyle} (*${getImageStyleEnglish(config.imageStyle)}*).`,
    '- **Biblioteca de Ícones (Obrigatória):** Utilize exclusivamente `lucide-react` para todos os ícones de interface, com `strokeWidth={1.75}` consistente e alinhamento óptico.',
    `- **SVGs Inline na Paleta do Projeto:** Para logos, marcas e ilustrações de Empty State, gere **código SVG inline limpo, otimizado e autocontido**, utilizando estritamente as cores da paleta (\`${config.primaryColor}\`, \`${config.cardColor}\`, \`${config.backgroundColor}\`) sem depender de arquivos externos quebrados.`,
    '- **Fotografias de Exemplo:** Sempre que precisar de fotos realistas em cards, banners ou avatares no código, utilize **URLs reais e funcionais do Unsplash** (`https://images.unsplash.com/photo-...` com parâmetros `?auto=format&fit=crop&w=...&q=80`), nunca URLs fictícias ou `placeholder.com`.',
  ];

  if (config.requiredAssets.length > 0) {
    assetsLines.push('- **Assets Selecionados para Entrega:**');
    config.requiredAssets.forEach((asset) => {
      assetsLines.push(`  - **${asset}** — ${describeAssetForEnglishPrompt(asset)}`);
    });
    assetsLines.push(
      `- **Seção Final Dedicada de Prompts de Imagem (Obrigatório):** Ao final da sua resposta, inclua uma seção exclusiva intitulada \`## Ready-to-Use Image Generation Prompts (Imagen / Midjourney)\` contendo, para CADA um dos ${config.requiredAssets.length} assets listados acima, um prompt completo **em inglês**, pronto para copiar e colar no **Google Imagen 3** e **Midjourney v6** (especificando composição, estilo *${getImageStyleEnglish(config.imageStyle)}*, paleta harmônica com \`${config.primaryColor}\` e \`${config.backgroundColor}\`, iluminação, proporção \`--ar\` e diretrizes negativas como *no text, no watermark, clean composition*).`
    );
  } else {
    assetsLines.push(
      '- **Assets Visuais:** Nenhum asset ilustrativo extra selecionado; foque em iconografia `lucide-react` e micro-interações tipográficas limpas.'
    );
  }

  // 7. Screens & Flows Section
  const screensLines: string[] = [];
  if (isApiOnly) {
    screensLines.push(
      '- Como o modo é **Apenas API**, mapeie os fluxos abaixo diretamente como **Casos de Uso e Endpoints REST** com contratos de entrada/saída bem definidos:'
    );
  }
  if (config.standardPages.length > 0) {
    screensLines.push('### Páginas / Módulos Principais');
    config.standardPages.forEach((page) => {
      screensLines.push(`- ${page}`);
    });
  }
  if (config.customFlows.trim()) {
    screensLines.push('', '### Fluxos Específicos de Tela & Experiência');
    screensLines.push(config.customFlows.trim());
  }
  if (config.standardPages.length === 0 && !config.customFlows.trim()) {
    screensLines.push(
      '- Estruture as telas essenciais de navegação, listagem paginada com filtros, formulário de criação/edição com validação inline e visualização de detalhes.'
    );
  }

  // 8. Delivery Contract Section
  const deliveryLines: string[] = [];
  if (ollamaMode === 'Camada 1: Apenas Backend') {
    deliveryLines.push(
      'Entregue EXCLUSIVAMENTE o **Backend Spring Boot completo**:',
      '1. Árvore de diretórios seguindo rigorosamente a arquitetura escolhida.',
      `2. Arquivo de build (\`${config.buildTool === 'Maven' ? 'pom.xml' : 'build.gradle.kts'}\`) e \`application.yml\`.`,
      '3. Migrations SQL/Changelog (se habilitado), Entidades, Repositories, DTOs, Services/UseCases, Controllers REST e Tratamento Global de Exceções.',
      '4. Exemplos de requisições `curl` para validar os endpoints principais.'
    );
  } else if (ollamaMode === 'Camada 2: Design & Frontend') {
    deliveryLines.push(
      'Entregue EXCLUSIVAMENTE a **Camada de Design System & Frontend**:',
      '1. Configuração de Design Tokens (Tailwind config / CSS variables) refletindo exatamente as cores, fonte e bordas escolhidas.',
      '2. Layout Shell completo (`' + config.layoutStyle + '`) com navegação funcional.',
      '3. Componentes reutilizáveis, cliente HTTP tipado para consumir a API Spring Boot e implementação das telas selecionadas com SVGs inline e ícones `lucide-react`.'
    );
  } else if (ollamaMode === 'Camada 3: Assets & Prompts de Imagem') {
    deliveryLines.push(
      'Entregue EXCLUSIVAMENTE a **Camada de Assets Visuais & Prompts de Imagem**:',
      '1. Código SVG inline pronto para produção (Logo minimalista e ilustrações de Empty State) na paleta exata do projeto.',
      '2. Mapa de URLs reais do Unsplash curadas para os cards/banners/avatares do domínio.',
      '3. Seção completa em inglês com prompts otimizados para **Google Imagen 3** e **Midjourney v6** cobrindo todos os assets selecionados.'
    );
  } else {
    switch (effectiveScope) {
      case 'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)':
        deliveryLines.push(
          'Entregue o **Blueprint Full-Stack Completo** organizado em seções claras:',
          '1. **Visão Arquitetural & Árvore de Pastas** (Backend + Frontend).',
          '2. **Backend Spring Boot Completo:** build file, `application.yml`, migrations, entidades, DTOs, serviços/use cases, controllers, segurança e tratamento global de erros.',
          isApiOnly
            ? '3. **Contrato OpenAPI 3 & Coleção de Testes HTTP** cobrindo todos os fluxos.'
            : '3. **Design System & Frontend Completo:** tokens de tema, layout shell, componentes principais, páginas/fluxos solicitados, integração tipada com a API e SVGs inline.',
          '4. **Ready-to-Use Image Generation Prompts (Imagen / Midjourney):** seção dedicada em inglês para todos os assets marcados.'
        );
        break;
      case 'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)':
        deliveryLines.push(
          'Entregue **apenas o Backend Spring Boot** em profundidade de produção:',
          '1. Estrutura completa de pacotes na arquitetura selecionada.',
          `2. Dependências (${config.buildTool}) e \`application.yml\`.`,
          '3. Scripts de Migration completos (quando ativado).',
          '4. Entidades, Repositories, DTOs, Services/UseCases, Controllers, Segurança e Exception Handler.',
          '5. Teste unitário/slice exemplar validando a regra de negócio mais crítica.'
        );
        break;
      case 'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)':
        deliveryLines.push(
          'Entregue **apenas o Frontend & Design System** em alta fidelidade:',
          '1. Tokens de design (Tailwind / CSS variables) com a paleta, tipografia e raios de borda especificados.',
          '2. Layout shell responsivo (`' + config.layoutStyle + '`).',
          '3. Componentes base reutilizáveis, tipos TypeScript alinhados às entidades do domínio e implementação das páginas solicitadas.',
          '4. SVGs inline limpos + seção final em inglês com prompts de imagem (Imagen / Midjourney) para os assets marcados.'
        );
        break;
      case 'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)':
        deliveryLines.push(
          'MODO GERAÇÃO EM CADEIA: NÃO despeje todo o código de uma vez. Em vez disso, entregue **3 prompts sequenciais numerados e autocontidos** (prontos para serem executados um após o outro mantendo total consistência de nomes, tipos e contratos):',
          '- **Prompt 1/3 — Fundação & Backend Spring Boot:** estrutura arquitetural, migrations, entidades, segurança, serviços, controllers e contratos JSON exatos.',
          '- **Prompt 2/3 — Design System & Frontend Integrado:** tokens visuais, layout, componentes e telas conectadas aos contratos JSON definidos no Prompt 1.',
          '- **Prompt 3/3 — Acabamento Visual, SVGs Inline, Testes & Prompts de Imagem (Imagen/Midjourney):** polimento de UX, empty states em SVG, testes automatizados e prompts em inglês para geração dos assets.'
        );
        break;
    }
  }

  return {
    role: roleLines.join('\n'),
    projectContext: projectContextLines.join('\n'),
    backendSection: backendLines.join('\n'),
    domainSection: domainLines.join('\n'),
    frontendSection: frontendLines.join('\n'),
    assetsSection: assetsLines.join('\n'),
    screensSection: screensLines.join('\n'),
    deliverySection: deliveryLines.join('\n'),
  };
}

export function buildPrompt(
  config: SpringCakeConfig,
  format: PromptFormat,
  ollamaMode?: OllamaExecutionMode
): string {
  const s = buildSections(config, undefined, ollamaMode);
  const includeBackend =
    !ollamaMode ||
    ollamaMode === 'Blueprint Completo' ||
    ollamaMode === 'Camada 1: Apenas Backend';
  const includeFrontend =
    !ollamaMode ||
    ollamaMode === 'Blueprint Completo' ||
    ollamaMode === 'Camada 2: Design & Frontend';
  const includeAssets =
    !ollamaMode ||
    ollamaMode === 'Blueprint Completo' ||
    ollamaMode === 'Camada 2: Design & Frontend' ||
    ollamaMode === 'Camada 3: Assets & Prompts de Imagem';

  if (format === 'xml') {
    const blocks: string[] = [
      `<springcake_blueprint version="1.0">`,
      `<role>\n${s.role}\n</role>`,
      `<project_context>\n${s.projectContext}\n</project_context>`,
    ];

    if (includeBackend) {
      blocks.push(`<backend_architecture>\n${s.backendSection}\n</backend_architecture>`);
    }

    blocks.push(`<domain_model>\n${s.domainSection}\n</domain_model>`);

    if (includeFrontend) {
      blocks.push(
        `<frontend_and_design_system>\n${s.frontendSection}\n</frontend_and_design_system>`
      );
      blocks.push(`<screens_and_flows>\n${s.screensSection}\n</screens_and_flows>`);
    }

    if (includeAssets) {
      blocks.push(
        `<visual_assets_and_image_prompts>\n${s.assetsSection}\n</visual_assets_and_image_prompts>`
      );
    }

    blocks.push(`<delivery_contract>\n${s.deliverySection}\n</delivery_contract>`);
    blocks.push(`</springcake_blueprint>`);

    return blocks.join('\n\n');
  }

  // Markdown format
  const sections: string[] = [
    `# Blueprint Arquitetural — ${config.projectName.trim() || 'Projeto Full-Stack'}`,
    `> Gerado com **SpringCake v1.0** — Prompt estruturado pronto para execução.`,
    `## 1. Papel & Diretrizes Gerais\n${s.role}`,
    `## 2. Contexto do Projeto\n${s.projectContext}`,
  ];

  let step = 3;
  if (includeBackend) {
    sections.push(`## ${step++}. Arquitetura & Stack Backend (Spring Boot)\n${s.backendSection}`);
  }

  sections.push(`## ${step++}. Modelo de Domínio & Regras de Negócio\n${s.domainSection}`);

  if (includeFrontend) {
    sections.push(`## ${step++}. Frontend & Design System\n${s.frontendSection}`);
    sections.push(`## ${step++}. Telas & Fluxos de Usuário\n${s.screensSection}`);
  }

  if (includeAssets) {
    sections.push(`## ${step++}. Decoração, Assets Visuais & Prompts de Imagem\n${s.assetsSection}`);
  }

  sections.push(`## ${step++}. Escopo de Entrega Esperado\n${s.deliverySection}`);

  return sections.join('\n\n');
}
