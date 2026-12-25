import type { OllamaExecutionMode, SpringCakeConfig } from '../types/springcake';

/** Decisions derived from the config that both PT and EN prompts must agree on. */
export interface PromptFacts {
  java: string;
  javaMajor: number;
  boot: string;
  bootMajor: number;
  bootAtLeast: (major: number, minor: number) => boolean;
  isApiOnly: boolean;
  isMongo: boolean;
  isAngular: boolean;
  includeBackend: boolean;
  includeFrontend: boolean;
  includeAssets: boolean;
  /** Screens and flows describe REST use cases when no UI is being delivered. */
  flowsAsEndpoints: boolean;
}

function resolveSections(
  config: SpringCakeConfig,
  mode?: OllamaExecutionMode
): Pick<PromptFacts, 'includeBackend' | 'includeFrontend' | 'includeAssets'> {
  switch (mode) {
    case 'Camada 1: Apenas Backend':
      return { includeBackend: true, includeFrontend: false, includeAssets: false };
    case 'Camada 2: Design & Frontend':
      return { includeBackend: false, includeFrontend: true, includeAssets: true };
    case 'Camada 3: Assets & Prompts de Imagem':
      return { includeBackend: false, includeFrontend: false, includeAssets: true };
  }

  const hasUi = config.frontendFramework !== 'Nenhum (Apenas API)';
  switch (config.deliveryScope) {
    case 'Apenas Backend Spring Boot (Estrutura, Entities, Repositories, Services, Controllers, Migrations)':
      return { includeBackend: true, includeFrontend: false, includeAssets: false };
    case 'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)':
      return { includeBackend: false, includeFrontend: true, includeAssets: hasUi };
    default:
      return { includeBackend: true, includeFrontend: true, includeAssets: hasUi };
  }
}

export function derivePromptFacts(
  config: SpringCakeConfig,
  mode?: OllamaExecutionMode
): PromptFacts {
  const java = config.javaVersion.trim() || '21';
  const boot = config.springBootVersion.trim() || '4.1';
  const [bootMajor = NaN, bootMinor = 0] = boot
    .split('.')
    .map((part) => parseInt(part, 10));
  const isApiOnly = config.frontendFramework === 'Nenhum (Apenas API)';
  const sections = resolveSections(config, mode);

  return {
    java,
    javaMajor: parseInt(java, 10),
    boot,
    bootMajor,
    bootAtLeast: (major, minor) =>
      bootMajor > major || (bootMajor === major && (bootMinor || 0) >= minor),
    isApiOnly,
    isMongo: config.database === 'MongoDB',
    isAngular: config.frontendFramework === 'Angular',
    ...sections,
    flowsAsEndpoints: isApiOnly || !sections.includeFrontend,
  };
}
