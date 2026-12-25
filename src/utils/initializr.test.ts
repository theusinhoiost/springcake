import { describe, expect, it } from 'vitest';
import { DEPENDENCIES } from '../constants/dependencies';
import { DEFAULT_CONFIG, ECOMMERCE_EXAMPLE_CONFIG } from '../constants/presets';
import type { SpringCakeConfig } from '../types/springcake';
import { automaticDependencies, initializrUrl, resolveCoordinates } from './initializr';
import { buildPrompt } from './promptBuilder';
import { reviewConfig } from './reviewConfig';

const cfg = (o: Partial<SpringCakeConfig>) => ({ ...ECOMMERCE_EXAMPLE_CONFIG, ...o });
const paramsOf = (config: SpringCakeConfig) => {
  const result = initializrUrl(config);
  if (!result.ok) throw new Error(result.reason);
  return new URL(result.url).searchParams;
};

describe('coordinates', () => {
  it('derives blanks from the project name', () => {
    expect(resolveCoordinates(cfg({ projectName: 'Gestão 360' }))).toEqual({
      groupId: 'com.app',
      artifactId: 'gestao-360',
      packageName: 'com.app.gestao360',
    });
    expect(resolveCoordinates(cfg({ projectName: '99 Taxi' })).packageName).toBe(
      'com.app.app99taxi'
    );
  });

  it('uses explicit values in the prompt and flags invalid ones', () => {
    const config = cfg({ groupId: 'br.com.acme', packageName: 'br.com.acme.loja' });
    expect(buildPrompt(config, 'xml')).toContain('br.com.acme.loja');
    const bad = cfg({ groupId: 'com.Acme-x' });
    expect(initializrUrl(bad)).toEqual({ ok: false, reason: 'coordinates' });
    expect(reviewConfig(bad, 'en').map((i) => i.id)).toEqual(['coordinates-com.Acme-x']);
  });
});

describe('initializr', () => {
  it('maps wizard choices to dependencies without private content', () => {
    const params = paramsOf(cfg({ extraDependencies: ['kafka'] }));
    expect(params.get('dependencies')?.split(',')).toEqual([
      'web', 'validation', 'data-jpa', 'postgresql', 'flyway', 'security', 'lombok',
      'cache', 'data-redis', 'actuator', 'prometheus', 'testcontainers', 'kafka',
    ]);
    const { url } = initializrUrl(cfg({ projectDescription: 'SECRET' })) as { url: string };
    expect(url).not.toMatch(/SECRET|Pedido|estoque/);
  });

  it('does not mix SQL dependencies into MongoDB projects', () => {
    const deps = automaticDependencies(cfg({ database: 'MongoDB' }));
    expect(deps).toContain('data-mongodb');
    expect(deps).not.toEqual(expect.arrayContaining(['data-jpa']));
    expect(deps).not.toEqual(expect.arrayContaining(['flyway']));
  });

  it('is unavailable for versions start.spring.io rejects', () => {
    for (const o of [{ springBootVersion: '3.5' }, { javaVersion: '11' }, { springBootVersion: '4.x' }]) {
      expect(initializrUrl(cfg(o))).toEqual({ ok: false, reason: 'version' });
    }
  });
});

describe.each(['pt', 'en'] as const)('project prompt rules (%s)', (lang) => {
  const prompt = (o: Partial<SpringCakeConfig>) =>
    buildPrompt({ ...DEFAULT_CONFIG, ...o }, 'xml', undefined, lang);

  it('adds a usage rule and container for each extra dependency', () => {
    const text = prompt({ extraDependencies: DEPENDENCIES.map((d) => d.id) });
    for (const d of DEPENDENCIES) {
      expect(text).toContain(`**${d.name}:** ${d[lang]}`);
      if (d.container) expect(text).toContain(d.container);
    }
  });

  it('only mentions the base project when it can exist', () => {
    const marker = 'Spring Initializr';
    expect(prompt({})).not.toContain(marker);
    expect(prompt({ useStarterProject: true })).toContain(marker);
    expect(prompt({ useStarterProject: true, springBootVersion: '3.5' })).not.toContain(marker);
  });

  it('requests only the selected documents', () => {
    const text = prompt({ projectDocs: ['CHANGELOG', 'ROADMAP'] });
    expect(text).toContain('CHANGELOG.md');
    expect(text).toContain('ROADMAP.md');
    expect(text).not.toContain('README.md');
    expect(prompt({ projectDocs: [] })).not.toMatch(/(README|CHANGELOG|ROADMAP)\.md/);
  });
});

it('flags PGvector without PostgreSQL', () => {
  const issues = reviewConfig(
    cfg({ database: 'MySQL', extraDependencies: ['spring-ai-vectordb-pgvector'] }),
    'pt'
  );
  expect(issues.map((i) => i.id)).toEqual(['pgvector']);
});
