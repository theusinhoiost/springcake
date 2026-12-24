export type JavaVersion = string;
export type SpringBootVersion = string;
export type BuildTool = 'Maven' | 'Gradle';
export type DatabaseType = 'PostgreSQL' | 'MySQL' | 'MongoDB' | 'H2';
export type MigrationTool = 'Flyway' | 'Liquibase' | 'Nenhuma';
export type BackendArchitecture =
  | 'Camadas Tradicionais'
  | 'Hexagonal'
  | 'Clean Architecture';

export type CacheStrategy =
  | 'Nenhum'
  | 'Caffeine (In-Memory)'
  | 'Redis (Distribuído)';

export type IsolationLevel =
  | 'Padrão do Banco'
  | 'READ_COMMITTED'
  | 'REPEATABLE_READ'
  | 'SERIALIZABLE';

export type ErrorHandlingStrategy =
  | 'ProblemDetail (RFC 7807)'
  | 'Envelope JSON Customizado'
  | 'Padrão Spring';

export type TestingStrategy =
  | 'Unitários (JUnit 5 + Mockito)'
  | 'Integração (Testcontainers)'
  | 'Slice Tests (@WebMvcTest / @DataJpaTest)'
  | 'Arquitetura (ArchUnit)';

export type ObservabilityOption =
  | 'Nenhuma'
  | 'Actuator + Micrometer'
  | 'Prometheus + Grafana'
  | 'Prometheus + Grafana + OpenTelemetry';

export type CicdOption = 'Nenhum' | 'GitHub Actions' | 'GitLab CI';

export type FrontendFramework =
  | 'Next.js (App Router)'
  | 'React + Vite'
  | 'Angular'
  | 'Nenhum (Apenas API)';

export type StylingOption = 'Tailwind CSS + shadcn/ui' | 'CSS Modules';

export type AuthType = 'Nenhuma' | 'JWT Stateless' | 'OAuth2 / Keycloak';

export type BorderStyle =
  | 'Arredondadas 12px'
  | 'Suaves 6px'
  | 'Retas 0px';

export type LayoutStyle =
  | 'Sidebar Fixa + Header'
  | 'Top Navbar Minimalista';

export type ImageVisualStyle =
  | 'Ilustrações 3D Minimalistas'
  | 'Fotografia Real / Corporativa'
  | 'Vetores Flat Geométricos'
  | 'Gradientes Abstratos';

export type Packaging = 'Jar' | 'War';
export type ProjectDoc = 'README' | 'CHANGELOG' | 'ROADMAP';

export type AssetRulesMode = 'Automático' | 'Manual';
export type IconLibrary =
  | 'Lucide'
  | 'Heroicons'
  | 'Phosphor'
  | 'Tabler'
  | 'IA escolhe';
export type PhotoSource = 'Unsplash' | 'Arquivos locais' | 'Sem fotos';

export type AssetOption =
  | 'Logo SVG Minimalista'
  | 'Hero Banner da Landing/Home'
  | 'Ilustrações de Empty State (Listas Vazias)'
  | 'Avatares de Usuário'
  | 'Cards de Produto/Serviço';

export type StandardPage =
  | 'Login / Registro'
  | 'Dashboard com KPIs'
  | 'Listagem / CRUD Principal'
  | 'Página de Detalhes'
  | 'Configurações / Perfil';

export type DeliveryScope =
  | 'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)'
  | 'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)'
  | 'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)'
  | 'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)';

export type PromptFormat = 'markdown' | 'xml';

export type OllamaExecutionMode =
  | 'Blueprint Completo'
  | 'Camada 1: Apenas Backend'
  | 'Camada 2: Design & Frontend'
  | 'Camada 3: Assets & Prompts de Imagem';

export type WizardLayerId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DomainEntity {
  id: string;
  name: string;
  fields: string;
  relationships: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  backgroundColor: string;
  cardColor: string;
  primaryColor: string;
  fontFamily: string;
  borderStyle: BorderStyle;
  isDark: boolean;
}

export interface SpringCakeConfig {
  // Camada 1: Base & Stack
  projectName: string;
  projectDescription: string;
  /** Blank coordinates are derived from the project name. */
  groupId: string;
  artifactId: string;
  packageName: string;
  packaging: Packaging;
  /** start.spring.io ids, on top of the ones implied by other choices. */
  extraDependencies: string[];
  useStarterProject: boolean;
  javaVersion: JavaVersion;
  springBootVersion: SpringBootVersion;
  buildTool: BuildTool;
  buildToolVersion: string;
  database: DatabaseType;
  migrations: MigrationTool;
  architecture: BackendArchitecture;
  useJavaRecords: boolean;
  useLombok: boolean;
  errorHandlingStrategy: ErrorHandlingStrategy;
  useSwagger: boolean;
  cacheStrategy: CacheStrategy;
  acidStrictMode: boolean;
  isolationLevel: IsolationLevel;
  testingStrategies: TestingStrategy[];
  observability: ObservabilityOption;
  cicdPipeline: CicdOption;
  includeDockerCompose: boolean;
  frontendFramework: FrontendFramework;
  styling: StylingOption;

  // Camada 2: Recheio (Domínio & Entidades)
  entities: DomainEntity[];
  businessRules: string;
  authType: AuthType;

  // Camada 3: Cobertura (Design System)
  themePresetId: string;
  primaryColor: string;
  backgroundColor: string;
  cardColor: string;
  fontFamily: string;
  borderStyle: BorderStyle;
  layoutStyle: LayoutStyle;

  // Camada 4: Decoração (Assets & Imagens)
  imageStyle: ImageVisualStyle;
  requiredAssets: AssetOption[];
  assetRulesMode: AssetRulesMode;
  // Only applied when assetRulesMode is 'Manual'
  iconLibrary: IconLibrary;
  useInlineSvg: boolean;
  photoSource: PhotoSource;
  useImagePrompts: boolean;
  customAssetRules: string;

  // Camada 5: Fatias (Telas & Fluxos)
  standardPages: StandardPage[];
  customFlows: string;

  // Camada 6: Escopo Final
  deliveryScope: DeliveryScope;
  projectDocs: ProjectDoc[];
}

export interface OllamaModelInfo {
  name: string;
  size: number;
  modified_at: string;
  details?: {
    parameter_size?: string;
    quantization_level?: string;
    family?: string;
  };
}

export type OllamaConnectionStatus = 'checking' | 'online' | 'offline';
