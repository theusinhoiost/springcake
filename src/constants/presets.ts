import type {
  AssetOption,
  AssetRulesMode,
  DeliveryScope,
  IconLibrary,
  ImageVisualStyle,
  OllamaExecutionMode,
  PhotoSource,
  ProjectDoc,
  SpringCakeConfig,
  StandardPage,
  TestingStrategy,
  ThemePreset,
} from '../types/springcake';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'linear-dark',
    name: 'Linear Dark',
    description: 'Minimalismo dark ultra-nítido para SaaS e DevTools',
    backgroundColor: '#09090B',
    cardColor: '#18181B',
    primaryColor: '#6366F1',
    fontFamily: 'Inter',
    borderStyle: 'Suaves 6px',
    isDark: true,
  },
  {
    id: 'fintech-clean',
    name: 'Fintech Clean',
    description: 'Claridade institucional com contraste elevado e confiança',
    backgroundColor: '#F8FAFC',
    cardColor: '#FFFFFF',
    primaryColor: '#10B981',
    fontFamily: 'Plus Jakarta Sans',
    borderStyle: 'Arredondadas 12px',
    isDark: false,
  },
  {
    id: 'saas-warm',
    name: 'SaaS Warm',
    description: 'Estética editorial acolhedora para produtos de consumo',
    backgroundColor: '#FAF9F6',
    cardColor: '#FFFFFF',
    primaryColor: '#F97316',
    fontFamily: 'DM Sans',
    borderStyle: 'Arredondadas 12px',
    isDark: false,
  },
  {
    id: 'dev-terminal',
    name: 'Dev Terminal',
    description: 'Foco técnico com precisão monoespaçada e destaque ciano',
    backgroundColor: '#0F172A',
    cardColor: '#1E293B',
    primaryColor: '#06B6D4',
    fontFamily: 'JetBrains Mono',
    borderStyle: 'Retas 0px',
    isDark: true,
  },
];

export const IMAGE_VISUAL_STYLES: ImageVisualStyle[] = [
  'Ilustrações 3D Minimalistas',
  'Fotografia Real / Corporativa',
  'Vetores Flat Geométricos',
  'Gradientes Abstratos',
];

export const ASSET_OPTIONS: AssetOption[] = [
  'Logo SVG Minimalista',
  'Hero Banner da Landing/Home',
  'Ilustrações de Empty State (Listas Vazias)',
  'Avatares de Usuário',
  'Cards de Produto/Serviço',
];

export const PROJECT_DOCS: ProjectDoc[] = ['README', 'CHANGELOG', 'ROADMAP'];

export const ASSET_RULES_MODES: AssetRulesMode[] = ['Automático', 'Manual'];

export const ICON_LIBRARIES: IconLibrary[] = [
  'Lucide',
  'Heroicons',
  'Phosphor',
  'Tabler',
  'IA escolhe',
];

export const PHOTO_SOURCES: PhotoSource[] = [
  'Unsplash',
  'Arquivos locais',
  'Sem fotos',
];

export const STANDARD_PAGES: StandardPage[] = [
  'Login / Registro',
  'Dashboard com KPIs',
  'Listagem / CRUD Principal',
  'Página de Detalhes',
  'Configurações / Perfil',
];

export const DELIVERY_SCOPES: { value: DeliveryScope; title: string; subtitle: string }[] = [
  {
    value: 'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)',
    title: 'Blueprint Completo',
    subtitle: 'Arquitetura + Backend + Frontend + Design System + Prompts de Imagem',
  },
  {
    value: 'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)',
    title: 'Apenas Backend Spring Boot',
    subtitle: 'Estrutura de pacotes, Entities, Repositories, Services, Controllers e Migrations',
  },
  {
    value: 'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)',
    title: 'Apenas Frontend & Design System',
    subtitle: 'Tokens Tailwind, Layout shell, Componentes reutilizáveis e SVGs inline',
  },
  {
    value: 'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)',
    title: 'Geração em Cadeia (3 Prompts)',
    subtitle: 'Divide a entrega em 3 prompts sequenciais numerados para execução incremental',
  },
];

export const OLLAMA_EXECUTION_MODES: OllamaExecutionMode[] = [
  'Blueprint Completo',
  'Camada 1: Apenas Backend',
  'Camada 2: Design & Frontend',
  'Camada 3: Assets & Prompts de Imagem',
];

export const TESTING_STRATEGIES: TestingStrategy[] = [
  'Unitários (JUnit 5 + Mockito)',
  'Integração (Testcontainers)',
  'Slice Tests (@WebMvcTest / @DataJpaTest)',
  'Arquitetura (ArchUnit)',
];

export const DEFAULT_CONFIG: SpringCakeConfig = {
  projectName: '',
  projectDescription: '',
  groupId: 'com.app',
  artifactId: '',
  packageName: '',
  packaging: 'Jar',
  extraDependencies: [],
  useStarterProject: false,
  javaVersion: '21',
  springBootVersion: '4.1',
  buildTool: 'Maven',
  buildToolVersion: '',
  database: 'PostgreSQL',
  migrations: 'Flyway',
  architecture: 'Clean Architecture',
  useJavaRecords: true,
  useLombok: true,
  errorHandlingStrategy: 'ProblemDetail (RFC 7807)',
  useSwagger: true,
  cacheStrategy: 'Nenhum',
  acidStrictMode: true,
  isolationLevel: 'READ_COMMITTED',
  testingStrategies: ['Unitários (JUnit 5 + Mockito)'],
  observability: 'Actuator + Micrometer',
  cicdPipeline: 'Nenhum',
  includeDockerCompose: true,
  frontendFramework: 'Next.js (App Router)',
  styling: 'Tailwind CSS + shadcn/ui',

  entities: [
    {
      id: 'entity-default-1',
      name: '',
      fields: '',
      relationships: '',
    },
  ],
  businessRules: '',
  authType: 'JWT Stateless',

  themePresetId: 'linear-dark',
  primaryColor: '#6366F1',
  backgroundColor: '#09090B',
  cardColor: '#18181B',
  fontFamily: 'Inter',
  borderStyle: 'Suaves 6px',
  layoutStyle: 'Sidebar Fixa + Header',

  imageStyle: 'Ilustrações 3D Minimalistas',
  requiredAssets: [
    'Logo SVG Minimalista',
    'Ilustrações de Empty State (Listas Vazias)',
  ],
  assetRulesMode: 'Automático',
  iconLibrary: 'Lucide',
  useInlineSvg: true,
  photoSource: 'Unsplash',
  useImagePrompts: true,
  customAssetRules: '',

  standardPages: ['Login / Registro', 'Dashboard com KPIs', 'Listagem / CRUD Principal'],
  customFlows: '',

  deliveryScope:
    'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)',
  projectDocs: ['README'],
};

export const ECOMMERCE_EXAMPLE_CONFIG: SpringCakeConfig = {
  projectName: 'VelvetCart Commerce',
  projectDescription:
    'Plataforma de e-commerce B2C headless de alta performance para curadoria de eletrônicos e acessórios minimalistas, com gestão de estoque em tempo real, checkout transparente e painel administrativo com KPIs financeiros.',
  groupId: 'com.app',
  artifactId: '',
  packageName: '',
  packaging: 'Jar',
  extraDependencies: [],
  useStarterProject: false,
  javaVersion: '21',
  springBootVersion: '4.1',
  buildTool: 'Maven',
  buildToolVersion: '',
  database: 'PostgreSQL',
  migrations: 'Flyway',
  architecture: 'Hexagonal',
  useJavaRecords: true,
  useLombok: true,
  errorHandlingStrategy: 'ProblemDetail (RFC 7807)',
  useSwagger: true,
  cacheStrategy: 'Redis (Distribuído)',
  acidStrictMode: true,
  isolationLevel: 'REPEATABLE_READ',
  testingStrategies: [
    'Unitários (JUnit 5 + Mockito)',
    'Integração (Testcontainers)',
    'Slice Tests (@WebMvcTest / @DataJpaTest)',
  ],
  observability: 'Prometheus + Grafana',
  cicdPipeline: 'GitHub Actions',
  includeDockerCompose: true,
  frontendFramework: 'Next.js (App Router)',
  styling: 'Tailwind CSS + shadcn/ui',

  entities: [
    {
      id: 'ecom-1',
      name: 'Produto',
      fields:
        'id: UUID, sku: String, nome: String, descricao: String, preco: BigDecimal, estoqueDisponivel: Integer, ativo: Boolean, imagemUrl: String',
      relationships: 'N:1 com Categoria, 1:N com ItemPedido',
    },
    {
      id: 'ecom-2',
      name: 'Categoria',
      fields: 'id: UUID, nome: String, slug: String, descricao: String',
      relationships: '1:N com Produto',
    },
    {
      id: 'ecom-3',
      name: 'Cliente',
      fields:
        'id: UUID, nomeCompleto: String, email: String, cpf: String, telefone: String, criadoEm: OffsetDateTime',
      relationships: '1:N com Pedido, 1:N com Endereco',
    },
    {
      id: 'ecom-4',
      name: 'Pedido',
      fields:
        'id: UUID, codigo: String, status: StatusPedido (PENDENTE, PAGO, ENVIADO, ENTREGUE, CANCELADO), valorTotal: BigDecimal, cupomDesconto: String, criadoEm: OffsetDateTime',
      relationships: 'N:1 com Cliente, 1:N com ItemPedido',
    },
    {
      id: 'ecom-5',
      name: 'ItemPedido',
      fields:
        'id: UUID, quantidade: Integer, precoUnitarioSnapshot: BigDecimal, subtotal: BigDecimal',
      relationships: 'N:1 com Pedido, N:1 com Produto',
    },
    {
      id: 'ecom-6',
      name: 'Endereco',
      fields:
        'id: UUID, logradouro: String, numero: String, complemento: String, cidade: String, uf: String, cep: String',
      relationships: 'N:1 com Cliente',
    },
  ],
  businessRules:
    '1. Nunca permitir fechamento de pedido se estoqueDisponivel < quantidade solicitada (usar lock otimista @Version em Produto para evitar overselling).\n2. O precoUnitarioSnapshot do ItemPedido deve congelar o preço vigente no momento da compra.\n3. Cancelamento de pedido PAGO ou PENDENTE deve estornar automaticamente o saldo de estoque em transação atômica.\n4. Apenas usuários com role ADMIN podem cadastrar/editar produtos e visualizar métricas globais de receita.',
  authType: 'JWT Stateless',

  themePresetId: 'saas-warm',
  primaryColor: '#F97316',
  backgroundColor: '#FAF9F6',
  cardColor: '#FFFFFF',
  fontFamily: 'DM Sans',
  borderStyle: 'Arredondadas 12px',
  layoutStyle: 'Sidebar Fixa + Header',

  imageStyle: 'Fotografia Real / Corporativa',
  requiredAssets: [
    'Logo SVG Minimalista',
    'Hero Banner da Landing/Home',
    'Ilustrações de Empty State (Listas Vazias)',
    'Avatares de Usuário',
    'Cards de Produto/Serviço',
  ],
  assetRulesMode: 'Automático',
  iconLibrary: 'Lucide',
  useInlineSvg: true,
  photoSource: 'Unsplash',
  useImagePrompts: true,
  customAssetRules: '',

  standardPages: [
    'Login / Registro',
    'Dashboard com KPIs',
    'Listagem / CRUD Principal',
    'Página de Detalhes',
    'Configurações / Perfil',
  ],
  customFlows:
    '- Vitrine com filtros combinados (categoria, faixa de preço, disponibilidade) e busca instantânea.\n- Drawer lateral de carrinho com cálculo de frete/subtotal em tempo real e fluxo de checkout em 2 etapas.\n- Timeline visual de rastreamento de status do pedido na página de detalhes.',

  deliveryScope:
    'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)',
  projectDocs: ['README'],
};
