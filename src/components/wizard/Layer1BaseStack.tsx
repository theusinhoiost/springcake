import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { TESTING_STRATEGIES } from '../../constants/presets';
import { translateOption } from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { stylingLabel } from '../../utils/frontendRules';
import { resolveCoordinates } from '../../utils/initializr';
import { DependencyPicker } from './DependencyPicker';
import {
  CheckboxCard,
  FieldLabel,
  inputClassName,
  SectionCard,
  SegmentedControl,
  ToggleSwitch,
} from '../ui/FormControls';

const JAVA_PRESETS = ['17', '21', '25'] as const;
const BOOT_PRESETS = ['3.5', '4.1', '4.2'] as const;

export function Layer1BaseStack() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const toggleTestingStrategy = useSpringCakeStore(
    (s) => s.toggleTestingStrategy
  );
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';
  const optLabel = (v: string) => translateOption(v, language);

  const [customJavaOpen, setCustomJavaOpen] = useState(
    () => !JAVA_PRESETS.includes(config.javaVersion as (typeof JAVA_PRESETS)[number])
  );
  const [customBootOpen, setCustomBootOpen] = useState(
    () =>
      !BOOT_PRESETS.includes(
        config.springBootVersion as (typeof BOOT_PRESETS)[number]
      )
  );

  const isJavaCustom =
    customJavaOpen ||
    !JAVA_PRESETS.includes(config.javaVersion as (typeof JAVA_PRESETS)[number]);
  const isBootCustom =
    customBootOpen ||
    !BOOT_PRESETS.includes(
      config.springBootVersion as (typeof BOOT_PRESETS)[number]
    );

  const derived = resolveCoordinates({
    ...config,
    artifactId: '',
    packageName: '',
  });

  const isApiOnly = config.frontendFramework === 'Nenhum (Apenas API)';
  const isReact = !isApiOnly && config.frontendFramework !== 'Angular';

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Project Identity' : 'Identidade do Projeto'}
        description={
          en
            ? 'Define the core context that guides domain modeling and package naming.'
            : 'Defina o contexto principal que orientará o domínio e a nomenclatura dos pacotes.'
        }
      >
        <div>
          <FieldLabel
            htmlFor="project-name"
            label={en ? 'Project Name' : 'Nome do Projeto'}
            hint={en ? 'e.g. VelvetCart, PulseCRM' : 'Ex.: VelvetCart, PulseCRM'}
          />
          <input
            id="project-name"
            type="text"
            value={config.projectName}
            onChange={(e) => updateConfig('projectName', e.target.value)}
            placeholder={en ? 'e.g. FinFlow Ledger' : 'Ex.: FinFlow Ledger'}
            className={inputClassName}
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="project-desc"
            label={en ? 'Short Description' : 'Descrição Curta'}
            hint={
              en
                ? 'Goal, target audience, and value proposition'
                : 'Objetivo, público-alvo e proposta de valor'
            }
          />
          <textarea
            id="project-desc"
            rows={3}
            value={config.projectDescription}
            onChange={(e) => updateConfig('projectDescription', e.target.value)}
            placeholder={
              en
                ? 'Describe the problem the system solves, main users, and core flows...'
                : 'Descreva o problema que o sistema resolve, principais usuários e fluxos centrais...'
            }
            className={`${inputClassName} resize-none leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              ['groupId', 'Group', 'com.app'],
              ['artifactId', 'Artifact', derived.artifactId],
              ['packageName', en ? 'Package' : 'Pacote', derived.packageName],
            ] as const
          ).map(([key, label, placeholder]) => (
            <div key={key}>
              <FieldLabel
                htmlFor={key}
                label={label}
                hint={
                  config[key].trim() ? undefined : en ? 'Automatic' : 'Automático'
                }
              />
              <input
                id={key}
                type="text"
                spellCheck={false}
                value={config[key]}
                onChange={(e) => updateConfig(key, e.target.value)}
                placeholder={placeholder}
                className={`${inputClassName} font-mono text-[11px]`}
              />
            </div>
          ))}
          <div>
            <FieldLabel label={en ? 'Packaging' : 'Empacotamento'} />
            <SegmentedControl
              options={['Jar', 'War'] as const}
              value={config.packaging}
              onChange={(v) => updateConfig('packaging', v)}
              columns={2}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Frontend"
        description={
          en
            ? 'Choose the web framework and styling approach.'
            : 'Escolha o framework web e a abordagem de estilização.'
        }
      >
        <div>
          <FieldLabel label="Framework" />
          <SegmentedControl
            options={['React', 'Angular', 'Nenhum (Apenas API)'] as const}
            value={isReact ? 'React' : config.frontendFramework}
            onChange={(v) => {
              if (v !== 'React') updateConfig('frontendFramework', v);
              else if (!isReact)
                updateConfig('frontendFramework', 'Next.js (App Router)');
            }}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>

        {isReact && (
          <div>
            <FieldLabel label={en ? 'React setup' : 'Base do React'} />
            <SegmentedControl
              options={['Next.js (App Router)', 'React + Vite'] as const}
              value={config.frontendFramework}
              onChange={(v) => updateConfig('frontendFramework', v)}
              columns={2}
            />
          </div>
        )}

        <div className={isApiOnly ? 'pointer-events-none opacity-45' : ''}>
          <FieldLabel
            label={en ? 'Styling' : 'Estilização'}
            hint={
              isApiOnly
                ? en
                  ? 'Disabled in API Only mode'
                  : 'Desabilitado em modo Apenas API'
                : undefined
            }
          />
          <SegmentedControl
            options={['Tailwind CSS + shadcn/ui', 'CSS Modules'] as const}
            value={config.styling}
            onChange={(v) => updateConfig('styling', v)}
            columns={2}
            getOptionLabel={(v) =>
              stylingLabel(config.frontendFramework, v, language)
            }
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Backend Spring Boot"
        description={
          en
            ? 'Versions, build tool, persistence, migrations, and caching.'
            : 'Versões, ferramenta de build, persistência, migrations e cache.'
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Versão Java + Outra */}
          <div>
            <FieldLabel label={en ? 'Java Version' : 'Versão Java'} />
            <div className="grid grid-cols-4 gap-1.5">
              {JAVA_PRESETS.map((preset) => {
                const active = !isJavaCustom && config.javaVersion === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setCustomJavaOpen(false);
                      updateConfig('javaVersion', preset);
                    }}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-[0_0_0_1px_rgba(99,102,241,0.2)] dark:border-indigo-500/80 dark:bg-indigo-500/15 dark:text-indigo-200 dark:shadow-[0_0_0_1px_rgba(99,102,241,0.25)]'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#09090B]/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCustomJavaOpen(true)}
                className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-all ${
                  isJavaCustom
                    ? 'border-amber-500/70 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#09090B]/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {en ? 'Other' : 'Outra'}
              </button>
            </div>
            {isJavaCustom && (
              <div className="mt-2 space-y-1">
                <input
                  type="text"
                  value={config.javaVersion}
                  onChange={(e) => updateConfig('javaVersion', e.target.value)}
                  placeholder={en ? 'e.g. 11, 24, 26...' : 'Ex.: 11, 24, 26...'}
                  className={`${inputClassName} font-mono text-[11px]`}
                />
                <p className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400/90">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  {en
                    ? 'Custom version at your own risk.'
                    : 'Versão customizada por sua conta e risco.'}
                </p>
              </div>
            )}
          </div>

          {/* Spring Boot + Outra */}
          <div>
            <FieldLabel label="Spring Boot" />
            <div className="grid grid-cols-4 gap-1.5">
              {BOOT_PRESETS.map((preset) => {
                const active =
                  !isBootCustom && config.springBootVersion === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setCustomBootOpen(false);
                      updateConfig('springBootVersion', preset);
                    }}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-[0_0_0_1px_rgba(99,102,241,0.2)] dark:border-indigo-500/80 dark:bg-indigo-500/15 dark:text-indigo-200 dark:shadow-[0_0_0_1px_rgba(99,102,241,0.25)]'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#09090B]/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCustomBootOpen(true)}
                className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-all ${
                  isBootCustom
                    ? 'border-amber-500/70 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#09090B]/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {en ? 'Other' : 'Outra'}
              </button>
            </div>
            {isBootCustom && (
              <div className="mt-2 space-y-1">
                <input
                  type="text"
                  value={config.springBootVersion}
                  onChange={(e) =>
                    updateConfig('springBootVersion', e.target.value)
                  }
                  placeholder={
                    en
                      ? 'e.g. 3.4.13, 4.0.11, 2.7.18...'
                      : 'Ex.: 3.4.13, 4.0.11, 2.7.18...'
                  }
                  className={`${inputClassName} font-mono text-[11px]`}
                />
                <p className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400/90">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  {en
                    ? 'Custom version at your own risk.'
                    : 'Versão customizada por sua conta e risco.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Build Tool + Versão Customizada Opcional */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel label="Build" />
            <SegmentedControl
              options={['Maven', 'Gradle'] as const}
              value={config.buildTool}
              onChange={(v) => updateConfig('buildTool', v)}
              columns={2}
            />
          </div>
          <div>
            <FieldLabel
              htmlFor="build-tool-version"
              label={
                en
                  ? `${config.buildTool} Version (Optional)`
                  : `Versão do ${config.buildTool} (Opcional)`
              }
              hint={en ? 'At your own risk' : 'Por conta e risco'}
            />
            <input
              id="build-tool-version"
              type="text"
              value={config.buildToolVersion}
              onChange={(e) => updateConfig('buildToolVersion', e.target.value)}
              placeholder={
                config.buildTool === 'Maven'
                  ? en
                    ? 'Default (wrapper) or e.g. 3.9.9, 4.0.0-rc'
                    : 'Padrão (wrapper) ou ex.: 3.9.9, 4.0.0-rc'
                  : en
                    ? 'Default (wrapper) or e.g. 8.12, 9.0'
                    : 'Padrão (wrapper) ou ex.: 8.12, 9.0'
              }
              className={`${inputClassName} font-mono text-[11px]`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel label={en ? 'Database' : 'Banco de Dados'} />
            <SegmentedControl
              options={['PostgreSQL', 'MySQL', 'MongoDB', 'H2'] as const}
              value={config.database}
              onChange={(v) => updateConfig('database', v)}
              columns={2}
            />
          </div>
          <div>
            <FieldLabel label="Migrations" />
            <SegmentedControl
              options={['Flyway', 'Liquibase', 'Nenhuma'] as const}
              value={config.migrations}
              onChange={(v) => updateConfig('migrations', v)}
              columns={3}
              getOptionLabel={optLabel}
            />
          </div>
        </div>

        <div>
          <FieldLabel
            label={en ? 'Cache System' : 'Sistema de Cache'}
            hint={
              en
                ? 'Applies @EnableCaching, TTLs, and invalidation'
                : 'Aplica @EnableCaching, TTLs e invalidação'
            }
          />
          <SegmentedControl
            options={[
              'Nenhum',
              'Caffeine (In-Memory)',
              'Redis (Distribuído)',
            ] as const}
            value={config.cacheStrategy}
            onChange={(v) => updateConfig('cacheStrategy', v)}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={
          en
            ? 'Architecture, ACID, Errors & Swagger'
            : 'Arquitetura, ACID, Erros & Swagger'
        }
        description={
          en
            ? 'Each choice generates explicit architectural rules in the prompt.'
            : 'Cada decisão gera regras arquiteturais explícitas no prompt.'
        }
      >
        <div>
          <FieldLabel label={en ? 'Backend Architecture' : 'Arquitetura Backend'} />
          <SegmentedControl
            options={[
              'Camadas Tradicionais',
              'Hexagonal',
              'Clean Architecture',
            ] as const}
            value={config.architecture}
            onChange={(v) => updateConfig('architecture', v)}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>

        <div>
          <FieldLabel
            label={en ? 'Global Error Handling' : 'Tratamento Global de Erros'}
            hint={
              en
                ? 'Standardized HTTP 4xx/5xx responses'
                : 'Padronização de respostas HTTP 4xx/5xx'
            }
          />
          <SegmentedControl
            options={[
              'ProblemDetail (RFC 7807)',
              'Envelope JSON Customizado',
              'Padrão Spring',
            ] as const}
            value={config.errorHandlingStrategy}
            onChange={(v) => updateConfig('errorHandlingStrategy', v)}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>

        <div>
          <FieldLabel
            label={
              en
                ? 'Transactional Isolation Level (ACID)'
                : 'Nível de Isolamento Transacional (ACID)'
            }
            hint={
              config.database === 'MongoDB'
                ? en
                  ? 'Not applicable to MongoDB'
                  : 'Não se aplica ao MongoDB'
                : en
                ? 'Sets Isolation.* on critical operations'
                : 'Define Isolation.* em operações críticas'
            }
          />
          <SegmentedControl
            options={[
              'Padrão do Banco',
              'READ_COMMITTED',
              'REPEATABLE_READ',
              'SERIALIZABLE',
            ] as const}
            value={config.isolationLevel}
            onChange={(v) => updateConfig('isolationLevel', v)}
            columns={2}
            getOptionLabel={optLabel}
          />
        </div>

        <div className="space-y-2 pt-1">
          <ToggleSwitch
            label={
              en
                ? 'Strict ACID Guarantees & Optimistic Locking (@Version)'
                : 'Garantias ACID Estritas & Lock Otimista (@Version)'
            }
            description={
              en
                ? 'Enforces @Transactional(readOnly = true) on reads, rollbackFor = Exception.class, and concurrency control.'
                : 'Exige @Transactional(readOnly = true) em leituras, rollbackFor = Exception.class e controle de concorrência.'
            }
            checked={config.acidStrictMode}
            onChange={(v) => updateConfig('acidStrictMode', v)}
          />
          <ToggleSwitch
            label={
              en
                ? 'OpenAPI 3 / Swagger UI Documentation'
                : 'Documentação OpenAPI 3 / Swagger UI'
            }
            description={
              en
                ? 'Adds Springdoc OpenAPI, /swagger-ui.html, @Operation/@Tag annotations, and Bearer JWT scheme.'
                : 'Adiciona Springdoc OpenAPI, /swagger-ui.html, anotações @Operation/@Tag e esquema Bearer JWT.'
            }
            checked={config.useSwagger}
            onChange={(v) => updateConfig('useSwagger', v)}
          />
          <ToggleSwitch
            label={
              en
                ? 'Use Java Records for DTOs'
                : 'Usar Java Records nos DTOs'
            }
            description={
              en
                ? 'Enforces immutable public records with Jakarta Bean Validation (@Valid) in Controllers.'
                : 'Exige public record imutável com Jakarta Bean Validation (@Valid) nos Controllers.'
            }
            checked={config.useJavaRecords}
            onChange={(v) => updateConfig('useJavaRecords', v)}
          />
          <ToggleSwitch
            label={en ? 'Use Lombok' : 'Usar Lombok'}
            description={
              en
                ? 'Injection via @RequiredArgsConstructor and protection against @Data on JPA entities.'
                : 'Injeção via @RequiredArgsConstructor e proteção contra @Data em entidades JPA.'
            }
            checked={config.useLombok}
            onChange={(v) => updateConfig('useLombok', v)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={
          en
            ? 'Testing, Observability & CI/CD'
            : 'Testes, Observabilidade & CI/CD'
        }
        description={
          en
            ? 'Configure test coverage, Prometheus/Grafana stack, and deploy automation.'
            : 'Configure cobertura de testes, stack Prometheus/Grafana e automação de deploy.'
        }
      >
        <div>
          <FieldLabel
            label={en ? 'Automated Testing' : 'Testes Automatizados'}
            hint={
              en
                ? 'Select one or more testing levels'
                : 'Selecione um ou mais níveis de teste'
            }
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TESTING_STRATEGIES.map((strategy) => (
              <CheckboxCard
                key={strategy}
                label={optLabel(strategy)}
                checked={config.testingStrategies.includes(strategy)}
                onToggle={() => toggleTestingStrategy(strategy)}
              />
            ))}
          </div>
        </div>

        <div>
          <FieldLabel
            label={
              en ? 'Observability & Metrics' : 'Observabilidade & Métricas'
            }
            hint="Actuator, Micrometer, Prometheus, Grafana & OTel"
          />
          <SegmentedControl
            options={[
              'Nenhuma',
              'Actuator + Micrometer',
              'Prometheus + Grafana',
              'Prometheus + Grafana + OpenTelemetry',
            ] as const}
            value={config.observability}
            onChange={(v) => updateConfig('observability', v)}
            columns={2}
            getOptionLabel={optLabel}
          />
        </div>

        <div>
          <FieldLabel label={en ? 'CI/CD Pipeline' : 'Pipeline de CI/CD'} />
          <SegmentedControl
            options={['Nenhum', 'GitHub Actions', 'GitLab CI'] as const}
            value={config.cicdPipeline}
            onChange={(v) => updateConfig('cicdPipeline', v)}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>

        <ToggleSwitch
          label={
            en
              ? 'Generate Multi-Stage Dockerfile + Docker Compose'
              : 'Gerar Dockerfile Multi-Stage + Docker Compose'
          }
          description={
            en
              ? 'Automatically orchestrates App + Database + Redis + Prometheus/Grafana as selected.'
              : 'Orquestra automaticamente App + Banco + Redis + Prometheus/Grafana conforme selecionados.'
          }
          checked={config.includeDockerCompose}
          onChange={(v) => updateConfig('includeDockerCompose', v)}
        />
      </SectionCard>

      <DependencyPicker />
    </div>
  );
}
