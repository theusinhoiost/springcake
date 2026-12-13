import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { TESTING_STRATEGIES } from '../../constants/presets';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import {
  CheckboxCard,
  FieldLabel,
  inputClassName,
  SectionCard,
  SegmentedControl,
  ToggleSwitch,
} from '../ui/FormControls';

const JAVA_PRESETS = ['17', '21'] as const;
const BOOT_PRESETS = ['3.3', '3.4'] as const;

export function Layer1BaseStack() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const toggleTestingStrategy = useSpringCakeStore(
    (s) => s.toggleTestingStrategy
  );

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

  const isApiOnly = config.frontendFramework === 'Nenhum (Apenas API)';

  return (
    <div className="space-y-4">
      <SectionCard
        title="Identidade do Projeto"
        description="Defina o contexto principal que orientará o domínio e a nomenclatura dos pacotes."
      >
        <div>
          <FieldLabel
            htmlFor="project-name"
            label="Nome do Projeto"
            hint="Ex.: VelvetCart, PulseCRM"
          />
          <input
            id="project-name"
            type="text"
            value={config.projectName}
            onChange={(e) => updateConfig('projectName', e.target.value)}
            placeholder="Ex.: FinFlow Ledger"
            className={inputClassName}
          />
        </div>

        <div>
          <FieldLabel
            htmlFor="project-desc"
            label="Descrição Curta"
            hint="Objetivo, público-alvo e proposta de valor"
          />
          <textarea
            id="project-desc"
            rows={3}
            value={config.projectDescription}
            onChange={(e) => updateConfig('projectDescription', e.target.value)}
            placeholder="Descreva o problema que o sistema resolve, principais usuários e fluxos centrais..."
            className={`${inputClassName} resize-none leading-relaxed`}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Backend Spring Boot"
        description="Versões, ferramenta de build, persistência, migrations e cache."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Versão Java + Outra */}
          <div>
            <FieldLabel label="Versão Java" />
            <div className="grid grid-cols-3 gap-1.5">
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
                Outra
              </button>
            </div>
            {isJavaCustom && (
              <div className="mt-2 space-y-1">
                <input
                  type="text"
                  value={config.javaVersion}
                  onChange={(e) => updateConfig('javaVersion', e.target.value)}
                  placeholder="Ex.: 23, 24, 25, 11..."
                  className={`${inputClassName} font-mono text-[11px]`}
                />
                <p className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400/90">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  Versão customizada por sua conta e risco.
                </p>
              </div>
            )}
          </div>

          {/* Spring Boot + Outra */}
          <div>
            <FieldLabel label="Spring Boot" />
            <div className="grid grid-cols-3 gap-1.5">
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
                Outra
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
                  placeholder="Ex.: 3.5.0, 4.0.0-M1, 2.7.18..."
                  className={`${inputClassName} font-mono text-[11px]`}
                />
                <p className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400/90">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  Versão customizada por sua conta e risco.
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
              label={`Versão do ${config.buildTool} (Opcional)`}
              hint="Por conta e risco"
            />
            <input
              id="build-tool-version"
              type="text"
              value={config.buildToolVersion}
              onChange={(e) => updateConfig('buildToolVersion', e.target.value)}
              placeholder={
                config.buildTool === 'Maven'
                  ? 'Padrão (wrapper) ou ex.: 3.9.9, 4.0.0-rc'
                  : 'Padrão (wrapper) ou ex.: 8.12, 9.0'
              }
              className={`${inputClassName} font-mono text-[11px]`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel label="Banco de Dados" />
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
            />
          </div>
        </div>

        <div>
          <FieldLabel
            label="Sistema de Cache"
            hint="Aplica @EnableCaching, TTLs e invalidação"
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
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Arquitetura, ACID, Erros & Swagger"
        description="Cada decisão gera regras arquiteturais explícitas no prompt."
      >
        <div>
          <FieldLabel label="Arquitetura Backend" />
          <SegmentedControl
            options={[
              'Camadas Tradicionais',
              'Hexagonal',
              'Clean Architecture',
            ] as const}
            value={config.architecture}
            onChange={(v) => updateConfig('architecture', v)}
            columns={3}
          />
        </div>

        <div>
          <FieldLabel
            label="Tratamento Global de Erros"
            hint="Padronização de respostas HTTP 4xx/5xx"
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
          />
        </div>

        <div>
          <FieldLabel
            label="Nível de Isolamento Transacional (ACID)"
            hint="Define Isolation.* em operações críticas"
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
          />
        </div>

        <div className="space-y-2 pt-1">
          <ToggleSwitch
            label="Garantias ACID Estritas & Lock Otimista (@Version)"
            description="Exige @Transactional(readOnly = true) em leituras, rollbackFor = Exception.class e controle de concorrência."
            checked={config.acidStrictMode}
            onChange={(v) => updateConfig('acidStrictMode', v)}
          />
          <ToggleSwitch
            label="Documentação OpenAPI 3 / Swagger UI"
            description="Adiciona Springdoc OpenAPI, /swagger-ui.html, anotações @Operation/@Tag e esquema Bearer JWT."
            checked={config.useSwagger}
            onChange={(v) => updateConfig('useSwagger', v)}
          />
          <ToggleSwitch
            label="Usar Java Records nos DTOs"
            description="Exige public record imutável com Jakarta Bean Validation (@Valid) nos Controllers."
            checked={config.useJavaRecords}
            onChange={(v) => updateConfig('useJavaRecords', v)}
          />
          <ToggleSwitch
            label="Usar Lombok"
            description="Injeção via @RequiredArgsConstructor e proteção contra @Data em entidades JPA."
            checked={config.useLombok}
            onChange={(v) => updateConfig('useLombok', v)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Testes, Observabilidade & CI/CD"
        description="Configure cobertura de testes, stack Prometheus/Grafana e automação de deploy."
      >
        <div>
          <FieldLabel
            label="Testes Automatizados"
            hint="Selecione um ou mais níveis de teste"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TESTING_STRATEGIES.map((strategy) => (
              <CheckboxCard
                key={strategy}
                label={strategy}
                checked={config.testingStrategies.includes(strategy)}
                onToggle={() => toggleTestingStrategy(strategy)}
              />
            ))}
          </div>
        </div>

        <div>
          <FieldLabel
            label="Observabilidade & Métricas"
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
          />
        </div>

        <div>
          <FieldLabel label="Pipeline de CI/CD" />
          <SegmentedControl
            options={['Nenhum', 'GitHub Actions', 'GitLab CI'] as const}
            value={config.cicdPipeline}
            onChange={(v) => updateConfig('cicdPipeline', v)}
            columns={3}
          />
        </div>

        <ToggleSwitch
          label="Gerar Dockerfile Multi-Stage + Docker Compose"
          description="Orquestra automaticamente App + Banco + Redis + Prometheus/Grafana conforme selecionados."
          checked={config.includeDockerCompose}
          onChange={(v) => updateConfig('includeDockerCompose', v)}
        />
      </SectionCard>

      <SectionCard
        title="Frontend"
        description="Escolha o framework web e a abordagem de estilização."
      >
        <div>
          <FieldLabel label="Framework" />
          <SegmentedControl
            options={[
              'Next.js (App Router)',
              'React + Vite',
              'Angular',
              'Nenhum (Apenas API)',
            ] as const}
            value={config.frontendFramework}
            onChange={(v) => updateConfig('frontendFramework', v)}
            columns={2}
          />
        </div>

        <div className={isApiOnly ? 'pointer-events-none opacity-45' : ''}>
          <FieldLabel
            label="Estilização"
            hint={isApiOnly ? 'Desabilitado em modo Apenas API' : undefined}
          />
          <SegmentedControl
            options={['Tailwind CSS + shadcn/ui', 'CSS Modules'] as const}
            value={config.styling}
            onChange={(v) => updateConfig('styling', v)}
            columns={2}
          />
        </div>
      </SectionCard>
    </div>
  );
}
