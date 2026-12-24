import type { AppLanguage } from '../store/useSpringCakeStore';
import type { DeliveryScope, WizardLayerId } from '../types/springcake';

const OPTION_EN_MAP: Record<string, string> = {
  // Migrations / Cache / Observability / CI/CD / Auth
  Nenhuma: 'None',
  Nenhum: 'None',
  'Caffeine (In-Memory)': 'Caffeine (In-Memory)',
  'Redis (Distribuído)': 'Redis (Distributed)',
  'Camadas Tradicionais': 'Traditional Layers',
  Hexagonal: 'Hexagonal',
  'Clean Architecture': 'Clean Architecture',
  'ProblemDetail (RFC 7807)': 'ProblemDetail (RFC 7807)',
  'Envelope JSON Customizado': 'Custom JSON Envelope',
  'Padrão Spring': 'Spring Default',
  'Padrão do Banco': 'Database Default',
  'Nenhum (Apenas API)': 'None (API Only)',

  // Testing strategies
  'Unitários (JUnit 5 + Mockito)': 'Unit (JUnit 5 + Mockito)',
  'Integração (Testcontainers)': 'Integration (Testcontainers)',
  'Slice Tests (@WebMvcTest / @DataJpaTest)': 'Slice Tests (@WebMvcTest / @DataJpaTest)',
  'Arquitetura (ArchUnit)': 'Architecture (ArchUnit)',

  // Border & Layout styles
  'Arredondadas 12px': 'Rounded 12px',
  'Suaves 6px': 'Soft 6px',
  'Retas 0px': 'Sharp 0px',
  'Sidebar Fixa + Header': 'Fixed Sidebar + Header',
  'Top Navbar Minimalista': 'Minimal Top Navbar',

  // Image styles
  'Ilustrações 3D Minimalistas': 'Minimalist 3D Illustrations',
  'Fotografia Real / Corporativa': 'Real / Corporate Photography',
  'Vetores Flat Geométricos': 'Flat Geometric Vectors',
  'Gradientes Abstratos': 'Abstract Gradients',

  // Assets
  'Logo SVG Minimalista': 'Minimalist SVG Logo',
  'Hero Banner da Landing/Home': 'Landing/Home Hero Banner',
  'Ilustrações de Empty State (Listas Vazias)': 'Empty State Illustrations',
  'Avatares de Usuário': 'User Avatars',
  'Cards de Produto/Serviço': 'Product/Service Cards',

  // Asset rules
  Automático: 'Automatic',
  'IA escolhe': 'AI chooses',
  'Arquivos locais': 'Local files',
  'Sem fotos': 'No photos',

  // Standard pages
  'Login / Registro': 'Login / Sign Up',
  'Dashboard com KPIs': 'KPI Dashboard',
  'Listagem / CRUD Principal': 'Main Listing / CRUD',
  'Página de Detalhes': 'Details Page',
  'Configurações / Perfil': 'Settings / Profile',

  // Ollama execution modes
  'Blueprint Completo': 'Full Blueprint',
  'Camada 1: Apenas Backend': 'Layer 1: Backend Only',
  'Camada 2: Design & Frontend': 'Layer 2: Design & Frontend',
  'Camada 3: Assets & Prompts de Imagem': 'Layer 3: Assets & Image Prompts',
};

export function translateOption(value: string, language: AppLanguage): string {
  if (language === 'pt') return value;
  return OPTION_EN_MAP[value] ?? value;
}

const PRESET_DESCRIPTION_EN: Record<string, string> = {
  'linear-dark': 'Ultra-crisp dark minimalism for SaaS and DevTools',
  'fintech-clean': 'Institutional clarity with high contrast and trust',
  'saas-warm': 'Warm editorial aesthetic for consumer products',
  'dev-terminal': 'Technical focus with monospace precision and cyan accent',
};

export function getPresetDescription(
  presetId: string,
  ptDescription: string,
  language: AppLanguage
): string {
  if (language === 'pt') return ptDescription;
  return PRESET_DESCRIPTION_EN[presetId] ?? ptDescription;
}

const DELIVERY_SCOPE_EN: Record<
  DeliveryScope,
  { title: string; subtitle: string }
> = {
  'Blueprint Completo (Arquitetura + Backend + Frontend + Design + Prompts de Imagem)':
    {
      title: 'Full Blueprint',
      subtitle:
        'Architecture + Backend + Frontend + Design System + Image Prompts',
    },
  'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)':
    {
      title: 'Spring Boot Backend Only',
      subtitle:
        'Package structure, Entities, Repositories, Services, Controllers & Migrations',
    },
  'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)':
    {
      title: 'Frontend & Design System Only',
      subtitle:
        'Tailwind tokens, Layout shell, Reusable components & Inline SVGs',
    },
  'Geração em Cadeia (Dividir em 3 prompts sequenciais numerados)': {
    title: 'Chained Generation (3 Prompts)',
    subtitle:
      'Splits delivery into 3 sequential numbered prompts for incremental execution',
  },
};

export function getDeliveryScopeText(
  value: DeliveryScope,
  ptTitle: string,
  ptSubtitle: string,
  language: AppLanguage
): { title: string; subtitle: string } {
  if (language === 'pt') return { title: ptTitle, subtitle: ptSubtitle };
  return DELIVERY_SCOPE_EN[value] ?? { title: ptTitle, subtitle: ptSubtitle };
}

export interface LayerMeta {
  id: WizardLayerId;
  shortLabel: string;
  fullTitle: string;
  subtitle: string;
}

export function getWizardLayersMeta(language: AppLanguage): LayerMeta[] {
  if (language === 'en') {
    return [
      {
        id: 0,
        shortLabel: '1. Base',
        fullTitle: 'Base & Stack',
        subtitle: 'Spring Boot backend, architectural patterns & Frontend',
      },
      {
        id: 1,
        shortLabel: '2. Filling',
        fullTitle: 'Domain & Entities',
        subtitle: 'Entities, relationships, critical rules & authentication',
      },
      {
        id: 2,
        shortLabel: '3. Frosting',
        fullTitle: 'Design System',
        subtitle: 'Theme presets, palette, typography, borders & layout',
      },
      {
        id: 3,
        shortLabel: '4. Decor',
        fullTitle: 'Images & Assets',
        subtitle:
          'Art direction, inline SVGs, Unsplash & Imagen/Midjourney prompts',
      },
      {
        id: 4,
        shortLabel: '5. Slices',
        fullTitle: 'Screens & Flows',
        subtitle: 'Standard pages and custom UI journeys',
      },
      {
        id: 5,
        shortLabel: '6. Scope',
        fullTitle: 'Final Scope',
        subtitle: 'AI delivery format (Full Blueprint or layered)',
      },
      {
        id: 6,
        shortLabel: '7. Review',
        fullTitle: 'Review',
        subtitle: 'Gaps, conflicts, and a summary before using the prompt',
      },
    ];
  }

  return [
    {
      id: 0,
      shortLabel: '1. Base',
      fullTitle: 'Base & Stack',
      subtitle: 'Backend Spring Boot, padrões arquiteturais e Frontend',
    },
    {
      id: 1,
      shortLabel: '2. Recheio',
      fullTitle: 'Domínio & Entidades',
      subtitle: 'Entidades, relacionamentos, regras críticas e autenticação',
    },
    {
      id: 2,
      shortLabel: '3. Cobertura',
      fullTitle: 'Design System',
      subtitle: 'Presets de tema, paleta, tipografia, bordas e layout',
    },
    {
      id: 3,
      shortLabel: '4. Decoração',
      fullTitle: 'Imagens & Assets',
      subtitle:
        'Direção de arte, SVGs inline, Unsplash e prompts Imagen/Midjourney',
    },
    {
      id: 4,
      shortLabel: '5. Fatias',
      fullTitle: 'Telas & Fluxos',
      subtitle: 'Páginas padrão e jornadas customizadas de interface',
    },
    {
      id: 5,
      shortLabel: '6. Escopo',
      fullTitle: 'Escopo Final',
      subtitle: 'Formato de entrega da IA (Blueprint completo ou em camadas)',
    },
    {
      id: 6,
      shortLabel: '7. Revisão',
      fullTitle: 'Revisão',
      subtitle: 'Lacunas, conflitos e resumo antes de usar o prompt',
    },
  ];
}
