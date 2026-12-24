import type { AppLanguage } from '../store/useSpringCakeStore';
import type { SpringCakeConfig, WizardLayerId } from '../types/springcake';
import { contrastRatio, isHexColor } from './color';
import { invalidCoordinates } from './initializr';
import { derivePromptFacts } from './promptFacts';

export interface ReviewIssue {
  id: string;
  /** conflict: choices contradict each other. missing: the AI will have to guess. */
  severity: 'conflict' | 'missing';
  layer: WizardLayerId;
  message: string;
}

const normalizeName = (name: string) =>
  name.trim().toLowerCase().replace(/s$/, '');

/** Entity names (PascalCase) referenced as "1:N com Pedido" / "1:N with Order". */
function relatedNames(relationships: string): string[] {
  return [
    ...relationships.matchAll(/\b(?:com|with)\s+(\p{Lu}[\p{L}\p{N}_]*)/gu),
  ].map((m) => m[1]);
}

export function reviewConfig(
  config: SpringCakeConfig,
  language: AppLanguage
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const add = (
    severity: ReviewIssue['severity'],
    layer: WizardLayerId,
    id: string,
    pt: string,
    en: string
  ) => issues.push({ id, severity, layer, message: language === 'en' ? en : pt });

  const facts = derivePromptFacts(config);

  // Layer 1
  if (!config.projectName.trim())
    add('missing', 0, 'name', 'O projeto está sem nome.', 'The project has no name.');
  if (!config.projectDescription.trim())
    add('missing', 0, 'description', 'O projeto está sem descrição.', 'The project has no description.');

  if (Number.isNaN(facts.javaMajor))
    add('conflict', 0, 'java-invalid', `"${facts.java}" não é uma versão de Java válida.`, `"${facts.java}" is not a valid Java version.`);
  if (Number.isNaN(facts.bootMajor))
    add('conflict', 0, 'boot-invalid', `"${facts.boot}" não é uma versão de Spring Boot válida.`, `"${facts.boot}" is not a valid Spring Boot version.`);
  if (facts.bootMajor >= 3 && facts.javaMajor < 17)
    add('conflict', 0, 'java-boot', `Spring Boot ${facts.boot} exige Java 17 ou superior (atual: ${facts.java}).`, `Spring Boot ${facts.boot} requires Java 17 or later (current: ${facts.java}).`);
  if (config.useJavaRecords && facts.javaMajor < 16)
    add('conflict', 0, 'records', `Java Records exigem Java 16 ou superior (atual: ${facts.java}).`, `Java Records require Java 16 or later (current: ${facts.java}).`);

  for (const value of invalidCoordinates(config))
    add('conflict', 0, `coordinates-${value}`, `"${value}" não é um Group, Artifact ou Pacote válido.`, `"${value}" is not a valid Group, Artifact, or Package.`);
  if (
    config.extraDependencies.includes('spring-ai-vectordb-pgvector') &&
    config.database !== 'PostgreSQL'
  )
    add('conflict', 0, 'pgvector', `PGvector exige PostgreSQL (atual: ${config.database}).`, `PGvector requires PostgreSQL (current: ${config.database}).`);

  // Layer 2
  const entities = config.entities.filter(
    (e) => e.name.trim() || e.fields.trim() || e.relationships.trim()
  );
  if (entities.length === 0)
    add('missing', 1, 'entities', 'Nenhuma entidade definida; a IA vai inventar o domínio.', 'No entities defined; the AI will invent the domain.');

  const known = new Set(entities.map((e) => normalizeName(e.name)));
  const seen = new Set<string>();
  entities.forEach((e, index) => {
    const name = e.name.trim();
    if (!name) {
      add('missing', 1, `unnamed-${e.id}`, `A entidade preenchida nº ${index + 1} está sem nome.`, `Filled entity no. ${index + 1} has no name.`);
    } else {
      const key = name.toLowerCase();
      if (seen.has(key))
        add('conflict', 1, `duplicate-${e.id}`, `A entidade ${name} aparece mais de uma vez.`, `Entity ${name} appears more than once.`);
      seen.add(key);
      if (!e.fields.trim())
        add('missing', 1, `fields-${e.id}`, `A entidade ${name} está sem campos.`, `Entity ${name} has no fields.`);
    }
    new Set(relatedNames(e.relationships)).forEach((target) => {
      if (!known.has(normalizeName(target)))
        add('conflict', 1, `relation-${e.id}-${target}`, `${name || 'Uma entidade'} se relaciona com ${target}, que não foi definida.`, `${name || 'An entity'} relates to ${target}, which is not defined.`);
    });
  });
  if (!config.businessRules.trim())
    add('missing', 1, 'rules', 'Nenhuma regra de negócio informada.', 'No business rules provided.');

  // Layer 3 (irrelevant when no UI is delivered)
  if (facts.includeFrontend && !facts.isApiOnly) {
    const colors = [config.primaryColor, config.backgroundColor, config.cardColor];
    if (!colors.every(isHexColor)) {
      add('conflict', 2, 'hex', 'Há uma cor fora do formato #RRGGBB.', 'A color is not in #RRGGBB format.');
    } else if (
      Math.min(
        contrastRatio(config.primaryColor, config.backgroundColor),
        contrastRatio(config.primaryColor, config.cardColor)
      ) < 2
    ) {
      add('conflict', 2, 'contrast', 'A cor primária quase não se destaca do fundo ou dos cards.', 'The primary color barely stands out from the background or cards.');
    }
    // Layer 5
    if (config.standardPages.length === 0 && !config.customFlows.trim())
      add('missing', 4, 'screens', 'Nenhuma tela ou fluxo selecionado.', 'No screens or flows selected.');
    if (config.authType === 'Nenhuma' && config.standardPages.includes('Login / Registro'))
      add('conflict', 1, 'login-auth', 'A tela de Login está marcada, mas a autenticação está em Nenhuma.', 'The Login screen is selected, but authentication is set to None.');
  }

  // Layer 6
  if (facts.isApiOnly && !facts.includeBackend)
    add('conflict', 5, 'api-only-frontend', 'O escopo é só frontend, mas a Camada 1 está em Apenas API.', 'The scope is frontend only, but Layer 1 is set to API Only.');

  return issues.sort(
    (a, b) =>
      Number(a.severity === 'missing') - Number(b.severity === 'missing') ||
      a.layer - b.layer
  );
}
