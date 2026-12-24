import type { SpringCakeConfig } from '../types/springcake';

const compactName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const JAVA_PACKAGE = /^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)*$/;
const ARTIFACT_ID = /^[a-z][a-z0-9._-]*$/;

export interface ProjectCoordinates {
  groupId: string;
  artifactId: string;
  packageName: string;
}

/** Fills blank coordinates from the project name. */
export function resolveCoordinates(config: SpringCakeConfig): ProjectCoordinates {
  const groupId = config.groupId.trim() || 'com.app';
  // A leading digit is valid in a project name but not in a package segment
  const compact = compactName(config.projectName).replace(/^(?=\d)/, 'app');
  const artifactId =
    config.artifactId.trim() ||
    config.projectName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .replace(/^(?=\d)/, 'app-') ||
    'springcake';
  return {
    groupId,
    artifactId,
    packageName: config.packageName.trim() || `${groupId}.${compact || 'springcake'}`,
  };
}

export function invalidCoordinates(config: SpringCakeConfig): string[] {
  const { groupId, artifactId, packageName } = resolveCoordinates(config);
  return [
    ...(JAVA_PACKAGE.test(groupId) ? [] : [groupId]),
    ...(ARTIFACT_ID.test(artifactId) ? [] : [artifactId]),
    // Blank package derives from the group: do not report the same typo twice
    ...(JAVA_PACKAGE.test(packageName) || !JAVA_PACKAGE.test(groupId) ? [] : [packageName]),
  ];
}

/** Dependencies implied by the other wizard choices. */
export function automaticDependencies(config: SpringCakeConfig): string[] {
  const isMongo = config.database === 'MongoDB';
  const drivers = { PostgreSQL: 'postgresql', MySQL: 'mysql', H2: 'h2', MongoDB: '' };
  const deps = ['web', 'validation'];

  if (isMongo) deps.push('data-mongodb');
  else deps.push('data-jpa', drivers[config.database]);
  if (!isMongo && config.migrations !== 'Nenhuma')
    deps.push(config.migrations.toLowerCase());

  if (config.authType === 'JWT Stateless') deps.push('security');
  if (config.authType === 'OAuth2 / Keycloak') deps.push('security', 'oauth2-resource-server');
  if (config.useLombok) deps.push('lombok');
  if (config.cacheStrategy !== 'Nenhum') deps.push('cache');
  if (config.cacheStrategy === 'Redis (Distribuído)') deps.push('data-redis');
  if (config.observability !== 'Nenhuma') deps.push('actuator');
  if (config.observability.startsWith('Prometheus')) deps.push('prometheus');
  if (config.observability.endsWith('OpenTelemetry')) deps.push('opentelemetry');
  if (config.testingStrategies.includes('Integração (Testcontainers)'))
    deps.push('testcontainers');
  return deps;
}

/** Chosen in the wizard but not offered by start.spring.io. */
export function dependenciesOutsideInitializr(config: SpringCakeConfig): string[] {
  return [
    ...(config.useSwagger ? ['springdoc-openapi'] : []),
    ...(config.cacheStrategy === 'Caffeine (In-Memory)' ? ['Caffeine'] : []),
    ...(config.testingStrategies.includes('Arquitetura (ArchUnit)') ? ['ArchUnit'] : []),
  ];
}

export type InitializrResult =
  | { ok: true; url: string }
  | { ok: false; reason: 'version' | 'coordinates' };

/**
 * start.spring.io only generates Spring Boot 4.0+ on Java 17+. It turns "4.1"
 * into the latest 4.1.x itself. Only names, versions and dependencies are sent.
 */
export function initializrUrl(config: SpringCakeConfig): InitializrResult {
  const boot = config.springBootVersion.trim();
  const java = config.javaVersion.trim();
  if (
    !/^\d+\.\d+(\.\d+)?$/.test(boot) ||
    parseInt(boot, 10) < 4 ||
    !/^\d+$/.test(java) ||
    Number(java) < 17
  ) {
    return { ok: false, reason: 'version' };
  }
  if (invalidCoordinates(config).length > 0) return { ok: false, reason: 'coordinates' };

  const { groupId, artifactId, packageName } = resolveCoordinates(config);
  const params = new URLSearchParams({
    type: config.buildTool === 'Maven' ? 'maven-project' : 'gradle-project-kotlin',
    language: 'java',
    bootVersion: boot,
    javaVersion: java,
    packaging: config.packaging.toLowerCase(),
    configurationFileFormat: 'yaml',
    groupId,
    artifactId,
    name: artifactId,
    packageName,
    baseDir: artifactId,
    dependencies: [
      ...new Set([...automaticDependencies(config), ...config.extraDependencies]),
    ].join(','),
  });
  return { ok: true, url: `https://start.spring.io/starter.zip?${params}` };
}
