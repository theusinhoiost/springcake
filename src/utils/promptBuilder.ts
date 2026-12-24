import type { AppLanguage } from '../store/useSpringCakeStore';
import { translateOption } from '../i18n/translations';
import { derivePromptFacts, type PromptFacts } from './promptFacts';
import type {
  AssetOption,
  BackendArchitecture,
  BorderStyle,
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

function getArchitectureRules(
  arch: BackendArchitecture,
  basePkg: string,
  language: AppLanguage = 'pt'
): string[] {
  if (language === 'en') {
    switch (arch) {
      case 'Camadas Tradicionais':
        return [
          `Traditional Layered organization under \`${basePkg}\`: \`controller/\`, \`service/\`, \`repository/\`, \`domain/entity/\`, \`dto/request/\`, \`dto/response/\`, \`mapper/\`, \`exception/\`, \`config/\`.`,
          'Controllers must stay thin: input validation only, delegation to Services, and returning `ResponseEntity` with semantic HTTP status codes.',
          'Business rules and transactions (`@Transactional`) belong exclusively to the `service` layer.',
        ];
      case 'Hexagonal':
        return [
          `Hexagonal Architecture (Ports & Adapters) under \`${basePkg}\`: \`domain/model/\`, \`domain/exception/\`, \`application/port/in/\`, \`application/port/out/\`, \`application/service/\`, \`adapter/in/web/\`, \`adapter/out/persistence/\`, \`infrastructure/config/\`.`,
          'The domain core (`domain/`) must be 100% framework-agnostic (no `@Entity` or `@Service` annotations leaking into pure domain models).',
          'All external communication happens through port interfaces (`in` for use cases, `out` for persistence/integrations) implemented by adapters.',
        ];
      case 'Clean Architecture':
        return [
          `Clean Architecture organization under \`${basePkg}\`: \`domain/entity/\`, \`domain/valueobject/\`, \`usecase/\`, \`gateway/\`, \`interfaceadapter/controller/\`, \`interfaceadapter/mapper/\`, \`infrastructure/persistence/\`, \`infrastructure/security/\`, \`infrastructure/config/\`.`,
          'Strict dependency rule: dependencies always point inward (Infrastructure -> Interface Adapters -> Use Cases -> Domain).',
          'Use Cases encapsulate a cohesive business action with explicit Input/Output contracts.',
        ];
    }
  }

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
  facts: PromptFacts,
  ollamaMode?: OllamaExecutionMode,
  language: AppLanguage = 'pt'
): PromptSections {
  if (language === 'en') {
    return buildSectionsEn(config, facts, ollamaMode);
  }
  const effectiveProjectName =
    config.projectName.trim() || 'Projeto Full-Stack Spring Boot';
  const effectiveDescription =
    config.projectDescription.trim() ||
    'Aplicação web Full-Stack moderna com backend RESTful resiliente em Spring Boot e interface responsiva orientada a produtividade.';
  const basePackage = slugifyPackage(effectiveProjectName);
  const { isApiOnly, isMongo, java: effectiveJava, boot: effectiveBoot } = facts;
  const isDarkTheme = isDarkHex(config.backgroundColor);
  const hasImagePrompts = facts.includeAssets && config.requiredAssets.length > 0;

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
    `- **Perfil da Stack:** Backend Spring Boot ${effectiveBoot} (Java ${effectiveJava}) + ${
      isApiOnly
        ? 'API REST Headless (Sem Frontend acoplado)'
        : `${config.frontendFramework} (${config.styling})`
    }`,
  ];

  // 3. Backend Section
  const effectiveBuildVersion = config.buildToolVersion.trim();
  const isLegacyBoot2 = facts.bootMajor === 2;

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

  if (facts.bootMajor === 4) {
    backendLines.push(
      `- **Convenções Spring Boot ${effectiveBoot} (linha 4.x):** Baseline Java 17+, Spring Framework 7 e Jakarta EE 11. Use os starters modulares (\`spring-boot-starter-webmvc\` em vez de \`spring-boot-starter-web\`, e \`spring-boot-starter-flyway\`/\`spring-boot-starter-liquibase\` para migrations), Jackson 3 (pacotes \`tools.jackson.*\`), \`RestClient\` em vez de \`RestTemplate\` e \`@MockitoBean\` nos testes (\`@MockBean\` foi removido).`
    );
  } else if (facts.bootMajor === 3 && facts.bootAtLeast(3, 4)) {
    backendLines.push(
      `- **Convenções Spring Boot ${effectiveBoot}:** Prefira \`RestClient\` para integrações HTTP síncronas, aproveite suporte nativo a Structured Logging e utilize \`@MockitoBean\` nos testes de slice em vez do obsoleto \`@MockBean\`.`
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

  if (facts.javaMajor >= 21) {
    backendLines.push(
      `- **Recursos Java ${effectiveJava}:** ${facts.bootAtLeast(3, 2) ? 'Habilite Virtual Threads (`spring.threads.virtual.enabled=true` em `application.yml`), utilize' : 'Utilize'} Pattern Matching para \`switch\`, Text Blocks e Sequenced Collections quando elevarem a clareza, garantindo compilação com \`java.version=${effectiveJava}\`.`
    );
  } else if (facts.javaMajor === 17) {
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
      isLegacyBoot2
        ? '- **Tratamento Global de Erros — RFC 7807:** O Spring Boot 2.x não possui `ProblemDetail` nativo. Crie um DTO equivalente (`type`, `title`, `status`, `detail`, `instance`, `traceId`, `fieldErrors`) servido como `application/problem+json` por um `@RestControllerAdvice` centralizado, cobrindo validação (400), não encontrado (404), conflitos (409) e regras de negócio (422).'
        : '- **Tratamento Global de Erros — RFC 7807 (`ProblemDetail`):** Ative `spring.mvc.problemdetails.enabled=true` e crie um `@RestControllerAdvice` centralizado estendendo `ResponseEntityExceptionHandler`, retornando `org.springframework.http.ProblemDetail` padronizado com `type`, `title`, `status`, `detail`, `instance`, `timestamp`, `traceId` e propriedade `fieldErrors` cobrindo `MethodArgumentNotValidException` (400), `EntityNotFoundException` (404), conflitos de concorrência/duplicidade (`ObjectOptimisticLockingFailureException` / 409) e violações de regra de negócio (422).'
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
      facts.bootMajor >= 4
        ? '- **Sistema de Cache Distribuído (Redis):** Adicione `spring-boot-starter-data-redis` + `spring-boot-starter-cache`, habilite `@EnableCaching`, configure `RedisCacheManager` com serialização JSON (`GenericJacksonJsonRedisSerializer`, Jackson 3), TTLs explícitos por região de cache, prefixo por ambiente e invalidação rigorosa via `@Cacheable`, `@CachePut` e `@CacheEvict` (evitando cache stale após mutações).'
        : '- **Sistema de Cache Distribuído (Redis):** Adicione `spring-boot-starter-data-redis` + `spring-boot-starter-cache`, habilite `@EnableCaching`, configure `RedisCacheManager` com serialização JSON (`GenericJackson2JsonRedisSerializer` + suporte a `JavaTimeModule`), TTLs explícitos por região de cache, prefixo por ambiente e invalidação rigorosa via `@Cacheable`, `@CachePut` e `@CacheEvict` (evitando cache stale após mutações).'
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

  if (isMongo) {
    backendLines.push(
      '- **Transações no MongoDB:** Níveis de isolamento SQL não se aplicam. Prefira atomicidade por documento (modelagem com subdocumentos); quando houver escrita em múltiplos documentos, registre um `MongoTransactionManager`, use `@Transactional` com replica set e configure `ReadConcern.SNAPSHOT` + `WriteConcern.MAJORITY`.' +
        (config.acidStrictMode
          ? ' Aplique lock otimista (`@Version` do Spring Data) em documentos concorrentes, chaves de idempotência em operações críticas e nenhuma chamada HTTP externa dentro de transações.'
          : '')
    );
  } else if (config.acidStrictMode || config.isolationLevel !== 'Padrão do Banco') {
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
      const containers = [
        ...(config.database === 'H2'
          ? []
          : [isMongo ? 'MongoDBContainer' : `${config.database}Container`]),
        ...(config.cacheStrategy === 'Redis (Distribuído)' ? ['RedisContainer'] : []),
      ];
      const wiring = facts.bootAtLeast(3, 1)
        ? '`@ServiceConnection`'
        : '`@DynamicPropertySource`';
      testDetails.push(
        containers.length > 0
          ? `Integração real com **Testcontainers** (${containers.join(' + ')}) usando ${wiring} para validar migrations, transações e persistência de ponta a ponta`
          : 'Integração com `@SpringBootTest` sobre o próprio H2 em memória (não há container a subir), validando migrations, transações e persistência de ponta a ponta'
      );
    }
    if (
      config.testingStrategies.includes('Slice Tests (@WebMvcTest / @DataJpaTest)')
    ) {
      testDetails.push(
        `Slice Tests (\`@WebMvcTest\` validando serialização JSON, Bean Validation e códigos HTTP + \`${isMongo ? '@DataMongoTest' : '@DataJpaTest'}\` validando queries customizadas)${
          facts.bootAtLeast(3, 4) ? ' usando `@MockitoBean`' : ''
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
      `- **Pipeline CI/CD (${config.cicdPipeline}):** Entregue o arquivo ${pipelineFile} completo contendo stages de: cache de dependências (${config.buildTool}), build & verificação estática, execução dos testes automatizados configurados, build de imagem Docker multi-stage otimizada (JRE ${effectiveJava} slim/distroless com usuário non-root) e publicação condicionada à branch \`main\`.`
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
          ? facts.isAngular
            ? 'Tailwind CSS + componentes acessíveis no padrão shadcn para Angular (spartan/ui ou Angular CDK, variáveis CSS semânticas).'
            : 'Tailwind CSS + componentes acessíveis no padrão shadcn/ui (Radix primitives, utilitário `cn()`, variáveis CSS semânticas).'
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
  if (facts.flowsAsEndpoints) {
    screensLines.push(
      '- Como **nenhuma interface** será entregue neste escopo, mapeie os fluxos abaixo diretamente como **Casos de Uso e Endpoints REST** com contratos de entrada/saída bem definidos:'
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
    switch (config.deliveryScope) {
      case 'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)':
        deliveryLines.push(
          'Entregue o **Blueprint Full-Stack Completo** organizado em seções claras:',
          '1. **Visão Arquitetural & Árvore de Pastas** (Backend + Frontend).',
          '2. **Backend Spring Boot Completo:** build file, `application.yml`, migrations, entidades, DTOs, serviços/use cases, controllers, segurança e tratamento global de erros.',
          isApiOnly
            ? '3. **Contrato OpenAPI 3 & Coleção de Testes HTTP** cobrindo todos os fluxos.'
            : '3. **Design System & Frontend Completo:** tokens de tema, layout shell, componentes principais, páginas/fluxos solicitados, integração tipada com a API e SVGs inline.',
          ...(hasImagePrompts
            ? [
                '4. **Ready-to-Use Image Generation Prompts (Imagen / Midjourney):** seção dedicada em inglês para todos os assets marcados.',
              ]
            : [])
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
          hasImagePrompts
            ? '4. SVGs inline limpos + seção final em inglês com prompts de imagem (Imagen / Midjourney) para os assets marcados.'
            : '4. SVGs inline limpos na paleta do projeto.'
        );
        break;
      case 'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)':
        deliveryLines.push(
          'MODO GERAÇÃO EM CADEIA: NÃO despeje todo o código de uma vez. Em vez disso, entregue **3 prompts sequenciais numerados e autocontidos** (prontos para serem executados um após o outro mantendo total consistência de nomes, tipos e contratos):',
          '- **Prompt 1/3 — Fundação & Backend Spring Boot:** estrutura arquitetural, migrations, entidades, segurança, serviços, controllers e contratos JSON exatos.',
          isApiOnly
            ? '- **Prompt 2/3 — Contrato OpenAPI & Integração:** especificação OpenAPI 3, exemplos de payload e coleção `requests.http` baseados nos contratos do Prompt 1.'
            : '- **Prompt 2/3 — Design System & Frontend Integrado:** tokens visuais, layout, componentes e telas conectadas aos contratos JSON definidos no Prompt 1.',
          isApiOnly
            ? '- **Prompt 3/3 — Testes, Observabilidade & Entrega:** testes automatizados, observabilidade, containerização e CI/CD conforme configurado.'
            : '- **Prompt 3/3 — Acabamento Visual, SVGs Inline, Testes & Prompts de Imagem (Imagen/Midjourney):** polimento de UX, empty states em SVG, testes automatizados e prompts em inglês para geração dos assets.'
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

function buildSectionsEn(
  config: SpringCakeConfig,
  facts: PromptFacts,
  ollamaMode?: OllamaExecutionMode
): PromptSections {
  const effectiveProjectName =
    config.projectName.trim() || 'Full-Stack Spring Boot Project';
  const effectiveDescription =
    config.projectDescription.trim() ||
    'Modern Full-Stack web application with a resilient RESTful Spring Boot backend and a responsive productivity-oriented UI.';
  const basePackage = slugifyPackage(effectiveProjectName);
  const { isApiOnly, isMongo, java: effectiveJava, boot: effectiveBoot } = facts;
  const isDarkTheme = isDarkHex(config.backgroundColor);
  const hasImagePrompts = facts.includeAssets && config.requiredAssets.length > 0;

  const roleLines: string[] = [
    'Act as a Principal Software Architect (Staff Full-Stack Engineer) and Design Systems Specialist with deep mastery of modern Java/Spring Boot, scalable frontend engineering, and high-craft UI/UX.',
    'Deliver production-ready, complete, strongly-typed, idiomatic code — no vague placeholders, no "// TODO: implement here" comments, and no critical omissions.',
  ];
  if (ollamaMode && ollamaMode !== 'Blueprint Completo') {
    roleLines.push(
      `FOCUSED EXECUTION MODE: Concentrate 100% of your response on **${translateOption(ollamaMode, 'en')}**, strictly following the architectural decisions and tokens defined below.`
    );
  }

  const projectContextLines = [
    `- **Project Name:** ${effectiveProjectName}`,
    `- **Base Java Package:** \`${basePackage}\``,
    `- **Overview:** ${effectiveDescription}`,
    `- **Stack Profile:** Spring Boot ${effectiveBoot} Backend (Java ${effectiveJava}) + ${
      isApiOnly
        ? 'Headless REST API (No coupled Frontend)'
        : `${config.frontendFramework} (${config.styling})`
    }`,
  ];

  const effectiveBuildVersion = config.buildToolVersion.trim();
  const isLegacyBoot2 = facts.bootMajor === 2;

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
        ? `- **Custom Maven Version (${effectiveBuildVersion}):** Pin the wrapper version in \`.mvn/wrapper/maven-wrapper.properties\` and validate plugin compatibility in \`pom.xml\`.`
        : `- **Custom Gradle Version (${effectiveBuildVersion}):** Pin the distribution in \`gradle/wrapper/gradle-wrapper.properties\` and ensure compatibility with Java ${effectiveJava} and Spring Boot ${effectiveBoot}.`
    );
  }

  if (isLegacyBoot2) {
    backendLines.push(
      `- **Namespace (Spring Boot ${effectiveBoot} — Legacy):** Since Spring Boot 2.x was selected, use \`javax.*\` (\`javax.persistence.*\`, \`javax.validation.*\`) compatible with Spring Boot ${effectiveBoot} and warn if any library requires Jakarta EE 10.`
    );
  } else {
    backendLines.push(
      `- **Mandatory Namespace (Spring Boot ${effectiveBoot}):** Strictly use \`jakarta.*\` (\`jakarta.persistence.*\`, \`jakarta.validation.*\`, \`jakarta.servlet.*\`). Never use legacy \`javax.*\` packages.`
    );
  }

  if (facts.bootMajor === 4) {
    backendLines.push(
      `- **Spring Boot ${effectiveBoot} Conventions (4.x line):** Java 17+, Spring Framework 7, and Jakarta EE 11 baseline. Use the modular starters (\`spring-boot-starter-webmvc\` instead of \`spring-boot-starter-web\`, and \`spring-boot-starter-flyway\`/\`spring-boot-starter-liquibase\` for migrations), Jackson 3 (\`tools.jackson.*\` packages), \`RestClient\` instead of \`RestTemplate\`, and \`@MockitoBean\` in tests (\`@MockBean\` was removed).`
    );
  } else if (facts.bootMajor === 3 && facts.bootAtLeast(3, 4)) {
    backendLines.push(
      `- **Spring Boot ${effectiveBoot} Conventions:** Prefer \`RestClient\` for synchronous HTTP calls, leverage native Structured Logging, and use \`@MockitoBean\` in slice tests instead of the deprecated \`@MockBean\`.`
    );
  } else if (effectiveBoot === '3.3') {
    backendLines.push(
      '- **Spring Boot 3.3 Conventions:** Use `RestClient` or `HttpInterface` for external calls, Spring Data JPA 3.3, and observability via Micrometer/Actuator.'
    );
  } else {
    backendLines.push(
      `- **Spring Boot ${effectiveBoot} Conventions (Custom Version):** Ensure exact dependency, starter, and plugin compatibility with the official Spring Boot \`${effectiveBoot}\` BOM and avoid removed or deprecated APIs.`
    );
  }

  if (facts.javaMajor >= 21) {
    backendLines.push(
      `- **Java ${effectiveJava} Features:** ${facts.bootAtLeast(3, 2) ? 'Enable Virtual Threads (`spring.threads.virtual.enabled=true` in `application.yml`), use' : 'Use'} Pattern Matching for \`switch\`, Text Blocks, and Sequenced Collections where they improve clarity, compiling with \`java.version=${effectiveJava}\`.`
    );
  } else if (facts.javaMajor === 17) {
    backendLines.push(
      '- **Java 17 Features:** Use Switch Expressions, Text Blocks, Sealed Classes where appropriate, and the modern `java.time.*` API.'
    );
  } else {
    backendLines.push(
      `- **Java ${effectiveJava} Features (Custom Version):** Configure \`java.version\` / toolchain to \`${effectiveJava}\` and use only language features supported by that version.`
    );
  }

  if (isMongo) {
    backendLines.push(
      '- **Persistence (MongoDB):** Use `spring-boot-starter-data-mongodb`, documents annotated with `@Document`, explicit indexes via `@Indexed`/`@CompoundIndex`, and `MongoRepository`.'
    );
  } else {
    backendLines.push(
      `- **Persistence (${config.database}):** Use \`spring-boot-starter-data-jpa\` with Hibernate, explicit column/constraint mapping (\`@Column\`, \`@Table(indexes = ...)\`), \`LAZY\` fetch type on \`@ManyToOne\`/\`@OneToMany\` relationships to avoid N+1, and \`open-in-view: false\`.`
    );
  }

  if (config.migrations === 'Flyway') {
    backendLines.push(
      isMongo
        ? '- **Migrations:** Since MongoDB is selected, provide versioned initialization/index scripts (or Mongock setup) instead of Flyway SQL, keeping deterministic schema control.'
        : '- **Migrations (Flyway):** Set `spring.jpa.hibernate.ddl-auto: validate` and deliver complete versioned SQL scripts in `src/main/resources/db/migration/V1__create_initial_schema.sql` compatible with ' +
            config.database +
            '.'
    );
  } else if (config.migrations === 'Liquibase') {
    backendLines.push(
      isMongo
        ? '- **Migrations:** Provide structured MongoDB changesets (Liquibase MongoDB / indexes) ensuring reproducibility across environments.'
        : '- **Migrations (Liquibase):** Set `spring.jpa.hibernate.ddl-auto: validate` and deliver `src/main/resources/db/changelog/db.changelog-master.yaml` with atomic changesets and explicit constraints.'
    );
  } else {
    backendLines.push(
      '- **Migrations (None):** Configure a `dev` profile with controlled automatic schema creation and document indexes/constraints directly on entities.'
    );
  }

  backendLines.push(
    ...getArchitectureRules(config.architecture, basePackage, 'en').map(
      (r) => `- ${r}`
    )
  );

  if (config.useJavaRecords) {
    backendLines.push(
      '- **Java Records for DTOs (Mandatory):** Model ALL Request and Response DTOs as immutable `public record`s. Apply Jakarta Bean Validation annotations (`@NotBlank`, `@NotNull`, `@Positive`, `@Email`, `@Size`) directly on request record components and enforce `@Valid` on all `@RequestBody` parameters.'
    );
  } else {
    backendLines.push(
      '- **Traditional Class DTOs:** Model Request/Response DTOs as dedicated classes separate from persistence entities, with Jakarta Bean Validation `@Valid` on incoming payloads.'
    );
  }

  if (config.useLombok) {
    backendLines.push(
      '- **Lombok (Best Practices):** Use `@RequiredArgsConstructor` for constructor dependency injection (never field `@Autowired`), `@Getter`, `@Builder`, and `@Slf4j`. On JPA `@Entity` classes, NEVER use `@Data` (avoid `equals/hashCode` bugs and lazy proxy `toString` cycles); prefer `@Getter`, `@Setter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`, and identifier-based `equals/hashCode`.'
    );
  } else {
    backendLines.push(
      '- **No Lombok:** Write explicit constructors for dependency injection, required getters/setters, and `LoggerFactory.getLogger(...)` via SLF4J without relying on Lombok annotation processing.'
    );
  }

  if (config.errorHandlingStrategy === 'ProblemDetail (RFC 7807)') {
    backendLines.push(
      isLegacyBoot2
        ? '- **Global Error Handling — RFC 7807:** Spring Boot 2.x has no native `ProblemDetail`. Create an equivalent DTO (`type`, `title`, `status`, `detail`, `instance`, `traceId`, `fieldErrors`) served as `application/problem+json` by a centralized `@RestControllerAdvice`, covering validation (400), not found (404), conflicts (409), and business rules (422).'
        : '- **Global Error Handling — RFC 7807 (`ProblemDetail`):** Enable `spring.mvc.problemdetails.enabled=true` and build a centralized `@RestControllerAdvice` extending `ResponseEntityExceptionHandler`, returning standardized `org.springframework.http.ProblemDetail` with `type`, `title`, `status`, `detail`, `instance`, `timestamp`, `traceId`, and `fieldErrors` covering `MethodArgumentNotValidException` (400), `EntityNotFoundException` (404), concurrency/duplication conflicts (`ObjectOptimisticLockingFailureException` / 409), and business rule violations (422).'
    );
  } else if (config.errorHandlingStrategy === 'Envelope JSON Customizado') {
    backendLines.push(
      '- **Global Error Handling — Custom JSON Envelope:** Build a centralized `@RestControllerAdvice` with a consistent `ApiErrorResponse` DTO (`timestamp`, `status`, `code`, `message`, `path`, `traceId`, `violations[]`) and typed domain exception hierarchy (`DomainException`, `ResourceNotFoundException`, `BusinessRuleException`, `ConflictException`).'
    );
  } else {
    backendLines.push(
      '- **Error Handling — Spring Default:** Use `ResponseStatusException` and standard Spring Web validation annotations without exposing stacktraces in production (`server.error.include-stacktrace: never`).'
    );
  }

  if (config.useSwagger) {
    backendLines.push(
      `- **OpenAPI 3 / Swagger UI Docs:** Add \`springdoc-openapi-starter-webmvc-ui\`, create an \`OpenApiConfig\` class with \`@OpenAPIDefinition\` metadata (title, version, description)${
        config.authType !== 'Nenhuma'
          ? ' and a global `BearerAuth` (JWT) security scheme enabled in the Authorize button'
          : ''
      }, and annotate all Controllers/Endpoints with \`@Tag\`, \`@Operation\`, and \`@ApiResponses\` exposing \`/swagger-ui.html\` and \`/v3/api-docs\`.`
    );
  }

  if (config.cacheStrategy === 'Redis (Distribuído)') {
    backendLines.push(
      facts.bootMajor >= 4
        ? '- **Distributed Cache (Redis):** Add `spring-boot-starter-data-redis` + `spring-boot-starter-cache`, enable `@EnableCaching`, configure `RedisCacheManager` with JSON serialization (`GenericJacksonJsonRedisSerializer`, Jackson 3), explicit per-region TTLs, environment key prefix, and strict invalidation via `@Cacheable`, `@CachePut`, and `@CacheEvict`.'
        : '- **Distributed Cache (Redis):** Add `spring-boot-starter-data-redis` + `spring-boot-starter-cache`, enable `@EnableCaching`, configure `RedisCacheManager` with JSON serialization (`GenericJackson2JsonRedisSerializer` + `JavaTimeModule`), explicit per-region TTLs, environment key prefix, and strict invalidation via `@Cacheable`, `@CachePut`, and `@CacheEvict`.'
    );
  } else if (config.cacheStrategy === 'Caffeine (In-Memory)') {
    backendLines.push(
      '- **In-Memory Cache (Caffeine):** Add `spring-boot-starter-cache` + `com.github.ben-manes.caffeine:caffeine`, enable `@EnableCaching`, configure `CaffeineCacheManager` with explicit `maximumSize` and `expireAfterWrite` limits for frequent reads and `@CacheEvict` on writes.'
    );
  }

  const isolationGuidanceEn: Record<SpringCakeConfig['isolationLevel'], string> = {
    'Padrão do Banco':
      'use the database default isolation level (`Isolation.DEFAULT`) keeping transactions short and focused.',
    READ_COMMITTED:
      'explicitly configure `Isolation.READ_COMMITTED` on critical operations, preventing Dirty Reads with high concurrent throughput.',
    REPEATABLE_READ:
      'explicitly configure `Isolation.REPEATABLE_READ` on critical financial/inventory transactions to prevent Dirty Reads and Non-Repeatable Reads, handling potential serialization conflicts.',
    SERIALIZABLE:
      'explicitly configure `Isolation.SERIALIZABLE` on highest-criticality operations (preventing Phantom Reads and Write Skew) combined with exponential retry for transient serialization failures.',
  };

  if (isMongo) {
    backendLines.push(
      '- **MongoDB Transactions:** SQL isolation levels do not apply. Prefer single-document atomicity (embedded documents); for multi-document writes, register a `MongoTransactionManager`, use `@Transactional` on a replica set, and configure `ReadConcern.SNAPSHOT` + `WriteConcern.MAJORITY`.' +
        (config.acidStrictMode
          ? ' Apply optimistic locking (Spring Data `@Version`) on concurrent documents, idempotency keys on critical operations, and no external HTTP calls inside transactions.'
          : '')
    );
  } else if (config.acidStrictMode || config.isolationLevel !== 'Padrão do Banco') {
    backendLines.push(
      `- **Transactions, ACID Compliance & Isolation (\`${translateOption(config.isolationLevel, 'en')}\`):** ${isolationGuidanceEn[config.isolationLevel]}${
        config.acidStrictMode
          ? ' Enforce strict ACID guarantees: `@Transactional(readOnly = true)` on all query methods, `@Transactional(rollbackFor = Exception.class)` on composite writes, optimistic locking (`@Version`) on concurrent entities, idempotency keys on critical operations, and zero external HTTP calls inside open transactions.'
          : ''
      }`
    );
  }

  if (config.testingStrategies.length > 0) {
    const testDetails: string[] = [];
    if (config.testingStrategies.includes('Unitários (JUnit 5 + Mockito)')) {
      testDetails.push(
        'Unit tests with JUnit 5 + Mockito + AssertJ (AAA / Given-When-Then) covering critical business rules and edge cases'
      );
    }
    if (config.testingStrategies.includes('Integração (Testcontainers)')) {
      const containers = [
        ...(config.database === 'H2'
          ? []
          : [isMongo ? 'MongoDBContainer' : `${config.database}Container`]),
        ...(config.cacheStrategy === 'Redis (Distribuído)' ? ['RedisContainer'] : []),
      ];
      const wiring = facts.bootAtLeast(3, 1)
        ? '`@ServiceConnection`'
        : '`@DynamicPropertySource`';
      testDetails.push(
        containers.length > 0
          ? `Real integration tests with **Testcontainers** (${containers.join(' + ')}) using ${wiring} to validate migrations, transactions, and end-to-end persistence`
          : 'Integration tests with `@SpringBootTest` on in-memory H2 itself (no container needed), validating migrations, transactions, and end-to-end persistence'
      );
    }
    if (
      config.testingStrategies.includes('Slice Tests (@WebMvcTest / @DataJpaTest)')
    ) {
      testDetails.push(
        `Slice Tests (\`@WebMvcTest\` validating JSON serialization, Bean Validation, and HTTP status codes + \`${isMongo ? '@DataMongoTest' : '@DataJpaTest'}\` validating custom queries)${
          facts.bootAtLeast(3, 4) ? ' using `@MockitoBean`' : ''
        }`
      );
    }
    if (config.testingStrategies.includes('Arquitetura (ArchUnit)')) {
      testDetails.push(
        `Architecture tests with **ArchUnit** automatically enforcing ${translateOption(config.architecture, 'en')} dependency rules during build`
      );
    }
    backendLines.push(`- **Automated Testing Strategy:** ${testDetails.join('; ')}.`);
  }

  if (config.observability === 'Actuator + Micrometer') {
    backendLines.push(
      '- **Observability (Actuator + Micrometer):** Add `spring-boot-starter-actuator`, expose `/actuator/health` (with liveness/readiness probes), `/actuator/info`, and `/actuator/metrics`, with structured logs containing `traceId`.'
    );
  } else if (config.observability === 'Prometheus + Grafana') {
    backendLines.push(
      '- **Observability (Prometheus + Grafana):** Add `spring-boot-starter-actuator` and `micrometer-registry-prometheus`, expose `/actuator/prometheus` and `/actuator/health`, record custom business metrics via `MeterRegistry` (`Counter`/`Timer`), and provide `infra/prometheus/prometheus.yml` plus **Grafana** datasource & starter dashboard JSON (p95/p99 latency, 4xx/5xx error rates, JVM heap/threads, HikariCP pool).'
    );
  } else if (config.observability === 'Prometheus + Grafana + OpenTelemetry') {
    backendLines.push(
      '- **Full Observability (Prometheus + Grafana + OpenTelemetry):** Configure `spring-boot-starter-actuator`, `micrometer-registry-prometheus`, `micrometer-tracing-bridge-otel`, and OTLP export (distributed traces + correlated logs with `traceId`/`spanId` + Prometheus metrics). Provide `prometheus.yml` and **Grafana** provisioning (Prometheus + Tempo/Jaeger) ready to run locally.'
    );
  }

  if (config.cicdPipeline !== 'Nenhum') {
    const pipelineFile =
      config.cicdPipeline === 'GitHub Actions'
        ? '`.github/workflows/ci.yml`'
        : '`.gitlab-ci.yml`';
    backendLines.push(
      `- **CI/CD Pipeline (${config.cicdPipeline}):** Deliver complete ${pipelineFile} with stages for: dependency caching (${config.buildTool}), build & static checks, running configured automated tests, optimized multi-stage Docker image build (JRE ${effectiveJava} slim/distroless with non-root user), and publishing gated on \`main\`.`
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
      `- **Containerization (Dockerfile + Docker Compose):** Deliver an optimized multi-stage \`Dockerfile\` and complete \`docker-compose.yml\` with healthchecks, persistent volumes, and isolated network orchestrating: **${services.join(', ')}**.`
    );
  }

  if (config.authType === 'JWT Stateless') {
    backendLines.push(
      '- **Security & Authentication (JWT Stateless):** Configure Spring Security 6 via `@Bean SecurityFilterChain` with `SessionCreationPolicy.STATELESS`, CSRF disabled for REST API, `BCryptPasswordEncoder`, `OncePerRequestFilter` for Bearer JWT validation, `/api/v1/auth/register` and `/api/v1/auth/login` endpoints, role-based access (`@PreAuthorize`), and explicit CORS.'
    );
  } else if (config.authType === 'OAuth2 / Keycloak') {
    backendLines.push(
      '- **Security & Authentication (OAuth2 / Keycloak Resource Server):** Configure `spring-boot-starter-oauth2-resource-server` with `oauth2ResourceServer(oauth2 -> oauth2.jwt(...))`, parameterized `issuer-uri` via environment variable, `JwtAuthenticationConverter` mapping `realm_access.roles` to `ROLE_*`, and RBAC policies on endpoints.'
    );
  } else {
    backendLines.push(
      '- **Security & Authentication (None):** Keep endpoints open for rapid prototyping, while properly configuring CORS and strictly validating all incoming inputs.'
    );
  }

  const validEntities = config.entities.filter(
    (e) => e.name.trim() || e.fields.trim() || e.relationships.trim()
  );

  const domainLines: string[] = [];
  if (validEntities.length > 0) {
    domainLines.push('### Domain Entities');
    validEntities.forEach((entity, idx) => {
      const name = entity.name.trim() || `Entity${idx + 1}`;
      const fields =
        entity.fields.trim() || 'id: UUID, name: String, createdAt: OffsetDateTime';
      const rels = entity.relationships.trim() || 'No direct relationships';
      domainLines.push(`- **${name}**`);
      domainLines.push(`  - *Fields:* \`${fields}\``);
      domainLines.push(`  - *Relationships:* ${rels}`);
    });
  } else {
    domainLines.push(
      '### Domain Entities',
      `- Derive 3 to 5 cohesive core entities from the context of **${effectiveProjectName}**, with UUID primary keys, auditing (\`createdAt\`, \`updatedAt\`), and properly normalized relationships.`
    );
  }

  domainLines.push('');
  domainLines.push('### Critical Business Rules');
  if (config.businessRules.trim()) {
    domainLines.push(config.businessRules.trim());
  } else {
    domainLines.push(
      '- Guarantee transactional consistency on writes, strict domain invariant validation, pagination (`Pageable`) on all listings, and duplicate prevention on natural keys.'
    );
  }

  const frontendLines: string[] = [];
  if (isApiOnly) {
    frontendLines.push(
      '- **Interface Scope:** **API Only** mode selected. Do not generate a frontend project. Instead, deliver a complete **OpenAPI 3 / Springdoc Swagger** spec with payload examples and an HTTP request collection (`requests.http`) testing all flows.'
    );
  } else {
    frontendLines.push(
      `- **Frontend Framework:** ${config.frontendFramework} with TypeScript in \`strict: true\` mode.`,
      `- **Styling System:** ${
        config.styling === 'Tailwind CSS + shadcn/ui'
          ? facts.isAngular
            ? 'Tailwind CSS + accessible shadcn-style components for Angular (spartan/ui or Angular CDK, semantic CSS variables).'
            : 'Tailwind CSS + accessible shadcn/ui-style components (Radix primitives, `cn()` utility, semantic CSS variables).'
          : 'CSS Modules (`*.module.css`) with Design Tokens declared in `:root` via CSS Custom Properties.'
      }`,
      `- **Visual Identity & Color Tokens:**`,
      `  - Theme Polarity: **${isDarkTheme ? 'Dark Mode' : 'Light Mode'}** (ensure minimum WCAG AA contrast on text and interactive states).`,
      `  - Main Canvas (\`--bg-canvas\`): \`${config.backgroundColor}\``,
      `  - Surface / Cards (\`--bg-surface\`): \`${config.cardColor}\``,
      `  - Primary / Action Color (\`--color-primary\`): \`${config.primaryColor}\``,
      `- **Typography:** Primary font family \`${config.fontFamily}\` (with clear hierarchical scale for headings, body, labels, and tabular data using \`tabular-nums\`).`,
      `- **Border Geometry:** \`${getBorderRadiusPx(config.borderStyle)}\` applied consistently across cards, inputs, buttons, and modals.`,
      `- **Layout Architecture:** **${translateOption(config.layoutStyle, 'en')}** fully responsive (mobile drawer on smaller screens, Skeleton loading states, Toast feedback, and thoughtful empty states).`
    );
  }

  const assetsLines: string[] = [
    `- **Image Art Direction:** ${translateOption(config.imageStyle, 'en')} (*${getImageStyleEnglish(config.imageStyle)}*).`,
    '- **Icon Library (Mandatory):** Exclusively use `lucide-react` for all UI icons, with consistent `strokeWidth={1.75}` and optical alignment.',
    `- **Palette-Matched Inline SVGs:** For logos, brand marks, and Empty State illustrations, generate **clean, optimized, self-contained inline SVG code**, strictly using the project palette (\`${config.primaryColor}\`, \`${config.cardColor}\`, \`${config.backgroundColor}\`) with no broken external file dependencies.`,
    '- **Sample Photography:** Whenever realistic photos are needed in cards, banners, or avatars in code, use **real, working Unsplash URLs** (`https://images.unsplash.com/photo-...` with `?auto=format&fit=crop&w=...&q=80`), never fake URLs or `placeholder.com`.',
  ];

  if (config.requiredAssets.length > 0) {
    assetsLines.push('- **Selected Assets for Delivery:**');
    config.requiredAssets.forEach((asset) => {
      assetsLines.push(
        `  - **${translateOption(asset, 'en')}** — ${describeAssetForEnglishPrompt(asset)}`
      );
    });
    assetsLines.push(
      `- **Dedicated Final Image Prompts Section (Mandatory):** At the end of your response, include a dedicated section titled \`## Ready-to-Use Image Generation Prompts (Imagen / Midjourney)\` containing, for EACH of the ${config.requiredAssets.length} assets listed above, a complete **English** prompt ready to copy and paste into **Google Imagen 3** and **Midjourney v6** (specifying composition, *${getImageStyleEnglish(config.imageStyle)}* style, harmonious palette with \`${config.primaryColor}\` and \`${config.backgroundColor}\`, lighting, \`--ar\` aspect ratio, and negative guidelines such as *no text, no watermark, clean composition*).`
    );
  } else {
    assetsLines.push(
      '- **Visual Assets:** No extra illustrative assets selected; focus on `lucide-react` iconography and clean typographic micro-interactions.'
    );
  }

  const screensLines: string[] = [];
  if (facts.flowsAsEndpoints) {
    screensLines.push(
      '- Since **no UI** is delivered in this scope, map the flows below directly as **Use Cases and REST Endpoints** with well-defined input/output contracts:'
    );
  }
  if (config.standardPages.length > 0) {
    screensLines.push('### Main Pages / Modules');
    config.standardPages.forEach((page) => {
      screensLines.push(`- ${translateOption(page, 'en')}`);
    });
  }
  if (config.customFlows.trim()) {
    screensLines.push('', '### Specific Screen Flows & UX');
    screensLines.push(config.customFlows.trim());
  }
  if (config.standardPages.length === 0 && !config.customFlows.trim()) {
    screensLines.push(
      '- Structure essential navigation screens, paginated listing with filters, create/edit forms with inline validation, and detail views.'
    );
  }

  const deliveryLines: string[] = [];
  if (ollamaMode === 'Camada 1: Apenas Backend') {
    deliveryLines.push(
      'Deliver EXCLUSIVELY the **complete Spring Boot Backend**:',
      '1. Directory tree strictly following the chosen architecture.',
      `2. Build file (\`${config.buildTool === 'Maven' ? 'pom.xml' : 'build.gradle.kts'}\`) and \`application.yml\`.`,
      '3. SQL/Changelog migrations (if enabled), Entities, Repositories, DTOs, Services/UseCases, REST Controllers, and Global Exception Handling.',
      '4. Sample `curl` requests to validate the main endpoints.'
    );
  } else if (ollamaMode === 'Camada 2: Design & Frontend') {
    deliveryLines.push(
      'Deliver EXCLUSIVELY the **Design System & Frontend Layer**:',
      '1. Design Tokens configuration (Tailwind config / CSS variables) reflecting the exact chosen colors, font, and border radii.',
      `2. Complete Layout Shell (\`${translateOption(config.layoutStyle, 'en')}\`) with working navigation.`,
      '3. Reusable components, typed HTTP client to consume the Spring Boot API, and implementation of the selected screens with inline SVGs and `lucide-react` icons.'
    );
  } else if (ollamaMode === 'Camada 3: Assets & Prompts de Imagem') {
    deliveryLines.push(
      'Deliver EXCLUSIVELY the **Visual Assets & Image Prompts Layer**:',
      '1. Production-ready inline SVG code (Minimalist logo and Empty State illustrations) in the exact project palette.',
      '2. Curated map of real Unsplash URLs for domain cards/banners/avatars.',
      '3. Complete English section with optimized prompts for **Google Imagen 3** and **Midjourney v6** covering all selected assets.'
    );
  } else {
    switch (config.deliveryScope) {
      case 'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)':
        deliveryLines.push(
          'Deliver the **Complete Full-Stack Blueprint** organized into clear sections:',
          '1. **Architectural Overview & Folder Tree** (Backend + Frontend).',
          '2. **Complete Spring Boot Backend:** build file, `application.yml`, migrations, entities, DTOs, services/use cases, controllers, security, and global error handling.',
          isApiOnly
            ? '3. **OpenAPI 3 Contract & HTTP Test Collection** covering all flows.'
            : '3. **Complete Design System & Frontend:** theme tokens, layout shell, core components, requested pages/flows, typed API integration, and inline SVGs.',
          ...(hasImagePrompts
            ? [
                '4. **Ready-to-Use Image Generation Prompts (Imagen / Midjourney):** dedicated English section for all selected assets.',
              ]
            : [])
        );
        break;
      case 'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)':
        deliveryLines.push(
          'Deliver **Spring Boot Backend Only** at production depth:',
          '1. Full package structure in the selected architecture.',
          `2. Dependencies (${config.buildTool}) and \`application.yml\`.`,
          '3. Complete Migration scripts (when enabled).',
          '4. Entities, Repositories, DTOs, Services/UseCases, Controllers, Security, and Exception Handler.',
          '5. Sample unit/slice test validating the most critical business rule.'
        );
        break;
      case 'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)':
        deliveryLines.push(
          'Deliver **Frontend & Design System Only** at high fidelity:',
          '1. Design tokens (Tailwind / CSS variables) with the specified palette, typography, and border radii.',
          `2. Responsive layout shell (\`${translateOption(config.layoutStyle, 'en')}\`).`,
          '3. Reusable base components, TypeScript types aligned with domain entities, and implementation of requested pages.',
          hasImagePrompts
            ? '4. Clean inline SVGs + final English section with image prompts (Imagen / Midjourney) for selected assets.'
            : '4. Clean inline SVGs in the project palette.'
        );
        break;
      case 'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)':
        deliveryLines.push(
          'CHAINED GENERATION MODE: DO NOT dump all code at once. Instead, deliver **3 numbered, self-contained sequential prompts** (ready to be executed one after another while keeping full consistency of names, types, and contracts):',
          '- **Prompt 1/3 — Foundation & Spring Boot Backend:** architectural structure, migrations, entities, security, services, controllers, and exact JSON contracts.',
          isApiOnly
            ? '- **Prompt 2/3 — OpenAPI Contract & Integration:** OpenAPI 3 spec, payload examples, and a `requests.http` collection based on the Prompt 1 contracts.'
            : '- **Prompt 2/3 — Design System & Integrated Frontend:** visual tokens, layout, components, and screens wired to the JSON contracts defined in Prompt 1.',
          isApiOnly
            ? '- **Prompt 3/3 — Tests, Observability & Delivery:** automated tests, observability, containerization, and CI/CD as configured.'
            : '- **Prompt 3/3 — Visual Polish, Inline SVGs, Tests & Image Prompts (Imagen/Midjourney):** UX polish, SVG empty states, automated tests, and English prompts for asset generation.'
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

function toAngularIcons(section: string): string {
  return section
    .replaceAll('lucide-react', 'lucide-angular')
    .replaceAll('strokeWidth={1.75}', '[strokeWidth]="1.75"');
}

export function buildPrompt(
  config: SpringCakeConfig,
  format: PromptFormat,
  ollamaMode?: OllamaExecutionMode,
  language: AppLanguage = 'pt'
): string {
  const facts = derivePromptFacts(config, ollamaMode);
  const { includeBackend, includeFrontend, includeAssets } = facts;
  const includeScreens = includeFrontend || includeBackend;
  const s = buildSections(config, facts, ollamaMode, language);
  if (facts.isAngular) {
    s.frontendSection = toAngularIcons(s.frontendSection);
    s.assetsSection = toAngularIcons(s.assetsSection);
    s.deliverySection = toAngularIcons(s.deliverySection);
  }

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
    }

    if (includeScreens) {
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
  if (language === 'en') {
    const sections: string[] = [
      `# Architectural Blueprint — ${config.projectName.trim() || 'Full-Stack Project'}`,
      `> Generated with **SpringCake v${__APP_VERSION__}** — Structured prompt ready for execution.`,
      `## 1. Role & General Guidelines\n${s.role}`,
      `## 2. Project Context\n${s.projectContext}`,
    ];

    let step = 3;
    if (includeBackend) {
      sections.push(`## ${step++}. Backend Architecture & Stack (Spring Boot)\n${s.backendSection}`);
    }

    sections.push(`## ${step++}. Domain Model & Business Rules\n${s.domainSection}`);

    if (includeFrontend) {
      sections.push(`## ${step++}. Frontend & Design System\n${s.frontendSection}`);
    }

    if (includeScreens) {
      sections.push(`## ${step++}. ${facts.flowsAsEndpoints ? 'Use Cases & Flows' : 'Screens & User Flows'}\n${s.screensSection}`);
    }

    if (includeAssets) {
      sections.push(`## ${step++}. Decoration, Visual Assets & Image Prompts\n${s.assetsSection}`);
    }

    sections.push(`## ${step++}. Expected Delivery Scope\n${s.deliverySection}`);

    return sections.join('\n\n');
  }

  const sections: string[] = [
    `# Blueprint Arquitetural — ${config.projectName.trim() || 'Projeto Full-Stack'}`,
    `> Gerado com **SpringCake v${__APP_VERSION__}** — Prompt estruturado pronto para execução.`,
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
  }

  if (includeScreens) {
    sections.push(`## ${step++}. ${facts.flowsAsEndpoints ? 'Casos de Uso & Fluxos' : 'Telas & Fluxos de Usuário'}\n${s.screensSection}`);
  }

  if (includeAssets) {
    sections.push(`## ${step++}. Decoração, Assets Visuais & Prompts de Imagem\n${s.assetsSection}`);
  }

  sections.push(`## ${step++}. Escopo de Entrega Esperado\n${s.deliverySection}`);

  return sections.join('\n\n');
}
