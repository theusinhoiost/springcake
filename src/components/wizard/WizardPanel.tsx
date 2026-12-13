import {
  ArrowLeft,
  ArrowRight,
  Database,
  Flag,
  Image,
  Layers,
  LayoutTemplate,
  Palette,
} from 'lucide-react';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import type { OllamaStatusState } from '../../hooks/useOllamaStatus';
import type { WizardLayerId } from '../../types/springcake';
import { Layer1BaseStack } from './Layer1BaseStack';
import { Layer2Domain } from './Layer2Domain';
import { Layer3DesignSystem } from './Layer3DesignSystem';
import { Layer4Decoration } from './Layer4Decoration';
import { Layer5Screens } from './Layer5Screens';
import { Layer6Scope } from './Layer6Scope';

interface WizardPanelProps {
  ollama: OllamaStatusState;
}

const LAYERS: {
  id: WizardLayerId;
  shortLabel: string;
  fullTitle: string;
  subtitle: string;
  icon: typeof Layers;
}[] = [
  {
    id: 0,
    shortLabel: '1. Base',
    fullTitle: 'Base & Stack',
    subtitle: 'Backend Spring Boot, padrões arquiteturais e Frontend',
    icon: Layers,
  },
  {
    id: 1,
    shortLabel: '2. Recheio',
    fullTitle: 'Domínio & Entidades',
    subtitle: 'Entidades, relacionamentos, regras críticas e autenticação',
    icon: Database,
  },
  {
    id: 2,
    shortLabel: '3. Cobertura',
    fullTitle: 'Design System',
    subtitle: 'Presets de tema, paleta, tipografia, bordas e layout',
    icon: Palette,
  },
  {
    id: 3,
    shortLabel: '4. Decoração',
    fullTitle: 'Imagens & Assets',
    subtitle: 'Direção de arte, SVGs inline, Unsplash e prompts Imagen/Midjourney',
    icon: Image,
  },
  {
    id: 4,
    shortLabel: '5. Fatias',
    fullTitle: 'Telas & Fluxos',
    subtitle: 'Páginas padrão e jornadas customizadas de interface',
    icon: LayoutTemplate,
  },
  {
    id: 5,
    shortLabel: '6. Escopo',
    fullTitle: 'Escopo Final',
    subtitle: 'Formato de entrega da IA (Blueprint completo ou em camadas)',
    icon: Flag,
  },
];

export function WizardPanel({ ollama }: WizardPanelProps) {
  const activeLayer = useSpringCakeStore((s) => s.activeLayer);
  const setActiveLayer = useSpringCakeStore((s) => s.setActiveLayer);
  const nextLayer = useSpringCakeStore((s) => s.nextLayer);
  const prevLayer = useSpringCakeStore((s) => s.prevLayer);

  const current = LAYERS[activeLayer];
  const CurrentIcon = current.icon;

  return (
    <div className="flex h-full min-h-0 flex-col border-b border-zinc-200 bg-zinc-50/70 transition-colors dark:border-[#27272A] dark:bg-[#09090B] lg:border-b-0 lg:border-r">
      {/* 6 Layer Navigation Tabs */}
      <nav
        aria-label="Camadas do Wizard"
        className="shrink-0 border-b border-zinc-200 bg-white px-3 py-2.5 dark:border-[#27272A] dark:bg-[#09090B]"
      >
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {LAYERS.map((layer) => {
            const Icon = layer.icon;
            const isActive = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayer(layer.id)}
                className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-[11px] font-medium transition-all ${
                  isActive
                    ? 'border-indigo-500/80 bg-indigo-50 text-indigo-700 shadow-sm dark:border-[#6366F1]/80 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'border-transparent bg-zinc-100 text-zinc-600 hover:border-zinc-200 hover:text-zinc-900 dark:bg-[#18181B]/70 dark:text-zinc-400 dark:hover:border-[#27272A] dark:hover:text-zinc-200'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive
                      ? 'text-[#6366F1]'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                <span className="truncate">{layer.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Layer Header + Scrollable Form */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-[#6366F1] shadow-sm dark:border-[#27272A] dark:bg-[#18181B] dark:shadow-none">
            <CurrentIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Camada {activeLayer + 1}: {current.fullTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {current.subtitle}
            </p>
          </div>
        </div>

        {activeLayer === 0 && <Layer1BaseStack />}
        {activeLayer === 1 && <Layer2Domain ollama={ollama} />}
        {activeLayer === 2 && <Layer3DesignSystem />}
        {activeLayer === 3 && <Layer4Decoration />}
        {activeLayer === 4 && <Layer5Screens />}
        {activeLayer === 5 && <Layer6Scope />}
      </div>

      {/* Bottom Stepper Footer */}
      <div className="flex shrink-0 items-center justify-between border-t border-zinc-200 bg-white/95 px-4 py-3 dark:border-[#27272A] dark:bg-[#09090B]/95">
        <button
          type="button"
          onClick={prevLayer}
          disabled={activeLayer === 0}
          className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Anterior
        </button>

        <div className="flex items-center gap-1.5">
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              aria-label={`Ir para ${layer.fullTitle}`}
              onClick={() => setActiveLayer(layer.id)}
              className={`h-1.5 rounded-full transition-all ${
                activeLayer === layer.id
                  ? 'w-5 bg-[#6366F1]'
                  : 'w-1.5 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700 dark:hover:bg-zinc-500'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextLayer}
          disabled={activeLayer === 5}
          className="flex items-center gap-1.5 rounded-md bg-[#6366F1] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Próximo
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
