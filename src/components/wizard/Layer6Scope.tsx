import { AlertTriangle, Check } from 'lucide-react';
import { DELIVERY_SCOPES, PROJECT_DOCS } from '../../constants/presets';
import { getDeliveryScopeText } from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { CheckboxCard, SectionCard } from '../ui/FormControls';

export function Layer6Scope() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';

  const conflictingScope =
    config.frontendFramework === 'Nenhum (Apenas API)' &&
    config.deliveryScope.startsWith('Apenas Frontend');

  const docSubtitles = {
    README: en ? 'How to run, test, and configure' : 'Como rodar, testar e configurar',
    CHANGELOG: en ? 'Version history' : 'Histórico de versões',
    ROADMAP: en ? 'Next steps in phases' : 'Próximos passos em fases',
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Final Delivery Scope' : 'Escopo Final de Entrega'}
        description={
          en
            ? 'Choose exactly what the AI should deliver when given the generated prompt.'
            : 'Escolha exatamente o que a IA deve entregar ao receber o prompt gerado.'
        }
      >
        {conflictingScope && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {en
              ? 'Layer 1 is set to API Only, which conflicts with a frontend-only delivery. Choose a frontend framework or another scope.'
              : 'A Camada 1 está em Apenas API, o que conflita com uma entrega só de frontend. Escolha um framework de frontend ou outro escopo.'}
          </div>
        )}
        <div className="space-y-2.5">
          {DELIVERY_SCOPES.map((item) => {
            const active = config.deliveryScope === item.value;
            const label = getDeliveryScopeText(
              item.value,
              item.title,
              item.subtitle,
              language
            );
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => updateConfig('deliveryScope', item.value)}
                className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#6366F1] bg-indigo-50 ring-1 ring-indigo-500/30 dark:bg-indigo-500/15'
                    : 'border-zinc-200 bg-zinc-50/70 hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#09090B]/70 dark:hover:border-zinc-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {label.title}
                  </div>
                  <div className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {label.subtitle}
                  </div>
                </div>
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-[#6366F1] bg-[#6366F1] text-white'
                      : 'border-zinc-300 dark:border-zinc-600'
                  }`}
                >
                  {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard
        title={en ? 'Project Documentation' : 'Documentação do Projeto'}
        description={
          en
            ? 'Files the AI should write along with the code.'
            : 'Arquivos que a IA deve escrever junto com o código.'
        }
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {PROJECT_DOCS.map((doc) => (
            <CheckboxCard
              key={doc}
              label={`${doc}.md`}
              subtitle={docSubtitles[doc]}
              checked={config.projectDocs.includes(doc)}
              onToggle={() =>
                updateConfig(
                  'projectDocs',
                  PROJECT_DOCS.filter(
                    (d) => config.projectDocs.includes(d) !== (d === doc)
                  )
                )
              }
            />
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
