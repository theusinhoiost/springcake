import {
  ASSET_OPTIONS,
  ASSET_RULES_MODES,
  DEFAULT_CONFIG,
  DELIVERY_SCOPES,
  ICON_LIBRARIES,
  PROJECT_DOCS,
  IMAGE_VISUAL_STYLES,
  PHOTO_SOURCES,
  STANDARD_PAGES,
  TESTING_STRATEGIES,
  THEME_PRESETS,
} from '../constants/presets';
import { DEPENDENCY_IDS } from '../constants/dependencies';
import type { DomainEntity, SpringCakeConfig } from '../types/springcake';

const FILE_SCHEMA = 1;

/** Allowed values for every closed-choice field; anything else is rejected. */
const CHOICES: {
  [K in keyof SpringCakeConfig]?: readonly SpringCakeConfig[K][];
} = {
  buildTool: ['Maven', 'Gradle'],
  packaging: ['Jar', 'War'],
  database: ['PostgreSQL', 'MySQL', 'MongoDB', 'H2'],
  migrations: ['Flyway', 'Liquibase', 'Nenhuma'],
  architecture: ['Camadas Tradicionais', 'Hexagonal', 'Clean Architecture'],
  errorHandlingStrategy: [
    'ProblemDetail (RFC 7807)',
    'Envelope JSON Customizado',
    'Padrão Spring',
  ],
  cacheStrategy: ['Nenhum', 'Caffeine (In-Memory)', 'Redis (Distribuído)'],
  isolationLevel: [
    'Padrão do Banco',
    'READ_COMMITTED',
    'REPEATABLE_READ',
    'SERIALIZABLE',
  ],
  observability: [
    'Nenhuma',
    'Actuator + Micrometer',
    'Prometheus + Grafana',
    'Prometheus + Grafana + OpenTelemetry',
  ],
  cicdPipeline: ['Nenhum', 'GitHub Actions', 'GitLab CI'],
  frontendFramework: [
    'Next.js (App Router)',
    'React + Vite',
    'Angular',
    'Nenhum (Apenas API)',
  ],
  styling: ['Tailwind CSS + shadcn/ui', 'CSS Modules'],
  authType: ['Nenhuma', 'JWT Stateless', 'OAuth2 / Keycloak'],
  themePresetId: [...THEME_PRESETS.map((p) => p.id), 'custom'],
  borderStyle: ['Arredondadas 12px', 'Suaves 6px', 'Retas 0px'],
  layoutStyle: ['Sidebar Fixa + Header', 'Top Navbar Minimalista'],
  imageStyle: IMAGE_VISUAL_STYLES,
  assetRulesMode: ASSET_RULES_MODES,
  iconLibrary: ICON_LIBRARIES,
  photoSource: PHOTO_SOURCES,
  deliveryScope: DELIVERY_SCOPES.map((s) => s.value),
};

const LIST_CHOICES = {
  testingStrategies: TESTING_STRATEGIES,
  requiredAssets: ASSET_OPTIONS,
  standardPages: STANDARD_PAGES,
  extraDependencies: DEPENDENCY_IDS,
  projectDocs: PROJECT_DOCS,
} as const;

export interface ImportedConfig {
  config: SpringCakeConfig;
  /** Fields holding invalid values. Missing ones silently use the defaults. */
  ignored: string[];
}

export function serializeConfig(config: SpringCakeConfig): string {
  return JSON.stringify({ app: 'springcake', schema: FILE_SCHEMA, config }, null, 2);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function parseEntities(value: unknown): DomainEntity[] | null {
  if (!Array.isArray(value) || !value.every(isRecord)) return null;
  const text = (v: unknown) => (typeof v === 'string' ? v : '');
  const stamp = Date.now();
  // Ids are regenerated: they are React keys and must be unique
  return value.map((e, i) => ({
    id: `import-${stamp}-${i}`,
    name: text(e.name),
    fields: text(e.fields),
    relationships: text(e.relationships),
  }));
}

/** Returns null when the text is not a SpringCake file. */
export function parseConfigFile(text: string): ImportedConfig | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.app !== 'springcake' || !isRecord(data.config)) {
    return null;
  }

  const raw = data.config;
  const config: Record<string, unknown> = structuredClone({ ...DEFAULT_CONFIG });
  const ignored: string[] = [];

  for (const key of Object.keys(DEFAULT_CONFIG) as (keyof SpringCakeConfig)[]) {
    const value = raw[key];
    // Files exported by older versions do not have the newer fields
    if (value === undefined) continue;
    const choices = CHOICES[key] as readonly unknown[] | undefined;

    if (key === 'entities') {
      const entities = parseEntities(value);
      if (entities) {
        if (entities.length > 0) config.entities = entities;
      } else ignored.push(key);
    } else if (key in LIST_CHOICES) {
      const allowed: readonly unknown[] =
        LIST_CHOICES[key as keyof typeof LIST_CHOICES];
      if (Array.isArray(value)) {
        config[key] = allowed.filter((option) => value.includes(option));
        if (value.some((v) => !allowed.includes(v))) ignored.push(key);
      } else ignored.push(key);
    } else if (
      typeof value === typeof DEFAULT_CONFIG[key] &&
      (!choices || choices.includes(value))
    ) {
      config[key] = value;
    } else {
      ignored.push(key);
    }
  }

  return { config: config as unknown as SpringCakeConfig, ignored };
}
