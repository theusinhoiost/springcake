import { Sparkles } from 'lucide-react';
import { ASSET_OPTIONS, IMAGE_VISUAL_STYLES } from '../../constants/presets';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import {
  CheckboxCard,
  FieldLabel,
  SectionCard,
  SegmentedControl,
} from '../ui/FormControls';

export function Layer4Decoration() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const toggleAsset = useSpringCakeStore((s) => s.toggleAsset);

  return (
    <div className="space-y-4">
      <SectionCard
        title="Direção de Arte das Imagens"
        description="Define a linguagem visual para ilustrações, banners e prompts de geração de imagem."
      >
        <div>
          <FieldLabel label="Estilo Visual das Imagens" />
          <SegmentedControl
            options={IMAGE_VISUAL_STYLES}
            value={config.imageStyle}
            onChange={(v) => updateConfig('imageStyle', v)}
            columns={2}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Assets Visuais Necessários"
        description="Marque os elementos gráficos que a IA deve criar em SVG/Unsplash e detalhar em prompts de imagem."
      >
        <div className="grid grid-cols-1 gap-2">
          {ASSET_OPTIONS.map((asset) => (
            <CheckboxCard
              key={asset}
              label={asset}
              checked={config.requiredAssets.includes(asset)}
              onToggle={() => toggleAsset(asset)}
            />
          ))}
        </div>
      </SectionCard>

      <div className="rounded-lg border border-indigo-500/25 bg-indigo-50 p-3.5 dark:bg-indigo-500/5">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
          <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
          Diretrizes Automáticas Injetadas no Prompt
        </div>
        <ul className="space-y-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          <li>
            • Ícones de interface obrigatoriamente via{' '}
            <code className="font-mono text-zinc-900 dark:text-zinc-200">lucide-react</code>.
          </li>
          <li>
            • <strong className="text-zinc-900 dark:text-zinc-200">SVGs inline limpos</strong> na
            paleta (<code className="font-mono text-zinc-800 dark:text-zinc-300">{config.primaryColor}</code> /{' '}
            <code className="font-mono text-zinc-800 dark:text-zinc-300">{config.backgroundColor}</code>) para logos e empty states.
          </li>
          <li>
            • URLs reais do <strong className="text-zinc-900 dark:text-zinc-200">Unsplash</strong>{' '}
            para fotos de exemplo no código.
          </li>
          <li>
            • Seção final dedicada com{' '}
            <strong className="text-zinc-900 dark:text-zinc-200">
              prompts prontos em inglês (Imagen / Midjourney)
            </strong>{' '}
            para cada um dos {config.requiredAssets.length} asset(s) marcado(s).
          </li>
        </ul>
      </div>
    </div>
  );
}
