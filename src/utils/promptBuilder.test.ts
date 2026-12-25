import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, DELIVERY_SCOPES } from '../constants/presets';
import type { SpringCakeConfig } from '../types/springcake';
import { buildPrompt } from './promptBuilder';

const [, BACKEND_ONLY, FRONTEND_ONLY] = DELIVERY_SCOPES.map((s) => s.value);
const build = (
  overrides: Partial<SpringCakeConfig>,
  language: 'pt' | 'en' = 'pt',
  format: 'markdown' | 'xml' = 'xml'
) => buildPrompt({ ...DEFAULT_CONFIG, ...overrides }, format, undefined, language);

describe.each(['pt', 'en'] as const)('buildPrompt (%s)', (lang) => {
  it('sends only backend sections for the backend scope, keeping user flows', () => {
    const prompt = build({ deliveryScope: BACKEND_ONLY, customFlows: 'FLOW-X' }, lang);
    expect(prompt).toContain('<backend_architecture>');
    expect(prompt).toContain('FLOW-X');
    expect(prompt).not.toContain('<frontend_and_design_system>');
    expect(prompt).not.toContain('<visual_assets_and_image_prompts>');
  });

  it('omits the backend section for the frontend scope', () => {
    const prompt = build({ deliveryScope: FRONTEND_ONLY }, lang);
    expect(prompt).not.toContain('<backend_architecture>');
    expect(prompt).toContain('<frontend_and_design_system>');
  });

  it('asks for no visual assets in API-only mode', () => {
    for (const { value } of DELIVERY_SCOPES) {
      const prompt = build(
        { frontendFramework: 'Nenhum (Apenas API)', deliveryScope: value },
        lang
      );
      expect(prompt).not.toContain('lucide');
      if (value !== FRONTEND_ONLY) expect(prompt).not.toContain('Midjourney');
    }
  });

  it('never points Angular projects to React libraries', () => {
    const prompt = build({ frontendFramework: 'Angular' }, lang);
    expect(prompt).toContain('@lucide/angular');
    expect(prompt).not.toMatch(/lucide-react|Radix|strokeWidth=\{/);
  });

  it('gives each frontend framework its own conventions', () => {
    const angular = build(
      { frontendFramework: 'Angular', styling: 'CSS Modules' },
      lang
    );
    expect(angular).toContain('proxy.conf.json');
    expect(angular).not.toMatch(/CSS Modules|module\.css|TanStack|use client/);

    const vite = build({ frontendFramework: 'React + Vite' }, lang);
    expect(vite).toContain('TanStack Query');
    expect(vite).not.toMatch(/proxy\.conf\.json|use client|spartan/);

    const next = build({ frontendFramework: 'Next.js (App Router)' }, lang);
    expect(next).toContain("'use client'");
    expect(next).not.toMatch(/proxy\.conf\.json|React Router|spartan/);
  });

  it('adapts transactions and slice tests to MongoDB', () => {
    const prompt = build(
      {
        database: 'MongoDB',
        testingStrategies: ['Slice Tests (@WebMvcTest / @DataJpaTest)'],
      },
      lang
    );
    expect(prompt).toContain('MongoTransactionManager');
    expect(prompt).toContain('@DataMongoTest');
    expect(prompt).not.toMatch(/Isolation\.|@DataJpaTest/);
  });

  it('does not invent an H2 container', () => {
    const prompt = build(
      { database: 'H2', testingStrategies: ['Integração (Testcontainers)'] },
      lang
    );
    expect(prompt).not.toContain('H2Container');
    expect(prompt).toContain('@SpringBootTest');
  });

  it('matches conventions to the Spring Boot version', () => {
    const boot4 = build({ springBootVersion: '4.2.1' }, lang);
    expect(boot4).toContain('spring-boot-starter-webmvc');
    expect(boot4).toContain('tools.jackson');

    const boot34 = build({ springBootVersion: '3.4.13' }, lang);
    expect(boot34).toContain('@MockitoBean');
    expect(boot34).not.toContain('tools.jackson');

    const boot2 = build({ springBootVersion: '2.7.18' }, lang);
    expect(boot2).toContain('javax.persistence');
    expect(boot2).not.toMatch(/spring\.threads\.virtual|problemdetails\.enabled/);
  });

  it('numbers markdown sections sequentially', () => {
    const prompt = build({ deliveryScope: BACKEND_ONLY }, lang, 'markdown');
    const steps = [...prompt.matchAll(/^## (\d+)\./gm)].map((m) => Number(m[1]));
    expect(steps).toEqual(steps.map((_, i) => i + 1));
  });

  it('ignores manual asset choices in automatic mode', () => {
    const manualChoices = {
      iconLibrary: 'Tabler',
      photoSource: 'Sem fotos',
      useInlineSvg: false,
      useImagePrompts: false,
      customAssetRules: 'RULE-X',
    } as const;
    expect(build(manualChoices, lang)).toBe(build({}, lang));
    // Switching to manual starts from the same rules
    expect(build({ assetRulesMode: 'Manual' }, lang)).toBe(build({}, lang));
  });

  it('applies manual asset choices in every scope and execution mode', () => {
    const config: SpringCakeConfig = {
      ...DEFAULT_CONFIG,
      assetRulesMode: 'Manual',
      iconLibrary: 'Phosphor',
      photoSource: 'Arquivos locais',
      useInlineSvg: false,
      useImagePrompts: false,
      customAssetRules: 'RULE-X',
    };
    const prompts = [
      ...DELIVERY_SCOPES.filter((s) => s.value !== BACKEND_ONLY).map((s) =>
        buildPrompt({ ...config, deliveryScope: s.value }, 'xml', undefined, lang)
      ),
      buildPrompt(config, 'xml', 'Camada 2: Design & Frontend', lang),
      buildPrompt(config, 'xml', 'Camada 3: Assets & Prompts de Imagem', lang),
    ];
    for (const prompt of prompts) {
      expect(prompt).toContain('@phosphor-icons/react');
      expect(prompt).toContain('RULE-X');
      expect(prompt).not.toMatch(/lucide|Unsplash|Midjourney|inline SVG|SVGs? inline/i);
    }
    expect(build({ ...config, frontendFramework: 'Angular' }, lang)).toContain(
      '@ng-icons/phosphor-icons'
    );
  });
});
