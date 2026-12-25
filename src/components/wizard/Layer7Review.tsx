import { AlertTriangle, ArrowRight, CheckCircle2, CircleDashed } from 'lucide-react';
import {
  getDeliveryScopeText,
  getWizardLayersMeta,
  translateOption,
} from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import type { WizardLayerId } from '../../types/springcake';
import { reviewConfig } from '../../utils/reviewConfig';
import { SectionCard } from '../ui/FormControls';
import { StarterDownload } from '../ui/StarterDownload';

export function Layer7Review() {
  const config = useSpringCakeStore((s) => s.config);
  const setActiveLayer = useSpringCakeStore((s) => s.setActiveLayer);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';
  const t = (v: string) => translateOption(v, language);

  const layers = getWizardLayersMeta(language);
  const issues = reviewConfig(config, language);
  const conflicts = issues.filter((i) => i.severity === 'conflict').length;
  const entityNames = config.entities.map((e) => e.name.trim()).filter(Boolean);
  const none = en ? 'None' : 'Nenhum';

  const summary: { layer: WizardLayerId; lines: string[] }[] = [
    {
      layer: 0,
      lines: [
        config.projectName.trim() || (en ? 'Unnamed project' : 'Projeto sem nome'),
        `Java ${config.javaVersion} · Spring Boot ${config.springBootVersion} · ${config.buildTool} · ${config.database}`,
        `${t(config.architecture)} · ${t(config.frontendFramework)}`,
        `${en ? 'Extra dependencies' : 'Dependências extras'}: ${config.extraDependencies.join(', ') || none}`,
      ],
    },
    {
      layer: 1,
      lines: [
        `${en ? 'Entities' : 'Entidades'}: ${entityNames.join(', ') || none}`,
        `${en ? 'Authentication' : 'Autenticação'}: ${t(config.authType)}`,
      ],
    },
    {
      layer: 2,
      lines: [
        `${config.fontFamily} · ${t(config.borderStyle)} · ${t(config.layoutStyle)}`,
      ],
    },
    {
      layer: 3,
      lines: [
        t(config.imageStyle),
        config.requiredAssets.map(t).join(', ') || none,
        `${en ? 'Guidelines' : 'Diretrizes'}: ${t(config.assetRulesMode)}`,
      ],
    },
    { layer: 4, lines: [config.standardPages.map(t).join(', ') || none] },
    {
      layer: 5,
      lines: [getDeliveryScopeText(config.deliveryScope, config.deliveryScope.split(' (')[0], '', language).title,
        `${en ? 'Documentation' : 'Documentação'}: ${config.projectDocs.join(', ') || none}`,
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Checks' : 'Verificações'}
        description={
          en
            ? 'Click an item to go to the layer that fixes it.'
            : 'Clique em um item para ir à camada que o resolve.'
        }
      >
        {issues.length === 0 ? (
          <p className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {en
              ? 'No gaps or conflicts found. The prompt is ready to use.'
              : 'Nenhuma lacuna ou conflito encontrado. O prompt está pronto para uso.'}
          </p>
        ) : (
          <>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {en
                ? `Conflicts: ${conflicts} · Gaps: ${issues.length - conflicts}. Gaps are optional: the AI will fill them in on its own.`
                : `Conflitos: ${conflicts} · Lacunas: ${issues.length - conflicts}. Lacunas são opcionais: a IA preenche por conta própria.`}
            </p>
            <ul className="space-y-1.5">
              {issues.map((issue) => (
                <li key={issue.id}>
                  <button
                    type="button"
                    onClick={() => setActiveLayer(issue.layer)}
                    className="flex w-full items-start gap-2.5 rounded-md border border-zinc-200 bg-zinc-50/80 px-3 py-2.5 text-left text-xs text-zinc-800 transition-colors hover:border-indigo-500/60 dark:border-[#27272A] dark:bg-[#09090B]/60 dark:text-zinc-200"
                  >
                    {issue.severity === 'conflict' ? (
                      <AlertTriangle
                        aria-label={en ? 'Conflict' : 'Conflito'}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500"
                      />
                    ) : (
                      <CircleDashed
                        aria-label={en ? 'Gap' : 'Lacuna'}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400"
                      />
                    )}
                    <span className="min-w-0 flex-1">{issue.message}</span>
                    <span className="shrink-0 text-[11px] text-zinc-500">
                      {layers[issue.layer].shortLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </SectionCard>

      <SectionCard title={en ? 'Base Project' : 'Projeto Base'}>
        <StarterDownload />
      </SectionCard>

      <SectionCard title={en ? 'Summary' : 'Resumo'}>
        <div className="divide-y divide-zinc-200 dark:divide-[#27272A]">
          {summary.map(({ layer, lines }) => (
            <button
              key={layer}
              type="button"
              onClick={() => setActiveLayer(layer)}
              className="group flex w-full items-start justify-between gap-3 py-2.5 text-left first:pt-0 last:pb-0"
            >
              <span className="min-w-0">
                <span className="block text-xs font-medium text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                  {layers[layer].fullTitle}
                </span>
                {lines.map((line, i) => (
                  <span
                    key={i}
                    className="mt-0.5 block break-words text-[11px] text-zinc-600 dark:text-zinc-400"
                  >
                    {line}
                  </span>
                ))}
                {layer === 2 && (
                  <span className="mt-1.5 flex gap-1.5">
                    {[config.backgroundColor, config.cardColor, config.primaryColor].map(
                      (color, i) => (
                        <span
                          key={i}
                          title={color}
                          className="h-4 w-8 rounded-sm border border-zinc-300 dark:border-zinc-600"
                          style={{ backgroundColor: color }}
                        />
                      )
                    )}
                  </span>
                )}
              </span>
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 group-hover:text-indigo-500" />
            </button>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
